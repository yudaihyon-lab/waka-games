// SCENE 08. The street remains loaded under the office cutaway.
const commission=(()=>{
 const card=$('caseCard')
 const lines=[
  ['ロジ','……依頼？'],['少女','たぶん'],['ロジ','たぶんってなんだよ'],
  ['少女','人を探してほしい'],['ロジ','名前'],['少女','分からない'],
  ['ロジ','特徴'],['少女','銀色の髪'],['ロジ','他には'],['少女','女'],
  ['ロジ','……おい'],['少女','私'],['ロジ','…………'],
  ['少女','探してほしいのは、私'],['少女','自分が誰なのか分からない','pause'],
  ['ロジ','記憶喪失なのか？'],['少女','たぶん'],['ロジ','金は？'],['少女','ない'],
  ['ロジ','帰れ'],['少女','ひどい……'],['ロジ','金も名前も手掛かりもねえ依頼をどうしろってんだ'],
  ['ロジ','……待て','threads'],['少女','？','turn'],['ロジ','……チッ'],
  ['ロジ','ツケだ'],['少女','え？'],['ロジ','依頼料。後で払え'],
  ['少女','高い？'],['ロジ','当たり前だろ'],['少女','じゃあやめようかな'],
  ['ロジ','受けるっつってんだよ！']
 ]
 const durations={enter:1.38,pause:.62,threads:3.92,turn:.32}
 let index,beat,elapsed,held,visible=false,atDoor=false
 function begin(){
  visible=true;atDoor=false
  index=0;beat='enter';elapsed=0;held=true
 }
 function speak(){
  beat=''
  const [who,text]=lines[index]
  say(who==='ロジ'?office.speaker:unknownGirl,text)
 }
 function next(){
  if(paused||scene!=='commission'||beat)return
  if(!card.hidden){
   card.hidden=true
   commission.accepted=true
   fadeTo(13,'fromOffice')
   return
  }
  index++
  if(index===lines.length){
   say(null,'')
   card.hidden=false
   return
  }
  beat=lines[index][2]
  if(beat==='threads')atDoor=true
  if(!beat){speak();return}
  elapsed=0
  say(null,'')
 }
 card.onclick=next
 function update(dt){
  const pressed=Array.from(navigator.getGamepads?.()||[]).some(pad=>pad?.buttons[0]?.pressed)
  const advance=(pressed&&!held)||say.consume()
  held=pressed
  if(!beat){if(advance)next();return}
  const before=elapsed
  elapsed+=dt
  if(beat==='threads'&&before<.8&&elapsed>=.8)office.hum(ac)
  if(elapsed>=durations[beat])speak()
 }
 function draw(g,aura){
  const entering=beat==='enter',leaving=beat==='threads'
  let u=atDoor ? .52 : 1
  if(entering)u=sat(elapsed/1.26)
  if(leaving)u=1-sat(elapsed/.78)*.48
  const x=550+284*u,y=852-252*u
  const walking=entering&&elapsed<1.26||leaving&&elapsed<.78
  const face=leaving||lines[index]?.[2]==='threads'?1:beat==='turn'&&elapsed<.16?3:5
  g.save()
  g.translate(x,y)
  g.save()
  g.scale(72,16)
  const shadow=g.createRadialGradient(0,0,0,0,0,1)
  shadow.addColorStop(0,'#160917cc');shadow.addColorStop(1,'#16091700')
  g.fillStyle=shadow;g.fillRect(-1,-1,2,2)
  g.restore()
  const scale=.35-.045*u
  g.scale(scale,scale)
  actor(face,walking?elapsed*1.45%1:0,walking?1:0,0,walking?1:0,0,0,0,g)
  g.restore()
  if(leaving){
   aura(g,elapsed-.8,{x,y:y-122})
   ReactionIcons.draw(g,'down',x,y-690*scale,elapsed,{duration:1.32,scale:.85})
  }
 }
 return {begin,update,next,draw,accepted:false,get visible(){return visible},close(){visible=false}}
})()
