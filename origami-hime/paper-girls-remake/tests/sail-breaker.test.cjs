const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const m=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/sail-breaker.js','utf8')+';SailBreaker');
test('大波斬りは左右とも波頭が届いた敵だけ一度ずつ巻き込む',()=>{
 for(const dir of [-1,1]){
  const s=m.cast({x:100,z:20,dir},10),hits=[];
  const enemies=[60,325,-70,549,222,160].map((x,i)=>({x:100+dir*x,z:i===4?200:20,r:10,id:i}));
  const tick=dt=>m.advance(s,dt,enemies,e=>e.id!==5,e=>hits.push(e.id));
  tick(.5);assert.deepEqual(hits,[]);
  tick(.16);assert.deepEqual(hits,[0]);
  tick(.64);tick(.3);assert.deepEqual(hits,[0,1]);
  assert.equal(s.power,22)
 }
});
test('手帳と実戦で共通の振りかぶりから構えに戻る',()=>{
 assert.deepEqual(m.pose(0),m.pose(m.duration));
 assert.ok(m.pose(.46)[1]<-300);
 assert.ok(m.pose(.61)[0]<-180);
 assert.ok(m.cooldown>m.duration)
});
