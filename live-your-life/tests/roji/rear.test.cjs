const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const {RojiRear,RojiV7}=vm.runInNewContext(['../../../origami-hime/paper-girls/bones.js','rig-v7.js','rear.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n;')+'\n;({RojiRear,RojiV7})')
test('背面走りは正面の左右を反転し、接地中の足を奥から手前へ送る',()=>{
 for(let n=0;n<200;n++){
  const s={phase:n/200,run:true}
  const rear=RojiRear.skeleton(s),front=RojiV7.skeleton(s)
  for(const p of rear.chains.flat())assert.ok(Number.isFinite(p.x+p.y))
  for(const arm of rear.arms){
   assert.equal(arm.b,-front.arms.find(a=>a.i===-arm.i).swing)
   if(arm.b>.95)assert.ok(arm.hand.y>arm.elbow.y)
  }
  for(const l of rear.legs){
   const q=(s.phase+(l.i>0?.5:0))%1
   if(q<.28)assert.equal(l.heel.y,734+300*q)
   assert.ok(l.heel.y>l.knee.y)
  }
 }
})
test('背面の待機と歩行は裾の左右を保ち、足裏を交互に接地する',()=>{
 for(const speed of [0,145])for(let n=0;n<100;n++){
  const pose=RojiRear.skeleton({phase:n/100,speed,time:n/60,run:false})
  for(const p of pose.chains.flat())assert.ok(Number.isFinite(p.x+p.y))
  assert.equal(Math.min(...pose.legs.map(l=>l.kick)),0)
  for(const {i,tip} of pose.tails)assert.ok(tip.x*i>60)
 }
})
