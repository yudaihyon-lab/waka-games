import * as THREE from './three.module.min.js';
import {createPaperWorld} from './world3d.js?v=3d01';
(()=>{'use strict';
const $=id=>document.getElementById(id),can=$('world'),R=PaperGirlsRig,base='../paper-girls/assets/',clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,v)=>a+(b-a)*v;
const load=url=>new Promise((res,rej)=>{const im=new Image;im.onload=()=>res(im);im.onerror=()=>rej(Error(url));im.src=url}),mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
let world;
let W=1000,H=540,dpr=1,t=0,started=false,paused=false,rig,art={},camera={x:0,z:0,y:0},sound=true,ac,notice=0,last=0,keys=new Set,stick={x:0,z:0,id:null},jump=false,attack=false,flash=0,fall=0,coins=0,checkpoint=0,done=false,steps=0;
const p={x:0,z:0,y:0,vx:0,vz:0,vy:0,dir:1,face:'side',ground:true,phase:0,land:0,hit:0,hp:3,attack:0};
const floors=[
 {x:7,z:0,w:26,d:7.6,y:0,kind:'town'},
 {x:18,z:0,w:4,d:5.6,y:0,kind:'path',hidden:true},
 {x:23,z:0,w:4.3,d:4.3,y:.28,kind:'meadow'},
 {x:28.5,z:1.0,w:3.7,d:3.0,y:.70,kind:'step'},
 {x:34,z:-.9,w:4.1,d:3.2,y:1.15,kind:'step'},
 {x:39.6,z:.2,w:4.6,d:4.3,y:.80,kind:'check'},
 {x:45.1,z:0,w:3.5,d:3.3,y:1.15,kind:'swing',baseZ:0},
 {x:50.6,z:1.0,w:4.1,d:3.8,y:1.55,kind:'step'},
 {x:57,z:0,w:6.4,d:5.6,y:1.1,kind:'goal'}
];
const seedDefs=[[4,-1.1,0],[12,1.2,0],[28.5,1,.70],[34,-.9,1.15],[50.6,1,1.55]];
let seeds=[],enemies=[],drops=[],fx=[],decor=[],houses=[];const rand=n=>{let v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
function reset(){Object.assign(p,{x:0,z:0,y:0,vx:0,vz:0,vy:0,ground:true,dir:1,face:'side',hp:3,phase:0,land:0,hit:0,attack:0});seeds=seedDefs.map(([x,z,y])=>({x,z,y,taken:false}));enemies=[{x:10,z:.4,y:0,kind:'slime',hp:2},{x:23,z:-.8,y:.28,kind:'mushroom',hp:2}];drops=[];fx=[];fall=coins=checkpoint=0;done=false;camera={x:0,z:0,y:0};show('右へ進んで光の種を集めよう',3);hud()}
function show(s,time=2){$('prompt').textContent=s;notice=time;$('prompt').classList.add('on')}
function hud(){$('hp').textContent='♥'.repeat(p.hp)+'♡'.repeat(3-p.hp);$('coins').textContent='✦ '+seeds.filter(s=>s.taken).length+' / 5　◆ '+coins;$('zone').textContent=p.x<16?'木漏れ日の村':p.x<26?'森への小径':p.x<43?'空中の小径':p.x<54?'揺れる葉の谷':'ひだまりの広場'}
function tone(a,b,d=.13,volume=.045,type='sine'){if(!sound||!ac)return;try{let o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,ac.currentTime);o.frequency.exponentialRampToValueAtTime(b,ac.currentTime+d);g.gain.setValueAtTime(volume,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function unlock(){try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});prepareFootsteps()}catch(e){}}
const footRecording=fetch('../paper-girls-remake/audio/waraji-steps.mp3?v=ash07').then(r=>{if(!r.ok)throw Error('footsteps '+r.status);return r.arrayBuffer()}).catch(()=>null);
let footBuffer=null,footLoading=false,footOrder=[],lastFoot=-1;
function prepareFootsteps(){
 if(!ac||footBuffer||footLoading)return;
 footLoading=true;
 footRecording.then(bytes=>bytes?ac.decodeAudioData(bytes.slice(0)):null).then(buffer=>{footBuffer=buffer}).catch(()=>{}).finally(()=>{footLoading=false});
}
function recordedFootstep(p,landing,wood,stone){
 if(!footBuffer)return false;
 if(!footOrder.length){
  footOrder=Array.from({length:28},(_,i)=>i);
  for(let i=27;i>0;i--){const j=Math.floor(Math.random()*(i+1));[footOrder[i],footOrder[j]]=[footOrder[j],footOrder[i]]}
  if(footOrder[27]===lastFoot)[footOrder[27],footOrder[0]]=[footOrder[0],footOrder[27]];
 }
 const index=lastFoot=footOrder.pop(),offset=index*.29,run=Math.hypot(p.vx,p.vz)>4&&!landing;
 const rate=(run?1.26:landing?.91:1.02)*(.96+Math.random()*.08);
 const length=Math.min(index===22?.248:.255,run?.225:.255);
 const t=ac.currentTime,duration=length/rate,n=ac.createBufferSource(),gain=ac.createGain(),eq=ac.createBiquadFilter();
 n.buffer=footBuffer;n.playbackRate.value=rate;
 // Use the same recorded samples, with a subtle different tone on hard surfaces.
 eq.type='highshelf';eq.frequency.value=1800;eq.gain.value=wood?2.5:stone?3.5:0;
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(landing?.37:run?.29:.24,t+.005);
 gain.gain.setValueAtTime(landing?.37:run?.29:.24,t+duration-.025);gain.gain.linearRampToValueAtTime(.001,t+duration);
 n.connect(eq).connect(gain).connect(ac.destination);n.start(t,offset,length);n.stop(t+duration+.005);
 return true;
}
let footNoise=null;
function footstep(landing=false){
 if(!sound||ac?.state!=='running'||!p)return;
 const wood=false,stone=false;
 if(recordedFootstep(p,landing,wood,stone))return;
 const dur=landing?.12:wood?.075:.09,t=ac.currentTime;
 if(!footNoise||footNoise.sampleRate!==ac.sampleRate){footNoise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.22),ac.sampleRate);const data=footNoise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}
 const n=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
 n.buffer=footNoise;n.playbackRate.value=.91+Math.random()*.2;filter.type='bandpass';filter.frequency.value=wood?1150:stone?1550:820;filter.Q.value=wood?1.1:.6;
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(landing?.23:wood?.17:.16,t+.004);gain.gain.exponentialRampToValueAtTime(.001,t+dur);
 n.connect(filter).connect(gain).connect(ac.destination);n.start(t,Math.random()*.055);n.stop(t+dur+.008);
 if(wood){tone(220+Math.random()*25,95,.065,landing?.11:.075,'triangle');tone(490,280,.035,.023,'sine');}
 else tone(stone?155:110,stone?76:52,landing?.10:.055,landing?.09:.052,'triangle');
}


