// A local sprite buffer keeps the lighting cost independent of map size.
function createSceneLight(){
 function buffer(width,height,oy){
  const sprite=document.createElement('canvas')
  sprite.width=width;sprite.height=height
  return {sprite,ctx:sprite.getContext('2d'),ox:width/2,oy}
 }
 const normal=buffer(320,352,306)
 let extended
 const fall=d=>Math.exp(-d*d)
 function paintActor(target,map,x,y,paint,weapon=false){
  // The outstretched hand and blade reach beyond the walking sprite.
  const {sprite,ctx,ox,oy}=weapon?(extended??=buffer(544,464,392)):normal
  const [cx,cy,slope,width]=map.beam
  const key=fall((x-cx-(y-cy)*slope)/width)
  const rgb=map.beamColor.map(c=>c*key)
  for(const {position:[lx,ly,r],color} of map.lights){
   const power=fall(Math.hypot(x-lx,y-55-ly)/r)
   for(let j=0;j<3;j++)rgb[j]+=power*color[j]
  }
  ctx.clearRect(0,0,sprite.width,sprite.height)
  ctx.save()
  ctx.translate(ox-x,oy-y)
  paint(ctx)
  ctx.restore()
  target.save()
  target.clip(map.floor)
  target.translate(x,y)
  target.transform(1,0,-slope*.62,-.37,0,0)
  target.globalAlpha=.26+.19*key
  ctx.globalCompositeOperation='source-atop'
  // Project the live silhouette before applying the character light.
  target.globalCompositeOperation='multiply'
  target.drawImage(sprite,-ox,-oy)
  target.restore()
  const energy=Math.max(...rgb)
  const tint=rgb.map(c=>Math.round(255*c/Math.max(.001,energy)))
  const light=ctx.createLinearGradient(ox-80,oy-245,ox+50,oy)
  light.addColorStop(0,'rgba('+tint+','+Math.min(.45,energy*.43)+')')
  light.addColorStop(.6,'rgba('+tint+','+Math.min(.16,energy*.13)+')')
  light.addColorStop(1,'rgba(22,34,64,.11)')
  ctx.fillStyle='rgba(9,24,47,'+Math.max(0,.19-.24*energy)+')'
  ctx.fillRect(0,0,sprite.width,sprite.height)
  ctx.fillStyle=light
  ctx.fillRect(0,0,sprite.width,sprite.height)
  ctx.globalCompositeOperation='source-over'
  target.drawImage(sprite,x-ox,y-oy)
 }
 function dust(target,map,t,count=44){
  const [cx,cy,slope,width]=map.beam
  target.save()
  target.fillStyle='#fff9d9'
  for(let i=0;i<count;i++){
   const phase=(i*.618034+t*(.018+.004*(i%4)))%1
   const y=cy*(1-phase)
   const x=cx+(y-cy)*slope+width*.56*Math.sin(i*41)+10*Math.cos(t*.53+i)
   target.globalAlpha=Math.sin(Math.PI*phase)*(.37+.23*Math.sin(i+t*1.7))
   target.beginPath();target.arc(x,y,.85+i%3*.55,0,Math.PI*2);target.fill()
  }
  target.restore()
 }
 return {paintActor,dust}
}
