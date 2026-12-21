(function(){'use strict';
const E=MagicTraining,P=PaperRPG,R=PaperGirlsRig,A=MagicArt,V=MagicVFX,$=id=>document.getElementById(id);
const base='../paper-girls/assets/',campaign=k=>base+'campaign/'+k+'.webp',magic=k=>base+'magic/'+k+'.webp';
const artNames=[['fire','pillar','tornado','fire'],['water','wave','dragon','bubble'],['claw','foxspirit','fox','sigil'],['star','meteor','starburst','broom'],['seed','vines','tree','flower'],['donut','pudding','candy','shield']];
const types=['炎の冒険家','水の少女','キツネっ子','星の魔女','森の冒険家','お菓子職人'],labels=['通常','チャージ','必殺','固有技'];
const SAVE='paper-girls-remake-stage1-v1',H=660;let VW=viewWidth(),sel=0,g=null,phaser=null,scene=null,rigs=null,images=null,ready=false,paused=false,sound=true,ac=null,beat=0,nextBeat=0,lastSave=0,area=-1,buttons=[],jump=false;
function viewWidth(){return innerWidth<innerHeight?880:Math.max(1100,Math.round(660*document.documentElement.clientWidth/document.documentElement.clientHeight))}
const key=new Set(),left=new Set(),right=new Set(),pct=(x,n)=>Math.max(0,Math.min(100,n?100*x/n:0))+'%';
const loadImg=url=>new Promise((res,rej)=>{let im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(Error('画像 '+url));im.src=url});
const mk=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
function save(){const a=adventure||g;if(a)try{localStorage.setItem(SAVE,JSON.stringify({...P.snapshot(a,$('hub').hidden?'stage':'town'),home:homeData}))}catch(_){}}
function stored(){try{return JSON.parse(localStorage.getItem(SAVE)||'null')}catch(_){return null}}
function unlock(){if(!sound)return;try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{});prepareFootsteps();prepareSword();prepareImpacts()}catch(_){}}
function tone(f,to,dur=.12,vol=.04,type='sine',delay=0){if(!sound||ac?.state!=='running')return;let t=ac.currentTime+delay,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+dur);a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(vol,t+.014);a.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+dur+.02)}
const tune=[523,0,659,784,659,0,587,0,494,0,587,698,659,587,523,0,440,0,523,659,587,0,523,0,392,0,494,587,523,494,440,0];
function musicTick(){if(!sound||paused||ac?.state!=='running')return;let n=ac.currentTime;if(n>nextBeat+.6)nextBeat=n;if(n>=nextBeat){let i=beat++%32,f=tune[i];if(g.player.x>3300)f=f?f*.75:0;if(f){tone(f,f,.33,.012);tone(f*2,f*1.99,.18,.003,'triangle')}if(i%4===0){let b=[130.8,98,110,98][i>>3];tone(b,b,.62,.009);tone(b*1.5,b*1.5,.56,.004)}nextBeat=n+.32}}
// 28 individually trimmed recordings (one foot contact per slice).
const footRecording=fetch('audio/waraji-steps.mp3?v=ash07').then(r=>{if(!r.ok)throw Error('footsteps '+r.status);return r.arrayBuffer()}).catch(()=>null);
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
 const index=lastFoot=footOrder.pop(),offset=index*.29,run=p.mode==='run'&&!landing;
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
 if(!sound||ac?.state!=='running'||!g)return;
 const p=g.player,wood=p.x>=1810&&p.x<=2050&&Math.abs(p.y-497)<8,stone=p.x>=3850&&!wood;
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

