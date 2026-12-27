'use strict';
const $=q=>document.querySelector(q),cv=$('canvas'),c=cv.getContext('2d'),H=cv.height,
 mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),
 img=src=>new Promise((yes,no)=>{let a=new Image;a.onload=()=>yes(a);a.onerror=()=>no(Error(src));a.src=src}),
 R=PaperGirlsRig,act=mk(480,420),g=act.getContext('2d'),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),
 key=new Set(),note=$('#note'),hint=$('#hint'),stick=$('#stick'),sound=$('#sound');
let W=cv.width;
let bg,rig,x=942,y=619,cam=238,face=1,phase=0,time=0,speed=0,read=false,drag=null,current=null;
let packedCrane=false;
const spots=[
 [289,'ベッド','毛布の下に枕を二つ。……うん、私そっくり。<br>朝まで寝返りは、がまんしてね。'],
 [652,'折り鶴','初めて、お父さまに手紙を届けた鶴。<br>……きみも行く？　胸のポケット、空いてるよ。'],
 [1046,'月を見上げる','紙を47回折ったら、月まで届くんだって。<br>……あんなに細くなっても、届くよね。'],
 [1462,'置き手紙','「家族を助ける方法を探しに、月へ行ってきます。<br>お父さまと姉さまたちをお願いします。<br>必ず帰ります。　アッシュ」'],
 [1823,'扉','机の上に、置き手紙を残していこう。']
];
const steps=new Audio('../paper-girls-remake/audio/waraji-steps.mp3');steps.loop=true;steps.volume=1;
let audioOn=false;
sound.onclick=async()=>{if(audioOn){hallSound.mute();steps.pause();audioOn=false}else{hallSound.init(steps);steps.volume=1;try{await steps.play();audioOn=true}catch{return}}sound.textContent=audioOn?'音あり':'音なし'};
function interact(){
 if(Descent.active){Descent.action();return}
 if(East.active){East.action();return}
 if(hall){hallAction();return}
 if(!note.hidden){note.hidden=true;return}
 if(!current)return;
 let [id,label,line]=current;
 if(id===652){
  if(packedCrane)line='胸のポケットから、くしゃくしゃの羽がのぞいてる。<br>……そこなら、景色も見えるね。';
  packedCrane=true
 }
 if(id===1462)read=true;
 let leave=id===1823&&read;
 if(leave){
  if(Journey.home){East.resumeTown({x:95,hour:adventureTime.read().hour,dayIndex:adventureTime.read().dayIndex});return}
  enterHall();return
 }
 $('#note small').textContent=label;$('#note p').innerHTML=line;
 $('#next').hidden=true;$('#note span').textContent='閉じる';note.hidden=false;key.clear();release()
}
hint.onclick=()=>{if(!Journal.busy&&note.hidden)interact()};note.onclick=e=>{if(!e.target.closest('a'))interact()};
onkeydown=e=>{
 if(Opening.active){Opening.input(e);return}
 if(window.Journey?.active){
  if(Journal.busy&&['KeyI','Escape'].includes(e.code)&&!e.repeat)Journal.open();
  return
 }
 if(e.repeat)return;
 if(East.active&&East.lesson){
  if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))key.add(e.code);
  if(e.code==='KeyI'&&!$('#otsu'))East.action();
  if(!$('#otsu')||!['Tab','Enter','Space'].includes(e.code))e.preventDefault();
  return
 }
 if(e.code==='KeyI'||Journal.busy&&e.code==='Escape'){e.preventDefault();Journal.open();return}
 if(Journal.busy)return;
 if(Bakery.busy){e.preventDefault();if(e.code==='Escape')Bakery.close();else if(['Enter','Space','KeyE'].includes(e.code))Bakery.action();return}
 if(Descent.active&&e.code==='KeyJ'&&note.hidden){e.preventDefault();Descent.action(true);return}
 if(East.active&&East.key(e))return;
 if(e.code==='Escape'){if(!hall&&!East.active)note.hidden=true;return}
 if(['KeyE','KeyJ','Space','Enter'].includes(e.code)){e.preventDefault(); if(!note.hidden&&!$('#next').hidden&&e.code==='Enter')$('#next').click();else interact();return}
 if(note.hidden)key.add(e.code)
};
onkeyup=e=>key.delete(e.code);
function release(){drag=null;stick.hidden=true}
let activated=false;
function enableFirst(e){
 if(activated)return;
 activated=true;
 if(e.target===sound||audioOn)return;
 // A touch starts before some mobile browsers grant audio playback.
 if(e.pointerType==='touch'){
  addEventListener('pointerup',up=>{
   if(up.target!==sound&&!audioOn&&!Journey.active)sound.click()
  },{capture:true,once:true})
 }else sound.click()
}
addEventListener('keydown',enableFirst,{capture:true,once:true});
addEventListener('pointerdown',enableFirst,{capture:true,once:true});
onblur=()=>{key.clear();release();hallSound.walking(false)};

