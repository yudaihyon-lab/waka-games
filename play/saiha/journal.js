// Keep the book in the current run. Only the player's bookmark writes to storage.
function journalMax(book){return Growth.max(book)}
function journalAttack(){return Growth.status(profile,'saiha').atk}
function syncGrowth(){
 for(const [hero,unit] of [['saiha',p],['roji',companion.roji]]){
  const max=Growth.max(profile,hero)
  if(unit.hp>0)unit.hp=Math.max(1,Math.min(max,unit.hp+max-unit.maxHp))
  unit.maxHp=max
 }
}
function restoreJournal(book){
 for(const k of Object.keys(profile))delete profile[k]
 Object.assign(profile,{xp:0,stars:{},stats:{agility:0,guard:0,power:0,spirit:0},otsuLearned:false},book,{growthVersion:1,economy:2})
 const saved=book?.combatSlots
 profile.combatSlots=saved&&typeof saved==='object'?{...saved}:{AA:'crescent'}
 if(!book?.souUnlocked&&!Object.values(profile.combatSlots).includes('sou')&&!profile.combatSlots.AB)profile.combatSlots.AB='sou'
 profile.souUnlocked=true
 if(!book?.senkaUnlocked&&!Object.values(profile.combatSlots).includes("senka")&&!profile.combatSlots.BA)profile.combatSlots.BA="senka"
 profile.senkaUnlocked=true
 if(!book?.groundUnlocked&&!profile.combatSlots.BB&&!Object.values(profile.combatSlots).includes('ground'))profile.combatSlots.BB='ground'
 profile.groundUnlocked=true
 TravelGear.prepare(profile)
 Sou.preload(profile.rank)
 MoonBoard.init(profile)
 syncGrowth()
 p.mp=book?.mp??Ink.capacity(Growth.progress(profile).level,profile)
}
function journalSnapshot(){
 return {...profile,mp:p.mp}
}
$('journal').onclick=()=>{
 if(trial||scene!=='walk'||paused||!companion.actor.hp)return
 paused=true;resetInput()
 const done=()=>{paused=false;resetInput();resetPacing()}
 try{
  if(oldWell.sealed)profile.wellStars=true
  TravelBook.open({combat:crescent,profile,actor:p,battle:battleRoom(),attack:atk,
   leader:companion.key,joined:commission.accepted,roji:companion.roji,
   wellNote:oldWell.sealed,sluiceNote:canals.note(),
   crystals:[bladeTaken?'刃':'',stopTaken?'止':'',westBridge.opened?'固':'',oldWell.sealed?'守':''].join('')||'―',
   preview:ctx=>actor(1,0,0,0,0,0,0,0,ctx,null),
   commit:()=>{Sou.preload(profile.rank);syncGrowth()},
   bookmark:()=>saveGame(true),done,
   use:key=>{
    if(key==='ration'){
     if(!canHeal())return false
     p.heal--;recoverParty(20);return true
    }
    const item=TravelGear.remedies[key]
    if(!item||!profile[key]||!companion.actor.hp)return false
    if(item.mp){
     if(!Ink.recover(p,Growth.progress(profile).level,profile))return false
    }else if(companion.actor.hp>0&&companion.actor.hp<companion.actor.maxHp)recoverParty(item.hp)
    else return false
    profile[key]--;return true
   }
  })
 }catch(error){done();throw error}
}

// Port of arena02's bead burst, bounce, rolling friction and homing delay.
const experience=(()=>{
 const beads=[]
 function burst(e){
  sample('pop',0,0,.6,1,.32)
  for(let i=0;i<4;i++){
   const a=(i+Math.random()*.6)*pi/2,v=rand(140,320)
   beads.push({x:e.x,z:e.z,h:48,vx:C(a)*v,vz:S(a)*v*.55,vy:rand(160,290),
    roll:a,bounces:0,delay:.26+i*.075})
  }
 }
 function gain(n){
  const prev=Growth.progress(profile).level
  profile.xp+=n
  const level=Growth.progress(profile).level
  if(level===prev)return
  syncGrowth()
  tone(580,1160,.34,.055)
  hint('Lv. '+level+'　育成盤 ＋'+(level-prev)*Growth.pointsPerLevel+' Pt')
 }
 function collectAll(){if(beads.length){gain(beads.length);beads.length=0}}
 function update(dt){
  const lead=companion.point
  for(let i=beads.length-1;i>=0;i--){
   const b=beads[i]
   if(b.landed&&(b.delay-=dt)<=0){
    const u=Math.min(1,-b.delay/.39),q=ease(u)
    b.origin??={x:b.x,z:b.z}
    b.x=mix(b.origin.x,lead.x,q);b.z=mix(b.origin.z,lead.z,q)
    b.h=(75+(lead.h||0))*q+55*S(pi*u);b.roll+=dt*17
    if(u===1){gain(1);beads.splice(i,1);sample('poko',0,0,.35,1,.18)}
    continue
   }
   interior.vault.move(b,b.vx*dt,b.vz*dt/.55)
   b.roll+=Math.hypot(b.vx,b.vz)*dt/10
   if(b.landed){const drag=.12**dt;b.vx*=drag;b.vz*=drag;continue}
   b.h+=b.vy*dt;b.vy-=1270*dt
   if(b.h<=0){
    b.h=0;b.vx*=.86;b.vz*=.86
    if(Math.abs(b.vy)>75&&++b.bounces<3)b.vy=Math.abs(b.vy)*.41
    else b.landed=true
   }
  }
 }
 function draw(ctx){
  if(!beads.length)return
  ctx.save()
  for(const enemy of monsters){
   const age=t-enemy.died
   if(!(age<.26))continue
   ctx.strokeStyle='rgba(211,253,255,'+(1-age/.26)+')';ctx.lineWidth=5
   ctx.beginPath();ctx.arc(enemy.x,enemy.z-48,12+age*355,0,2*pi);ctx.stroke()
  }
  for(const b of beads){
   ctx.save()
   ctx.fillStyle='#15123165';ctx.beginPath();ctx.ellipse(b.x,b.z,11,4,0,0,2*pi);ctx.fill()
   ctx.translate(b.x,b.z-b.h-10);ctx.rotate(b.roll)
   ctx.fillStyle='#42d7fc';ctx.strokeStyle='#e4ffff';ctx.lineWidth=2
   ctx.beginPath();ctx.arc(0,0,10,0,2*pi);ctx.fill();ctx.stroke()
   ctx.fillStyle='#fff';ctx.fillRect(-5,-6,6,6);ctx.restore()
  }
  ctx.restore()
 }
 return {burst,update,draw,collectAll}
})()