// Three recorded wind-cut variations, played only for Ash's equipped sword.
const swordRecording=fetch('audio/sword-swings.mp3?v=ash08').then(r=>{if(!r.ok)throw Error('sword '+r.status);return r.arrayBuffer()}).catch(()=>null);
let swordBuffer=null,swordLoading=false,lastSword=-1;
function prepareSword(){
 if(!ac||swordBuffer||swordLoading)return;
 swordLoading=true;
 swordRecording.then(bytes=>bytes?ac.decodeAudioData(bytes.slice(0)):null).then(b=>{swordBuffer=b}).catch(()=>{}).finally(()=>{swordLoading=false});
}
function swordSwing(){
 if(!sound||ac?.state!=='running'||!swordBuffer||g?.selected!==0||!g.rpg?.weapon)return false;
 const choices=[0,1,2].filter(i=>i!==lastSword);
 const i=lastSword=choices[Math.floor(Math.random()*choices.length)],src=ac.createBufferSource(),gain=ac.createGain(),t=ac.currentTime;
 const combo=g.player.combo||1,rate=(combo===3?.94:combo===2?1.19:1.12)+Math.random()*.08,duration=.28/rate,vol=combo===3?.46:.37;
 src.buffer=swordBuffer;src.playbackRate.value=rate;
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(vol,t+.004);
 gain.gain.setValueAtTime(vol,t+duration-.025);gain.gain.linearRampToValueAtTime(.001,t+duration);
 src.connect(gain).connect(ac.destination);src.start(t,i*.34,.28);src.stop(t+duration+.005);
 return true;
}
// Recorded punch/impact sounds, kept separate from swing and magic effects.
const impactRecording=fetch('audio/physical-impacts.mp3?v=ash09').then(r=>{if(!r.ok)throw Error('impacts '+r.status);return r.arrayBuffer()}).catch(()=>null);
let impactBuffer=null,impactLoading=false,lastImpact=-1;
function prepareImpacts(){
 if(!ac||impactBuffer||impactLoading)return;
 impactLoading=true;
 impactRecording.then(bytes=>bytes?ac.decodeAudioData(bytes.slice(0)):null).then(b=>{impactBuffer=b}).catch(()=>{}).finally(()=>{impactLoading=false});
}
function impactSound(heavy){
 if(!sound||ac?.state!=='running'||!impactBuffer)return false;
 // Use the more weighty sound for combo finishers; keep variation between normal strikes.
 const i=lastImpact=heavy?1:lastImpact===1?0:lastImpact===0?1:Math.floor(Math.random()*2);
 const src=ac.createBufferSource(),gain=ac.createGain(),t=ac.currentTime;
 const rate=(heavy?.96:1.10)+Math.random()*.10,len=i===0?.354:.285,duration=len/rate;
 const vol=heavy?.43:i===1?.27:.36;
 src.buffer=impactBuffer;src.playbackRate.value=rate;
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(vol,t+.002);
 gain.gain.setValueAtTime(vol,t+duration-.025);gain.gain.linearRampToValueAtTime(.001,t+duration);
 src.connect(gain).connect(ac.destination);src.start(t,i*.4,len);src.stop(t+duration+.005);
 return true;
}
function skidSound(){
 if(!sound||ac?.state!=='running'||!g)return;
 // Short synthesized scraping burst. Recorded contact sounds remain unchanged.
 const wood=g.player.x>=1810&&g.player.x<=2050&&Math.abs(g.player.y-497)<8,t=ac.currentTime,dur=.13;
 const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1);
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();src.buffer=buf;
 filter.type='bandpass';filter.frequency.value=wood?1500:1000;filter.Q.value=.65;
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.17,t+.009);gain.gain.exponentialRampToValueAtTime(.001,t+dur);
 src.connect(filter).connect(gain).connect(ac.destination);src.start(t);src.stop(t+dur);
}
function fx(s){if(s==='equip'){tone(780,450,.055,.045,'triangle');tone(1100,850,.08,.035,'sine',.045)}else if(s==='dodge')tone(450,120,.16,.035,'triangle');else if(s==='swing'){if(!swordSwing())tone(380,95,.13,.035,'triangle');}else if(s==='skid')skidSound();else if(s==='step')footstep();else if(s==='land')footstep(true);else if(s==='jump')tone(280,650,.16,.035);else if(s==='spring'){tone(155,800,.22,.05,'triangle');tone(800,1200,.18,.025,'sine',.06)}else if(s==='hitPhysical'||s==='hitHeavy'){if(!impactSound(s==='hitHeavy'))tone(240,70,.12,.06,'triangle');}else if(s==='hit')tone(240,70,.12,.06,'triangle');else if(s==='hurt')tone(140,45,.18,.045,'sawtooth');else if(s==='seed'){[784,1047,1319].forEach((f,i)=>tone(f,f,.19,.035,'sine',i*.065))}else if(s==='wind'){tone(220,700,.38,.025,'sine')}else if(s==='crumble'){tone(110,44,.19,.035,'triangle')}else if(s==='coin'){tone(950,1450,.13,.04);tone(1400,1900,.15,.025,'sine',.06)}else if(s==='drop')tone(510,270,.1,.023,'triangle');else if(s==='defeat'){tone(180,60,.20,.06,'triangle');tone(520,1030,.2,.025,'sine',.04)}else if(['level','heal','win','supply'].includes(s)){[392,523,659,784].forEach((f,i)=>tone(f,f,.22,.034,'sine',i*.07))}else if(s==='charge')tone(180,710,.38,.04,'triangle');else if(s==='ultimate')tone(500,105,.46,.07,'triangle');else tone(410,650,.15,.035)}
function clear(){resetSlide();left.clear();right.clear();key.clear();jump=false;document.querySelectorAll('.held').forEach(a=>a.classList.remove('held'))}
function select(i){sel=i;document.querySelectorAll('.hero-choice').forEach((b,j)=>b.classList.toggle('active',i===j));$('choice-detail').innerHTML='<strong>'+types[i]+'　'+E.MAGIC[i].name+'の魔法</strong><br>'+E.MAGIC[i].info}
P.names.forEach((name,i)=>{let b=document.createElement('button');b.className='hero-choice';b.innerHTML='<img src="'+campaign('portrait_'+i)+'" alt=""><strong>'+name+'</strong>';b.onclick=()=>select(i);$('hero-choices').append(b)});select(0);
$('new').disabled=true;$('continue').hidden=!stored();$('continue').disabled=true;
async function loadPhaser(){if(window.Phaser)return;const add=src=>new Promise((resolve,reject)=>{let s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});try{const r=await fetch('vendor/phaser.min.js.gz');if(!r.ok)throw Error('Phaser '+r.status);const bytes=await r.arrayBuffer();let blob=new Blob([bytes]);if(new Uint8Array(bytes)[0]===31)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();let url=URL.createObjectURL(new Blob([blob],{type:'text/javascript'}));try{await add(url)}finally{URL.revokeObjectURL(url)}}catch(e){await add('https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js')}if(!window.Phaser)throw Error('Phaserを開始できません')}
const extra=[['ash_slash','art/ash-slash.webp?v=ash03'],...['slime','mushroom','bat','acorn','thorn','boss'].map(k=>['enemy_'+k,campaign('enemy_'+k)]),...P.weapons.map(w=>['weapon_'+w.id,campaign(w.id)]),['supply_hp',campaign('hp')],['supply_mp',campaign('mp')],['terrain',campaign('forest_terrain')],['ground_material','art/ground-materials.webp']];
Promise.all([loadPhaser(),R.load(PAPER_GIRLS,loadImg,mk,base.replace(/\/$/,'')),V.load(url=>loadImg('../paper-girls/'+url)),Promise.all(extra.map(async ([k,url])=>[k,await loadImg(url).catch(()=>null)]))]).then(([,r,v,x])=>{rigs=r;images=Object.assign(v,Object.fromEntries(x));ready=true;$('loading-status').textContent='準備完了';$('new').disabled=false;$('continue').disabled=false}).catch(e=>{$('loading-status').textContent='読み込みに失敗しました。再読み込みしてください。';console.error(e)});
const areaNames=['こもれびの小径','風渡る木橋','古樹の奥地','青晶の泉'];
const areaAt=x=>x<1750?0:x<2420?1:x<3850?2:3;
// The town owns the persistent adventure snapshot; parkour attempts never overwrite it.
let adventure=null,homeData=PaperHub.fresh(),furnitureChoice='bed',hubFlash='';
const T=PaperHub;
function destroyStage(){paused=true;clear();if(phaser){phaser.destroy(true);phaser=null;scene=null;}}
function openTown(message=''){destroyStage();if(adventure)g=adventure;adventure=null;$('stage').hidden=true;$('stage').classList.remove('parkour');$('title').hidden=true;$('overlay').hidden=true;$('hub').hidden=false;hubFlash=message;save();townPage('town')}
function goAdventure(){if(g.rpg.cleared){const old=g.rpg;g=P.create(g.selected);Object.assign(g.rpg,old,{cleared:false,ko:false});P.rest(g)}launchStage()}
function leaveHub(){save();$('hub').hidden=true;$('title').hidden=false;$('continue').hidden=!stored()}
function townPage(page){const body=$('hub-body');$('hub-name').textContent=P.names[g.selected];$('hub-face').src=campaign('portrait_'+g.selected);$('hub-money').textContent=g.rpg.lints+' リント';$('hub-title').textContent=page==='home'?'マイホーム':page==='courses'?'アスレ試験場':page==='furniture'?'家具屋':'こもれびの街';$('hub-back').textContent=page==='town'?'タイトル':'街へ';$('hub-back').onclick=page==='town'?leaveHub:()=>townPage('town');
 if(page==='town'){body.innerHTML='<div class="hub-town"><div style="width:100%"><p style="margin-bottom:12px;text-shadow:0 2px 5px #13291d;font-weight:700">'+(hubFlash||'おかえり、'+P.names[g.selected]+'！')+'</p><div class="town-actions"><button id="hub-adventure"><b>森へ冒険</b><small>魔物に挑む</small></button><button id="hub-course"><b>アスレ試験場</b><small>初級・中級・上級</small></button><button id="hub-home"><b>マイホーム</b><small>家具を飾る</small></button><button id="hub-store"><b>家具屋</b><small>リントでお買い物</small></button><button id="hub-equipment"><b>装備屋ミーナ</b><small>武器・防具・金平糖</small></button><button id="hub-rest"><b>休憩する</b><small>HP・MP 全回復</small></button></div></div></div>';hubFlash='';$('hub-adventure').onclick=goAdventure;$('hub-course').onclick=()=>townPage('courses');$('hub-home').onclick=()=>townPage('home');$('hub-store').onclick=()=>townPage('furniture');$('hub-equipment').onclick=()=>{shop();const b=$('shop-back');if(b){b.textContent='街へ戻る';b.onclick=()=>{$('overlay').hidden=true;townPage('town')}}};$('hub-rest').onclick=()=>{P.rest(g);save();hubFlash='元気いっぱいになった！';townPage('town')};return}
 if(page==='courses'){body.innerHTML='<div class="hub-courses"><div class="hub-subhead"><h2>足場を渡ってゴールへ</h2><small>落下しても何度でも挑戦</small></div><div class="hub-cards">'+T.courses.map((c,i)=>'<button class="course-card" data-course="'+i+'"><div class="course-art"><i style="left:4%;bottom:20%;width:28%"></i><i style="left:42%;bottom:40%;width:18%"></i><i style="left:70%;bottom:60%;width:24%"></i></div><section><em>'+c.rank+'</em><b>'+c.name+'</b><small>'+c.description+'</small><em>'+(homeData.records[i]?.version===(c.version||1)?'ベスト '+T.timeText(homeData.records[i].best)+(i===0?'　✦ '+homeData.records[i].stars+'/5':''):'初回 '+c.reward+' リント＋記念家具')+'</em></section></button>').join('')+'</div></div>';body.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>startCourse(+b.dataset.course));return}
 if(page==='home'){body.innerHTML='<div class="home-layout"><div class="room"><div class="room-window"></div><div class="room-grid" id="room-grid"></div></div><div class="home-panel"><h2>家具を配置</h2><p>家具を選び、置きたい場所をタップ。</p><div class="furniture-list" id="furn-list"></div><button id="furn-remove">選択家具を片づける</button><small>配置は自動保存されます</small><button id="furn-buy">家具屋へ</button></div></div>';const grid=$('room-grid');for(let i=0;i<18;i++){const b=document.createElement('button'),f=homeData.placed.find(x=>x.slot===i);b.setAttribute('aria-label',f?T.furniture.find(x=>x.id===f.id).name:'空きスペース '+(i+1));if(f){const holder=document.createElement('span');holder.className='furn';holder.append(furnArt(f.id));b.append(holder)}b.onclick=()=>{if(T.place(homeData,furnitureChoice,i)){save();fx('equip');townPage('home')}};grid.append(b)}for(const f of T.furniture.filter(x=>homeData.owned.includes(x.id))){const b=document.createElement('button');b.classList.toggle('chosen',f.id===furnitureChoice);b.append(furnArt(f.id),document.createTextNode(f.name));b.onclick=()=>{furnitureChoice=f.id;townPage('home')};$('furn-list').append(b)}$('furn-remove').onclick=()=>{homeData.placed=homeData.placed.filter(x=>x.id!==furnitureChoice);save();townPage('home')};$('furn-buy').onclick=()=>townPage('furniture');return}
 body.innerHTML='<div class="hub-store"><div class="hub-subhead"><h2>暮らしを彩る家具</h2><small id="furn-msg">'+(hubFlash||'家具は購入後、何度でも配置できます')+'</small></div><div class="store-list"></div></div>';hubFlash='';for(const f of T.furniture.filter(x=>x.price!==null)){const b=document.createElement('button'),owned=homeData.owned.includes(f.id);b.append(furnArt(f.id),document.createTextNode(f.name),Object.assign(document.createElement('small'),{textContent:owned?'所持済み':f.price+' リント'}));b.disabled=owned;b.onclick=()=>{if(T.buy(homeData,g.rpg,f.id)){save();fx('coin');hubFlash='購入しました！';townPage('furniture')}else $('furn-msg').textContent='リントが足りません'};body.querySelector('.store-list').append(b)}
}
function furnArt(id){const cv=mk(120,100),c=cv.getContext('2d');const rect=(x,y,w,h,color,rad=5)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill();c.strokeStyle='#62433188';c.lineWidth=1.5;c.stroke()};const oval=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};oval(60,91,46,5,'#6d492f38');
 if(id==='bed'){rect(12,23,14,65,'#906040');rect(12,50,94,35,'#ae7b52');rect(24,39,81,32,'#f1dec0');rect(29,38,28,22,'#fff2d8',8);rect(58,43,47,30,'#b85d6e');rect(96,56,13,32,'#8c5c3d');rect(14,82,8,10,'#68452e');rect(98,82,8,10,'#68452e')}
 else if(id==='table'){rect(29,51,10,36,'#8e5d3d');rect(81,51,10,36,'#8e5d3d');rect(51,57,14,34,'#a57547');oval(60,47,49,16,'#835133');oval(60,42,49,15,'#ce9d63');oval(60,41,40,11,'#e3b47d')}
 else if(id==='plant'){rect(37,64,46,25,'#b56f4c');rect(34,61,52,9,'#d29262');c.strokeStyle='#4c7744';c.lineWidth=4;c.beginPath();c.moveTo(60,64);c.lineTo(60,19);c.stroke();for(const [x,y,rot] of [[41,33,-.6],[77,28,.7],[45,51,-.7],[76,47,.9],[60,15,0]]){c.save();c.translate(x,y);c.rotate(rot);oval(0,0,11,19,'#71964d');oval(-2,-3,5,12,'#a8b96d');c.restore()}}
 else if(id==='sofa'){rect(16,24,88,51,'#a94c62',13);rect(25,29,35,35,'#e68d9b',9);rect(61,29,35,35,'#e68d9b',9);rect(18,63,84,20,'#cc6c80',7);rect(9,50,22,32,'#b85c70',8);rect(89,50,22,32,'#b85c70',8);rect(20,82,10,9,'#875639');rect(90,82,10,9,'#875639')}
 else if(id==='lamp'){rect(56,28,8,57,'#997041');oval(60,88,23,6,'#b68a56');oval(60,36,32,24,'#ffdf8e40');c.fillStyle='#f1c76e';c.beginPath();c.moveTo(42,14);c.lineTo(78,14);c.lineTo(91,47);c.lineTo(29,47);c.closePath();c.fill();c.strokeStyle='#a77b43';c.stroke();oval(60,47,31,5,'#f9e9b1')}
 else if(id==='shelf'){rect(24,13,72,77,'#a67549');rect(30,18,60,65,'#704a35',2);for(let j=0;j<2;j++){for(let i=0;i<5;i++)rect(34+i*10,22+j*33+(i%3)*4,8,26-(i%3)*4,['#b95f64','#7d9f84','#d2b36d','#8b82a4','#e2d1ad'][i],1);rect(29,49+j*33,62,4,'#b98955',1)}}
 else{const color=['#d2a066','#bbc6ce','#e2bd59'][+id.slice(-1)]||'#e2bd59';rect(41,76,38,12,'#936643');rect(54,56,12,24,color);oval(60,40,28,29,color);oval(60,21,28,9,'#ffe7af');oval(60,21,21,5,'#977044');c.strokeStyle=color;c.lineWidth=6;for(const x of [33,87]){c.beginPath();c.ellipse(x,35,10,17,0,0,Math.PI*2);c.stroke()}c.fillStyle='#fff0b0';c.font='bold 26px serif';c.textAlign='center';c.fillText('★',60,51)}
 return cv}
