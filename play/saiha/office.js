// Scene 06 insert. The desk occludes the seated hips and coat tails.
// Only the raised shins and boots cross the back edge of the desk.
const office=(()=>{
 const room=new Image(),portrait=new Image(),seated=new Image()
 const speaker=dialoguePortrait('../../live-your-life/design/characters/roji/roji-turnaround-v01.png',600,106,48,5,{name:'ロジ'})
 let age=0,threadSound
 const pauseAt=3.78,replyAt=4.98
 // The subtitle clock waits for a tap. Animate the glance on the live clock.
 let glance=0
 function glanceAtThread(dt){
  // Only the seated sprite reacts. Keep the dialogue portrait unchanged.
  if(scene!=='office'||clock<pauseAt||clock>=replyAt){
   glance=0
   return 0
  }
  glance+=dt
  return ease(glance/.28)
 }
 async function prepareThread(){threadSound=await rojiMusic.prepare('thread')}
 async function prepare(){
  room.src='office.webp';portrait.src=speaker.art;seated.src='roji-seated.webp'
  const images=[room,portrait,seated].map(img=>img.decode())
  await Promise.all([...images,rojiMusic.prepare('thread').then(buffer=>{threadSound=buffer})])
 }
 const desk=new Path2D('M958 273L1332 466L1329 539L1212 656L814 471L816 358Z')
 // Keep the seat fixed. Transform the boot mask, contact shadows and chest with the actor.
 const size=.78,seatX=1220,seatY=379
 function seatedSpace(g){
  g.translate(seatX,seatY)
  g.scale(size,size)
  g.translate(-seatX,-seatY)
 }
 const boots=new Path2D('M992 276H1121L1132 352Q1114 363 1106 370L1093 371L1084 368L1066 368L1053 377L1008 379Z')
 // The low resonance rises with the dimming, then thins as Saiha's thread extends.
 function hum(ctx){
  if(!ctx||ctx.state==='suspended')return
  // Schedule the two original cues against the burst and the single strand.
  if(threadSound){
   const now=ctx.currentTime
   for(const [delay,offset,level,length] of [[0,.17,.31,1.48],[1.1,3.76,.26,1.68]]){
    const source=ctx.createBufferSource(),gain=ctx.createGain()
    const start=now+delay
    source.buffer=threadSound
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(level,start+.018)
    gain.gain.setValueAtTime(level,start+length-.55)
    gain.gain.linearRampToValueAtTime(0,start+length)
    source.connect(gain).connect(ctx.destination)
    source.onended=()=>{source.disconnect();gain.disconnect()}
    source.start(start,offset,length)
   }
   return
  }
  const t=ctx.currentTime
  for(const [start,end,volume] of [[107,69,.041],[159,139,.014],[218,210,.006]]){
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.frequency.setValueAtTime(start,t)
   osc.frequency.exponentialRampToValueAtTime(end,t+.75)
   osc.frequency.linearRampToValueAtTime(end*1.2,t+2.28)
   gain.gain.setValueAtTime(0,t)
   gain.gain.linearRampToValueAtTime(volume,t+.38)
   gain.gain.linearRampToValueAtTime(volume*.52,t+1.4)
   gain.gain.linearRampToValueAtTime(volume*.85,t+1.94)
   gain.gain.exponentialRampToValueAtTime(.0001,t+2.95)
   osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+3)
  }
 }
 // Fixed strands avoid noise between frames. Coordinates are in the office plate.
 const burstAt=.68
 const strands=Array.from({length:74},(_,i)=>{
  const angle=i*2.39996,dx=Math.cos(angle),dy=Math.sin(angle)
  return {dx,dy,length:220+(i*179%610),
   delay:(i*31%73)/690,phase:i*1.71}
 })
 function aura(g,t,visitor){
  if(t<=.3||t>3.65)return
  g.save()
  g.fillStyle='rgba(10,3,21,'+(.36*ease((t-.3)/.63)*ease((3.65-t)/.75))+')'
  g.fillRect(0,0,1672,941)
  g.globalCompositeOperation='lighter'
  function glow(x,y,r,intensity){
   const light=g.createRadialGradient(x,y,0,x,y,r)
   light.addColorStop(0,'#ff8875');light.addColorStop(.19,'#ff142d');light.addColorStop(1,'#e7002100')
   g.globalAlpha=intensity;g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)
  }
  function stroke(path,width,alpha,color){
   g.globalAlpha=alpha;g.strokeStyle=color;g.lineWidth=width;g.stroke(path)
  }
  // Left chest follows the same heel pivot as the sprite.
  const x=visitor?.x??(seatX+(1234-seatX)*size)
  const y=visitor?.y??(seatY+(332-seatY+1.2*Math.sin(age*2.1))*size)
  const charge=ease((t-.39)/.29)*ease((1.05-t)/.37)
  glow(x,y,19+42*charge,charge*.9)
  const fade=ease((3.05-t)/.88)
  if(fade){
   const silk=new Path2D()
   for(const s of strands){
    const u=1-(1-sat((t-burstAt-s.delay)/.54))**3
    if(!u)continue
    const {dx,dy,phase}=s
    const len=s.length*u*(visitor?2.5:1),drift=Math.sin(phase+t*1.7)*len*.145
    const ex=x+dx*len,ey=y+dy*len*.74
    silk.moveTo(x,y)
    silk.bezierCurveTo(x+dx*len*.32-dy*drift,y+dy*len*.18+dx*drift,
     ex-dx*len*.42+dy*drift,ey-dy*len*.32-dx*drift,ex,ey)
    glow(ex,ey,6,fade*u*(.5+.33*Math.sin(phase+t*4)))
   }
   stroke(silk,6,.065*fade,'#ff0024')
   stroke(silk,2.5,.19*fade,'#ff0013')
   stroke(silk,1.05,.71*fade,'#ff1531')
   glow(x,y,95+110*charge,.35*ease((t-.59)/.16)*fade)
  }
  if(visitor){
   g.restore()
   // The visitor reveals her thread during the commission.
   if(visitor.field)return
   ReactionIcons.draw(g,'!?',seatX+(1252-seatX)*size,seatY+(220-seatY)*size,t-burstAt)
   return
  }
  // A moving wave travels out of frame, leaving one slender incandescent core.
  const power=ease((t-1.63)/.25)*ease((3.59-t)/.58)
  if(power){
   const path=new Path2D(),u=ease((t-1.77)/1.04)
   let tx,ty
   for(let i=0;i<=100;i++){
    const v=i*u/100
    tx=x-1320*v
    ty=y+278*v+Math.sin(v*9)*87+Math.sin(v*16-t*3)*16*v
    if(i)path.lineTo(tx,ty);else path.moveTo(x,y)
   }
   for(const [w,a,color] of [[38,.06,'#ff0023'],[19,.15,'#ff0023'],[9,.42,'#ff001d'],[5,.92,'#ff0d28'],[2.2,1,'#ffded0']])
    stroke(path,w,power*a,color)
   glow(x,y,45,power*.86);glow(tx,ty,57,power);glow(tx,ty,14,power)
  }
  g.restore()
 }
 function draw(g,dt){
  age+=dt
  const narrow=glanceAtThread(dt)
  g.drawImage(room,0,0,1672,941)
  // Pivot around the heels so breathing does not lift either boot.
  function pose(){
   g.save()
   g.translate(1036,374)
   g.rotate(.073+.006*Math.sin(age*2.1))
   g.drawImage(seated,-44,-150,339,226)
   if(narrow){
    g.translate(-44,-150);g.scale(339/960,226/640)
    g.translate(714,150);g.rotate(.065)
    g.fillStyle='#f5a572';g.fillRect(0,0,40,8*narrow)
    g.fillStyle='#24121b';g.fillRect(0,8*narrow,40,4)
   }
   g.restore()
  }
  g.save();seatedSpace(g);pose();g.restore()
  g.save();g.clip(desk)
  g.drawImage(room,0,0,1672,941)
  seatedSpace(g)
  for(const [x,y,w,h] of [[1064,370,76,19],[1037,373,29,7],[1047,346,34,8]]){
   g.save();g.translate(x,y);g.scale(w,h)
   const shade=g.createRadialGradient(0,0,0,0,0,1)
   shade.addColorStop(0,'#1b070ef5');shade.addColorStop(1,'#15081400')
   g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
  }
  g.restore()
  g.save();seatedSpace(g);g.clip(boots);pose();g.restore()
  if(commission.visible)commission.draw(g,aura)
  if(scene==='office'){
   aura(g,clock)
   ReactionIcons.draw(g,'!?',seatX+(1252-seatX)*size,seatY+(220-seatY)*size,clock-2.03)
   // Keep the strands behind the face and the raised arms.
   if(clock>.3&&clock<3.65){
    g.save();seatedSpace(g);g.beginPath();g.rect(1144,197,200,121);g.clip();pose();g.restore()
   }
  }
 }
 return {prepareThread,aura,prepare,draw,hum,speaker,pauseAt,replyAt,reset(){age=0}}
})()