cv.onpointerdown=e=>{if(drag||Journal.busy)return;cv.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:0,b:0};stick.hidden=false;stick.style.left=e.offsetX+'px';stick.style.top=e.offsetY+'px'};
cv.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let r=AshWalk.radius(cv.clientWidth);drag.a=(e.clientX-drag.x)/r;drag.b=(e.clientY-drag.y)/r;let f=r*.65/Math.max(1,Math.hypot(drag.a,drag.b));$('#stick b').style.transform='translate('+drag.a*f+'px,'+drag.b*f+'px)'};
cv.onlostpointercapture=e=>{if(e.pointerId===drag?.id)release()};
const stage=$('main');
const anchors={289:[289,405],652:[652,392],1046:[1046,392],1462:[1502,333],1823:[1830,340]};
function cameraCrop(){
 const f=stage.dataset.camera==='stairs'?.3:stage.dataset.camera==='dialog'?.4:.9;
 return Math.max(0,H-stage.clientHeight*W/stage.clientWidth)*f
}
function fitScene(){
 // A wider field of view reveals more of the painted scene without stretching Ash.
 const limit=Descent.active?(Descent.street&&!Bakery.inside?2376:1408):East.active?2160:1984;
 const width=clamp(Math.round(H*stage.clientWidth/stage.clientHeight),1408,limit);
 if(width!==W){
  W=cv.width=width;
  if(Descent.active)Descent.reframe();
  else if(East.active)cam=East.camera();
  else cam=clamp(x-W*(hall?.4:.5),0,(hall?3968:1984)-W)
 }
}
function layoutHint(){
 const camera=Descent.active&&!Descent.street?'stairs':East.active&&East.dialog?'dialog':'walk';
 if(stage.dataset.camera!==camera)stage.dataset.camera=camera;
 if(hint.hidden)return;
 let pos=null;
 if(Descent.active)pos=Descent.focus;
 else if(!East.active){
  if(hall)pos=[(hiddenAt??curtain()??92)-cam,424];
  else if(current){const [u,v]=anchors[current[0]];pos=[u-cam,v]}
 }
 if(!pos){
  if(hint.classList.contains('float')){hint.classList.remove('float');hint.style.cssText='left:88%;bottom:12%'}
  return
 }
 hint.classList.add('float');
 const width=stage.clientWidth,height=stage.clientHeight,z=width/W;
 const half=hint.offsetWidth/2,u=pos[0]*z,left=clamp(u,half+10,width-half-10);
 const top=clamp((pos[1]-cameraCrop())*z-13,hint.offsetHeight+Math.min(60,height*.19),height-52);
 hint.style.left=left+'px';hint.style.top=top+'px';
 hint.style.setProperty('--tip',clamp(half+u-left,16,half*2-16)+'px')
}
function update(dt){
 const oldX=x,oldY=y;
 fitScene();simulate(dt);fitScene();layoutHint();
 const dist=Math.hypot(x-oldX,y-oldY);
 const moving=!Journey.active&&audioOn&&dist>.01&&dist<50&&note.hidden&&!StreetLife.busy&&!Bakery.busy&&!Journal.busy&&!(hall&&!East.active&&!Descent.active&&hiddenAt!==null);
 hallSound.walking(moving,Descent.active&&Descent.street?(Bakery.inside?.45:.16):.88)
}
function stepAsh(dt,motion,distance){
 const moving=distance>.005;
 if(Math.abs(motion.x)>.15&&moving)face=Math.sign(motion.x);
 ({speed,phase}=AshWalk.advance(dt,speed,phase,motion,moving))
}
function simulate(dt){
 const clock=$('#townClock');
 clock.hidden=Journal.busy||!note.hidden||StreetLife.busy||Bakery.busy||$('#bookBtn').hidden;
 if(Journal.busy)return;
 const day=adventureTime.read().dayIndex;
 if(note.hidden&&!StreetLife.busy&&!Bakery.busy)adventureTime.tick(dt);
 const state=adventureTime.read();
 if(!clock.hidden)WorldTime.showDate(clock,state,day!==state.dayIndex);
 if(Descent.active){time+=dt;Descent.update(dt);return}
 if(East.active){time+=dt;East.update(dt);return}
 if(hall){hallUpdate(dt);return}
 time+=dt;
 const motion=AshWalk.input(key,drag),px=x,py=y;
 if(note.hidden){
  x=clamp(x+dt*motion.x*motion.v,95,1890);
  y=clamp(y+dt*motion.z*motion.v*.48,565,704)
 }
 stepAsh(dt,motion,Math.hypot(x-px,y-py));
 cam+=(clamp(x-W/2,0,1984-W)-cam)*(1-Math.exp(-dt*6));
 current=spots.find(s=>Math.abs(s[0]-x)<155);
 hint.hidden=!current;
 if(current)hint.textContent=(matchMedia('(pointer:coarse)').matches?'':'E　')+current[1]+(current[0]===1823&&read?'を開ける':'');
}
function glow(ctx,x,y,w,h,rgb,alpha){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);let f=ctx.createRadialGradient(0,0,0,0,0,1);
 f.addColorStop(0,'rgba('+rgb+','+alpha+')');f.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=f;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
