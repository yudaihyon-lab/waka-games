const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const read=file=>fs.readFileSync(require.resolve(file),'utf8');
const {Towa,PaperBones}=vm.runInNewContext(read('../../paper-girls/bones.js')+read('../js/towa.js')+';({Towa,PaperBones})');

test('Towa keeps her stance and grip through the mallet swing',()=>{
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const rest=Towa.pose(0);
 for(let frame=0;frame<=180;frame++){
  const t=frame/120;
  const pose=Towa.pose(t,'strike',t);
  assert.equal(pose.grip,pose.arms[1][2]);
  for(const [shoulder,elbow,hand] of pose.arms){
   assert.ok(Math.abs(distance(shoulder,elbow)-34)<.01);
   assert.ok(Math.abs(distance(elbow,hand)-35)<.01)
  }
  pose.legs.forEach((leg,i)=>assert.deepEqual(leg[2],rest.legs[i][2]))
 }
 const mallet=t=>{
  const {grip,angle}=Towa.pose(t,'strike',t);
  return PaperBones.at(grip,angle,0,-46)
 };
 assert.ok(mallet(.4).y<mallet(Towa.strike).y-70);
 assert.ok(mallet(Towa.strike).x<-95);
 assert.ok(Towa.pose(.57,'strike',.57).shout);
 assert.deepEqual(Towa.pose(1.5,'strike',1.5),Towa.pose(1.5))
});
