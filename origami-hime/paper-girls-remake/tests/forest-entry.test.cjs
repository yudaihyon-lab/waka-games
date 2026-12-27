const test=require('node:test');
const assert=require('node:assert/strict');
const mod=import('../js/forest-entry.mjs');
test('森の入口は石段の両端から旗の間まで連続して歩ける',async()=>{
 const {setup,stepOffset}=await mod;
 const area=setup({gates:[{dir:'S',to:0},{dir:'N',to:2}]});
 for(const x of [467,512,571]){
  let last=-Infinity;
  for(let z=52;z<=481;z++){
   assert.ok(area.walkable(x,z));
   assert.ok(z+stepOffset(z)>last);
   last=z+stepOffset(z)
  }
  assert.equal(area.crossing({x,z:49},0,-1).to,2);
  assert.equal(area.crossing({x,z:470},0,1).to,0);
  assert.equal(area.crossing({x,z:49},0,1),undefined)
 }
 for(const from of [0,2]){
  const {x,z}=area.landing(from);
  assert.ok(area.walkable(x,z))
 }
});
test('入口の石垣と旗を避け、階段の端・道の両脇まで通れる',async()=>{
 const {pass}=await mod;
 for(const x of [413,606])assert.ok(pass(x,115));
 for(const x of [302,763])assert.ok(!pass(x,115)&&pass(x,200));
 for(const x of [342,666])assert.ok(!pass(x,430)&&pass(x,412));
 for(const x of [32,975])assert.ok(pass(x,276));
 assert.ok(!pass(10,276)&&!pass(1002,276))
});
