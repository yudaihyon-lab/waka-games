// Raksha's outer square uses the same input, swept footprint and depth order as the road.
const outskirts=(()=>{
 const map=sceneLights[13]
 const floor=map.floor=new Path2D('M70 699L585 688L692 655L730 588H1060L1110 657L1210 687L1600 701V833L1350 883H360L70 821Z')
 const man={name:'mechanic',x:1450,z:708,height:189,scale:-.29,
  line:'ああ...どうしよう',second:'探偵さんに依頼したいけど怖いんだよな...'}
 const locals=[man,{name:'baker',x:304,z:721,scale:.294},{name:'elder',x:920,z:830,scale:.308}]
 const field=caveMovement((x,z)=>{
  if(!mask.isPointInPath(floor,x,z))return false
  // The queue blocks the office threshold, not the whole width of the street.
  if(Math.abs(x-man.x)<62&&z<man.z+32)return false
  return locals.every(n=>Math.hypot((x-n.x)/40,(z-n.z)/20)>1)
 })
 field.scale=.292
 let draw,voice
 function reset(){voice=createOverhear([man])}
 reset()
 function people(front){
  draw??=Townsfolk.prepare(highway.atlas)
  for(const [i,n] of locals.entries()){
   if((n.z>p.z)!==front)continue
   g.save()
   g.translate(n.x,n.z)
   g.save()
   g.scale(64,13)
   const shadow=g.createRadialGradient(0,0,0,0,0,1)
   shadow.addColorStop(0,'#170c1bd0')
   shadow.addColorStop(1,'#170c1b00')
   g.fillStyle=shadow
   g.fillRect(-1,-1,2,2)
   g.restore()
   if(n.scale<0)g.scale(-1,1)
   draw(g,n.name,time,Math.abs(n.scale),i*.37)
   g.restore()
  }
 }
 function foreground(){
  people(true)
  if(scene==='walk')voice.paint(g,1672)
 }
 caveRooms[13]={field,spawn:[170,782],foreground}
 return {people,reset,update:dt=>voice.update(p,dt)}
})()
