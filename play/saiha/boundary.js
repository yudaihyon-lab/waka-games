// SCENE 12. The entire new ground plate sits behind the old cliff edge.
const boundary=(()=>{
 const plate=new Image()
 function asset(){
  if(!plate.src)plate.src='layers/boundary.webp'
  return plate
 }
 const areaMap=sceneLights[25],scale=areaMap.scale
 const sealed=areaMap.floor
 const origin=-810,stride=55,count=54
 const path=createFootpath({origin,stride,count,road:()=>648,slope:0,depth:.63})
 // Walkability uses the last landed foot, never the animated leading edge.
 const fields=new Map()
 function section(n){
  if(!n)return {field:caveRooms[25].field,floor:sealed}
  if(!fields.has(n)){
   const floor=new Path2D(sealed)
   const left=-origin-stride*n
   floor.rect(left,612,928-left,72)
   // Leave room for the pack once the party has entered the mist.
   const clearance=left+clamp((n-14)*28,0,133)
   fields.set(n,{floor,field:caveMovement((x,z)=>x>=clearance&&mask.isPointInPath(floor,x,z))})
  }
  return fields.get(n)
 }
 const savedSteps=well=>!well?.boundary?0:Number.isInteger(well.steps)?clamp(well.steps,3,count):14
 function fieldFor(saved){return section(saved?savedSteps(saved.well):path.steps).field}
 function reveal(n){
  areaMap.floor=section(n).floor
  if(area===25)field=section(n).field
 }
 function cross(dt,man){
  path.cross((x,z)=>{
   const goal=-x
   man.dir=2;man.z=z
   man.x=Math.max(goal,man.x-dt*80)
   const old=Math.floor(man.phase*2)
   Zufuru.advance(man,dt,true)
   if(old!==Math.floor(man.phase*2)){
    sample('step',0,0,.32,.63,.69);cloth()
   }
   return man.x===goal
  },reveal)
 }
 function sceneStep(dt,man){
  path.tick(dt)
  if(path.steps<3)cross(dt,man)
  else{
   man.dir=clock>18.54?6:2
   Zufuru.advance(man,dt,false)
  }
 }
 function place(man){
  Object.assign(man,{x:-origin-stride*path.steps,z:648,dir:6,speed:0})
 }
 const talk=[
  ['ロジ','ちなみにお前はどこに行くんだ？',3.4],
  ['男','この先に用がある',2.5],
  ['ロジ','ここがどこだか分かってるのか？',3.4],
  ['男','ああ',1.6],
  ['ロジ','目的地はどこだ',2.2],
  ['男','……まるで聞き取りだな',2.9],
  ['ロジ','探偵なもんで',2.1],
  ['男','星見の丘だ',2.5],
  ['ロジ','行ってみるか？',2.3],
  ['サイハ','うん！',1.8]
 ]
 let line=-1,age=0
 function restore(well){
  const at=well?.routeTalk
  line=Number.isInteger(at)&&at>=0&&at<=talk.length?at:-1
  age=0
  path.restore(savedSteps(well))
  areaMap.floor=section(path.steps).floor
 }
 function walk(dt,man){
  if(document.hidden)return
  path.tick(dt)
  if(path.steps<count){
   if(path.steps<14||companion.point.x-man.x<340||man.x!==-origin-stride*path.steps)cross(dt,man)
   else Zufuru.advance(man,dt,false)
  }
  else{man.dir=6;Zufuru.advance(man,dt,false)}
  if(line<0){
   if(companion.point.x>935)return
   line=0
  }
  if(!talk[line]||companion.point.x>1120)return
  age+=dt
  if(age>=talk[line][2]){age=0;line++}
 }
 function bubble(ctx,roji,man){
  if(talk[line]&&companion.point.x<=1120)westTalk.balloon(ctx,roji,talk[line],age,man)
 }
 let surface
 function ground(ctx){
  if(!path.steps)return
  if(!surface){
   surface=document.createElement('canvas')
   surface.width=170+stride*count;surface.height=160
   const c=surface.getContext('2d')
   pearlRoad(c)
   c.save()
   const blend=c.createLinearGradient(0,0,1024,0)
   blend.addColorStop(0,"#fff");blend.addColorStop(.46,"#fff");blend.addColorStop(1,"#fff0")
   c.globalCompositeOperation="destination-out";c.fillStyle=blend;c.fillRect(0,0,1024,160)
   c.globalCompositeOperation="destination-over"
   c.drawImage(plate,0,258,2172,87,0,0,1024,160)
   c.restore()
   const tint=c.createLinearGradient(0,0,0,160)
   tint.addColorStop(0,'#c4faff');tint.addColorStop(.5,'#4174a32a');tint.addColorStop(1,'#6ecbff')
   c.globalAlpha=.3;c.fillStyle=tint;c.fillRect(0,0,1024,160)
  }
  ctx.save();ctx.scale(-1/scale,1/scale)
  const front=origin+stride*path.steps
  const tip=Math.max(front,-reunion.traveler.x+25)
  path.draw(ctx,surface,tip)
  ctx.restore()
 }
 function light(ctx){
  if(!path.steps)return
  ctx.save();ctx.scale(-1/scale,1/scale)
  path.wave(ctx)
  if(path.steps>=14&&path.steps<count){
   const x=-reunion.traveler.x
   ctx.save();ctx.translate(x,648)
   const bloom=ctx.createRadialGradient(0,0,0,0,0,104)
   bloom.addColorStop(0,'#fff');bloom.addColorStop(.38,'#a4ecffa8');bloom.addColorStop(1,'#a2cdff00')
   ctx.fillStyle=bloom;ctx.fillRect(-104,-104,208,208)
   ctx.lineWidth=3;ctx.strokeStyle='#fff'
   ctx.beginPath();ctx.ellipse(0,0,74,25,0,-1.2,1.9);ctx.stroke()
   ctx.restore()
  }
  path.impact(ctx)
  ctx.restore()
 }
 function membrane(){
  if(scene!=='reunion'||clock<9||clock>16.3)return
  const t=clock-13.7,fade=ease((clock-9)/.74)*(1-ease(t/1.82))
  g.save();g.translate(722,649)
  g.globalCompositeOperation='lighter'
  const edge=(i,j)=>[i*27-72+13*S(j*5+i),j*51-287+i*12]
  for(let i=0;i<5;i++)for(let j=0;j<6;j++){
   const gleam=.5+.5*S(i*4+j*7+time*2.2)
   g.globalAlpha=fade*(.03+gleam*.12)
   g.fillStyle=['#a768de','#46baff','#fff5ff'][(i+j)%3]
   g.strokeStyle='#c0faff';g.lineWidth=1.8
   g.beginPath();g.moveTo(...edge(i,j));g.lineTo(...edge(i+1,j))
   g.lineTo(...edge(i+1,j+1));g.closePath()
   g.fill();g.stroke()
   g.globalAlpha*=.5
   g.beginPath();g.moveTo(...edge(i,j));g.lineTo(...edge(i+1,j+1));g.lineTo(...edge(i,j+1));g.closePath()
   g.fill();g.stroke()
  }
  g.globalAlpha=1;g.translate(-82,-270)
  unravel.threads(g,t,158,303)
  g.restore()
 }
 return {cameraMin: -2350,walk,bubble,save:()=>line,ground,light,asset,restore,fieldFor,membrane,sceneStep,place,
  get opened(){return path.steps>0},get steps(){return path.steps}}
})()
