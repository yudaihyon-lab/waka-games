// Each distant plate and each transparent stage is complete artwork.
// Only independent layers move. All anchors use the local coordinates of their plate.
const landscape=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const views={
  30:['industry-valley',1.2,-65,-54],
  28:['industry-distance',1.08,-88,0],
  10:['fields',1.09,-80,-20],11:['fields',1.08,-66,-20],
  12:['city',1.08,-66,-22],13:['city',1.68,-54,-75],
  14:['city',1.09,-80,-23],15:['city',1.64,-54,-67],
  16:['valley',1.07,-58,-20],17:['fields',1.13,-112,-55],
  25:['heights',1.14,-110,-42]
 }
 const chimneys={
  'industry-valley':[[1223,175,85,-145,26],[1310,205,92,-159,26]],
  "industry-distance":[[1223,175,118,-163,32,1.22],[1310,205,140,-177,31,1.2]],
  28:[[93,190,83,-135,23],[1575,174,64,-146,22],[1623,149,69,-153,24]],
  city:[[938,308],[997,329],[216,385],[267,404],[99,462],[1067,425],[1306,542],[1545,477]]
   .map(([x,y])=>[x,y,100,-166,24,1.22]),
  fields:[[1444,271,65,-88,12,.7]],
  mete:[[916,426,52,-65,11],[955,433,58,-68,10]],
  26:[[1570,370,46,-52,9],[1595,381,53,-54,8]],
  12:[[1192,286,85,-129,21]],
  13:[[1617,36,26,-69,17]],
  14:[[270,86,54,-105,17]],
  15:[[231,65,43,-83,14],[1559,762,86,-182,33]]
 }
 const art=new Map()
 function load(name){
  if(!art.has(name)){
   const image=new Image()
   image.src=name==='valley'?'west-valley.png':'layers/'+name+'.webp'
   art.set(name,image)
  }
  return art.get(name)
 }
 // Decorative objects are anchored to the edges of the world, away from the path.
 const near={
  30:['industry-rail',[1475,953,825,309]],
  28:['industry-pipes',[1180,782,560,315]],
  29:['industry-roof',[0,88,2926,1646.75]],
  5:['druse',[-126,2850,652,326],[2200,2912,-520,260]],
  6:['druse',[-170,2270,698,349],[2620,2320,-594,297]],
  8:['druse',[-120,834,468,234],[1780,799,-494,247]],
  9:['bush',[-184,851,679,373],[967,959,507,269],[3050,852,567,300]],
  18:['chain',[-24,-50,242,363]],
  19:['chain',[1438,-71,253,380]],
  20:['chain',[-55,-92,302,453]],
  21:['chain',[1360,-48,206,309]],
  22:['chain',[21,-126,270,405]],
  23:['chain',[2287,-75,265,398]],
  24:['chain',[114,-81,248,372]]
 }
 function foreground(c,id){
  if(id>=36&&id<=40)return canals.foreground(c,id,reduce.matches?0:h)
  const layer=near[id]
  if(!layer)return
  const image=art.get(layer[0])
  c.save()
  if(id===28)c.scale(sceneLights[id].scale,sceneLights[id].scale)
  if(id===28||id===30)c.filter='blur(3px)'
  if(id!==29&&!reduce.matches)c.translate(-41*h,-15*v)
  for(let i=1;i<layer.length;i++){
   const [x,y,w,height]=layer[i]
   c.save();c.translate(x,y)
   if(w<0)c.scale(-1,1)
   c.drawImage(image,0,0,Math.abs(w),height)
   c.restore()
  }
  c.restore()
 }
 function assets(id){
  const result=views[id]?[load(views[id][0])]:[]
  if(near[id])result.push(load(near[id][0]))
  if(id===30)result.push(load('clock-stairs'))
  if(id===16)result.push(load('bridge-forest'))
  if(id===10)result.push(load('bush'))
  return result
 }
 function bush(c){c.drawImage(art.get('bush'),185,345,416,221)}
 // One soft, irregular sprite shared by smoke, spray and vapour.
 let cloud
 function puff(){
  if(cloud)return cloud
  cloud=document.createElement('canvas');cloud.width=cloud.height=72
  const c=cloud.getContext('2d')
  for(let i=0;i<21;i++){
   const radius=10+6*Math.sin(13*i)**2
   const x=36+Math.sin(i*4.8)*(i%6)*3.7,y=36+Math.cos(i*3.7)*(i%7)*3
   const a=c.createRadialGradient(x,y,0,x,y,radius)
   a.addColorStop(0,'rgba(238,242,255,.55)');a.addColorStop(1,'rgba(205,220,245,0)')
   c.fillStyle=a;c.fillRect(x-radius,y-radius,radius*2,radius*2)
  }
  return cloud
 }
 function plume(c,t,[x,y,dx,dy,r,power=1],lite){
  const n=lite?7:14
  c.save()
  for(let i=0;i<n;i++){
   const u=(i/n+t/(2.4+r*.15)+x*.123)%1
   const size=r*(1.25+u*4.8)
   const drift=Math.sin(10*u-t*1.6+x)*u*r*.57
   c.globalAlpha=power*(lite?.61:.34)*Math.sin(Math.PI*Math.pow(u,.72))**1.2
   c.drawImage(puff(),x+dx*u**1.42+drift-size*.5,y+dy*u-size*.52,size,size)
  }
  c.restore()
 }
 let last=-1,h=0,v=0
 function update(id,w,height,dt){
  const x=Math.max(-1,Math.min(1,2*companion.point.x/w-1)),y=Math.max(-1,Math.min(1,2*companion.point.z/height-1))
  const k=last===id?1-Math.exp(-6*dt):1
  last=id;h+=k*(x-h);v+=k*(y-v)
 }
 function smoke(c,key,t,waterEvery){
  if(!reduce.matches)for(const stack of chimneys[key]||[])plume(c,t,stack,waterEvery>1)
 }
 function draw(c,stage,id,{width,height},t,{waterEvery}){
  if(id===47)return engineRoom.draw(c,stage,t,waterEvery)
  if(id===44)return cistern.draw(c,stage,t,waterEvery)
  if(id>=36&&id<=40)return canalArt.draw(c,stage,id,reduce.matches?0:h,t,waterEvery)
  const view=views[id]
  if(!view){
   c.drawImage(stage,0,0,width,height)
   if(id===32)meadow.wheel(c,t)
   waterways.draw(c,id,width,height,t,waterEvery)
   smoke(c,id,t,waterEvery)
   return
  }
  const [name,scale,x,y]=view
  c.save()
  c.scale(width/1672,height/941)
  c.save()
  c.translate(x+(reduce.matches?0:44*h),id===28?scrollZ*941/height*.42:y+(reduce.matches?0:10*v))
  c.scale(scale,scale)
  c.drawImage(art.get(name),0,0,1672,941)
  smoke(c,name,t,waterEvery)
  if(id===16)waterways.draw(c,id,1672,941,t,waterEvery)
  c.restore()
  if(id===16){
   // The trees below each approach sit on the near bank. The stonework
   // covers the inner edges, leaving the moving river visible through the arch.
   const forest=art.get('bridge-forest')
   c.drawImage(forest,-40,681,260,260)
   c.drawImage(forest,1464,651,290,290)
  }
  if(id===25){
   c.save();c.scale(1672/width,941/height);crossingMist.background(c);c.restore()
   boundary.ground(c)
  }
  c.drawImage(stage,0,0,1672,941)
  if(id===25)boundary.light(c)
  if(id===30){
   // Keep the low rails and treads, omitting both posts above the landing.
   c.save()
   c.translate(-48,720)
   c.scale(.75,.75)
   c.clip(new Path2D('M60 189L160 125H181V133H457V125H480L580 189V290H60Z'))
   c.drawImage(art.get('clock-stairs'),0,0,640,320)
   c.restore()
  }
  if(id===10&&!tumble.inBush)bush(c)
  smoke(c,id,t,waterEvery)
  c.restore()
 }
 return {draw,smoke,foreground,assets,bush,update,puff,get x(){return reduce.matches?0:h}}
})()
