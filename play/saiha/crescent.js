// 三日月: a matching pair of sword swings unlocks a separate rising cut.
// Simulation uses game seconds. The arc and the blade sample the same flight.
const crescent=(()=>{
 const launch=.16, flight=.56, land=launch+flight, duration=land+.15
 const impact=.295, retreat=68
 let move=null, liftAt=-Infinity
 const phase=a=>sat((a-launch)/flight)
 const required=9,feverSeconds=8
 const names={crescent:'三日月',sou:'居合：爽',senka:'旋華',ground:'地走り',en:'縁結'}
 const cooldown=Object.fromEntries(Object.keys(names).map(id=>[id,0]))
 function recharge(){for(const id of Object.keys(names))cooldown[id]=0}
 let hits=0,feverEnd=0,readyEnd=0
 const fever=()=>t<feverEnd
 function charge(amount=1){
  if(fever())return
  hits+=amount
  if(hits<required)return
  hits=0;feverEnd=t+feverSeconds;recharge()
 }
 function begin(){readyEnd=0}
 function matches(pair){
  const id=profile.combatSlots?.[pair]
  return !fan.cooldown&&Object.hasOwn(names,id)&&t>=cooldown[id]
 }
 function cancel(){
  readyEnd=0
  if(currentSwing){currentSwing.requested=false;currentSwing.queuedSkill=0;currentSwing.direct=null}
 }
 function reset(){
  if(move)p.slashPose=0
  move=null;liftAt=-Infinity
  hits=feverEnd=0;recharge()
  cancel()
 }
 function available(){
  if(companion.active)return !trial&&scene==='walk'&&!paused&&battleRoom()&&!move&&!special&&companion.canBind&&monsters.some(e=>e.hp)
  return !trial&&scene==='walk'&&!paused&&battleRoom()&&enemy.hp>0&&p.hp>0&&
   !move&&!special&&!p.h&&!p.dodge
 }
 function request(){
  if(!available()||fan.active)return
  if(companion.active){
   if(fan.cooldown||cooldown.en>t)return
   const plan=En.plan(companion.roji)
   if(!plan)return hint('光鎖の届くところまで近づこう')
   companion.bind(plan.dir)
   startMove('en',plan)
   return
  }
  // Preserve a fast A/B + skill tap until the queued blade has landed.
  if(p.melee){
   const queue=p.tapQueue||''
   if(currentSwing.counter||!matches((currentSwing.pair+queue).slice(-2)))return
   if(queue)currentSwing.queuedSkill=queue.length
   else currentSwing.requested=true
  }else if(t<readyEnd&&matches(currentSwing?.pair))fire()
 }
 function finish(s){
  if(companion.active)return false
  if(s.direct&&available()&&matches(s.direct.pair))return fire(s.direct.pair,s.direct.dir)
  if(s.counter||!matches(s.pair)||!available())return false
  readyEnd=t+1.5
  return s.requested?fire():false
 }
 function hud(){
  const btn=$('jump'),hot=fever()
  const pair=p.melee?(currentSwing.pair+(p.tapQueue||'')).slice(-2):currentSwing?.pair
  const ready=companion.active?available()&&!fan.cooldown&&cooldown.en<=t:available()&&!currentSwing?.counter&&matches(pair)&&(p.melee||t<readyEnd)
  btn.classList.toggle('primed',!!ready)
  const label=btn.querySelector('small')
  const slots=profile.combatSlots||{}
  const id=companion.active?'en':slots[pair],left=cooldown[id]-t
  const text=fan.cooldown?Math.ceil(fan.cooldown)+'秒':ready?names[id]:left>0?Math.ceil(left)+'秒':companion.active?names.en:Object.keys(slots).filter(matches).join(' ')||'－'
  if(label.textContent!==text)label.textContent=text
  const bar=$('fever')
  const owner=$(companion.active?'rojiBar':'saihaBar')
  if(bar.parentNode!==owner)owner.append(bar)
  bar.classList.toggle('hot',hot)
  bar.firstChild.style.transform='scaleX('+(hot?(feverEnd-t)/feverSeconds:hits/required)+')'
  bar.lastChild.textContent=hot?'FEVER '+Math.ceil(feverEnd-t):'FEVER'
 }
 function aura(){
  if(!fever())return
  g.save();g.globalCompositeOperation='lighter'
  g.globalAlpha=.52+.12*S(t*12)
  const actor=companion.actor
  Sen.flare(g,actor.x,actor.z-80,90,152,'#087fff')
  for(let i=0;i<12;i++){
   const u=(t*1.35+i/12)%1
   Sen.flare(g,actor.x+S(i*15+t*3)*65,actor.z-u*188,3,21*S(u*pi),'#54edff')
  }
  g.restore()
 }
 function choices(){
  if(companion.active)return [{skill:'en',id:'結',cost:cooldown.en>t?Math.ceil(cooldown.en-t)+'秒':names.en}]
  const glyph={crescent:'月',sou:'爽',senka:'華',ground:'地'}
  return ['AA','AB','BA','BB'].flatMap(pair=>{
   const skill=profile.combatSlots[pair]
   if(!Object.hasOwn(names,skill))return []
   const left=Math.ceil(cooldown[skill]-t)
   return [{pair,skill,id:glyph[skill],cost:left>0?left+'秒':names[skill]}]
  })
 }
 function aim(){
  const {x,z}=ctrl.movement(),n=Math.hypot(x,z)
  return n>.08?{x:x/n,z:z/n}:{x:-S(faceDir*pi/4),z:C(faceDir*pi/4)}
 }
 function release({pair,skill}){
  if(companion.active)return skill==='en'&&request()
  if(!available()||profile.combatSlots[pair]!==skill)return
  if(!matches(pair))return hint(names[skill]+'　再使用まで'+Math.ceil(cooldown[skill]-t)+'秒')
  const dir=aim()
  if(p.melee){
   currentSwing.direct={pair,dir}
   currentSwing.requested=false;currentSwing.queuedSkill=0
   p.tapQueue='';p.comboQueued=false
  }else fire(pair,dir)
 }
 function fire(pair=currentSwing.pair,dir=null){
  const id=profile.combatSlots[pair]
  const route=id==='sou'?Sou.route(dir):null
  if(id==='sou'&&!route){if(dir)hint('敵を射程に入れて狙おう');return false}
  const {x:dx,z:dz}=dir||{x:p.cutX,z:p.cutZ}
  const range=id==='ground'?GroundCut.range(p.x,p.z,dx,dz):0
  if(id==='ground'&&range<24)return false

  if(dir){
   faceDir=(8+Math.round(Math.atan2(-dx,dz)*4/pi))%8
   if(Math.abs(dx)>.1)p.dir=Math.sign(dx)
   p.cutX=dx;p.cutZ=dz
  }
  // Only combo requests omit the explicit aim supplied by the fan.
  const power=Growth.skillPower(profile,'saiha')*(dir===null?1.2:1)
  startMove(id,{power,route,range,x:p.x,z:p.z,dx,dz,sign:Math.abs(dx)>.1?Math.sign(dx):p.dir,hit:false,path:[]})
  if(route)move.sign=route.sign
  p.slashPose=duration;p.chain=p.combo=p.tapQueue=0
  p.comboQueued=false;target=null
  p.kx=p.kz=0
  return true
 }
 function startMove(id,data){
  if(!fever())cooldown[id]=t+10
  readyEnd=0
  move={...data,id,at:t,start:t-launch,wait:fever()?.075:hold,fast:fever()}
  if(!fever())sample('glint',0,.078,1.5,1,.88)
 }
 function strike(m){
  const x=enemy.x-m.x,z=(enemy.z-m.z)/.55
  const along=x*m.dx+z*m.dz,across=Math.abs(x*m.dz-z*m.dx)
  if(!enemy.hp||along< -24||along>248||across>114)return
  damage(enemy,Math.round(m.power*1.45),true,true)
  if(enemy.hp){
   liftAt=t
   enemy.wind=0
   if(!enemy.broken){
    enemy.hit=enemy.hitDuration=.59
    enemy.cd=.4;enemy.vx=enemy.vz=0
   }
  }
  m.impact={x:enemy.x,z:enemy.z,time:t}
  ctrl.contact(enemy)
  Object.assign(contacts.at(-1),{moon:true,dir:m.sign,combo:3,h:58})
  play('hit');tone(205,47,.15,.095)
  hitstop=.061;shake=7;flash=.11
 }
 function update(dt){
  const a=t-move.start
  p.inv=Math.max(0,p.inv-dt);p.dodgeCd=Math.max(0,(p.dodgeCd||0)-dt)
  p.slashCd=Math.max(0,p.slashCd-dt)
  p.slashPose=Math.max(0,duration-a)
  input.dodge=input.jump=false
  if(move.id==='ground'){
   if(GroundCut.update(move,a-launch))move=null
   return
  }
  if(move.id==='senka'){
   if(Senka.update(move,a-launch))move=null
   return
  }
  if(move.id==='sou'){
   if(Sou.update(move,a-launch))move=null
   return
  }
  const step=retreat*(ease(phase(a))-ease(phase(a-dt)))
  if(step)interior.vault.move(p,-step*move.dx,-step*move.dz)
  if(a>=launch&&a<=launch+.36)move.path.push({age:a,x:p.x,z:p.z})
  if(!move.swung){move.swung=true;sample('swing',0,0,.36,.79,.62)}
  if(!move.hit&&a>=impact){move.hit=true;strike(move)}
  if(a>=land&&a-dt<land)play('landing')
  if(a>=duration)move=null
 }
 function lift(){
  const u=sat((t-liftAt)/.55)
  return 112*4*u*(1-u)
 }
 function motion(a){
  const q=phase(a),wind=ease(a/launch),recover=ease((a-land)/.15)
  const tuck=Math.sin(pi*q)
  const drop=52*wind*(1-ease(q/.18))+48*Math.sin(pi*recover)
  const angle=-2*pi*ease(q)
  const blade=[168,0,-39,-.02,-.61].map((x,i)=>mix(middleGuard[i],x,wind*(1-recover)))
  blade[4]+=.60*ease(q/.38)*(1-ease((q-.48)/.45))
  return {q,angle,blade,height:4*q*(1-q)*146,drop,air:q,bend:.28*wind-.5*tuck-.28*recover}
 }
 function drawActor(g){
  if(move.id==='ground')return GroundCut.draw(g,move,t-move.start-launch)
  if(move.id==='senka')return Senka.draw(g,move,t-move.start-launch)
  if(move.id==='sou')return Sou.draw(g,move,t-move.start-launch)
  const a=t-move.start,f=motion(a)
  g.save()
  g.translate(0,-314-f.height/k);g.rotate(move.sign*f.angle);g.translate(0,314)
  actor(move.sign>0?6:2,0,16,0,0,0,0,0,g,null,0,0,null,null,f)
  g.restore()
 }
 // Side-profile sword endpoint relative to takeoff in a right-facing frame.
 function edge(a,length=392){
  const f=motion(a),[reach,,y,bearing,elev]=f.blade
  const dx=reach+length*C(elev)*C(bearing)
  const dy=y+f.drop-length*S(elev)
  // Reconstruct the actual root path, including a retreat cut short by a wall.
  const j=move.path.findIndex(p=>p.age>=a)
  const next=j<0?{age:a,x:p.x,z:p.z}:move.path[j]
  const prev=j>0?move.path[j-1]:j===0?{age:launch,x:move.x,z:move.z}:next
  const u=sat((a-prev.age)/Math.max(.0001,next.age-prev.age))
  return {x:(mix(prev.x,next.x,u)-move.x)*move.sign+k*(dx*C(f.angle)-dy*S(f.angle)),
   y:mix(prev.z,next.z,u)-move.z-314*k-f.height+k*(dx*S(f.angle)+dy*C(f.angle))}
 }
  // Only the flare clock advances during the held pose.
 const hold=.40
 function freeze(dt){
  if(!move||!move.wait)return false
  move.wait=Math.max(0,move.wait-dt)
  return true
 }
 function dim(){
  const age=t-move.start-launch
  g.save()
  g.resetTransform()
  g.globalAlpha=(move.fast?.30:.77)*ease((hold-move.wait+.035)/.09)*(1-ease((age-.18)/.54))
  g.fillStyle='#02051c'
  g.fillRect(0,0,g.canvas.width,g.canvas.height)
  g.restore()
 }
 function title(){
  const age=t-move.start-launch
  const u=ease((hold-move.wait+.03)/.13)
  g.save()
  // The canvas extends outside the viewport on wide phones.
  const {w,h,scale}=view
  g.translate((panX+w/2)/scale-scrollX,(panY+h*.16)/scale-scrollZ)
  const fit=Math.min(1,w/(590*scale),h/(500*scale))
  g.scale(fit,fit)
  g.globalAlpha=u*(1-ease((age-.13)/.25))
  const line=g.createLinearGradient(-285,0,285,0)
  for(const [at,color] of [[0,'#4dbaff00'],[.3,'#9beaff'],[.5,'#fff'],[.7,'#9beaff'],[1,'#4dbaff00']])line.addColorStop(at,color)
  g.fillStyle=line;g.shadowColor='#259fff';g.shadowBlur=14
  g.fillRect(-285*u,46,570*u,2)
  g.font='bold 64px "Yu Mincho","Noto Serif CJK JP",serif'
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle='#fff'
  const name=names[move.id]
  for(let i=0;i<name.length;i++)g.fillText(name[i],(i-(name.length-1)/2)*(83+24*(1-u)),0)
  g.restore()
 }
 // Fixed world-space contact point, including the frame the target dies.
 function burst(mark){
  const u=sat((t-mark.time)/.24),moon=mark.moon||mark.sou
  if(u===1)return
  const fade=1-u,r=1-fade**3
  g.save()
  g.translate(mark.x,mark.z-58)
  g.scale(mark.dir||1,1)
  if(moon)g.scale(1.55,1.55)
  g.globalCompositeOperation='lighter'
  g.globalAlpha=fade
  g.strokeStyle=mark.senka?'#ff9aca':moon?'#67edff':'#ffc562'
  g.lineWidth=5*fade
  g.beginPath();g.ellipse(0,0,16+114*r,13+71*r,-.25,0,2*pi);g.stroke()
  g.rotate(mark.sou?.46:moon?-1.05:mark.combo===2?-.54:.46)
  Sen.flare(g,0,0,87*fade,68*fade,mark.senka?'#ff3799':moon?'#428aff':'#ff6931')
  for(let i=0;i<13;i++){
   g.save();g.rotate(i*2.4+mark.combo)
   const d=(30+i%5*14)*r
   g.fillStyle=i%3?(mark.senka?'#ff90c6':moon?'#64eeff':'#ffae3b'):'#fff'
   g.beginPath();g.moveTo(d,-3*fade);g.lineTo(d+fade*(35+i%4*17),0);g.lineTo(d,3*fade);g.fill()
   g.restore()
  }
  const span=127+85*r
  Sen.flare(g,0,0,span,17*fade,moon?'#56ccff':'#ffc33b')
  Sen.flare(g,0,0,span,4*fade,'#ffffff')
  Sen.flare(g,0,0,24*fade,37*fade,'#ffffff')
  g.restore()
 }
 // Let the impact outlive the hit flash without extending hitstop or hitboxes.
 function shock(m){
  const f=m.impact
  if(!f)return
  const moon=m.id==='crescent',u=sat((t-f.time)/(moon?.49:f.last?.31:.23))
  if(u===1)return
  const fade=1-u,r=1-fade**3
  g.save();g.translate(f.x,f.z);g.globalCompositeOperation='lighter'
  g.globalAlpha=.85*fade
  const radius=(moon?295:220)*r+25
  Sen.flare(g,0,0,radius,47,moon?'#346cff':'#087dff')
  for(let i=0;i<2;i++){
   g.strokeStyle=i?'#a7f8ff':'#356cff';g.lineWidth=(i?3:10)*fade
   g.beginPath();g.ellipse(0,0,radius*(1-i*.18),radius*.22,0,0,2*pi);g.stroke()
  }
  if(moon){
   // Stagger the rising shards so the light follows the target into the air.
   for(let i=-5;i<=5;i++){
    const q=sat((u-Math.abs(i)*.048)*1.45)
    if(!q||q===1)continue
    const x=i*31,h=(1-(1-q)**3)*(405-41*Math.abs(i)+38*C(17*i))
    g.globalAlpha=.68*(1-q)
    g.fillStyle=i%2?'#247eff':'#55deff'
    g.beginPath();g.moveTo(x-13,0);g.lineTo(x*1.45,-h);g.lineTo(x+13,0);g.fill()
    Sen.flare(g,x,-h*.35,26,h*.72,'#163fff')
   }
  }else{
   g.translate(0,-60)
   // The return stroke crosses the fading cut from the first pass.
   for(let i=0;i<(f.last?2:1);i++){
    g.save();g.rotate(f.dir*(i?-.44:.44))
    const span=(f.last?445:320)*(.48+.52*r)
    g.globalAlpha=fade*(i?.74:1)
    Sen.flare(g,0,0,span*1.17,29*fade,'#286aff')
    for(const [w,color] of [[11,'#008bff'],[4,'#edffff']]){
     g.fillStyle=color;g.beginPath();g.moveTo(-span,0)
     g.lineTo(0,-w*fade);g.lineTo(span,0);g.lineTo(0,w*fade);g.fill()
    }
    g.restore()
   }
  }
  const count=moon||f.last?54:24
  for(let i=0;i<count;i++){
   const angle=i*2.4,depth=.38+(i*31%47)/47
   const x=C(angle)*depth*r*235,y=moon?-depth*(r*355-u*u*125):S(angle)*depth*r*167
   g.globalAlpha=fade*depth
   g.fillStyle=i%4?'#86eaff':'#ffdb85'
   g.beginPath();g.moveTo(x,y);g.lineTo(x*(1-.14*fade)-3,y*(1-.14*fade))
   g.lineTo(x*(1-.25*fade)+2,y*(1-.25*fade));g.fill()
  }
  g.restore()
 }
 function paint(){
  if(!move)return
  const a=t-move.start
  if(move.id==='senka')return Senka.paint(move,a-launch,true)
  shock(move)
  if(move.id==='ground')return GroundCut.paint(move,a-launch)
  if(move.id==='sou')return Sou.paint(move,a-launch)
  g.save();g.translate(move.x,move.z);g.scale(move.sign,1)
  g.globalCompositeOperation='lighter'
  if(a<launch+.07){
   const {x,y}=edge(a,40),b=(1-ease((a-launch)/.07))*(1+1.1*S(pi*move.wait/hold))
   Sen.flare(g,x,y,141*b,9*b,'#74eeff')
   Sen.flare(g,x,y,6*b,82*b,'#8bdaff')
   Sen.flare(g,x,y,37*b,37*b,'#427eff')
  }
  if(a>launch){
   const fade=1-ease((a-.47)/.36),end=sat((a-launch)/.31)
   const arc=[]
   for(let j=0;j<=40;j++){
    const u=j*end/40,age=launch+u*.31
    arc.push(edge(age))
   }
   function ribbon(width,color,alpha){
    g.globalAlpha=fade*alpha;g.fillStyle=color;g.beginPath()
    for(const v of arc)g.lineTo(v.x,v.y)
    for(let j=40;j>=0;j--){
     const v=arc[j],w=width*S(pi*j/40)
     g.lineTo(v.x*(1-w),mix(v.y,-190,w))
    }
    g.closePath();g.fill()
   }
   g.beginPath()
   for(const v of arc)g.lineTo(v.x,v.y)
   g.strokeStyle='#269cff';g.lineWidth=9;g.shadowColor='#008fff'
   g.shadowBlur=23;g.globalAlpha=fade*.68;g.stroke();g.shadowBlur=0
   // Outer shock front separates from the blade as the cut rises.
   g.save()
   g.translate(0,-190)
   const spread=1+ease((a-launch)/.43)*.46
   g.scale(spread,spread);g.translate(0,190)
   ribbon(.28,'#212fff',.47);ribbon(.12,'#208cff',.56);ribbon(.025,'#befaff',.94)
   g.restore()
   ribbon(.70,'#153aff',.42);ribbon(.31,'#006dff',.7)
   ribbon(.17,'#29dbff',.85);ribbon(.087,'#f4ffff',1)
   g.save();g.translate(0,-190);g.scale(.82,.82);g.translate(0,190)
   ribbon(.024,'#ffdb86',.96);g.restore()
   const tip=arc[40]
   g.globalAlpha=fade*(1-ease((a-.42)/.12))
   Sen.flare(g,tip.x,tip.y,46,46,'#6adfff')
   Sen.flare(g,tip.x,tip.y,99,4,'#b4faff')
   Sen.flare(g,tip.x,tip.y,4,72,'#acfbff')
   for(let j=0;j<48;j++){
    const u=(j*17%48)/48,d=a-launch-u*.31
    if(d<=0||d>.37)continue
    const v=arc[Math.round(u/end*40)]
    g.globalAlpha=(1-d/.37)*.9
    g.fillStyle=j%2?'#b8faff':'#4baaff'
    g.beginPath();g.arc(v.x+S(j*27)*d*410,v.y-d*(65+j%5*35),1+j%4,0,2*pi);g.fill()
   }
  }
  g.restore()
 }
 function trail(){if(move?.id==='senka')Senka.paint(move,t-move.start-launch,false);if(move?.id==='sou')Sou.trail(move)}
 return {names,available,choices,release,aim,trail,begin,request,hud,charge,fever,cancel,aura,freeze,dim,title,burst,get frozen(){return !!move?.wait},finish,update,paint,drawActor,lift,reset,get binding(){return move?.id==='en'?move:null},updateBinding(){if(move?.id==='en'&&En.update(move))move=null},get active(){return !!move&&move.id!=='en'}}
})()
