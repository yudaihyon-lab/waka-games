// Raksha uses the main scene clock, input, black transition and bookmark.
// The overworld is a fixed 1672 x 941 view, even on ultrawide phones.
const rakshaMap=(()=>{
 const id=26,wheat=27,has=n=>n===id||n===wheat
 let country
 let images,background,foreground,party,meteStacks
 function assets(n=area){
  if(n===wheat){
   railway.load()
   return country??=['wheat','cottage','steam','party-walk'].map(name=>galleryImage('raksha/'+name+'.webp'))
  }
  return images??=['world-terrain-path','mete-town','mete-clocktower','crystal-cave','party-walk','clockworks']
   .map(name=>galleryImage('raksha/'+name+'.webp'))
 }
 // Stream the same field track as Origami Hime. Prime on the exit/resume
 // gesture, then fade up only once the destination can be shown.
 let music,gain,level=0
 function prime(){
  if(!ac)return
  if(!music){
   music=new Audio(sharedPath+'audio/bgm-field.m4a')
   music.loop=true
   gain=ac.createGain();gain.gain.value=0
   ac.createMediaElementSource(music).connect(gain).connect(ac.destination)
  }
  music.play().catch(()=>{})
 }
 function volume(){
  railway.sync()
  if(!music)return
  const next=has(area)&&!paused&&!document.hidden&&(scene==='fadeIn'||scene==='walk') ? .17 : 0
  if(level!==next){
   level=next
   gain.gain.setTargetAtTime(level,ac.currentTime,.09)
  }
 }
 document.addEventListener('visibilitychange',volume)
 function leave(next){
  railway.stop()
  background=foreground=party=meteStacks=null
  if(has(next))return
  country=null
  if(music)music.pause()
  background=foreground=party=images=null
 }
 // Only the feet are constrained. Slide along the edge of a road without
 // choosing a destination or steering at intersections.
 const roads=[
  [[977,623],[1012,618],[1042,580],[1040,529],[1061,492]],
  [[1061,492],[1120,505],[1183,526],[1235,565],[1297,582],[1368,585],[1420,578],[1465,554],[1490,531],[1500,501]],
  [[1061,492],[1025,472],[995,441],[949,422],[851,414],[799,407],[748,388],[690,353]],
  [[690,353],[595,343],[485,357],[405,350],[357,333],[323,281],[282,262],[195,247],[160,221],[164,199],[194,169]],
  [[690,353],[714,317],[699,270],[703,231],[728,216],[791,176],[862,125],[887,101],[870,82]]
 ]
 const lanes=[
  [[806,943],[827,901],[788,849],[804,810],[852,768],[835,735],[779,699],[710,663],[687,635],[690,610]],
  [[690,610],[647,605],[557,572],[502,552],[458,551],[387,558],[332,552],[295,540],[275,515],[275,487]],
  [[690,610],[735,566],[815,536],[856,517],[875,494],[860,472],[782,437],[751,411],[750,390],[779,372],[837,366],[1000,351],[1198,336],[1346,316],[1424,298],[1445,276],[1425,248],[1394,231],[1440,215]]
 ]
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function constrain(a,dx,dy,paths){
  const x=a.x+dx,y=a.y+dy
  let best=a,error=Math.hypot(dx,dy)+.001
  for(const path of paths)for(let i=1;i<path.length;i++){
   const [ax,ay]=path[i-1],[bx,by]=path[i],u=bx-ax,v=by-ay
   const t=Math.max(0,Math.min(1,((x-ax)*u+(y-ay)*v)/(u*u+v*v)))
   const rx=x-ax-t*u,ry=y-ay-t*v,d=Math.hypot(rx,ry)
   const r=path===roads[4]&&i>=3&&i<=7?10:13
   if(d<=r+1e-6)return {x,y}
   if(d-r>=error)continue
   const p={x:x-rx*(1-r/d),y:y-ry*(1-r/d)}
   if((p.x-a.x)*dx+(p.y-a.y)*dy<=0||dist(a,p)>Math.hypot(dx,dy)+.01)continue
   error=d-r;best=p
  }
  return best===a?null:best
 }

 // The usual controller drives p. Only road collision belongs to the map.
 // The first stone at the end of the dirt path is just north of the town steps.
 const atMete=(x,z)=>x>940&&x<1090&&z>=516+.25*(x-1040)
 const townArrival={x:1390,z:703,dir:-1,aimX:-1,aimZ:0}
 function resume(mark){
  // Earlier bookmarks could be inside the town graphic. Enter without rendering a step over it.
  if(mark.area===id&&atMete(mark.x,mark.z))Object.assign(mark,townArrival,{area:14,face:2})
  return mark
 }
 const mapField=paths=>({
  speedScale:.5,
  valid:(x,z)=>!!constrain({x,y:z},0,0,paths),
  move(o,dx,dz){
   const n=Math.ceil(Math.hypot(dx,dz)/3)
   for(let i=0;i<n;i++){
    const b=constrain({x:o.x,y:o.z},dx/n,dz/n,paths)
    if(!b)break
    o.x=b.x;o.z=b.y
    if(paths===roads&&atMete(o.x,o.z))break
   }
  }
 })
 caveRooms[id]={field:mapField(roads),spawn:[1061,492]}
 caveRooms[wheat]={field:mapField(lanes),spawn:[788,849]}
 const hero={},buddy={}
 let trail,gap,moved,followed
 function reset(saved,entry){
  const field=caveRooms[area].field
  if(area===wheat)railway.reset()
  const approach=entry==='fromIndustry'?[{x:1490,y:531}]:area===wheat?[{x:825,y:900}]:entry==='fromWheat'?[{x:865,y:122}]:[{x:1120,y:505}]
  Object.assign(hero,{at:{x:p.x,y:p.z},dir:faceDir,phase:0})
  const history=saved?.mapTrail
  trail=Array.isArray(history)&&history.length&&history.every(a=>a&&field.valid(a.x,a.y)&&(area!==id||!atMete(a.x,a.y)))?
   history.slice():saved?[hero.at]:[...approach,hero.at]
  gap=trail.slice(1).reduce((sum,b,i)=>sum+dist(trail[i],b),0)
  Object.assign(buddy,{at:trail[0],dir:saved?.mapDir??faceDir,phase:0})
  moved=followed=false
 }
 function step(person,b){
  const a=person.at
  person.dir=(Math.round(Math.atan2(a.x-b.x,b.y-a.y)*4/Math.PI)+8)%8
  const key=(person===buddy)!==companion.active?'roji':'saiha'
  person.phase=(person.phase+dist(a,b)/(65*Gait.reach(key,false)))%1
  person.at=b
 }

 function bake(){
  if(area===wheat){
   const [land,house,train,sheet]=assets()
   background=railway.terrain(land);party=sheet
   railway.prepare(house,train)
   return
  }
  const [land,,tower,cave,sheet,works]=assets()
  party=sheet
  meteStacks=extractStacks(land)
  background=document.createElement('canvas')
  background.width=1672;background.height=941
  const ctx=background.getContext('2d')
  ctx.drawImage(land,0,0)
  for(const [art,x,y,w] of [[works,1476,477,364],[tower,1496,499,148],[cave,199,179,211]]){
   const h=w*art.height/art.width
   ctx.shadowColor='#20132d99';ctx.shadowBlur=6;ctx.shadowOffsetY=4
   ctx.drawImage(art,x-w/2,y-h,w,h)
  }
  // The far rail stays behind both sprites. Restore just the near posts,
  // upper rope and vertical ties; the openings between them remain clear.
  foreground=document.createElement('canvas')
  foreground.width=220;foreground.height=210
  const c=foreground.getContext('2d')
  c.translate(-730,-65)
  c.strokeStyle='black';c.lineWidth=6
  c.stroke(new Path2D('M748 215 Q838 172 923 92'))
  c.lineWidth=3.8
  for(const [x,y] of [[780,199],[802,186],[828,169],[848,154],[865,141],[887,124],[907,106]])c.stroke(new Path2D('M'+x+' '+y+'l1 34'))
  c.fill(new Path2D('M738 260V221L734 216V210L737 208V199Q748 191 759 199V208L762 211V219L759 222V262Z M912 135V100L910 96V89L913 87V77Q924 71 933 78V87L935 90V96L932 99V138Z M752 250Q830 199 917 122L920 138Q841 211 752 262Z'))
  c.globalCompositeOperation='source-in';c.drawImage(land,0,0)
 }
 function paint(person,walking){
  const {x,y}=person.at,frame=walking?1+Math.floor(person.phase*12):0
  g.fillStyle='#22152b66';g.beginPath();g.ellipse(x,y,16,5,0,0,Math.PI*2);g.fill()
  // These two diagonal scabbards extend into the adjacent 100px cell.
  // Shift the source and destination together to preserve the foot anchor.
  const row=person.dir+((person===buddy)!==companion.active?8:0)
  const offset=row===1?6:row===5?-6:0
  const start=frame*100+offset
  const left=Math.max(0,start),right=Math.min(party.width,start+100)
  g.drawImage(party,left,row*120,right-left,120,
   x-38+(left-frame*100)*.76,y-82,(right-left)*.76,91.2)
 }

 function update(dt){
  const b={x:p.x,y:p.z},d=dist(hero.at,b)
  moved=d>.01;followed=false
  if(moved)step(hero,b)
  hero.dir=faceDir
  if(commission.accepted){
   if(moved){gap+=d;trail.push(b)}
   let travel=Gait.follow(companion.active?'saiha':'roji',gap-64,dt,315)
   while(travel>.001&&trail.length>1){
    const a=trail[0],end=trail[1],segment=dist(a,end)
    if(segment<.001){trail.shift();continue}
    const f=Math.min(1,travel/segment)
    const to=f===1?end:{x:a.x+(end.x-a.x)*f,y:a.y+(end.y-a.y)*f}
    if(f===1)trail.shift();else trail[0]=to
    step(buddy,to);gap-=segment*f;travel-=segment*f;followed=true
    if(f<1)break
   }
  }
  if(area===wheat){
   railway.advance(dt)
   if(p.z>923)fadeTo(id,'fromWheat')
   return
  }
  if(p.z<95&&p.x>840)fadeTo(wheat)
  else if(p.x>1465&&p.z<515)fadeTo(28)
  else if(atMete(p.x,p.z))fadeTo(14,'fromRaksha')
 }
 // The west road runs behind the stacks. Restore only the masonry and
 // painted steam from the terrain, keeping the road between them visible.
 function extractStacks(land){
  const layer=document.createElement('canvas')
  layer.width=150;layer.height=140
  const c=layer.getContext('2d')
  c.drawImage(land,-890,-370)
  // The pale steam is translucent. Feather its edges against the ochre road
  // and green grass once when baking the map, never on the render loop.
  const smoke=c.getImageData(0,0,150,70)
  for(let i=0;i<smoke.data.length;i+=4){
   const blue=smoke.data[i+2]
   smoke.data[i+3]=Math.max(0,blue-140)*1.7
  }
  c.clearRect(0,0,150,140)
  c.putImageData(smoke,0,0)
  c.translate(-890,-370)
  c.clip(new Path2D('M902 439V429Q904 422 928 425L930 431V438L926 441V482L931 500H940L943 447L939 444V437Q952 430 968 437V446L964 448V485L970 504L895 503L905 480V441Z'))
  c.drawImage(land,0,0)
  return layer
 }
 function draw(ms,quality){
  if(!background)bake()
  g.resetTransform()
  landscape.draw(g,background,area,background,time,quality)
  if(area===wheat)railway.paint(hero.at)
  else if(hero.at.y<230&&hero.at.x>660){
   g.save();g.translate(802,7+4*Math.sin(ms/260));g.lineJoin='round';g.strokeStyle='#502e21';g.lineWidth=4;g.fillStyle='#fff4b6'
   const arrow=new Path2D('M5 28L30 5L55 28L30 19Z M12 43L30 28L48 43L30 37Z')
   g.fill(arrow);g.stroke(arrow);g.restore()
  }
  for(const a of (commission.accepted?[buddy,hero]:[hero]).sort((a,b)=>a.at.y-b.at.y))paint(a,a===buddy?followed:moved)
  if(foreground)g.drawImage(foreground,730,65)
  if(area===id){
   g.drawImage(meteStacks,890,370)
   landscape.smoke(g,'mete',time,quality.waterEvery)
   const town=images[1],h=274*town.height/town.width
   g.save()
   g.shadowColor='#20132d99';g.shadowBlur=6;g.shadowOffsetY=4
   g.drawImage(town,804,621-h,274,h)
   g.restore()
  }
 }

 function reverse(){
  // The first and last points are the two actual feet. Reuse the route through bends.
  const {x,y}=buddy.at
  // An arrival trail can start beyond the exit. Don't immediately leave on swap.
  if(!field.valid(x,y)||(area===wheat?y>923:x>1465&&y<515||y<95&&x>840||atMete(x,y)))return
  trail.reverse()
  const old={...hero}
  Object.assign(hero,buddy)
  Object.assign(buddy,old)
  p.x=hero.at.x;p.z=hero.at.y;faceDir=hero.dir
  moved=followed=false
 }
 return {reverse,id,has,resume,townArrival,assets,prime,volume,reset,leave,update,draw,save:()=>commission.accepted?{mapTrail:trail,mapDir:buddy.dir}:{}}
})()

