// Ambient exchanges use the residents' balloon renderer, never the modal dialogue input.
const westTalk=(()=>{
 const first=[
  ['ロジ','そういやお前どこから来た',2.8],
  ['サイハ','んー、、、崖？',2.35],
  ['ロジ','あ？？？',1.55],
  ['サイハ','落っこちんだよ崖から',2.55],
  ['ロジ','よく生きてたな',2.25],
  ['サイハ','これからどうするの？',2.45],
  ['ロジ','依頼があんだよ。付き合え。',3],
  ['サイハ','えー！？',1.65],
  ['ロジ','じゃあ他に何するんだよ',2.65],
  ['サイハ','それは...',2.2],
  ['ロジ','西の街道に行くぞ',3]
 ]
 const request=[
  ['サイハ','そういえば、依頼って何？',2.3],
  ['ロジ','古い井戸の調査だ',1.9],['サイハ','井戸？',1.35],
  ['ロジ','近くの農家からの依頼でな',2.4],
  ['ロジ','夜になると、井戸の底から人の声がするらしい',3.6],
  ['サイハ','……幽霊？',1.8],['ロジ','さあな',1.35],
  ['サイハ','…………',1.6],['ロジ','なんだ、怖えのか？',2.1],['サイハ','別に？',1.5]
 ]
 let lines=first
 function depart(at=-1){lines=request;restore(at)}
 const {bubble}=createOverhear([])
 // -1 waits for the first step. A bookmark resumes at the beginning of its line.
 let index=-1,age=0,visible=false
 function restore(value){
  index=Number.isInteger(value)&&value>=0&&value<=lines.length?value:-1
  age=0;visible=false
 }
 function update(dt){
  visible=false
  if(scene!=='walk'||index===lines.length||document.hidden)return
  if(index<0){
   if(companion.active?!companion.roji.speed:poseId!==1&&poseId!==2)return
   index=0
  }
  if(!$('joined').hidden||!$('mapExit').hidden||!$('roadTalk').hidden)return
  age+=dt
  if(age>=lines[index][2]){age=0;index++}
  visible=index<lines.length
 }
 function draw(ctx,roji){
  if(scene!=='walk')return
  if(area===25&&boundary.opened)boundary.bubble(ctx,roji,reunion.traveler)
  else if(visible)balloon(ctx,roji,lines[index],age)
  else if(area===25)roadEnd.draw(ctx,roji)
 }
 function balloon(ctx,roji,[who,line,duration],age,man){
  const isRoji=who==='ロジ'
  const speaker=who==='男'?man:isRoji?roji:p,other=isRoji?p:roji
  const alpha=Math.min(1,age/.16,(duration-age)/.18)
  // Clamp in the visible camera rectangle, not the entire map.
  const zoom=Math.max(1,13/(27*view.scale))
  const x0=panX/view.scale
  const height=(isRoji?766:735)*(field.scale??.32)+(isRoji?0:p.h*.63)
  const top=speaker.z-height
  const clearance=Math.max(0,top-(other.z-(isRoji?735:766)*(field.scale??.32)))
  const offset=Math.abs(speaker.x-other.x)<150?Math.min(70,clearance):0
  ctx.save()
  ctx.translate(x0,top-offset)
  ctx.scale(zoom,zoom)
  bubble(ctx,view.w/view.scale/zoom,{
   x:(speaker.x-x0)/zoom,z:0,height:0,
   bubbleSide:Math.sign(speaker.x-other.x)*.5
  },line,alpha)
  ctx.restore()
 }
 return {update,draw,balloon,restore,depart,save:()=>index,get finished(){return index===lines.length}}
})()
