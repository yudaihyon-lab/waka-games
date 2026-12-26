const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const boss=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/crown-slime.js','utf8')+';CrownSlime');
function fight(hp=100){
 const e={x:100,z:200,hp,max:100},q={x:300,z:200,h:0},events=[],hits=[];
 const fx={targets:fn=>fn(q,1),hit:b=>hits.push(b.type),cue:id=>events.push(id),
  children:()=>[{}],split(){},impact(){},fire(){},drain(){}};
 const play=s=>{for(let i=0;i<Math.round(s*60);i++)boss.update(e,q,1/60,fx)};
 return {e,q,events,hits,play}
}
test('王冠波動は一人一回、波頭だけに判定がありジャンプで回避できる',()=>{
 for(const h of [0,64]){
  const {q,play,hits}=fight();q.h=h;
  play(2.25);assert.deepEqual(hits,[]);
  play(.6);q.h=0;play(.15);
  assert.deepEqual(hits,h?[]:['wave'])
 }
});
test('毒は予告中に移動しても追尾せず、一定間隔で再判定する',()=>{
 const {q,e,hits,play}=fight(65);
 play(1.7);assert.equal(e.zones.length,3);
 q.x=610;play(1);assert.equal(hits.length,0);
 q.x=300;play(.6);assert.deepEqual(hits,['poison']);
 play(.6);assert.deepEqual(hits,['poison','poison'])
});
test('中盤に分裂と吸収、瀕死で豪雨。最後の大粒が落ちるまで本体は休む',()=>{
 const {events,e,play}=fight(60);
 play(15);assert.deepEqual(events.slice(0,6),['poison','fan','wave','split','press','drain']);
 e.hp=39;play(5);assert.ok(events.includes('rain'));
 const f=fight(40);f.play(2.2);
 assert.equal(f.e.zones.length,16);
 assert.equal(f.e.zones.at(-1).r,124);
 assert.deepEqual(f.hits,[]);
 f.q.x=780;f.play(3);
 assert.equal(f.e.state,'rest');assert.deepEqual(f.hits,[]);
 assert.equal(f.e.zones.length,0)
});
test('プレス中に気絶しても影と本体の着地はずれない',()=>{
 const {e,q,play,hits}=fight();
 play(3.4);assert.equal(e.action,'press');
 e.stun=1;play(.8);
 assert.equal(e.lift,0);assert.equal(e.x,q.x);
 assert.equal(hits.filter(k=>k==='press').length,1)
});
