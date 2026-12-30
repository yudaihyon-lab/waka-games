const trial=new URLSearchParams(location.search).has('trial')
let seat=true,rise=0,bow=0
const bg=new Image(),bat=new Image(),hurtArt=new Image()
const sharedPath='../../origami-hime/paper-girls-remake/'
const sounds={glint:'flash-low2.mp3',...(trial?{}:{rojiStep:'roji-steps.wav',leather:'leather.mp3',meadow:'meadow.mp3',works:'works.mp3'}),pop:sharedPath+'audio/se_wareru8.mp3',poko:sharedPath+'audio/poko.mp3',step:sharedPath+'audio/waraji-steps.mp3',swing:sharedPath+'audio/sword-swings.mp3',hit:sharedPath+'audio/physical-impacts.mp3'}
bg.src='cave.webp'
const mirrorBack=new Image(),mirrorFront=new Image()
if(!trial){
 if(new URLSearchParams(location.search).has('light'))mirrorBack.src='mirror-cave.webp'
 mirrorFront.src='mirror-front.webp'
}
img.src='../../live-your-life/tests/saiha/kit.png'
views.src='../../live-your-life/tests/saiha/views.png'
if(trial)bat.src=sharedPath+'art/enemy-bat.svg'
hurtArt.src=sharedPath+'art/enemy-hurt.webp'
mode='battle'
const $=id=>document.getElementById(id),c=g,keys=new Set(),input={x:0,z:0,attack:false,jump:false,dodge:false,slash:false},profile={stats:{agility:0}},angleViews=true,journey=null,woods={live:()=>false},fieldActions={hidden:true},arriving=()=>false,clamp=(v,l,r)=>Math.max(l,Math.min(r,v)),rand=(a,b)=>a+Math.random()*(b-a)
let stick=null,run={done:false},comboTime=0,combo=0,t=0,hitstop=0,shake=0,flash=0,lastHitSound=0,particles=[],contacts=[],special=null,target=null,loadedAudio={},stepIndex=0
const p={x:466,z:636,dir:1,aimX:1,aimZ:0,h:0,kx:0,kz:0,maxHp:100,hp:100,heal:3,inv:0,phase:0,speed:0,chain:0,combo:0,dodge:0,jumpCd:0,land:0,slashPose:0,slashCd:0,hitAt:-8,melee:0}
let enemy={kind:'bat',x:1230,z:615,r:33,hp:95,vx:0,vz:0,wind:0,hit:0,cd:.85}
const monsters=[enemy]
const ashCombos=[null,{duration:.52,hit:.185},{duration:.49,hit:.169},{duration:.55,hit:.206}]
const atk=()=>trial?28:journalAttack(),equipped=()=>({range:1.14,speed:trial?1:currentSwing?.counter?1.28:2.56*.85}),carrySword=PaperGirlsRig.swordCarry(),sx=x=>x,sy=y=>y,style=()=>({color:'#43e7ff',light:'#efffff'}),vulnerable=e=>e.hp>0,strikeCore=()=>false
function canHeal(){const a=companion.actor;return a.hp>0&&p.heal>0&&a.hp<a.maxHp}
function recoverParty(n){const a=companion.actor;a.hp=Math.min(a.maxHp,a.hp+n)}
const hud=()=>{},evadeLight=()=>play('swing'),hurtSound=()=>play('hit'),exploreVault=()=>{},changingScene=false
function damage(e,n,heavy,moon=false,ally=false){
 if(!e.hp)return
 if(!trial)duel.hit(e,n,heavy,moon,ally)
 else{
  e.hp=Math.max(0,e.hp-n)
  EnemyReaction.strike(e,e.x-p.x,heavy,1,e.z-p.z)
  e.wind=0;e.cd=.9
 }
 if(e.hp)return
 e.died=t
 if(trial)return
 if(e.repeat){experience.burst(e);return}
 if(e.kind==='rat')rats.defeat(e)
 else{
  if(clearedBugs.has(area))return
  clearedBugs.add(area)
 }
 experience.burst(e)
}
// Resolve a whole swing together so hitting a crowd only grants one heal/charge.
function starStrike(hero,step,targets,power,heavy){
 const ally=hero==='roji',unit=ally?companion.roji:p,other=ally?p:companion.roji
 const fx=Growth.strike(profile,hero,step,companion.present&&other.hp>0,crescent.fever())
 const origin=targets[0]
 const rate=(fx.nova ? .65 : 0)+(fx.bolt ? .55 : 0)+(fx.flare ? .35 : 0)
 const extra=rate?Math.round(Growth.skillPower(profile,hero)*rate):0
 function light(a,color,radius,shape){
  contacts.push({x:a.x,z:a.z,h:58,dir:1,combo:step,time:t,star:{color,radius,shape}})
 }
 function restore(a,n){
  if(n&&a.hp>0&&a.hp<a.maxHp){
   a.hp=Math.min(a.maxHp,a.hp+n)
   light(a,'#66ffc2',65,'heal')
  }
 }
 for(const e of targets){
  damage(e,Math.round(power*fx.scale),heavy,ally,ally)
  if(fx.crit)light(e,'#ffce60',90,'cut')
  if(fx.echo||fx.flare||fx.bolt)light(e,fx.bolt?'#c994ff':'#9cfdff',110,fx.bolt?'bolt':'cut')
  if(fx.echo&&e.hp)damage(e,Math.ceil(power*.30),false,true,ally)
  if(extra&&e.hp)damage(e,extra,false,true,ally)
 }
 if(fx.wave||fx.nova){
  const radius=fx.nova?182:133
  light(origin,fx.nova?'#ffb450':'#7aeaff',radius,'wave')
  for(const e of monsters){
   if(!e.hp||targets.includes(e)||Math.hypot(e.x-origin.x,(e.z-origin.z)/.55)>radius||!companion.clear(origin,e))continue
   damage(e,Math.round((fx.wave?power*.4:0)+extra),false,true,ally)
  }
 }
 if(fx.charge)crescent.charge()
 restore(unit,fx.heal);restore(other,fx.bloom)
}
function drawStarHit(mark){
 const {color,radius,shape}=mark.star
 const u=sat((t-mark.time)/.24),r=radius*(1-(1-u)**3)
 g.save()
 g.translate(mark.x,mark.z-(shape==='wave'?12:58))
 g.globalCompositeOperation='lighter';g.globalAlpha=1-u
 g.shadowColor=color;g.shadowBlur=13;g.strokeStyle=color;g.lineWidth=6*(1-u)+1
 g.beginPath()
 if(shape==='bolt'){
  g.moveTo(42,-180);g.lineTo(-12,-65);g.lineTo(17,-77);g.lineTo(-6,18)
 }else if(shape==='cut'){
  g.moveTo(-r,r*.61);g.lineTo(r,-r*.61)
 }else{
  if(shape==='heal')g.translate(0,30-75*u)
  g.ellipse(0,0,r,r*.55,0,0,2*pi)
  for(let i=0;i<12;i++){
   const a=i*pi/6,x=r*Math.cos(a),z=r*.55*Math.sin(a)
   g.moveTo(x,z);g.lineTo(x*1.12,z*1.12-(shape==='heal'?19:0))
  }
 }
 g.stroke();g.lineWidth=1.5;g.strokeStyle='#fff';g.stroke();g.restore()
}
function unlock(){
 if(!window.AudioContext&&!window.webkitAudioContext){seat=false;return}
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();for(const [key,data] of Object.entries(sounds))fetch(data).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>loadedAudio[key]=b).catch(()=>hint('音声を読み込めませんでした'))}
 if(ac.state==='suspended')ac.resume()
 if(!paused&&p.hp>0)seat=false
}
function sample(k,i,start,duration,rate,gain){if(!loadedAudio[k])return
 const s=ac.createBufferSource(),v=ac.createGain();s.buffer=loadedAudio[k];s.playbackRate.value=rate;v.gain.value=gain;s.connect(v).connect(ac.destination);s.start(0,start,duration)}
