const test=require('node:test');
const assert=require('node:assert/strict');
const scene=import('../js/leaf-square.mjs');
test('広場の中央から上下でき、外側の石垣を通り抜けない',async()=>{
 const {pass,level}=await scene;
 for(const x of [-195,0,195]){
  let y=0;
  for(let z=268;z>=-286;z--){
   assert.ok(pass(x,z));
   assert.ok(level(x,z)>=y);
   y=level(x,z);
  }
  assert.equal(y,82)
 }
 for(const x of [-420,420]){
  assert.ok(pass(x,100)&&pass(x,-200));
  assert.ok(!pass(x,0))
 }
});
test('街灯の足元を避けて前後を歩ける',async()=>{
 const {pass}=await scene;
 for(const x of [-301,301]){
  assert.ok(!pass(x,103));
  assert.ok(pass(x,72)&&pass(x,146));
 }
});
test('上下の通りの端と見晴らし台で、柵の手前まで歩いて止まる',async()=>{
 const {pass,plaza:{edge,near,back,clearance}}=await scene;
 for(const sign of [-1,1])for(const z of [-210,170]){
  assert.ok(pass(sign*(edge-clearance),z));
  assert.ok(!pass(sign*(edge-clearance+1),z))
 }
 for(const x of [-840,0,840]){
  assert.ok(pass(x,near-clearance)&&pass(x,back+clearance));
  assert.ok(!pass(x,near-clearance+1)&&!pass(x,back+clearance-1))
 }
});
