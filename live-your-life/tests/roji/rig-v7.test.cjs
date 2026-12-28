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
test('伸ばす腕を体側に沿わせ、手首を前腕の軸上に保つ',()=>{
 const grips=[[],[]]
 for(let tick=0;tick<120;tick++){
  const {arms}=RojiV7.skeleton({phase:tick/120,time:tick/60,speed:145},false)
  arms.forEach(({shoulder:a,elbow:b,wrist:c,hand:d,grip,swing,i},j)=>{
   const angle=(p,q)=>Math.atan2(q.x-p.x,q.y-p.y)
   if(swing<=0){assert.ok(Math.abs(angle(a,b)-angle(b,c))<.12);assert.ok(i*(c.x-b.x)>0);assert.equal(grip,0)}
   assert.ok(Math.abs(angle(b,c)-angle(c,d))<1e-6)
   assert.ok(grip>=0&&grip<=1)
   grips[j].push(grip)
  })
  assert.ok(arms[0].grip<.5||arms[1].grip<.5)
 }
 for(const g of grips)assert.ok(Math.min(...g)===0&&Math.max(...g)>.99)
})
test('正面走行は前腕と逆側の膝を上げ、肩と骨盤を逆に傾ける',()=>{
 for(let tick=0;tick<180;tick++){
  const pose=RojiV7.skeleton({phase:tick/180,time:tick/60,speed:405,run:true},true)
  for(const p of pose.chains.flat())assert.ok(Number.isFinite(p.x+p.y))
  const [a,b]=pose.arms,[l,r]=pose.legs
  assert.ok((a.shoulder.y-b.shoulder.y)*(l.root.y-r.root.y)<=0)
  for(const arm of pose.arms)if(arm.swing>.95){
   assert.ok(arm.wrist.y<arm.shoulder.y+35)
   assert.ok(arm.elbow.y>arm.wrist.y+125)
   assert.ok((arm.i<0?r:l).knee.y<(arm.i<0?l:r).knee.y)
  }
 }
})
test('ダッシュでは後ろ肘を肩まで上げ、逆の拳は胸元に、足は中心線近くに置く',()=>{
 let narrow=Infinity,wide=0
 for(let n=0;n<120;n++){
  const pose=RojiV7.skeleton({phase:n/120,time:n/60,speed:405,run:true},false)
  for(const a of pose.arms){
   if(a.swing<-.95)assert.ok(a.elbow.y<=a.shoulder.y)
   if(a.swing>.95)assert.ok(Math.abs(a.hand.x-pose.neck.x)<96)
  }
  for(const l of pose.legs)assert.ok(Math.abs(l.ankle.x-445)<110)
  const spread=pose.tails[1].tip.x-pose.tails[0].tip.x
  narrow=Math.min(narrow,spread);wide=Math.max(wide,spread)
 }
 assert.ok(wide-narrow>250)
})
test('歩行中は支持脚の靴底が床と同じ速度で動き、腰が支持脚側に乗る',()=>{
 for(const side of [-1,1]){
  let prev
  for(let n=0;n<59;n++){
   const pose=RojiV7.skeleton({phase:n/100+(side<0?.5:0),speed:145,time:0},false)
   const {ankle,depth,lift}=pose.legs.find(l=>l.i===side)
   const sole=ankle.y+157*(1+.1*depth)
   assert.equal(lift,0)
   if(prev){
    assert.ok(Math.abs(sole-prev+1.76)<1e-6)
   }
   if(n===28)assert.ok((pose.hip.x-446)*side>20)
   prev=sole
  }
 }
})
