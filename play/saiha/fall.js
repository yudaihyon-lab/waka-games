// SCENE 06 coda. The actor moves within a fixed frame, even during free fall.
const tumble=(()=>{
 const faces=galleryImage('fall-faces.webp')
 function portrait(name,line){
  if(name==='stumble'&&line==='えっ')return dialoguePortrait('fall-faces.webp',1774,544,282,8)
  if(name==='bush')return dialoguePortrait('fall-faces.webp',1774,1405,289,15)
  return unknownGirl
 }
 // Side head, in the same local coordinates as the kit sprite.
 function expression(ctx){
  if(shot==='stumble'&&age<2.23)return
  const leaf=shot==='bush'
  ctx.fillStyle='#ffe0c1';ctx.fillRect(-69,-49,36,34)
  ctx.fillStyle='#301d29';ctx.fillRect(-67,-51,31,24);ctx.fillRect(-63,-55,22,4)
  ctx.fillStyle='#fff9e7';ctx.fillRect(-64,-46,24,21)
  ctx.fillStyle='#416745';ctx.fillRect(-61,-46,13,19)
  ctx.fillStyle='#162632';ctx.fillRect(-59,-46,8,12)
  ctx.fillStyle='#fff';ctx.fillRect(-59,-44,4,4)
  ctx.fillStyle='#642f36';ctx.fillRect(-71,-6,14,leaf?4:13)
  if(!leaf){ctx.fillStyle='#e38d7c';ctx.fillRect(-69,1,10,5);return}
  ctx.save();ctx.translate(-35,-117);ctx.rotate(-.55)
  ctx.fillStyle='#314728';ctx.fillRect(-33,-10,66,20);ctx.fillRect(-22,-17,44,34)
  ctx.fillStyle='#85b535';ctx.fillRect(-29,-7,58,14);ctx.fillRect(-18,-13,36,26)
  ctx.fillStyle='#d3e879';ctx.fillRect(-32,-2,57,4);ctx.restore()
 }
 const brush=new Path2D('M211 550L247 457L301 414L326 420L353 396L376 411L400 397L422 414L453 405L495 433L541 460L590 550Z')
 const grass=new Path2D('M0 708L144 784L401 763L708 774L958 751L1210 780L1530 748L1672 688V941H0Z')
 const room=caveSection(10,1,'M76 591L604 578L1150 570L1600 580V725L990 726L436 733H76Z')
 caveRooms[10]={...room,spawn:[530,624],foreground(){
  g.save();g.clip(grass);g.drawImage(bakedMaps[10],0,0,1672,941)
  if(crescent.active)crescent.dim()
  g.restore()
 }}
 let shot='',age=0
 function prepare(name){
  shot=name;age=0
  if(!shot)return
  carrySword.reset();armed=false;target=null;poseId=0;faceDir=6
  Object.assign(p,{speed:0,h:0,dodge:0,dir:1,aimX:1,aimZ:0})
  if(name==='stumble')Object.assign(p,{x:2940,z:622})
 }
 function update(a){
  if(shot==='stumble'){
   if(age<1.05&&a>=1.05)tone(510,150,.085,.05)
   if(age<2.25&&a>=2.25)sample('pop',0,0,.42,.75,.28)
   if(a>=3.42)fadeTo(9,'chain')
  }else{
   if(age<.36&&a>=.36)cloth()
   if(a>=3.8){shot='';beginWalk()}
  }
  age=a
 }
 function pose(x,y,angle,kick,phase,step=0){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(.32,.32);g.translate(0,310)
  actor(6,phase,step?1:0,0,step,0,0,0,g,null,0,kick,expression)
  g.restore()
 }
 function pieces(x,y,a,leaves){
  for(let i=0;i<16;i++){
   const d=a-i*.012
   if(d<0||d>1.15)continue
   g.save()
   g.translate(x+(i%2?1:-1)*(28+i*12)*d,y-(65+i%5*42)*d+(leaves?330:710)*d*d)
   g.rotate(d*(5+i));g.globalAlpha=ease((1.15-d)/.38)
   g.fillStyle=(leaves?['#557819','#a2bf28','#e1e753']:['#674637','#a57749','#d7b076'])[i%3]
   const w=leaves?8:4+i%5*2
   g.beginPath();g.moveTo(-w,0);g.lineTo(-1,-w*.54);g.lineTo(w,0);g.lineTo(2,w*.75);g.fill()
   g.restore()
  }
 }
 function draw(){
  const a=age
  if(shot==='stumble'){
   const step=ease((a-.54)/.57),slip=ease((a-2.24)/.24),d=Math.max(0,a-2.78)
   const x=2940+106*step,y=622+33*step
   g.save();g.globalAlpha=.35*(1-slip);g.fillStyle='#251823'
   g.beginPath();g.ellipse(x,y,55,10,0,0,2*pi);g.fill();g.restore()
   if(a>1.05)pieces(3060,654,a-1.05,false)
   if(a>2.24){
    g.save();g.globalAlpha=slip;g.fillStyle='#473a30'
    g.beginPath();g.moveTo(2988,669);g.lineTo(3023,646);g.lineTo(3046,656);g.lineTo(3077,640);g.lineTo(3112,646);g.lineTo(3028,680);g.fill();g.restore()
    pieces(3052,654,a-2.24,false)
   }
   pose(x+30*slip+95*d,y-99+18*slip+1720*d*d,.13*step+.42*slip+2.9*d,slip,step*.53+Math.max(0,a-2.24)*2.6,Math.sin(pi*step))
  }else{
   const roll=ease((a-1.34)/.88),stand=ease((a-2.36)/.75)
   const y=391-398*(1-ease(a/.4))+202*roll-68*stand
   pose(398+132*roll,y,Math.PI+.12*Math.sin(a*12)*(1-roll)-1.65*roll-1.49*stand,1-stand,a*2.2)
   if(roll<1){
    g.save();g.clip(brush);g.drawImage(bakedMaps[10],0,0,1672,941)
  if(crescent.active)crescent.dim()
  g.restore()
   }
   pieces(400,406,a-.35,true)
   pieces(462,459,a-1.52,true)
  }
 }
 return {prepare,update,draw,portrait,faces,get active(){return !!shot}}
})()