function tone(f,end,len,volume){if(!ac)return;const a=ac.createOscillator(),v=ac.createGain();a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(end,ac.currentTime+len);v.gain.value=volume;v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+len);a.connect(v).connect(ac.destination);a.start();a.stop(ac.currentTime+len)}
function play(k){if(k==='swing')sample(k,0,0,.28,1.1,.53);else if(k==='hit')sample(k,0,0,.34,1,.48);else if(k==='landing')footstep(p.x,p.z)}
function resetInput(){fan.cancel();p.tapQueue=0;p.comboQueued=false;keys.clear();stick=target=null;input.x=input.z=0;input.rise=input.attack=input.jump=input.dodge=false;$('base').style.display='none'}
function menu(){paused=!paused;resetInput();$('info').hidden=!paused}
const mirrorField={top:[[115,579],[600,570],[1150,570],[1330,522],[1450,485],[1540,434]],bottom:[[115,653],[315,790],[1100,815],[1350,685],[1480,524],[1540,465]]}
const caveField={top:[[115,579],[600,565],[1050,555],[1270,506],[1410,452],[1490,420],[1540,417]],bottom:[[115,653],[315,790],[1100,815],[1350,685],[1480,524],[1540,465]]}
let field=caveField
function border(list,x){const i=list.findIndex(q=>q[0]>=x);if(i<=0)return list[0][1];let [a,b]=list[i-1],[d,e]=list[i];return mix(b,e,(x-a)/(d-a))}
function valid(x,y,map=field){return map.valid?map.valid(x,y):x>=115&&x<=map.top.at(-1)[0]&&y>=border(map.top,x)&&y<=border(map.bottom,x)}
const interior={vault:{move(o,dx,dz){
 if(!trial&&o===p&&p.melee)return
 if(o===p&&p.melee&&currentSwing.dash){
  // Drive the actual feet along the locked attack vector, including braking.
  const at=slideEnd-p.melee
  const step=(entry(at).travel-entry(Math.max(slideStart,at-slideDt)).travel)*.21
  dx=step*p.cutX;dz=step*p.cutZ
 }
 if(field.move){
  const factor=field.speedScale??1
  return field.move(o,dx*factor,dz*.55*factor)
 }
 let x=clamp(o.x+dx,115,field.top.at(-1)[0]),z=clamp(o.z+dz*.55,border(field.top,x),border(field.bottom,x));if(Math.abs(z-o.z)>Math.abs(dx)*1.1+Math.abs(dz)+.1)return;o.x=x;o.z=z}}}
