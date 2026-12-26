const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const leaf=vm.runInNewContext(fs.readFileSync(require.resolve('../js/rine-leaf.js'),'utf8')+'\nRineLeaf');

test('The leaf fan hits once at contact, including skipped frames and reversed attacks',()=>{
 for(const dir of [1,-1]){
  const target={x:500,y:100},s=leaf.start(dir,target);
  let hits=0;
  const onHit=(e,d)=>{assert.equal(d,dir);assert.equal(e,target);hits++;e.x+=d*100};
  leaf.tick(s,leaf.contact-.01,onHit);
  assert.equal(hits,0);
  leaf.tick(s,.09,onHit);
  assert.equal(hits,1);
  assert.equal(s.burst.x,500);
  assert.equal(leaf.tick(s,1,onHit),false);
  assert.equal(hits,1)
 }
});
