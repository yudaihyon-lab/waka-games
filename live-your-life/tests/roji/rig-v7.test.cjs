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
