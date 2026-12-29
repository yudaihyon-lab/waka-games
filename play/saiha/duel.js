// Shared combat state for all story encounters with a Mushikui.
const duel=(()=>{
 const hud=$('bars')
 const fx=[]
 const dodgeDelay=trial?.7:.55
 function roll(){
  if(trial)return true
  crescent.cancel();p.chain=0
  origin={x:p.x,z:p.z}
  target=null;p.kx=p.kz=0
  return true
 }
 let origin,until=0,slow=0,buffer=0,bufferKey='A'
 function reset(){
  crescent.reset()
  flank=miss=retreat=0;side=1
  Object.assign(enemy,{guard:100,broken:0,lastGuard:-10})
  fx.length=0
  until=slow=buffer=0
  origin=null;needsPress=false
 }
 function label(a,text,color){
  fx.push({x:a.x,y:a.z-192,text,color,born:t})
 }
 function drain(a,n){
  if(a.broken)return
  a.guard=a.guard-n<1e-8?0:a.guard-n;a.lastGuard=t
  if(a.guard)return
  a.broken=t+1.65
  EnemyReaction.strike(a,a.x-p.x,true,1,a.z-p.z)
  a.hit=a.hitDuration=1.65;a.wind=0;a.cd=.15
  label(a,'BREAK','#ffcd89')
  hitstop=.105;shake=11
  if(loadedAudio.pop)sample('pop',0,0,loadedAudio.pop.duration,1.15,.88)
  for(let i=0;i<36;i++)fx.push({x:a.x,y:a.z-78,vx:rand(-330,330),vy:rand(-420,60),born:t})
 }
 function hit(e,n,heavy,moon,ally=false){
  if(!e.hp)return
  const counter=!ally&&p.melee>0&&currentSwing?.counter===true
  if(!ally&&p.melee&&!moon)crescent.charge()
  const armored=area===47&&!counter&&crocodile.guard(e,ally)
  const exposed=area===47&&!e.broken&&e.phase==='rest'
  const dmg=counter?65:armored?Math.ceil(n*.10):exposed?Math.ceil(n*.64):(moon||e.kind==='rat')&&!e.broken?n:e.broken?Math.round(n*1.9):Math.ceil(n*.18)
  e.hp=Math.max(0,e.hp-dmg)
  if(counter){until=0;shake=9;hitstop=.09;tone(830,1600,.2,.08)}
  if(e.kind==='rat'){
   e.alerted=true;e.wind=e.leap=e.rush=e.lane=0;e.hit=e.hitDuration=heavy?.29:.13
   e.vx=e.vz=0;e.cd=.5
  }else if(e.hp)drain(e,counter?68:heavy?12:7)
  fx.push({x:e.x,y:e.z-(ally?163:125),text:(counter?'COUNTER  ':'')+dmg,color:ally?'#ffbf63':counter?'#70faff':'#fff',born:t})
 }
 // React only to completed swings. A committed bite keeps its original aim.
 let flank,miss,retreat,side
 function missed(){miss=t+.61}
 function plan(e,dt,dx,dz,r){
  const punish=t<miss
  if(punish){
   e.cd=Math.min(e.cd,.08)
   flank=0
  }
  if(!punish&&t>=retreat&&r<175&&e.guard<=52&&t>=until){
   flank=t+.43
   retreat=t+3.2
   side=e.z<675?1:-1
  }
  if(t<flank&&r<260){
   // Back out across the blade, then approach from the open side.
   const x=-dx/Math.max(1,r),z=-dz/Math.max(1,r)
   const sign=Math.abs(x)>.3?side*Math.sign(x):side
   const step=dt*181
   bugPose(e,1)
   interior.vault.move(e,(x*.65-z*sign*.76)*step,(z*.65+x*sign*.76)*step)
   e.distance+=step/bugScale
   return true
  }
  if(punish&&r>115&&r<480){
   const step=Math.min(r-112,222*dt)
   bugPose(e,1)
   interior.vault.move(e,dx/r*step,dz/r*step)
   e.distance+=step/bugScale
   return true
  }
  if(punish&&r<=115)miss=0
  return false
 }
 // Test both positions against the same attack shape. Return true when
 // contact consumes this attack, including a dodge or invulnerable hit.
 function bite(contains,e,power=20){
  const before=companion.roji.hp
  const contact=companion.hit(contains,e,power)
  if(before>companion.roji.hp)label(companion.roji,'−'+(before-companion.roji.hp),'#ff887e')
  const inside=p.hp>0&&contains(p)
  if(origin&&t-p.rollAt<=.24&&(inside||contains(origin))){
   until=t+.87;slow=t+.155
   crescent.charge(3)
   origin=null;label(p,'JUST','#86faff');tone(440,1440,.21,.08)
   return true
  }
  if(!inside)return contact
  if(!p.inv&&!p.dodge&&ctrl.hurt(power,e.x,e.z))crescent.cancel()
  return true
 }
 function tick(dt){
  const enemy=monsters[0]
  if(enemy.broken&&t>=enemy.broken){enemy.guard=100;enemy.broken=0}
  if(!enemy.broken&&t-enemy.lastGuard>2.5)enemy.guard=Math.min(100,enemy.guard+dt*20)
 }
 function drawHud(){
  const visible=!trial&&scene==='walk'&&battleRoom()&&companion.actor.hp>0&&monsters.some(e=>e.hp)
  hud.hidden=!visible
  if(!visible)return false
  const duo=companion.present
  hud.classList.toggle('duo',duo)
  const roji=companion.roji
  $('rojiBar').hidden=!duo
  if(duo){
   for(const [bar,a] of [[$('saihaBar'),p],[$('rojiBar'),roji]]){
    const active=a===companion.actor
    bar.classList.toggle('lead',active)
    bar.setAttribute('aria-pressed',active)
    bar.querySelector('output').textContent=a.hp+' / '+a.maxHp
    bar.querySelector('em.swap').textContent=!a.hp?'戦闘不能':active?'操作中':'交代'
   }
   $('rojiBar').querySelector('b').style.transform='scaleX('+roji.hp/roji.maxHp+')'
  }
  hud.querySelector('span').textContent=until>t?'反撃！':p.dodgeCd>0?'回避準備中':p.melee?'攻撃中':''
  hud.querySelector('b').style.transform='scaleX('+p.hp/p.maxHp+')'
  return true
 }
 function warning(e){
  if(e.kind==='rat')return 0
  const left=e.pose===3?e.wind+Mushikui.biteTime:e.pose===4?Mushikui.biteTime-e.age:2
  return !e.hp||e.hit||left>.66||left<-.14?0:left<.13?.94:.2+.71*Math.sin(left*12)**2
 }
 function paint(){
  g.save()
  if(companion.present&&companion.actor.hp){
   const a=companion.actor
   g.strokeStyle=companion.active?'#ffc577':'#72f1ef'
   g.lineWidth=3;g.beginPath();g.ellipse(a.x,a.z,55,14,0,0,2*Math.PI);g.stroke()
  }
  for(const [a,color] of [[p,until>t?'#69faff':p.dodge?'#d3ffff':null],[monsters[0],warning(monsters[0])?'#ff4339':null]]){
   if(!color)continue
   g.strokeStyle=g.shadowColor=color;g.shadowBlur=17;g.lineWidth=5
   g.beginPath();g.ellipse(a.x,a.z,84,29,0,0,Math.PI*2);g.stroke()
  }
  g.restore()
  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i],u=t-f.born
   if(u>.68){fx.splice(i,1);continue}
   g.save();g.globalAlpha=Math.min(1,(.68-u)*5)
   if(f.text){
    g.font='bold 34px sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#041323';g.fillStyle=f.color
    g.strokeText(f.text,f.x,f.y-u*85);g.fillText(f.text,f.x,f.y-u*85)
   }else{
    g.translate(f.x+u*f.vx,f.y+u*f.vy+u*u*510);g.rotate(u*f.vx*.07)
    g.fillStyle=i%2?'#81dbff':'#edffff';g.beginPath();g.moveTo(-5,0);g.lineTo(2,-17);g.lineTo(5,6);g.fill()
   }
   g.restore()
  }
 }
 function aim(m){
  buffer=0;target=null;p.kx=p.kz=0
  if(!trial&&enemy.hp&&(t<until||Math.hypot(m.x,m.z)<.12)){
   const x=enemy.x-p.x,z=(enemy.z-p.z)/.55,r=Math.hypot(x,z)||1
   p.dir=x>=0?1:-1;AshAngles.face(p,x/r,z/r)
  }else AshAngles.face(p,m.x,m.z)
 }
 // Spend the counter on the first swing, even when the blade misses.
 let needsPress=false
 const ready=()=>t<until
 function allow(fresh){
  if(trial)return true
  if(p.melee&&currentSwing?.counter)return false
  if(fresh)needsPress=false
  return !needsPress
 }
 function commit(s){
  crescent.begin()
  s.counter=ready()
  if(!s.counter)return
  until=buffer=0
  p.tapQueue=0;p.comboQueued=false
  needsPress=true
 }
 return {ready,allow,commit,plan,missed,reset,hud:drawHud,hit,bite,tick,paint,warning,aim,rate:()=>t<slow?.32:1,roll,dodgeDelay,queue(key){buffer=t+.29;bufferKey=key},buffered:()=>t<buffer?bufferKey:null}
})()
