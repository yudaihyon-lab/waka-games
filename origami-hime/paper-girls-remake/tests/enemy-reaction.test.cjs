const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const reaction=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/enemy-reaction.js','utf8')+';EnemyReaction');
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