function startCourse(i){adventure=g;const run=P.create(g.selected);run.rpg={...g.rpg,items:{...g.rpg.items},cleared:false,ko:false};run.player.hp=run.player.maxHp=g.player.maxHp;run.targets=[];run.springs=[];run.supplies=[];run.platforms=T.setup(i);ParkourCourse.init(run,i);g=run;launchStage()}
function stepCourse(dt,input){const k=g.parkour,p=g.player;if(k.done)return;const result=ParkourCourse.step(g,dt,input);if(result.fall)g.cam=Math.max(0,Math.min(k.width-VW,p.x-VW*.35));if(result.done){paused=true;const c=T.courses[k.i],old=homeData.records[k.i],prevBest=old?.version===(c.version||1)?old.best:undefined,count=ParkourCourse.stars(k),reward=T.finish(homeData,adventure.rpg,k.i,g.t,k.falls,count);save();fx('win');const best=prevBest===undefined||g.t<prevBest;const grade=k.i===0?(count===5&&k.falls===0?'S':count>=4&&k.falls<=3?'A':'B'):k.falls===0?'S':k.falls<=3?'A':'B';const e=modal('コースクリア！','<div class="course-result"><div class="result-rank">'+grade+'</div><h3>'+c.name+'</h3><div class="result-stats"><div><small>タイム</small><b>'+T.timeText(g.t)+'</b></div><div><small>落下</small><b>'+k.falls+' 回</b></div>'+(k.i===0?'<div><small>光の種</small><b>'+count+' / 5</b></div>':'')+'</div><p>'+(best?'自己ベスト更新！':'クリア記録を保存しました')+(reward?'　＋'+reward+' リント・記念家具':'')+'</p><div class="modal-actions"><button id="course-done" class="primary">街へ帰る</button><button id="course-retry">もう一度</button></div></div>',false);e.querySelector('#course-done').onclick=()=>openTown('アスレおつかれさま！');e.querySelector('#course-retry').onclick=()=>{openTown();setTimeout(()=>startCourse(k.i),80)};}}

