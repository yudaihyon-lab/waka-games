const test=require('node:test')
const assert=require('node:assert/strict')
const growth=require('../../play/saiha/growth.js')
global.TravelGear={weapons:[null,{atk:20},{atk:27}],armors:[{def:0},{def:2}],charm:()=>({atk:0,def:0})}
global.gemAttack=()=>0
const book=()=>({rank:1,armor:0,stats:{guard:0,power:0},xp:0})

test('経験値の端数と複数レベルの累計',()=>{
 for(let lv=1,total=0;lv<=80;lv++){
  const need=16+4*(lv-1)
  for(const current of [0,need-1]){
   assert.deepEqual(growth.progress({xp:total+current}),{level:lv,current,need})
  }
  total+=need
 }
 assert.deepEqual(growth.progress({xp:148}),{level:6,current:28,need:36})
})

test('同じ成長式と技補正を使い、ポイント・解放・被ダメージは独立',()=>{
 const b=book()
 for(const hero of Object.keys(growth.heroes)){
  assert.equal(growth.build(b,hero).points,2)
  assert.equal(growth.skillPower(b,hero),28)
  assert.equal(growth.unlock(b,hero,8),true)
  assert.equal(growth.skillPower(b,hero),28*1.05)
  assert.equal(growth.status(b,hero).atk,28)
 }
 growth.unlock(b,'saiha',22)
 growth.unlock(b,'roji',15)
 assert.equal(growth.max(b,'roji'),106)
 assert.equal(growth.max(b),100)
 assert.equal(growth.incoming(b,'saiha',16),15)
 assert.equal(growth.incoming(b,'roji',16),16)
 b.xp=148
 assert.equal(growth.max(b,'roji'),126)
 assert.equal(growth.incoming(b,'saiha',1),1)
 assert.deepEqual(growth.status(b,'roji'),growth.status(JSON.parse(JSON.stringify(b)),'roji'))
})

test('未接続・二重取得・ポイント不足・不正な保存データを弾く',()=>{
 const b=book(),open=id=>growth.unlock(b,'saiha',id)
 for(const id of [0,2,99,'1',-1])assert.equal(open(id),false)
 assert.ok(open(1))
 assert.equal(open(1),false)
 assert.ok(open(2))
 assert.equal(open(4),false)
 b.stars.saiha.push(4,2,44,7,null)
 assert.equal(growth.build(b,'saiha').points,0)
 assert.equal(growth.status(b,'saiha').atk,30)
})

test('旧しおりの加算と装備を維持し、分岐の両側から終点へ進める',()=>{
 for(const route of [[1,2,4,6,7],[1,3,5,7]]){
  const b={...book(),rank:2,armor:1,moonBoard:{bonus:{hp:5,atk:2,def:1}},xp:148}
  assert.equal(growth.max(b),125)
  assert.equal(growth.status(b,'saiha').atk,42)
  assert.equal(growth.status(b,'saiha').def,4)
  assert.equal(growth.status(b,'roji').atk,33)
  for(const id of route)assert.ok(growth.unlock(b,'saiha',id))
 }
})

test('会心と追撃は別ルート。通常三段目の範囲技は両方から習得可能',()=>{
 const b={...book(),xp:148}
 for(const [hero,route] of [['saiha',[1,2,4,6,7]],['roji',[1,3,5,7]]]){
  for(const id of route)assert.ok(growth.unlock(b,hero,id))
  const second=growth.strike(b,hero,2,false,false,.1)
  assert.equal(second.crit,hero==='saiha')
  assert.equal(second.echo,hero==='roji')
  assert.equal(second.nova,false)
  const last=growth.strike(b,hero,3,false,false,.2)
  assert.equal(last.crit,false)
  assert.equal(last.wave,hero==='saiha')
  assert.equal(last.nova,true)
 }
})
test('旧井戸の封印と連携の条件、星座完成をしおりから復元',()=>{
 const b={...book(),xp:148}
 const pick=id=>growth.unlock(b,'roji',id)
 const first=partner=>growth.strike(b,'roji',1,partner,false,.9).scale
 assert.ok(pick(1))
 assert.equal(pick(29),false)
 b.wellStars=true
 assert.ok(pick(29)&&pick(30))
 assert.equal(first(true),1.15)
 assert.ok(pick(31))
 assert.equal(first(true),1.3)
 assert.equal(first(false),1)
 assert.equal(growth.complete(growth.build(JSON.parse(JSON.stringify(b)),'roji').traits),true)
 assert.equal(growth.complete(growth.build(b,'saiha').traits),false)
})
test('フィーバー・回復・低HP・回避の条件',()=>{
 const b={...book(),xp:3000}
 for(const id of [8,9,10,12,14,15,16,17,19,21,22,23,24,26,28])assert.ok(growth.unlock(b,'saiha',id))
 const hit=(step,active)=>growth.strike(b,'saiha',step,active,active,.9)
 assert.equal(hit(1,false).bolt,false)
 assert.equal(hit(1,true).bolt,true)
 assert.equal(hit(3,false).bloom,0)
 assert.equal(hit(3,true).bloom,3)
 assert.equal(hit(3,true).heal,2)
 assert.equal(hit(3,true).charge,true)
 assert.equal(growth.evade(b,'saiha'),.12)
 const hurt=hp=>growth.incoming(b,'saiha',60,{hp,maxHp:100})
 assert.equal(hurt(30),Math.ceil(hurt(31)/2))
})

test('手帳の各列と戦闘値が一致し、装備の試算は元の状態を変えない',()=>{
 const b={...book(),xp:200,stats:{guard:6,power:3},moonBoard:{bonus:{atk:2,hp:4}}}
 assert.ok(growth.unlock(b,'saiha',1))
 const preview={...b,rank:2,armor:1}
 for(const hero of Object.keys(growth.heroes)){
  const {initial,growth:auto,stars,gear,total}=growth.breakdown(preview,hero)
  for(const k of Object.keys(total))assert.equal(total[k],initial[k]+auto[k]+stars[k]+(gear[k]||0))
  assert.equal(total.hp,growth.max(preview,hero))
  assert.equal(growth.skillPower(preview,hero),total.atk*(1+total.tech/100))
  assert.equal(growth.incoming(preview,hero,30),30-total.def)
  assert.equal(total.atk-growth.status(b,hero).atk,hero==='saiha'?7:0)
 }
 assert.equal(b.rank,1)
 assert.deepEqual(growth.auto(b,1),growth.auto({...b,xp:240}))
})

test('会心率・倍率・回避無敵は表示と判定で同一。防御だけでは最大60%まで軽減',()=>{
 const b={...book(),xp:3000}
 for(const h of Object.keys(growth.heroes)){
  assert.deepEqual(growth.combat(b,h),{chance:.05,multiplier:1.6,invincible:.27})
  assert.equal(growth.strike(b,h,1,false,false,.05).crit,false)
  assert.equal(growth.strike(b,h,1,false,false,.049).scale,1.6)
  for(const id of [1,2,4,22,23,25,27,28])assert.ok(growth.unlock(b,h,id))
  assert.equal(growth.combat(b,h).chance,.20)
  assert.equal(growth.combat(b,h).invincible,.39)
  assert.equal(growth.incoming(b,h,10),4)
  assert.equal(growth.incoming(b,h,10,{hp:30,maxHp:100}),2)
 }
})
