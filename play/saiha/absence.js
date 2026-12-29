// SCENE 03 — world positions are in the same 941-high projection as the gallery.
const absence=(()=>{
 const width=2069,origin=730,stride=55,count=14
 const road=x=>700-(x-origin)*.45
 const kit='../../live-your-life/tests/zufuru/'
 let body,angles,portrait,girl,wall
 function travelerAssets(){
  if(!body){
   portrait=galleryImage(man.art);girl=galleryImage(unknownGirl.art)
   body=galleryImage(kit+'kit.png')
   angles=galleryImage(kit+'views.png')
   angles.away=galleryImage(kit+'away.png')
  }
  return [body,angles,angles.away,portrait,girl]
 }
 function assets(){
  wall??=galleryImage("dead-end.webp")
  return [...travelerAssets(),wall]
 }
 const man={name:'男',art:'../../live-your-life/design/characters/zufuru/portrait.webp',crop:'width:108%;left:-5%;top:2%;transform:scaleX(-1)'}
 const traveler={x:0,z:0,dir:6,time:0,phase:0,distance:0,speed:0}
 const floor=sceneLights[3].floor
 let stage='shore',steps=0,elapsed=0,index=0,script,flashAge=1
 // Split the banks and the diagonal strip at their intersections. Only the
 // revealed length is offered to both the movement controller and tap targets.
 function bounds(n){
  // Keep one body length clear behind the man.
  const end=origin+n*stride-Math.min(100,(n-1)*50)
  const top=[[115,602],[330,602],[630,673]]
  const bottom=[[115,720],[305,832],[680,831]]
  if(!n)return {top:[...top,[730,705]],bottom:[...bottom.slice(0,2),[730,831]]}
  const strip=(x,offset)=>[x,road(x)+offset]
  top.push(strip(740,-55))
  if(n<count){
   top.push(strip(end,-55))
   if(end>785)bottom.push(strip(785,55))
   bottom.push(strip(end,55))
  }else{
   top.push(strip(1350,-55),[1530,353],[1790,293],[1990,271])
   bottom.push(strip(785,55),strip(1380,55),[1710,427],[1990,448])
  }
  return {top,bottom}
 }
 const field=bounds(0)
 function reveal(n){
  steps=n
  Object.assign(field,bounds(n))
  const clip=new Path2D(floor)
  if(n){
   const x=origin+n*stride
   clip.moveTo(650,road(650)-70);clip.lineTo(x,road(x)-70)
   clip.lineTo(x,road(x)+70);clip.lineTo(650,road(650)+70);clip.closePath()
  }
  sceneLights[3].floor=clip
 }
 function progress(m){
  const v=m.path
  if(v?.stage==='gone')return count
  return v?.stage==='follow'&&Number.isInteger(v.steps)?clamp(v.steps,3,count):0
 }
 function restore(m){
  reveal(progress(m))
  stage=!steps?'shore':m.path.stage==='gone'?'gone':'follow'
  traveler.x=origin+steps*stride
  traveler.z=road(traveler.x);traveler.dir=5
 }
 // Dialogue waits for a tap. A third entry stages movement during the line.
 const arrival=[
  [0,'行き止まり……？'],['enter'],[1,'…………'],[0,'……こんにちは'],
  [1,'……ああ'],[0,'……ここ、行き止まりみたい'],
  [1,'どいてくれ。向こうに行きたいんだ'],[0,'……向こう？'],
  ['pass'],['first'],['second'],['react'],[0,'え！？'],
  [0,'ちょ、ちょっと待って！','call'],['stop'],
  [1,'……なんだ？'],[0,'どういうこと！？'],[1,'……何がだ？'],
  [0,'だって、さっきまで壁が……！','point']
 ]
 const farewell=[
  [0,'ねえ、あなた何者なの？'],[1,'……ただの旅人だ','leave'],['leave'],
  [0,'……名前は？'],[1,'…………'],['turn'],[1,'また会ったら'],
  ['exit'],['watch'],[0,'……変な人']
 ]
 let unveilAge=Infinity
 const exitX=2005
 function showCue(){
  const [speaker,text]=script[index]
  if(text)say(speaker?man:unknownGirl,text)
  else say(null,'')
 }
 function startScene(lines){
  script=lines;index=0;elapsed=0;stage='talk'
  poseId=0;p.speed=0;faceDir=5;setScene('encounter');showCue()
  if(lines===arrival){
   traveler.x=p.x-340;traveler.z=719
  }else traveler.dir=5
 }
 function move(dt,x,z){
  const dx=x-traveler.x,dz=z-traveler.z,n=Math.hypot(dx,dz/.55)
  const u=n?Math.min(1,80*dt/n):1
  traveler.dir=dz<-.22*dx?5:6
  traveler.x+=dx*u;traveler.z+=dz*u
  const old=Math.floor(traveler.phase*2)
  Zufuru.advance(traveler,dt,true)
  if(old!==Math.floor(traveler.phase*2)){
   sample('step',0,0,.32,.63,.69);cloth()
  }
  return u===1
 }
 function cross(dt){
  if(steps===count)return true
  const x=origin+(steps+1)*stride
  // Make the surface under the leading foot as it lands.
  const arrived=move(dt,x,road(x))
  if(arrived){
   reveal(steps+1);flashAge=0
   if(steps===1)unveilAge=0
   tone(530+steps*18,920,.32,.033)
  }
  return arrived
 }
 function update(dt){
  flashAge+=dt;unveilAge+=dt
  if(stage==='gone')return
  if(stage==='shore'){
   if(p.x<550)return
   startScene(arrival)
  }
  if(stage==='follow'){
   if(steps<count)cross(dt)
   else if(p.x>=1410)startScene(farewell)
   else Zufuru.advance(traveler,dt,false)
   return
  }
  const [cue,,action]=script[index]
  const firstFrame=elapsed===0
  elapsed+=dt
  let done=false
  if(typeof cue==='number'){
   if(action==='call'&&steps<3)cross(dt)
   else if(action==='leave'&&traveler.x<1650)move(dt,1650,362)
   else Zufuru.advance(traveler,dt,false)
   if(action==='point'){
    faceDir=6
    wordReach=ease(elapsed/.32)
   }
   done=say.consume()
   if(done&&action==='point'){wordReach=0;faceDir=5}
  }else if(cue==='enter'){
   faceDir=2
   if(firstFrame)cloth()
   done=move(dt,p.x-145,715)
  }else if(cue==='pass'){
   // Pass on the near side without walking through the girl.
   faceDir=traveler.x<p.x?1:6
   done=traveler.x<p.x+59?move(dt,p.x+60,Math.min(823,p.z+54)):move(dt,origin,road(origin))
   done=done&&traveler.x>=origin
   if(done)faceDir=5
  }else if(cue==='first'||cue==='second'){
   done=cross(dt)
  }else if(cue==='react'){
   // One half-cycle is a single step. Finish revealing the far bank first.
   Zufuru.advance(traveler,dt,false)
   const u=ease(elapsed/.46)
   const dx=90*(u-ease((elapsed-dt)/.46))
   p.x+=dx
   p.z=clamp(p.z-dx*.27,border(field.top,p.x),border(field.bottom,p.x))
   k=.32*(1+(p.z-680)*.00064)
   cycle=u*.5;poseId=u<1?1:0
   done=u>=1&&unveilAge>=unveilTime
  }else if(cue==='stop'){
   done=steps>=3||cross(dt)
  }else if(cue==='turn'){
   traveler.dir=2;done=elapsed>=.48
  }else if(cue==='leave'){
   done=traveler.x>=1650||move(dt,1650,362)
  }else if(cue==='exit'){
   done=move(dt,exitX,267)
  }else if(cue==='watch'){
   done=elapsed>=1.2
  }
  if(!done)return
  elapsed=0
  index++
  // A movement completed while reading needs no empty frame.
  const next=script[index]?.[0]
  if((next==='stop'&&steps>=3)||(next==='leave'&&traveler.x>=1650))index++
  if(index===script.length){
   stage=script===arrival?'follow':'gone'
   beginWalk()
  }else showCue()
 }
 // Keep the rock grain continuous. Feather the two ends onto the banks
 // once, then expose only the part beneath the traveler.
 let stone
 function surface(bg){
  const c=document.createElement('canvas')
  c.width=960;c.height=160
  const ctx=c.getContext('2d')
  ctx.drawImage(bg,167,632,565,150,0,0,960,160)
  const shade=ctx.createLinearGradient(0,0,0,160)
  for(const [at,color] of [[0,'#c4faff'],[.14,'#14377055'],[.53,'#4174a326'],[.85,'#172f59aa'],[1,'#6ecbff']])shade.addColorStop(at,color)
  ctx.fillStyle=shade;ctx.fillRect(0,0,960,160)
  ctx.globalCompositeOperation='destination-in'
  const fade=ctx.createLinearGradient(0,0,960,0)
  for(const [at,a] of [[0,0],[.13,1],[.88,1],[1,0]])fade.addColorStop(at,'rgba(0,0,0,'+a+')')
  ctx.fillStyle=fade;ctx.fillRect(0,0,960,160)
  return c
 }
 // The missing space is invisible until the first footfall.
 const unveilTime=1.65
 let veil
 function unveil(){
  if(!veil){
   const layer=document.createElement('canvas')
   layer.width=width;layer.height=941
   veil=layer.getContext('2d')
  }
  const u=unveilAge/unveilTime,x=origin+stride,z=road(x)
  const r=1700*(.42*u+.58*u*u)
  veil.globalCompositeOperation='source-over'
  veil.drawImage(wall,0,0,width,941)
  const wave=veil.createRadialGradient(x,z,Math.max(0,r-145),x,z,r+50)
  wave.addColorStop(0,'#000')
  wave.addColorStop(.48,'#000c')
  wave.addColorStop(1,'#0000')
  veil.globalCompositeOperation='destination-out'
  veil.fillStyle=wave;veil.fillRect(0,0,width,941)
  g.drawImage(veil.canvas,0,0)
  g.save()
  g.globalCompositeOperation='lighter'
  g.globalAlpha=.6*Math.sin(Math.PI*u)
  g.fillStyle='#9ae5ff'
  for(let i=0;i<200;i++){
   const a=i*2.4,dist=r*(.84+.12*Math.cos(i*31))
   const size=1+i%4
   g.fillRect(x+Math.cos(a)*dist,z+Math.sin(a)*dist-35*u,size,size)
  }
  g.restore()
 }
 function drawFloor(bg){
  if(!steps){
   g.drawImage(wall,0,0,width,941)
   return
  }
  g.drawImage(bg,0,0,width,941)
  if(unveilAge<unveilTime)unveil()
  else veil=null
  const front=origin+steps*stride
  const growing=stage==='follow'||stage==='talk'&&script===arrival
  const tip=steps===count?1560:growing?Math.max(front,traveler.x+25):front
  stone??=surface(bg)
  g.save()
  g.translate(600,road(600));g.transform(1,-.45,0,1,0,0)
  const edge=x=>70+4*Math.sin(x*.057)+3*Math.cos(x*.14)+2*Math.sin(x*.72)
  g.beginPath()
  for(let x=0;x<tip-600;x+=7)g.lineTo(x,-edge(x))
  for(let y=-69;y<=70;y+=7)g.lineTo(tip-600+4*Math.sin(y*.35),y)
  for(let x=Math.floor((tip-600)/7)*7;x>=0;x-=7)g.lineTo(x,edge(x+65))
  g.closePath()
  g.clip()
  g.drawImage(stone,0,-80)
  if(steps<count){
   const rim=g.createLinearGradient(tip-725,0,tip-600,0)
   rim.addColorStop(0,'#43bcff00');rim.addColorStop(.84,'#6ae0ff80');rim.addColorStop(1,'#defaffef')
   g.fillStyle=rim;g.fillRect(tip-725,-80,134,160)
  }
  g.restore()
  g.save()
  g.fillStyle='#95ecff'
  for(let i=0;i<190;i++){
   const x=696+i*4.3
   if(x>=tip)break
   const a=time*1.5+i*31
   const r=1.2+Math.sin(a)
   g.globalAlpha=.45+.32*Math.sin(a)
   g.fillRect(x,road(x)+(i%2?1:-1)*(72+7*Math.sin(i*17)+5*Math.cos(a)),r,r)
  }
  g.restore()
  if(flashAge<.72){
   const a=flashAge/.72
   g.save();g.globalAlpha=1-a;g.fillStyle='#bdfaff'
   for(let i=0;i<33;i++){
    const x=front-22+Math.sin(i*37)*(25+42*a)
    g.fillRect(x,road(x)+58*Math.cos(i*8)-a*(36+i),2+i%4,2+i%3)
   }
   g.restore()
  }
 }
 function drawMan(y,behind,profile){
  if(stage==='gone'||stage==='shore'||(traveler.z<y)!==behind)return
  const {x,z}=traveler
  const draw=ctx=>Zufuru.draw(ctx,body,traveler,x,z,.56*(1+(z-680)*.00064),false,angles)
  g.save()
  if(script===arrival&&!index)g.globalAlpha=0
  if(script===arrival&&index===1)g.globalAlpha=ease(elapsed/.65)
  if(script===farewell)g.globalAlpha=ease((exitX-x)/115)
  if(profile&&steps>0&&steps<count){
   const liveFloor=new Path2D(floor)
   const edge=x+22
   liveFloor.moveTo(650,road(650)-68);liveFloor.lineTo(edge,road(edge)-68)
   liveFloor.lineTo(edge,road(edge)+68);liveFloor.lineTo(650,road(650)+68);liveFloor.closePath()
   lighting.paintActor(g,{...profile,floor:liveFloor},x,z,draw)
  }else if(profile)lighting.paintActor(g,profile,x,z,draw)
  else draw(g)
  g.restore()
 }
 function paintTraveler(actor,profile){
  const {x,z}=actor
  const draw=ctx=>Zufuru.draw(ctx,body,actor,x,z,.56*(1+(z-680)*.00064),false,angles)
  if(profile)lighting.paintActor(g,profile,x,z,draw)
  else draw(g)
 }
 return {man,travelerAssets,paintTraveler,width,field,get assets(){return assets()},savedField:m=>bounds(progress(m)),
  save:()=>({stage,steps}),restore,update,drawFloor,drawMan}
})()
