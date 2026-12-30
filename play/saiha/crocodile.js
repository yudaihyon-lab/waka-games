// 水門動力室。距離・攻撃範囲は床面上で計算し、描画時だけ奥行きを縮める。
const crocodile=(()=>{
 let sheet
 const asset=()=>sheet??=galleryImage('polakino/croc.webp')
 const feet=[226,226,226,485,486,485,708,694,694,989,986,990]
 function sprite(c,i){
  const row=Math.floor(i/3),top=[0,246,505,728][row],end=[245,501,727,1024][row]
  c.drawImage(sheet,(i%3)*512,top,512,end-top,-225,top-feet[i],512,end-top)
 }
 // Split the resting pose once. Coordinates are in the original 512px cell.
 // Far legs go behind the belly. Near paws stay level as the elbows flex.
 const stride=122,scale=.89
 let rig
 function cut(path,left=0,top=0){
  const part=document.createElement('canvas')
  part.width=512;part.height=245
  const ctx=part.getContext('2d')
  ctx.clip(new Path2D(path))
  ctx.drawImage(sheet,-left,-top)
  return part
 }
 function limbs(){
  return {
   // Heads share a hinge at the collar under the first crystal.
   ajar:cut('M0 90H128L159 93L166 133L185 168L173 188L125 190L99 193L0 214Z',0,246),
   open:cut('M0 28H148L172 70L163 95L184 155L165 184L126 169L85 154L0 179Z',512,246),
   closed:cut('M0 90H124L149 115L181 171L164 199L108 204L0 213Z',1024,246),
   body:cut('M0 0H512V240H408V175L365 155L329 161Q267 185 219 186L142 186L94 183L0 200Z'),
   farFront:cut('M53 224L60 196L96 184L145 186L122 224Z'),
   farBack:cut('M261 218L265 188L280 177L320 165L336 173L307 217Z'),
   arm:cut('M199 155Q207 126 231 141Q260 155 257 176L248 186L222 174Q197 171 199 155Z'),
   forearm:cut('M217 190Q222 163 242 162Q265 164 245 194L241 204L211 204Z'),
   hand:cut('M176 230L180 204L214 196Q219 189 242 194L258 211L258 231Z'),
   thigh:cut('M295 126Q303 98 331 115Q352 124 356 151L361 166L346 176Q300 164 295 126Z'),
   shin:cut('M335 157Q355 139 373 164L387 195L358 202L351 178L335 171Z'),
   foot:cut('M339 225L346 193L356 191Q369 184 385 191L404 211L400 226Z')
  }
 }
 function gait(c,e,walking,brace=0,reach=0,tuck=0,jaw=null,coil=null){
  rig??=limbs()
  const cycle=walking?(e.steps%stride)/stride:0
  const beat=(cycle*2)%1
  // Contact, compression, push and lift. The hips follow the shoulders.
  const load=[0,7,10,8,4,1,-2,-4,-4,-2]
  const k=Math.floor(beat*10),mix=beat*10-k
  const sink=i=>load[i]*(1-mix)+load[(i+1)%10]*mix
  const breath=Math.cos(t*2.65)
  const shoulder=walking?sink(k):breath*3.6+brace*18
  const hip=walking?sink((k+8)%10)*.56:breath*1.4+brace*14
  const pitch=(hip-shoulder)/260
  const height=x=>shoulder+(x-180)*pitch
  c.save();c.translate(-225,-226)
  function segment(part,x,y,u,v,a,b,h,j){
   c.save();c.translate(a,b)
   const angle=Math.atan2(v-y,u-x)
   c.rotate(Math.atan2(j-b,h-a))
   c.scale(Math.hypot(h-a,j-b)/Math.hypot(u-x,v-y),1)
   c.rotate(-angle);c.drawImage(part,-x,-y);c.restore()
  }
  function leg(front,near){
   const phase=(cycle+(front===near?0:.5))%1
   const swing=Math.max(0,(phase-.6)/.4)
   const lift=walking?Math.sin(swing*Math.PI):0
   // The planted foot offsets the body's travel until the toes leave the floor.
   const dx=walking?(Math.min(.6,phase)-.3-swing*swing*(3-2*swing)*.6)*stride/scale:(brace*13+reach*36-tuck*20)*(front?-1:1)
   const dy=-(front?25:17)*lift-(front?0:10)*Math.sin(brace*Math.PI)-(front?21:17)*tuck
   if(!near){
    const paw=front?rig.farFront:rig.farBack
    // Extend behind the body without stretching the toes.
    c.drawImage(paw,dx*.88,dy-13)
    c.drawImage(paw,dx,dy)
    return
   }
   const sx=front?217:315,sy=(front?154:128)+height(sx)
   const x=(front?225:370)+dx,y=(front?199:195)+dy
   const ex=(front?242:354)+dx*.58+(front?1:-1)*(lift*15+height(sx)*.46)
   const ey=(front?170:161)+height(sx)*.72+dy*.51
   if(front){
    segment(rig.arm,217,154,242,170,sx,sy,ex,ey)
    segment(rig.forearm,242,170,225,199,ex,ey,x,y)
   }else{
    segment(rig.shin,354,161,370,195,ex,ey,x,y)
    segment(rig.thigh,315,128,354,161,sx,sy,ex,ey)
   }
   c.drawImage(front?rig.hand:rig.foot,dx,dy)
  }
  leg(true,false);leg(false,false)
  c.save();c.translate(180,154+shoulder);c.rotate(pitch);c.translate(-180,-154)
  if(coil){
   // The hip turns first. Keep the tail behind the planted hind leg.
   c.save()
   c.translate(326,119)
   c.rotate(coil.angle)
   c.drawImage(coil.part,-326,-coil.anchor)
   c.restore()
   c.clip(new Path2D('M0 0H331L340 116L329 160V245H0Z'))
   c.drawImage(rig.body,0,0)
  }else if(jaw){
   c.save()
   c.clip(new Path2D('M158 0H512V245H141L135 155L148 113Z'))
   c.drawImage(rig.body,0,0)
   c.restore()
   c.translate(167+jaw.pull,153)
   c.rotate(jaw.angle)
   c.drawImage(rig[jaw.pose],-167,-jaw.y)
  }else c.drawImage(rig.body,0,0)
  c.restore()
  leg(false,true);leg(true,true)
  c.restore()
 }
 const tailContact=.12
 let sweeping
 function tailPose(c,e,i){
  const wind=e.phase==='wind'
  const age=wind?0:e.age
  if(e.phase==='rest'||age>=.34){
   // The logical facing reverses only once the attack finishes.
   if(e.phase==='tail')c.scale(-1,1)
   const u=Math.min(1,(e.phase==='rest'?age+.06:age-.34)/.46)
   gait(c,e,false,.86*(1-u*u*(3-2*u)))
   return
  }
  if(wind||age<.1){
   sweeping??={
    low:cut('M306 65L363 65H512V240H405L384 161L349 146L309 108Z'),
    high:cut('M305 111L350 111L377 83L308 48V0H512V194L368 189L332 150Z',0,728)
   }
   const u=wind?e.age/e.wait:1
   const load=u*u*(3-2*u)
   const release=age/.1
   const curl=Math.max(0,(u-.28)/.72)
   const high=curl>.45
   const angle=high ? .62-.86*curl+.92*release**2 : -.94*curl
   gait(c,e,false,.94*load-.65*release,0,0,null,{
    angle,part:high?sweeping.high:sweeping.low,anchor:high?146:119
   })
   return
  }
  // The two foreshortened turn poses carry the tip across the foreground.
  if(i===10){
   const u=(age-.1)/.10
   c.translate(18*u,0);c.rotate(.12*(u-.5))
  }else{
   const u=(age-.20)/.14
   c.translate(16-36*u,0);c.rotate(.11*Math.sin(u*Math.PI))
  }
  sprite(c,i)
 }
 const biteContact=.105
 function bitePose(c,e){
  const winding=e.phase==='wind'
  const wind=winding?Math.min(1,e.age/e.wait):1
  const elapsed=winding?0:e.phase==='bite'?e.age:.31+e.age
  const snap=Math.min(1,elapsed/biteContact)
  const after=Math.max(0,elapsed-biteContact)
  const settle=Math.min(1,after/.46)
  const drawBack=wind*wind*(3-2*wind)
  const brace=.45*drawBack+.45*snap-.9*settle
  if(wind<.16||after>=.46){gait(c,e,false,brace);return}
  const pull=11*drawBack*(1-snap)-10*snap*(1-settle)
  let jaw
  if(snap===1){
   const recoil=Math.sin(Math.min(1,after/.21)*Math.PI)
   jaw={pose:'closed',y:172,angle:-.08*(1-settle)+.12*recoil,pull}
  }else if(wind<.53||snap>.74){
   const lift=snap>.74?(1-snap)*3:(wind-.16)/.37
   jaw={pose:'ajar',y:162,angle:.26*lift,pull}
  }else{
   const lift=Math.min(1,(wind-.53)/.37)
   jaw={pose:'open',y:139,angle:-.23+.32*lift-.36*snap*snap,pull}
  }
  gait(c,e,false,brace,0,0,jaw)
 }
 // Keep the same rigid head, torso and crystal from wind-up through recovery.
 function chargePose(c,e){
  if(e.phase==='wind'){
   const u=Math.min(1,e.age/(e.wait*.72))
   gait(c,e,false,u*u*(3-2*u))
  }else if(e.phase==='rush'){
   const u=e.age/rushTime(e)
   const air=Math.min(1,u/.76)
   const lift=Math.sin(Math.PI*air)
   const reach=Math.sin(Math.PI*Math.min(1,air*1.65))
   const tuck=Math.sin(Math.PI*Math.max(0,(air-.38)/.62))
   c.translate(0,-26*lift)
   c.rotate(.036*Math.sin(2*Math.PI*air))
   gait(c,e,false,1-lift,reach,tuck)
  }else{
   const u=Math.min(1,e.age/.32)
   const recover=Math.max(0,Math.min(1,(e.age-.23)/.45))
   c.translate(-13*Math.sin(u*Math.PI),0)
   c.rotate(.052*Math.sin(u*Math.PI*2)*(1-u))
   gait(c,e,false,1-recover*recover*(3-2*recover))
  }
 }
 // Only the engine room preloads these two nine-pose sheets.
 let angles
 function angleAssets(){
  return angles??=['front','rear'].map(name=>galleryImage('polakino/croc-'+name+'.webp'))
 }
 // Keep the planted feet on the same floor plane across poses.
 const anchors=[
  [[188,278],[188,278],[189,278],[188,275],[188,269],[190,278],[201,300],[206,301],[184,295]],
  [[186,247],[188,247],[189,247],[188,238],[183,237],[186,247],[185,258],[180,256],[161,241]]
 ]
 function diagonal(c,e,down){
  let dir=e.dir,id=0,lift=0,lean=0
  const age=e.age,wind=e.phase==='wind'
  if(down)id=3
  else if(e.phase==='emerge')id=age<.4?4:3
  else if(e.phase==='roar')id=6
  else if(e.phase==='walk'&&!e.opening){
   const step=e.steps*2/stride,part=step%1
   if(part>.28&&part<.91)id=Math.floor(step)%2?1:2
   lift=part<.28?-5*Math.sin(Math.PI*part/.28):4*Math.sin(Math.PI*(part-.28)/.72)
   lean=.026*Math.sin(step*Math.PI)
  }else if(e.phase==='rest'){
   if(age<.44)id=3
   lean=.045*Math.sin(Math.min(1,age/.32)*Math.PI*2)*Math.max(0,1-age/.32)
  }else if(e.phase==='rush'){
   const u=Math.min(1,age/(rushTime(e)*.76))
   id=u<1?4:3;lift=26*Math.sin(Math.PI*u);lean=.04*Math.sin(2*Math.PI*u)
  }else if(e.phase==='bite'){
   const u=Math.min(1,age/biteContact)
   id=u<.74?6:u<1?5:0
   lean=-.072*Math.sin(u*Math.PI)
   lift=-9*Math.sin(Math.min(1,Math.max(0,age-biteContact)/.2)*Math.PI)
  }else if(e.phase==='tail'){
   if(age<.1){id=7;lean=.11*age/.1}
   else if(age<.2){id=8;lean=.10*(age-.15)/.05}
   else if(age<.30){sprite(c,11);return}
   else{dir=-dir;c.scale(-1,1);id=3}
  }else if(wind){
   const u=age/e.wait
   if(e.move==='bite'){id=u<.16?0:u<.53?5:6;lean=.08*u}
   if(e.move==='rush'){id=u<.32?0:3;lean=-.04*u}
   if(e.move==='tail'){id=u<.24?0:u<.56?3:7;lean=-.09*u}
  }else lean=.018*Math.cos(t*2.65)
  const view=dir>0?0:1,[x,y]=anchors[view][id]
  c.translate(0,-lift);c.rotate(lean)
  c.scale(.91,.91)
  c.drawImage(angles[view],id%3*418,Math.floor(id/3)*418,418,418,-x,-y,418,418)
 }
 // Hysteresis near the side/diagonal boundary avoids alternating every tick.
 function face(e,dx,dz,d){
  if(Math.abs(dx)>8)e.right=dx>0
  e.ax=dx/d;e.az=dz/d
  e.dir=Math.abs(e.az)>(e.dir ? .33 : .43)?Math.sign(dz):0
 }
 function forward(e,x,z){
  return e.dir?(x*sign(e)+z*e.dir)*Math.SQRT1_2:x*sign(e)
 }
 const maxHp=1200
 function spawn(e){
  Object.assign(e,{kind:'croc',hp:maxHp,alerted:true,right:false,age:0,phase:'emerge',
   ax:-1,az:0,move:null,dir:1,steps:0,prints:[],opening:true,tailReady:0,rage:false,spark:-10,land:-10})
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function recoil(c,e){
  if(!e.hp||reduced.matches||shake<5)return
  const y=Math.sin((t-e.land)*69)*Math.min(4,shake*.58)
  c.translate(-6,-4+y);c.scale(1.008,1.011)
 }
 const sign=e=>e.right?1:-1
 // Anchor each footprint to the floor, even when the animal turns or charges.
 let puff
 function scatter(e,offset,depth,size,push=0){
  if(reduced.matches)size*=.55
  const x=e.x+sign(e)*offset*(e.dir?Math.SQRT1_2:1)
  const z=e.z+depth+(e.dir||0)*offset*.55*Math.SQRT1_2
  e.prints=e.prints.filter(f=>t-f.at<.6)
  e.prints.push({x,z,at:t,size,dx:push*e.ax,dz:push*e.az*.55,seed:Math.floor(t*97)})
 }
 function grit(c,e,front){
  if(!e.prints?.length)return
  if(!puff){
   puff=document.createElement('canvas');puff.width=puff.height=64
   const g=puff.getContext('2d'),h=g.createRadialGradient(32,32,0,32,32,32)
   h.addColorStop(0,'#ffe2ae');h.addColorStop(.46,'#dfac73b0');h.addColorStop(1,'#b77c4600')
   g.fillStyle=h;g.fillRect(0,0,64,64)
  }
  c.save()
  for(const f of e.prints){
   const age=t-f.at
   if(age<0||age>.6)continue
   const s=f.size
   for(let i=0;i<7;i++){
    if((i%2===0)!==front)continue
    const r=(f.seed*.137+i*.618)%1,side=i%3===0?-1:1
    const u=age/(.36+.21*r)
    if(u>=1)continue
    const x=f.x+(side*(18+54*r)+f.dx)*s*u
    const y=f.z+((front?1:-1)*15+f.dz)*s*u
    const w=(17+u*54)*s
    c.globalAlpha=(1-u)*.57
    c.drawImage(puff,x-w,y-w*.73,w*2,w*1.2)
    const a=u*1.5
    if(a>=1)continue
    c.save();c.translate(x+side*21*a*s,y-4*a*(1-a)*(13+34*r)*s)
    c.rotate(i+a*side*6);c.scale(s,s);c.globalAlpha=1-a*a
    c.fillStyle='#77462c';c.beginPath();c.moveTo(-4,0);c.lineTo(0,-3);c.lineTo(5,1);c.lineTo(1,4);c.fill()
    c.fillStyle='#ffd79b';c.beginPath();c.moveTo(-4,0);c.lineTo(0,-3);c.lineTo(4,0);c.fill()
    c.restore()
   }
  }
  c.restore()
 }
 const rushTime=e=>e.rage?.32:.39
 // Keep the same range and duration. Push off, coast, then dig in to brake.
 function rushDistance(u){
  u=Math.max(0,Math.min(1,u))
  return 610*(u<.1?5*u*u:u<.76?u-.05:.83-(1-u)**2/.48)/.83
 }
 function impact(e,power){
  e.land=t
  if(e.phase==='walk'){
   const near=Math.floor(e.steps*2/stride)%2===0
   scatter(e,near?35:140,near?0:-9,.82)
   scatter(e,near?-26:-92,near?-16:-5,.49)
  }else if(e.phase==='rush')scatter(e,-116,-4,1.55,-120)
  else if(e.phase==='rest'&&e.move==='rush'){
   scatter(e,32,0,1.48,66);scatter(e,112,-12,1.1,48)
  }else{
   scatter(e,24,0,1);scatter(e,-108,-4,.81)
  }
  tone(111,32,.31,power)
  sample('hit',0,0,.26,.54,power*2)
  shake=Math.max(shake,power*80)
 }
 function guard(e,ally){
  const a=ally?companion.roji:p
  if(e.broken||e.phase==='rest'||forward(e,a.x-e.x,(a.z-e.z)/.55)<0)return false
  if(t-e.spark>.09){
   e.spark=t
   tone(1360,890,.105,.048);tone(458,211,.16,.066)
   hitstop=Math.max(hitstop,.045)
  }
  return true
 }
 function phase(e,id){e.phase=id;e.age=0}
 function travel(e,dist){
  const x=e.x,z=e.z
  interior.vault.move(e,e.ax*dist,e.az*dist)
  const dx=e.x-x,dz=(e.z-z)/.55
  // A rush cannot curve along the wall or spill over the bridge.
  if(e.x<185||e.x>1460||e.z>761||Math.abs(dx*e.az-dz*e.ax)>3){
   e.x=x;e.z=z;return false
  }
  return Math.hypot(dx,dz)>dist*.65
 }
 function prepare(e,move){
  phase(e,'wind')
  e.move=move
  e.wait=({rush:1.04,bite:.72,tail:.87})[move]*(e.rage?.83:1)
  e.wind=e.wait
  tone(move==='rush'?133:88,46,.48,.07)
 }
 function update(e,dt){
  if(!e.hp||!companion.actor.hp)return
  e.age+=dt
  e.hit=Math.max(0,e.hit-dt)
  if(e.broken||crescent.lift()>0){
   e.wind=0;phase(e,'rest');return
  }
  if(!e.rage&&e.hp<=maxHp/2){
   e.rage=true;e.wind=0;phase(e,'roar');impact(e,.12);tone(117,266,.55,.09);return
  }
  const prey=e.opening?companion.actor:companion.focus(e)
  const dx=prey.x-e.x,dz=(prey.z-e.z)/.55,d=Math.hypot(dx,dz)||1
  switch(e.phase){
   case 'emerge':
    if(e.age<.4){interior.vault.move(e,-300*dt,232*dt);return}
    if(e.age-dt<.4)impact(e,.14)
    if(e.age>.91)phase(e,'walk')
    return
   case 'roar':
    if(e.age>.83)phase(e,'walk')
    return
   case 'rest':
    if(e.age>(e.move==='rush'?1.28:.84)*(e.rage?.77:1))phase(e,'walk')
    return
   case 'walk':{
    if(e.opening){
     face(e,dx,dz,d)
     if(e.age<.44)return
     e.opening=false
     prepare(e,d<198&&Math.abs(dz)<110?'bite':'rush');return
    }
    const behind=[p,companion.roji].some(a=>a.hp&&forward(e,a.x-e.x,(a.z-e.z)/.55)<-40&&Math.hypot(a.x-e.x,(a.z-e.z)/.55)<281)
    if(behind&&t>=e.tailReady){e.tailReady=t+4;prepare(e,'tail');return}
    face(e,dx,dz,d)
    if(d<225&&Math.abs(dz)<112){prepare(e,'bite');return}
    if(e.age>.58&&(d>330||Math.abs(dz)>116)){prepare(e,'rush');return}
    const step=dt*(e.rage?154:103)*(.75+.53*Math.cos(e.steps*.09))
    const last=e.steps
    const x=e.x,z=e.z
    travel(e,step)
    e.steps+=Math.hypot(e.x-x,(e.z-z)/.55)
    if(Math.floor(last*2/stride)!==Math.floor(e.steps*2/stride))impact(e,.046)
    return
   }
   case 'wind':
    e.wind=Math.max(0,e.wait-e.age)
    if(e.move==='rush'&&e.age-dt<e.wait*.49&&e.age>=e.wait*.49)scatter(e,-126,-5,.73,-73)
    if(e.wind)return
    phase(e,e.move);e.touched=new Set()
    if(e.move==='tail')whoosh()
    else sample('swing',0,0,.28,e.move==='rush'?.66:.88,.49)
    if(e.move==='rush')impact(e,.085)
    return
   case 'bite':
    if(e.age<biteContact)travel(e,480*dt)
    if(e.age>=biteContact&&e.age-dt<biteContact){
     duel.bite(a=>inside(e,a,'bite'),e,26);impact(e,.105)
    }
    if(e.age>.31)phase(e,'rest')
    return
   case 'tail':
    if(e.age>=tailContact&&e.age-dt<tailContact){
     duel.bite(a=>inside(e,a,'tail'),e,21);impact(e,.094)
    }
    if(e.age>.4){e.right=!e.right;e.dir=-e.dir;phase(e,'rest')}
    return
   case 'rush':{
    const span=rushTime(e)
    const moving=travel(e,rushDistance(e.age/span)-rushDistance((e.age-dt)/span))
    if(e.age>=span*.76&&e.age<span)scatter(e,28,0,.85,-68)
    duel.bite(a=>{
     if(e.touched.has(a)||!inside(e,a,'rush'))return false
     e.touched.add(a);return true
    },e,29)
    if(!moving||e.age>=span){phase(e,'rest');impact(e,.15)}
   }
  }
 }
 function inside(e,a,move){
  const x=a.x-e.x,y=(a.z-e.z)/.55
  if(move==='tail')return !(a===p&&p.h>=50)&&forward(e,x,y)<=30&&Math.hypot(x,y)<=292
  if(move==='bite'){
   const along=forward(e,x,y),across=e.dir?(y-x*sign(e)*e.dir)*Math.SQRT1_2:y
   return along>=-24&&along<229&&Math.abs(across)<124
  }
  const along=x*e.ax+y*e.az
  return along>=-73&&along<166&&Math.abs(x*e.az-y*e.ax)<99
 }
 function frame(e){
  switch(e.phase){
   case 'emerge':return e.age<.4?7:6
   case 'walk':return 0
   case 'wind':return e.move==='tail'?9:0
   case 'rush':return 0
   case 'bite':return 0
   case 'tail':return e.age<.1?9:e.age<.20?10:e.age<.34?11:0
   case 'roar':return 4
   default:return e.age<.52&&!e.move?6:0
  }
 }
 // Keep the warning on the floor, then draw the airborne sweep over the tail.
 function ground(c,e){
  if(!e.hp||e.phase!=='wind'||e.broken)return
  const rush=e.move==='rush',tail=e.move==='tail'
  c.save();c.clip(sceneLights[47].floor);c.translate(e.x,e.z);c.scale(1,.55)
  if(rush)c.rotate(Math.atan2(e.az,e.ax))
  else{
   c.scale(sign(e),1)
   if(e.dir)c.rotate(e.dir*Math.PI/4)
   if(tail)c.scale(-1,1)
  }
  const end=rush?776:277,h=rush?99:124
  c.beginPath()
  if(tail){c.moveTo(0,-292);c.arc(0,0,292,-Math.PI/2,Math.PI/2);c.lineTo(-30,290);c.lineTo(-30,-290);c.closePath()}
  else c.rect(0,-h,end,2*h)
  c.fillStyle=e.wind<.16?'#ff5527b0':'#be001394';c.fill()
  c.shadowColor='#ff2000';c.shadowBlur=12;c.strokeStyle='#fa291b';c.lineWidth=14;c.stroke()
  c.strokeStyle=e.wind<.16?'#fff':'#fff2b2';c.lineWidth=4;c.stroke()
  c.clip()
  c.shadowBlur=0;c.lineWidth=4;c.strokeStyle='#ffb26555'
  for(let x=-200;x<1000;x+=34){c.beginPath();c.moveTo(x,-320);c.lineTo(x+260,320);c.stroke()}
  c.strokeStyle='#ffbc69';c.lineWidth=3
  if(tail){
   c.beginPath();c.arc(0,0,265,-1.6,1.6);c.stroke()
  }else c.strokeRect(10,12-h,end-22,h*2-24)
  c.lineJoin='round';c.shadowBlur=8;c.shadowColor='#ff4a00'
  function arrow(x,y,a,l){
   c.save();c.translate(x,y);c.rotate(a)
   c.beginPath();c.moveTo(-24,-l);c.lineTo(14,0);c.lineTo(-24,l);c.strokeStyle='#ff681c';c.lineWidth=23;c.stroke();c.lineWidth=12;c.strokeStyle='#fff5c3';c.stroke();c.restore()
  }
  if(rush)for(let x=160+(reduced.matches?0:e.age*290%94);x<760;x+=94)arrow(x,0,0,47)
  if(tail)for(let a of [-1.1,-.68,.68,1.1])arrow(Math.cos(a)*206,Math.sin(a)*206,a+Math.PI/2,34)
  if(!rush&&!tail)for(let i=0;i<5;i++){
   const y=i*42-84;c.fillStyle='#fff5c3';c.beginPath();c.moveTo(264,y-16);c.lineTo(i%2?221:232,y);c.lineTo(264,y+16);c.fill()
  }
  c.restore()
 }
 // Two curved fang streaks meet at the same instant as the damage check.
 function biteFlash(c,e){
  if(!e.hp||e.broken||e.phase!=='bite')return
  const age=e.age-biteContact
  if(age>.195)return
  const close=Math.min(1,e.age/biteContact),out=Math.max(0,age/.195)
  const gap=(1-close*close)*53
  const rear=e.dir<0,front=e.dir>0
  c.save()
  c.translate(e.x,e.z);c.scale(sign(e),1)
  c.translate(front?115:rear?112:156,(front?1:rear?-135:-46)-(1-close)*(front?51:rear?35:43))
  c.rotate(front?.54:rear?-.55:0)
  c.globalCompositeOperation='lighter'
  const fade=(1-out)**1.5*(reduced.matches?.46:1)
  if(!reduced.matches){
   for(const side of [-1,1]){
    c.save();c.scale(1,side*(1-.88*close**3))
    c.globalAlpha=fade*(.36+.64*close)
    c.shadowColor='#9652ff';c.shadowBlur=12
    c.fillStyle='#a778ff'
    c.beginPath();c.moveTo(-57,gap*.4);c.quadraticCurveTo(20,gap+20,74,gap+38)
    c.quadraticCurveTo(38,gap-2,8,gap);c.closePath();c.fill()
    c.fillStyle='#ffefd9';c.shadowBlur=0
    for(let i=0;i<3;i++){
     const x=i*28-8,y=gap+i*7
     c.beginPath();c.moveTo(x-10,y+6);c.quadraticCurveTo(x+9,y+10,x+15,y+14)
     c.quadraticCurveTo(x+10,y+1,x-2,y-10);c.closePath();c.fill()
    }
    c.restore()
   }
  }
  if(age>=0){
   c.globalAlpha=fade
   const glow=c.createRadialGradient(0,0,0,0,0,69)
   glow.addColorStop(0,'#fffde1');glow.addColorStop(.34,'#d998ffbb');glow.addColorStop(1,'#8d44ed00')
   c.fillStyle=glow;c.fillRect(-69,-69,138,138)
   if(!reduced.matches)for(let j=0;j<13;j++){
    const a=j*2.4,r=out*(75+j%4*19),len=(1-out)*(j%3?43:83)
    c.save();c.rotate(a);c.translate(r,0)
    c.fillStyle=j%3?'#fff1b2':'#eabfff'
    c.beginPath();c.moveTo(-5,0);c.lineTo(4,-4);c.lineTo(len,0);c.lineTo(4,3);c.fill()
    c.restore()
   }
  }
  c.restore()
 }
 function trail(c,e){
  if(!e.hp||e.broken||e.phase!=='tail'||e.age<=.044||e.age>=.32)return
  const u=Math.max(0,Math.min(1,(e.age-.044)/(tailContact-.01)))
  const fade=Math.max(0,Math.min(1,(.32-e.age)/.107))
  const tip=-1.27+3.19*u
  const root=Math.max(-1.27,tip-3.19*fade)
  c.save();c.translate(e.x,e.z);c.scale(-sign(e),1)
  if(e.dir){c.translate(0,-94);c.scale(1,.55);c.rotate(-e.dir*Math.PI/4);c.scale(1,1/.55);c.translate(0,94)}
  c.globalAlpha=fade*(reduced.matches?.65:1)
  function arc(off,width,col,a,b,blur){
   if(a>=b)return
   c.beginPath()
   for(let side of [1,-1])for(let i=0;i<=48;i++){
    const f=side===1?i/48:1-i/48
    const ang=a+(b-a)*f,r=off+width*side*Math.sin(Math.PI*f)**.77*(.35+f)
    c.lineTo(16+(224+r)*Math.cos(ang),-105+(92+r*.66)*Math.sin(ang))
   }
   c.closePath();c.fillStyle=col;c.shadowColor='#b457ff';c.shadowBlur=blur>5?blur:0;c.fill()
  }
  arc(-24,58,'#7136ff58',root,tip,17)
  arc(-9,31,'#ba62ffc9',root,tip,18)
  arc(3,17,'#f1c9ff',root+.15,tip,9)
  arc(8,9,'#fffaff',root+.32,tip,9)
  arc(29,3,'#efdaff',root+.23,tip-.18,5)
  arc(-39,5,'#ffcfff',root+.84,tip-.07,7)
  for(let i=0;i<(reduced.matches?0:20);i++){
   let a=root+i*.171
   arc((i%2?-1:1)*(32+i*19%58),1+i%3*.65,i%2?'#deb4ff':'#fff5ff',a,Math.min(tip,a+.15+(i%5)*.084),4)
  }
  for(let i=0;i<(reduced.matches?0:33);i++){
   let a=root+(tip-root)*(i*.618%1),r=25+(i*23%94)
   c.save();c.translate(16+(224+r)*Math.cos(a),-105+(92+r*.65)*Math.sin(a));c.rotate(a+1.5)
   c.fillStyle=i%3?'#c383ff':'#fff8fd';c.beginPath();c.moveTo(-7-i%7,0);c.lineTo(1,-2-i%3);c.lineTo(6,0);c.lineTo(0,3);c.fill();c.restore()
  }
  c.restore()
 }
 // Filtered air rush. Peak just before the tail makes contact at 120 ms.
 let noise
 function whoosh(){
  if(!ac||ac.state!=='running')return
  if(!noise){
   noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.34),ac.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  const now=ac.currentTime,src=ac.createBufferSource(),band=ac.createBiquadFilter(),gain=ac.createGain()
  src.buffer=noise;band.type='bandpass';band.Q.value=.8
  band.frequency.setValueAtTime(240,now)
  band.frequency.exponentialRampToValueAtTime(1460,now+.094)
  band.frequency.exponentialRampToValueAtTime(120,now+.32)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(.32,now+.095)
  gain.gain.exponentialRampToValueAtTime(.001,now+.33)
  src.connect(band).connect(gain).connect(ac.destination);src.start(now)
  tone(158,42,.255,.078)
 }
 function draw(c,e){
  const dead=e.hp?0:t-e.died
  if(dead>=.95)return
  c.save();c.translate(e.x,e.z)
  c.globalAlpha=1-dead/.95
  const leap=e.phase==='emerge'?Math.sin(Math.PI*Math.min(1,e.age/.4))*91:0
  c.fillStyle='#200e16a6';c.beginPath()
  if(e.dir)c.ellipse(0,0,145,51,sign(e)*e.dir*.39,0,Math.PI*2)
  else c.ellipse(0,0,177,33,0,0,Math.PI*2)
  c.fill()
  c.restore()
  if(e.dir>0)trail(c,e)
  grit(c,e,false)
  c.save();c.translate(e.x,e.z)
  c.globalAlpha=1-dead/.95
  c.translate(0,-leap-crescent.lift())
  c.scale(-sign(e)*scale,scale)
  const i=dead||e.broken?6:frame(e)
  if(e.dir&&angles?.every(img=>img.naturalWidth))diagonal(c,e,dead||e.broken)
  else if(!dead&&!e.broken&&e.move==='tail'&&(e.phase==='wind'||e.phase==='tail'||e.phase==='rest')){
   tailPose(c,e,i)
  }else if(!dead&&!e.broken&&e.move==='bite'&&(e.phase==='wind'||e.phase==='bite'||e.phase==='rest')){
   bitePose(c,e)
  }else if(!dead&&!e.broken&&e.move==='rush'&&['wind','rush','rest'].includes(e.phase)){
   chargePose(c,e)
  }else if(!dead&&!e.broken&&(e.phase==='walk'||(e.phase==='rest'&&i===0)))gait(c,e,e.phase==='walk'&&!e.opening)
  else sprite(c,i)
  c.globalCompositeOperation='lighter'
  if(e.rage&&!dead){
   const x=i===11?194:9,y=i===6?-101:-143
   const glow=c.createRadialGradient(x,y,0,x,y,98)
   glow.addColorStop(0,'#ff297aa6');glow.addColorStop(1,'#a4009300')
   c.fillStyle=glow;c.globalAlpha=.68+.3*Math.cos(t*11);c.fillRect(x-98,y-98,196,196)
  }
  if(t-e.spark<.18){
   c.fillStyle='#ffd879'
   for(let j=0;j<9;j++){
    c.save();c.translate(e.dir?-106:-124,-80+(e.dir||0)*55);c.rotate(j*2.4)
    c.fillRect(310*(t-e.spark),0,26,4);c.restore()
   }
  }
  c.restore()
  grit(c,e,true)
  biteFlash(c,e)
  if(!(e.dir>0))trail(c,e)
 }
 return {recoil,asset,angleAssets,sprite,spawn,guard,update,ground,draw}
})()
