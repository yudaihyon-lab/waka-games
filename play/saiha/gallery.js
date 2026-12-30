// Third area. World coordinates stay independent of the scrolling view.
const galleryField={top:[[115,545],[3485,545]],bottom:[[115,813],[3485,813]]}
const onGallery=()=>!trial&&area===2
const galleryImage=src=>{
 const image=new Image()
 if(!trial)image.src=src
 return image
}
const artPath='../../live-your-life/design/enemies/mushikui/'
const shell={image:galleryImage(artPath+'parts-v03.webp'),angles:galleryImage(artPath+'angles-v03.webp')}
const column=galleryImage('pillar.webp')
const galleryRaw=compareLight?galleryImage('gallery.webp'):null
const galleryAssets=[column,shell.image,shell.angles,...(galleryRaw?[galleryRaw]:[])]
let scrollX=0
let softColumn
function pillars(){
 if(!softColumn){
  softColumn=document.createElement('canvas')
  softColumn.width=96;softColumn.height=144
  softColumn.getContext('2d').drawImage(column,0,0,96,144)
 }
 for(const [x,h,depth] of [[65,580,.18],[606,321,.19],[1000,760,.21],[1140,278,.21],[2770,450,.17],[3240,725,.2],[3390,330,.2],[3780,510,.19]]){
  const centre=x-scrollX*depth,w=h*2/3
  if(centre+w/2<scrollX||centre-w/2>scrollX+1672)continue
  g.drawImage(softColumn,centre-w/2,1010-h,w,h)
 }
}
const bugScale=.148
const bugLayer=document.createElement('canvas')
bugLayer.width=360;bugLayer.height=190
const bugCtx=bugLayer.getContext('2d')
// On the westward return only. The landing scene stays peaceful.
function bugSpot(id,joined=commission.accepted){
 if(id===10&&joined)return [764,655]
 return caveRooms[id]?.bug??(id===2?[1930,674]:null)
}
const battleRoom=()=>!!bugSpot(area)||rats.has(area)
const clearedBugs=new Set()
function initBug(enemy,x,z){
 Object.assign(enemy,{kind:'mushikui',x,z,repeat:false,hp:200,vx:0,vz:0,hit:0,wind:0,cd:.85,
  pose:0,age:0,distance:0,view:1,right:false,alerted:false,aimRoji:false,died:undefined})
}
function placeBug(id){
 rustle.reset()
 monsters.length=1;enemy=monsters[0]
 duel.reset()
 const spot=bugSpot(id)
 if(!spot){
  enemy.hp=0
  if(rats.has(id)){
   Object.assign(enemy,{died:-10,alerted:false,wind:0,pose:0})
   rats.place(id);rats.focus()
  }
  return
 }
 initBug(enemy,...spot)
 rats.place(id)
 if(id===47||clearedBugs.has(id)){enemy.hp=0;enemy.died=-10}
}
function bugPose(e,id){
 if(e.pose!==id){e.pose=id;e.age=0}
}
function updateBug(e,dt){
 if(!e.hp||!companion.actor.hp)return
 if(!e.hit)dt*=1.55
 e.age+=dt
 if(e.hit>0){
  e.hit=Math.max(0,e.hit-dt)
  interior.vault.move(e,e.vx*dt,e.vz*dt/.55)
  e.vx*=Math.exp(-dt*10);e.vz*=Math.exp(-dt*10)
  bugPose(e,5)
  return
 }
 if(e.pose===5)bugPose(e,0)
 const prey=companion.focus(e)
 const dx=prey.x-e.x,dz=(prey.z-e.z)/.55,r=Math.hypot(dx,dz)
 if(e.pose===3){
  e.wind=Math.max(0,Mushikui.lengths[3]-e.age)
  if(!e.wind)bugPose(e,4)
  return
 }
 if(e.pose===4){
  if(e.age>=Mushikui.biteTime&&e.age-dt<Mushikui.biteTime){
   duel.bite(point=>{
    if(point===p&&p.h>=50)return false
    const x=point.x-e.x,z=(point.z-e.z)/.55
    const along=x*e.ax+z*e.az
    return along>=-14&&along<=174&&Math.abs(x*e.az-z*e.ax)<72
   },e)
  }
  if(e.age>=Mushikui.lengths[4]){bugPose(e,0);e.cd=.54}
  return
 }
 if(Math.abs(dx)>6)e.right=dx>0
 if(r>4)e.view=Math.abs(dz)<Math.abs(dx)*.46?1:dz>0?0:2
 if(!e.alerted){
  if(r<475){e.alerted=true;bugPose(e,2)}
  return
 }
 if(e.pose===2&&e.age<.5)return
 if(duel.plan(e,dt,dx,dz,r))return
 e.cd=Math.max(0,e.cd-dt)
 if(r>115){
  bugPose(e,1)
  const step=Math.min(r-112,133*dt)
  interior.vault.move(e,dx/r*step,dz/r*step)
  e.distance+=step/bugScale
 }else if(!e.cd){
  e.ax=r?dx/r:e.right?1:-1;e.az=r?dz/r:0
  e.wind=Mushikui.lengths[3];bugPose(e,3)
 }else bugPose(e,0)
}
const drawBladeWord=trial?null:createWordDrop('刃','#65dcff')
function drawEncounter(){
 if(trial)return batDraw()
 if(area===47)return crocodile.draw(g,monsters[0])
 const clip=caveRooms[area]?.clipActor
 g.save()
 if(clip)clip(g,monsters[0].z)
 drawBug()
 g.restore()
}
function drawBug(){
 const e=monsters[0]
 if(e.x<scrollX-200||e.x>scrollX+1872)return
 if(!e.hp&&t-e.died>=1){
  if(area!==2||bladeTaken)return
  const a=scene==='word'?wordAge:0
  const pull=ease((a-4)/.8)
  const dx=p.x+p.dir*157*k,dz=p.z-411*k
  const size=1-ease((a-5.9)/.45)
  if(size>0){
   g.save()
   g.translate(mix(e.x,dx,pull),mix(e.z-55,dz,pull))
   g.scale(size,size)
   drawBladeWord(g,0,55,t-e.died-1+a,1-pull)
   g.restore()
  }
  if(a>4.4&&a<5.2){
   const light=Math.sin(Math.PI*(a-4.4)/.8)
   Sen.flare(g,dx,dz,57*light,7*light,'#65dcff')
  }
  return
 }
 const id=!e.hp?6:e.hit>0?5:e.pose
 const age=id===6?t-e.died:id===5?(1-e.hit/e.hitDuration)*.85:e.age%Mushikui.lengths[id]
 const leap=id===4?Mushikui.travel(id,age)*bugScale:0
 const x=e.x+leap*(e.ax||0),y=e.z+leap*(e.az||0)*.55-(e===enemy?crescent.lift():0)
 const ctx=bugCtx
 ctx.clearRect(0,0,360,190)
 ctx.save();ctx.translate(180,150);ctx.scale(e.right?-bugScale:bugScale,bugScale)
 Mushikui.draw(ctx,shell,id,age,e.distance,false,e.view)
 ctx.restore()
 EnemyReaction.tint(ctx,duel.warning(e))
 g.save();rustle.leap(e)
 g.drawImage(bugLayer,x-180,y-150)
 if(e.hp)EnemyReaction.glint(g,e,x,y,100)
 g.restore()
}