function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.6);if(world)world.resize(W,H,dpr)}
addEventListener('resize',resize);resize();
function footprint(f){
 if(f.kind==='town')return [[-6,-3.45],[-2,-3.65],[3,-3.5],[8,-3.68],[12,-3.48],[15,-3.15],[18,-2.5],[20,-2.15],[20,2.25],[17,2.83],[14,3.43],[9,3.7],[3,3.68],[-2,3.75],[-6,3.42]];
 const ring=[[-.50,-.26],[-.37,-.46],[-.06,-.50],[.28,-.46],[.46,-.34],[.50,-.06],[.46,.24],[.29,.46],[-.06,.50],[-.37,.41],[-.49,.18]];
 return ring.map(([x,z])=>[f.x+x*f.w,f.z+z*f.d]);
}
function inside(f,x,z){
 if(f.hidden)return false;
 let poly=footprint(f),hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  let [ax,az]=poly[i],[bx,bz]=poly[j];
  if((az>z)!=(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)hit=!hit;
 }
 return hit;
}
function groundPath(){
 const a=[],b=[];for(let x=-6;x<=20;x+=.5){let c=.22*Math.sin(x*.4)+.11*Math.sin(x*1.1),w=1.16+.14*Math.sin(x*.9+1)+.08*Math.sin(x*2.5);a.push([x,c-w]);b.unshift([x,c+w])}
 return a.concat(b);
}
function crop(im,x,y,w,h){let c=mk(w,h);c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);return c}
function createTextures(){
 let a=art.groundAtlas,half=Math.floor(a.width/2);art.grass=crop(a,0,0,half,a.height);art.pathGround=crop(a,half,0,a.width-half,a.height);art.soil=crop(art.terrain,0,76,960,244);
 for(let i=0;i<6;i++)art['prop'+i]=crop(art.props,(i%3)*384,Math.floor(i/3)*384,384,384);
 let h=art.houseAtlas,w=Math.floor(h.width/3),t=Math.floor(h.height/2);for(let j=0;j<2;j++)for(let i=0;i<3;i++)art[(j?'shop':'house')+['Front','Side','Roof'][i]]=crop(h,i*w,j*t,w,t);
}
function setupDecor(){
 houses=[{x:2.3,z:1.95,w:3.7,d:1.65,h:3.1,roof:1.35,img:'house',yaw:.12},{x:9.2,z:1.95,w:3.75,d:1.65,h:3.15,roof:1.38,img:'shop',yaw:-.12}];
 decor=[{x:-4,z:3.3,h:6.8,img:'prop0'},{x:6.2,z:3.4,h:6.4,img:'prop0'},{x:14,z:3.15,h:7.5,img:'prop0'},{x:20,z:3.7,h:7.2,img:'prop0'},{x:-2,z:2.6,h:1.6,img:'prop1'},{x:5,z:2.2,h:1.4,img:'prop5'},{x:7,z:-2.7,h:1.1,img:'prop2'},{x:13,z:-2.8,h:1.4,img:'prop5'},{x:16,z:2.1,h:1.6,img:'prop3'},{x:24,z:1.6,h:1.5,img:'prop5',y:.28},{x:28.9,z:1.7,h:1.3,img:'prop2',y:.70},{x:34.9,z:-.1,h:1.2,img:'prop1',y:1.15},{x:40.1,z:1.4,h:1.3,img:'prop4',y:.8},{x:51.8,z:1.8,h:1.2,img:'prop2',y:1.55},{x:55.2,z:2.6,h:5.4,img:'prop0',y:1.1},{x:59.2,z:2.7,h:4.8,img:'prop0',y:1.1}];
 for(let i=0;i<13;i++){let x=-5+i*1.95,z=-3.33+rand(i+21)*.17;decor.push({x,z,h:.6+rand(i+8)*.55,img:'prop'+(i%3===0?5:i%3===1?2:1)})}for(let i=0;i<12;i++){let x=i*5.2-6,z=6+rand(i+4)*3;decor.push({x,z,h:6+rand(i+7)*4,img:'prop0',y:.2,alpha:.35,ambient:true})}
}
function particles(x,y,z,color,n=14){for(let i=0;i<n;i++)fx.push({x,y,z,vx:(rand(i+t)-.5)*3,vz:(rand(i+t+23)-.5)*3,vy:1.5+rand(i+9)*2.1,life:.6+rand(i)*.3,color})}
function groundAt(x,z){let best=null;for(const f of floors)if(inside(f,x,z)&&(!best||f.y>best.y))best=f;return best}
function recover(){fall++;p.hp=3;p.x=checkpoint?39.6:0;p.z=checkpoint?.2:0;p.y=checkpoint?.8:0;p.vx=p.vz=p.vy=0;p.ground=true;p.hit=0;camera.x=p.x;camera.z=0;camera.y=p.y;flash=.35;show(checkpoint?'チェックポイントから再挑戦！':'もう一度！',1.8);tone(180,50,.22);hud()}
function collideHouse(x,z){return houses.some(h=>{let dx=x-h.x,dz=z-h.z,a=Math.cos(h.yaw),b=Math.sin(h.yaw);return Math.abs(dx*a-dz*b)<h.w/2+.26&&Math.abs(dx*b+dz*a)<h.d/2+.26})}
function step(dt){
 t+=dt;notice-=dt;$('prompt').classList.toggle('on',notice>0);flash=Math.max(0,flash-dt);p.hit=Math.max(0,p.hit-dt);p.attack=Math.max(0,p.attack-dt);p.land=Math.max(0,p.land-dt);
 const swing=floors[6],prior=swing.z,prevOn=groundAt(p.x,p.z);swing.z=Math.sin(t*1.25)*1.15;if(p.ground&&prevOn===swing)p.z+=swing.z-prior;
 let ix=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0)+stick.x,iz=(keys.has('ArrowUp')||keys.has('KeyW')?1:0)-(keys.has('ArrowDown')||keys.has('KeyS')?1:0)+stick.z,m=Math.hypot(ix,iz);if(m>1){ix/=m;iz/=m}let speed=p.attack>0?3.5:7.1;p.vx=lerp(p.vx,ix*speed,Math.min(1,dt*(m?8:12)));p.vz=lerp(p.vz,iz*speed*.58,Math.min(1,dt*(m?8:12)));p.face='side';if(Math.abs(ix)>.12)p.dir=ix>0?1:-1
 const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;if(!collideHouse(nx,p.z))p.x=nx;else p.vx=0;if(!collideHouse(p.x,nz))p.z=nz;else p.vz=0;p.x=clamp(p.x,-5.4,61);p.z=clamp(p.z,-3.35,3.45);
 if(jump&&p.ground){p.vy=9.4;p.ground=false;p.land=0;tone(260,620,.15,.035);particles(p.x,p.y+.1,p.z,'#f1daa6',7)}jump=false;
 let from=p.y,was=p.ground;p.vy-=dt*22;p.y+=p.vy*dt;p.ground=false;let floor=groundAt(p.x,p.z);if(floor&&from>=floor.y-.11&&p.y<=floor.y&&p.vy<=0){p.y=floor.y;p.ground=true;if(!was&&p.vy<-3){p.land=.18;particles(p.x,p.y+.05,p.z,'#e6d2aa',9);footstep(true)}p.vy=0}
 if(p.y<-5){recover();return}
 if(floor?.kind==='check'&&p.ground&&!checkpoint){checkpoint=1;show('チェックポイント！',2);tone(680,1000,.26);particles(p.x,p.y+.8,p.z,'#ffe6a2')}
 if(p.ground&&Math.hypot(p.vx,p.vz)>.65){let old=Math.floor(p.phase*2);p.phase+=dt*(Math.hypot(p.vx,p.vz)>4?2.3:1.5);if(Math.floor(p.phase*2)!==old){footstep();particles(p.x,p.y+.02,p.z,'#e1cfa3',2)}p.phase%=1}
 if(attack&&p.attack<=0){p.attack=.31;tone(420,100,.15,.04,'triangle');for(const e of enemies){if(e.hp>0&&(e.x-p.x)*p.dir>-.22&&Math.abs(e.x-p.x)<2.15&&Math.abs(e.z-p.z)<.95&&Math.abs(e.y-p.y)<1){e.hp--;e.hurt=.2;particles(e.x,e.y+.7,e.z,'#ffd37f',12);tone(180,80,.09,.05,'triangle');if(!e.hp){drops.push({x:e.x,z:e.z,y:e.y});particles(e.x,e.y+.6,e.z,'#f9e4a5',18)}else{let d=Math.max(.1,Math.hypot(e.x-p.x,e.z-p.z));e.x+=(e.x-p.x)/d*.35;e.z+=(e.z-p.z)/d*.35}}}}attack=false;
 for(const e of enemies){if(!e.hp)continue;e.hurt=Math.max(0,(e.hurt||0)-dt);let d=Math.hypot(p.x-e.x,p.z-e.z);if(d<4.8&&d>.38&&Math.abs(e.y-p.y)<1.1){let nx=e.x+(p.x-e.x)/d*dt*1.55,nz=e.z+(p.z-e.z)/d*dt*1.55,fl=groundAt(nx,nz);if(fl&&Math.abs(fl.y-e.y)<.12){e.x=nx;e.z=nz}}if(d<.9&&Math.abs(p.y-e.y)<.8&&!p.hit){p.hp--;p.hit=1;flash=.14;particles(p.x,p.y+.7,p.z,'#f08e75');tone(180,70,.15,.05,'triangle');if(!p.hp)recover()}}
 for(const s of seeds)if(!s.taken&&Math.hypot(p.x-s.x,p.z-s.z)<.86&&Math.abs(p.y-s.y)<1.1){s.taken=true;particles(s.x,s.y+1,s.z,'#ffe7a0',20);tone(740,1240,.2,.05);hud()}
 for(const d of drops)if(!d.taken&&Math.hypot(p.x-d.x,p.z-d.z)<1&&Math.abs(p.y-d.y)<1){d.taken=true;coins+=3;tone(950,1500,.15);hud()}
 for(const q of fx){q.life-=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;q.vy-=dt*5}fx=fx.filter(q=>q.life>0);
 camera.x=lerp(camera.x,p.x,dt*4.7);camera.z=0;let nextY=(floor?floor.y:Math.max(-.1,p.y-1));camera.y=lerp(camera.y,nextY,dt*2.4);
 if(p.x>17&&p.x<21&&!steps){steps=1;show('ここからアスレ！ 右へジャンプ',3)}if(p.x>40&&p.x<43&&steps===1){steps=2;show('揺れる島を渡ろう',3)}
 if(floor?.kind==='goal'&&p.ground&&p.x>57.4&&!done){done=true;paused=true;show('ゴール！',3);tone(523,784,.24);$('cover').hidden=false;$('cover').querySelector('.panel').innerHTML='<small>木漏れ日の小径</small><h1>ゴール！</h1><p>光の種 '+seeds.filter(s=>s.taken).length+' / 5　　落下 '+fall+' 回<br>獲得 '+coins+' リント（試作）</p><div class="row"><button id="again">もう一度</button><button class="secondary" id="explore">もっと歩く</button></div><a href="../paper-girls-remake/">横スクロール版へ</a>';$('again').onclick=begin;$('explore').onclick=()=>{paused=false;$('cover').hidden=true}}
 hud();
}
function draw(){if(world)world.draw({p,t,camera,seeds,enemies,drops,fx,flash})}
function loop(now){let dt=clamp((now-last)/1000||.016,0,.15);last=now;if(started&&!paused){let n=Math.ceil(dt/.025);for(let i=0;i<n&&!paused;i++)step(dt/n)}if(rig)draw();requestAnimationFrame(loop)}
function begin(){unlock();steps=0;reset();started=true;paused=false;$('cover').hidden=true}
function inputReset(){keys.clear();stick.id=null;stick.x=stick.z=0;$('joy').style.display='none';jump=attack=false}
addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(!e.repeat){if(e.code==='Space')jump=true;if(e.code==='KeyJ')attack=true}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',inputReset);
let sx,sy;can.addEventListener('pointerdown',e=>{if(!started||paused||stick.id!==null||e.clientX>W*.68)return;e.preventDefault();stick.id=e.pointerId;sx=e.clientX;sy=e.clientY;can.setPointerCapture(e.pointerId);$('joy').style.display='block';$('joy').style.left=sx+'px';$('joy').style.top=sy+'px';$('joy').firstElementChild.style.transform='translate(-50%,-50%)'});can.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;let dx=e.clientX-sx,dy=e.clientY-sy,m=Math.max(1,Math.hypot(dx,dy)/42);stick.x=dx/m/42;stick.z=-dy/m/42;$('joy').firstElementChild.style.transform='translate(calc(-50% + '+dx/m+'px),calc(-50% + '+dy/m+'px))'});for(const event of ['pointerup','pointercancel','lostpointercapture'])can.addEventListener(event,e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.z=0;$('joy').style.display='none'}});
$('jump').onpointerdown=e=>{e.preventDefault();jump=true};$('attack').onpointerdown=e=>{e.preventDefault();attack=true};$('reset').onclick=()=>{if(rig)begin()};$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'音 ON':'音 OFF';if(sound)unlock()};$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){}};document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'解除':'全画面';inputReset()});
(async()=>{try{let [rs,bg,terrain,props,slime,mushroom]=await Promise.all([R.load([PAPER_GIRLS[0]],load,mk,base.slice(0,-1)),load(base+'campaign/forest_stage.webp'),load(base+'campaign/forest_terrain.webp'),load('../paper-girls-remake/art/forest-props.webp'),load(base+'campaign/enemy_slime.webp'),load(base+'campaign/enemy_mushroom.webp')]);rig=rs[0];Object.assign(art,{bg,terrain,props,slime,mushroom});try{art.houseAtlas=await load('house-textures.webp?v=depth02')}catch(e){console.warn('house textures fallback')}try{art.groundAtlas=await load('ground-materials.webp?v=side02')}catch(e){console.warn('ground texture fallback')}createTextures();setupDecor();reset();world=createPaperWorld(THREE,can,art,rig,R,{floors,houses,decor,footprint,groundPath,groundAt,rand});world.resize(W,H,dpr);$('start').disabled=false;$('start').textContent='冒険を始める';$('start').onclick=begin;requestAnimationFrame(loop)}catch(e){$('start').textContent='3Dの読み込み失敗';$('cover').querySelector('p').textContent='WebGL対応ブラウザで開いてください。横スクロール版も遊べます。';console.error(e)}})();
})();
