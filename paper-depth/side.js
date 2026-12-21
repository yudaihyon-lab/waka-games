(()=>{'use strict';
const $=id=>document.getElementById(id),can=$('world'),ctx=can.getContext('2d'),R=PaperGirlsRig,base='../paper-girls/assets/',clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,v)=>a+(b-a)*v;
const load=url=>new Promise((res,rej)=>{const im=new Image;im.onload=()=>res(im);im.onerror=()=>rej(Error(url));im.src=url}),mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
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


function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.6);can.width=Math.round(W*dpr);can.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
// Shallow orthographic stage: horizontal movement never changes character scale.
const unit=()=>Math.min(H*.142,W*.17);
function project(x,y,z){const u=unit();return {x:W*.39+(x-camera.x+z*.23)*u,y:H*.70-((y-camera.y)+z*.47)*u,s:u,depth:20+z}}
function polygon(points,fill,stroke,width=1){if(points.some(q=>q.depth<.7))return;ctx.beginPath();points.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function quad(x,z,w,d,y){return [project(x-w/2,y,z-d/2),project(x+w/2,y,z-d/2),project(x+w/2,y,z+d/2),project(x-w/2,y,z+d/2)]}
function tri(im,a,b,c,u,v,w){if([a,b,c].some(q=>q.depth<.7))return;let den=u.x*(v.y-w.y)+v.x*(w.y-u.y)+w.x*(u.y-v.y);if(!den)return;const coeff=k=>[(a[k]*(v.y-w.y)+b[k]*(w.y-u.y)+c[k]*(u.y-v.y))/den,(a[k]*(w.x-v.x)+b[k]*(u.x-w.x)+c[k]*(v.x-u.x))/den,(a[k]*(v.x*w.y-w.x*v.y)+b[k]*(w.x*u.y-u.x*w.y)+c[k]*(u.x*v.y-v.x*u.y))/den];let X=coeff('x'),Y=coeff('y');ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();ctx.clip();ctx.transform(X[0],Y[0],X[1],Y[1],X[2],Y[2]);ctx.drawImage(im,0,0);ctx.restore()}
function texture(im,q){if(q.every(a=>a.x<-5)||q.every(a=>a.x>W+5)||q.every(a=>a.y<-5)||q.every(a=>a.y>H+5))return;let a={x:0,y:im.height},b={x:im.width,y:im.height},c={x:im.width,y:0},d={x:0,y:0};tri(im,q[0],q[1],q[2],a,b,c);tri(im,q[0],q[2],q[3],a,c,d)}
function ellipse(x,y,z,rx,rz,col){let q=project(x,y,z);if(q.depth<.8)return;ctx.beginPath();ctx.ellipse(q.x,q.y,Math.max(1,rx*q.s),Math.max(1,rz*q.s*.47),0,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
function shadow(x,y,z,r=.7){ellipse(x,y+.015,z,r,r,'#25351f60')}
// A single continuous village bank plus irregular natural islands. All rendering
// and collision use the same world-space footprint (not the old boxes).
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
function clipPoly(q){ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.clip()}
function groundMaterial(im,pts,y,tile){
 const o=project(0,y,0),u=unit();ctx.save();clipPoly(pts.map(([x,z])=>project(x,y,z)));
 ctx.transform(u,0,u*.23,-u*.47,o.x,o.y);
 const pat=ctx.createPattern(im,'repeat');pat.setTransform(new DOMMatrix().scale(tile/im.width,tile/im.height));ctx.fillStyle=pat;
 const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);ctx.fillRect(Math.min(...xs)-.1,Math.min(...zs)-.1,Math.max(...xs)-Math.min(...xs)+.2,Math.max(...zs)-Math.min(...zs)+.2);ctx.restore();
}
function groundPath(){
 const a=[],b=[];for(let x=-6;x<=20;x+=.5){let c=.22*Math.sin(x*.4)+.11*Math.sin(x*1.1),w=1.16+.14*Math.sin(x*.9+1)+.08*Math.sin(x*2.5);a.push([x,c-w]);b.unshift([x,c+w])}
 return a.concat(b);
}
function queuePlatform(f,queue){
 if(f.hidden)return;
 const u=unit(),y=f.y,ring=footprint(f),top=ring.map(([x,z])=>project(x,y,z)),minX=Math.min(...top.map(p=>p.x)),maxX=Math.max(...top.map(p=>p.x));
 if(maxX<-100||minX>W+100)return;
 const town=f.kind==='town',n=ring.length;
 const bottom=ring.map(([x,z],i)=>{let h=town?3.8+.35*Math.sin(x*.8):1.02+.53*rand(f.x*10+i)+.30*Math.sin(i*1.7);return project(town?x:x+(f.x-x)*(.16+.09*rand(i+f.x)),y-h,town?z:z+(f.z-z)*.16)});
 const wallList=[];
 for(let i=0;i<n;i++){let j=(i+1)%n,[x,z]=ring[i],[nx,nz]=ring[j];if(nx-x+.23*(nz-z)<=0)continue;wallList.push({i,j,z:(z+nz)/2})}
 wallList.sort((a,b)=>b.z-a.z);
 const cliffs=()=>{for(const {i,j} of wallList){const q=[top[i],top[j],bottom[j],bottom[i]];polygon(q,'#9b633b');ctx.save();clipPoly(q);
  const pat=ctx.createPattern(art.soil,'repeat'),scale=u*3.5/art.soil.width;pat.setTransform(new DOMMatrix().translate(project(0,y,0).x,top[i].y).scale(scale,u*1.42/art.soil.height));ctx.fillStyle=pat;ctx.fillRect(minX-u,Math.min(top[i].y,top[j].y)-1,maxX-minX+u*2,H+u*5);
  const gradient=ctx.createLinearGradient(0,Math.min(top[i].y,top[j].y),0,Math.max(bottom[i].y,bottom[j].y));gradient.addColorStop(0,'#5538211c');gradient.addColorStop(1,town?'#36292180':'#3c2a246b');ctx.fillStyle=gradient;ctx.fillRect(minX-u,0,maxX-minX+2*u,H+u*5);ctx.restore();}
 };
 const surface=()=>{polygon(top,'#81944a');groundMaterial(art.grass,ring,y,3.8);
  if(town){ctx.save();clipPoly(top);const route=groundPath();groundMaterial(art.pathGround,route,y+.012,3.5);ctx.restore();}
  // Unbroken, irregular grassy lip follows the physical outline.
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';for(const {i,j} of wallList){let A=top[i],B=top[j];ctx.strokeStyle='#465e2e';ctx.lineWidth=u*.095;ctx.beginPath();ctx.moveTo(A.x,A.y+u*.022);ctx.lineTo(B.x,B.y+u*.022);ctx.stroke();ctx.strokeStyle='#9eac5b';ctx.lineWidth=u*.035;ctx.beginPath();ctx.moveTo(A.x,A.y-u*.012);ctx.lineTo(B.x,B.y-u*.012);ctx.stroke()}ctx.restore();
 };
 // Floor plane is drawn before actors on it. During a fall beneath an island,
 // its upper surface and cliff occlude the character rather than floating behind it.
 const underneath=!p.ground&&p.y<y-.12&&inside(f,p.x,p.z);
 if(underneath){queue.push({z:p.z-.04,fn:()=>{cliffs();surface()}})}else{cliffs();surface()}
}
function billboard(img,x,y,z,h,w=h*img.width/img.height,alpha=1,flip=false){let a=project(x,y,z);if(a.depth<.7||a.x<-400||a.x>W+400)return;let top=project(x,y+h,z),height=a.y-top.y,width=w*a.s;if(width<1||height<1)return;ctx.save();ctx.globalAlpha=alpha;ctx.translate(a.x,a.y);if(flip)ctx.scale(-1,1);ctx.drawImage(img,-width/2,-height,width,height);ctx.restore()}
function crop(im,x,y,w,h){let c=mk(w,h);c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);return c}
function createTextures(){art.soil=crop(art.terrain,0,85,960,235);let grass=mk(256,256),g=grass.getContext('2d');g.fillStyle='#748c3b';g.fillRect(0,0,256,256);for(let j=0;j<7;j++)g.drawImage(art.terrain,(j*123)%650,0,300,68,0,j*38,256,50);art.grass=grass;for(let i=0;i<6;i++)art['prop'+i]=crop(art.props,(i%3)*384,Math.floor(i/3)*384,384,384);art.pathGround=mk(128,128);{let g=art.pathGround.getContext('2d');g.fillStyle='#cbb17c';g.fillRect(0,0,128,128);for(let i=0;i<4000;i++){g.fillStyle=i%2?'#ffe1af12':'#75512d12';g.fillRect(rand(i*3)*128,rand(i*4+2)*128,1+rand(i)*3,1+rand(i+7)*2)}}if(art.groundAtlas){let a=art.groundAtlas,half=Math.floor(a.width/2);art.grass=crop(a,0,0,half,a.height);art.pathGround=crop(a,half,0,a.width-half,a.height)}art.house=houseArt('#b65c50','#e0c7a0',false);art.shop=houseArt('#698f89','#e9c89a',true);PaperHouses.textures(art,mk,crop)}
function houseArt(roof,wall,shop){const c=mk(430,410),g=c.getContext('2d');const poly=(a,fill,stroke='#634b36',width=3)=>{g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=width;g.stroke()};const rect=(x,y,w,h,fill,r=5)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();g.strokeStyle='#6e5036';g.lineWidth=3;g.stroke()};g.shadowColor='#302c2460';g.shadowBlur=9;g.shadowOffsetY=5;poly([[53,177],[60,382],[367,382],[379,177]],wall);g.shadowBlur=0;g.shadowOffsetY=0;rect(83,197,43,175,'#997054');rect(308,197,38,175,'#997054');poly([[27,179],[155,34],[278,34],[405,179],[390,205],[40,205]],roof);poly([[155,34],[215,10],[278,34],[405,179],[388,189],[215,57],[41,189],[27,179]],'#dca77d');g.save();g.beginPath();g.moveTo(39,179);g.lineTo(157,43);g.lineTo(274,43);g.lineTo(392,179);g.lineTo(390,205);g.lineTo(40,205);g.closePath();g.clip();for(let i=0;i<9;i++){g.strokeStyle=i%2?'#482c2c40':'#ffdeac60';g.lineWidth=2;g.beginPath();g.moveTo(0,52+i*18);g.lineTo(430,52+i*18);g.stroke();for(let x=12+(i%2)*19;x<430;x+=37){g.beginPath();g.moveTo(x,52+i*18);g.lineTo(x,70+i*18);g.stroke()}}g.restore();
 rect(159,254,111,130,'#80573e',14);rect(172,263,85,119,'#ac8158',12);for(let i=0;i<4;i++){g.strokeStyle='#785337';g.lineWidth=2;g.beginPath();g.moveTo(183+i*20,271);g.lineTo(183+i*20,378);g.stroke()}g.fillStyle='#ffe3a1';g.beginPath();g.arc(244,325,6,0,7);g.fill();for(let x of [90,282]){rect(x,240,57,66,'#674e37',9);rect(x+6,246,45,53,'#9ec9bf',6);g.strokeStyle='#f2e1b6';g.beginPath();g.moveTo(x+28,248);g.lineTo(x+28,298);g.moveTo(x+7,272);g.lineTo(x+50,272);g.stroke();rect(x-3,305,63,10,'#8b6040');}
 rect(174,132,82,40,'#f3ddb6',8);g.font='bold 20px serif';g.textAlign='center';g.fillStyle='#77513b';g.fillText(shop?'装備屋':'おうち',215,158);g.save();g.globalCompositeOperation='source-atop';for(let i=0;i<9000;i++){let x=rand(i)*430,y=rand(i+8400)*410;g.fillStyle=i%2?'#fff0cf18':'#513b2b15';g.fillRect(x,y,1+rand(i+2)*2,1+rand(i+3)*2)}g.restore();return c}
