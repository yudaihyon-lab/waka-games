// 水門動力室。距離・攻撃範囲は床面上で計算し、描画時だけ奥行きを縮める。
const crocodile=(()=>{
 let sheet
 const asset=()=>sheet??=galleryImage('polakino/croc.webp')
 const feet=[226,226,226,485,486,485,708,694,694,989,986,990]
 function sprite(c,i){
  const row=Math.floor(i/3),top=[0,246,505,728][row],end=[245,501,727,1024][row]
  c.drawImage(sheet,(i%3)*512,top,512,end-top,-225,top-feet[i],512,end-top)
 }
 function spawn(e){
  Object.assign(e,{kind:'croc',hp:400,alerted:true,right:false,age:0,phase:'emerge',
   ax:-1,az:0,steps:0,opening:true,tailReady:0,rage:false,spark:-10,land:-10})
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function recoil(c,e){
  if(!e.hp||reduced.matches||shake<5)return
  const y=Math.sin((t-e.land)*69)*Math.min(4,shake*.58)
  c.translate(-6,-4+y);c.scale(1.008,1.011)
 }
 const sign=e=>e.right?1:-1
 function impact(e,power){
  e.land=t
  tone(111,32,.31,power)
  sample('hit',0,0,.26,.54,power*2)
  shake=Math.max(shake,power*80)
 }
 function guard(e,ally){
  const a=ally?companion.roji:p
  if(e.broken||e.phase==='rest'||(a.x-e.x)*sign(e)<0)return false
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
  if(!e.rage&&e.hp<=200){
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
     if(e.age<.44)return
     e.opening=false
     e.right=dx>0;e.ax=dx/d;e.az=dz/d
     prepare(e,d<198&&Math.abs(dz)<110?'bite':'rush');return
    }
    const behind=[p,companion.roji].some(a=>a.hp&&(a.x-e.x)*sign(e)<-40&&Math.hypot(a.x-e.x,(a.z-e.z)/.55)<281)
    if(behind&&t>=e.tailReady){e.tailReady=t+4;prepare(e,'tail');return}
    if(Math.abs(dx)>8)e.right=dx>0
    e.ax=dx/d;e.az=dz/d
    if(d<225&&Math.abs(dz)<112){prepare(e,'bite');return}
    if(e.age>.58&&(d>330||Math.abs(dz)>116)){prepare(e,'rush');return}
    const step=dt*(e.rage?154:103)*(.75+.53*Math.cos(e.steps*.09))
    const last=e.steps
    e.steps+=step
    if(Math.floor(last/61)!==Math.floor(e.steps/61))impact(e,.046)
    travel(e,step);return
   }
   case 'wind':
    e.wind=Math.max(0,e.wait-e.age)
    if(e.wind)return
    phase(e,e.move);e.touched=new Set()
    sample('swing',0,0,.28,e.move==='rush'?.66:.88,.49)
    if(e.move==='rush')impact(e,.085)
    return
   case 'bite':
    if(e.age<.105)travel(e,480*dt)
    if(e.age>=.105&&e.age-dt<.105){
     duel.bite(a=>inside(e,a,'bite'),e,26);impact(e,.105)
    }
    if(e.age>.31)phase(e,'rest')
    return
   case 'tail':
    if(e.age>=.12&&e.age-dt<.12){
     duel.bite(a=>inside(e,a,'tail'),e,21);impact(e,.094)
    }
    if(e.age>.4){e.right=!e.right;phase(e,'rest')}
    return
   case 'rush':{
    const span=e.rage?.32:.39
    const moving=travel(e,Math.min(dt,span-e.age+dt)*610/span)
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
  if(move==='tail')return !(a===p&&p.h>=50)&&x*sign(e)<=30&&Math.hypot(x,y)<=292
  if(move==='bite')return x*sign(e)>=-24&&x*sign(e)<229&&Math.abs(y)<124
  const along=x*e.ax+y*e.az
  return along>=-73&&along<166&&Math.abs(x*e.az-y*e.ax)<99
 }
 function frame(e){
  switch(e.phase){
   case 'emerge':return e.age<.4?7:6
   case 'walk':return [0,1,2,0][Math.floor(e.steps/31)%4]
   case 'wind':return e.move==='rush'?6:e.move==='tail'?9:e.wind>.45?3:4
   case 'rush':return [7,8,6][Math.floor(e.age*16)%3]
   case 'bite':return e.age<.09?4:5
   case 'tail':return e.age<.11?9:e.age<.23?10:11
   case 'roar':return 4
   default:return e.age<.52?6:0
  }
 }
 function ground(c,e){
  if(!e.hp||e.phase!=='wind'||e.broken)return
  c.save();c.clip(sceneLights[47].floor);c.translate(e.x,e.z);c.scale(1,.55)
  c.fillStyle='#ff451b42';c.strokeStyle=e.wind<.21?'#fff4bc':'#ff955d'
  c.lineWidth=5;c.beginPath()
  if(e.move==='rush'){
   c.rotate(Math.atan2(e.az,e.ax));c.rect(0,-99,776,198)
  }else{
   c.scale(sign(e),1)
   if(e.move==='tail')c.arc(0,0,292,Math.PI/2,1.5*Math.PI)
   else c.rect(-24,-124,301,248)
  }
  c.closePath();c.fill();c.stroke();c.restore()
 }
 function draw(c,e){
  const dead=e.hp?0:t-e.died
  if(dead>=.95)return
  c.save();c.translate(e.x,e.z)
  c.globalAlpha=1-dead/.95
  const leap=e.phase==='emerge'?Math.sin(Math.PI*Math.min(1,e.age/.4))*91:0
  c.fillStyle='#200e16a6';c.beginPath();c.ellipse(0,0,177,33,0,0,Math.PI*2);c.fill()
  const dust=t-e.land
  if(dust<.34){
   c.fillStyle='#fbd3948a'
   for(let i=0;i<14;i++)c.fillRect((i%2?1:-1)*(40+i*6+dust*155),-Math.sin(dust*9)*(12+i*2),6,4)
  }
  c.translate(0,-leap-crescent.lift())
  c.scale(-sign(e)*.89,.89)
  const i=dead||e.broken?6:frame(e)
  sprite(c,i)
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
    c.save();c.translate(-124,-80);c.rotate(j*2.4)
    c.fillRect(310*(t-e.spark),0,26,4);c.restore()
   }
  }
  c.restore()
 }
 return {recoil,asset,sprite,spawn,guard,update,ground,draw}
})()
