const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
let now=0;
const reaction=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/enemy-reaction.js','utf8')+';EnemyReaction',{performance:{now:()=>now}});
test('同じ直撃は森とウェーブで同じ向き・同じ強さ。大型は軽減',()=>{
 const lane={k:'frog'},mob={kind:'frog'},boss={kind:'boss',boss:true},heavy={kind:'golem'},normal={kind:'frog'};
 for(const e of [lane,mob,boss,heavy])reaction.strike(e,-1,true);
 reaction.strike(normal,-1);
 assert.equal(lane.push,mob.vx);
 assert.ok(mob.vx<normal.vx&&normal.vx<0);
 assert.ok(boss.vx>mob.vx&&heavy.vx>mob.vx);
 assert.ok(lane.hit===mob.hit&&mob.hit>normal.hit)
});
test('森・洞窟の各敵に固有の被弾セル。未読込と時間切れは通常絵へ',()=>{
 const cells=new Set();
 const c={translate(){},rotate(){},scale(){},drawImage(_,x,y,w,h){
  assert.ok(x>=0&&x+w<=896&&y>=0&&y+h<=896);
  cells.add(x+','+y)
 }};
 const sheet={width:896};
 const source=fs.readFileSync(__dirname+'/../js/arena02.js','utf8');
 const zones=vm.runInNewContext(source.slice(source.indexOf('const zones='),source.indexOf('];',source.indexOf('const zones='))+2)+'zones',{camp:''});
 const kinds=new Set(['boss',...zones.slice(0,2).flatMap(z=>z.enemies)]);
 for(const kind of kinds){
  const e={kind};
  reaction.strike(e,1);
  assert.equal(reaction.draw(c,e,null,80),false);
  assert.equal(reaction.draw(c,e,sheet,80),true);
  e.hit=0;
  assert.equal(reaction.draw(c,e,sheet,80),false)
 }
 assert.equal(cells.size,kinds.size)
});

const sword=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/sword-impact.js','utf8')+';SwordImpact');
test('剣のリーチと奥行きが広がり、背中側の判定は増えない',()=>{
 for(const dir of [-1,1]){
  const p={x:0,z:0,meleeDir:dir};
  const hit=(combo,x,z,range=1)=>sword.touches(p,{x:x*dir,z,r:32},sword.reach(combo,range));
  assert.ok(hit(1,175,114));
  assert.ok(hit(2,175,-114));
  assert.ok(!hit(1,-63,0));
  assert.ok(!hit(1,182,0));
  assert.ok(!hit(2,0,122));
  assert.ok(hit(3,220,150));
  assert.ok(!hit(3,226,0));
  assert.ok(hit(1,202,0,1.25));
  assert.ok(!hit(1,175,0,.8))
 }
});
test('同時に斬った敵の数で停止時間は延びず、三段目が一番重い',()=>{
 assert.equal(sword.pulse(1,1).stop,sword.pulse(1,12).stop);
 assert.ok(sword.pulse(3,1).stop>sword.pulse(2,1).stop);
 assert.ok(sword.pulse(3,12).shake<=9)
});

test('時間停止中でも命中光は消え、連突きの最後は強く光る',()=>{
 const e={kind:'frog'};
 reaction.strike(e,1,false,1,0,false,true);
 const rapid=reaction.intensity(e);
 assert.ok(rapid>0);
 now+=50;
 assert.equal(reaction.intensity(e),0);
 reaction.strike(e,1,true,1,0,true,true);
 assert.ok(reaction.intensity(e)>rapid);
 now+=100;
 assert.ok(reaction.intensity(e)>0);
 now+=70;
 assert.equal(reaction.intensity(e),0)
});
test('雑魚の攻撃直前に赤く二度点滅し、被弾・中断・ボスでは消える',()=>{
 for(const wind of [.345,.115])assert.ok(reaction.warning({wind})>.7);
 for(const e of [{wind:.23},{wind:.6},{wind:0},{wind:.115,hit:.1},{wind:.115,boss:true}])assert.ok(reaction.warning(e)<.001)
});
