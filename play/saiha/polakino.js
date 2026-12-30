// SCENE 13. The camera, baker and basket share one continuous clock.
// Dialogue pauses story progress only; water, idle poses and boat keep moving.
const polakino=(()=>{
 const W=1672,H=941
 const {sin,cos,PI,min,max}=Math,cl=x=>max(0,min(1,x)),sm=x=>cl(x)**2*(3-2*cl(x))
 // The near posts sit outside the walking surface and occlude both actors.
 // Boot clearance follows the stone edges continuously, even behind a post.
 const deck=[[236,455,472],[332,452,468],[410,448,478],[525,440,473],
  [635,433,465],[705,429,461],[835,422,457],[990,429,461],
  [1050,433,465],[1196,443,473],[1280,447,478],[1370,455,471],[1546,459,490]]
 const far=deck.map(([x,z])=>[x,z]),near=deck.map(([x,,z])=>[x,z])
 const outline='M'+far.concat([...near].reverse()).map(point=>point.join(' ')).join('L')+'Z'
 const room=caveRooms[35]={...caveSection(35,1,outline),spawn:[1300,455]}
 const floor=x=>(border(far,x)+border(near,x))/2
 const constrain=(x,z)=>max(border(far,x),min(border(near,x),z))
 room.field={scale:.229,valid:(x,z)=>x>=236&&x<=1546&&z===constrain(x,z),
  move(o,dx,dz){
   const x=max(236,min(1546,o.x+dx))
   const rise=target?0:floor(x)-floor(o.x)
   o.z=constrain(x,o.z+rise+dz)
   o.x=x
  }}
 const man={x:1390,z:461,dir:2,phase:0,speed:0,distance:0,time:0}
 let parapet,props,bread,city,title,portrait,elapsed=0,page=-1,seen=false
 const lines=['……いいなあ','腹減ったのか？','私もあれ、下ろしたい','そっちかよ']
 const clips={}
 let playing
 function assets(){
  parapet??=galleryImage('polakino/parapet.webp')
  props??=galleryImage('polakino/props.webp')
  bread??=galleryImage('polakino/baker.webp?v=3')
  city??=galleryImage('layers/hill-view.webp')
  title??=galleryImage('polakino/title.png')
  portrait??=galleryImage(office.speaker.art)
  return [parapet,props,bread,city,title,portrait,...canals.evidence(),...absence.travelerAssets()]
 }
 function stop(){
  if(playing){playing.stop();playing=null}
 }
 async function prepare(){
  if(!ac)return
  await Promise.all(['arrival','water'].map(async name=>{
   if(clips[name])return
   try{
    const r=await fetch('polakino/'+name+'.mp3')
    if(r.ok)clips[name]=await ac.decodeAudioData(await r.arrayBuffer())
   }catch{} // Missing audio must not block the crossing.
  }))
 }
 function sync(){
  const intro=area===35&&elapsed<14
  const clip=clips[intro?'arrival':'water']
  if(area!==35&&!canals.has(area)||paused||document.hidden||!['port','walk','breadRide','sluiceTalk'].includes(scene)||!clip){stop();return}
  if(playing?.buffer===clip&&(!intro||Math.abs(ac.currentTime-playing.origin-elapsed)<.3))return
  stop()
  playing=ac.createBufferSource()
  playing.buffer=clip;playing.loop=!intro
  const volume=ac.createGain()
  volume.gain.value=intro?.7:.46
  playing.connect(volume).connect(ac.destination)
  playing.origin=ac.currentTime-elapsed
  playing.start(0,(intro?elapsed:Math.max(0,elapsed-14))%clip.duration)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 // The clock stops at every line. Only a fresh press after its animation
 // may start the next beat, even if the player was holding a direction.
 const speech=createOverhear([])
 const cues=[
  [2.2,'roji','おーい、三つくれ！'],
  [.24,'boat','あいよ！'],
  [1.35,'saiha','……三つ？'],
  [.22,'roji','後ろの……'],
  [.78,'roji','……まだあそこかよ'],
  [.28,'saiha','待つ？'],
  [.24,'roji','日が暮れる'],
  [4.9,'man','……助かる'],
  [1.65,'roji','二度と歩いて旅すんな'],
  [.24,'man','歩くのは好きだ'],
  [.28,'roji','速度の話してんだよ'],
  [1.45,'saiha','待つより時間かかってない？'],
  [.38,'roji','……押せよ'],
  [5.2]
 ]
 const tap=document.createElement('button')
 tap.hidden=true
 tap.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:32;background:transparent;border:0;box-shadow:none;touch-action:none'
 $('game').append(tap)
 tap.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(!paused&&e.isPrimary)next()}
 let done=false,beat=-1,age=0,startX,startR,cart=1510,lean=0,depart=0,returning=0,sail=0
 const during=(i,start=0,duration=1)=>beat<i?0:beat>i?1:sm((age-start)/duration)
 function startRide(){
  startX=p.x;startR=companion.roji.x
  setScene('breadRide')
  beat=age=0;tap.hidden=false
  tap.setAttribute('aria-label','橋の上の会話を進める')
 }
 function ride(dt){
  const r=companion.roji
  age+=dt
  const gather=during(0,0,.8),turn=during(4,.1,.48)
  lean=during(0,.62,.67)-during(2,0,.65)
  returning=during(0,.72,1.45)
  depart+=dt
  if(beat>=4)sail+=dt
  const pass=during(7,.18,.62),fetchCart=during(7,1,2.2),board=during(7,3.24,1.52)
  const pull=during(8,0,1.6),eat=during(11,0,1.25)
  const cross=during(13,0,2.35),off=during(13,2.48,2.45)
  cart=1510-355*pull-165*eat-435*cross
  const px=startX+(768-startX)*gather+850*during(7,1.28,3.5)+cart-1510-331*off
  cycle+=Math.abs(px-p.x)/(600*room.field.scale)
  poseId=Math.abs(px-p.x)>.1?1:0
  p.x=px;p.z=constrain(px,floor(px)+6-12*sin(PI*during(7,1.28,3.5)))
  faceDir=gather<1&&startX>768?2:beat<2?1:beat<7||beat===7&&age<4.55?6:2
  const rx=startR+(891-startR)*gather+cart-1510+511*fetchCart
  const distance=Math.abs(rx-r.x)
  r.phase=(r.phase+distance/(600*room.field.scale))%1
  r.speed=distance>.1?145:0;r.run=false
  r.x=rx;r.z=constrain(rx,floor(rx)+4)
  r.dir=gather<1&&startR<891?6:turn<.5?1:beat<7?6:pass<1?2:fetchCart<1?6:beat===12?6:2
  r.railLean=lean
  r.catchBag=during(2,.28,.54)-pass
  r.tow=board*(1-off)*(beat===12?0:1)
  man.x=1390+120*board+cart-1510-319*off
  man.z=floor(man.x)+5+10*sin(PI*off)-32*(board-off)-43*sin(PI*board)-30*sin(PI*min(1,off*3))
  man.dir=board>0&&board<.75?6:off===1?6:2
  man.ride=board-min(1,off*3)
  man.roll=props
  man.eat=eat*(1-min(1,off*3))*(.83+.17*cos(elapsed*4))
  if(beat===cues.length-1&&age>=cues[beat][0]){
   closeScene()
  }
 }
 function paintCart(){
  g.save();g.translate(cart,floor(cart)+5)
  oval(-17,-3,93,9,'#321b174f')
  g.drawImage(props,24,205,1195,263,-126,-73,198,45)
  g.translate(0,-25);g.rotate((cart-1510)/25)
  g.drawImage(props,47,660,397,414,-27,-27,54,54)
  g.restore()
 }
 function parcel(){
  if(beat<2||beat===2&&age<.08||beat>=9)return
  const u=cl((age-.08)/.92),flight=beat===2?u:1
  const pass=during(7,.18,.62),fold=during(7,0,.4)
  const x=807+51*flight-51*pass+48*during(4,.1,.48)*(1-during(7,0,.18))+p.x-768-76*during(7,4.48,.22)
  const give=during(8,.2,.88)
  const y=640-312*flight-202*sin(flight*PI)+34*pass+(p.z-430)*pass
  g.save();g.translate(x-78*give,y-43*give);g.rotate(-.56*sin(flight*PI)+.18*sin(pass*PI))
  g.drawImage(props,518,660+134*fold,353,412-134*fold,-21,-29+16*fold,42,49-16*fold)
  g.restore()
 }
 function rideOverlay(){
  if(beat<0)return
  parcel()
  const [wait,who,line]=cues[beat]
  if(!who||age<wait)return
  const speaker=who==='boat'?{x:804,z:555,height:0}:who==='man'?{...man,height:151}:
    {...(who==='roji'?companion.roji:p),height:beat>=8?183:173}
  const {x,y}=speech.bubble(g,W,speaker,line,1)
  g.save()
  oval(x,y,17,17,'#121922');g.strokeStyle='#dcc795';g.lineWidth=2;g.stroke()
  g.fillStyle='#fff9ea';g.textAlign='center';g.textBaseline='middle';g.font='21px serif';g.fillText('A',x,y+1)
  g.restore()
 }
 // Keep the story in control through the reveal. The last dialogue
 // cannot be re-opened or advanced by a press during the blackout.
 let handoff=null
 function closeScene(){
  say(null,'');resetInput()
  handoff={age:0,switched:false}
 }
 function reveal(dt){
  handoff.age+=dt
  if(!handoff.switched&&handoff.age>=.36){
   handoff.switched=true
   k=room.field.scale;poseId=poseT=0
   if(scene==='port'){
    seen=true;faceDir=2;page=-1
   }else{
    done=true;beat=-1;tap.hidden=true
   }
   measure()
   return
  }
  if(handoff.age>=1){
   const arrival=scene==='port'
   handoff=null;beginWalk()
   if(arrival)hint('橋を左へ進むか、手前の欄干へ')
  }
 }
 function enter(saved){
  handoff=null
  beat=-1;lean=0;sail=0;depart=done?20:0;returning=0;cart=done?555:1510
  Object.assign(man,{x:done?236:1390,z:done?floor(236):461,dir:done?6:2,ride:0,eat:0})
  stop();page=-1;elapsed=saved||seen?14:0
  if(saved)prepare()
 }
 function restore(saved){done=!!saved?.breadDone;seen=!!saved?.portSeen||saved?.area===35}
 function next(){
  if(handoff)return
  if(scene==='breadRide'){
   if(beat>=0&&beat<cues.length-1&&age>=cues[beat][0]){beat++;age=0}
   return
  }
  if(page<0)return
  if(page===3){
   closeScene()
   return
  }
  show(page+1)
 }
 function show(i){
  page=i
  say(i%2?office.speaker:{...unknownGirl,name:'サイハ'},lines[i])
 }
 function update(dt){
  elapsed+=dt
  Zufuru.advance(man,dt,false)
  if(handoff){reveal(dt);return}
  if(scene==='breadRide'){time+=dt;ride(dt);return}
  if(scene==='walk'){
   depart+=dt
   if(!done&&(companion.point.x<=723||companion.point.x<948&&companion.point.z>=border(near,companion.point.x)-2)){
    startRide();ride(0);return
   }
   if(companion.point.x>1440)fadeTo(34,'backToHill')
   return
  }
  time+=dt
  const u=sm((elapsed-6.6)/4.7)
  p.x=1210-432*u;p.z=constrain(p.x,floor(p.x)+5)
  faceDir=u<1?2:page>=2?6:1
  poseId=u>0&&u<1?1:0;cycle=432*u/(600*room.field.scale)
  if(elapsed>=13.95&&page<0)show(0)
  else if(page>=0&&say.consume())next()
 }
 function follow(r){
  const u=sm((elapsed-6.95)/4.7)
  r.x=1305-405*u;r.z=floor(r.x)-2
  r.dir=handoff?.switched?2:u<1?2:1;r.phase=405*u/(600*room.field.scale)%1
  r.run=false;r.speed=u>0&&u<1?145:0
 }
 function people(list,profile){
  if(scene==='breadRide'&&!done)list.push({z:floor(cart)+14,paint:paintCart})
  list.push({z:man.z,paint:()=>absence.paintTraveler(man,profile)})
 }
 room.foreground=()=>{
  for(const x of [635,1050])g.drawImage(parapet,x-61,428,122,99)
 }
 function banner(){
  if(handoff){
   const a=handoff.age
   g.save();g.globalAlpha=sm(a/.32)*sm((1-a)/.48)
   g.fillStyle='#000';g.fillRect(0,0,W,H);g.restore()
   return
  }
  rideOverlay()
  const alpha=sm((elapsed-9.9)/.65)*sm((13.95-elapsed)/.75)
  if(!alpha)return
  g.save();g.globalAlpha=alpha;g.drawImage(title,0,0,496,204);g.restore()
 }
function line(x,y,X,Y,color,width){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
}
function oval(x,y,w,h,color){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()
}
function glint(x,y,r){
 g.save();g.translate(x,y);g.fillStyle='#fffde6';g.beginPath()
 for(let i=0;i<8;i++){let a=i*PI/4,l=i%2?r*.16:r;g.lineTo(cos(a)*l,sin(a)*l*1.3)}
 g.fill();g.restore()
}
// Sprite coordinates in baker.webp. Draw the vendor behind the two
// foreground baskets, anchored to the gunwale, at every camera scale.
const vendor=new Path2D('M92 0H194V80L177 99H176L180 126H144L145 97L92 76Z')
const rim=new Path2D('M0 0H418V177H0Z')
rim.addPath(vendor)
const behindBaskets=new Path2D('M0 -60H418V65H204L176 99L181 126H144L145 97L138 94H0Z')
function drawBoat(){
 g.save()
 g.translate(-225,-186);g.scale(450/418,191/177)
 g.imageSmoothingEnabled=false
 g.save()
 g.clip(behindBaskets)
 g.translate(159,126);g.scale(1.4,1.4);g.translate(-159,-126)
 g.clip(vendor);g.drawImage(bread,0,0)
 g.restore()
 g.clip(rim,'evenodd');g.drawImage(bread,0,0)
 g.restore()
}
function draw(land,every){
 const t=elapsed
 const pull=sm((t-1.25)/4.9),wide=sm((t-7.2)/4.6),up=sm((t-6.2)/3.1)
 const w=420+460*pull+792*wide,h=w*9/16
 const left=(618-607*pull)*(1-wide),top=(558-128*pull-290*up)*(1-wide)
 if(t<11.8){g.scale(W/w,W/w);g.translate(-left,-top)}
 g.drawImage(land,0,0)
 const back=returning>0
 const x=canals.bakerHere?388:back?837-1080*sm(sail/6):350-610*sm(depart/.96)+920*max(0,1-t/7.55)**1.55, y=(canals.bakerHere?817:back?610+150*returning+77*sm(sail/5):819)+3*sin(3*t)+1.2*sin(5*t)
 const speed=back?1-returning+sin(PI*cl(sail/6)):cl((7.55-t)/2.5)
 // Sky and skyline reflected towards the viewer. The passing hull breaks up the long waves.
 g.save()
 for(let i=0;t<4.3&&i<250;i+=2){
  const z=i/250,k=sin(i*.25+t*2)+sin(i*.11-t*2.4)+cos(i*1.38+t*3)
  const u=cl((t-1.45)/2.85)
  g.globalAlpha=.79*(1-u)*sm(i/41)
  if(g.globalAlpha<.001)continue
  const wave=2.5*k+sin(i*.3-t*4)*(2+z*3)
  g.drawImage(city,0,city.height*(.58-.54*z)+wave*.11,city.width,4,255+wave,690+i,1030,2.3)
 }
 g.restore()
 waterways.draw(g,35,W,H,t,every)
 for(let i=0;i<105;i++){
  const k=max(0,sin(t*2.6+i*4.15))**16
  if(k>.05)glint(233+(i*345.4)%1120+sin(t+i)*4,703+(i*53.13)%223,k*(2+i%5))
 }
 // The basket descends, settles, then returns to the sill.
 if(scene==='port'&&t<11.8){
 const lift=sm((t-4.4)/2.9)-sm((t-8.1)/2.8),bx=227+25*lift+sin(t*3)*lift*6,by=269+307*lift
 g.save()
 line(228,263,bx,by+5,'#662d0c',3.7);line(227,263,bx-1,by+5,'#ffd575',1.5)
 g.translate(bx,by);g.rotate(.07*sin(t*3)*lift)
 g.drawImage(bread,451,54,76,103,-26,0,52,73);g.restore()
 }
 g.save()
 if(back){
  if(!sail){g.beginPath();g.moveTo(0,690);g.lineTo(686,690);g.bezierCurveTo(686,480,988,480,988,690)
  g.lineTo(W,690);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.clip()}
  g.translate(x,y);g.scale(.42+.44*returning,.42+.44*returning);g.translate(-x,-y)
  g.globalAlpha=sm(returning*5)
 }
 g.save()
 oval(x,y-2,174,11,'#06324688')
 for(let j=0;j<131;j+=2*every){
  const shift=sin(j*.5+t*4)*j*.12+sin(j*.17-t*3)*3
  g.globalAlpha=.37*(1-j/131)
  g.drawImage(bread,0,171-j*.5,418,1.25,x-225+shift,y+j-3,450,2.4)
 }
 for(let i=0;i<150;i++){
  const r=(t*.65+i*.618)%1,sign=i%2?1:-1
  const X=x-165+535*r+16*sin(i),Y=y-1+sign*(10+63*r)+sin(i*3.7+t*3)*7
  g.globalAlpha=(.1+.75*speed)*(1-r)*(.4+.6*sin(i*74+t)**2)
  line(X,Y,X+6+r*22,Y+sign*1.3,'#d7ffff',1+i%3*.5)
 }
 g.restore()
 g.save();g.translate(x,y);g.rotate(.009*cos(t*2.1))
 drawBoat()
 for(let time of [1.14,1.66])glint(-128,-230,13*max(0,1-Math.abs(t-time)*5))
 g.restore()
 for(let i=0;speed&&i<65;i++){
  const a=i*3.883+t*4,r=(t*1.8+i*.416)%1
  g.globalAlpha=(1-r)*speed*.9
  oval(x-170+32*r*cos(a),y-8-19*r*(1-r)*4+sin(a)*5,1.7,1.15,'#f3ffff')
 }
 g.restore()
}
 return {get done(){return done},get pose(){if(lean)return {bend:.4*lean,drop:22*lean};const u=sm((elapsed-11.3)/.65);return scene==="port"&&!handoff&&page<2&&u?{bend:.36*u,drop:22*u}:null},assets,prepare,enter,update,restore,follow,next,draw,banner,people,sync,get seen(){return seen}}
})()
