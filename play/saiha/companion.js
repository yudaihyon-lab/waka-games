// Follow the route the leader actually walked, including bends around residents.
// Coordinates are world pixels, with the same foreshortening as core.move.
const companion=(()=>{
 const banner=$('joined'),gap=120
 const state={hp:100,maxHp:100,safeUntil:0,rollUntil:0,dir:0,phase:0,speed:0,time:0,run:false}
 const distance=(a,b)=>Math.hypot(a.x-b.x,(a.z-b.z)/.55)
 let attackRig,attack,readyAt=0,fighting=false
 let rig,loading,room,remaining=0
 const route=[]
 // Actors keep their identities. The map uses a separate pair of miniature sprites.
 const tempo=1.5
 let manual=false,nextCut=0,roll=null,stagger=null
 const joined=()=>commission.accepted&&rig&&room===area&&area>=10&&!trial
 const live=()=>joined()&&scene==='walk'&&battleRoom()
 // Stage directions are temporary. They never overwrite the player's selection.
 const stagedScenes=new Set(['streetTalk','bridge','peer','coat','refusal','unease',
  'passing','reunion','port','breadRide','sluiceTalk'])
 let staged=false
 const controllingRoji=()=>manual&&!staged
 const leader=()=>controllingRoji()?state:p
 function stage(next){
  if(next==='fadeOut'||next==='loadingArea')return
  const wasStaged=staged
  staged=stagedScenes.has(next)
  if(staged){
   attack=roll=stagger=null
   state.speed=0;state.run=false
  }
  if(wasStaged&&next==='walk'&&manual&&joined()){
   route.length=0
   route.push({x:state.x,z:state.z})
  }
 }
 const available=()=>scene==='walk'&&commission.accepted&&area>=10&&!trial&&(rakshaMap.has(area)||joined())
 // The atlas has one movable cursor. Story choreography still uses Saiha's marks.
 function point(){
  if(rakshaMap.has(area)||room!==area)return p
  return scene==='walk'||scene==='fadeOut'?leader():p
 }
 const engaged=()=>live()&&monsters.some(e=>e.hp&&e.alerted)
 function restore(hp,selected){
  state.hp=Number.isInteger(hp)&&hp>=0&&hp<=state.maxHp?hp:state.maxHp
  staged=false
  manual=!!(commission.accepted&&state.hp&&selected==='roji')
 }
 function switchTo(roji){
  if(roji===manual)return
  resetInput()
  crescent.cancel()
  if(rakshaMap.has(area))rakshaMap.reverse()
  manual=roji;nextCut=t+.18
  p.chain=0
  // Reverse the existing path when changing ends of a winding trail.
  if(!rakshaMap.has(area)){
   route.reverse()
   route.push({x:leader().x,z:leader().z})
  }
  if(attack&&manual){attack=null;readyAt=t+.08}
  if(attack)attack.automatic=true
 }
 function swap(){
  if(!available()||paused||!p.hp||!state.hp||cistern.moving)return
  if(crescent.binding||crescent.active||special||fan.active||roll||p.dodge)return
  switchTo(!manual)
 }
 function endBattle(){
  if(!joined()||(!state.hp&&!p.hp))return
  if(!state.hp){state.hp=Math.ceil(state.maxHp/4);stagger=null}
  if(!p.hp){
   p.hp=Math.ceil(p.maxHp/4);p.inv=1;p.kx=p.kz=0
   if(!manual)switchTo(true)
   p.x=state.x;p.z=state.z;faceDir=state.dir
   reset()
  }
 }
 function focus(e){
  if(!live()||!state.hp)return p
  if(!p.hp)return state
  // Prefer the closer fighter. Keep a small margin to prevent target jitter.
  const diff=distance(state,e)-distance(p,e)
  if(Math.abs(diff)>30)e.aimRoji=diff<0
  return e.aimRoji?state:p
 }
 function hit(contains,e,power){
  if(!live()||!state.hp||!contains(state))return false
  if(t<state.safeUntil)return true
  const dx=state.x-e.x,dz=(state.z-e.z)/.55,r=Math.hypot(dx,dz)||1
  attack=null;roll=null
  state.hp=Math.max(0,state.hp-Growth.incoming(profile,'roji',power,state,p.hp>0))
  state.safeUntil=t+.78
  state.speed=0;state.run=false
  stagger={at:t,dx:dx/r,dz:dz/r}
  readyAt=t+.3;shake=Math.max(shake,6)
  hurtSound()
  if(!state.hp)switchTo(false)
  return true
 }
 function nearest(origin){
  let best=null,d=Infinity
  for(const e of monsters){
   if(!e.hp)continue
   const r=distance(origin,e)
   if(r<d&&clear(origin,e)){best=e;d=r}
  }
  return best
 }
 function supportMotion(){
  if(rakshaMap.has(area))return ctrl.playerInput()
  if(!engaged())return {x:0,z:0,run:false,v:0}
  const foe=enemy.hp&&enemy.alerted&&distance(p,enemy)<550&&clear(p,enemy)?enemy:null
  const goal=foe||state,r=distance(p,goal)
  if(r<(foe?132:145)||!clear(p,goal))return {x:0,z:0,run:false,v:0}
  return {x:(goal.x-p.x)/r,z:(goal.z-p.z)/(.55*r),run:r>300,v:255}
 }
 function support(){
  if(!manual||!engaged()||!p.hp||p.melee||p.dodge||t<nextCut||t-p.hitAt<.28)return
  if(enemy.hp&&enemy.alerted&&distance(p,enemy)<150&&clear(p,enemy)){
   ctrl.beginAttack(true,'A',true)
   nextCut=t+.53
  }
 }
 function begin(foe,automatic){
  state.speed=0;state.run=false
  if(foe)state.dir=heading(foe)
  const stats=Growth.status(profile,'roji')
  attack={start:t,power:stats.atk,next:0,points:[],swung:[],automatic,foe,locked:!!foe}
 }
 function bind(dir){
  attack=null;state.speed=0;state.run=false;state.dir=dir
  state.safeUntil=Math.max(state.safeUntil,t+.82)
  target=null
 }
 function command(key){
  if(crescent.binding||!manual||!live()||!monsters.some(e=>e.hp)||paused||!state.hp||key!=='A'||attack||roll||t<readyAt)return
  const m=ctrl.playerInput(),aimed=Math.hypot(m.x,m.z)>.12
  if(aimed)state.dir=heading({x:state.x+m.x,z:state.z+m.z*.55})
  begin(aimed?null:nearest(state),false)
 }
 function evade(){
  if(crescent.binding||!manual||!live()||paused||!state.hp||t<state.rollUntil||stagger&&t-stagger.at<.15)return
  const m=ctrl.playerInput(),r=Math.hypot(m.x,m.z)
  const a=state.dir*Math.PI/4
  roll={at:t,x:r>.12?m.x/r:Math.sin(a),z:r>.12?m.z/r:-Math.cos(a)}
  state.safeUntil=Math.max(state.safeUntil,t+Growth.combat(profile,'roji').invincible)
  state.rollUntil=t+duel.dodgeDelay
  attack=null;readyAt=t+.22;play('swing')
 }
 // Both heels plant at the boundaries of the two half cycles.
 function advanceFeet(distanceMoved){
  if(distanceMoved<=.01)return
  const phase=state.phase+distanceMoved/Gait.cycle('roji',state.run,field.scale??.32)
  if(!roll&&Math.floor(phase*2)!==Math.floor(state.phase*2))footstep(state.x,state.z,'roji',state.run)
  state.phase=phase%1
 }
 function walk(dt,m){
  const x=state.x,z=state.z,speed=m.run?groundRunSpeed():m.v
  interior.vault.move(state,m.x*speed*dt,m.z*speed*dt)
  const moved=distance({x,z},state)
  if(stick?.id===-2&&moved<.001)target=null
  state.run=moved>.01&&m.run
  state.speed=moved>.01?speed:0
  if(moved>.01){
   state.dir=heading({x:state.x+state.x-x,z:state.z+state.z-z})
   advanceFeet(moved)
  }
 }
 function control(dt){
  if(roll){
   if(t-roll.at<.22){walk(dt,{...roll,v:660,run:false});return}
   roll=null
  }
  if(attack){strike();return}
  if(live()&&(input.attack||keys.has('KeyJ')))command('A')
  if(!attack)walk(dt,ctrl.playerInput())
 }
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
  attack=null;readyAt=0;fighting=false;stagger=roll=null;state.safeUntil=state.rollUntil=0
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
    if(controllingRoji()){
     state.x=p.x;state.z=p.z
     p.x+=dx;p.z+=dz
    }
    route.push({x:leader().x,z:leader().z})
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
 function aim(enemy){
  const a=state.dir*Math.PI/4,dx=enemy.x-state.x,dz=(enemy.z-state.z)/.55
  const forward=-dx*Math.sin(a)+dz*Math.cos(a)
  if(!enemy.hp||forward<0||Math.hypot(dx,dz)>398||
     Math.abs(dx*Math.cos(a)+dz*Math.sin(a))>163||!clear(state,enemy))return null
  return {x:enemy.x,z:enemy.z-49-crescent.lift()}
 }
 function strike(){
  const age=(t-attack.start)*tempo
  for(const [i,at] of RojiAttack.hits.entries()){
   if(i<attack.next||age<at-.17)continue
   if(!attack.foe?.hp)attack.foe=nearest(state)
   const enemy=attack.foe
   if(!attack.swung[i]){
    attack.swung[i]=true
    if(enemy&&(attack.automatic||attack.locked))state.dir=heading(enemy)
    sample('swing',0,0,.24,i===2?.78:1.15,.27)
   }
   const target=attack.points[i]=enemy&&aim(enemy)
   if(age<at)continue
   attack.next=i+1
   if(!target)continue
   if(manual)crescent.charge()
   starStrike('roji',i+1,[enemy],attack.power*[.32,.4,.6][i],i===2)
   sample('hit',0,0,.25,i===2?.81:1.22,.34)
   shake=Math.max(shake,i===2?5:2)
   if(i===2&&enemy.hp&&!enemy.broken){
    enemy.wind=0;enemy.cd=.42;enemy.hit=enemy.hitDuration=.26
    enemy.vx=enemy.vz=0
   }
  }
  if(age>=3.64){attack=null;readyAt=t+(manual?.08:.42)}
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
   advanceFeet(step)
   return
  }
  state.dir=heading(enemy)
  if(t>=readyAt&&aim(enemy))begin(enemy,true)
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
  if(scene==='sluiceTalk'){state.run=false;state.speed=0;return}
  if(area===35&&scene==='breadRide'){route.length=0;route.push({x:p.x,z:p.z});return}
  if(area===35&&(scene==='port'||scene==='fadeIn'&&!polakino.seen)){
   polakino.follow(state);route.length=0;route.push({x:p.x,z:p.z})
   return
  }
  if(scene==='passing'||scene==='reunion'||(scene==='fadeIn'||scene==='fadeOut')&&arrival==='reunion'){
   if(scene==='fadeIn')reunion.actors(0)
   route.length=0;route.push({x:p.x,z:p.z})
   return
  }
  if(!trial&&scene==='coat'){
   oldWell.hideBehind(state)
   // Resume following from the hiding spot, not from the ladder.
   route.length=1
   route[0].x=p.x;route[0].z=p.z
   return
  }
  if(scene==='bridge'||!trial&&scene!=='walk'&&area>=17&&area<=24){state.speed=0;state.run=false;state.dir=2}
  if(scene!=='walk'||dt<=0)return
  if(crescent.binding){crescent.updateBinding();return}
  if(battleRoom()){
   if(!monsters.some(e=>e.hp))endBattle()
   else if(!p.hp&&state.hp)switchTo(true)
   if(!state.hp)return
   if(stagger){
    const age=t-stagger.at
    if(age<.28){
     const push=dt*400*Math.exp(-10*age)
     interior.vault.move(state,stagger.dx*push,stagger.dz*push)
     return
    }
    stagger=null
   }
   if(!manual)roll=null
  }
  if(manual){
   control(dt)
   if(!p.hp||engaged()||p.melee||p.dodge||t-p.hitAt<.28){fighting=true;return}
  }
  if(!p.hp)return
  if(!manual&&(attack||battleRoom()&&enemy.alerted&&enemy.hp&&distance(p,enemy)<750)){
   fighting=true
   fight(dt)
   return
  }
  const front=leader(),rear=manual?p:state
  if(fighting){
   fighting=false
   route.length=0;route.push({x:front.x,z:front.z})
  }
  westTalk.update(dt)
  const last=route.at(-1)
  if(distance(last,front)>.01)route.push({x:front.x,z:front.z})
  // Keep the final gap on the polyline. Consume only excess path length.
  let length=distance(rear,route[0])
  for(let i=1;i<route.length;i++)length+=distance(route[i-1],route[i])
  const spacing=area===44&&cistern.moving?76:gap
  let travel=Gait.follow(manual?'saiha':'roji',length-spacing,dt,Math.max(630,groundRunSpeed()*1.14))
  let dir=manual?faceDir:state.dir
  const moved=travel
  while(travel>.001&&route.length){
   const goal=route[0],d=distance(rear,goal)
   if(d>.01)dir=(8+Math.round(Math.atan2(rear.x-goal.x,(goal.z-rear.z)/.55)*4/Math.PI))%8
   if(d<=travel){
    rear.x=goal.x;rear.z=goal.z;route.shift();travel-=d
   }else{
    rear.x+=(goal.x-rear.x)*travel/d
    rear.z+=(goal.z-rear.z)*travel/d
    break
   }
  }
  const running=moved/dt>330
  if(moved<=.01&&distance(rear,front)>1)dir=(8+Math.round(Math.atan2(rear.x-front.x,(front.z-rear.z)/.55)*4/Math.PI))%8
  if(manual){
   faceDir=dir;poseId=moved>.01?(running?2:1):0
   k=worldActorScale(p.z)
   cycle+=moved/Gait.cycle('saiha',running,k)
  }else{
   state.dir=dir;state.run=running
   state.speed=moved>.01?(state.run?405:145):0
   advanceFeet(moved)
  }
 }
 function draw(profile){
  state.stride=scene==='walk'&&!roll&&state.speed>1?Gait.reach('roji',state.run):1
  const {x,z}=state
  const scale=(field.scale??.32)*.99
  const paintBody=paint=>profile?lighting.paintActor(g,profile,x,z,paint,!!attack):paint(g)
  if(!state.hp||stagger||roll){
   const fallen=!state.hp
   const recoil=fallen?1:stagger?Math.sin(Math.PI*Math.min(1,(t-stagger.at)/.28)):0
   g.save()
   g.translate(x,z)
   g.rotate(fallen?-1.32:stagger?stagger.dx*.22*recoil:roll.x*.32)
   g.scale(1,fallen?.82:1-.14*recoil-(roll?.16:0))
   g.translate(-x,-z)
   if(fallen)g.globalAlpha=.65
   paintBody(ctx=>rig(ctx,state,x,z,scale))
   g.restore()
   return
  }
  if(crescent.binding)return En.draw(crescent.binding,attackRig,state,scale,profile?paintBody:null)
  if(attack)return attackRig(g,(t-attack.start)*tempo,x,z,scale,false,state.dir,attack,profile?paintBody:null)
  paintBody(ctx=>rig(ctx,state,x,z,scale))
  if(scene==='bridge')ReactionIcons.draw(g,'!?',x,z-700*scale,clock-4.32,{scale:.85})
 }
 function conversation(){
  if(!fighting&&commission.accepted&&rig&&room===area&&area>=10&&!trial)westTalk.draw(g,state)
 }
 // Translate the whole follower trail with a moving floor.
 function lift(dz){state.z+=dz;for(const point of route)point.z+=dz}
 return {bind,get canBind(){return manual&&live()&&state.hp>0&&!roll&&!stagger},stage,leave(){room=null},clear,lift,prepare,join,update,draw,conversation,restore,swap,focus,hit,command,evade,support,supportMotion,endBattle,
  get active(){return controllingRoji()},get point(){return point()},get available(){return !!available()},
  get facing(){return point()===p?faceDir:state.dir},get key(){return controllingRoji()?'roji':'saiha'},
  get busy(){return manual?!!(crescent.binding||attack||roll||stagger):!!(p.melee||p.dodge||special||crescent.active||slidePose)},
  get actor(){return leader()},get roji(){return state},
  get present(){return !!live()},get attacking(){return !!attack},get depth(){
  return commission.accepted&&rig&&room===area&&area>=10&&!trial?state.z:null
 }}
})()