function setupDecor(){
 houses=[{x:2.3,z:1.95,w:3.7,d:1.65,h:3.1,roof:1.35,img:'house',yaw:.12},{x:9.2,z:1.95,w:3.75,d:1.65,h:3.15,roof:1.38,img:'shop',yaw:-.12}];
 decor=[{x:-4,z:3.8,h:6.8,img:'prop0'},{x:6.2,z:3.9,h:6.4,img:'prop0'},{x:14,z:3.5,h:7.5,img:'prop0'},{x:20,z:3.7,h:7.2,img:'prop0'},{x:-2,z:2.6,h:1.6,img:'prop1'},{x:5,z:2.2,h:1.4,img:'prop5'},{x:7,z:-2.7,h:1.1,img:'prop2'},{x:13,z:-2.8,h:1.4,img:'prop5'},{x:16,z:2.1,h:1.6,img:'prop3'},{x:24,z:1.6,h:1.5,img:'prop5',y:.28},{x:28.9,z:1.7,h:1.3,img:'prop2',y:.70},{x:34.9,z:-.1,h:1.2,img:'prop1',y:1.15},{x:40.1,z:1.4,h:1.3,img:'prop4',y:.8},{x:51.8,z:1.8,h:1.2,img:'prop2',y:1.55},{x:55.2,z:2.6,h:5.4,img:'prop0',y:1.1},{x:59.2,z:2.7,h:4.8,img:'prop0',y:1.1}];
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
function seedDraw(s){const q=project(s.x,s.y+.9+Math.sin(t*3+s.z)*.13,s.z),r=q.s*.19;if(q.depth<.8)return;ctx.save();let glow=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,r*3.7);glow.addColorStop(0,'#fff0ad90');glow.addColorStop(1,'#ffe38800');ctx.fillStyle=glow;ctx.fillRect(q.x-r*4,q.y-r*4,r*8,r*8);polygon([{x:q.x,y:q.y-r*1.7,depth:q.depth},{x:q.x+r,y:q.y,depth:q.depth},{x:q.x,y:q.y+r*1.7,depth:q.depth},{x:q.x-r,y:q.y,depth:q.depth}],'#f7c96c','#fff4bc',1.4);ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.ellipse(q.x-r*.2,q.y-r*.35,r*.26,r*.46,.3,0,Math.PI*2);ctx.fill();ctx.restore()}
function draw(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#92ad8d';ctx.fillRect(0,0,W,H);if(!art.bg)return;
 let bw=Math.max(W,H*art.bg.width/art.bg.height)*1.65,bh=bw*art.bg.height/art.bg.width;ctx.drawImage(art.bg,clamp((W-bw)*.15-camera.x*unit()*.065,W-bw,0),(H-bh)*.35,bw,bh);let mist=ctx.createLinearGradient(0,0,0,H);mist.addColorStop(0,'#e8e4ba20');mist.addColorStop(.55,'#ebf2ce1c');mist.addColorStop(1,'#26423f88');ctx.fillStyle=mist;ctx.fillRect(0,0,W,H);
 for(const a of decor.filter(d=>d.ambient).sort((a,b)=>b.z-a.z))billboard(art[a.img],a.x,a.y,a.z,a.h,undefined,a.alpha);
 let queue=[];
 for(const f of [...floors].sort((a,b)=>b.z-a.z))queuePlatform(f,queue);
 for(const h of houses){
  const parts=[];PaperHouses.enqueue(h,parts,{ctx,art,project,polygon,tri,camera:{x:h.x+5,z:-20,y:7},shadow,W,H});
  const order=h.z-h.d/2*Math.cos(h.yaw)-h.w/2*Math.abs(Math.sin(h.yaw));
  parts.sort((a,b)=>b.z-a.z);queue.push({z:order,fn:()=>parts.forEach(q=>q.fn())});
 }
 for(const a of decor.filter(d=>!d.ambient))queue.push({z:a.z,fn:()=>{let fl=groundAt(a.x,a.z);if(fl)shadow(a.x,a.y||0,a.z,a.h*.20);billboard(art[a.img],a.x,a.y||0,a.z,a.h,undefined,a.alpha||1)}});
 for(const e of enemies)if(e.hp>0)queue.push({z:e.z,fn:()=>{shadow(e.x,e.y,e.z,.65);let bounce=Math.abs(Math.sin(t*5+e.z))*.13;billboard(art[e.kind],e.x,e.y+bounce,e.z,1.55,undefined,e.hurt>0?.52:1);let q=project(e.x,e.y+1.68,e.z);if(q.depth>0){ctx.fillStyle='#293e30bb';ctx.fillRect(q.x-13,q.y,26,4);ctx.fillStyle='#95bf68';ctx.fillRect(q.x-13,q.y,13*e.hp,4)}}});
 for(const d of drops)if(!d.taken)queue.push({z:d.z,fn:()=>seedDraw(d)});
 for(const s of seeds)if(!s.taken)queue.push({z:s.z,fn:()=>seedDraw(s)});
 const g=groundAt(p.x,p.z);if(g&&p.y>=g.y-.09)queue.push({z:p.z+.002,fn:()=>shadow(p.x,g.y,p.z,.63/(1+Math.max(0,p.y-g.y)*.24))});
 queue.push({z:p.z,fn:()=>{let a=project(p.x,p.y,p.z),b=project(p.x,p.y+2.45,p.z),h=a.y-b.y;if(a.depth<.7)return;ctx.save();if(p.hit>0&&Math.floor(t*15)%2)ctx.globalAlpha=.36;let sp=Math.hypot(p.vx,p.vz);R.draw(ctx,rig,{x:a.x,y:a.y,scale:h/415,dir:p.dir,idleTime:t,phase:p.phase,mode:sp<.25?'idle':sp>4?'run':'walk',speed:sp*50,airborne:!p.ground,jump:!p.ground||p.land>0?{airborne:!p.ground,vy:-p.vy*65,land:p.land,landSpeed:420}:null,attack:p.attack>0?1-p.attack/.31:null});ctx.restore();if(p.attack>0){ctx.save();ctx.strokeStyle='#fff4c7';ctx.lineWidth=Math.max(2,a.s*.09);ctx.globalAlpha=p.attack/.31;ctx.beginPath();if(p.face==='side')ctx.ellipse(a.x+p.dir*a.s*.57,a.y-h*.43,a.s*1.02,a.s*.52,p.dir*-.45,-1.4,1.4);else ctx.ellipse(a.x,a.y-h*.43,a.s*1.0,a.s*.38,0,p.face==='front'?0:Math.PI,p.face==='front'?Math.PI:Math.PI*2);ctx.stroke();ctx.restore()}}});
 for(const e of fx)queue.push({z:e.z,fn:()=>{let q=project(e.x,e.y,e.z);if(q.depth<.8)return;ctx.globalAlpha=clamp(e.life*2,0,1);ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(q.x,q.y,Math.max(1,q.s*.045),0,7);ctx.fill();ctx.globalAlpha=1}});
 for(const f of floors.filter(f=>f.kind==='check'||f.kind==='goal'))queue.push({z:f.z+1.55,fn:()=>{let a=project(f.x,f.y+2.2,f.z+1.55);if(a.depth>1&&a.x>-100&&a.x<W+100){ctx.font='bold '+clamp(a.s*.3,10,18)+'px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff1c9';ctx.strokeStyle='#3f5937';ctx.lineWidth=3;ctx.strokeText(f.kind==='goal'?'GOAL':'⚑ CHECK',a.x,a.y);ctx.fillText(f.kind==='goal'?'GOAL':'⚑ CHECK',a.x,a.y)}}});
 queue.sort((a,b)=>b.z-a.z);for(const q of queue)q.fn();
 for(let i=0;i<18;i++){let x=(rand(i+100)*W+Math.sin(t*.36+i)*24+W)%W,y=rand(i+190)*H;ctx.fillStyle='rgba(255,243,184,'+(.20+.14*Math.sin(t+i))+')';ctx.beginPath();ctx.arc(x,y,1+rand(i)*1.5,0,7);ctx.fill()}
 if(flash){ctx.fillStyle='rgba(255,218,174,'+flash*.7+')';ctx.fillRect(0,0,W,H)}
}
function loop(now){let dt=clamp((now-last)/1000||.016,0,.04);last=now;if(started&&!paused)step(dt);if(rig)draw();requestAnimationFrame(loop)}
function begin(){unlock();steps=0;reset();started=true;paused=false;$('cover').hidden=true}
function inputReset(){keys.clear();stick.id=null;stick.x=stick.z=0;$('joy').style.display='none';jump=attack=false}
addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(!e.repeat){if(e.code==='Space')jump=true;if(e.code==='KeyJ')attack=true}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',inputReset);
let sx,sy;can.addEventListener('pointerdown',e=>{if(!started||paused||stick.id!==null||e.clientX>W*.68)return;e.preventDefault();stick.id=e.pointerId;sx=e.clientX;sy=e.clientY;can.setPointerCapture(e.pointerId);$('joy').style.display='block';$('joy').style.left=sx+'px';$('joy').style.top=sy+'px';$('joy').firstElementChild.style.transform='translate(-50%,-50%)'});can.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;let dx=e.clientX-sx,dy=e.clientY-sy,m=Math.max(1,Math.hypot(dx,dy)/42);stick.x=dx/m/42;stick.z=-dy/m/42;$('joy').firstElementChild.style.transform='translate(calc(-50% + '+dx/m+'px),calc(-50% + '+dy/m+'px))'});for(const event of ['pointerup','pointercancel','lostpointercapture'])can.addEventListener(event,e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.z=0;$('joy').style.display='none'}});
$('jump').onpointerdown=e=>{e.preventDefault();jump=true};$('attack').onpointerdown=e=>{e.preventDefault();attack=true};$('reset').onclick=()=>{if(rig)begin()};$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'音 ON':'音 OFF';if(sound)unlock()};$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){}};document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'解除':'全画面';inputReset()});
(async()=>{try{let [rs,bg,terrain,props,slime,mushroom]=await Promise.all([R.load([PAPER_GIRLS[0]],load,mk,base.slice(0,-1)),load(base+'campaign/forest_stage.webp'),load(base+'campaign/forest_terrain.webp'),load('../paper-girls-remake/art/forest-props.webp'),load(base+'campaign/enemy_slime.webp'),load(base+'campaign/enemy_mushroom.webp')]);rig=rs[0];Object.assign(art,{bg,terrain,props,slime,mushroom});try{art.houseAtlas=await load('house-textures.webp?v=depth02')}catch(e){console.warn('house textures fallback')}try{art.groundAtlas=await load('ground-materials.webp?v=side02')}catch(e){console.warn('ground texture fallback')}createTextures();setupDecor();reset();$('start').disabled=false;$('start').textContent='冒険を始める';$('start').onclick=begin;requestAnimationFrame(loop)}catch(e){$('start').textContent='読み込み失敗';console.error(e)}})();
})();
