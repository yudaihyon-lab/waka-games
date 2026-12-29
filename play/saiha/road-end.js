// The lost route is still sealed. Only the east end leads back to the well.
const roadEnd=(()=>{
 const scale=sceneLights[25].scale
 const outline='M615 510Q702 480 975 467L835 504Q900 543 1598 563V661Q1060 625 824 570L615 527Z'
 caveRooms[25]={...caveSection(25,scale,outline),spawn:[1460*scale,607*scale]}
 const lines=[
  ['サイハ','……道がない',2.2],
  ['ロジ','ああ。この先は昔からこうだ',3],
  ['サイハ','昔から？',1.8],
  ['ロジ','少なくとも、俺が知る限りはな',3.3]
 ]
 let index=-1,age=0,maskLayer
 function restore(value){
  index=Number.isInteger(value)&&value>=0&&value<=lines.length?value:-1
  age=0
 }
 function update(dt){
  if(p.x>1550*scale){fadeTo(17,'fromEnd');return}
  if(!westTalk.finished||document.hidden||index===lines.length)return
  if(index<0){
   if(p.x>880*scale)return
   index=0
  }
  age+=dt
  if(age>=lines[index][2]){index++;age=0}
 }
 function draw(ctx,roji){
  if(lines[index])westTalk.balloon(ctx,roji,lines[index],age)
 }
 // Cache the foreground edge. Pan the valley behind it, keeping the lip fixed.
 function landscape(image){
  if(!maskLayer){
   maskLayer=document.createElement('canvas')
   maskLayer.width=1672;maskLayer.height=941
   const c=maskLayer.getContext('2d')
   c.drawImage(image,0,0)
   c.globalCompositeOperation='destination-out'
   c.filter='blur(6px)'
   c.fill(new Path2D('M-50 -50H1200L1220 80L1380 155L1520 211L1560 317L1320 328L1190 350L1000 351L818 375L650 423L535 487L405 500L395 595L550 605L608 735L655 855L648 990H-50Z'))
  }
  const shift=panX/view.scale*.24
  g.drawImage(image,shift,0,2090,1176.25)
  g.drawImage(maskLayer,0,0,2090,1176.25)
 }
 return {landscape,update,draw,restore,save:()=>index}
})()
