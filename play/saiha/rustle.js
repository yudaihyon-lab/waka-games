// Optional repeat encounters. Each pair is a cue in the scenery and a walkable
// landing, in background coordinates before the map's scale is applied.
const rustle=(()=>{
 const sites={
  2:[[930,522,930,577],[2440,522,2440,577],[3030,521,3030,577]],
  4:[[423,417,458,470],[1334,356,1334,416]],
  6:[[805,990,805,925],[1630,990,1630,921],[1230,399,1230,470]],
  19:[[415,728,415,658],[1140,728,1140,658]],
  22:[[111,607,206,607],[1470,419,1371,419],[876,887,876,802]],
  23:[[1410,302,1410,432],[1090,851,1090,766]],
  24:[[101,428,219,428],[913,460,786,460],[580,889,580,758]],
  43:[[145,550,213,550],[808,852,808,763],[1477,426,1393,453]],
  45:[[455,592,455,504],[1160,631,1160,536],[1047,164,1047,258]]
 }
 const button=document.createElement('button')
 button.hidden=true;button.id='rustleAction';button.textContent='調べる'
 button.style.cssText='position:absolute;z-index:31;transform:translate(-50%,-100%);min-height:44px;min-width:86px;border:1px solid #e7ca8d;border-radius:22px;background:#102130ee;color:#fff4d9;font-size:clamp(14px,3vh,20px);touch-action:manipulation'
 $('game').append(button)
 const distance=(a,b)=>Math.hypot(a.x-b.x,(a.z-b.z)/.55)
 let spot,previous,walker,lastX,lastZ,remaining,held,spawned
 function reset(){
  spot=previous=walker=spawned=null
  remaining=150;held=false;button.hidden=true
 }
 function safe(){
  return scene==='walk'&&!paused&&companion.actor.hp&&!p.melee&&!p.h&&!p.dodge&&!special&&!crescent.active&&!companion.attacking&&!slidePose
 }
 function nearby(){
  const a=companion.actor
  if(!spot||distance(a,spot)>190)return false
  // Do not reach through a wall or across a gap in a bridge.
  for(let i=1;i<6;i++)if(!valid(mix(a.x,spot.x,i/6),mix(a.z,spot.z,i/6)))return false
  return true
 }
 function choose(a){
  const s=sceneLights[area].scale||1
  const options=sites[area].map(([cx,cz,x,z],id)=>({id,cx:cx*s,cz:cz*s,x:x*s,z:z*s}))
   .filter(q=>valid(q.x,q.z))
  const visible=options.filter(q=>Math.abs(q.x-a.x)<720&&Math.abs(q.z-a.z)<370)
  const local=visible.length?visible:options
  const others=local.filter(q=>q.id!==previous)
  const pool=others.length?others:local
  return pool.sort((u,v)=>distance(a,u)-distance(a,v))[0]
 }
 function inspect(){
  if(!safe()||!nearby()||monsters.some(e=>e.hp))return false
  const {x,z,id,cx,cz}=spot
  previous=id;spot=null;button.hidden=true;target=null
  remaining=rand(4400,7200)
  // Never put repeat enemies in the fixed enemy or rat save masks.
  monsters.length=1
  if(rats.has(area)){
   enemy=rats.create(area,x,z,0,1)
   monsters.push(enemy)
  }else{
   enemy=monsters[0]
   initBug(enemy,x,z)
   duel.reset()
   bugPose(enemy,2)
  }
  enemy.alerted=true;enemy.repeat=true
  enemy.right=companion.actor.x>x
  spawned={actor:enemy,at:t,cx,cz}
  if(area>=19)sample('poko',0,0,.35,.75,.34)
  else cloth()
  return true
 }
 button.onclick=inspect
 function update(){
  if(!sites[area])return
  const a=companion.actor
  const delta=walker===a?Math.hypot(a.x-lastX,(a.z-lastZ)/.55):0
  walker=a;lastX=a.x;lastZ=a.z
  const down=Array.from(navigator.getGamepads?.()||[]).some(pad=>pad?.buttons[0]?.pressed)
  const pressed=down&&!held;held=down
  if(!safe()||area===2&&!bladeTaken||monsters.some(e=>e.hp||t-e.died<1.2)){
   button.hidden=true;return
  }
  if(!spot){
   if(delta<=0||delta>60)return
   remaining-=delta*((a===p?poseId===2:a.run)?2:1)
   if(remaining>0)return
   spot=choose(a)
   if(!spot)return
   if(area>=19)sample('poko',0,0,.35,.88,.23)
   else cloth()
  }
  if(!nearby())button.hidden=true
  else if(pressed)inspect()
 }
 function draw(){
  if(!spot||scene!=='walk')return
  const {cx,cz}=spot
  g.save();g.translate(cx,cz)
  const water=area>=19
  const u=t%1.65/1.65
  g.lineCap='round'
  if(water){
   for(let i=0;i<3;i++){
    const v=(u+i/3)%1
    g.globalAlpha=Math.sin(pi*v)
    g.beginPath();g.ellipse(0,0,16+76*v,5+23*v,0,0,pi*2)
    g.lineWidth=6;g.strokeStyle='#143d4d';g.stroke()
    g.lineWidth=2.8;g.strokeStyle='#b6faff';g.stroke()
   }
  }
  for(let i=0;i<9;i++){
   const a=(u+i*.071)%1
   if(a>.44)continue
   const v=a/.44,h=Math.sin(pi*v)
   g.save();g.translate((i%2?-1:1)*(9+i*6)*v,-h*(24+i%4*11))
   g.rotate(v*5+i);g.globalAlpha=h
   g.fillStyle=water?'#bffaff':'#b79ce8';g.strokeStyle=water?'#518fb9':'#392d56'
   g.beginPath();g.ellipse(0,0,water?3:7,5,0,0,pi*2);g.fill();g.stroke();g.restore()
  }
  g.restore()
 }
 function prompt(){
  if(!spot||!safe()||!nearby()){button.hidden=true;return}
  const r=screen1.getBoundingClientRect(),s=r.width/1672
  const x=r.left+(spot.cx-scrollX)*s,y=r.top+(spot.cz-scrollZ-44)*s
  button.style.left=clamp(x,55,innerWidth-55)+'px'
  button.style.top=clamp(y,100,innerHeight*.69)+'px'
  button.hidden=false
 }
 function entering(e){
  return spawned?.actor===e&&e.hp&&t-spawned.at<.32
 }
 function leap(e){
  if(!entering(e))return
  const u=(t-spawned.at)/.32
  g.translate((spawned.cx-e.x)*(1-u),(spawned.cz-e.z)*(1-u)-Math.sin(pi*u)*85)
  g.globalAlpha*=Math.min(1,u*5)
 }
 return {reset,update,inspect,draw,prompt,entering,leap}
})()
