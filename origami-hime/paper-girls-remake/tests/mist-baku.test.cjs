const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const boss=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/mist-baku.js','utf8')+';MistBaku');
function battle(x,hp){
 const e={x:1700,z:320,hp,max:100,dir:-1},q={x,z:320};
 const events=[];
 const fx=Object.fromEntries(['horn','pull','blast','slam','charge'].map(k=>[k,()=>events.push(k)]));
 function advance(seconds){
  for(let i=0;i<Math.round(seconds*60);i++)boss.update(e,q,1/60,fx)
 }
 return {e,q,events,advance}
}
test('大獏は予告のあとに一度踏み込み、吸引・霧笛のあと奥行き方向にも走る',()=>{
 const {e,advance,events}=battle(1600,100);
 advance(1.8);
 assert.equal(boss.pose(e),7);
 assert.equal(events.includes('slam'),false);
 advance(4.1);
 assert.equal(events.filter(k=>k==='slam').length,1);
 assert.ok(events.indexOf('blast')>events.indexOf('pull')&&events.includes('pull'));
 assert.notEqual(e.z,320);
 e.hit=.09;
 assert.equal(boss.pose(e),11);
});
test('半分で姿を消し、両端でも予告したレーンを固定して突進する',()=>{
 for(const x of [50,boss.arena.width-50]){
  const {e,q,advance,events}=battle(x,50);
  advance(.5);assert.equal(e.phase,'vanish');
  advance(.7);assert.equal(e.phase,'aim');
  const z=e.z,dir=e.dir;
  q.z+=210;advance(.8);
  assert.equal(e.phase,'charge');assert.equal(e.dir,dir);
  assert.equal(e.z,z);assert.ok(events.includes('charge'));
  assert.ok(e.x>=0&&e.x<=boss.arena.width);
 }
});
test('祭壇では踏みつけを広く予告してから一度だけ発動し、反撃の隙がある',()=>{
 const {e,advance,events}=battle(1440,100);
 e.room=0;e.phase='walk';e.clock=1.49;e.turn=0;
 advance(.03);
 const zone=boss.attackZone(e);
 assert.equal(e.phase,'rear');
 assert.ok(zone.radius>=350);
 advance(zone.windup-.1);
 assert.equal(events.includes('slam'),false);
 advance(1.15);
 assert.equal(e.phase,'slam');
 assert.equal(events.filter(k=>k==='slam').length,1);
 assert.ok(boss.attackZone({...e,enraged:true}).radius>zone.radius)
});