// The first part of the lab's run-up is already covered by actual travel.
const slideStart=.4,slideHit=.473*periods[15],slideEnd=.79
let slideDt=0,runTime=0,currentSwing=null,airborne=0,slidePose=null
function returning(){return carrySword.amount()>0&&carrySword.amount()<1}
function startSwing(next,key){
 const m=ctrl.movement()
 const open=trial&&runTime>=runThreshold&&m.run&&Math.hypot(m.x,m.z)>.12&&!p.h
 runTime=0
 if(open){
  currentSwing={dash:true,duration:slideEnd-slideStart,hit:slideHit-slideStart}
  // The opener precedes all three standard hits.
  return 0
 }
 if(!trial){
  const id=key==='B'?6:5
  const duration=ashCombos[id-4].duration
  const prior=p.chain>0&&!currentSwing?.counter?currentSwing:null
  const pair=(prior?.key||'')+key
  const chain={linked:id===6&&prior?.id===5&&!!prior.chain.continued,continued:false}
  currentSwing={id,key,pair,chain,duration,hit:duration*(id===6?.346:.365),
   queuedSkill:Math.max(0,(prior?.queuedSkill||0)-1),requested:prior?.queuedSkill===1}
  return next
 }
 const afterDash=p.combo===0&&p.chain>0
 const follow=afterDash||(next>1&&currentSwing?.follow)
 const id=(follow?[0,6,5,7]:[0,5,6,7])[next]
 const chain=follow?null:{linked:next>1&&!!currentSwing?.chain?.continued,continued:false}
 currentSwing={...ashCombos[next],id,follow,chain,hit:ashCombos[next].duration*({5:.365,6:.346,7:follow ? .39 : .36})[id]}
 return next
}
function updateBlade(dt){
 if(!p.dodge)carrySword.tick(dt,!!p.melee||crescent.active)
 armed=carrySword.amount()<1
 airborne=p.h?sat((535-p.vy)/1070):0
}
function cast(d){
 if(crescent.active||special||p.dodge||p.melee||p.h||p.slashCd>0)return
 let dx=d.x,dz=d.z*.55,len=0
 while(len<490&&valid(p.x+dx*(len+1),p.z+dz*(len+1)))len++
 if(len<5)return
 let reach=len*Math.hypot(dx,dz)
 target=null;runTime=0;p.chain=0;p.tapQueue=0;carrySword.reset();armed=false
 special={x:p.x,z:p.z,dx:dx*len/reach,dz:dz*len/reach,reach,at:t,done:false}
 faceDir=(8+Math.round(Math.atan2(-dx,d.z)*4/pi))%8;p.slashPose=Sen.duration;p.inv=Sen.duration;p.slashCd=2.4
 // Bake before the 98 ms crossing, when dropped frames would hide the trail.
 for(let i=0;i<3;i++)echo(faceDir,i)
}
const ctrl=arenaControls()
let rojiStep=-1
function footstep(u,v,hero='saiha',run=false){
 const gain=scene==='walk'&&hero!==companion.key ? .6 : 1
 const shoe=Gait.profiles[hero].shoe
 const wet=mask.isPointInPath(water,u,v)
 if(wet){waves.push({u,v,born:time});sound(true,gain)}
 else if(shoe==='rojiStep'&&loadedAudio[shoe]){
  const step=Gait.shoe(rojiStep,run)
  rojiStep=step.index
  sample(shoe,step.index,step.start,.25,step.rate,step.gain*gain)
 }
 else if(area===37||area===40){sample("step",0,.29*(stepIndex++%20),.24,.82,.38*gain)}
 else if((area===35||area===36||area===38||area===39||area>=13&&area<=16||area>=18&&area<=24||area===12&&seam.offset(u,v)>=0)&&loadedAudio.leather)seam.contact(gain)
 else{stepIndex=(stepIndex+5)%28;sample('step',stepIndex,stepIndex*.29,.23,1,.41*gain)}
}
const mask=document.createElement('canvas').getContext('2d')
let reflect=false,lastSaihaContact=-Infinity
function contact(i,foot,phase,id,face){
 if(reflect)return
 const down=phase<(id===2?.28:.60)
 // Both feet can be planted on the first walking frame. Play one landing.
 if(down&&!previous[i]&&(scene!=="walk"||t<lastSaihaContact||t-lastSaihaContact>.09)){
  if(scene==="walk")lastSaihaContact=t
  footstep(p.x+face*k*foot.x,p.z+k*(foot.y+58))
 }
 previous[i]=down
}
// Match travel to the fixed sprite stride. Perspective and world maps retain their own pacing.
function groundRunSpeed(){return 558*((field.scale??.32)/.32)}
function worldActorScale(z){return field.scale??.32*(1+(z-680)*.00064)}
let k=.32,poseId=0,poseT=0
function tick(dt){
 if(crescent.freeze(dt))return
 if(hitstop>0){hitstop-=dt;return}
 t+=dt;time=t;if(!trial&&battleRoom())duel.tick(dt);shake=Math.max(0,shake-40*dt);flash=Math.max(0,flash-dt)
 contacts=contacts.filter(m=>t-m.time<.24);particles=particles.filter(spark=>{
  spark.x+=spark.vx*dt;spark.z+=spark.vz*dt
  spark.h+=spark.vy*dt;spark.vy-=470*dt;spark.a+=spark.spin*dt
  spark.life-=dt
  return spark.life>0
 })
 let e=enemy
 const controlled=companion.point
 if(target&&!stick&&!keys.size){
 const dx=target.x-controlled.x,dz=(target.z-controlled.z)/.55,n=Math.hypot(dx,dz)
 if(n<8)target=null
 else{stick={id:-2};input.x=dx/n;input.z=dz/n}
 }
 if(companion.active)companion.support()
 let ox=p.x,oz=p.z,m=ctrl.movement()
 slidePose=null;slideDt=dt
 if(crescent.active)crescent.update(dt)
 else if(special){
 const a=t-special.at
 p.slashCd=Math.max(0,2.4-a)
 p.inv=p.slashPose=Math.max(0,Sen.duration-a)
 p.dodgeCd=Math.max(0,(p.dodgeCd||0)-dt)
 SkillMotion.advance(p,special,SkillMotion.dash(a))
 if(!special.done&&e.hp&&a>=SkillMotion.hit(special,e)){damage(e,100,true);special.done=true;play('hit')}
 if(a>Sen.duration){special=null;p.slashPose=0;p.inv=0}
 }else if(!seat&&p.hp)ctrl.update(dt)
 updateBlade(dt)
 if(stick?.id===-2&&(!companion.active||rakshaMap.has(area))){
  if(field.speedScale&&Math.hypot(p.x-ox,p.z-oz)<.001)target=null
  stick=null
 }
 let dist=Math.hypot(p.x-ox,(p.z-oz)/.55)
 runTime=!seat&&!special&&!p.melee&&!p.h&&!p.dodge&&m.run&&dist>.05?runTime+dt:0
 if(!crescent.active&&!special&&!p.melee&&!p.dodge&&Math.hypot(m.x,m.z)>.12)faceDir=(8+Math.round(Math.atan2(-m.x,m.z)*4/pi))%8
 if(p.melee)faceDir=(8+Math.round(Math.atan2(-p.cutX,p.cutZ)*4/pi))%8
 k=worldActorScale(p.z)
 poseId=!p.hp?13:special?3:p.dodge?10:p.melee?(currentSwing.dash?15:currentSwing.id):p.h?0:t-p.hitAt<.29?12:dist>.05?(m.run?2:1):0
 poseT=p.hp?poseId===10?1-p.dodge/.22:p.melee?1-p.melee/currentSwing.duration:poseId===12?(t-p.hitAt)/.29:0:.53
 if(p.melee&&currentSwing.dash){
  slidePose=entry(slideEnd-p.melee)
  poseId=slidePose.id;poseT=slidePose.u
 }
 if(poseId===1||poseId===2)cycle+=dist/Gait.cycle('saiha',poseId===2,k)
 if(!trial){
  if(battleRoom()){
   if(area===47)crocodile.update(monsters[0],dt)
   else updateBug(monsters[0],dt)
   if(monsters.length>1){
    for(let i=1;i<monsters.length;i++)rats.update(monsters[i],dt)
    rats.focus()
   }
  }
  return
 }
 e.hit=Math.max(0,e.hit-dt);e.x=clamp(e.x+e.vx*dt,1020,1370);e.vx*=Math.exp(-dt*10)
 if(e.hp&&p.hp){
 const r=Math.hypot(e.x-p.x,(e.z-p.z)/.65)
 if(e.wind>0){e.wind-=dt;if(e.wind<=0){if(r<155&&p.h<50)ctrl.hurt(16,e.x,e.z);e.cd=1.1}}
 else if(r<290){e.cd-=dt;if(r>103){e.x=clamp(e.x+Math.sign(p.x-e.x)*dt*88,1020,1410);e.z+=clamp(p.z-e.z,-56*dt,56*dt)}else if(e.cd<=0)e.wind=.6}
 }
}
function batDraw(){
 const e=enemy;if(!e.hp&&t-e.died>.26)return
 g.save();g.translate(e.x,e.z);if(!e.hp)g.globalAlpha=sat(1-(t-e.died)/.26)
 g.fillStyle='#120d2044';g.beginPath();g.ellipse(0,0,43,9,0,0,pi*2);g.fill()
 g.translate(0,trial?-25+5*S(t*6):0);if(p.x>e.x)g.scale(-1,1)
 if(!trial||!EnemyReaction.draw(g,e,hurtArt,94))EnemyReaction.laneSprite(g,e,bat,131,96+5*S(t*11)-(!trial&&e.hit>0?14:0))
 g.restore();EnemyReaction.glint(g,e,e.x,e.z-25,90)
 if(e.hp<95&&e.hp){g.fillStyle='#241820';g.fillRect(e.x-40,e.z-146,80,6);g.fillStyle='#ff9a71';g.fillRect(e.x-40,e.z-146,80*e.hp/95,6)}
}