let simpleRoom=false;
function roomQuality(){
 let setting;
 try{setting=localStorage.getItem('origami-quality')}catch{}
 simpleRoom=setting==='軽量'||(setting!=='高画質'&&matchMedia('(pointer:coarse)').matches);
 SceneLight.setCompact(simpleRoom)
}
roomQuality();
const castleMoonPhase=.92;
function draw(){
 if(Descent.active){Descent.draw();return}
 if(East.active){East.draw();return}
 if(hall){hallDraw();return}
 c.save();c.translate(-cam,0);c.drawImage(bg,0,0,1984,792);
 // Only the sky and distant rooftops move inside the stone reveal.
 c.save();c.beginPath();c.moveTo(894,462);c.lineTo(894,241);c.lineTo(955,104);
 c.bezierCurveTo(990,66,1070,61,1122,94);c.lineTo(1189,246);c.lineTo(1189,462);c.clip();
 const skyX=855+(cam-288)*.098;
 c.drawImage(bg,891,68,301,397,skyX,42,375,424);
 c.translate(skyX,42);c.scale(375/301,424/397);
 WorldTime.drawMoon(c,168,115,66,castleMoonPhase,{glow:false});c.restore();
 const pulse=.91+.055*Math.sin(time*9)+.04*Math.sin(time*17),cool='165,208,255',warm='255,145,53';
 c.save();c.globalCompositeOperation='lighter';
 glow(c,1038,469,319,302,cool,.12);glow(c,1035,614,316,84,cool,.22);
 for(let [lx,ly] of [[1544,298],[97,390]]){
  glow(c,lx,ly,171,208,warm,.33*pulse);glow(c,lx,ly,26,40,'255,201,91',.39*pulse);
  glow(c,lx,586,225,97,warm,.19*pulse)
 }
 for(let i=0;i<70;i++){
  let dx=790+(i*103%520)+13*Math.sin(time*.58+i),dy=517-(i*137+time*(6+i%9))%412;
  c.fillStyle='rgba(255,238,183,'+(.23+.22*Math.sin(time*1.7+i))+')';c.beginPath();c.arc(dx,dy,1+i%3*.36,0,7);c.fill()
 }
 c.restore();
 let s=.57+(y-620)*.00073;
 g.clearRect(0,0,480,420);
 R.draw(g,rig,{x:240,y:400,dir:face,scale:s,phase,mode:AshWalk.mode(speed),speed,idleTime:time});
 let src=act, moon=Math.exp(-(((x-1040)/197)**2)),lamp=x<650?97:1544,fire=pulse*Math.exp(-(((x-lamp)/196)**2));
 let dx=(x-1040)*moon+(x-lamp)*fire;
 c.save();c.translate(x,y);c.transform(1,0,-dx*.003,-.19-.18*moon,0,0);c.globalAlpha=.21+.17*moon;c.filter=simpleRoom?'brightness(0)':'brightness(0) blur(5px)';c.drawImage(src,-240,-400);c.restore();
 glow(c,x,y,78,13,'41,14,27',.63);
 if(!simpleRoom){edge.clearRect(0,0,480,420);
 edge.globalCompositeOperation='source-over';edge.drawImage(act,0,0);
 edge.globalCompositeOperation='destination-out';edge.drawImage(act,dx*.06,6);
 edge.globalCompositeOperation='source-in';edge.fillStyle=moon>fire?'#ceeaff':'#ffbd64';edge.fillRect(0,0,480,420)}
 g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(26,23,71,.16)';g.fillRect(0,0,480,420);
 glow(g,240,183,190,223,cool,.22*moon);glow(g,240+(lamp-x)*.53,255,160,187,warm,.31*fire);g.restore();
 if(!simpleRoom){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.36*moon+.22*fire;
 c.filter='brightness(1.65) blur(2px)';c.drawImage(act,x-240-dx*.035,y-404);c.restore()}
 c.drawImage(act,x-240,y-400);
 if(!simpleRoom){c.globalCompositeOperation='lighter';c.globalAlpha=.58*moon+.67*fire;c.drawImage(rim,x-240,y-400);c.globalAlpha=1}
 // Pools of moonlight continue through the dust in front of the character.
 for(const [a,b,w] of [[920,765,109],[1022,955,133],[1136,1153,65]]){
  c.save();c.transform(1,0,(b-a)/407,1,a,234);
  let band=c.createLinearGradient(-w,0,w,0);
  for(const [u,k] of [[0,0],[.31,.038],[.48,.078],[.66,.04],[1,0]])band.addColorStop(u,'rgba(156,195,255,'+k+')');
  c.fillStyle=band;c.fillRect(-w,0,w*2,400);c.restore()
 }
 c.restore();
 let shade=c.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#0d0c2559');shade.addColorStop(.28,'#170f2700');shade.addColorStop(.78,'#28132a00');shade.addColorStop(1,'#100a20de');c.fillStyle=shade;c.fillRect(0,0,W,H);
 c.drawImage(front,-cam*1.29,0)
}
const rim=mk(480,420),edge=rim.getContext("2d");
const front=mk(2180,792);
function foreground(){
 const f=front.getContext('2d');f.filter='blur(4px)';
 for(let [x,y] of [[-15,669],[1910,647],[485,777],[1500,768]]){
  f.save();f.translate(x,y);f.rotate(-.05);
  for(let i=0;i<3;i++){
   f.fillStyle=['#451e2a','#132332','#5e2b25'][i];f.fillRect(0,0,252,39);f.fillStyle='#b88c55';f.fillRect(9,6,225,25);
   f.fillStyle='#45272a';f.fillRect(0,0,34,39);f.translate(12,39)
  }
  f.restore()
 }
 for(let [x,y] of [[275,764],[1287,803],[1813,779],[2140,725]]){
  for(let i=0;i<14;i++){
   f.save();f.translate(x,y);f.rotate(Math.sin(i*32)*1.25);
   f.fillStyle=['#16242c','#222e31','#3d4132'][i%3];f.beginPath();f.ellipse(0,-50,16,36+i%6*9,0,0,7);f.fill();f.restore()
  }
 }
}
// Either the room art or the deferred journal script may finish first.
function prepareTitle(){
 if(!rig||!window.journalLoaded)return;
 Journal.ready();
 if(location.hash==="#east")East.enter();
 Opening.ready()
}
Promise.all([East.load(),img('room-fast.webp'),img('hall-fast.webp'),img('guard-fast.webp'),img('captain-fast.webp'),img('rookie-fast.webp'),R.load([PAPER_GIRLS[0]],img,mk,'../paper-girls/assets')]).then(([,b,hallArt,guardArt,cap,rook,list])=>{
 Watch.portrait('captain',cap);Watch.portrait('rookie',rook);
 // The hall, east wing and staircase all sample this same painted window.
 corridor=mk(hallArt.width,hallArt.height);
 const hallContext=corridor.getContext('2d');
 hallContext.drawImage(hallArt,0,0);
 const paintHallMoon=()=>WorldTime.drawMoon(hallContext,991.5,97.5,43,castleMoonPhase,{glow:false});
 paintHallMoon();
 WorldTime.moonReady(paintHallMoon);
 guard=guardArt;
 bg=b;rig=list[0];foreground();prepareTitle();let last=performance.now();
 let wasAway=false;
 function frame(now){
  if(East.active&&East.choosing){last=now;requestAnimationFrame(frame);return}
  if(document.hidden||!window.Journey||window.Journey.active){wasAway=true;last=now;requestAnimationFrame(frame);return}
  if(wasAway){roomQuality();wasAway=false}
  if(now-last<15){requestAnimationFrame(frame);return}
  let dt=clamp((now-last)/1000,0,.05);last=now;if(!Opening.active&&!window.Journey?.active){update(dt);draw()}requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
}).catch(e=>{Opening.error();$('footer').textContent='読み込みエラー '+e.message})
let hall=false,corridor,guard,guards=[],hiddenAt=null,caught=null,deadline=0,cleared=false;
const curtains=[458,1524,2442,3508],roomTitle=$('header').innerHTML,roomHelp=$('footer').textContent;
function enterHall(){
 Journal.hideResume();hall=true;hiddenAt=caught=null;cleared=false;x=110;y=686;cam=0;face=1;speed=phase=0;
 note.hidden=true;key.clear();release();
 $('header').innerHTML='<small>月見城　夜の廊下</small>門兵に見つからず右へ';
 $('footer').textContent=''
 guards=[[235,1260,1190,125,'captain'],[1270,2180,2020,137,'rookie'],[2170,3690,3200,144,'captain']].map(([left,right,x,v,id])=>({left,right,x,v,dir:-1,phase:0,delay:left===235?0:left===1270?7.5:13.2,wait:0,walk:0,notice:0,skin:Watch.make(guard,id)}))
}
function returnRoom(){
 hall=false;hint.removeAttribute('style');hiddenAt=caught=null;note.hidden=true;release();key.clear();x=1665;y=615;face=-1;cam=1984-W;speed=0;
 $('header').innerHTML=roomTitle;$('footer').textContent=roomHelp
}
function curtain(){return curtains.find(a=>Math.abs(a-x)<116)}
function hallAction(){
 if(caught)return;
 if(cleared){returnRoom();return}
 if(hiddenAt!==null){hiddenAt=null;y=632;return}
 if(x<155){returnRoom();return}
 let a=curtain();if(a!==undefined){hiddenAt=a;x=a;y=584;speed=0}
}
function hallUpdate(dt){
 time+=dt;
 if(caught||cleared){
  hallSound.walking(false);if(caught&&time>deadline)returnRoom();return
 }
 const motion=AshWalk.input(key,drag),b=motion.z;
 if(hiddenAt!==null&&b>.45)hallAction();
 if(hiddenAt===null&&b<-.45&&curtain()!==undefined)hallAction();
 const old=x,oldY=y;
 if(hiddenAt===null){
  x=clamp(x+dt*motion.x*motion.v,88,3880);
  y=clamp(y+dt*b*motion.v*.48,622,730)
 }
 stepAsh(dt,motion,Math.hypot(x-old,y-oldY));
 cam+=(clamp(x-W*.4,0,3968-W)-cam)*(1-Math.exp(-dt*7));
 hint.hidden=false;
 hint.textContent=hiddenAt!==null?'隠れ中　・　出る':curtain()!==undefined?'カーテンに隠れる':x<155?'部屋に戻る':'';
 hint.hidden=!hint.textContent;

 for(let u of guards){
  if(u.delay>0){u.delay-=dt}else
  if(u.wait>0){u.wait-=dt;if(u.wait<=0)u.dir*=-1}
  else{
   u.x+=dt*u.dir*u.v;const prev=u.phase;u.phase+=dt*u.v/37;
   if(audioOn&&Math.floor((prev+Math.PI/2)/Math.PI)!==Math.floor((u.phase+Math.PI/2)/Math.PI))hallSound.foot(u.x-x);
   if(u.x<=u.left||u.x>=u.right){u.x=clamp(u.x,u.left,u.right);u.wait=.82}
  }
  u.walk+=((u.wait>0||u.delay>0?0:1)-u.walk)*Math.min(1,dt*12);
  let d=(x-u.x)*u.dir;
  let seen=hiddenAt===null&&x>180&&d> -48&&d<356;
  u.notice=seen?u.notice+dt:0;
  if(u.notice>.24){
   caught=u;deadline=time+1.55;hint.hidden=true;hallSound.walking(false);
   $('footer').textContent='「姫さま！　こんな夜更けにどちらへ？」　　部屋に戻されます';break
  }
 }
 if(x>=3840&&!caught){cleared=true;East.enter()}
}
function hallDraw(){
 c.save();c.translate(-cam,0);
 for(let pos of [0,1984])c.drawImage(corridor,pos,0,1984,792);
 for(let u of guards){
  c.save();c.translate(u.x,662);c.scale(u.dir,1);
  let beam=c.createLinearGradient(48,0,365,0);
  beam.addColorStop(0,'rgba(255,206,102,.32)');beam.addColorStop(1,'rgba(255,204,71,.04)');
  c.fillStyle=beam;c.beginPath();c.moveTo(65,-94);c.lineTo(355,-44);c.quadraticCurveTo(384,16,355,70);c.lineTo(65,20);c.fill();
  glow(c,209,20,180,48,'255,190,70',.29);c.restore()
 }
 const hallLight=SceneLight.hall(c,cam,W,time,[]);
 function ash(){
  if(hiddenAt!==null){
   glow(c,x,591,141,33,'254,215,127',.32);
   c.fillStyle='#ffebaa';c.font='bold 25px serif';c.textAlign='center';c.fillText('◆',x,373);return
  }
  glow(c,x,y,66,12,'20,13,36',.69);
  SceneLight.actor(c,x,y,hallLight(x),c=>R.draw(c,rig,{x,y,dir:face,scale:.53+(y-660)*.0005,phase,mode:AshWalk.mode(speed),speed,idleTime:time}))
 }
 if(y<=662)ash();
 for(let u of guards)if(Math.abs(u.x-cam-W/2)<W/2+230)SceneLight.actor(c,u.x,662,hallLight(u.x),c=>Watch.paint(c,guard,u,time,caught===u));
 if(y>662)ash();
 c.restore();
 let f=c.createLinearGradient(0,0,0,H);f.addColorStop(0,'#09091c88');f.addColorStop(.24,'#09091c00');f.addColorStop(.89,'#09091c00');f.addColorStop(1,'#09091cee');c.fillStyle=f;c.fillRect(0,0,W,H);
 if(caught){c.fillStyle='rgba(24,12,35,'+clamp(1-(deadline-time)*1.5,0,1)+')';c.fillRect(0,0,W,H)}
}



// Keep the whole document in fullscreen, including the touch controls and overlays.
(()=>{
 const root=displayDoc.documentElement,btn=$('#fullView'),info=$('#screenInfo');
 const active=()=>!!(displayDoc.fullscreenElement||displayDoc.webkitFullscreenElement);
 function refresh(){
  btn.textContent=active()?'戻す':'全画面';
  btn.setAttribute('aria-label',active()?'全画面を終了':'全画面表示');
  info.hidden=true;release();key.clear()
 }
 function unsupported(){
  info.textContent='このブラウザでは全画面にできません。ブラウザのメニューからお試しください。';
  info.hidden=false;setTimeout(()=>info.hidden=true,4500)
 }
 btn.onclick=async()=>{
  try{
   if(active())await (displayDoc.exitFullscreen||displayDoc.webkitExitFullscreen).call(displayDoc);
   else if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
   else if(root.webkitRequestFullscreen)root.webkitRequestFullscreen();
   else unsupported()
  }catch{unsupported()}
 };
 for(const event of ['fullscreenchange','webkitfullscreenchange'])displayDoc.addEventListener(event,refresh);
 displayDoc.addEventListener('fullscreenerror',unsupported)
})();
