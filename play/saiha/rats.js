// Slot zero stays the Mushikui. Each pack has its own defeat mask in the bookmark.
const rats=(()=>{
 // World coordinates. Keep the order stable for previously cleared enemies.
 const packs={
  19:[[906,604],[454,654]],
  22:[[1440,770],[1310,946],[1190,420],[713,492],[566,769]],
  23:[[1830,1040],[1610,821],[2060,743],[1800,682],
      [1470,974],[1960,1130],[1500,675],[1730,1140]],
  24:[[1040,958],[838,795],[443,617],[751,323]],
  45:[[728,470],[914,483],[589,376],[1005,353],[390,410],[774,295],[1198,453],[1336,326]]
   .map(([x,z])=>[x*bendScale,z*bendScale])
 }
 const cleared={}
 let nextAttack=0,nextRush=0
 function restore(saved){
  for(const [id,nests] of Object.entries(packs)){
   const all=(1<<nests.length)-1
   const mask=saved?.ratPacks?.[id]
   // Earlier saves only tracked the sluice. Keep completed rooms clear.
   if(Number.isInteger(mask))cleared[id]=mask&all
   else if(id==='23'&&Number.isInteger(saved?.rats)&&
     (saved.ratCount||saved.rats!==3||!clearedBugs.has(23)))cleared[id]=saved.rats&all
   else cleared[id]=clearedBugs.has(Number(id))?all:0
  }
 }
 function create(id,x,z,bit,i){
  return {kind:'rat',room:id,bit,x,z,r:24,hp:48,guard:100,lastGuard:-10,broken:0,
    hit:0,wind:0,leap:0,rush:0,cd:.12+i*.055,side:i%2?-1:1,
    vx:0,vz:0,right:true,phase:0,alerted:false}
 }
 function place(id){
  const nests=packs[id]
  if(!nests)return
  nextAttack=nextRush=0
  for(const [i,[x,z]] of nests.entries()){
   const bit=1<<i
   if(cleared[id]&bit)continue
   monsters.push(create(id,x,z,bit,i))
  }
 }
 function focus(){
  let closest=Infinity
  for(const e of monsters){
   if(!e.hp)continue
   const ref=companion.actor
   const d=Math.hypot(e.x-ref.x,(e.z-ref.z)/.55)
   if(d<closest){closest=d;enemy=e}
  }
 }
 function advance(e,x,z){
  const ox=e.x,oz=e.z
  interior.vault.move(e,x,z)
  e.phase+=Math.hypot(e.x-ox,(e.z-oz)/.55)*.095
 }
 // Trace the lane once at windup. Never slide along a wall or turn mid-charge.
 function lane(e,x,z,d){
  let length=0
  while(length<d+165&&valid(e.x+x*(length+6),e.z+.55*z*(length+6)))length+=6
  return length
 }
 function rushStep(e,dt){
  const step=Math.min(e.rush,dt*1330)
  if(!e.struck){
   e.struck=duel.bite(point=>{
    if(point===p&&p.h>=42)return false
    const dx=point.x-e.x,dz=(point.z-e.z)/.55
    const near=Math.max(0,Math.min(step,dx*e.ax+dz*e.az))
    return Math.hypot(dx-e.ax*near,dz-e.az*near)<58
   },e,14)
  }
  e.x+=e.ax*step;e.z+=e.az*step*.55;e.phase+=step*.095
  e.rush-=step
  if(!e.rush){e.cd=1.34;e.lane=0}
 }
 function spread(e,dt,x,z){
  for(const other of monsters){
   if(other===e||!other.hp||other.kind!=='rat')continue
   const dx=e.x-other.x,dz=(e.z-other.z)/.55
   const d=Math.hypot(dx,dz)
   if(d>=112)continue
   const push=(112-d)*3.2
   x+=push*(d?dx/d:e.side);z+=push*(d?dz/d:0)
  }
  const step=dt*Math.min(1,390/(Math.hypot(x,z)||1))
  advance(e,x*step,z*step)
 }
 function update(e,dt){
  if(!companion.actor.hp||!e.hp||rustle.entering(e))return
  if(e.hit>0){
   e.hit=Math.max(0,e.hit-dt);e.wind=e.leap=e.rush=e.lane=0
   advance(e,e.vx*dt,e.vz*dt/.55)
   e.vx*=Math.exp(-12*dt);e.vz*=Math.exp(-12*dt)
   return
  }
  const prey=companion.focus(e)
  const dx=prey.x-e.x,dz=(prey.z-e.z)/.55,d=Math.hypot(dx,dz)||1
  const acrossBridge=e.room===23&&prey.x<1300
  if(!e.alerted){
   if(d>535||acrossBridge||e.room===45&&prey.z>565*bendScale)return
   e.alerted=true
  }
  if(e.wind>0){
   e.wind=Math.max(0,e.wind-dt)
   if(!e.wind){
    if(e.lane){e.rush=e.lane;e.struck=false}
    else e.leap=.14
   }
   return
  }
  if(e.rush)return rushStep(e,dt)
  if(e.leap>0){
   const step=Math.min(dt,e.leap)*e.speed
   advance(e,e.ax*step,e.az*step)
   e.leap=Math.max(0,e.leap-dt)
   if(!e.leap){
    duel.bite(point=>(point!==p||p.h<42)&&Math.hypot(point.x-e.x,(point.z-e.z)/.55)<89,e,10)
    e.cd=1.1
   }
   return
  }
  // Stay on the first landing. Do not chase through water across the diagonal bridge.
  if(acrossBridge||d>800){e.alerted=false;return}
  e.cd=Math.max(0,e.cd-dt)
  if(Math.abs(dx)>5)e.right=dx>0
  const x=dx/d,z=dz/d
  if(!e.cd&&t>=nextAttack&&t>=nextRush&&d>=200&&d<435){
   const length=lane(e,x,z,d)
   if(length>=d+48){
    e.ax=x;e.az=z;e.wind=.62;e.lane=length
    nextAttack=t+1.06;nextRush=t+3.2
    return
   }
  }
  if(d<186&&!e.cd&&t>=nextAttack){
   e.ax=x;e.az=z;e.wind=.36;e.speed=Math.max(0,d-38)/.14
   nextAttack=t+.72
   return
  }
  const retreat=e.cd>.75,side=e.side
  const speed=retreat?-325:d>150?365:d<96?-165:0
  const circle=d<245?side*129:0
  spread(e,dt,x*speed-z*circle,z*speed+x*circle)
 }

 // Pixel clusters at native size. Legs, ears, spine and tail move independently.
 const palette={o:'#171525',s:'#30273e',d:'#493950',m:'#726078',l:'#a3929c',h:'#ded1bb',
  a:'#914b5b',p:'#ed937e',r:'#ff3528',y:'#ffe589',v:'#9863cf',b:'#d2a1ff'}
 const fur=[
 '.............oo.......o.....',
 '........ooooo..o.....obo....',
 '.......olllmoapo..ooovvooo..',
 '......olmmdopppooollmvmllmo.',
 '.....olmmddoaaolmmlmmmmmmmo.',
 '....ollddddsodmmmmmdddmmddo.',
 '...omooroddmmmdmmddssdddmdmo',
 '..omdyrrosddmdddddssdmmdddmo',
 '.ohmmmddssdddddssssdmmdddddo',
 'ophlhlddsssddssssssdmddssdso',
 '.oooohhhllmmmddssssddsssssso',
 '....ohoohhlllmmmddsssssssoo.',
 '........ooossooooooosssso...',
 '...........oo.......oooo....']
 const body=document.createElement('canvas')
 body.width=29;body.height=14
 const c=body.getContext('2d')
 fur.forEach((row,y)=>[...row].forEach((k,x)=>{
  if(palette[k]){c.fillStyle=palette[k];c.fillRect(x,y,1,1)}
 }))
 function draw(e){
  const age=e.hp?0:t-e.died
  if(age>.36)return
  const run=Math.sin(e.phase),jump=Math.sin(e.leap/.14*Math.PI)
  g.save();g.translate(e.x,e.z)
  g.globalAlpha=1-age/.36
  g.fillStyle='#05010aaa';g.beginPath();g.ellipse(0,0,47,12,0,0,2*pi);g.fill()
  if(e.hp&&e.lane&&(e.rush||e.wind)){
   g.save();g.scale(1,.55);g.rotate(Math.atan2(e.az,e.ax))
   if(e.wind){
    const u=1-e.wind/.62
    g.fillStyle="rgba(255,135,32,.18)";g.fillRect(0,-58,e.lane,116)
    g.fillStyle="#ff9b32";g.fillRect(0,-3,e.lane,6)
    g.strokeStyle="#fff4ad";g.lineWidth=5
    for(let x=35+u*70;x<e.lane-15;x+=85){
     g.beginPath();g.moveTo(x,-20);g.lineTo(x+14,0);g.lineTo(x,20);g.stroke()
    }
   }else{
    g.fillStyle="#ffdb8799"
    for(let i=-1;i<=1;i++)g.fillRect(-Math.min(e.lane-e.rush,105-i*24),i*21-3,Math.min(e.lane-e.rush,105-i*24),5)
   }
   g.restore()
  }
  if(e.wind&&e.hp){
   g.strokeStyle='#ff563b';g.lineWidth=3;g.shadowBlur=11;g.shadowColor='#ff2100'
   g.beginPath();g.ellipse(0,0,52,18,0,0,2*pi);g.stroke()
  }
  rustle.leap(e)
  g.translate(0,-jump*28-(enemy===e?crescent.lift():0))
  g.scale(e.right?-3:3,3*(1-age*2)*(e.lane&&e.wind?.66:1))
  g.imageSmoothingEnabled=false
  const lift=e.wind?2:Math.round(Math.abs(run)*-1.4+Math.sin(t*5)*.45)
  for(let i=0;i<18;i++){
   const y=Math.round(-7+lift+Math.sin(i*.28+t*5)*i*.23+i*.21)
   g.fillStyle=palette.o;g.fillRect(10+i,y,2,3)
   g.fillStyle=i%3?palette.a:palette.p;g.fillRect(10+i,y,2,1)
  }
  for(const x of [-7,6])for(const side of [-1,1]){
   const stride=Math.round(run*side*Math.sign(x)*3)
   g.fillStyle=side<0?palette.s:palette.d;g.fillRect(x+stride,-6+lift,3,6)
   g.fillStyle=side<0?palette.a:palette.p;g.fillRect(x+stride-2,-1,4,1)
  }
  if(e.hit>.06||e.wind)g.filter=e.wind?'brightness(1.65) sepia(1) saturate(6) hue-rotate(-40deg)':'brightness(2.2)'
  g.drawImage(body,-14,-16+lift)
  g.restore()
 }
 return {create,has:id=>!!packs[id],restore,place,focus,draw,update,save:()=>({...cleared}),defeat(e){cleared[e.room]|=e.bit}}
})()
