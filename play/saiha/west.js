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
 // Keep the banks and parapet in world coordinates. Only the distant
 // landscape slides behind them, with a soft seam in the dense foliage.
 let distanceLayer
 function landscape(image){
  if(!distanceLayer){
   const layer=distanceLayer=document.createElement('canvas')
   layer.width=1254;layer.height=402
   const c=layer.getContext('2d')
   c.drawImage(image,0,0,1672,536,0,0,1254,402)
   c.globalCompositeOperation='destination-in'
   for(const [dx,dy,start,end] of [[1254,0,.072,.145],[0,402,0,.04]]){
    const mask=c.createLinearGradient(0,0,dx,dy)
    if(dx){mask.addColorStop(start,'transparent');mask.addColorStop(end,'black')}
    mask.addColorStop(1-end,'black');mask.addColorStop(1-start,'transparent')
    c.fillStyle=mask;c.fillRect(0,0,1254,402)
   }
  }
  const shift=(836-p.x)*.058
  g.drawImage(distanceLayer,shift-44,-24,1760,560)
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
 return {guard,soldier,walk,update,restore,fieldFor,landscape,barrier,depth:gz,sentry,get opened(){return opened}}
})()
