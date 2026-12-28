const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const {RojiV7,Roji}=vm.runInNewContext(['../../../origami-hime/paper-girls/bones.js','../../../origami-hime/paper-girls/ash-walk.js','motion.js','rig-v7.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n;')+'\n;({RojiV7,Roji})')
test('待機と歩行で左手は腰に固定し、両足が同時に浮かない',()=>{
 const state={phase:0,distance:0,time:0,speed:0}
 for(let i=0;i<480;i++){
  Roji.advance(state,1/60,i>60&&i<400)
  const pose=RojiV7.skeleton(state,true)
  for(const p of pose.chains.flat())assert.ok(Number.isFinite(p.x+p.y))
  const {hip,arms,legs}=pose
  assert.equal(arms[0].inside,false)
  assert.equal(arms[1].inside,true)
  assert.ok(Math.abs(Math.hypot(arms[1].wrist.x-hip.x,arms[1].wrist.y-hip.y)-Math.hypot(158,31))<1e-6)
  assert.equal(Math.min(legs[0].lift,legs[1].lift),0)
  assert.equal(RojiV7.skeleton(state,false).arms[1].inside,false)
 }
})
test('歩行中は両肘を曲げ、手首と拳を前腕の軸上に保ち、左右交互に握りを見せる',()=>{
 const grips=[[],[]]
 for(let tick=0;tick<120;tick++){
  const {arms}=RojiV7.skeleton({phase:tick/120,time:tick/60,speed:145},false)
  arms.forEach(({shoulder:a,elbow:b,wrist:c,hand:d,grip},j)=>{
   const angle=(p,q)=>Math.atan2(q.x-p.x,q.y-p.y)
   assert.ok(Math.abs(angle(a,b)-angle(b,c))>.35)
   assert.ok(Math.abs(angle(b,c)-angle(c,d))<1e-6)
   assert.ok(grip>=0&&grip<=1)
   grips[j].push(grip)
  })
  assert.ok(arms[0].grip<.5||arms[1].grip<.5)
 }
 for(const g of grips)assert.ok(Math.min(...g)===0&&Math.max(...g)>.99)
})
