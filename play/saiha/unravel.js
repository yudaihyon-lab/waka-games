// SCENE 04. Use the same clock as the tap-gated subtitles.
const unravel=(()=>{
 let stopWord
 function update(a){
  wordReach=ease(a/.42)*(1-ease((a-.72)/.5))+
   ease((a-2)/.55)*(1-ease((a-4.6)/.66))+
   ease((a-7.2)/.6)*(1-ease((a-9.4)/.5))
  if(a>=5.5)sealedPath.open()
  if(a>=7.8)stopTaken=true
  wordBanner(a,7.8,10,'止','？？？')
  if(a>=11){wordReach=0;beginWalk()}
 }
 // Release fine strands in waves from the tip down to the sloping base.
 function threads(ctx,t,w,h){
  if(t<=0||t>=3.25)return
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  ctx.lineCap='round'
  for(let i=0;i<288;i++){
   const u=i*.618034%1,v=i*.414214%1
   const life=(t-.92*v-.48*u)/1.8
   if(life<=0||life>=1)continue
   const x=w*(.05+.87*u),z=h*(.53+.46*u-(1-v)*(.14+.5*Math.sin(Math.PI*u)))
   const phase=i*13+t*3
   const gust=42*Math.sin(phase)+life*75
   const y=z-life*life*350,tail=z-Math.max(0,life-.34)**2*350
   ctx.globalAlpha=Math.sin(Math.PI*life)*.76
   ctx.strokeStyle=['#ad68ff','#73bfff','#ffb0ee','#fff5ff'][i%4]
   ctx.lineWidth=i%7?.8:1.8
   ctx.beginPath()
   ctx.moveTo(x,tail)
   ctx.bezierCurveTo(x-32*Math.sin(phase),tail-22,x+gust+25,y+32,x+gust,y)
   ctx.stroke()
   if(i%3===0)ctx.fillRect(x+gust-1,y-1,2,2)
  }
  ctx.restore()
 }
 function draw(a){
  const dir=p.dir
  if(a>.38&&a<1.78){
   g.save()
   g.globalAlpha=ease((a-.38)/.3)*ease((1.78-a)/.32)
   g.font='bold 82px serif';g.textAlign='center'
   g.fillStyle='#fff';g.shadowBlur=22;g.shadowColor='#bd7cff'
   g.fillText('《解》',p.x,p.z-204)
   g.restore()
  }
  if(a>6.3&&a<7.87){
   stopWord??=createWordDrop('止','#ce98ff')
   const fall=sat((a-6.3)/.81),take=ease((a-7.2)/.67)
   g.save()
   g.translate(p.x+dir*(118-61*take),p.z-124*(1-fall*fall)-41*take)
   g.scale(1-take,1-take)
   stopWord(g,0,0,a-6.3,fall*(1-take))
   g.restore()
  }
 }
 return {update,threads,draw}
})()
