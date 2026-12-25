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
  assert.deepEqual(pose.arms[0][2],PaperBones.at(pose.grip,pose.angle,0,-19));
  for(const [shoulder,elbow,hand] of pose.arms){
   assert.ok(Math.abs(distance(shoulder,elbow)-192*.106)<.01);
   assert.ok(Math.abs(distance(elbow,hand)-192*.106)<.01)
  }
  pose.legs.forEach((leg,i)=>assert.deepEqual(leg[2],rest.legs[i][2]))
 }
 const mallet=t=>{
  const {grip,angle}=Towa.pose(t,'strike',t);
  return PaperBones.at(grip,angle,0,-60)
 };
 assert.ok(mallet(.4).y<mallet(Towa.strike).y-70);
 assert.ok(mallet(Towa.strike).x<-95);
 assert.ok(Towa.pose(.57,'strike',.57).shout);
 assert.deepEqual(Towa.pose(1.5,'strike',1.5),Towa.pose(1.5))
});

test('SD arms stay in proportion and both hands follow the axe through the entire cycle',()=>{
 const guild=read('../js/guild.js');
 const {sailSkeleton,SailMotion,sailLanding}=vm.runInNewContext(
  read('../../paper-girls/rig.js')+read('../../paper-girls/bones.js')+
  guild.slice(guild.indexOf('const SailMotion='),guild.indexOf('function sailStroke'))+
  ';({sailSkeleton,SailMotion,sailLanding})');
 for(const speed of [0,210,405])for(let i=0;i<=170;i++){
  const t=i/100;
  for(const armed of [true,false]){
   const p=sailSkeleton(t,t*1.9,armed,false,t,speed);
   for(const {root,elbow,hand} of p.arms){
    const len=Math.hypot(root.x-elbow.x,root.y-elbow.y)+Math.hypot(elbow.x-hand.x,elbow.y-hand.y);
    assert.ok(len<442*.215);
    if(armed)assert.ok(Math.abs((hand.x-p.grip.x)*Math.cos(p.angle)+(hand.y-p.grip.y)*Math.sin(p.angle))<1e-6)
   }
  }
 }
 const landing=sailLanding({x:0,dir:-1},1);
 const original=PaperBones.at({x:-185,y:-135},-1.68,30-201*158/221,-211+107*179/249);
 assert.ok(Math.hypot(landing.x-original.x,landing.offsetY-original.y)<.001)
});
