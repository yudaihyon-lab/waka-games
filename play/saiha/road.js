// The road shares the foothill's camera, controls and bookmark coordinates.
const highway=(()=>{
 const room=caveSection(11,1,'M76 586L470 573L1100 578L1600 588V729L944 734L440 745L76 724Z')
 const atlas=galleryImage('../../live-your-life/design/townsfolk/people.png')
 const merchant={x:762,z:586,height:212,line:'ん？見ねえ顔だな。',interactive:true}
 const reply={height:225}
 const dialogue=merchantDialogue(merchant,reply)
 const talk=$('roadTalk'),advance=$('roadAdvance')
 let draw,voice,held=false,stepAside=0
 function reset(){
  voice=createOverhear([merchant])
  talk.hidden=advance.hidden=true
 }
 reset()
 function interact(){
  if(paused||area!==11)return
  if(dialogue.active){
   if(stepAside)return
   dialogue.next()
   if(!dialogue.active){
    talk.hidden=advance.hidden=true
    setScene('walk')
   }
   return
  }
  if(scene!=='walk'||talk.hidden||!voice.inReach(companion.point,merchant))return
  const dir=p.x<=merchant.x?1:-1
  Object.assign(p,{dir,aimX:dir,aimZ:0,speed:0})
  faceDir=dir===1?6:2
  poseId=0
  // Step back on the same side if Saiha is standing in front of the speaker.
  stepAside=Math.max(0,126-Math.abs(p.x-merchant.x))
  Object.assign(reply,{x:p.x,z:p.z,bubbleSide:-dir})
  voice.close()
  dialogue.next()
  setScene('streetTalk')
  advance.hidden=false
 }
 talk.onclick=advance.onclick=interact
 function update(dt){
  if(scene!=='walk'&&scene!=='streetTalk')return
  const down=Array.from(navigator.getGamepads?.()||[]).some(pad=>pad?.buttons[0]?.pressed)
  if(down&&!held)interact()
  held=down
  if(scene==='walk')voice.update(companion.point,dt)
  else if(stepAside){
   const stride=Math.min(stepAside,dt*320)
   p.x-=p.dir*stride
   reply.x=p.x
   stepAside-=stride
   cycle=(cycle+1-stride/(k*600))%1
   poseId=stepAside?1:0
  }
 }
 function person(){
  draw??=Townsfolk.prepare(atlas)
  g.save()
  g.translate(merchant.x,merchant.z)
  g.save()
  g.scale(76,15)
  const shade=g.createRadialGradient(0,0,0,0,0,1)
  shade.addColorStop(0,'#261727bb')
  shade.addColorStop(1,'#26172700')
  g.fillStyle=shade
  g.fillRect(-1,-1,2,2)
  g.restore()
  if(p.x>merchant.x&&(dialogue.active||voice.inReach(companion.point,merchant)))g.scale(-1,1)
  draw(g,'porter',time,.33,.37)
  g.restore()
 }
 function foreground(){
  const corner=(scene==='walk'||dialogue.active)&&voice.paint(g,1672,dialogue.current)
  talk.hidden=!corner||(!dialogue.active&&!voice.inReach(companion.point,merchant))
  if(talk.hidden)return
  talk.style.left=(corner.x*view.scale-panX)+'px'
  talk.style.top=(corner.y*view.scale-panY)+'px'
  talk.style.opacity=corner.opacity
  talk.setAttribute('aria-label',dialogue.active?'次へ':'話す')
 }
 caveRooms[11]={...room,spawn:[168,659],foreground}
 return {atlas,person,update,interact,reset,get depth(){return merchant.z}}
})()
