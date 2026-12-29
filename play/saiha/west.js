// SCENE 10. East is the foothill. The old well lies beyond the western bank.
const westBridge=(()=>{
 const map=sceneLights[16]
 map.floor=new Path2D('M74 581H1598V657L1480 682H190L74 657Z')
 const guard=highway.atlas
 const soldier=dialoguePortrait(guard.getAttribute('src'),1536,535,286,164,{name:'通行人',mirror:true})
 let porter
 const gx=1024,gz=596
 const street=(x,z)=>mask.isPointInPath(map.floor,x,z)&&Math.hypot((x-gx)/43,(z-gz)/22)>1
 const blocked=caveMovement((x,z)=>x>=992&&street(x,z))
 const clear=caveMovement((x,z)=>mask.isPointInPath(map.floor,x,z))
 let opened=false,word
 function fieldFor(open){return open?clear:blocked}
 function restore(value){
  opened=value
  caveRooms[16].field=fieldFor(opened)
 }
 function walk(){
  if(p.x>1550){fadeTo(10,'fromWest');return}
  if(!opened&&p.x<1150){
   Object.assign(p,{speed:0,aimX:-1,aimZ:0,dir:-1})
   faceDir=2;poseId=0;armed=false;carrySword.reset()
   setScene('bridge')
  }
  if(opened&&p.x<122)fadeTo(17)
 }
 function update(a){
  wordReach=ease((a-2)/.54)*(1-ease((a-4.4)/.6))+ease((a-9.2)/.5)*(1-ease((a-10)/.6))
  wordBanner(a,9.86,12.3,'固','？？？')
  if(a>=12.35){
   restore(true)
   westTalk.depart()
   wordReach=0
   beginWalk()
  }
 }
 // The same valley moves behind both the parapet and the arch.
 const valley=new Image()
 function background(){
  if(!valley.src)valley.src='west-valley.png'
  return valley
 }
 let bridgeLayer
 function landscape(image){
  if(!bridgeLayer){
   bridgeLayer=document.createElement('canvas')
   bridgeLayer.width=1672;bridgeLayer.height=941
   const c=bridgeLayer.getContext('2d')
   c.drawImage(image,0,0)
   c.globalCompositeOperation='destination-out'
   c.fill(new Path2D('M402 942C548 695 1100 695 1228 942Z'))
   c.fill(new Path2D('M74 250H1642L1636 308L1620 361L1505 435L1465 490L1320 542H1282L1250 534L1220 542H1135L1080 534L1050 542H840L808 535L776 542H618L584 533L550 542H430L374 534L308 542L191 485L101 436L51 393L49 308Z'))
   // Retain the two overhanging crowns where they overlap the sky.
   const canopy=c.getImageData(0,0,1672,250)
   const pixels=canopy.data
   for(let y=0;y<250;y++)for(let x=0;x<1672;x++){
    const k=4*(y*1672+x)
    const tree=x<Math.max(270,530-y*1.08)||x>Math.min(1420,1260+y*.78)
    if(!tree||pixels[k+2]>=pixels[k+1]-5)pixels[k+3]=0
   }
   c.putImageData(canopy,0,0)
  }
  g.drawImage(valley,Math.round((836-p.x)*.058)-46,0,1764,941)
  g.drawImage(bridgeLayer,0,0)
 }
 function barrier(){
  const age=scene==='bridge'?clock-2.7:0
  if(opened||age>=3.25)return
  g.save()
  g.translate(780,648)
  g.save()
  g.scale(244,46)
  const shade=g.createRadialGradient(0,0,0,0,0,1)
  shade.addColorStop(0,'#160928dc');shade.addColorStop(1,'#16092800')
  g.fillStyle=shade;g.globalAlpha=1-ease(age/1.65)
  g.fillRect(-1,-1,2,2);g.restore()
  g.rotate(.42)
  g.scale(-1,1)
  g.globalAlpha=1-ease(age/1.65)
  g.drawImage(sealedPath.seal,-225,-226,470,318)
  g.globalAlpha=1
  g.translate(-225,-226)
  unravel.threads(g,age,470,318)
  g.restore()
 }
 function sentry(){
  if(opened)return
  porter??=Townsfolk.prepare(guard)
  const u=scene==='bridge'?sat((clock-6.65)/3.35):0
  if(u>=1)return
  g.save()
  g.translate(gx-1110*u,gz+40*sat(u*5)-Math.abs(Math.sin(19*Math.PI*u))*5)
  g.fillStyle='#28183355'
  g.beginPath();g.ellipse(0,0,42,9,0,0,2*Math.PI);g.fill()
  if(!u)g.scale(-1,1)
  porter(g,'porter',time,.32)
  g.restore()
 }
 function foreground(){
  if(scene!=='bridge')return
  const a=clock
  if(a<4)unravel.draw(a-1.9)
  if(a>8.5&&a<10){
   word??=createWordDrop('固','#dfad54')
   const u=ease((a-9.2)/.76)
   word(g,mix(860,p.x-42,u),mix(503,p.z-105,u),a-8.5,ease((a-8.5)/.3)*(1-u))
  }
 }
 caveRooms[16]={field:blocked,spawn:[1460,628],foreground}
 return {background,guard,soldier,walk,update,restore,fieldFor,landscape,barrier,depth:gz,sentry,get opened(){return opened}}
})()
