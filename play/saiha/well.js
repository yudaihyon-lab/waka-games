// SCENE 11. Only the manual bookmark commits the investigation.
const oldWell=(()=>{
 const shaft={x:836,label:'井戸を降りる',to:18}
 const ladder={x:1436,label:'地上に戻る',to:17}
 const arch=new Path2D('M279 582V311C279 165 557 165 557 311V582Z')
 const roji=office.speaker
 const cues={
  peer:[[.12,.4,'……また結晶か',null,roji],[.4,.8,'さっきのと一緒だね'],
   [.8,1.2,'降りるぞ',null,roji],[1.2,1.6,'……え？'],[1.6,2,'怖くねえんだろ？',null,roji],[2,2.4,'……別に！']],
  coat:[[1,1.4,'……暗いね'],[1.4,1.8,'おい',null,roji],[1.8,2.2,'なに？'],
   [2.2,2.6,'コート引っ張んな',null,roji],[2.6,3,'…………']],
  refusal:[[.2,.6,'これ、向こうに何かある'],[.6,1,'線は……続いてる',null,roji],
   [1,1.4,'じゃあ解く'],[5.1,5.5,'……え'],[9.2,9.6,'やめろ',null,roji],
   [9.6,10,'でも、まだ声が……'],[10,10.4,'分かってる。今は引くぞ',null,roji],[10.4,10.8,'……分かった']],
  unease:[[.25,.6,'なんだったんだろうね'],[.6,1,'何か別のものが声に聞こえたのかもな',null,roji],
   [1,1.4,'モンスターもいたからな',null,roji],[1.4,1.8,'……そうだよね！'],[1.8,2.2,'ああ……',null,roji]]
 }
 let edge=false
 let stage=0,word,echoed=false
 function restore(mark){
  boundary.restore(mark?.well)
  reunion.restore(mark)
  roadEnd.restore(mark?.well?.roadEnd)
  stage=mark?.well?.stage??(mark?.area===18?1:0)
  if(mark?.crystals?.includes('守'))stage=Math.max(3,stage)
 }
 // No intelligible words: a breathy vowel and its delayed reflections.
 function voice(level){
  if(!ac||ac.state!=='running')return
  for(const delay of [0,.31,.68]){
   const t=ac.currentTime+delay
   const source=ac.createOscillator()
   source.type='sawtooth'
   source.frequency.setValueAtTime(184,t)
   source.frequency.linearRampToValueAtTime(221,t+.54)
   source.frequency.exponentialRampToValueAtTime(156,t+1.86)
   for(const f of [470,1130,2460]){
    const filter=ac.createBiquadFilter(),gain=ac.createGain()
    filter.type='bandpass';filter.Q.value=6
    filter.frequency.setValueAtTime(f,t);filter.frequency.linearRampToValueAtTime(f*.81,t+1.6)
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(level*Math.exp(-delay*3),t+.46)
    gain.gain.exponentialRampToValueAtTime(.0001,t+1.95)
    source.connect(filter).connect(gain).connect(ac.destination)
   }
   source.start(t);source.stop(t+2)
  }
 }
 function door(){
  const t=scene==='refusal'?clock-(clock<5.5?1.4:5.5):-1
  const open=ease((t-.55)/1.1)*(1-ease((t-2.28)/1.04))
  g.save()
  g.clip(arch)
  g.beginPath();g.rect(260,184+410*open,320,420);g.clip()
  g.save()
  g.translate(840,0);g.scale(-1,1)
  g.drawImage(sealedPath.seal,180,0,1140,887,232,385,362,297)
  g.restore()
  g.drawImage(sealedPath.seal,100,0,1060,887,245,134,352,624)
  g.restore()
  if(t>=0&&t<3.6){
   unravel.draw(t)
   g.save();g.translate(270,196)
   unravel.threads(g,t<2.25?t-.38:(3.6-t)*1.5,300,394)
   g.restore()
  }
 }
 function reward(){
  if(scene!=='refusal'||clock<10.8||clock>=12.3)return
  word??=createWordDrop('守','#b6ebff')
  const u=ease((clock-11.5)/.76)
  word(g,mix(480,p.x-40,u),mix(392,p.z-106,u),clock-10.8,ease((clock-10.8)/.35)*(1-u))
 }
 const room=(id,path,spawn,options={})=>caveRooms[id]={...caveSection(id,1,path),spawn,...options}
 room(17,'M74 593H1598V733H74Z',[1460,651],{access:shaft})
 room(18,'M114 588H300V526H520V588H1555V680H114Z',[1436,630],{access:ladder})
 room(19,'M74 582H1598V681H74Z',[1460,635],{bug:[815,635]})
 room(20,'M74 298H434L510 313C735 182 1140 215 1232 424Q1256 505 1198 602Q1210 634 1270 634H1598V736H1050C704 837 326 664 401 435Q417 380 338 371H74Z',[1460,680])
 caveRooms[20].field.scale=.28
 room(21,'M116 590H1598V680H116Z',[1460,640],{foreground:reward})
 // Keep the original door ID for existing bookmarks.
 const route=[18,19,20,22,23,24,21]
 function plaza(id,path,entry,back,bug){
  const scale=sceneLights[id].scale
  const at=pair=>pair.map(v=>v*scale)
  caveRooms[id]={...caveSection(id,scale,path),spawn:at(entry),returnSpawn:at(back),bug:at(bug)}
 }
 plaza(22,'M60 310H216L351 226H1280L1414 315L1493 614H1612V731H1480L1360 839H237L126 739L222 410H60Z',
  [1510,671],[167,359],[826,531])
 plaza(23,'M60 239H194V128H736V356L892 451V383H1472V650H1612V697H1472V798H869V542L671 427L638 499H194V282H60Z',
  [1510,674],[158,260],[487,341])
 plaza(24,'M46 283H177V159H840V676H1612V725H840V805H177V325H46Z',
  [1490,700],[151,304],[501,515])
 function start(name,dir=2){
  $('mapExit').hidden=true
  p.speed=poseId=0;faceDir=dir
  setScene(name)
  return true
 }
 function intro(){
  if(area===18&&stage<2)return 'coat'
  if(area===17&&stage===3)return 'unease'
 }
 function arrive(){
  const name=intro()
  if(name)return start(name,name==='unease'?0:2)
  if(area===20){echoed=false;voice(.11)}
  return false
 }
 function hideBehind(s){
  const u=ease(clock/.95)
  s.x=mix(1320,1160,u);s.z=650;s.dir=2
  s.speed=u<1?145:0;s.run=false;s.phase=u*.9
  p.x=mix(1436,1225,u);p.z=622
  poseId=u<1?1:0;cycle=u
  wordReach=.58*ease((clock-.7)/.26)*(1-ease((clock-2.55)/.35))
 }
 function event(){
  const a=clock
  if(scene==='coat'){
   if(a<3)return
   wordReach=0;stage=2;voice(.062)
  }else if(scene==='refusal'){
   const t=a-(a<5.5?1.4:5.5)
   wordReach=ease(t/.44)*(1-ease((t-1.6)/.52))
   wordBanner(a,12.25,14.55,'守','？？？')
   if(a<14.6)return
   stage=3
   hint('未解決　《旧井戸地下の結晶扉》　解いても、すぐ戻る。')
  }else if(scene==='peer'){
   if(a<2.4)return
   stage=1
  }else if(scene==='unease'){
   if(a<2.2)return
   stage=4
  }
  beginWalk()
 }
 function walk(dt){
  if(area===17){
   if(reunion.trigger())return
   if(companion.point.x>1550){fadeTo(16,'fromWell');return}
   if(companion.point.x<122){fadeTo(25);return}
   if(!stage){
    if(westTalk.finished&&Math.abs(companion.point.x-836)<250)start('peer',4)
    return
   }
  }else if(area===18){
   if(stage<2){start('coat');return}
   if(companion.point.z<572){fadeTo(19);return}
  }else{
   if(battleRoom()&&(companion.busy||!p.hp||p.melee||p.dodge||special||crescent.active||slidePose))return
   const index=route.indexOf(area),scale=sceneLights[area].scale??1
   if(companion.point.x>1550*scale){fadeTo(route[index-1],'backtrack');return}
   if(area===20&&companion.point.x<890&&!echoed){voice(.16);echoed=true}
   if(area!==21&&companion.point.x<122*scale){
    if(!battleRoom()||!monsters.some(e=>e.hp)){fadeTo(route[index+1]);return}
    if(!edge){
     const left=monsters.slice(1).filter(e=>e.hp).length
     hint(monsters[0].hp?'蟲喰を倒して先へ進もう':(area===23?'水門の手前に':'この区画に')+'ネズミがあと'+left+'匹いる')
    }
    edge=true
   }else edge=false
   if(area===21&&stage<3&&companion.point.x<706)start('refusal')
   return
  }
  outskirts.updateExit(dt)
 }
 function update(dt){
  if(scene==='walk'){walk(dt);return true}
  if(!Object.hasOwn(cues,scene))return false
  time+=dt;event();return true
 }
 return {update,intro,arrive,door,hideBehind,cues,restore,save:()=>({stage,reunion:reunion.done,boundary:boundary.opened,steps:boundary.steps,routeTalk:boundary.save(),roadEnd:roadEnd.save()}),get sealed(){return stage>=3},get finished(){return stage>=4}}
})()
