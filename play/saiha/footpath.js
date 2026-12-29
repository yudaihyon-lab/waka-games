// 《郷》. Work in local coordinates increasing in the traveller's direction.
// One completed stride advances the floor, impact, and rising note together.
function createFootpath({origin,stride,count,road,slope,depth=1}){
 const unveilTime=1.65
 let steps=0,flashAge=Infinity,unveilAge=Infinity,veil
 function restore(n){
  steps=n;flashAge=unveilAge=Infinity;veil=null
 }
 function tick(dt){flashAge+=dt;unveilAge+=dt}
 function cross(move,reveal){
  if(steps===count)return true
  const x=origin+(steps+1)*stride
  if(!move(x,road(x)))return false
  steps++;reveal(steps);flashAge=0
  if(steps===1)unveilAge=0
  tone(530+Math.min(steps,20)*18,920,.32,.033)
  return true
 }
 function wave(ctx,wall,width){
  if(unveilAge>=unveilTime){veil=null;return}
  const u=unveilAge/unveilTime,x=origin+stride,z=road(x)
  const r=1700*(.42*u+.58*u*u)
  if(wall){
   if(!veil){
    const layer=document.createElement('canvas')
    layer.width=width;layer.height=941
    veil=layer.getContext('2d')
   }
   veil.globalCompositeOperation='source-over'
   veil.drawImage(wall,0,0,width,941)
   const wave=veil.createRadialGradient(x,z,Math.max(0,r-145),x,z,r+50)
   wave.addColorStop(0,'#000');wave.addColorStop(.48,'#000c');wave.addColorStop(1,'#0000')
   veil.globalCompositeOperation='destination-out'
   veil.fillStyle=wave;veil.fillRect(0,0,width,941)
   ctx.drawImage(veil.canvas,0,0)
  }
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  ctx.globalAlpha=.6*Math.sin(Math.PI*u)
  if(!wall){
   const glow=ctx.createRadialGradient(x,z,Math.max(0,r-145),x,z,r+50)
   glow.addColorStop(0,'#43bcff00');glow.addColorStop(.65,'#6ae0ff66');glow.addColorStop(1,'#defaff00')
   ctx.fillStyle=glow;ctx.fillRect(x-r-50,z-r-50,2*r+100,2*r+100)
  }
  ctx.fillStyle='#9ae5ff'
  for(let i=0;i<200;i++){
   const a=i*2.4,dist=r*(.84+.12*Math.cos(i*31)),size=1+i%4
   ctx.fillRect(x+Math.cos(a)*dist,z+Math.sin(a)*dist-35*u,size,size)
  }
  ctx.restore()
 }
 function draw(ctx,stone,tip){
  const start=origin-130,len=tip-start
  ctx.save()
  ctx.translate(start,road(start));ctx.transform(1,slope,0,depth,0,0)
  const edge=x=>70+4*Math.sin(x*.057)+3*Math.cos(x*.14)+2*Math.sin(x*.72)
  ctx.beginPath()
  for(let x=0;x<len;x+=7)ctx.lineTo(x,-edge(x))
  for(let y=-69;y<=70;y+=7)ctx.lineTo(len+4*Math.sin(y*.35),y)
  for(let x=Math.floor(len/7)*7;x>=0;x-=7)ctx.lineTo(x,edge(x+65))
  ctx.closePath();ctx.clip()
  ctx.drawImage(stone,0,-80)
  if(steps<count){
   const rim=ctx.createLinearGradient(len-125,0,len,0)
   rim.addColorStop(0,'#43bcff00');rim.addColorStop(.84,'#6ae0ff80');rim.addColorStop(1,'#defaffef')
   ctx.fillStyle=rim;ctx.fillRect(len-125,-80,134,160)
  }
  ctx.restore()
  ctx.save();ctx.fillStyle='#95ecff'
  for(let i=0;i<Math.ceil((tip-origin+34)/4.3);i++){
   const x=origin-34+i*4.3
   if(x>=tip)break
   const a=time*1.5+i*31,r=1.2+Math.sin(a)
   ctx.globalAlpha=.45+.32*Math.sin(a)
   ctx.fillRect(x,road(x)+(i%2?1:-1)*depth*(72+7*Math.sin(i*17)+5*Math.cos(a)),r,r)
  }
  ctx.restore()
 }
 function impact(ctx){
  const front=origin+steps*stride
  if(flashAge<.72){
   const a=flashAge/.72
   ctx.save();ctx.globalAlpha=1-a;ctx.fillStyle='#bdfaff'
   for(let i=0;i<33;i++){
    const x=front-22+Math.sin(i*37)*(25+42*a)
    ctx.fillRect(x,road(x)+58*depth*Math.cos(i*8)-a*(36+i),2+i%4,2+i%3)
   }
   ctx.restore()
  }
 }
 return {restore,tick,cross,wave,draw,impact,get steps(){return steps},get unveiled(){return unveilAge>=unveilTime}}
}
