// Follow the route Saiha actually walked, including bends around residents.
// Coordinates are world pixels, with the same foreshortening as core.move.
const companion=(()=>{
 const banner=$('joined'),gap=120
 const state={dir:0,phase:0,speed:0,time:0,run:false}
 const distance=(a,b)=>Math.hypot(a.x-b.x,(a.z-b.z)/.55)
 let attackRig,attack,readyAt=0,fighting=false
 let rig,loading,room,remaining=0
 const route=[]
 function prepare(){
  if(!loading)loading=Promise.all(['turnaround-v9','trousers','coat','accessories','front-v9'].map(async name=>{
   const image=new Image()
   image.src='../../live-your-life/tests/roji/'+name+'.png'
   await image.decode()
   return image
  })).then(images=>{rig=RojiDirectionsV9.rig(...images);attackRig=RojiAttack.rig(...images)}).catch(error=>{loading=null;throw error})
  return loading
 }
 function join(){
  banner.hidden=false
  remaining=3.8
  rojiMusic.play('join')
 }
 function reset(){
  attack=null;readyAt=0;fighting=false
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
 // Keep the fight on the same clock as Saiha. Freezes and hit stop do not
 // advance the attack, and each contact is consumed exactly once.
 const heading=goal=>(8+Math.round(Math.atan2(state.x-goal.x,(goal.z-state.z)/.55)*4/Math.PI))%8
 function clear(a,b){
  const n=Math.ceil(distance(a,b)/8)
  for(let i=1;i<=n;i++)if(!valid(mix(a.x,b.x,i/n),mix(a.z,b.z,i/n)))return false
  return true
 }
 function aim(){
  const a=state.dir*Math.PI/4,dx=enemy.x-state.x,dz=(enemy.z-state.z)/.55
  const forward=-dx*Math.sin(a)+dz*Math.cos(a)
  if(!enemy.hp||forward<68||Math.hypot(dx,dz)>398||
     Math.abs(dx*Math.cos(a)+dz*Math.sin(a))>163||!clear(state,enemy))return null
  return {x:enemy.x,z:enemy.z-49-crescent.lift()}
 }
 function strike(){
  const age=t-attack.start
  for(const [i,at] of RojiAttack.hits.entries()){
   if(i<attack.next||age<at-.17)continue
   if(!attack.swung[i]){
    attack.swung[i]=true
    if(enemy.hp)state.dir=heading(enemy)
    sample('swing',0,0,.24,i===2?.78:1.15,.27)
   }
   const target=attack.points[i]=aim()
   if(age<at)continue
   attack.next=i+1
   if(!target)continue
   damage(enemy,Math.round(attack.power*[.32,.4,.6][i]),i===2,true,true)
   sample('hit',0,0,.25,i===2?.81:1.22,.34)
   shake=Math.max(shake,i===2?5:2)
   if(i===2&&enemy.hp&&!enemy.broken){
    enemy.wind=0;enemy.cd=.42;enemy.hit=enemy.hitDuration=.26
    enemy.vx=enemy.vz=0
   }
  }
  if(age>=3.64){attack=null;readyAt=t+.75}
 }
 function fight(dt){
  if(attack){strike();return}
  // Prefer the opposite flank to keep
  // Saiha's melee lane open. Never jump across an obstacle to get there.
  const side=p.x>=enemy.x?-1:1
  let goal=null,best=Infinity
  for(const sign of [side,-side])for(const offset of [-43,43,0]){
   const pt={x:enemy.x+sign*250,z:enemy.z+offset}
   if(!valid(pt.x,pt.z)||!clear(state,pt)||!clear(pt,enemy))continue
   const score=distance(state,pt)+Math.max(0,155-distance(pt,p))*3+(offset===0?85:0)+(sign!==side?960:0)
   if(score<best){goal=pt;best=score}
  }
  state.speed=0;state.run=false
  if(goal&&(state.x-enemy.x)*(goal.x-enemy.x)<0){
   const lane={x:enemy.x,z:goal.z}
   if(distance(state,lane)>19&&clear(state,lane)&&clear(lane,goal))goal=lane
  }
  if(goal&&distance(state,goal)>18){
   const r=distance(state,goal),step=Math.min(dt*470,r)
   state.dir=heading(goal)
   state.x=mix(state.x,goal.x,step/r);state.z=mix(state.z,goal.z,step/r)
   state.run=true;state.speed=405
   state.phase=(state.phase+step/(928*(field.scale??.32)))%1
   return
  }
  state.dir=heading(enemy)
  if(t>=readyAt&&aim()&&distance(state,enemy)>190)attack={start:t,power:atk(),next:0,points:[],swung:[]}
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
  if(!trial&&scene==='coat'){
   oldWell.hideBehind(state)
   // Resume following from the hiding spot, not from the ladder.
   route.length=1
   route[0].x=p.x;route[0].z=p.z
   return
  }
  if(scene==='bridge'||!trial&&scene!=='walk'&&area>=17&&area<=24){state.speed=0;state.run=false;state.dir=2}
  if(scene!=='walk'||dt<=0)return
  if(!p.hp){attack=null;state.run=false;state.speed=0;return}
  if(attack||battleRoom()&&enemy.alerted&&enemy.hp&&distance(p,enemy)<750){
   fighting=true
   fight(dt)
   return
  }
  if(fighting){
   fighting=false
   route.length=0;route.push({x:p.x,z:p.z})
  }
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
  const scale=(field.scale??.32)*.99
  const paintBody=paint=>profile?lighting.paintActor(g,profile,x,z,paint,!!attack):paint(g)
  if(attack)return attackRig(g,t-attack.start,x,z,scale,false,state.dir,attack,profile?paintBody:null)
  paintBody(ctx=>rig(ctx,state,x,z,scale))
  if(scene==='bridge')ReactionIcons.draw(g,'!?',x,z-700*scale,clock-4.32,{scale:.85})
 }
 function conversation(){
  if(!fighting&&commission.accepted&&rig&&room===area&&area>=10&&!trial)westTalk.draw(g,state)
 }
 return {prepare,join,update,draw,conversation,get depth(){
  return commission.accepted&&rig&&room===area&&area>=10&&!trial?state.z:null
 }}
})()
