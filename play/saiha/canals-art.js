// Polakino — independently generated sheets. Coordinates refer to entire sprites.
// Cache only the current bank. Lake, water glints, machinery and people stay live.
const canalArt=(()=>{
 const sheets={}
 function assets(){
  return ['floors','buildings','decor','parts'].map(name=>sheets[name]??=galleryImage('polakino/'+name+'.webp'))
 }
 const cells={
  stone:['floors',0,66,1672,273],pier:['floors',0,438,1672,222],tile:['floors',0,742,1672,199],
  parapet:['floors',162,69,328,112],footing:['floors',141,266,432,70],
  towers:['buildings',12,8,777,451],mill:['buildings',800,38,730,423],
  office:['buildings',39,524,797,442],hut:['buildings',920,511,560,454],
  fish:['decor',72,5,633,395],fruit:['decor',799,3,664,397],tree:['decor',60,412,614,363],
  desk:['decor',717,472,399,278],gauge:['decor',1231,415,120,347],
  rope:['decor',41,850,545,131],rail:['decor',641,818,605,157],post:['decor',1364,776,72,227],
  ship:['parts',65,4,755,355],door:['parts',940,73,425,274],wheel:['parts',257,378,326,320],
  bell:['parts',845,391,168,274],ramp:['parts',1082,427,348,248],steps:['parts',68,722,677,262],
  axle:['parts',820,721,226,269],drum:['parts',1085,772,247,130],chain:['parts',1350,737,67,238]
 }
 function put(c,key,x,y,w,h){
  const [sheet,u,v,a,b]=cells[key]
  c.drawImage(sheets[sheet],u,v,a,b,x,y,w,h)
 }
 // The same closed lock is seen across the lake and through the office arch.
 function lock(c,x,y,w,h,opening=engineRoom.fixed?1:0){
  c.save();c.translate(x,y);c.scale(w/777,h/451)
  // Seat both wings behind the towers, leaving the moving gate clear.
  for(const side of [-1,1]){
   c.save();c.translate(side<0?125:652,0);c.scale(side,1)
   const span=(side<0?x:1672-x-w)*777/w+125
   for(let u=0;u<span;u+=327){
    put(c,'footing',u,365,328,76)
    put(c,'parapet',u,243,328,125)
   }
   c.restore()
  }
  put(c,'door',253,135-opening*308,275,318)
  put(c,'towers',0,0,777,451)
  for(const u of [277,484])put(c,'chain',u,135,22,151)
  c.restore()
 }
 function wheel(c,angle){
  c.save();c.translate(409,423);c.rotate(angle)
  put(c,'wheel',-226,-226,452,452);c.restore()
  put(c,'axle',331,388,156,265)
 }
 function bank(c,id){
  switch(id){
   case 36:
    put(c,'tree',-114,-105,870,650)
    put(c,'stone',0,360,1672,455)
    put(c,'fish',-190,72,719,528)
    put(c,'fruit',961,43,851,560)
    put(c,'steps',248,655,310,146)
    break
   case 37:
    put(c,'pier',0,606,1672,272)
    for(const x of [-32,479,1228])put(c,'rope',x,531,568,109)
    put(c,'ramp',1021,482,231,168)
    put(c,'post',1551,271,65,370)
    c.save();c.translate(1585,296);c.scale(-1,1);put(c,'bell',0,0,166,254);c.restore()
    break
   case 38:
    put(c,'tree',1041,-98,868,632)
    lock(c,152,1,1120,420)
    put(c,'stone',0,468,1672,403)
    put(c,'hut',1233,212,554,465)
    break
   case 39:
    put(c,'office',-89,-42,1805,691)
    put(c,'tile',0,588,1672,452)
    put(c,'rail',61,505,464,117)
    put(c,'rail',875,505,281,117)
    put(c,'gauge',1043,351,87,263)
    put(c,'drum',1233,480,203,105)
    break
   case 40:
    put(c,'tree',610,-277,1314,872)
    put(c,'mill',477,13,1152,573)
    put(c,'hut',-348,102,599,539)

    put(c,'pier',849,467,226,304)
    put(c,'pier',1280,514,364,329)
    put(c,'pier',849,573,226,224)
    put(c,'pier',0,672,1672,229)
    break
  }
 }
 let cached,layer
 function draw(c,lake,id,offset,t,every){
  c.drawImage(lake,-40+offset*24,-16,1752,957)
  waterways.draw(c,id,1672,941,t,every)
  if(id===37){
   lock(c,-8+offset*13,201,382,192)
   put(c,'ship',157,13+Math.sin(t*1.4)*3,1353,604)
  }
  if(id===39){
   lock(c,120+offset*15,184,427,215)
   put(c,'steps',465,487,474,126)
   const level=574+Math.sin(t*2.6)*2
   c.drawImage(lake,0,455,452,41,479,level,452,41)
   waterways.draw(c,'gaugeWater',1672,941,t,every)
  }
  if(cached!==id||layer.repaired!==engineRoom.fixed){
   layer??=document.createElement('canvas')
   layer.width=1672;layer.height=941
   bank(layer.getContext('2d'),id);cached=id;layer.repaired=engineRoom.fixed
  }
  c.drawImage(layer,0,0)
  if(id===40)wheel(c,engineRoom.fixed?t*.6:0)
  // High water hides the lower treads until the lock is repaired.
  if(id===36){
   const y=(engineRoom.fixed?821:763)+Math.sin(t*2.6)*2
   const end=941
   c.drawImage(lake,0,y,1672,end-y,0,y,1672,end-y)
   waterways.draw(c,'marketWater',1672,941,t,every)
  }
 }
 function props(list,id){
  if(id===39)list.push({z:735,paint:()=>put(g,'desk',1362,602,247,142)})
  if(id===40){
   for(const x of [859,1037,1293,1584]){
    for(let i=0;i<5;i++){
     const z=(x>1200?575:533)+(x>1200?25:35)*i
     list.push({z,paint:()=>put(g,'post',x+i*(x<970||x===1293?-4:4),z-69,28,71)})
    }
   }
  }
 }
 return {assets,draw,props}
})()
