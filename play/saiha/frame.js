// Cache the near layer at reduced resolution for soft focus on mobile.
let softFront
function foreground(){
 if(!softFront){
  softFront=document.createElement("canvas")
  softFront.width=279;softFront.height=93
  const ctx=softFront.getContext("2d")
  ctx.imageSmoothingQuality="high"
  ctx.drawImage(mirrorFront,0,0,279,93)
 }
 return softFront
}
const budget=createFrameBudget(30)
let cameraSeconds=0,sceneryTime=0
function resetPacing(){
 budget.reset()
 cameraSeconds=0
}
document.addEventListener('visibilitychange',resetPacing)
function frame(ms){
 requestAnimationFrame(frame)
 seam.update()
 rakshaMap.volume()
 polakino.sync()
 if(!trial&&fan.active&&!crescent.available())fan.cancel()
 if(paused||scene==='title'){lastT=ms;resetPacing();return}
 const dt=(fan.active?SkillFan.rate:duel.rate())*Math.min(.05,(ms-lastT)/1000);lastT=ms
 if(scene==='walk')tick(dt)
 if(!crescent.frozen){advanceStory(dt)
 if(!rakshaMap.has(area))companion.update(dt)
 // Resolve follower motion first. A stationary controller can still have moving feet.
 if(scene==='walk'&&poseId!==1&&poseId!==2)previous=[false,false]
 if(stick?.id===-2)stick=null}
 if(!trial&&scene==='walk'&&!crescent.frozen){experience.update(dt);rustle.update()}
 if(scene==='loadingArea')return
 const swap=$('swapLead')
 swap.hidden=!companion.available||battleRoom()&&monsters.some(e=>e.hp)
 const label=companion.active?'サイハに交代':'ロジに交代'
 if(swap.textContent!==label)swap.textContent=label
 const paced=!trial
 if(!crescent.frozen)cameraSeconds+=dt
 if(paced&&!budget.due(ms))return
 if(rakshaMap.has(area)){
  cameraSeconds=0
  rakshaMap.draw(ms,budget.quality)
  if(scene==='fadeIn')firstFrame=true
  return
 }
 if(lapiesa.active){
  lapiesa.draw(cameraSeconds)
  cameraSeconds=0
  if(scene==='fadeIn')firstFrame=true
  return
 }
 const quality=paced?budget.quality:null
 const x=p.x,y=p.z
 if(area!==35&&area!==44&&area!==46&&area!==47&&!canals.has(area))updateCamera(companion.point.x,companion.point.z,cameraSeconds)
 if(!trial){
  sceneryTime+=cameraSeconds
  const map=sceneLights[area]
  landscape.update(area,map.width??1672,map.height??941,cameraSeconds)
 }
 cameraSeconds=0
 const age=special?t-special.at:0
 const crossing=special&&age>SkillMotion.launch&&age<Sen.stop
 function person(g=mainContext){
  if(crossing)return
  g.save();g.translate(x,y-p.h*.63);g.scale(k,k)
  if(crescent.active)crescent.drawActor(g)
  else if(special)drawIaiPose(faceDir,age)
  else if(slidePose){
   const a=slidePose
   actor(faceDir,a.travel*.28/260%1,a.id,a.u,1-a.plant,a.plant<1?a.plant:0,a.slide)
  }
  else{
   // Draw the trail in world space, outside both the lighting mask and shadow.
   const trail=!reflect&&strikes[poseId]?mainContext:null
   if(trail&&trail!==g){
    trail.save()
    trail.translate(x,y-p.h*.63)
    trail.scale(faceDir>4?-k:k,k)
   }
   actor(faceDir,cycle%1,poseId,poseT,poseId===1||poseId===2?1:0,0,0,0,g,trail,wordReach,0,null,p.melee?currentSwing.chain:null,area===35?polakino.pose:null)
   if(trail&&trail!==g)trail.restore()
  }
  g.restore()
 }
 g.setTransform(1,0,0,1,-scrollX,-scrollZ)
 if(area===47)crocodile.recoil(g,monsters[0])
 const profile=lit&&lighting&&sceneLights[area]
 const background=area>=3?bakedMaps[area]:profile?bakedMaps[area]:onGallery()?galleryRaw:area===1?mirrorBack:bg
 if(area===35)polakino.draw(background,quality?.waterEvery??1)
 else if(area===3)absence.drawFloor(background)
 else if(area>=4){
  const map=sceneLights[area]
  landscape.draw(g,background,area,map,sceneryTime,quality)
  if(area>=18&&area<=24)wellLight(g,map,sceneryTime)
 }else g.drawImage(background,0,0)
 if(area<2||trial){
 g.save();g.clip(water)
 drawSurface(g,background,time*.46,quality?.waterEvery??1)
 if(x>620&&x<1150){
 g.save();const depth=showReflection?.52:.72;g.globalAlpha=showReflection?.83:.33;g.translate(0,y*(1+depth)-(showReflection?38:0));g.scale(1,-depth);reflect=true;person();reflect=false;g.restore()
 }
 function ring(u,v,r,alpha){g.strokeStyle='rgba(210,245,255,'+alpha+')';g.lineWidth=1.5;g.beginPath();g.ellipse(u,v,r,r*.24,0,0,2*pi);g.stroke()}
 let rippleAge=time%4
 if(rippleAge<2)ring(852,area===1?654:635,rippleAge*43,.52*(1-rippleAge/2))
 waves=waves.filter(w=>time-w.born<1.1)
 for(const {u,v,born} of waves){
 let a=(time-born)/1.1;ring(u,v,6+78*a,.9*(1-a));ring(u,v,3+51*a,.58*(1-a))
 }
 g.restore()
 }

 if(special){
  const dark=ease((age-.03)/.26)*ease((Sen.duration-age)/.46)
  g.fillStyle='rgba(9,1,27,'+dark*.64+')'
  g.fillRect(0,0,g.canvas.width,g.canvas.height)
  showSkill(age)
 }else $('crest').hidden=true
 if(area===25)boundary.membrane()
 if(area===16)westBridge.barrier()
 if(area===21)oldWell.door()
 if(area===7)sealedPath.drawSeal()
 if(area===8)stoneGate.draw(background)
 // Compare every pair of feet, including Roji and residents on the same side of Saiha.
 if(crescent.active||crescent.binding)crescent.dim()
 crescent.aura()
 if(crescent.active)crescent.trail()
 if(!trial)rustle.draw()
 if(area===47)crocodile.ground(g,monsters[0])
 const people=[]
 if(caveRooms[area]?.props)people.push(...caveRooms[area].props.objects)
 if(area===16)people.push({z:westBridge.depth,paint:westBridge.sentry})
 if(area===11)people.push({z:highway.depth,paint:highway.person})
 if(area===13||area===14)outskirts.people(people)
 if(battleRoom()){
  people.push({z:monsters[0].z,paint:drawEncounter})
  for(let i=1;i<monsters.length;i++){
   const rat=monsters[i]
   people.push({z:rat.z,paint:()=>rats.draw(rat)})
  }
 }
 if(area>=32&&area<=34)meadow.people(people,profile)
 if(area===44)cistern.people(people)
 if(canals.has(area))canals.people(people,profile)
 if(area===35)polakino.people(people,profile)
 reunion.draw(people,profile)
 if(companion.depth!==null)people.push({z:companion.depth,paint:()=>companion.draw(profile)})
 people.sort((a,b)=>a.z-b.z)
 for(const actor of people)if(actor.z<y||actor.z===y&&actor.paint!==drawEncounter)actor.paint()
 if(area===3)absence.drawMan(y,true,profile)
 if(special)drawPass(faceDir,age,special)
 if(!crossing&&!tumble.active){
 const clipActor=caveRooms[area]?.clipActor
 if(clipActor){g.save();clipActor(g,y)}
 g.save();g.translate(x,y);g.scale(seat?107:60,13)
 const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'#120f22aa');grad.addColorStop(1,'#120f2200');g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
 if(compareLight)$('compareLight').hidden=!sceneLights[area]
 if(profile&&!crescent.active&&!special&&!slidePose)lighting.paintActor(g,profile,x,y,person,armed||!!p.melee)
 else person()
 if(clipActor)g.restore()
 }
 for(const actor of people)if(actor.z>y||actor.z===y&&actor.paint===drawEncounter)actor.paint()
 if(special&&age>=Sen.stop&&age<Sen.impact)Sen.flare(g,x,y-76,92,3+26*ease((age-.97)/.20),'#48baff')
 if(scene==='gate'&&clock<2.1)unravel.draw(clock-.32)
 if(scene==="unseal")unravel.draw(clock)
 if(area===3)absence.drawMan(y,false,profile)
 if(crescent.active)crescent.paint()
 if(special)bladeFlash(age)
  for(const {u,v,born} of waves){
 const a=(time-born)*3.7;if(a>1)continue
 g.fillStyle='rgba(193,236,255,'+(1-a)+')'
 for(let j=0;j<10;j++){g.beginPath();g.arc(u+Math.cos(j*4)*a*39,v-a*(1-a)*(31+j*9)+7*a*Math.sin(j),1+j%3*.45,0,2*pi);g.fill()}
 }


 ctrl.drawContacts()
 if(!trial)for(const mark of contacts)mark.star?drawStarHit(mark):crescent.burst(mark)
 if(!trial)experience.draw(g)
 for(const spark of particles){
  g.save()
  g.translate(spark.x,spark.z-spark.h)
  g.rotate(spark.a)
  g.globalCompositeOperation='lighter'
  g.globalAlpha=sat(spark.life*7)
  g.fillStyle=spark.color
  g.fillRect(-spark.size,-1,spark.size*2,2)
  g.restore()
 }
 if(profile&&quality.dust)lighting.dust(g,profile,time,quality.dust)
 if(onGallery())pillars()
 caveRooms[area]?.foreground?.()
 if(tumble.active)tumble.draw()
 landscape.foreground(g,area)
 if(area===25)crossingMist.front(g)
 if(area===4)g.drawImage(frontMaps[area],-36-32*landscape.x,0,sceneLights[area].width+72,941)
 else if(frontMaps[area])g.drawImage(frontMaps[area],...(sceneLights[area].frontRect??[0,0,sceneLights[area].width,sceneLights[area].height]))
 if(!trial&&battleRoom())duel.paint()
 if(!trial&&scene==='walk'&&noticedAt!==null&&(area===1||area===2)){
  ReactionIcons.draw(g,area===1?'?':'!',x,y-p.h*.63-670*k,clock-noticedAt,{scale:.85})
 }
 companion.conversation()
 if(area===47||area===46||area===44||area===43||area===32||area===35||canals.has(area))canals.overlay()
 if(!trial)rustle.prompt()
 if(!trial&&fan.active)showAim()
 g.resetTransform()
 if(area===35)polakino.banner()
 if(scene==='gate')stoneGate.whiteout(clock)
 if(area===1)g.drawImage(foreground(),-22-20*landscape.x,384,1716,557)
 if(crescent.active||crescent.binding)crescent.title()
 $('stats').hidden=seat||duel.hud()
 const lead=companion.actor
 const value=lead.hp?'HP  '+lead.hp+' / '+lead.maxHp+'　回復 '+p.heal:'倒れた　タップで再開'
 if($('stats').textContent!==value)$('stats').textContent=value
 $("stats").style.pointerEvents=companion.actor.hp?'none':'auto'
 updateButtons();window.ready=true
 if(scene==='fadeIn')firstFrame=true
}
for(const id of ['saihaBar','rojiBar']){
 $(id).onclick=()=>{if(companion.active===(id==='saihaBar'))companion.swap()}
}
addEventListener('keydown',e=>{
 if(e.code==='KeyQ'&&!e.repeat&&companion.available&&!paused){e.preventDefault();companion.swap()}
})
function restart(){location.reload()}
$('swapLead').onclick=companion.swap
$('stats').onclick=restart
$('help').onclick=menu
addEventListener('keydown',e=>{target=null;if(e.code==='KeyR')restart();if(e.code==='KeyE'&&mask.isPointInPath(water,p.x,p.z))waves.push({born:t,u:p.x,v:p.z})},true)
$('pad').addEventListener('pointerdown',()=>target=null)
$('pad').addEventListener('pointerup',e=>{
 if(!stick||Math.hypot(e.clientX-stick.x,e.clientY-stick.y)>5)return
 const r=screen1.getBoundingClientRect(),x=scrollX+(e.clientX-r.left)*1672/r.width,z=scrollZ+(e.clientY-r.top)*941/r.height
 if(valid(x,z))target={x,z}
},true)
// Later maps download in parallel without blocking the opening.
const initialAssets=new Set([img,views,...areaAssets(trial?2:0),...(portStart?areaAssets(pienoStart?32:35):[]),...(rojiStart?areaAssets(13):[]),...(mark?areaAssets(mark.area,mark.commission):[])])
const startup=[...initialAssets].map(i=>i.decode())
if(portStart||mark?.commission)startup.push(companion.prepare())
Promise.all(startup).then(()=>{if(!trial)setScene('title');cacheShade();paintCrest(skillCard);$('loading').hidden=true;requestAnimationFrame(frame)}).catch(()=>{$('loading').textContent='読み込みに失敗しました。タップで再試行'})
addEventListener('keydown',e=>{if(paused&&!document.querySelector('dialog[open]')&&e.code==='Escape'&&!e.repeat){e.stopImmediatePropagation();menu()}},true)
let hintTimer
function hint(msg){$('hint').textContent=msg;$('hint').hidden=false;clearTimeout(hintTimer);hintTimer=setTimeout(()=>$('hint').hidden=true,1600)}
const fan=trial?SkillFan.bind($('slash'),{
 enabled:()=>!paused&&p.hp>0&&!crescent.active&&!special&&!p.slashCd&&!p.melee&&!p.dodge&&!p.h,
 moves:()=>[{id:'閃',cost:''}],start:unlock,
 tap:()=>hint('長押しして「閃」に滑らせ、離して発動'),
 fire:()=>ctrl.actionRequest('slash'),timeout:()=>hint('時間切れ　10秒間は技を使えません')
}):SkillFan.bind($('jump'),{
 enabled:crescent.available,moves:crescent.choices,start:unlock,
 tap:()=>ctrl.actionRequest('jump'),fire:crescent.release,
 empty:()=>hint('手帳で技をセットしよう'),
 timeout:()=>hint('時間切れ　10秒間は技を使えません')
})
function showAim(){
 if(companion.active){
  const a=companion.roji
  g.save();g.translate(a.x,a.z);SkillFan.focus(g,0,-88,308)
  g.scale(1,.55);SkillFan.mark(g,()=>g.arc(0,0,En.range,0,2*pi));g.restore()
  return
 }
 const {x,z}=crescent.aim()
 g.save()
 g.translate(p.x,p.z)
 SkillFan.focus(g,0,-88,308)
 if(fan.move){
  const id=fan.move.skill
  g.scale(1,.55);g.rotate(Math.atan2(z,x))
  SkillFan.mark(g,()=>{
   if(id==='senka')g.arc(0,0,276,0,2*pi)
   else if(id==='ground')g.rect(0,-82,GroundCut.range(p.x,p.z,x,z),164)
   else if(id==='sou')g.rect(0,-105,440,210)
   else g.rect(-24,-114,272,228)
  })
 }
 g.restore()
}
if(!trial){
 $('attack').innerHTML='A<small>袈裟斬り</small>'
 $('jump').innerHTML='技<small>－</small>'
 $('jump').setAttribute('aria-label','技（L）')
}
function updateButtons(){
 const manual=companion.active
 $('game').classList.toggle('rojiControl',manual)
 const label=$('attack').querySelector('small')
 const name=manual?'光鎖三連':'袈裟斬り'
 if(label&&!trial&&label.textContent!==name)label.textContent=name
 const dodgeCd=manual?Math.max(0,companion.roji.rollUntil-t):p.dodgeCd
 if(!trial)crescent.hud()
 const d=$('dodge');d.classList.toggle('recovering',dodgeCd>0)
 d.style.setProperty('--ready',(100-100*(dodgeCd||0)/duel.dodgeDelay)+'%')
 $('healText').textContent='回復 '+p.heal
 const remaining=Math.max(fan.cooldown,p.slashCd)
 $('slashText').textContent=remaining>0?remaining.toFixed(1):'一閃'
 if(trial&&fan.move){
 const m=ctrl.movement(),dx=m.x||(!m.z?p.dir:0),dz=m.z*.55
 let n=0;while(n<490&&valid(p.x+dx*(n+1),p.z+dz*(n+1)))n++
 g.save();g.translate(p.x,p.z);g.rotate(Math.atan2(dz,dx));SkillFan.mark(g,()=>g.rect(0,-34,n*Math.hypot(dx,dz),68));g.restore()
 }
}

