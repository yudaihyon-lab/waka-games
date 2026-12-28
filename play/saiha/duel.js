// Shared combat state for all story encounters with a Mushikui.
const duel=(()=>{
 const hud=$('bars')
 const fx=[]
 let lowUntil
 function spend(cost,dodging=false){
  if(trial||!enemy.hp)return true
  if(p.broken)return false
  if(p.guard+1e-8<cost){
   lowUntil=t+.25
   return false
  }
  lowUntil=0
  drain(p,cost,dodging)
  return true
 }
 function swing(next){
  if(spend(next===3?15:10))return true
  p.tapQueue=0;p.comboQueued=false
  return false
 }
 function roll(d){
  const cost=d.x||d.z?20:15
  if(trial)return true
  if(!spend(cost,true))return false
  origin={x:p.x,z:p.z,cost}
  target=null;p.kx=p.kz=0
  return true
 }
 let origin,until=0,slow=0,buffer=0
 function reset(){
  flank=miss=retreat=0;side=1
  for(const a of [p,enemy])Object.assign(a,{guard:100,broken:0,lastGuard:-10})
  fx.length=0
  lowUntil=until=slow=buffer=0
  origin=null;needsPress=false
 }
 function label(a,text,color){
  fx.push({x:a.x,y:a.z-192,text,color,born:t})
 }
 function drain(a,n,defer=false){
  if(a.broken)return
  a.guard=a.guard-n<1e-8?0:a.guard-n;a.lastGuard=t
  if(a.guard||defer)return
  a.broken=t+(a===p?2.25:1.65)
  if(a===enemy){
   EnemyReaction.strike(a,a.x-p.x,true,1,a.z-p.z)
   a.hit=a.hitDuration=1.65;a.wind=0;a.cd=.15
  }
  label(a,'BREAK','#ffcd89')
  hitstop=.105;shake=11
  if(loadedAudio.pop)sample('pop',0,0,loadedAudio.pop.duration,1.15,.88)
  for(let i=0;i<36;i++)fx.push({x:a.x,y:a.z-78,vx:rand(-330,330),vy:rand(-420,60),born:t})
 }
 function hit(e,n,heavy){
  if(!e.hp)return
  const counter=p.melee>0&&currentSwing?.counter===true
  const dmg=counter?65:e.broken?Math.round(n*1.9):Math.ceil(n*.18)
  e.hp=Math.max(0,e.hp-dmg)
  if(counter){until=0;shake=9;hitstop=.09;tone(830,1600,.2,.08)}
  if(e.hp)drain(e,counter?68:heavy?12:7)
  fx.push({x:e.x,y:e.z-125,text:(counter?'COUNTER  ':'')+dmg,color:counter?'#70faff':'#fff',born:t})
 }
 // React only to completed swings. A committed bite keeps its original aim.
 let flank,miss,retreat,side
 function missed(){miss=t+.61}
 function plan(e,dt,dx,dz,r){
  const punish=t<miss||p.broken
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
 function bite(inside){
  const e=enemy
  if(origin&&t-p.rollAt<=.24){
   const x=origin.x-e.x,z=(origin.z-e.z)/.55,d=x*e.ax+z*e.az
   if(inside||(d>=-14&&d<=174&&Math.abs(x*e.az-z*e.ax)<72)){
    until=t+.87;slow=t+.155
    p.guard=Math.min(100,p.guard+origin.cost)
    origin=null;label(p,'JUST','#86faff');tone(440,1440,.21,.08);return
   }
  }
  if(!inside||p.inv||p.dodge)return
  const safe=!p.melee&&!p.broken
  if(ctrl.hurt(p.broken?42:safe?3:34,e.x,e.z)){
   drain(p,safe?34:48)
   if(safe){p.kx*=.18;p.kz*=.18;flash=0;shake=3;if(!p.broken)label(p,'GUARD','#a9ddff')}
  }
 }
 function tick(dt){
  // Settle the last points of a dodge after the perfect-dodge window.
  if(!p.guard&&!p.broken&&t-p.rollAt>.24)drain(p,0)
  if(p.melee||p.dodge)p.lastGuard=t
  if(!p.broken&&t>p.lastGuard+.5)p.guard=Math.min(100,p.guard+Math.min(dt,t-p.lastGuard-.5)*30)
  for(const a of [p,enemy]){
   if(a.broken&&t>=a.broken){a.guard=100;a.broken=0}
   if(a===enemy&&!a.broken&&t-a.lastGuard>2.5)a.guard=Math.min(100,a.guard+dt*20)
  }
 }
 function drawHud(){
  const visible=!trial&&scene==='walk'&&battleRoom()&&p.hp>0&&enemy.hp>0
  hud.hidden=!visible
  if(!visible)return false
  for(const [i,a] of [p,enemy].entries()){
   const el=hud.children[i]
   el.querySelector('span').textContent=a.broken?'BREAK':i?'':t<lowUntil?'残量不足':until>t?'反撃！':p.dodgeCd>0?'回避準備中':p.melee?'攻撃中':'自動ガード'
   const bars=el.querySelectorAll('b')
   bars[0].style.transform='scaleX('+a.hp/(i?200:p.maxHp)+')'
   bars[1].style.transform='scaleX('+a.guard/100+')'
  }
  return true
 }
 function warning(e){
  const left=e.pose===3?e.wind+Mushikui.biteTime:e.pose===4?Mushikui.biteTime-e.age:2
  return !e.hp||e.hit||left>.66||left<-.14?0:left<.13?.94:.2+.71*Math.sin(left*12)**2
 }
 function paint(){
  g.save()
  for(const [a,color] of [[p,until>t?'#69faff':p.dodge?'#d3ffff':null],[enemy,warning(enemy)?'#ff4339':null]]){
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
  s.counter=ready()
  if(!s.counter)return
  until=buffer=0
  p.tapQueue=0;p.comboQueued=false
  needsPress=true
 }
 return {ready,allow,commit,plan,missed,reset,hud:drawHud,hit,bite,tick,paint,warning,aim,rate:()=>t<slow?.32:1,roll,swing,queue(){buffer=t+.29},buffered:()=>t<buffer}
})()
