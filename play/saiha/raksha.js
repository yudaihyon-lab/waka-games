// Raksha uses the main scene clock, input, black transition and bookmark.
// The overworld is a fixed 1672 x 941 view, even on ultrawide phones.
const rakshaMap=(()=>{
 const id=26
 let images,background,foreground,party
 function assets(){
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
  if(!music)return
  const next=area===id&&!paused&&!document.hidden&&(scene==='fadeIn'||scene==='walk') ? .17 : 0
  if(level!==next){
   level=next
   gain.gain.setTargetAtTime(level,ac.currentTime,.09)
  }
 }
 document.addEventListener('visibilitychange',volume)
 function leave(){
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
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function move(a,dx,dy){
  const x=a.x+dx,y=a.y+dy
  let best=a,error=Math.hypot(dx,dy)+.001
  for(const path of roads)for(let i=1;i<path.length;i++){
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

 const field={valid:(x,z)=>!!move({x,y:z},0,0)}
 caveRooms[id]={field,spawn:[1061,492]}
 const hero={},buddy={}
 let trail,gap,moved,followed
 function reset(saved){
  Object.assign(hero,{at:{x:p.x,y:p.z},dir:faceDir,phase:0})
  const history=saved?.mapTrail
  trail=Array.isArray(history)&&history.length&&history.every(a=>a&&field.valid(a.x,a.y))?
   history.slice():[{x:1040,y:550},{x:1040,y:529},hero.at]
  gap=trail.slice(1).reduce((sum,b,i)=>sum+dist(trail[i],b),0)
  Object.assign(buddy,{at:trail[0],dir:saved?.mapDir??4,phase:0})
  moved=followed=false
 }
 function step(person,b){
  const a=person.at
  person.dir=(Math.round(Math.atan2(a.x-b.x,b.y-a.y)*4/Math.PI)+8)%8
  person.phase=(person.phase+dist(a,b)/65)%1
  person.at=b
 }

 function bake(){
  const [land,town,tower,cave,sheet,works]=assets()
  party=sheet
  background=document.createElement('canvas')
  background.width=1672;background.height=941
  const ctx=background.getContext('2d')
  ctx.drawImage(land,0,0)
  for(const [art,x,y,w] of [[works,1476,477,364],[tower,1496,499,148],[town,941,621,274],[cave,199,179,211]]){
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
  g.drawImage(party,frame*100,(person.dir+(person===buddy?8:0))*120,100,120,x-38,y-82,76,91.2)
 }

 function update(dt){
  const {x:dx,z:dy}=ctrl.movement()
  let credit=dt*190
  moved=followed=false
  while(credit>0&&(dx||dy)){
   const stride=Math.min(credit,3)
   credit-=stride
   const b=move(hero.at,dx*stride,dy*stride),d=b?dist(hero.at,b):0
   if(d<.01)break
   step(hero,b);moved=true
   if(!commission.accepted)continue
   gap+=d;trail.push(b)
   while(gap>64&&trail.length>1){
    const segment=dist(trail[0],trail[1])
    const f=Math.min(1,(gap-64)/segment)
    const a=trail[0],end=trail[1]
    const to=f===1?end:{x:a.x+(end.x-a.x)*f,y:a.y+(end.y-a.y)*f}
    if(f===1)trail.shift();else trail[0]=to
    step(buddy,to);gap-=segment*f;followed=true
    if(f<1)break
   }
  }

  p.x=hero.at.x;p.z=hero.at.y;faceDir=hero.dir
  if(p.x<=1014&&p.z>=601)fadeTo(14,'fromRaksha')
 }
 function draw(ms){
  if(!background)bake()
  g.resetTransform()
  g.drawImage(background,0,0)
  if(hero.at.y<230&&hero.at.x>660){
   g.save();g.translate(802,7+4*Math.sin(ms/260));g.lineJoin='round';g.strokeStyle='#502e21';g.lineWidth=4;g.fillStyle='#fff4b6'
   const arrow=new Path2D('M5 28L30 5L55 28L30 19Z M12 43L30 28L48 43L30 37Z')
   g.fill(arrow);g.stroke(arrow);g.restore()
  }
  for(const a of (commission.accepted?[buddy,hero]:[hero]).sort((a,b)=>a.at.y-b.at.y))paint(a,a===buddy?followed:moved)
  g.drawImage(foreground,730,65)
 }

 return {id,assets,prime,volume,reset,leave,update,draw,save:()=>commission.accepted?{mapTrail:trail,mapDir:buddy.dir}:{}}
})()
