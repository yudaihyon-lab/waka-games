// SCENE 13 · 水門動力室。出口は日輪広場への橋だけ。
const engineRoom=(()=>{
 const floor='M0 849L296 720Q-16 639 132 516Q176 410 686 426H1040Q1450 424 1520 504Q1660 657 1390 719Q1090 824 431 755L95 941H0Z'
 const room=caveRooms[47]={...caveSection(47,1,floor),spawn:[230,817],bug:[1130,456]}
 room.field.scale=.27
 let sheet,age=0,release=0,fixed=false,angle=0,slip=0,burst=0,shadow=0
 const assets=()=>[sheet??=galleryImage('polakino/cogs.webp'),crocodile.asset(),...crocodile.angleAssets()]
 const seal={key:'release',x:1170,z:440,height:96}
 function restore(open){
  fixed=!!open;release=fixed?5:0;angle=slip=age=burst=shadow=0
 }
 function grind(){
  // Short uneven teeth scrape followed by the ringing of the iron axle.
  for(const f of [177,391,805])tone(f,f*.72,.18,.021)
  sample('hit',0,0,.22,.67,.19)
 }
 function warning(){
  grind();shadow=.001
 }
 function awaken(){
  shadow=0
  placeBug(47)
  crocodile.spawn(enemy)
  burst=.55;sample('pop',0,0,.55,.85,.42)
 }
 function update(dt,kind,index){
  const before=age
  age+=dt
  if(shadow)shadow+=dt
  burst=Math.max(0,burst-dt)
  if(kind==='restart'&&!fixed){
   const last=release
   release+=dt
   if(last<1.4&&release>=1.4){tone(128,44,.64,.1);grind()}
   if(last<2.2&&release>=2.2)cistern.rush()
   if(release>=3.8&&last<3.8){
    for(const f of [523,1046,1420])tone(f,f*.997,1.5,.032)
   }
   if(release>=4.3)fixed=true
  }
  if(release>1.4)angle+=dt*.46*ease(clamp((release-1.4)/1.4,0,1))
  else if(!release&&!clearedBugs.has(47)&&!enemy.hp&&!(kind==='grind'&&index===2)){
   for(const at of [.28,.8]){
    if(before%2.65<at&&age%2.65>=at)grind()
    const a=age%2.65-at
    if(a>=0)slip=a<.23?.23*Math.sin(a/.23*Math.PI):0
   }
  }
 }
 function action(){
  if(!fixed&&clearedBugs.has(47)&&t-enemy.died>1&&Math.hypot(companion.point.x-seal.x,companion.point.z-seal.z)<176)return seal
 }
 let silhouette
 function crocShadow(){
  if(!silhouette){
   silhouette=document.createElement('canvas')
   silhouette.width=360;silhouette.height=190
   const ctx=silhouette.getContext('2d')
   ctx.save();ctx.translate(160,175);ctx.scale(.7,.7)
   crocodile.sprite(ctx,3)
   ctx.restore()
   ctx.globalCompositeOperation='source-in'
   ctx.fillStyle='#1f072b';ctx.fillRect(0,0,360,190)
  }
  return silhouette
 }
 function draw(c,stage,time,every){
  c.drawImage(stage,0,0,1672,941)
  waterways.draw(c,47,1672,941,time,every)
  const open=ease(clamp((release-2)/1.8,0,1))
  const fade=ease(clamp((release-.38)/1.65,0,1))
  if(open>.7)waterways.draw(c,'engineFall',1672,941,time,every)
  c.drawImage(sheet,961,365,400,620,1326,-42-211*open,250,462)
  function gear(x,y,r,a){
   c.save();c.translate(x,y);c.rotate(a)
   c.drawImage(sheet,46,101,765,765,-r,-r,r*2,r*2)
   c.restore()
  }
  function crystal(x,y,w,h){
   c.save();c.globalAlpha=1-fade
   c.drawImage(sheet,849,12,637,339,x,y-h,w,h)
   c.restore()
  }
  if(!fixed)crystal(834,405,523,378)
  gear(1048,165,250,-angle+.12)
  gear(716,289,117,angle*2.14+slip)
  if(!fixed){
   crystal(924,423,480,221)
   crystal(1282,426,295,147)
   if(shadow){
    c.save()
    c.translate(1230-105*ease(Math.min(1,shadow)),372+12*Math.sin(shadow*10))
    c.globalAlpha=.69
    c.drawImage(crocShadow(),-90,-50,180,95)
    c.restore()
   }
   if(release){
    c.save();c.translate(848,72)
    unravel.threads(c,release-.38,725,365)
    c.restore()
   }else if(burst){
    c.save();c.fillStyle='#edfaff'
    for(let i=0;i<110;i++){
     const a=(1-burst/.55)-i%9*.03
     if(a<=0||a>=1)continue
     c.globalAlpha=Math.sin(a*Math.PI)
     c.fillRect(951+i*119%550+Math.sin(i+a*6)*60*a,406-i*71%96-a*(115+i%7*26),4,5)
    }
    c.restore()
   }
  }
 }
 return {assets,draw,restore,action,update,warning,awaken,get fixed(){return fixed}}
})()
