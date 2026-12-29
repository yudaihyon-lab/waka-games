// Keep the book in the current run. Only the player's bookmark writes to storage.
function journalMax(book){
 return 100+Math.min(60,Math.floor((book?.xp||0)/150)*4)+(book?.moonBoard?.bonus?.hp||0)
}
function journalAttack(){
 return TravelGear.weapons[profile.rank].atk+8+profile.stats.power+TravelGear.charm(profile).atk+gemAttack(profile)+(profile.moonBoard.bonus.atk||0)
}
function journalDefense(){
 return TravelGear.armors[profile.armor].def+Math.floor(profile.stats.guard/3)+TravelGear.charm(profile).def+(profile.moonBoard.bonus.def||0)
}
function restoreJournal(book){
 Object.assign(profile,{xp:0,stats:{agility:0,guard:0,power:0,spirit:0},otsuLearned:false},book,{growthVersion:1,economy:2})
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
 p.maxHp=journalMax(profile)
 p.mp=book?.mp??Ink.capacity(1+Math.floor(profile.xp/150),profile)
}
function journalSnapshot(){
 return {...profile,xp:profile.xp+experience.pending,mp:p.mp}
}
// The shared board redraws its original hero label on return from each branch.
let boardObserver
function journalBoardTitle(open){
 boardObserver?.disconnect()
 if(!open)return
 const title=document.querySelector('.moonBoard header strong')
 if(!title)return
 const label=()=>{if(title.textContent.startsWith('アッシュ'))title.textContent='サイハ　月の基本盤'}
 label()
 boardObserver=new MutationObserver(label)
 boardObserver.observe(title,{childList:true})
}
let portraitURL
function journalPortrait(){
 if(!portraitURL){
  const tile=document.createElement('canvas')
  tile.width=230;tile.height=220
  const ctx=tile.getContext('2d')
  ctx.translate(119,323);ctx.scale(.44,.44)
  actor(1,0,0,0,0,0,0,0,ctx,null)
  portraitURL=tile.toDataURL()
 }
 return portraitURL
}
$('journal').onclick=()=>{
 if(trial||scene!=='walk'||paused||!p.hp)return
 paused=true;resetInput()
 const done=()=>{paused=false;resetInput();resetPacing()}
 try{
  TravelBook.open({combat:crescent,profile,actor:p,battle:battleRoom(),attack:atk,
   boardMusic:journalBoardTitle,
   wellNote:oldWell.sealed,sluiceNote:canals.note(),
   crystals:[bladeTaken?'刃':'',stopTaken?'止':'',westBridge.opened?'固':'',oldWell.sealed?'守':''].join('')||'―',
   preview:ctx=>actor(1,0,0,0,0,0,0,0,ctx,null),
   commit:()=>{Sou.preload(profile.rank);p.maxHp=journalMax(profile)},
   bookmark:()=>saveGame(true),done,
   use:key=>{
    if(key==='ration'){
     if(!canHeal())return false
     p.heal--;recoverParty(20);return true
    }
    const item=TravelGear.remedies[key]
    if(!item||!profile[key]||!p.hp)return false
    if(item.mp){
     if(!Ink.recover(p,1+Math.floor(profile.xp/150),profile))return false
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
  const max=p.maxHp
  profile.xp+=n
  p.maxHp=journalMax(profile)
  if(p.hp>0)p.hp+=p.maxHp-max
 }
 function collectAll(){if(beads.length){gain(beads.length);beads.length=0}}
 function update(dt){
  for(let i=beads.length-1;i>=0;i--){
   const b=beads[i]
   if(b.landed&&(b.delay-=dt)<=0){
    const u=Math.min(1,-b.delay/.39),q=ease(u)
    b.origin??={x:b.x,z:b.z}
    b.x=mix(b.origin.x,p.x,q);b.z=mix(b.origin.z,p.z,q)
    b.h=(75+p.h)*q+55*S(pi*u);b.roll+=dt*17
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
 return {burst,update,draw,collectAll,get pending(){return beads.length}}
})()
