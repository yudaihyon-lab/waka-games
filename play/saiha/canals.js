// SCENE 13 · ポラキノ　　水継ぎの市場から地下導水路の水門動力室まで
const canals=(()=>{
 const lines={
  grind:[['サイハ','……何かをかじる音って'],['ロジ','こいつか'],['ロジ','下がれ！']],
  restart:[['ロジ','……便利だな、お前'],['サイハ','依頼料、高くする？'],['ロジ','俺の台詞だ']],
 "strand": [
  ["ロジ（心の声）","……妙だな"],
  ["サイハ","どうしたの？"],
  ["ロジ","いや、なんでもねえ"]
 ],
 "lake": [
  ["ロジ","おい"],
  ["サイハ","え？ 私？"],
  ["ロジ","湖の向こう、あそこに行くぞ"],
  ["サイハ","なんで急に！？"],
  ["ロジ","お前のためだ"]
 ],
 "ferry": [
  ["サイハ","すみません。リュネに行く船って、ここから？"],
  ["船頭","ああ、こいつだよ。……悪いな、今日は運休だ。"],
  ["ロジ","妙だな。こんなに凪いでるのにか？"],
  ["船頭","水門が開かなくてね。左の広場で門兵に聞いてみな。"]
 ],
 "guard": [
  ["門兵（特大文字）","はあーーーーー"],
  ["門兵","なんでこうなるんだ！！"],
  ["門兵","ちくしょうめ！！！"],
  ["サイハ","あのー……"],
  ["門兵","運悪すぎだろ！"],
  ["門兵","ハッ！すみません！"],
  ["ロジ","困りごとか？"],
  ["門兵","ええ……明日はピエノでも有名な資産家の〇〇様がお越しになられる日なんです"],
  ["門兵（特大文字）","なのに！！！！"],
  ["門兵","突然！水門が開かなくなり……"],
  ["門兵","うわぁぁぁぁ僕はもう死刑だぁあ"],
  ["ロジ","おいおい物騒な"],
  ["門兵","それくらい重要なんです！"],
  ["ロジ","ところでピエノがこの街の名か？"],
  ["門兵","え？"],
  ["門兵","ピエノはこの星の名じゃないですか"],
  ["ロジ","あ？ラクシャだろそれは"],
  ["門兵","らくしゃ？？"],
  ["ロジ","……ちっ、まあいい。俺らもここを通りたいんだ"],
  ["ロジ","調査してやるよ"],
  ["門兵","いいんですか！？"],
  ["門兵","ありがとうございますっ！私も急ぎ調査を始めます！"],
  ["ロジ（心の声）","ピエノ……"]
 ],
 "keeper": [
  ["ロジ","水門のことを聞きに来たんだが……。"],
  ["サイハ","あれ？　動いてる音がする。"],
  ["管理人","ここの歯車は回ってるんだ。なのに門が上がらない"],
  ["サイハ","……ねえ、そこ。水が入ってきてない？"],
  ["管理人","ほら、あの階段。今朝はまだ三段見えてたんだ"],
  ["ロジ","……もう一段しか見えねえぞ。"]
 ],
 "fish": [
  ["魚屋","悪いねえ。今日はもう店じまいだ。"],
  ["サイハ","えっ、もう売り切れ？"],
  ["魚屋","売る魚がありゃ、まだ店を開けてるよ。"],
  ["ロジ","……獲れないのか？"],
  ["魚屋","昨日から魚が一匹も上がらねえ。"],
  ["魚屋","水車小屋の下なんて、いつもは入れ食いなのによ"],
  ["サイハ","水車小屋の下……。"]
 ],
 "wheel": [
  ["ロジ","水車が止まる前に、何か変わったことはなかったか？"],
  ["水車職人","……あの音かな。"],
  ["サイハ","どんな音？"],
  ["水車職人","昨夜、床の下からガリガリ、ガリガリってな。何かをかじるような音だよ"],
  ["ロジ","水車の軸がきしんだ音じゃないのか？"],
  ["水車職人","そいつなら毎日聞いてる。あれは違うよ。"]
 ],
 "bread": [
  ["サイハ","あっ、さっきのパン屋さん！"],
  ["ロジ","なあ、舟で回ってて、何か変なもん見なかったか？"],
  ["舟のパン屋","それなら、ちょっとこれを見てくれるかい？"],
  ["舟のパン屋","今朝、水車小屋の下の暗い穴から、キラキラしたものが流れてきてね"],
  ["舟のパン屋","ほら、舟に引っかかってたの"],
  ["サイハ","……これ、結晶だ。"]
 ],
 "child": [
  ["子ども","ねえねえ、お姉ちゃん！　すごいことがあったんだ！"],
  ["サイハ","ほんと？　聞かせて！"],
  ["子ども","川に石を投げたらさ！いつも10回しか跳ねないのに、昨日は20回跳ねたんだ！奇跡！？"],
  ["サイハ","これもショーゲン？"],
  ["ロジ","はぁ……"]
 ],
 "solve": [
  ["ロジ","……なるほどな"],
  ["サイハ","分かったの？"],
  ["ロジ","魚が消えたのは？"],
  ["サイハ","水車小屋の下"],
  ["ロジ","変な音がしたのは？"],
  ["サイハ","小屋の床の下。……あ、この結晶も！"],
  ["ロジ","そうだ。で、管理所の歯車は回ってる"],
  ["サイハ","……水車小屋と水門って、下でつながってるの？"],
  ["ロジ","そこだ。管理人に聞いてみるぞ"]
 ],
 "extra": [
  ["サイハ","石が二十回跳ねたのは？"],
  ["ロジ","……そいつは上手かったんだろ"]
 ],
 "entry": [
  ["ロジ","水車小屋の下に、水門まで通じる道はあるか？"],
  ["管理人","地下導水路のことかい？　あそこを抜けりゃ、水門の動力室だよ"],
  ["サイハ","そこまで結晶が広がってるなら……私、解けるかも"],
  ["ロジ","入口は？"],
  ["管理人","小屋の裏手だ。水が上がりきる前に急ぎな"]
 ]
}
 const has=id=>id>=36&&id<=40
 const peopleSheet='polakino/locals.webp',faces='polakino/speakers.webp'
 const names={keeper:'管理人　歯車は回るのに水位が上昇',fish:'魚屋　小屋の下から魚が消えた',wheel:'水車職人　床下から何かをかじる音',bread:'舟のパン屋　小屋の下から結晶の破片'}
 let state,draw,common,locals,props,mechanism,portraits,held=false
 function restore(saved){
  talkTime=0
  const m=saved?.sluice
  engineRoom.restore(m?.fixed)
  cistern.restore(m?.drained)
  state={conduitLine:m?.conduitLine??0,strandSeen:m?.strandSeen??(saved?.area===33||saved?.area===34||saved?.area===35||has(saved?.area)),stage:m?.stage??0,clues:new Set(m?.clues||[]),child:!!m?.child}
  if(has(saved?.area))polakino.prepare()
  if(saved?.area===32||saved?.area===36)office.prepareThread()
 }
 function note(){
  if(state.stage<3)return ''
  const goal=engineRoom.fixed?'水門が開いた':area===47?(clearedBugs.has(47)?'水門の結晶に《解》を使う':'水門の異音を調べる'):area>=43&&area<=46?'地下導水路を抜けて水門動力室へ':state.stage===3?'聞き込み '+state.clues.size+'/4':state.stage===4?'管理人に地下の道を聞く':'水車小屋の裏手から地下導水路へ'
  return ['《止まった水門》　'+goal,...Array.from(state.clues,key=>names[key])].join('<br>')
 }
 function assets(id){
  mechanism??=galleryImage('polakino/mechanism.webp')
  props??=galleryImage('polakino/banks.webp')
  locals??=galleryImage(peopleSheet)
  portraits??=galleryImage(faces)
  return [locals,props,mechanism,portraits,neighborAsset(),highway.atlas,...canalArt.assets()]
 }
 // Use the town rig with the seams of the local costumes.
 function outfit(slot,x,y,neck,tilt){
  return {slot,waist:[x,y],neck:[x,neck],tilt,tempo:3.6+slot*.26,
   collar:[[x-94,neck-11],[x,neck+6],[x+96,neck-12]],
   belt:[[x-100,y+7],[x,y],[x+100,y+7]]}
 }
 const styles={fish:outfit(0,205,516,390,1),ferry:outfit(1,574,549,384,-1),
  guard:outfit(2,971,526,379,-1),keeper:outfit(3,1341,540,399,1)}
 const resident=(key,x,z,height,skin=key)=>({key,x,z,height,skin})
 const fish=resident('fish',229,591,142),kid=resident('child',419,662,101,'mechanic')
 const captain=resident('ferry',1139,642,150),guard=resident('guard',794,686,154)
 const keeper=resident('keeper',1028,633,141),wright=resident('wheel',965,508,144,'mechanic')
 const crowd=[resident('',569,555,136,'elder'),resident('',660,549,142,'porter'),resident('',778,554,130,'baker')]
 const bread=resident('bread',326,714,105)
 const cast={36:[fish,kid,...crowd],37:[captain],38:[guard],39:[keeper],40:[wright]}
 const crew=()=>area===38&&state.stage>=3?[]:cast[area]
 function room(id,path,x,z){
  const section=caveSection(id,1,path)
  const field=caveMovement((x,z)=>mask.isPointInPath(sceneLights[id].floor,x,z)&&
    (id!==39||x<1372||x>1599||Math.abs(z-735)>13)&&
    cast[id].every(n=>n===guard||Math.hypot((x-n.x)/21,(z-n.z)/9)>1))
  caveRooms[id]={...section,field:{...field,scale:.229},spawn:[x,z]}
 }
 room(36,'M26 583H473L509 537H909L966 579L1645 594V674H26Z',1510,632)
 room(37,'M26 630H1645V722H26Z',1510,685)
 room(38,'M26 631H1270L1645 675V803H26Z',1520,728)
 room(39,'M26 625H1290L1620 651V810H26Z',180,730)
 room(40,'M26 694H903V520H1025V694H1325V554H1570V694H1645V767H26Z',1510,714)
 // Guide a nearly straight approach past a post instead of stopping on its corner.
 const millField=caveRooms[40].field
 const sweep=millField.move
 millField.move=(o,dx,dz)=>{
  if(dz<0&&o.z>=694&&o.z+dz<705&&Math.abs(dx)<-dz){
   for(const [left,right] of [[929,999],[1351,1544]]){
    const align=clamp(o.x,left,right)-o.x
    if(align&&Math.abs(align)<=42){
     dx=Math.sign(align)*Math.min(Math.abs(align),-dz)
     break
    }
   }
  }
  sweep(o,dx,dz)
 }
 function enter(mode){
  const spot={restored:[920,707],fromConduit:[1440,663],east:[162,area===36?635:area===37?682:719],desk:[1390,725]}[mode]
  if(spot)Object.assign(p,{x:spot[0],z:spot[1]})
  const dir=mode==='east'||area===39?1:-1
  Object.assign(p,{dir,aimX:dir,aimZ:0})
 }
 function people(list){
  canalArt.props(list,area)
  draw??=Townsfolk.prepare(locals,styles,891,106)
  common??=Townsfolk.prepare(highway.atlas)
  for(const n of crew()){
   const running=n===guard&&leaving
   const x=n.x-(running?leaving*710:0)
   list.push({z:n.z,paint(){
    g.save();g.translate(x,n.z)
    g.fillStyle='#31152540';g.beginPath();g.ellipse(0,0,n.height*.23,6,0,0,7);g.fill()
    if(running)g.translate(0,-Math.abs(Math.sin(leaving*16))*8)
    const right=n.skin==='fish'||n.skin==='mechanic'||n.skin==='baker'
    if(!running&&(n.key?companion.point.x>x:x<666)!==right)g.scale(-1,1)
    const local=!!styles[n.skin]
    ;(local?draw:common)(g,n.skin,time,n.height/(local?740:620),n.x/91)
    g.restore()
   }})
  }
  if(area===39){
   for(const [x,z,size,angle] of [[1398,207,185,time*.63],[1344,355,156,-time*.747+.13]]){
    g.save();g.translate(x,z);g.rotate(angle)
    g.drawImage(mechanism,28,17,838,838,-size/2,-size/2,size,size);g.restore()
   }
  }
 }
 const bubble=createOverhear([]).bubble
 const button=document.createElement('button')
 button.id='canalAction';button.hidden=true
 button.style.cssText='position:absolute;z-index:31;min-width:44px;min-height:44px;padding:0;border:none;background:transparent;box-shadow:none;touch-action:manipulation'
 $('game').append(button)
 button.onclick=()=>{if(!paused)advance()}
 const desk={x:1465,z:660,height:42,key:'desk'},tunnel={x:1440,z:493,height:85,key:'tunnel'}
 const labels={release:'《解》を使う',cache:'調べる',desk:'水門管理所に入る',tunnel:'地下導水路',fish:'魚屋の話を聞く',child:'水切り、見る？',ferry:'船頭に聞く',wheel:'水車職人の話を聞く',keeper:'管理人に聞く',bread:'舟のパン屋に聞く'}
 let near=null,kind='',pages,index,delay=0,step=0,leaving=0,base=0,age=0
 const isTalk=()=>scene==='sluiceTalk'
 const canAdvance=()=>isTalk()||scene==='walk'&&!!near
 const bakerHere=()=>area===35&&state.stage>=3
 function candidate(){
  const target=nearby()
  // Once the clues are complete, keep only the directions and the two entrances.
  if(state.stage<4||target===desk||target===tunnel)return target
  return state.stage===4&&target===keeper?keeper:null
 }
 function nearby(){
  switch(area){
   case 35:return bakerHere()&&companion.point.x<562?bread:null
   case 36:return state.stage>=3?[fish,kid].filter(n=>Math.abs(n.x-companion.point.x)<148).sort((a,b)=>Math.abs(a.x-companion.point.x)-Math.abs(b.x-companion.point.x))[0]:null
   case 37:return Math.abs(companion.point.x-captain.x)<190?captain:null
   case 38:return state.stage>=3&&companion.point.x>1290?desk:null
   case 39:return Math.abs(companion.point.x-keeper.x)<206?keeper:null
   case 40:return companion.point.x>1310&&companion.point.z<626?tunnel:Math.abs(companion.point.x-965)<120&&companion.point.z<710?wright:null
  }
 }
 function hide(){
  near=null;button.hidden=true
  $('subtitle').querySelector('.speech').style.fontSize=''
 }
 function go(id,mode){hide();fadeTo(id,mode)}
 // The five busts share one transparent sheet, with 480px wide portrait frames.
 const neighbors='polakino/neighbors.webp'
 const centers={'魚屋':[257,0],'船頭':[761,0],'水車職人':[1265,0],'舟のパン屋':[474,512],'子ども':[1082,512]}
 let neighborImage
 function neighborAsset(){return neighborImage??=galleryImage(neighbors)}
 function show(){
  delay=0
  const [name,text]=pages[index]
  let actor
  if(name==='サイハ')actor={...unknownGirl,name}
  else if(name.startsWith('ロジ'))actor={...office.speaker,name}
  else if(centers[name]){
   const [x,y]=centers[name]
   actor={name,art:neighbors,crop:'width:320%;left:'+(50-x/4.8)+'%;top:'+(-y/4.8*29/30)+'%'}
  }
  else actor={name:name==='管理人'?name:'門兵',art:faces,crop:'width:200%;top:0;left:'+(name==='管理人'?'-100%':'0')}
  say(actor,text)
  $('subtitle').querySelector('.speech').style.fontSize=name.includes('特大')?'clamp(26px,8vh,58px)':''
 }
 function begin(id,n=null){
  hide();kind=id;pages=lines[id];index=0;age=step=leaving=0
  if(id==='solve'&&state.child)pages=pages.concat(lines.extra)
  base=p.x;p.speed=poseId=0
  setScene('sluiceTalk')
  const r=companion.roji
  if(id==='grind'||id==='restart'){
   faceDir=r.dir=4
   delay=id==='grind'?1.32:4.55
   if(id==='restart'){sample('glint',0,0,1.4,1,.34)}
   return
  }
  if(id==='strand'){faceDir=2;r.dir=2;office.hum(ac);delay=3.5;return}
  if(id==='lake'){
   faceDir=4;r.dir=4;office.hum(ac);delay=3.5;return
  }
  if(id==='solve'||id==='entry'){
   faceDir=r.x<p.x?2:6;r.dir=faceDir===2?6:2
  }else if(n)faceDir=n.x<p.x?2:6
  else if(id==='guard'){faceDir=2;r.dir=2}
  show()
 }
 function finish(){
  hide()
  if(kind==='strand')state.strandSeen=true
  if(kind==='lake'){state.strandSeen=true;state.stage=1}
  if(kind==='ferry'&&state.stage===1)state.stage=2
  if(kind==='guard')state.stage=3
  if(kind==='child')state.child=true
  if(names[kind]&&!state.clues.has(kind)){
   state.clues.add(kind)
   if(state.clues.size===4){state.stage=4;begin('solve');return}
  }
  if(kind==='solve'&&area===39){begin('entry');return}
  if(kind==='entry')state.stage=5
  if(kind==='restart'){go(38,'restored');return}
  beginWalk()
  if(kind==='grind')engineRoom.awaken()
  if(kind==='guard')hint('左は水車小屋、右の青い日よけは管理所。市場と橋にも戻って聞こう')
  else if(kind==='lake')hint('左の定期船乗り場へ')
  else if(kind==='solve')hint('水門前の右手にある管理所へ')
  else if(kind==='entry')hint('水門前を左へ。水車小屋の右奥が地下導水路の入口')
  else if(names[kind])hint('手帳　'+names[kind]+'　'+state.clues.size+'/4')
 }
 function advance(){
  if(!isTalk()){
   if(!near)return
   if(area===47){begin('restart');return}
   if(area===46){storeRoom.inspect();hide();return}
   if(area===44){cistern.turn(near);hide();return}
   if(near===desk){go(39);return}
   if(near===tunnel){if(state.stage>=5)go(43);else hint('先に街の人に話を聞こう');return}
   if(near===keeper&&state.stage===4){begin('entry');return}
   begin(near.key,near);return
  }
  if(delay>0)return
  if(++index===pages.length){finish();return}
  if(kind==='grind'&&index===2){engineRoom.warning();delay=.86;say(null,'');return}
  if(kind==='guard'){
   if(index===3||index===5){step=index===3?1:-1;delay=.36;say(null,'');return}
   if(index===pages.length-1){leaving=.001;delay=1.28;say(null,'');return}
  }
  show()
 }
 // Both walkways share the arena floor. Only the mill end has a destination so far.
 const scale=sceneLights[43].scale
 const floor='M263 288H352L416 325L513 302H1127L1429 386L1566 631L1382 764L1525 941H1270L1215 805H344L94 633L207 386L322 353Z'
 caveRooms[43]={...caveSection(43,scale,floor),spawn:[1300*scale,780*scale],bug:[644*scale,495*scale]}
 const exchange=[['サイハ','また地下だね',2],['ロジ','ああ',1.4],['ロジ','（なにか関係が……？）',2.6]]
 let talkTime=0
 function conduit(dt){
  const x=companion.point.x/scale,z=companion.point.z/scale
  if(z>892&&p.hp&&!p.dodge&&!p.melee&&!special&&!companion.busy){go(40,'fromConduit');return}
  if(x<375&&z<323&&p.hp&&!p.dodge&&!p.melee&&!special&&!companion.busy){go(44);return}
  const line=exchange[state.conduitLine]
  if(!line||!p.hp||enemy.hp&&enemy.alerted)return
  if(!talkTime&&!state.conduitLine&&!(companion.active?companion.roji.speed:poseId===1||poseId===2))return
  talkTime+=dt
  if(talkTime>=line[2]){state.conduitLine++;talkTime=0}
 }
 // The S bend and both branches use the same floor as the fighters.
 const bendFloor='M0 343H189L250 284L418 230L600 210L850 220L1100 219L1297 251L1320 249L1360 193H1471V268L1580 320L1659 401L1650 429L1521 509L1340 560L1150 584L936 575Q918 609 869 622Q730 687 873 755Q1000 792 1020 941H639Q705 829 605 782Q494 697 631 627Q784 556 527 551L386 542L169 467L190 419H0Z'
 caveRooms[45]={...caveSection(45,bendScale,bendFloor),spawn:[837*bendScale,864*bendScale]}

 function bend(){
  const {x,z}=companion.actor
  if(companion.busy)return
  if(x<86*bendScale&&p.hp&&!p.dodge&&!p.melee&&!special){go(46);return}
  if(z<252*bendScale&&x>1332*bendScale&&p.hp&&!p.dodge&&!p.melee&&!special){go(47);return}
  if(z>903*bendScale&&p.hp&&!p.dodge&&!p.melee&&!special)go(44,'fromBend')
 }
 function update(dt){
  if(area===45&&scene==='walk'){bend();return true}
  if(area===43&&scene==='walk'){conduit(dt);return true}
  if(area===32&&!isTalk()){
   if(scene==='walk'&&!state.strandSeen&&commission.accepted&&companion.point.x<caveRooms[32].spawn[0]-320){
    begin('strand');return true
   }
   return false
  }
  if(area===47&&(isTalk()||scene==='walk'))engineRoom.update(dt,isTalk()?kind:'',index)
  if(area!==47&&area!==32&&area!==44&&area!==46&&!has(area)&&area!==35)return false
  if(!isTalk()&&scene!=='walk')return false
  const down=Array.from(navigator.getGamepads?.()||[]).some(pad=>pad?.buttons[0]?.pressed)
  if(down&&!held&&canAdvance()){held=true;advance();return true}
  held=down
  if(isTalk()){
   time+=dt;age+=dt
   if(kind==='restart')wordReach=ease(age/.44)*(1-ease((age-1.6)/.52))
   if(delay>0){
    delay=Math.max(0,delay-dt)
    if(leaving)leaving+=dt
    if(step){
     p.x=base-61*(step>0?1-delay/.36:delay/.36)
     cycle=1-delay/.36;poseId=delay?1:0
     if(!delay){footstep(p.x,p.z);step=0}
    }
    if(!delay)show()
   }else if(say.consume())advance()
   return true
  }
  if(area===47){
   if(!p.hp||p.melee||p.dodge||special||p.h||companion.busy){hide();return true}
   if(companion.point.z>879||companion.point.x<56){go(45,'fromEngine');return true}
   if(!enemy.hp&&!clearedBugs.has(47)&&companion.point.z<712){begin('grind');return true}
   near=engineRoom.action()
   if(!near)button.hidden=true
   return true
  }
  if(area===46){
   if(companion.point.z>897){go(45,'fromStore');return true}
   near=storeRoom.action(dt)
   if(!near)button.hidden=true
   return true
  }
  if(area===44){
   cistern.update(dt)
   if(companion.point.z<283&&Math.abs(companion.point.x-257)<65&&!cistern.moving){go(45);return true}
   if(companion.point.z>889&&!cistern.moving){go(43,'fromCistern');return true}
   near=cistern.action()
   if(!near)button.hidden=true
   return true
  }
  near=candidate()
  if(!near)button.hidden=true
  if(area===35){
   if(polakino.done&&companion.point.x<271){go(36);return true}
   return false
  }
  if(area===36){
   if(companion.point.x>1570)go(35,'fromBazaar')
   else if(!state.stage&&companion.point.x<945)begin('lake')
   else if(companion.point.x<100)go(37)
  }else if(area===37){
   if(companion.point.x>1570)go(36,'east')
   else if(state.stage<2&&companion.point.x<994)begin('ferry',captain)
   else if(companion.point.x<100)go(38)
  }else if(area===38){
   if(companion.point.x>1570)go(37,'east')
   else if(state.stage===2&&companion.point.x<1045)begin('guard')
   else if(companion.point.x<100)go(40)
  }else if(area===39&&companion.point.x<100)go(38,'desk')
  else if(area===40&&companion.point.x>1570&&companion.point.z>=680)go(38,'east')
  return true
 }
 // Only independent sprites move. Stone and timber always share the floor coordinates.
 const sprites=[[0,0,620,545],[1015,0,510,495],[14,632,700,388],[852,620,678,404]]
 const edges={
  36:[[3,1438,794,300],[2,184,868,199]],
  37:[[1,1410,810,204],[2,560,881,139]],
  38:[[0,-125,785,315],[2,1100,877,192]],
  39:[[3,1390,765,361],[0,-154,756,350]],
  40:[[1,-72,796,251],[2,810,866,183]]
 }
 const bankCache=new Map()
 function foreground(c,id,offset){
  for(const [slot,x,y,w] of edges[id]){
   const src=sprites[slot],h=Math.ceil(w*src[3]/src[2])
   if(slot===2){c.drawImage(props,...src,x-offset*44,y+Math.sin(time*1.5)*2,w,h);continue}
   const key=id+'-'+slot
   if(!bankCache.has(key)){
    const tile=document.createElement('canvas')
    tile.width=w+24;tile.height=h+24
    const ctx=tile.getContext('2d')
    ctx.filter='blur(3px)'
    ctx.drawImage(props,...src,12,12,w,h)
    bankCache.set(key,tile)
   }
   c.drawImage(bankCache.get(key),x-offset*44-12,y-12)
  }
 }
 function overlay(){
  if(area===47&&isTalk()&&kind==='restart'&&age<1.78)unravel.draw(age)
  if(area===46&&scene==='walk')storeRoom.drawChest()
  if(area===43){
   if(scene==='walk'&&talkTime&&p.hp&&!(enemy.hp&&enemy.alerted))
    westTalk.balloon(g,companion.roji,exchange[state.conduitLine],talkTime)
   return
  }
  if(isTalk()&&kind==='bread'&&index===pages.length-1){
   g.save();g.shadowBlur=12;g.shadowColor='#56edff'
   g.drawImage(mechanism,1010,130,650,655,p.x-68,p.z-127+Math.sin(time*4)*3,57,57);g.restore()
  }
  if(isTalk()&&(kind==='lake'||kind==='strand')&&age<3.65){
   const broken=kind==='strand'
   const x=p.x-scrollX,y=p.z-scrollZ-74
   g.save();g.resetTransform()
   office.aura(g,age,{x,y,field:true})
   const u=ease((age-1.35)/1.2)
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=ease((3.5-age)/.7)
   for(const [w,c] of [[16,'#e7002333'],[7,'#ed002a77'],[2,'#fff1ce']]){
    g.beginPath();g.moveTo(x,y)
    for(let j=1;j<=70;j++){
     const v=j*u/70
     if(broken){g.lineTo(x-530*v,y-166*v-49*Math.sin(pi*v));continue}
     g.lineTo(mix(x,517,v)+Math.sin(10*v+age)*31*Math.sin(v*pi),mix(y,263,v)-48*Math.sin(pi*v))
    }
    g.lineWidth=w;g.strokeStyle=c;g.stroke()
   }
   if(broken&&u>.92){
    const endX=x-530*u,endY=y-166*u-49*Math.sin(pi*u)
    g.fillStyle='#ffe0b4';g.shadowBlur=14;g.shadowColor='#ff3546'
    for(let i=0;i<6;i++){
     const d=(age*1.8+i/6)%1
     g.fillRect(endX-46*d,endY+(i-3)*9*d,4*(1-d),4*(1-d))
    }
   }
   g.restore();g.restore()
  }
  if(scene!=='walk'||!near)return
  const line=area===44?cistern.prompt:labels[near.key]
  const tip=bubble(g,1672,near,line,1)
  g.save();g.beginPath();g.arc(tip.x,tip.y,18,0,pi*2);g.fillStyle='#142331';g.fill()
  g.strokeStyle='#edd7a5';g.stroke();g.font='bold 22px serif';g.fillStyle='#fff6d8';g.textAlign='center';g.fillText('A',tip.x,tip.y+7);g.restore()
  const box=screen1.getBoundingClientRect(),w=Math.min(1632,Math.max(125,27*line.length+50))
  button.hidden=false;button.setAttribute('aria-label',line)
  const s=box.width/1672
  Object.assign(button.style,
   {left:box.left+(tip.x-w)*s+'px',top:box.top+(tip.y-70)*s+'px',width:(w+34)*s+'px',height:94*s+'px'})
 }
 return {has,assets,evidence:()=>[neighborAsset(),mechanism??=galleryImage('polakino/mechanism.webp')],foreground,people,restore,enter,update,canAdvance,advance,overlay,note,get bakerHere(){return bakerHere()},
  save:()=>({...state,fixed:engineRoom.fixed,drained:cistern.drained,clues:[...state.clues]})}
})()
