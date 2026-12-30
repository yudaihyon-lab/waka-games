// The east end returns to the well. The western approach opens during SCENE 12.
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
 let index=-1,age=0
 function restore(value){
  index=Number.isInteger(value)&&value>=0&&value<=lines.length?value:-1
  age=0
 }
 function update(dt){
  if(companion.point.x>1550*scale){fadeTo(17,'fromEnd');return}
  if(boundary.opened&&companion.point.x< -1980){fadeTo(32,"throughMist");return}
  if(boundary.opened){boundary.walk(dt,reunion.traveler);return}
  if(reunion.done&&!boundary.opened&&companion.point.x<1110){
   reunion.resume()
   return
  }
  if(!westTalk.finished||document.hidden||index===lines.length)return
  if(index<0){
   if(companion.point.x>880*scale)return
   index=0
  }
  age+=dt
  if(age>=lines[index][2]){index++;age=0}
 }
 function draw(ctx,roji){
  if(lines[index])westTalk.balloon(ctx,roji,lines[index],age)
 }
 return {finish(){index=lines.length},update,draw,restore,save:()=>index}
})()