const industry=(()=>{
 const s=sceneLights[29].scale
 const plaza=sceneLights[28].scale,towerScale=sceneLights[30].scale
 // Anchor props in 1672 × 941 art space. line is the editable horizontal
 // depth threshold; base contains solid radii at the foot of the object.
 const lamp=(x,line,height=212)=>({art:'clock-lantern',x,line,y:line-height+5,
  width:height/3,height,base:[16,9],shadow:[34,11]})
 const bench=(x,line,width=177)=>({art:'clock-bench',x,line,y:line-width/2+9,
  width,height:width/2,base:[width*.46,16],shadow:[width*.6,22]})
 function street(id,path,x,y,items=[]){
  const scale=sceneLights[id].scale
  const props=streetProps(scale,items)
  caveRooms[id]={...caveSection(id,scale,path,null,props),spawn:[x*scale,y*scale]}
 }
 street(28,'M0 681H540L950 672V645H1073V672H1300L1621 729V834L1255 858L945 905H106V797H0Z',202,740)
 street(29,'M12 941V776L130 699L300 669L371 638V610L475 589L514 607L635 562L746 496L1090 420L1390 335L1490 294L1552 190L1672 117V347L1350 510L940 682L452 874L219 932L196 893L175 941Z',307,724)
 street(30,'M69 609H600L674 570L748 533H936L1000 571L1090 610H1599V784L1200 877H395L354 805H301L289 897H95L85 805H69Z',220,746,
  [lamp(353,740,272),bench(493,741,211),bench(1216,737,211),lamp(1355,735,272)])
 function update(){
  if(area===28){
   if(companion.point.x<82*plaza)fadeTo(26,'fromIndustry')
   else if(companion.point.z<664*plaza&&companion.point.x>950*plaza&&companion.point.x<1073*plaza)fadeTo(29)
  }else if(area===29){
   outskirts.updateExit()
   if(companion.point.z>865*s&&companion.point.x<200*s)fadeTo(28,'fromLane')
   else if(companion.point.x>1580*s&&companion.point.z<290*s)fadeTo(30)
  }else{
   const x=companion.point.x/towerScale,z=companion.point.z/towerScale
   if(x>95&&x<289&&z>843)fadeTo(29,'fromTower')
  }
 }
 return {update}
})()

