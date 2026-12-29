// Steam service on the second Raksha map. Seconds within a pass drive
// both the sound offset and the position, including after a menu pause.
const railway=(()=>{
 let house,train,buffer,loading,source,epoch,elapsed=0,active=false
 function load(){
  if(!loading)loading=fetch('raksha/steam.mp3').then(r=>{
   if(!r.ok)throw Error('steam')
   return r.arrayBuffer()
  }).catch(()=>{loading=null;return null})
 }
 function reset(){
  stop()
  active=true;elapsed=0
  load()
  if(ac&&!buffer)loading.then(data=>data&&ac.decodeAudioData(data.slice(0))).then(b=>{buffer=b}).catch(()=>{loading=null})
 }
 function mute(){
  if(source){source.stop();source.disconnect();source=null}
 }
 function stop(){active=false;mute()}
 function sync(){
  if(!active)return
  if(paused||document.hidden||scene!=='walk'||!buffer||elapsed>=buffer.duration){mute();return}
  if(source&&Math.abs(ac.currentTime-epoch-elapsed)<.18)return
  mute()
  source=ac.createBufferSource()
  source.buffer=buffer
  const gain=ac.createGain()
  gain.gain.value=.59
  source.connect(gain).connect(ac.destination)
  epoch=ac.currentTime-elapsed
  source.start(0,elapsed)
 }
 function advance(dt){
  if(!document.hidden)elapsed=(elapsed+dt)%23
 }
 // Carry the foreground path across the foot of the viaduct.
 function terrain(land){
  const canvas=document.createElement('canvas')
  canvas.width=1672;canvas.height=941
  const c=canvas.getContext('2d')
  c.drawImage(land,0,0)
  c.save()
  c.clip(new Path2D('M765 375 Q781 351 783 327 Q791 302 804 311 Q823 290 831 310 L847 348Z'))
  c.drawImage(land,991,280,92,100,758,280,92,100)
  c.restore()
  c.save()
  c.clip(new Path2D('M749 387Q768 356 811 354L1016 341L1016 356L821 375Q769 378 756 398Z'))
  c.drawImage(land,991,329,225,37,748,340,275,50)
  c.restore()
  return canvas
 }
 function prepare(home,engine){
  house=home;train=engine
 }
 function paint(at){
  g.save()
  g.shadowColor='#2e193c88';g.shadowBlur=5;g.shadowOffsetY=4
  g.drawImage(house,213,349,155,155)
  g.restore()
  if(at.y>780){
   g.save();g.translate(812,922+4*Math.sin(elapsed*4))
   g.fillStyle='#fff4b6';g.strokeStyle='#502e21';g.lineWidth=3
   const arrow=new Path2D('M-24 -10L0 9L24 -10L0 -2Z')
   g.fill(arrow);g.stroke(arrow);g.restore()
  }
  if(elapsed<1||elapsed>10)return
  // The line disappears behind the cypresses before the hill village.
  const head=(elapsed-1.65)*264
  g.save()
  g.clip(new Path2D('M0 0H1330L1304 77L1280 98L1275 118L1270 111L1264 142L1265 190H0Z'))
  for(let i=0;i<23;i++){
   const age=(elapsed*4.4%1+i)/4.4
   if(age>2.1)break
   const x=head-40-age*224,y=112-53*Math.sqrt(age)
   for(let j=0;j<4;j++){
    const phase=(Math.floor(elapsed*4.4)-i)*17+j*1.57
    const r=5+age*13
    g.globalAlpha=.88*(1-age/2.1)
    g.fillStyle=j<2?'#b6c0c8':'#fffdf0'
    g.beginPath();g.arc(x+Math.sin(phase)*r,y+Math.cos(phase)*r*.62-j*2,r,0,Math.PI*2);g.fill()
   }
  }
  g.globalAlpha=1
  g.fillStyle='#241d29a0';g.fillRect(head-446,182,443,5)
  g.drawImage(train,head-450,73,450,150)
  const angle=head/11
  g.strokeStyle='#402411';g.lineWidth=3
  g.beginPath()
  g.moveTo(head-105+4*Math.cos(angle),174+4*Math.sin(angle))
  g.lineTo(head-60+4*Math.cos(angle),174+4*Math.sin(angle))
  g.lineTo(head-42,173)
  g.stroke();g.strokeStyle='#fff2cc';g.lineWidth=1.5;g.stroke()
  g.restore()
 }
 return {terrain,load,reset,prepare,paint,sync,advance,stop}
})()