function start(saved){if(!ready)return;unlock();g=saved?P.restore(saved):P.create(sel);if(!g)g=P.create(sel);sel=g.selected;homeData=T.restore(saved?.home);furnitureChoice=homeData.owned[0]||'bed';openTown()}
function launchStage(){unlock();sel=g.selected;g.player.inv=0;paused=false;area=-1;clear();$('title').hidden=true;$('hub').hidden=true;$('stage').hidden=false;$('stage').classList.toggle('parkour',!!g.parkour);$('overlay').hidden=true;VW=viewWidth();$('game').style.aspectRatio=VW+'/'+H;setupHUD();if(phaser){phaser.destroy(true);phaser=null;scene=null;}g.cam=Math.max(0,Math.min((g.parkour?.width||E.W)-VW,g.player.x-VW*.38));phaser=new Phaser.Game({type:Phaser.CANVAS,width:VW,height:H,parent:'game',backgroundColor:'#254136',render:{antialias:true,roundPixels:false},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},fps:{target:60},scene:{preload,create,update}});save()}
$('new').onclick=()=>{if(!stored()||confirm('新しい冒険を始めると、現在のセーブが上書きされます。よろしいですか？'))start(null)};$('continue').onclick=()=>start(stored());
function title(){if(adventure){openTown();return}save();$('hub').hidden=true;paused=true;clear();if(phaser){phaser.destroy(true);phaser=null;scene=null}$('overlay').hidden=true;$('stage').hidden=true;$('title').hidden=false;$('continue').hidden=!stored()}
$('back').onclick=()=>openTown();$('audio').onclick=()=>{sound=!sound;$('audio').textContent=sound?'音 ON':'音 OFF';unlock();if(!sound&&ac?.state==='running')ac.suspend().catch(()=>{})};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();return}await document.documentElement.requestFullscreen();try{await screen.orientation?.lock?.('landscape')}catch(_){}}catch(_){}};document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'解除':'全画面'});let rotateTimer;addEventListener('resize',()=>{clearTimeout(rotateTimer);rotateTimer=setTimeout(()=>{if(!g||$('stage').hidden||paused)return;let w=viewWidth();if(w===VW)return;clear();VW=w;$('game').style.aspectRatio=VW+'/'+H;if(phaser){phaser.destroy(true);phaser=null;scene=null;}g.cam=Math.max(0,Math.min((g.parkour?.width||E.W)-VW,g.player.x-VW*.32));phaser=new Phaser.Game({type:Phaser.CANVAS,width:VW,height:H,parent:'game',backgroundColor:'#254136',render:{antialias:true,roundPixels:false},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},fps:{target:60},scene:{preload,create,update}});},250)});function preload(){this.load.image('forest',campaign('forest_stage'));this.load.image('grotto','art/spring-grotto.webp');this.load.spritesheet('props','art/forest-props.webp',{frameWidth:384,frameHeight:384});}
function heightAt(x){return E.groundAt(x)}
function surface(ctx,from,to,h,tex,platformY=null){
 const w=to-from,y=x=>platformY===null?heightAt(x):platformY;
 const ribbon=platformY===null&&images.ground_material,lip=ribbon?16:0;
 ctx.save();ctx.beginPath();ctx.moveTo(0,y(from)+lip);for(let x=from+4;x<to;x+=4)ctx.lineTo(x-from,y(x)+lip);ctx.lineTo(w,y(to)+lip);if(platformY===null){ctx.lineTo(w,h);ctx.lineTo(0,h)}else{ctx.lineTo(w-8,platformY+38);ctx.lineTo(w*.78,platformY+53);ctx.lineTo(w*.42,platformY+43);ctx.lineTo(w*.14,platformY+56);ctx.lineTo(8,platformY+35)}ctx.closePath();ctx.clip();
 const iw=tex.naturalWidth||tex.width,ih=tex.naturalHeight||tex.height;
 ctx.fillStyle='#694532';ctx.fillRect(0,0,w,h);
 // Warm paper layers follow the contour instead of repeating a flat strip.
 for(let x=0;x<w;x+=4){const top=y(from+x)+lip,sx=((from+x)%600)/600*iw;ctx.drawImage(tex,sx,ih*.225,Math.min(iw-sx,Math.max(1,iw*4/600)),ih*.775,x,top,5,Math.max(96,platformY===null?228:105));}
 let shade=ctx.createLinearGradient(0,platformY===null?540:platformY,0,h);shade.addColorStop(0,'#51301d00');shade.addColorStop(1,'#21342b45');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);ctx.restore();
 // Illustrated trail: a narrow grassy walking surface, not a 3D block.
 if(ribbon){
   const a=images.ground_material,aw=(a.naturalWidth||a.width)/2,ah=a.naturalHeight||a.height;
   for(let x=0;x<w;x+=4){const top=y(from+x),sx=((from+x)%720)/720*aw;
     ctx.drawImage(a,sx,ah*.22,Math.min(aw-sx,aw*5/720),ah*.30,x,top-19,5,36);
   }
 }
 // Cut-paper front lip; keep platform collision and silhouettes unchanged.
 for(let x=0;x<w;x+=4){let sx=((from+x)%600)/600*iw;ctx.drawImage(tex,sx,0,Math.min(iw-sx,Math.max(1,iw*4/600)),ih*.23,x,y(from+x)-15+lip,5,ribbon?20:26);}
 ctx.save();ctx.strokeStyle='#d3d88c88';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,y(from)-1+lip);for(let x=from+6;x<to;x+=6)ctx.lineTo(x-from,y(x)-1+lip);ctx.stroke();ctx.restore();
}
function groundChunk(sc,from,to,i){let w=to-from,tx=sc.textures.createCanvas('land-'+i,w,H),c=tx.getContext();surface(c,from,to,H,images.terrain);tx.refresh();sc.add.image(from,0,'land-'+i).setOrigin(0).setDepth(2)}
function ledge(sc,l,i){let tx=sc.textures.createCanvas('ledge-'+i,l.w+20,75),c=tx.getContext();c.save();c.translate(10,15);surface(c,l.x,l.x+l.w,60,images.terrain,0);c.restore();tx.refresh();return sc.add.image(l.x-10,l.y-15,'ledge-'+i).setOrigin(0).setDepth(3)}
function bridge(sc){let q=sc.add.graphics().setDepth(2);let x0=1810,x1=2050,y=497;q.fillStyle(0x367e83,.9);q.fillRect(x0,y+45,x1-x0,H-y);for(let i=0;i<6;i++){q.lineStyle(2,0x9fe2db,.45);q.lineBetween(x0+12+(i%2)*24,y+70+i*16,x1-14-i*5,y+70+i*16)}q.lineStyle(9,0x6c4c34);q.lineBetween(x0,y+14,x1,y+14);for(let x=x0;x<x1;x+=24){q.fillStyle(0x64452f);q.fillRoundedRect(x,y-3,25,20,4);q.fillStyle(0xa78355);q.fillRoundedRect(x+1,y-5,22,14,4);q.lineStyle(1.5,0xd4b382);q.lineBetween(x+4,y-3,x+18,y-3)}for(let x=x0+10;x<=x1;x+=72){q.fillStyle(0x74523a);q.fillRoundedRect(x-4,y-43,9,52,4);q.fillStyle(0xd2b487);q.fillCircle(x,y-35,3)}q.lineStyle(3,0xc5a46a);q.lineBetween(x0+8,y-34,x1-15,y-34);q.lineStyle(2,0x9c7d50);q.lineBetween(x0+8,y-20,x1-15,y-20)}
function scenery(sc){const prop=(x,y,frame,size,depth,alpha=1,flip=false,factor=1)=>sc.add.image(x,y,'props',frame).setOrigin(.5,.91).setDisplaySize(size,size).setDepth(depth).setAlpha(alpha).setFlipX(flip).setScrollFactor(factor);
 // Disable opaque tree atlas frames until their transparency is repaired.
 for(const [x,f,s] of [[75,1,170],[550,2,165],[1035,3,160],[1420,1,170],[1700,5,135],[2200,4,175],[2630,1,190],[3020,3,180],[3320,5,160],[3730,4,160],[4040,4,210],[4490,5,175],[4960,4,220]])prop(x,heightAt(x)+12,f,s,1,.94,!!(x%3));
 // Low front-edge foliage, overlapping just the feet rather than the whole actor.
 for(const [x,f,size] of [[435,1,64],[916,2,53],[1310,5,61],[2420,1,59],[2860,2,61],[3220,5,50],[3610,1,68],[4320,2,57],[4720,5,63]])prop(x,heightAt(x)+30,f,size,11,.92,!!(x%2));
 // Nearby paper leaves move faster than the walking plane, but stay below the action.
 sc.near=[];for(const [x,f,s] of [[-40,1,235],[640,1,180],[1160,2,155],[1660,1,230],[2290,5,190],[2900,1,200],[3480,5,180],[4100,4,165],[4800,5,200],[5310,1,260]]){let o=prop(x,H+27,f,s,20,.90,!!(x%2),1.08);sc.near.push({o,x,y:H+27});}
 for(const [x,y,text] of [[330,365,'こもれびの小径'],[1760,367,'風渡る木橋'],[2470,310,'古樹の奥地'],[3960,390,'青晶の泉 →']]){let b=sc.add.graphics().setDepth(4);b.fillStyle(0x654c32,.92);b.fillRoundedRect(x-66,y,132,35,5);b.lineStyle(2,0xd7b77a);b.strokeRoundedRect(x-66,y,132,35,5);b.fillStyle(0x795937);b.fillRect(x-4,y+35,8,heightAt(x)-y-35);sc.add.text(x,y+17,text,{fontFamily:'serif',fontSize:'15px',color:'#fff2c2',fontStyle:'bold'}).setOrigin(.5).setDepth(5)}
}
function create(){scene=this;const forest=this.add.image(0,0,'forest').setOrigin(0).setScrollFactor(0).setDepth(-30),cave=this.add.image(0,0,'grotto').setOrigin(0).setScrollFactor(0).setDepth(-29);this.bgForest=forest;this.bgCave=cave;forest.setVisible(false);cave.setVisible(false);this.backdrop=this.textures.createCanvas('backdrop',VW,H);this.backdropImage=this.add.image(0,0,'backdrop').setOrigin(0).setScrollFactor(0).setDepth(-30);forest.setDisplaySize(VW+520,H+70);cave.setDisplaySize(VW+480,H+20);cave.setAlpha(0);
 if(g.parkour?.i===0){CourseArt.create(this,g,ledge)}else if(g.parkour){this.coursePads=g.platforms.map((l,i)=>ledge(this,l,i));this.courseGraphics=this.add.graphics().setDepth(4);this.courseLabels=g.platforms.filter(l=>l.kind==='goal'||l.kind==='check').map(l=>({l,o:this.add.text(l.x+l.w/2,l.y-56,l.kind==='goal'?'⚑ GOAL':'⚑ CHECK',{fontSize:'22px',fontStyle:'bold',color:'#fff0ad',stroke:'#394a39',strokeThickness:5}).setOrigin(.5).setDepth(5)}));}else{let i=0;for(const [a,b] of [[0,1810],[2050,E.W]])for(let x=a;x<b;x+=650)groundChunk(this,x,Math.min(x+650,b),i++);bridge(this);g.platforms.forEach((l,i)=>ledge(this,l,i));scenery(this);}
 this.actor=this.textures.createCanvas('actors',VW,H);this.actorCtx=this.actor.getContext();this.actorImage=this.add.image(0,0,'actors').setOrigin(0).setScrollFactor(0).setDepth(10);
 const dust=this.make.graphics({x:0,y:0,add:false});dust.fillStyle(0xffffff,1);dust.fillCircle(8,8,7);dust.generateTexture('paperDust',16,16);dust.destroy();
 this.dust=this.add.particles(0,0,'paperDust',{emitting:false,lifespan:{min:260,max:480},speedX:{min:-65,max:65},speedY:{min:-75,max:-20},gravityY:120,scale:{start:.55,end:0},alpha:{start:.55,end:0},tint:[0xe5d5a8,0xc3b58b,0xf4e7c6]}).setDepth(12);
 this.spark=this.add.particles(0,0,'paperDust',{emitting:false,lifespan:{min:250,max:650},speed:{min:35,max:145},angle:{min:0,max:360},gravityY:35,scale:{start:.45,end:0},alpha:{start:.9,end:0},tint:[0xfff5c5,0xffcf69,0xffffff]}).setDepth(22);
 this.cameras.main.fadeIn(420,18,38,31);
 this.glow=this.add.graphics().setScrollFactor(0).setDepth(21);this.lastHud=0;this.lastFlash=-9;this.lastShake=-9;
 this.cameras.main.setBounds(0,0,g.parkour?.width||E.W,H).setScroll(g.cam,0);this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');this.events.once('shutdown',()=>{scene=null});this.load.on('loaderror',f=>console.warn('asset',f.key));hud();if(g.rpg.cleared)showEnd();
}
// A shallow visual walking lane, with the original side-scrolling combat and
// jump collision plane intact. Bridges and small platforms remain single-lane.
function updateLane(p,dt){
 const onTrail=p.grounded&&Math.abs(p.y-heightAt(p.x))<5&&(p.x<1770||p.x>2090);
 const input=(key.has('ArrowDown')||key.has('KeyS')?1:0)-(key.has('ArrowUp')||key.has('KeyW')?1:0)+slideDepth;
 let lane=p.lane||0;
 let next=onTrail&&!p.melee&&!p.pose&&!p.hurt&&!p.dash&&!p.flight?Math.max(-12,Math.min(12,lane+Math.max(-1,Math.min(1,input))*dt*48)):lane;
 if(!onTrail)next=lane*Math.max(0,1-dt*12);
 p.lane=next;
 if(onTrail&&Math.abs(next-lane)>.05&&p.mode==='idle'){
   const before=p.phase,after=before+dt*1.45;
   p.mode='walk';p.phase=after%1;p.laneWalking=true;p.motion=null;
   if(Math.floor(before*2)!==Math.floor(after*2))g.events.push('step');
 }else p.laneWalking=false;
}
function update(time,delta){if(!g||scene!==this)return;let dt=Math.min(.04,delta/1000),p=g.player;
 if(!paused&&$('entry-gate')?.hidden!==false){musicTick();if(g.hitStop>0){g.hitStop=Math.max(0,g.hitStop-dt);}else{(g.parkour?stepCourse.bind(null):((dt,input)=>P.step(g,dt,input)))(dt,{left:key.has('ArrowLeft')||key.has('KeyA')||left.size>0,right:key.has('ArrowRight')||key.has('KeyD')||right.size>0,moveStrength:slideId!==null?slideStrength:undefined,jump});if(!g.parkour)updateLane(p,dt);jump=false;}const ev=g.events.splice(0);let impactPlayed=false;for(const s of ev.slice(-8)){if(s==='hitPhysical'||s==='hitHeavy'){if(!impactPlayed)fx(ev.includes('hitHeavy')?'hitHeavy':'hitPhysical');impactPlayed=true;}else fx(s);}if(ev.includes('dodge'))this.dust.explode(14,p.x,p.y);if(ev.includes('land'))this.dust.explode(9,p.x,p.y);if(ev.includes('jump'))this.dust.explode(5,p.x,p.y);if(ev.includes('coin'))this.spark.explode(7,p.x,p.y-45);
 if(ev.includes('level')){this.spark.explode(24,p.x,p.y-65);this.cameras.main.flash(220,255,238,170,false);}
 if(ev.includes('defeat'))this.cameras.main.shake(160,.004);if(ev.includes('ultimate')){this.cameras.main.shake(260,.005);this.spark.explode(28,p.x,p.y-60);}if(ev.includes('hurt'))this.cameras.main.shake(115,.004);if(ev.some(s=>['coin','level','drop','supply'].includes(s))||time-lastSave>3000){lastSave=time;save()}if(!g.parkour){if(g.rpg.ko)showKO();else if(g.rpg.cleared)showEnd();}
 let nowArea=g.parkour?-1:areaAt(p.x);if(nowArea!==area){area=nowArea;$('area-name').textContent=areaNames[area];if(!g.rpg.cleared){g.notice=areaNames[area];g.noticeT=2.3;}}
 }
 const target=Phaser.Math.Clamp(p.x-VW*(p.dir>0?.32:.64)+p.vx*.17,0,Math.max(0,(g.parkour?.width||E.W)-VW));g.cam+=(target-g.cam)*Math.min(1,dt*6+.024);this.cameras.main.setScroll(g.cam,0);
 this.bgForest.x=-Math.min(520,g.cam*.17);this.bgForest.y=-48;this.bgCave.x=-Math.min(480,Math.max(0,(g.cam-2650))*.25);this.bgCave.y=-12;this.bgCave.alpha=g.parkour?.i===0?Math.max(0,1-Math.abs(p.x-3600)/1050)*.62:Phaser.Math.Clamp((p.x-3250)/650,0,1);
 const bc=this.backdrop.getContext();bc.globalAlpha=1;bc.fillStyle='#779e80';bc.fillRect(0,0,VW,H);bc.drawImage(this.textures.get('forest').getSourceImage(),this.bgForest.x,-48,VW+520,H+70);if(this.bgCave.alpha>0){bc.globalAlpha=this.bgCave.alpha;bc.drawImage(this.textures.get('grotto').getSourceImage(),this.bgCave.x,-12,VW+480,H+20);bc.globalAlpha=1;}if(g.parkour){const fog=bc.createLinearGradient(0,H-145,0,H);fog.addColorStop(0,'#253e3600');fog.addColorStop(1,'#16332ee6');bc.fillStyle=fog;bc.fillRect(0,H-145,VW,145);}this.backdrop.refresh();
 if(g.parkour?.i===0){CourseArt.draw(this,g)}else if(g.parkour){const q=this.courseGraphics;q.clear();for(const l of g.platforms){const img=this.coursePads[l.id];img.setVisible(!l.broken);img.setPosition(l.x-10,l.y-15);img.setAlpha(l.crumble>0?.68+.32*Math.cos(l.crumble*34):1);if(l.broken)continue;const x=l.x,y=l.y,w=l.w;if(l.kind==='move'||l.kind==='break'||l.kind==='goal'||l.kind==='check'){q.fillStyle(l.kind==='break'?0xe6a06c:l.kind==='move'?0x9ee5eb:0xffdf86,.9);q.fillRoundedRect(x,y-4,w,8,3);q.lineStyle(2,0x5c4835,.85);if(l.kind==='break')for(let j=17;j<w-8;j+=27){q.lineBetween(x+j,y+8,x+j-6,y+21);q.lineBetween(x+j-6,y+21,x+j+2,y+35)}}}}A.render(this.actorCtx,g,VW,H,rigs,R,null,images);this.actor.refresh();
 this.glow.clear();for(let i=0;i<16;i++){const x=(i*157+Math.sin(g.t*.45+i)*21)%VW,y=60+(i*97)%470+Math.sin(g.t*.7+i)*12;this.glow.fillStyle(i%3?0xffe5a0:0xaadee7,.16+.14*(1+Math.sin(g.t*2+i)));this.glow.fillCircle(x,y,1.6+(i%3)*.6)}
 if(time-this.lastHud>85){this.lastHud=time;hud()}
}
function setupHUD(){$('hero-face').src=campaign('portrait_'+g.selected);$('hero-name').textContent=P.names[g.selected];$('spells').replaceChildren();buttons=[];artNames[g.selected].forEach((a,i)=>{let b=document.createElement('button');b.className='spell';b.innerHTML='<img src="'+magic(a)+'" alt=""><b>'+labels[i]+'</b><small></small>';b.title=E.MAGIC[g.selected][E.ACTIONS[i]];b.addEventListener('pointerdown',e=>{e.preventDefault();cast(i)});b.addEventListener('click',e=>{if(e.detail===0)cast(i)});$('spells').append(b);buttons.push(b)});hud()}
function hud(){if(!g)return;let r=g.rpg,p=g.player,boss=g.targets.at(-1);$('level').textContent='Lv.'+r.level;if(g.parkour){$('area-name').textContent=T.courses[g.parkour.i].name;$('coins').textContent=T.timeText(g.t);$('remain').textContent='落下 '+g.parkour.falls+' 回'+(g.parkour.i===0?'　✦ '+ParkourCourse.stars(g.parkour)+'/5':'');$('course-zone').hidden=g.parkour.i!==0;$('course-zone').textContent=ParkourCourse.stages[Math.max(0,g.parkour.section)]?.name||'';$('message').classList.toggle('on',g.noticeT>0);$('message').textContent=g.notice;$('boss').hidden=true;$('progress').style.width=pct(p.x,g.parkour.width);$('hp-bar').style.width='100%';$('hp-text').textContent='アスレ';$('mp-bar').style.width='100%';$('mp-text').textContent=T.courses[g.parkour.i].rank;return;}$('course-zone').hidden=true;$('hp-bar').style.width=pct(p.hp,p.maxHp);$('hp-text').textContent='HP '+p.hp+'/'+p.maxHp;$('mp-bar').style.width=pct(r.mp,r.maxMp);$('mp-text').textContent='MP '+Math.floor(r.mp)+'/'+r.maxMp;$('xp-bar').style.width=r.level<P.levels.length?pct(r.xp-P.levels[r.level-1],P.levels[r.level]-P.levels[r.level-1]):'100%';$('coins').textContent='◆ '+r.lints+' リント';let n=g.targets.filter(t=>!t.boss&&!t.dead).length;$('remain').textContent=n?'魔物 残り '+n+' 匹':boss.dead?'リントを拾おう':'デカスライム出現';$('message').classList.toggle('on',g.noticeT>0);$('message').textContent=g.notice;$('boss').hidden=boss.locked||boss.dead||Math.abs(p.x-boss.x)>580;$('boss-bar').style.width=pct(boss.hp,boss.max);$('progress').style.width=pct(p.x,E.W);$('hp-use').querySelector('span').textContent='×'+r.items.hp;$('mp-use').querySelector('span').textContent='×'+r.items.mp;$('hp-use').disabled=!r.items.hp||p.hp>=p.maxHp;$('mp-use').disabled=!r.items.mp||r.mp>=r.maxMp-.1;buttons.forEach((b,i)=>{let l=r.level<E.UNLOCK[i];b.classList.toggle('locked',l);b.classList.toggle('cool',g.cd[i]>.01);b.style.setProperty('--remaining',pct(g.cd[i],Math.max(.25,E.cooldown(g.selected,i))));b.querySelector('small').textContent=l?'Lv.'+E.UNLOCK[i]:'MP '+E.MP_COST[i]})}
function normalAttack(){unlock();if(g&&!g.parkour&&!paused&&scene&&$('entry-gate')?.hidden!==false)E.normalAttack(g)}
$('attack').onpointerdown=e=>{e.preventDefault();normalAttack()};$('attack').onclick=e=>{if(e.detail===0)normalAttack()};
function cast(i){unlock();if(g&&!g.parkour&&!paused&&scene&&E.cast(g,i)){save();hud()}}
function use(id){unlock();if(g&&!g.parkour&&P.use(g,id)){fx('heal');save();hud();if(paused)showMenu()}}
$('hp-use').onclick=()=>use('hp');$('mp-use').onclick=()=>use('mp');
function bind(id,set){let b=$(id);b.onpointerdown=e=>{e.preventDefault();unlock();set.add(e.pointerId);b.classList.add('held');try{b.setPointerCapture(e.pointerId)}catch(_){}};for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{set.delete(e.pointerId);b.classList.toggle('held',set.size>0)})}
const slidePad=$('slide-pad');let slideId=null,slideStart=0,slideY=0,slideStrength=0,slideDepth=0,slideDir=0,lastFlickDir=0,lastFlickAt=0;
function resetSlide(){if(slideId!==null){left.delete(slideId);right.delete(slideId);}slideId=null;slideDir=0;slideStrength=0;slideDepth=0;slidePad.classList.remove('active');slidePad.style.setProperty('--slide','0px');slidePad.style.setProperty('--slide-y','0px');}
slidePad.onpointerdown=e=>{if(slideId!==null)return;e.preventDefault();unlock();slideId=e.pointerId;slideStart=e.clientX;slideY=e.clientY;const rect=slidePad.getBoundingClientRect();slidePad.style.setProperty('--origin-x',(e.clientX-rect.left)+'px');slidePad.style.setProperty('--origin-y',(e.clientY-rect.top)+'px');slidePad.classList.add('active');try{slidePad.setPointerCapture(e.pointerId)}catch(_){}};
slidePad.onpointermove=e=>{if(e.pointerId!==slideId)return;e.preventDefault();const dx=e.clientX-slideStart,limit=29;slideStrength=Math.max(0,Math.min(1,(Math.abs(dx)-8)/21));const dy=e.clientY-slideY;slideDepth=Math.sign(dy)*Math.max(0,Math.min(1,(Math.abs(dy)-8)/21));slidePad.style.setProperty('--slide-y',Math.max(-limit,Math.min(limit,e.clientY-slideY))+'px');slidePad.style.setProperty('--slide',Math.max(-limit,Math.min(limit,dx))+'px');left.delete(slideId);right.delete(slideId);if(dx<-8)left.add(slideId);if(dx>8)right.add(slideId);const dir=dx<-18?-1:dx>18?1:0;if(dir&&dir!==slideDir){const now=performance.now();if(dir===lastFlickDir&&now-lastFlickAt<300&&g&&!g.parkour&&!paused&&$('entry-gate')?.hidden!==false){E.dodge(g,dir);lastFlickAt=0;lastFlickDir=0;}else{lastFlickDir=dir;lastFlickAt=now;}}if(dir||Math.abs(dx)<8)slideDir=dir;};
for(const n of ['pointerup','pointercancel','lostpointercapture'])slidePad.addEventListener(n,e=>{if(e.pointerId===slideId)resetSlide()});
$('jump').onpointerdown=e=>{e.preventDefault();unlock();jump=true};$('jump').onclick=e=>{if(e.detail===0)jump=true};
addEventListener('keydown',e=>{if($('stage').hidden||!g)return;const allowed=['ArrowLeft','ArrowRight','KeyA','KeyD','Space','ArrowUp','ArrowDown','KeyW','KeyS','KeyZ','KeyX','KeyC','KeyV','KeyJ','Escape'];if(!allowed.includes(e.code))return;if(e.code==='Escape'){if(paused&&!g.rpg.ko&&!g.rpg.cleared)close();else if(!paused)showMenu();return}if(paused)return;e.preventDefault();unlock();key.add(e.code);if(e.repeat)return;if(e.code==='KeyJ')normalAttack();if(e.code==='Space'||(g.parkour&&['ArrowUp','KeyW'].includes(e.code)))jump=true;const i=['KeyZ','KeyX','KeyC','KeyV'].indexOf(e.code);if(i>=0)cast(i)});addEventListener('keyup',e=>key.delete(e.code));addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{clear();save()});
function modal(title,html,closable=true){$('overlay').classList.remove('illustrated');$('overlay').style.backgroundImage='';paused=true;clear();save();$('overlay').hidden=false;$('modal-title').textContent=title;$('modal-content').innerHTML=html;$('close').hidden=!closable;return $('modal-content')}
function close(){if(!$('hub').hidden){$('overlay').hidden=true;townPage('town');return}if(!g||g.parkour?.done||g.rpg.ko||g.rpg.cleared)return;paused=false;$('overlay').hidden=true;clear();unlock()}
$('close').onclick=close;$('menu').onclick=showMenu;
function illustrated(key){const o=$('overlay');o.classList.add('illustrated');o.style.backgroundImage='url("'+campaign(key)+'")';}
function itemCard(id,name,detail,art,equipped=false){return '<button id="'+id+'" class="item-card'+(equipped?' equipped':'')+'">'+(art?'<img src="'+campaign(art)+'" alt="">':'<span class="item-symbol">🛡️</span>')+'<span><b>'+name+'</b><small>'+detail+'</small></span></button>';}
function showMenu(){if(g?.parkour){const e=modal('アスレ中断','<div class="modal-actions"><button id="course-resume">続ける</button><button id="course-quit">街へ帰る</button></div>');e.querySelector('#course-resume').onclick=close;e.querySelector('#course-quit').onclick=()=>openTown();return}if(!g||g.rpg.ko||g.rpg.cleared)return;const r=g.rpg,w=P.weapons[g.selected],e=modal('冒険の手帳','<div class="modal-hero"><img src="'+campaign('portrait_'+g.selected)+'" alt=""><p><strong>'+P.names[g.selected]+' Lv.'+r.level+'</strong><br>攻撃 '+r.attack+'　防御 '+r.defense+'<br>'+r.lints+' リント</p></div><div class="item-grid">'+itemCard('equip-w',w.name,r.weapon?'✓ 装備中':r.ownedWeapon?'装備する':'未所持',w.id,!!r.weapon)+itemCard('equip-a',P.armor.name,r.armor?'✓ 装備中':r.ownedArmor?'装備する':'未所持',null,r.armor)+itemCard('heal-menu','緑の金平糖','所持 ×'+r.items.hp,'hp')+itemCard('mp-menu','青の金平糖','所持 ×'+r.items.mp,'mp')+'</div><div class="modal-actions"><button id="shop">装備屋ミーナに注文する</button><button id="title-menu">セーブしてタイトルへ</button></div>');illustrated('portrait_'+g.selected);const equip=id=>{if(P.equip(g,id)){fx('equip');save();hud();showMenu()}else shop()};e.querySelector('#equip-w').onclick=()=>equip(w.id);e.querySelector('#equip-a').onclick=()=>equip('armor');e.querySelector('#heal-menu').onclick=()=>use('hp');e.querySelector('#mp-menu').onclick=()=>use('mp');e.querySelector('#shop').onclick=shop;e.querySelector('#title-menu').onclick=title}
function shop(){const r=g.rpg,w=P.weapons[g.selected],e=modal('ミーナの装備店','<p id="shop-msg">所持金 '+r.lints+' リント</p><div class="item-grid">'+itemCard('buy-w',w.name,r.ownedWeapon?(r.weapon?'✓ 装備中・外す':'装備する'):w.price+' リント',w.id,!!r.weapon)+itemCard('buy-a',P.armor.name,r.ownedArmor?(r.armor?'✓ 装備中・外す':'装備する'):P.armor.price+' リント',null,r.armor)+itemCard('buy-h','緑の金平糖','5 リント / 所持 '+r.items.hp,'hp')+itemCard('buy-m','青の金平糖','5 リント / 所持 '+r.items.mp,'mp')+'</div><div class="modal-actions"><button id="shop-back">手帳に戻る</button></div>');illustrated('shop');const buy=id=>{let msg;if(id===w.id&&r.ownedWeapon||id==='armor'&&r.ownedArmor){P.equip(g,id);msg='装備を変更しました';fx('equip')}else{msg=P.buy(g,id);fx(msg==='購入しました！'?'coin':'step')}save();hud();shop();$('shop-msg').textContent=msg+'　所持金 '+r.lints+' リント'};e.querySelector('#buy-w').onclick=()=>buy(w.id);e.querySelector('#buy-a').onclick=()=>buy('armor');e.querySelector('#buy-h').onclick=()=>buy('hp');e.querySelector('#buy-m').onclick=()=>buy('mp');e.querySelector('#shop-back').onclick=$('hub').hidden?showMenu:close}
function showKO(){const e=modal('力尽きてしまった…','<p>倒した敵、経験値、リントはそのまま。体力を回復して、冒険を続けよう。</p><div class="modal-actions"><button class="primary" id="retry">休んで再挑戦</button><button id="ko-title">タイトルへ</button></div>',false);e.querySelector('#retry').onclick=()=>{P.rest(g);g.player.x=Math.max(165,g.player.x-120);g.player.y=heightAt(g.player.x);g.player.inv=2;save();close()};e.querySelector('#ko-title').onclick=()=>{P.rest(g);openTown()}}
function showEnd(){const e=modal('泉に光が戻った！','<img class="shop-art" src="'+campaign('town')+'" alt="村"><p>村長「'+P.names[g.selected]+'さん、本当にありがとう！ あなたのおかげで泉が元通りになったよ。」</p><p>レベル '+g.rpg.level+'　獲得 '+g.rpg.lints+' リント</p><div class="modal-actions"><button class="primary" id="end-title">村へ帰る</button></div>',false);e.querySelector('#end-title').onclick=()=>openTown('村に光が戻った！')}
})();



