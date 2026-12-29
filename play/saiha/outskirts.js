// Raksha's outer square uses the same input, swept footprint and depth order as the road.
const outskirts=(()=>{
 const map=sceneLights[13]
 const floor=map.floor=new Path2D('M70 699L585 688L692 655L730 588H1060L1110 657L1210 687L1600 701V833L1350 883H360L70 821Z')
 const man={name:'mechanic',x:1450,z:708,height:189,scale:-.29,
  line:'ああ...どうしよう',second:'探偵さんに依頼したいけど怖いんだよな...'}
 const baker={name:'baker',x:304,z:721,scale:.294}
 const elder={name:'elder',x:1280,z:644,height:203,scale:.308,
  line:'人探しなら、',second:'そこの変わり者の探偵が引き受けてくれるよ'}
 const worker={name:'mechanic',x:1560,z:704,scale:-.305}
 const residents=[elder,worker]
 const locals=[man,baker]
 const offer={...man,line:'えっ、君も依頼？',second:'……お先にどうぞ'}
 const upper=sceneLights[14]
 upper.floor=new Path2D('M70 642L380 592H1260L1420 635L1590 650V758H1102L1090 901H580L568 758H70Z')
 const clear=(x,z,n)=>Math.hypot((x-n.x)/40,(z-n.z)/20)>1
 const terrace=caveMovement((x,z)=>x<=worker.x-40&&mask.isPointInPath(upper.floor,x,z)&&clear(x,z,elder))
 terrace.scale=.292
 // Use the saved position for validation before the active map is restored.
 const parked={x:1320,z:691}
 function street(open){
  const result=caveMovement((x,z)=>{
   if(!mask.isPointInPath(floor,x,z)||!clear(x,z,baker))return false
   if(open)return clear(x,z,parked)
   return Math.abs(x-man.x)>=62||z>=740
  })
  result.scale=.292
  return result
 }
 const closed=street(false),opened=street(true)
 let progress=0,heard=0,shift=0,draw,voice
 function reset(value=progress){
  progress=value===2?2:value===1?1:0
  Object.assign(man,progress===2?parked:{x:1450,z:708})
  caveRooms[13].field=progress===2?opened:closed
  voice=createOverhear(progress===2?[]:[progress===1?offer:man])
  heard=shift=0
 }
 const exit=$('mapExit')
 const caption=exit.querySelector('span')
 let held=false,notice=0
 function nearExit(){
  if(scene!=='walk')return false
  const access=caveRooms[area]?.access
  if(access)return Math.abs(p.x-access.x)<132
  if(area===14)return p.x>=worker.x-110
  return area===13&&progress===2&&!commission.accepted&&Math.abs(p.x-1450)<83&&p.z<775
 }
 function useExit(){
  if(paused||exit.hidden||!nearExit()||notice)return
  const access=caveRooms[area]?.access
  if(access){
   exit.hidden=true
   fadeTo(access.to,access.to===17?'climb':'walk')
   return
  }
  if(area===13){
   exit.hidden=true
   fadeTo(13,'commission')
   return
  }
  notice=2
  caption.textContent='この先は工事中だよ'
  exit.querySelector('b').hidden=true
 }
 exit.onclick=useExit
 function updateExit(dt){
  const pressed=Array.from(navigator.getGamepads?.()||[]).some(pad=>pad?.buttons[0]?.pressed)
  if(pressed&&!held)useExit()
  held=pressed
  if(exit.hidden&&nearExit()){
   const access=caveRooms[area]?.access
   caption.textContent=access?.label??(area===13?'ロジ探偵事務所に入る':'ワールドマップに出る')
   exit.classList.toggle('shaft',area===17)
   if(access)exit.style.top='29%'
  }
  exit.hidden=!nearExit()
  if(notice){
   notice=exit.hidden?0:Math.max(0,notice-dt)
   if(!notice){
    caption.textContent='ワールドマップに出る'
    exit.querySelector('b').hidden=false
   }
  }
 }
 let rumor=createOverhear([elder])
 function update(dt){
  const upstairs=area===14
  updateExit(dt)
  if(nearExit())return
  const source=upstairs?rumor:voice
  const npc=upstairs?elder:offer
  const speaker=source.update(p,dt)
  if(shift){
   shift=Math.min(1,shift+dt/.84)
   const u=ease(shift)
   man.x=1450+(parked.x-1450)*u
   man.z=708+(parked.z-708)*u-5*Math.abs(Math.sin(shift*Math.PI*2))
   if(shift===1){
    reset(2)
    field=opened
    setScene('walk')
   }
   return
  }
  if(progress!==(upstairs?0:1))return
  if(speaker!==npc){heard=0;return}
  if(!source.inReach(p,npc))return
  heard+=dt
  if(heard<(upstairs?5:3.6))return
  if(upstairs){
   reset(1)
  }else{
   // Wait until the path to the wall is clear before yielding the doorway.
   if(p.z<735&&p.x<1410){voice=createOverhear([offer]);heard=0;return}
   shift=.001
   voice.close()
   p.speed=poseId=0
   setScene('yieldDoor')
  }
 }

 function people(queue){
  draw??=Townsfolk.prepare(highway.atlas)
  for(const [i,n] of (area===14?residents:locals).entries()){
   queue.push({z:n.z,paint:()=>person(n,i)})
  }
 }
 function person(n,i){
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
 function foreground(){
  if(scene!=='walk')return
  if(nearExit()){
   exit.style.top=Math.max(100,(area===13?480:worker.z-230)*view.scale-panY)+'px'
  }else (area===14?rumor:voice).paint(g,1672)
 }
 caveRooms[13]={field:closed,spawn:[170,782],foreground}
 caveRooms[14]={field:terrace,spawn:[836,710],foreground}
 reset()
 return {people,reset,useExit,updateExit,visit(){rumor=createOverhear([elder]);heard=0},update,save:()=>progress,fieldFor:value=>value===2?opened:closed}
})()

// Leave the central pavement walkable behind the foreground roofs.
const market=caveSection(15,1,
 'M70 698L110 710H306L425 669L464 650L580 637L1155 619L1265 654L1300 680L1470 696L1490 712H1550V779L930 889H790L420 811H70Z')
market.field.scale=.292

// Cache only the near strip. Downsample once for soft focus on mobile.
const marketRoof=(()=>{
 const outline=new Path2D('M0 806L243 802L243 789L257 787L257 769L263 765L270 747L277 765L286 770L283 787L295 787L295 804L385 780L401 760L448 762L884 857L1419 769L1419 748L1427 745L1421 737L1436 714L1452 737L1446 747L1459 747L1459 761L1548 749L1672 730V941H0Z')
 outline.addPath(new Path2D('M1490 941V824L1530 801L1545 798L1545 756L1561 745L1596 746L1609 756V801L1664 829V941Z'))
 let roof
 return function(){
  if(!roof){
   roof=document.createElement('canvas')
   roof.width=209;roof.height=32
   const ctx=roof.getContext('2d')
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(bakedMaps[15],0,685,1672,256,0,0,209,32)
  }
  g.save()
  g.clip(outline)
  g.imageSmoothingEnabled=true
  g.drawImage(roof,0,685,1672,256)
  g.restore()
 }
})()
caveRooms[15]={...market,spawn:[176,753],foreground:marketRoof}
