// The warehouse is a single 1672 × 941 view. The chest and each actor are
// depth-sorted against the cargo independently, leaving the rear aisle open.
const storeRoom=(()=>{
 const art='store-cargo'
 const box=[1065,758,342,249]
 const props=streetProps(1,[
  {art,source:box,x:553,y:326,width:129,height:94,line:417,base:[55,17]},
  {art,source:[92,5,1350,718],x:458,y:118,width:1036,height:616,line:580,shadow:[547,172]}
 ])
 const ground='M478 380L480 341L707 336L912 367L1052 405L1115 457L1116 547L1302 609L1429 593L1430 667L1600 712L1480 812L1156 861L996 877V941H664V868L432 823L105 802L86 728H740L963 580V499L688 481L478 485Z'
 const room=caveRooms[46]={...caveSection(46,1,ground,null,props),spawn:[836,813]}
 room.field.scale=.255
 // Cache the soft, close-up crates independently from the floor and party.
 let front,found=0
 room.foreground=()=>{
  if(!front){
   front=document.createElement('canvas')
   front.width=1672;front.height=941
   const c=front.getContext('2d'),[sheet]=props.assets()
   c.filter='brightness(68%) blur(4px)'
   c.drawImage(sheet,92,731,766,288,-332,655,636,312)
   c.drawImage(sheet,92,731,766,288,-84,796,669,273)
   c.translate(1672,0);c.scale(-1,1)
   c.filter='brightness(79%) blur(1.5px)'
   c.drawImage(sheet,92,731,766,288,-164,653,530,236)
   c.drawImage(sheet,92,731,766,288,-155,766,769,307)
  }
  g.drawImage(front,0,0)
 }
 const chest={key:'cache',x:553,z:416,height:84}
 function action(dt){
  found=Math.max(0,found-dt)
  if(companion.point.z>490||Math.hypot(companion.point.x-chest.x,(companion.point.z-chest.z)*1.5)>180){found=0;return null}
  return found?null:chest
 }
 function inspect(){
  found=1.8
  hint('木箱の裏に宝箱がある。')
 }
 function drawChest(){
  if(!found)return
  const [sheet]=props.assets()
  g.save();g.globalAlpha=Math.min(1,found*4)
  g.shadowColor='#140909';g.shadowBlur=12
  g.fillStyle='#0d1924ed';g.strokeStyle='#c8a473';g.lineWidth=3
  g.beginPath();g.roundRect(730,260,212,160,23);g.fill()
  g.shadowBlur=0;g.stroke()
  g.drawImage(sheet,...box,752,279,168,122)
  g.restore()
 }
 return {action,inspect,drawChest}
})()
