// SCENE 13 • 水源の草原. Coordinates follow the 2172 × 724 painting.
const meadow=(()=>{
 const {scale,width}=sceneLights[32]
 const road='M0 549L218 549L567 554L926 557L1290 552L1534 554L1886 552L2172 550V616L1956 623L1740 617L1390 626L1020 632L640 629L313 623L0 614Z'
 caveRooms[32]={...caveSection(32,scale,road),spawn:[width-315,879]}
 // Road edges measured in art pixels. Follow changes in elevation while
 // retaining free movement across the width of the path.
 const banks=[[0,299,344],[55,308,415],[105,333,472],[175,394,534],[265,451,579],
  [364,491,598],[524,519,622],[745,544,636],[1070,566,658],[1420,576,663],
  [1680,577,650],[1980,576,634],[2172,571,620]]
 function slope(id,edges,start){
  const upper=edges.map(([x,y])=>[x*scale,y*scale])
  const lower=edges.map(([x,,y])=>[x*scale,y*scale])
  const level=x=>(border(upper,x)+border(lower,x))/2
  const outline='M'+edges.map(([x,y])=>x+' '+y).concat(edges.slice().reverse().map(([x,,y])=>x+' '+y)).join('L')+'Z'
  const room=caveRooms[id]={...caveSection(id,scale,outline),spawn:[width-315,start],level,lower}
  const sweep=room.field.move
  room.field.move=(actor,dx,dz)=>{
   const end=clamp(actor.x+dx,125,width)
   sweep(actor,end-actor.x,dz+(target?0:level(end)-level(actor.x)))
  }
 }
 slope(33,banks,912)
 slope(34,[[0,608,662],[260,581,655],[520,551,639],[800,522,605],
  [1100,485,582],[1390,450,548],[1670,414,508],[1920,379,475],[2172,347,433]],631)
 function ground(x){return area===32?855:caveRooms[area].level(clamp(x,0,width))-8}
 const man={phase:0,time:0,distance:0,speed:0,dir:2}
 // Walk ahead at the rig's own pace. Backtracking never calls him back.
 const startX=width-545,exitX=134
 let section=0
 function restore(saved){
  const mark=saved?.pienoMan
  section=saved?.portSeen||saved?.area===35||canals.has(saved?.area)?35:0
  if(!section&&[32,33,34].includes(mark?.area)&&Number.isFinite(mark.x)){
   section=mark.area
   Object.assign(man,{x:clamp(mark.x,exitX,startX),speed:0,phase:0,distance:0})
  }
 }
 function save(){return section>=32&&section<=34?{area:section,x:man.x}:undefined}
 function enter(){
  if(area>section){
   section=area
   Object.assign(man,{x:startX,speed:0,phase:0,distance:0,dir:2})
  }
  if(area===section)man.z=ground(man.x)
 }
 function walk(dt){
  if(area===32&&companion.point.x<90){fadeTo(33);return}
  if(area===33&&companion.point.x<160){fadeTo(34,'hillView');return}
  if(companion.point.x>width-92){
   if(area===34){fadeTo(33,'fromHill');return}
   if(area===33)fadeTo(32,'fromCanal')
   else fadeTo(25,'returnMist')
   return
  }
  if(section!==area)return
  const before=man.distance
  Zufuru.advance(man,dt,man.x>exitX)
  man.x=Math.max(exitX,man.x-(man.distance-before))
  man.z=ground(man.x)
 }
 function people(list,profile){
  if(section!==area)return
  list.push({z:man.z,paint:()=>absence.paintTraveler(man,profile)})
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 // Two rim planes and paddle boards, projected along the mill axle.
 const tau=Math.PI*2,blades=12
 function wheel(c,t){
  if(scrollX+1672<1630*scale||scrollX>1870*scale)return
  if(reduce.matches)t=0
  const angle=t*.38
  c.save();c.scale(scale,scale)
  c.beginPath();c.rect(1620,286,260,227);c.clip()
  c.translate(1722,409)
  function rim(front){
   c.save()
   if(front)c.translate(48,7)
   c.scale(.69,1)
   c.rotate(angle)
   for(let i=0;i<blades;i++){
    c.rotate(tau/blades)
    c.fillStyle='#32150f';c.fillRect(0,-7,102,16)
    c.fillStyle=front?'#9d5128':'#65321c';c.fillRect(0,-6,102,12)
    c.fillStyle=front?'#efaf62':'#99582c';c.fillRect(0,-6,102,2)
    c.fillStyle='#472111';c.fillRect(22,2,72,1)
   }
   for(const [r,w,col] of [[102,19,'#361710'],[102,15,front?'#af5e31':'#74401e'],[109,2,'#ffca78'],[97,2,'#643017'],[100,1,'#da8440']]){
    c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
   for(let i=0;i<blades;i++){
    c.rotate(tau/blades)
    c.fillStyle='#451d11';c.fillRect(94,-9,17,2)
    c.beginPath();c.arc(102,0,3.7,0,tau);c.fill()
    c.fillStyle='#ffd087';c.fillRect(100,-2,4,3)
   }
   for(const [r,col] of [[24,'#391b10'],[21,'#cf7934'],[18,'#744021'],[12,'#39180e'],[9,'#e9a659'],[6,'#673722']]){
    c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=col;c.fill()
   }
   c.restore()
  }
  rim(false)
  // Sunlit planks on the exposed side. The return run is in shadow.
  for(const near of [false,true]){
   for(let i=0;i<blades;i++){
    const a=angle+i*tau/blades,x=.69*Math.cos(a),y=Math.sin(a)
    if((x*48+y*7<0)!==near)continue
    c.beginPath();c.moveTo(x*94,y*94);c.lineTo(x*115,y*115)
    c.lineTo(x*115+48,y*115+7);c.lineTo(x*94+48,y*94+7);c.closePath()
    c.fillStyle=near?'#a55927':'#582814';c.fill()
    c.lineWidth=2;c.strokeStyle='#33150d';c.stroke()
    c.beginPath();c.moveTo(x*113,y*113);c.lineTo(x*113+48,y*113+7)
    c.strokeStyle=near?'#ffce7f':'#ba763a';c.stroke()
   }
  }
  rim(true)
  c.restore()
  if(reduce.matches)return
  c.save();c.scale(scale,scale)
  for(let i=0;i<48;i++){
   const u=(t*1.55+i*.618)%1
   const release=angle-.38*u/1.55
   const a=release+tau/blades*Math.ceil((2.12-release)*blades/tau)
   const x=1723+76*Math.cos(a)+i%43-9*u
   const y=411+107*Math.sin(a)+u*u*74
   if(y>517)continue
   c.fillStyle=i%3?'#ffffffdc':'#83ebff'
   c.fillRect(x,y,1.7,2+u*6)
  }
  // The current takes the foam downstream from the submerged paddles.
  c.lineCap='round'
  for(let i=0;i<84;i++){
   const u=(t*(.85+.08*(i%4))+i*.618)%1
   const x=1680+i*47%122-28*u
   const y=511+7*u+Math.sin(i*39)*3
   c.globalAlpha=1-u
   c.fillStyle=i%3?'#fff':'#71e2e8'
   c.beginPath();c.ellipse(x,y,3+6*u,2.3,0,0,tau);c.fill()
   if(i%3===0){
    c.strokeStyle='#e3ffff';c.lineWidth=1.6
    c.beginPath();c.ellipse(x,y+2,6+u*23,2+3*u,0,.2,2.97);c.stroke()
   }
  }
  c.restore()
 }
 // Root positions stay fixed while gusts travel along the verge.
 const stems=Array.from({length:1100},(_,i)=>({
  x:i*2,y:662+61*((i*.618)%1),h:25+32*((i*.38271)%1),phase:i*17
 }))
 function foreground(){
  const t=reduce.matches?0:time
  g.save();g.scale(scale,scale)
  const start=Math.max(0,Math.floor((scrollX/scale-60)/2))
  const end=Math.min(stems.length,Math.ceil((scrollX+1672)/scale/2)+20)
  for(let i=start;i<end;i++){
   const {x,y:base,h,phase}=stems[i]
   const y=base+(area===32?0:border(caveRooms[area].lower,Math.min(width,x*scale))/scale-610)
   const gust=Math.sin(2.2*t+x*.018)+.46*Math.sin(t*4+x*.043)
   const bend=h*(.32+.19*gust+.26*Math.sin(phase))
   const tip=y-h+Math.abs(bend)*.24
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y-h*.62,x+bend,tip)
   g.quadraticCurveTo(x+8,y-h*.64,x+2,y)
   g.fillStyle=['#985123bd','#e8a938df','#ffdc78e0','#ba6e25cd'][i%4];g.fill()
   if(i%5===0){
    g.beginPath();g.ellipse(x+bend,tip,2.4,10,Math.atan2(bend*2,h),0,tau)
    g.fillStyle=i%10?'#ffe29acc':'#e9993ecc';g.fill()
   }
  }
  g.restore()
 }
 caveRooms[32].foreground=caveRooms[33].foreground=caveRooms[34].foreground=foreground
 return {walk,enter,people,wheel,save,restore,arrive(){section=35}}
})()
