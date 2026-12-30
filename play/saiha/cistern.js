// The mill's balancing tank is independent of the main sluice.
// drop = 0 at the upper landing, 1 at the submerged causeway.
const cistern=(()=>{
 const id=44,travel=236,top=321
 const shore={x:1460,z:671,height:118},winch={x:158,z:0,height:110}
 let sheet,spill,drop=0,change=null
 const assets=()=>[sheet??=galleryImage('polakino/lift.webp'),spill??=galleryImage('polakino/spill.webp')]
 const deck=()=>top+travel*drop
 const landing=(x,z)=>z>=599&&z<=941&&x>=1118+(z-599)*.24&&x<1668
 const upper=(x,z)=>z>=256&&z<=333&&x>=148-(z-256)*.78&&x<=480-(z-256)*.72
 const onDeck=(x,z,y)=>x>=90&&x<=527&&z>=y&&z<=y+200
 function floor(low){
  const y=top+(low?travel:0)
  const walk=caveMovement((x,z)=>landing(x,z)||onDeck(x,z,y)||
   (low?x>=500&&x<=1190&&z>=631&&z<=754:upper(x,z)))
  return {...walk,scale:.229,move(o,dx,dz){if(!change)walk.move(o,dx,dz)}}
 }
 const high=floor(false),low=floor(true)
 const fieldFor=drained=>drained?low:high
 const room=caveRooms[id]={field:high,spawn:[1380,812]}
 function restore(drained){
  change=null;drop=drained?1:0;room.field=fieldFor(drained)
 }
 function action(){
  if(change)return null
  winch.z=deck()+62
  if(companion.point.x>=1300&&Math.hypot(companion.point.x-shore.x,(companion.point.z-shore.z)*1.3)<206)return shore
  if(companion.point.x<=365&&companion.point.z>=deck()+76&&onDeck(companion.point.x,companion.point.z,deck()))return winch
  return null
 }
 function turn(handle){
  if(!handle||handle!==action())return
  resetInput()
  change={from:drop,ride:handle===winch,elapsed:0}
  tone(168,78,.18,.045)
  rush(drop)
 }
 function rush(drop=false){
  if(!ac)return
  // A short low rush, fading before the moving deck settles.
  const buffer=ac.createBuffer(1,Math.floor(ac.sampleRate*2.1),ac.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/samples.length)*.105
  const flow=ac.createBufferSource(),filter=ac.createBiquadFilter()
  flow.buffer=buffer;filter.type='lowpass'
  filter.frequency.setValueAtTime(drop?400:1450,ac.currentTime)
  filter.frequency.exponentialRampToValueAtTime(drop?1450:400,ac.currentTime+2)
  flow.connect(filter).connect(ac.destination);flow.start()
 }
 function update(dt){
  if(change){
   const m=change
   // Give the follower time to finish boarding before leaving the stone.
   const r=companion.active?p:companion.roji
   if(companion.depth!==null&&(m.ride?!onDeck(r.x,r.z,deck()):!landing(r.x,r.z)))return
   m.elapsed+=dt
   const u=Math.min(1,m.elapsed/2.15),old=deck()
   drop=m.from+(1-2*m.from)*u*u*(3-2*u)
   if(m.ride){
    const dz=deck()-old
    p.z+=dz
    companion.lift(dz)
   }
   if(u===1){
    change=null;field=room.field=fieldFor(drop===1);sound(true)
   }
  }
 }
 function draw(c,stage,t,every){
  c.drawImage(stage,0,0,1672,941)
  const y=deck()
  // Expose one continuous retaining wall as the waterline recedes.
  const v=Math.round(159*drop)
  if(v){
   function wall(x,z,w,h,slope=0){
    c.save();c.translate(x,z);c.transform(1,slope,0,1,0,0)
    c.drawImage(sheet,25,867-v,1724,v,0,0,w,h*drop)
    c.restore()
   }
   wall(484,347,1052,125)
   c.save();c.beginPath();c.rect(1534,347,138,249);c.clip()
   wall(1534,347,140,125,1.72)
   c.restore()
   wall(426,469,60,125,-1.93)
   wall(81,469,347,125)
   wall(0,575,83,125,-1.27)
   c.save()
   c.globalAlpha=Math.min(1,drop*5)
   c.drawImage(spill,0,318,1536,706,1100,342,440,57+142*drop)
   c.restore()
  }
  waterways.draw(c,id,1672,941,t,every)
  c.save()
  c.globalAlpha=.045+.955*Math.min(1,drop**3*1.45)
  c.drawImage(sheet,13,24,1750,233,455,619+(1-drop)*34,709,162)
  c.restore()
  c.drawImage(sheet,26,297,1095,360,76,y-8,470,240)
 }
 function people(list){
  winch.z=deck()+62
  for(const h of [shore,winch]){
   const z=h.z
   list.push({z,paint(){g.drawImage(sheet,1280,283,301,389,h.x-46,z-119,92,120)}})
  }
 }
 return {rush,assets,fieldFor,restore,action,turn,update,draw,people,
  get drop(){return drop},get moving(){return !!change},get drained(){return drop===1},
  get prompt(){return drop?'水を入れる':'水を抜く'}}
})()
