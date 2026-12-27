const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const dragon=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/cloud-dragon.js','utf8')+';CloudDragon');
test('旧しおりの未加入・休憩・同行と吸い込みを区別する',()=>{
 const p={};dragon.earn(p,12);assert.equal(p.cloudXp,undefined);
 p.cloudDragon=true;p.cloudRest=true;dragon.earn(p,12);
 assert.equal(dragon.growth(p).level,1);
 p.cloudRest=false;const actor={};
 assert.ok(dragon.absorb(p,actor,{owner:'enemy',h:36}));
 assert.equal(actor.cloudCd,8);assert.equal(dragon.growth(p).xp,0);
 dragon.earn(p,4);p.cloudRest=true;dragon.earn(p,12);assert.equal(p.cloudXp,4)
});
test('Lv.5で進化を待ち、確認した時だけ飛び竜になる',()=>{
 const p={cloudDragon:true};
 for(const [n,level] of [[20,2],[28,3],[36,4]]){
  assert.equal(dragon.earn(p,n).level,level);assert.equal(dragon.evolve(p),false)
 }
 dragon.earn(p,48);assert.equal(p.cloudXp,132);assert.ok(dragon.growth(p).ready);
 assert.equal(dragon.swift(p),false);assert.ok(dragon.evolve(p));assert.equal(dragon.evolve(p),false);
 const actor={};dragon.absorb(p,actor,{owner:'enemy',h:24});
 assert.equal(actor.cloudCd,6);assert.equal(dragon.refill,5)
});
test('進化はしおりを挟むまで旧データを上書きしない',()=>{
 const disk=new Map(),src=fs.readFileSync(__dirname+'/../../scene-store.js','utf8');
 const load=()=>vm.runInNewContext(src+';gameStore',{URLSearchParams,location:{search:''},window:{localStorage:{
  getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v)
 }}});
 const key='origami-hime-arena-v1',mark='origami-town-1',store=load(),p={cloudDragon:true,cloudXp:124};
 const read=()=>JSON.parse(load().getItem(key));
 store.setItem(key,JSON.stringify(p));store.setItem(mark,'{}');
 dragon.earn(p,12);dragon.evolve(p);store.setItem(key,JSON.stringify(p));
 assert.equal(read().cloudXp,124);assert.equal(dragon.swift(read()),false);
 store.setItem(mark,'{}');assert.equal(read().cloudXp,136);assert.ok(dragon.swift(read()))
});
test('風返しは進化後だけ。満タンでも最寄りの敵へ一発、敵がいなければ撃たない',()=>{
 const code=fs.readFileSync(__dirname+'/../js/arena02.js','utf8');
 const section=(a,b)=>code.slice(code.indexOf('function '+a+'('),code.indexOf('function '+b+'('));
 const profile={cloudDragon:true,cloudForm:'swift'},p={hp:100,x:200,z:200,h:0,mp:30,dir:1};
 const hits=[],monsters=[{id:1,x:400,z:200,r:32},{id:2,x:260,z:200,r:32,born:.3},{id:3,x:330,z:200,r:32}];
 const ctx={CloudDragon:dragon,profile,p,monsters,shots:[],effects:[],floaters:[],interior:null,
  vulnerable:()=>true,sc:()=>.4,atk:()=>20,enemyHeight:()=>83,hypot:Math.hypot,tone(){},
  width:()=>2000,arenaDepth:()=>420,damage:(e,n)=>hits.push([e.id,n])};
 const tick=vm.runInNewContext(section('addShot','bossTargets')+section('windReturn','beginAttack')+';tickShots',ctx);
 const inhale=()=>{ctx.effects.push({type:'inhale',life:.68,dir:1,counter:dragon.swift(profile)});for(let i=0;i<45;i++)tick(1/30)};
 inhale();assert.deepEqual(hits,[[3,24]]);
 profile.cloudRest=true;inhale();profile.cloudRest=false;
 profile.cloudForm=null;inhale();profile.cloudForm='swift';monsters.length=0;inhale();
 assert.equal(hits.length,1);assert.equal(ctx.shots.length,0)
});
test('Lv.20でも進化前は支援1枠、進化後に支援2種・参戦4種から各1つ選ぶ',()=>{
 const p={cloudDragon:true};
 dragon.earn(p,99999);
 assert.equal(dragon.growth(p).level,20);
 assert.equal(dragon.growth(p).full,true);
 assert.equal(dragon.learned(p,'support').length,1);
 assert.equal(dragon.equip(p,'combat','dance'),false);
 assert.equal(dragon.equip(p,'support','calm'),false);
 assert.ok(dragon.evolve(p));
 assert.equal(dragon.learned(p,'support').length,2);
 assert.equal(dragon.learned(p,'combat').length,4);
 assert.ok(dragon.equip(p,'support','calm'));
 assert.ok(dragon.equip(p,'combat','dance'));
 assert.equal(dragon.equip(p,'combat','guard'),false);
 const q=JSON.parse(JSON.stringify(p));
 assert.equal(dragon.equipped(q,'combat').id,'dance');
 assert.equal(dragon.equipped(q,'support').id,'calm');
 q.cloudXp=128;
 assert.equal(dragon.equipped(q,'support').id,'guard');
 assert.equal(dragon.equipped(q,'combat').id,'counter');
 assert.equal(dragon.equip(q,'combat','dive'),false);
});
test('朝凪は着座中のみ。風返しを外すと敵弾を吸わない',()=>{
 const p={cloudDragon:true,cloudForm:'swift',cloudXp:1748},actor={mp:1};
 dragon.equip(p,'support','calm');
 const shot={owner:'enemy',h:54};
 assert.ok(dragon.absorb(p,actor,shot));
 dragon.equip(p,'combat','dive');
 assert.equal(dragon.absorb(p,{},shot),false);
 for(const wrapped of [true,false,true])assert.equal(dragon.calm(p,actor,wrapped,1,10),0);
 assert.equal(dragon.calm(p,actor,true,1,10),2);
 assert.equal(actor.mp,3);
 p.cloudRest=true;assert.equal(dragon.calm(p,actor,true,2,10),0)
});
test('参戦技の発動間隔・命中回数・別室の敵の除外',()=>{
 const p={cloudDragon:true,cloudForm:'swift',cloudXp:1748};
 const foes=[{x:5,z:0,room:2},{x:80,z:0,room:1}],eligible=e=>e.room===1;
 for(const [id,count] of [['dive',1],['breath',5],['dance',3]]){
  dragon.equip(p,'combat',id);
  const actor={x:0,z:0,hp:10},fx=dragon.cast(p,actor,foes,eligible);
  assert.equal(fx.x,80);assert.ok(actor.petCd>0);
  assert.equal(dragon.cast(p,actor,foes,eligible),undefined);
  let hits=0;
  while(fx.life>0){
   dragon.strike(fx,.04,foes,eligible,e=>{assert.equal(e.room,1);hits++});
   fx.life-=.04
  }
  assert.equal(hits,count)
 }
});
