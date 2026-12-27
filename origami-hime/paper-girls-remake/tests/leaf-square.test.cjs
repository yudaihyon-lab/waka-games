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

test('リーフ村の4施設は階段から到達でき、階下からは入れない',async()=>{
 const {pass,entrance,spawn}=await scene;
 for(const kind of ['dojo','shop','guild','spirit']){
  const {x,z}=spawn(kind);
  for(let i=0;i<=Math.abs(x);i++)assert.ok(pass(i*Math.sign(x),z));
  assert.equal(entrance(x,z).kind,kind);
  assert.notEqual(entrance(x,184)?.kind,kind)
 }
});
test('南北の出口と村への再入場地点は下段の通りでつながる',async()=>{
 const {pass,entrance,spawn}=await scene;
 for(const side of ['north','south']){
  const {x,z}=spawn(side);
  assert.equal(entrance(x,z),undefined);
  for(let i=0;i<=960;i++)assert.ok(pass(i*Math.sign(x),z));
  assert.equal(entrance(Math.sign(x)*960,z).kind,side);
  assert.equal(entrance(Math.sign(x)*960,87),undefined)
 }
});
test('広場のしおりは負の座標も保持し、石垣や範囲外なら中央に戻す',async()=>{
 const {spawn}=await scene;
 const mark={x:-632,z:-223};
 assert.deepEqual(spawn(mark),mark);
 for(const invalid of [{x:480,z:0},{x:1170,z:640},{x:NaN,z:0}]){
  assert.deepEqual(spawn(invalid),spawn())
 }
});
