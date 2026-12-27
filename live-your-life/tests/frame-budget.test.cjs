const test=require('node:test')
const assert=require('node:assert/strict')
const create=require('../frame-budget.js')
for(const hz of [30,60,75,90,120,144]){
 test(hz+' Hz でも10秒で300回描画',()=>{
  const b=create()
  let frames=0
  for(let i=0;i<hz*10;i++)if(b.due(i*1000/hz))frames++
  assert.equal(frames,300)
  assert.equal(b.quality.dust,44)
 })
}
test('負荷で段階的に軽量化し、安定後に段階的に復帰',()=>{
 const b=create()
 for(let i=0;i<=40;i++)b.due(i*50)
 assert.equal(b.quality.waterEvery,4)
 for(let i=1;i<=240;i++)b.due(2000+i*1000/60)
 assert.equal(b.quality.waterEvery,2)
 for(let i=1;i<=240;i++)b.due(6000+i*1000/60)
 assert.equal(b.quality.waterEvery,1)
})
test('中断後に描画をまとめて実行しない',()=>{
 const b=create()
 b.due(0)
 assert.ok(b.due(5000))
 assert.equal(b.due(5016),false)
 b.reset()
 assert.ok(b.due(5017))
})