$('loading').onclick=restart
document.addEventListener('visibilitychange',resetInput)
document.addEventListener('contextmenu',e=>e.preventDefault())

// Cover the viewport without stretching the terrain. Keep the actor's feet and
// head visible, and leave buttons where the player's thumb expects them.
const buttons=[...$('actions').querySelectorAll('button')]
let view,panX=0,panY=0,scrollZ=0
function measure(){
 const w=innerWidth,h=innerHeight,scale=area===35||area===44||area===47||area===46||canals.has(area)||rakshaMap.has(area)?Math.min(w/1672,h/941):Math.max(w/1672,h/941)
 view={w,h,scale,buttons:buttons.map(b=>b.getBoundingClientRect())}
 screen1.style.width=1672*scale+'px'
 if(area===35||area===44||area===47||area===46||canals.has(area)||rakshaMap.has(area)){scrollX=scrollZ=0;screen1.style.transform='translate3d('+((w-1672*scale)/2)+'px,'+((h-941*scale)/2)+'px,0)'}
 panX=panY=NaN
}
function updateCamera(x,y,dt){
 if(!view)measure()
 const {w,h,scale,buttons:rects}=view
 const width=onGallery()?3600:area===3?absence.width:(sceneLights[area]?.width??1672)
 const mapHeight=sceneLights[area]?.height??941
 const minX=area===25&&boundary.opened?boundary.cameraMin:0
 const left=clamp(x*scale-w*.5,minX*scale,width*scale-w)
 // Give the skyline and tower face room above the party without zooming.
 const lift=area===28||area===30?Math.max(110,h/scale*.32):110
 const top=clamp((y-lift)*scale-h*.5,0,mapHeight*scale-h)
 const rate=1-Math.exp(-10*dt)
 panX=Number.isFinite(panX)?mix(panX,left,rate):left
 panY=Number.isFinite(panY)?mix(panY,top,rate):top
 panX=clamp(panX,Math.max(minX*scale,(x+80)*scale-w),Math.min(width*scale-w,(x-80)*scale))
 panY=clamp(panY,Math.max(0,(y+44)*scale-h),Math.max(0,Math.min(mapHeight*scale-h,(y-(area>=5?175:330))*scale)))
 scrollX=clamp(Math.floor(panX/scale),minX,width-1672)
 scrollZ=clamp(Math.floor(panY/scale),0,mapHeight-941)
 screen1.style.transform='translate3d('+(scrollX*scale-panX)+'px,'+(scrollZ*scale-panY)+'px,0)'
 const overlaps=(r,u,v,height)=>u*scale-panX>r.left-58&&u*scale-panX<r.right+58&&
  v*scale-panY>r.top-18&&(v-height)*scale-panY<r.bottom+18
 buttons.forEach((b,i)=>b.classList.toggle('obscures',overlaps(rects[i],x,y,310)||
  enemy.hp>0&&overlaps(rects[i],enemy.x,enemy.z,160)))
 $('actions').classList.toggle('casting',!!special)
}
addEventListener('resize',measure)
const full=$('full')
function syncScreen(){
 full.textContent=document.fullscreenElement||document.webkitFullscreenElement?'解除':'全画面'
 measure()
}
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncScreen)
full.onclick=async()=>{
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement){
   await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  }else{
   const root=document.documentElement
   await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
  }
 }catch{
  hint('全画面非対応の場合は、ホーム画面に追加して起動してください')
 }
}
