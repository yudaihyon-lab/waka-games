const say=createDialogue($('game'))
const unknownGirl=dialoguePortrait('../../live-your-life/design/characters/saiha/saiha-turnaround-v02.png',600,121,59,9,{mirror:true})
const rojiStart=!trial&&new URLSearchParams(location.search).get('start')==='roji'
const pienoStart=!trial&&new URLSearchParams(location.search).get('start')==='pieno'
const portStart=pienoStart||!trial&&new URLSearchParams(location.search).get('start')==='polakino'
const bookmarkKey='live-your-life-I-bookmark-v1'+(pienoStart?'-pieno':portStart?'-polakino':rojiStart?'-roji':'')
const areas=['目覚めの区画','反響しない洞窟','岩の継ぎ目','存在しない道','結晶洞窟・大空洞','結晶洞窟・結晶回廊','結晶洞窟・紫晶の深部','結晶洞窟・閉ざされた道','石扉の間','見晴らし台への山道','山のふもと','街道','世界の継ぎ目','メーテ・外縁街','メーテ・上通り','メーテ・商店街','西の街道・石橋','旧井戸','旧井戸・井戸の底','旧井戸・管理通路','旧井戸・貯水施設','旧井戸・結晶扉','旧井戸・水車広場','旧井戸・水門','旧井戸・排水路','街道の外れ','ラクシャ','ラクシャ・麦穂の丘','ラクシャ東・工業地帯','工業地帯・下層','工業地帯・時計塔前広場','下層・花の家','水源の草原','水路沿いの街道','水継ぎの丘','水継ぎの街 ポラキノ','水継ぎの市場','定期船乗り場','水門前','水門管理所','水車小屋','下層・歯車の家','下層・青いひさしの家','地下導水路・水車下広場','地下導水路・調整池','地下導水路・日輪広場','地下導水路・資材倉庫','水門動力室']
function areaField(id,saved){
 if(id===44&&saved)return cistern.fieldFor(saved.sluice?.drained)
 if(id===25)return boundary.fieldFor(saved)
 if(id===16&&saved)return westBridge.fieldFor(saved.crystals?.includes('固'))
 if(id===14&&saved)return outskirts.terraceFor(saved.well?.stage>=4)
 if(id===13&&saved)return outskirts.fieldFor(saved.raksha)
 if(id===8&&(saved?saved.gateOpen===true:stoneGate.opened))return stoneGate.openField
 if(id===7&&(saved?saved.crystals?.includes('止'):stopTaken))return sealedPath.openField
 return caveRooms[id]?.field??[caveField,mirrorField,galleryField,saved?absence.savedField(saved):absence.field][id]
}
let area=trial?2:0,scene=trial?'walk':'title',clock=0,seen=false,mark=null
let valleySeen=false,stopTaken=false,bladeTaken=false,wordReach=0,wordAge=0
// Old saves can lie on a ledge after a collision outline is tightened.
// Only adjust the in-memory resume point. Never overwrite the saved slot.
function recoverFooting(m){
 const map=areaField(m.area,m)
 if(valid(m.x,m.z,map))return true
 if(m.area===3)return false
 // The previous corridor had a different route. Resume on nearby floor.
 const radius=m.area===5?800:[28,29,30].includes(m.area)?340:160
 for(let r=4;r<=radius;r+=4){
  for(let i=0;i<32;i++){
   const angle=i*Math.PI/16
   const x=m.x+r*Math.cos(angle),z=m.z+r*Math.sin(angle)
   if(valid(x,z,map)){m.x=x;m.z=z;return true}
  }
 }
 return false
}
function readMark(){
 try{
  const m=JSON.parse(localStorage.getItem(bookmarkKey))
  if(m?.area===28){
   const ratio=sceneLights[28].scale/(m.plazaScale??1)
   m.x*=ratio;m.z*=ratio
  }
  // Earlier cleared saves used the short cave and its sloping exit.
  if(m?.area===2&&m.cleared&&valid(m.x,m.z,caveField))m.z=clamp(m.z,545,813)
  if(m&&Number.isInteger(m.area)&&areas[m.area]&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&recoverFooting(m)&&m.hp>0&&m.hp<=journalMax(m.book)&&
    Number.isInteger(m.face)&&m.face>=0&&m.face<8&&Number.isInteger(m.heal)&&m.heal>=0&&m.heal<=3&&
    (m.area<8||m.crystals?.includes('止'))&&(m.area<2||m.seen)&&(m.area<3||m.crystals?.includes('刃')))return rakshaMap.resume(m)
 }catch{}
}
function saveGame(fromBook=false){
 const tell=msg=>{if(fromBook!==true)hint(msg);return msg}
 if(companion.busy||cistern.moving||scene!=='walk'||(paused&&fromBook!==true)||!p.hp||crescent.active||p.melee||special||p.h||p.dodge||monsters.some(e=>e.hp&&(area===2||e.alerted)))return tell('今はしおりを挟めません')
 try{
  experience.collectAll()
  localStorage.setItem(bookmarkKey,JSON.stringify({area,pienoMan:meadow.save(),sluice:canals.save(),portSeen:polakino.seen,breadDone:polakino.done,plazaScale:area===28?sceneLights[28].scale:undefined,...(rakshaMap.has(area)?rakshaMap.save():{}),raksha:outskirts.save(),commission:commission.accepted,leader:companion.key,rojiHp:companion.roji.hp,westTalk:westTalk.save(),well:oldWell.save(),book:journalSnapshot(),ratPacks:rats.save(),bugs:[...clearedBugs],seen,x:companion.point.x,z:companion.point.z,hp:p.hp,heal:p.heal,face:companion.facing,path:area===3?absence.save():undefined,valleySeen,gateOpen:stoneGate.opened,cleared:area>=2,crystals:oldWell.sealed?['刃','止','固','守']:westBridge.opened?['刃','止','固']:stopTaken?['刃','止']:bladeTaken?['刃']:[],drop:area===2?{x:enemy.x,z:enemy.z}:undefined}))
  return tell('しおりを挟んだ。'+areas[area]+'から再開')
 }catch{return tell('保存できませんでした')}
}
function setScene(next){
 if(next!=='walk')$('rustleAction').hidden=true
 if(next!=='walk'){crescent.reset();companion.endBattle()}
 field=areaField(area)
 water=rakshaMap.has(area)?caveWater:area>=2?sceneLights[area].water:area===1?mirrorWater:caveWater
 // Stage the actors before the fade lifts. Standalone films own their cast.
 const intro=next==='fadeIn'&&(arrival==='reunion'?'reunion':
  area===35&&!polakino.seen?'port':oldWell.intro())
 companion.stage(intro||next)
 scene=next;clock=0;resetInput()
 if(next!=='fadeOut')say(null,'')
 const movie=next!=='walk'
 $('game').classList.toggle('film',movie)
 $('game').classList.toggle('peace',movie||!battleRoom())
 $('titleScreen').hidden=next!=='title'
 $('skip').hidden=next!=='wake'
 const fading=next==='fadeOut'||next==='loadingArea'||next==='fadeIn'
 $('curtain').style.zIndex=fading?'35':''
 $('curtain').hidden=next!=='wake'&&!fading
 if(next==='wake')$('curtain').style.opacity=1
 $('inspect').hidden=true
 $('journal').hidden=trial
 $('saveGame').hidden=trial
 interior.vault.area={peaceful:!battleRoom()}
 measure()
}
function start(saved){
 unlock()
 polakino.restore(saved)
 meadow.restore(saved)
 canals.restore(saved)
 restoreJournal(saved?.book)
 commission.accepted=saved?.commission===true
 companion.restore(saved?.rojiHp,saved?.leader)
 westBridge.restore(saved?.crystals?.includes('固')===true)
 oldWell.restore(saved)
 if(westBridge.opened)westTalk.depart(saved.well?saved.westTalk:10)
 else westTalk.restore(commission.accepted?saved.westTalk:undefined)
 outskirts.reset(saved?.raksha??0)
 seat=!saved
 if(Array.isArray(saved?.bugs))for(const id of saved.bugs)if(bugSpot(id))clearedBugs.add(id)
 rats.restore(saved)
 placeBug(saved?.area??0)
 if(saved){
  valleySeen=saved.valleySeen===true
  bladeTaken=Array.isArray(saved.crystals)&&saved.crystals.includes('刃')
  stopTaken=saved.area>=7&&saved.crystals?.includes('止')
  if(stopTaken)sealedPath.open()
  if(saved.area===9||saved.area===8&&saved.gateOpen===true)stoneGate.open()
  area=saved.area;seen=saved.seen;faceDir=saved.face
  p.dir=faceDir>4?1:faceDir>0&&faceDir<4?-1:1
  Object.assign(p,{x:saved.x,z:saved.z,hp:saved.hp,heal:saved.heal})
  if(monsters.length>1)rats.focus()
  if(area>=32&&area<=34)meadow.enter()
  if(area===35)polakino.enter(saved)
  if(area===3)absence.restore(saved)
  if(saved.cleared&&area===2){
   enemy.hp=0;clearedBugs.add(2)
   enemy.died=-10
   const d=saved.drop
   if(d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&valid(d.x,d.z,galleryField)){enemy.x=d.x;enemy.z=d.z}
  }
 }
 if(rakshaMap.has(area)){rakshaMap.reset(saved);rakshaMap.prime()}
 setScene(saved?'walk':'wake')
}
function beginWalk(){
 seat=false;bow=0;rise=1
 setScene('walk')
 if(!area)hint('左側をスライドして右へ進む')
}
function cloth(){
 if(!ac)return
 const b=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*Math.sin(pi*i/d.length)**2
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),gain=ac.createGain()
 n.buffer=b;f.type='bandpass';f.frequency.value=1250;gain.gain.value=.16
 n.connect(f).connect(gain).connect(ac.destination);n.start()
}
function inspectPool(){
 if($('inspect').hidden||paused)return
 fadeTo(area,'mirror')
}
// Keep the outgoing scene until the screen is completely black. The incoming
// scene must actually render under the curtain before the reveal can start.
let destination,firstFrame=false,showReflection=false,arrival
function fadeTo(next,mode='walk'){
 if(rojiMusic.track==='office')rojiMusic.stop()
 experience.collectAll()
 $('curtain').style.background=mode==='throughMist'||mode==='returnMist'?'#fff4fc':''
 arrival=mode
 destination=next
 setScene('fadeOut')
 $('curtain').style.opacity=0
}
function areaAssets(id,joined=commission.accepted){
 if(rakshaMap.has(id))return rakshaMap.assets(id)
 return [...baseAreaAssets(id,joined),...landscape.assets(id),...(caveRooms[id]?.props?.assets()??[])]
}
function baseAreaAssets(id,joined){
 if(sceneLights[id]?.deferred&&!bakedMaps[id].src)bakedMaps[id].src=sceneLights[id].baked
 if(id===47)return [bakedMaps[id],...engineRoom.assets()]
 if(id===45||id===46)return [bakedMaps[id]]
 if(id===44)return [bakedMaps[id],...cistern.assets()]
 if(canals.has(id))return [bakedMaps[id],...canals.assets(id)]
 if(id===35)return [bakedMaps[id],...polakino.assets()]
 if(id>=32&&id<=34)return [bakedMaps[id],...absence.travelerAssets()]
 if(laneHomes.has(id))return [bakedMaps[id]]
 if(id===25)return [bakedMaps[id],boundary.asset(),...absence.travelerAssets()]
 if(id===17)return [bakedMaps[id],...absence.travelerAssets()]
 if(id===18||id===20||id===28||id===29||id===30)return [bakedMaps[id]]
 if(id===21)return [bakedMaps[id],sealedPath.seal]
 if(id===16)return [bakedMaps[id],westBridge.guard,sealedPath.seal]
 if(id===11||id===13||id===14)return [bakedMaps[id],highway.atlas]
 if(id!==2&&bugSpot(id,joined))return [bakedMaps[id],shell.image,shell.angles,...(frontMaps[id]?[frontMaps[id]]:[])]
 if(id===8)return [bakedMaps[id],stoneGate.layers]
 if(id===7)return [bakedMaps[id],frontMaps[id],sealedPath.seal]
 if(id===15||id===5||id===6||id===9||id===10||id===12)return [bakedMaps[id]]
 if(frontMaps[id])return [bakedMaps[id],frontMaps[id]]
 if(id===3)return [bakedMaps[3],...absence.assets]
 if(id===0)return [bakedMaps[0],bg]
 if(id===1)return [mirrorFront,bakedMaps[1],...(compareLight?[mirrorBack]:[])]
 return trial?[bg,bat,hurtArt]:[bakedMaps[2],...galleryAssets]
}
async function loadDestination(){
 setScene('loadingArea')
 $('curtain').style.opacity=1
 const assets=areaAssets(destination)
 if(arrival==='stumble'||arrival==='bush')assets.push(tumble.faces)
 if(['commission','mirror','word','gate','stumble','bush'].includes(arrival)){
  const portrait=$('subtitle').querySelector('img')
  if(portrait.getAttribute('src')!==unknownGirl.art)portrait.src=unknownGirl.art
  assets.push(portrait)
 }
 try{
  const loads=[img,views,...assets].map(image=>image.decode())
  if(['valley','chain','office','hillView'].includes(arrival))loads.push(lapiesa.prepare(arrival))
  if(arrival==='commission')loads.push(office.prepare(),companion.prepare(),rojiMusic.prepare('join'))
  if(arrival==='office'||arrival==='commission')loads.push(rojiMusic.prepare('office'))
  if(destination===35||canals.has(destination))loads.push(polakino.prepare())
  if(destination===32||destination===36)loads.push(office.prepareThread())
  await Promise.all(loads)
  if(destination===1)foreground()
 }catch{
  const retry=$('loading')
  retry.textContent='読み込みに失敗しました。タップで再試行'
  retry.style.zIndex=40
  retry.hidden=false
  retry.onclick=()=>{
   retry.hidden=true
   for(const image of assets.concat(img,views))if(!image.naturalWidth)image.src=image.src
   loadDestination()
  }
  return
 }
 // Change the reflection and pose only under a fully opaque curtain.
 lapiesa.show(arrival==='commission'?'office':arrival)
 if(arrival==='commission'||arrival==='office')rojiMusic.play('office')
 if(arrival==='commission')commission.begin()
 if(arrival==='fromOffice'){
  commission.close()
  Object.assign(p,{x:1450,z:765,aimX:0,aimZ:1,speed:0})
  faceDir=0;poseId=0
 }
 if(destination!==area){
  if(area>=32||destination>=32)panX=panY=NaN
  enterArea(destination)
 }
 else if(arrival==='gate')stoneGate.prepare()
 else if(arrival==='word'){
  const dir=enemy.x<240? -1 : enemy.x>3360?1:p.x<=enemy.x?1:-1
  p.x=enemy.x-dir*110;p.z=enemy.z;p.dir=dir;p.aimX=dir;p.aimZ=0;p.speed=0
  faceDir=dir===1?6:2;poseId=0;target=null;carrySword.reset();armed=false
  wordAge=0
 }else if(arrival==='mirror'){
  faceDir=0;poseId=0;p.x=863;p.z=601
  waves.push({u:863,v:649,born:time})
 }else if(showReflection)seen=true
 tumble.prepare(['stumble','bush'].includes(arrival)?arrival:'')
 showReflection=arrival==='mirror'
 firstFrame=false
 setScene('fadeIn')

}
let noticedAt=null
function enterArea(next){
 const previousRoom=caveRooms[area]
 noticedAt=null
 if(rakshaMap.has(area))rakshaMap.leave(next)
 companion.leave()
 area=next
 placeBug(area)
 p.x=210;p.z=635;p.dir=1;p.aimX=1;p.aimZ=0;p.speed=0
 const room=caveRooms[area]
 if(room){
  const [x,z]=room.spawn
  const east=area===4||area===9||area===11||area===12||area===13||area===15||area===28||area===29||area===30
  Object.assign(p,{x,z,aimX:east?1:0,aimZ:east?0:-1})
  if(area===11)highway.reset()
  if(area===13)outskirts.reset()
  if(area===14)outskirts.visit()
  if(arrival==='fromHill')Object.assign(p,{x:420,z:779,dir:1,aimX:1,aimZ:0})
  if(arrival==='fromCanal')Object.assign(p,{x:315,z:879,dir:1,aimX:1,aimZ:0})
  if(area>=32&&area<=34)meadow.enter()
  if(arrival==='returnMist')Object.assign(p,{x:-1760,z:648,dir:1,aimX:1,aimZ:0})
  if(area===34||(area===33&&arrival!=='fromHill')||(area===32&&arrival!=='fromCanal')||(area>=16&&area<=25&&arrival!=='returnMist'))Object.assign(p,{dir:-1,aimX:-1,aimZ:0})
  if(arrival==='backToHill')Object.assign(p,{x:320,z:937,dir:1,aimX:1,aimZ:0})
  if(area===35){
   meadow.arrive()
   polakino.enter()
   Object.assign(p,{x:polakino.seen?1280:1210,z:447,dir:-1,aimX:-1,aimZ:0})
  }
  if(arrival==='fromBazaar')Object.assign(p,{x:410,z:450,dir:1,aimX:1,aimZ:0})
  if(canals.has(area))canals.enter(arrival)
  if(arrival==='fromEngine')Object.assign(p,{x:1410*bendScale,z:301*bendScale,aimX:0,aimZ:1})
  if(arrival==='fromStore')Object.assign(p,{x:142*bendScale,z:382*bendScale,dir:1,aimX:1,aimZ:0})
  if(arrival==='fromBend')Object.assign(p,{x:261,z:302,aimX:0,aimZ:1})
  if(arrival==='fromCistern')Object.assign(p,{x:405*conduitScale,z:397*conduitScale,aimX:1,aimZ:1,dir:1})
  if(arrival==='reunion'){reunion.land(0);reunion.actors(0)}
  if(arrival==='backtrack')Object.assign(p,{x:room.returnSpawn?.[0]??(area===18?408:182),z:room.returnSpawn?.[1]??(area===20?333:635),dir:1,aimX:1,aimZ:0})
  if(arrival==='fromEnd')Object.assign(p,{x:206,z:650,dir:1,aimX:1,aimZ:0})
  if(arrival==='fromWell')Object.assign(p,{x:186,z:630,dir:1,aimX:1,aimZ:0})
  if(arrival==='climb')Object.assign(p,{x:836,z:652,dir:1,aimX:0,aimZ:1})
  if(arrival==='fromWest')Object.assign(p,{x:183,z:650,dir:1,aimX:1,aimZ:0})
  if(arrival==='fromIndustry')Object.assign(p,{x:1450,z:563,dir:-1,aimX:-1,aimZ:1})
  if(arrival==='fromLane')Object.assign(p,{x:1026*sceneLights[28].scale,z:726*sceneLights[28].scale,aimX:0,aimZ:1})
  if(arrival==='fromTower')Object.assign(p,{x:1470*sceneLights[29].scale,z:350*sceneLights[29].scale,dir:-1,aimX:-1,aimZ:1})
  if(arrival==='fromHome')Object.assign(p,previousRoom.doorstep)
  if(arrival==='fromWheat')Object.assign(p,{x:815,z:159,aimX:-1,aimZ:1})
  if(arrival==='fromRaksha')Object.assign(p,rakshaMap.townArrival)
  if(arrival==='downstairs')Object.assign(p,{x:890,z:663,aimX:0,aimZ:1})
  if(arrival==='fromMarket')Object.assign(p,{x:1480,z:789,dir:-1,aimX:-1,aimZ:0})
  if(arrival==='returnFoothill'||arrival==='returnRoad'||arrival==='returnSeam')Object.assign(p,{x:1460,z:658,dir:-1,aimX:-1,aimZ:0})
  if(area===8&&arrival==='returnGate')Object.assign(p,{x:836,z:526,aimZ:1})
  target=null
  k=room.field.scale??.32
 }
 if(area===3){p.z=715;armed=false;carrySword.reset();target=null}
 faceDir=p.aimX<0?2:p.aimX>0?6:p.aimZ>0?0:4
 poseId=0;waves=[];previous=[false,false]
 if(rakshaMap.has(area))rakshaMap.reset(null,arrival)
}
// [show, resume, line, optional animation endpoint]. Hold only the
// cinematic clock while the world and idle poses continue to animate.
function wordBanner(a,start,end,letter,classification=''){
 const banner=$('wordGet')
 banner.hidden=a<start||a>=end
 if(banner.hidden)return
 if(banner.dataset.letter!==letter){
  banner.dataset.letter=letter
  banner.querySelector('div').textContent='《'+letter+'》'
  banner.querySelector('small').textContent=classification?'分類　'+classification:''
 }
 banner.style.opacity=ease((a-start)/.3)*ease((end-a)/.45)
}
const dialogueCues={
 ...oldWell.cues,
 ...reunion.cues,
 bridge:[
  [.1,.26,'困ったなあ……',null,westBridge.soldier],
  [.26,.42,'どうした？',null,office.speaker],
  [.42,.58,'いや、それがさ。さっきまでは普通に通れたんだよ',null,westBridge.soldier],
  [.58,.74,'急にこんなもんが生えてきちまって……',null,westBridge.soldier],
  [.74,.9,'……結晶か',null,office.speaker],[.9,1.1,'あ、これ'],
  [1.1,1.3,'知ってんのか？',null,office.speaker],[1.3,1.5,'うん。洞窟にもあった'],
  [1.5,1.8,'おい、触んな。危ねえぞ',null,office.speaker],[1.8,2,'《解》'],
  [6,6.15,'えっ……！？',null,westBridge.soldier],[6.15,6.3,'…………',null,office.speaker],
  [6.3,6.5,'はい、通れるよ'],[6.5,6.65,'あ、ありがとうな！',null,westBridge.soldier],
  [7.7,7.9,'……お前、今何した？',null,office.speaker],[7.9,8.05,'よくわかんないんだけど……'],
  [8.05,8.2,'わからないことだらけだな',null,office.speaker],
  [8.2,8.35,'だから依頼したんじゃん'],[8.35,8.5,'……ごもっともで',null,office.speaker]
 ],
 office:[[office.pauseAt,office.replyAt,'…………'],[office.replyAt,office.replyAt+.4,'ちけえな']],
 stumble:[[1.61,1.94,'……？'],[2.57,2.78,'えっ']],
 bush:[[3.17,3.62,'…………']],
 gate:[[.18,.45,'これも……'],[6.9,7.3,'……外']],
 unseal:[[1.8,2,'…………ほどく？'],[5.8,6,'……できた'],[6,6.3,'なんで？'],[10,11,'また……']],
 wake:[[4.1,6.4,'ここ... どこ？',4.2],[8.7,10,'…………'],[10,11.5,'私……'],[12.7,15,'……誰だっけ']],
 mirror:[[0,1.65,'……私？'],[3.5,4.9,'…………'],[4.9,7,'知らない顔……']],
 seam:[[0,1.9,'……変なの'],[1.9,4.5,'同じ洞窟……なのかな']],
 word:[[0,1.5,'…………？'],[2,3.5,'文字……？'],[6.6,9,'……私が、出した？',7.15]]
}
function storyClock(dt){
 const cues=dialogueCues[scene]
 if(!cues)return clock+dt
 const active=cues.find(([start,end])=>clock>=start&&clock<end)
 let next=clock+dt
 if(active&&!$('subtitle').hidden){
  if(!say.consume())return Math.min(next,active[3]??active[0])
  next=active[1]
 }
 const line=cues.find(([start,end])=>next>=start&&next<end)
 if(line)say(line[4]??(scene==='office'?office.speaker:tumble.portrait(scene,line[2])),line[2])
 else if(active)say(null,'')
 return next
}
function advanceStory(dt){
 if(trial)return
 clock=storyClock(dt)
 if(canals.update(dt))return
 if(area===35&&(scene==='port'||scene==='breadRide'||scene==='walk')){polakino.update(dt);return}
 if(area===34&&scene==='walk'&&companion.point.x<165){fadeTo(35);return}
 if(area===11){
  highway.update(dt)
  if(scene==='walk'&&companion.point.x<122){fadeTo(10,'returnFoothill');return}
 }
 if(area===11&&scene==='walk'&&companion.point.x>1550){fadeTo(12);return}
 if(area===12&&scene==='walk'&&companion.point.x>1550){fadeTo(13);return}
 if(area===14&&scene==='walk'){
  if(companion.point.z>837){fadeTo(13,'downstairs');return}
  outskirts.update(dt)
  return
 }
 if(scene==='yieldDoor'){outskirts.update(dt);return}
 if(area===15&&scene==='walk'&&companion.point.x<122){fadeTo(13,'fromMarket');return}
 if(area===13&&scene==='walk'){
  if(companion.point.z<614){fadeTo(14);return}
  if(companion.point.x>1550){fadeTo(15);return}
  if(companion.point.x<122){fadeTo(12,'returnSeam');return}
  outskirts.update(dt)
  return
 }
 if(area===12&&scene==='walk'&&companion.point.x<122){fadeTo(11,'returnRoad');return}
 if(scene==='bridge'){time+=dt;westBridge.update(clock);return}
 if(rakshaMap.has(area)&&scene==='walk'){rakshaMap.update(dt);return}
 if((area===28||area===29||area===30)&&scene==='walk'){industry.update();return}
 if((area>=32&&area<=34)&&scene==='walk'){meadow.walk(dt);return}
 if(laneHomes.has(area)&&scene==='walk'){if(companion.point.z>870)fadeTo(29,'fromHome');return}
 if(scene==='passing'||scene==='reunion'){reunion.update(dt);return}
 if(area===25&&scene==='walk'){roadEnd.update(dt);return}
 if(area>=17&&area<=24&&oldWell.update(dt))return
 if(area===16&&scene==='walk'){westBridge.walk();return}
 if(area===10&&scene==='walk'&&commission.accepted&&clearedBugs.has(10)&&!companion.busy&&companion.point.x<122&&!p.melee&&!special&&!p.dodge&&!slidePose&&!p.h){
  carrySword.reset();armed=false
  fadeTo(16);return
 }
 if(area===10&&scene==='walk'&&p.hp&&!companion.busy&&companion.point.x>1550){fadeTo(11);return}
 if(area===3&&(scene==='walk'||scene==='encounter')){
  if(scene==='encounter')time+=dt
  absence.update(dt)
  if(scene==='walk'&&absence.save().stage==='gone'&&p.x>=1930&&p.z<=355)fadeTo(4)
  return
 }
 if(scene==='walk'){
  if(area===9&&ridge.lookout(p.x,p.z)){
   fadeTo(9,valleySeen?'stumble':'valley')
   return
  }
  if(area===9&&p.x<161&&p.z<656){fadeTo(8,'returnGate');return}
  if(area===8&&stoneGate.opened&&p.z<446){fadeTo(9);return}
  if(area===8&&!stoneGate.opened&&Math.abs(p.x-836)<176&&p.z<592){
   fadeTo(8,'gate')
   return
  }
  if(area===7&&!stopTaken&&sealedPath.touches(p.x,p.z)){
   p.dir=p.x>2070?-1:1;faceDir=p.dir>0?6:2
   poseId=0;p.speed=0;armed=false;carrySword.reset()
   setScene('unseal')
   return
  }
  if(caveRooms[area]?.exit?.(companion.point.x,companion.point.z)){fadeTo(area+1);return}
  if(area===2&&enemy.hp&&enemy.alerted)noticedAt??=clock
  const atExit=p.x>=1450
  if(area===2&&!enemy.hp&&!bladeTaken&&t-enemy.died>1.65&&
     Math.hypot(p.x-enemy.x,p.z-enemy.z)<105&&p.hp&&!p.melee&&!p.dodge&&!p.h&&!special&&!slidePose){
   fadeTo(area,'word')
  }else if(area===2&&bladeTaken&&p.x>=3420&&p.z<675&&!p.melee&&!p.dodge&&!p.h&&!special&&!slidePose){
   fadeTo(3)
  }else if(area===0&&atExit){
   fadeTo(1)
  }else if(area===1){
   $('inspect').hidden=seen||Math.abs(p.x-865)>190||p.z>738
   if(!$('inspect').hidden)noticedAt??=clock
   if(!seen&&p.x>1030){p.x=1030;p.z=Math.min(p.z,737);target=null;if($('hint').hidden)hint('水面を調べよう')}
   if(seen&&atExit){faceDir=6;poseId=0;setScene('seam')}
  }
  return
 }
 time+=dt
 const a=clock
 if(scene==='stumble'||scene==='bush'){tumble.update(a);return}
 if(scene==='commission'){commission.update(dt);return}
 if(scene==='chain'){if(lapiesa.ended)fadeTo(9,'office');return}
 if(scene==='office'){
  if(a>=.3&&a-dt<.3)office.hum(ac)
  if(a>=office.replyAt+.8)fadeTo(10,'bush')
  return
 }
 if(scene==='valley'){
  if(lapiesa.ended){valleySeen=true;fadeTo(9,'stumble')}
  return
 }
 if(scene==='gate'){stoneGate.update(a);return}
 if(scene==='unseal'){unravel.update(a);return}
 if(scene==='fadeOut'){
  $('curtain').style.opacity=ease(a/.38)
  if(a>=.38)loadDestination()
 }else if(scene==='loadingArea'){
  return
 }else if(scene==='fadeIn'){
  if(!firstFrame){clock=0;return}
  $('curtain').style.opacity=1-ease(a/.46)
  if(a>=.46){
   if(arrival==='mirror'){
    setScene('mirror')
   }else if(arrival==='word')setScene('word')
   else if(area===35&&!polakino.seen)setScene('port')
   else if(lapiesa.active)setScene(arrival)
   else if(tumble.active)setScene(arrival)
   else if(arrival==='gate')setScene('gate')
   else if(arrival==='reunion')setScene('reunion')
   else if(oldWell.arrive())return
   else if(arrival==='fromOffice'){beginWalk();companion.join()}
   else beginWalk()
   if(area===2&&enemy.hp)hint('攻撃ボタン ／ J で斬る')
  }
 }else if(scene==='wake'){
  if(a>=.45&&a-dt<.45)cloth()
  $('curtain').style.opacity=1-ease((a-.85)/1.7)
  bow=.72*(1-ease((a-2.6)/1.6))
  rise=ease((a-6.4)/1.8)
  seat=rise<1
  if(a>=15)beginWalk()
 }else if(scene==='mirror'){
  if(a>=7)fadeTo(area)
 }else if(scene==='word'){
  wordAge=a
  wordReach=ease((a-3.5)/.8)*(1-ease((a-6.35)/.8))
  wordBanner(a,4.6,6.6,'刃')
  if(a>=6.35)bladeTaken=true
  if(a>=9)fadeTo(area)
 }else if(scene==='seam'){
  if(a>=4.5)fadeTo(2)
 }
}
if(!trial){
 document.getElementById('game').classList.add('story')
 mark=readMark()
 $('resume').disabled=!mark
 const continuing=mark&&!portStart&&!rojiStart
 if(continuing)$('newGame').before($('resume'))
 $('resume').hidden=!mark
 $('bookmarkInfo').textContent=mark?'Lv. '+Growth.progress(mark.book).level+'　／　'+(mark.area>=9?'':'ツギハギの洞窟　・　')+areas[mark.area]:''
 if(portStart){
  $('newGame').textContent=pienoStart?'水源の草原から':'ポラキノ左岸から'
  $('newGame').onclick=()=>{
   start({area:pienoStart?32:35,portSeen:!pienoStart,breadDone:!pienoStart,commission:true,well:{stage:4,reunion:true,boundary:true,steps:54},westTalk:10,
    seen:true,valleySeen:true,gateOpen:true,raksha:2,crystals:['刃','止','固','守'],bugs:[2,4,6,10],x:pienoStart?caveRooms[32].spawn[0]:332,z:pienoStart?caveRooms[32].spawn[1]:452,face:2,hp:100,heal:3})
   if(!pienoStart)hint('左へ進むと水継ぎの市場')
  }
 }else if(rojiStart){
  $('newGame').textContent='ロジ加入から'
  $('newGame').onclick=()=>{
   start({area:13,raksha:2,seen:true,valleySeen:true,gateOpen:true,crystals:['刃','止'],
    bugs:[2,4,6],x:1450,z:765,face:4,hp:100,heal:3})
   fadeTo(13,'commission')
  }
 }else $('newGame').onclick=()=>start()
 $('resume').onclick=()=>start(mark)
 $('saveGame').onclick=saveGame
 $('skip').onclick=beginWalk
 $('inspect').onclick=inspectPool
 addEventListener('keydown',e=>{
  if(!paused&&['Enter','KeyE','Space','KeyJ'].includes(e.code)&&canals.canAdvance()){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)canals.advance();return
  }
  if((scene==='port'||scene==='breadRide')&&!paused&&['Enter','KeyE','Space','KeyJ','KeyA'].includes(e.code)){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)polakino.next()
   return
  }
  if(scene==='commission'&&!paused&&['KeyE','Enter','Space','KeyA'].includes(e.code)){
   e.preventDefault()
   e.stopImmediatePropagation()
   if(!e.repeat)commission.next()
   return
  }
  if((area===13||area===14||caveRooms[area]?.access)&&!paused&&!$('mapExit').hidden&&['KeyE','Enter'].includes(e.code)){
   e.preventDefault()
   e.stopImmediatePropagation()
   if(!e.repeat)outskirts.useExit()
   return
  }
  if(area===11&&!paused&&(scene==='walk'||scene==='streetTalk')&&
    (['KeyE','Enter'].includes(e.code)||scene==='streetTalk'&&e.code==='KeyA')){
   e.preventDefault()
   e.stopImmediatePropagation()
   if(!e.repeat)highway.interact()
   return
  }
  if(scene==='walk'&&!battleRoom()&&['KeyI','KeyJ','KeyK','KeyL','KeyH','Space'].includes(e.code)){e.stopImmediatePropagation();return}
  if(scene!=='walk'){
   if(e.code==='Escape'&&scene==='wake')beginWalk()
   e.stopImmediatePropagation()
  }else if(['KeyE','Enter'].includes(e.code)){
   if(!e.repeat&&!rustle.inspect())inspectPool()
   e.stopImmediatePropagation()
  }
 },true)
}
