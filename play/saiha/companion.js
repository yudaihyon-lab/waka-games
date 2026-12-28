// Follow the route Saiha actually walked, including bends around residents.
// Coordinates are world pixels, with the same foreshortening as core.move.
const companion=(()=>{
 const banner=$('joined'),gap=120
 const state={dir:0,phase:0,speed:0,time:0,run:false}
 const distance=(a,b)=>Math.hypot(a.x-b.x,(a.z-b.z)/.55)
 let rig,loading,room,remaining=0
 const route=[]
 function prepare(){
  if(!loading)loading=Promise.all(['turnaround-v9','trousers','coat','accessories','front-v9'].map(async name=>{
   const image=new Image()
   image.src='../../live-your-life/tests/roji/'+name+'.png'
   await image.decode()
   return image
  })).then(images=>{rig=RojiDirectionsV9.rig(...images)}).catch(error=>{loading=null;throw error})
  return loading
 }
 function join(){
  banner.hidden=false
  remaining=3.8
  rojiMusic.play('join')
 }
 function reset(){
  room=area
  route.length=0
  const angle=faceDir*Math.PI/4
  // Search a walkable approach behind the player; at a doorway try either side.
  const turns=faceDir%4===0?[1,-1,2,-2,0,3,-3,4]:[0,1,-1,2,-2,3,-3,4]
  for(const radius of [gap,94,64,0]){
   for(const turn of turns){
    const a=angle+turn*Math.PI/4
    const dx=radius*Math.sin(a),dz=-radius*.55*Math.cos(a)
    let clear=true
    for(let j=1;j<=24;j++)if(!valid(p.x+dx*j/24,p.z+dz*j/24)){clear=false;break}
    if(!clear&&radius)continue
    Object.assign(state,{x:p.x+dx,z:p.z+dz,dir:faceDir,run:false,speed:0,phase:0})
    route.push({x:p.x,z:p.z})
    return
   }
  }
 }
 function update(dt){
  if(remaining>0){
   remaining=Math.max(0,remaining-dt)
   banner.style.opacity=ease((3.8-remaining)/.25)*ease(remaining/.6)
   banner.hidden=!remaining
  }
  if(!commission.accepted||!rig||area<10||trial)return
  if(room!==area)reset()
  state.time+=dt
  if(scene!=='walk'||dt<=0)return
  westTalk.update(dt)
  const last=route.at(-1)
  if(distance(last,p)>.01)route.push({x:p.x,z:p.z})
  // Keep the final gap on the polyline. Consume only excess path length.
  let length=distance(state,route[0])
  for(let i=1;i<route.length;i++)length+=distance(route[i-1],route[i])
  let travel=Math.min(Math.max(0,length-gap),dt*630)
  const moved=travel
  while(travel>.001&&route.length){
   const goal=route[0],d=distance(state,goal)
   if(d>.01)state.dir=(8+Math.round(Math.atan2(state.x-goal.x,(goal.z-state.z)/.55)*4/Math.PI))%8
   if(d<=travel){
    state.x=goal.x;state.z=goal.z;route.shift();travel-=d
   }else{
    state.x+=(goal.x-state.x)*travel/d
    state.z+=(goal.z-state.z)*travel/d
    break
   }
  }
  if(moved>.01){
   state.run=poseId===2||moved/dt>330
   state.speed=state.run?405:145
   state.phase=(state.phase+moved/((state.run?928:600)*(field.scale??.32)))%1
  }else{
   state.run=false;state.speed=0
   if(distance(state,p)<60)reset()
   state.dir=(8+Math.round(Math.atan2(state.x-p.x,(p.z-state.z)/.55)*4/Math.PI))%8
  }
 }
 function draw(profile){
  const {x,z}=state
  const paint=ctx=>rig(ctx,state,x,z,(field.scale??.32)*.99)
  if(profile)lighting.paintActor(g,profile,x,z,paint)
  else paint(g)
 }
 function conversation(){
  if(commission.accepted&&rig&&room===area&&area>=10&&!trial)westTalk.draw(g,state)
 }
 return {prepare,join,update,draw,conversation,get depth(){
  return commission.accepted&&rig&&room===area&&area>=10&&!trial?state.z:null
 }}
})()
