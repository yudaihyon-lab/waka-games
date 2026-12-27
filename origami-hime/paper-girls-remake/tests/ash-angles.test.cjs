const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(__dirname+'/../../paper-girls/'+name+'.js','utf8');
const angles = vm.runInNewContext(read('ash-walk')+'\n'+read('ash-angles')+'\nAshAngles');

test('vertical aim retains facing and survives release',()=>{
 const p={dir:-1,x:1,z:3};
 angles.face(p,0,1);
 angles.face(p,0,0);
 assert.equal(p.dir,-1);
 assert.equal(p.depth,1);
 Object.assign(p,{cutX:p.aimX,cutZ:p.aimZ,meleeDir:p.dir});
 angles.face(p,1,0);
 const target=angles.relative(p,{x:1,z:13});
 assert.equal(target.x,-9);
 assert.equal(target.z,3);
});

test('six facings use the right hand throughout down/up/down combo',()=>{
 for(const dir of [-1,1])for(const depth of [-1,0,1]){
  const seq={duration:.4,hit:.2};
  for(const combo of [1,2,3]){
   const time=t=>angles.comboTime(combo,seq,t,depth);
   const blade=t=>{
    const q=angles.pose({dir,depth,combo,cut:time(t),weapon:{width:90,height:200}});
    assert.equal(q.weaponHand,'right');
    assert.equal(q.facing,dir);
    return q;
   };
   assert.equal(time(.15)<time(.24),combo!==2);
   assert.ok(Number.isFinite(blade(.2).rightArm[0]));
   assert.ok(Number.isFinite(blade(.4).dx));
  }
 }
});