// Exterior door positions are in lane artwork pixels. The three dining
// sets share one atlas. Their floor footprints leave both aisles open.
const laneHomes=(()=>{
 const s=sceneLights[29].scale
 const doors=caveRooms[29].access=[]
 function home(id,name,x,z,column,tx,line,floor,legs){
  doors.push({x:x*s,z:z*s,to:id,label:name+'に入る'})
  const props=streetProps(1,[{art:'home-tables',source:[724*column,0,724,724],
   x:tx,y:line-321,width:398,height:398,line,shadow:[175,46]}])
  caveRooms[id]={...caveSection(id,1,floor+' '+legs,null,props),spawn:[836,745],
   doorstep:{x:x*s,z:(z+79)*s,aimX:0,aimZ:1}}
 }
 home(31,'花の家',410,619,0,1197,659,
  'M465 439H670V410H1010L1404 475L1590 763L1480 845H1010V817H935V924H736V817H657V848H199L141 802L253 752V675H391Z',
  'M1038 626H1342V688H1038Z')
 home(41,'歯車の家',899,481,1,462,661,
  'M84 756L235 476H617V449H794V489H1027V425H1248L1354 654H1380V729H1576V769L1502 847H1014V820H932V920H739V820H654V847H166Z',
  'M303 617H612L627 700H311Z')
 home(42,'青いひさしの家',1302,370,2,1138,667,
  'M118 773L327 751V685L285 650V510L346 428H730V407H854V370H1050L1318 456L1510 548H1584V794L1498 860H1010V839H988V925H682V840H601V860H187Z',
  'M962 619H1310V699H969Z')
 return {has:id=>!!caveRooms[id]?.doorstep}
})()
