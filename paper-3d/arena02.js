(function(){'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ashKeys=[
 // source cell, hip anchor, sole baseline, fist socket, glove clipping polygon, sword direction
 {cell:[0,0],hip:320,sole:465,grip:[311,346],hand:[[281,328],[306,312],[331,327],[344,351],[331,366],[307,367],[282,351]],angle:-55,dx:0},
 {cell:[512,0],hip:807,sole:465,grip:[701,239],hand:[[678,215],[704,208],[725,222],[730,249],[713,273],[687,268],[675,244]],angle:-143,dx:-10},
 {cell:[1024,0],hip:1284,sole:464,grip:[1365,165],hand:[[1328,161],[1352,137],[1378,135],[1397,151],[1394,171],[1375,193],[1353,193]],angle:-105,dx:3},
 {cell:[0,512],hip:320,sole:983,grip:[430,828],hand:[[399,804],[424,801],[449,815],[458,833],[450,850],[433,856],[413,843],[393,828]],angle:14,dx:32},
 {cell:[512,512],hip:779,sole:984,grip:[848,903],hand:[[811,880],[833,863],[855,868],[875,889],[876,909],[860,927],[834,922],[816,908]],angle:27,dx:24},
 {cell:[1024,512],hip:1275,sole:986,grip:[1269,868],hand:[[1232,850],[1258,832],[1283,841],[1298,860],[1289,879],[1274,891],[1251,881],[1235,866]],angle:-52,dx:0}
];
const ashHeads=[
 {pivot:[318,227],angle:5,poly:[[155,0],[418,0],[418,219],[402,225],[365,232],[330,225],[305,225],[268,235],[223,235],[185,229],[155,208]]},
 {pivot:[776,218],angle:9,poly:[[610,0],[875,0],[875,205],[859,211],[827,218],[789,214],[757,220],[727,223],[722,214],[708,208],[688,212],[678,228],[650,228],[620,210],[610,190]]},
 {pivot:[1237,211],angle:7,poly:[[1088,0],[1334,0],[1334,123],[1327,126],[1327,161],[1317,177],[1298,198],[1274,208],[1237,213],[1200,230],[1164,239],[1130,235],[1106,217],[1090,196]]},
 {pivot:[333,746],angle:4,poly:[[185,512],[449,512],[449,753],[433,765],[399,765],[367,753],[330,742],[290,739],[242,732],[218,717],[202,702],[185,660]]},
 {pivot:[807,770],angle:0,poly:[]},
 {pivot:[1252,751],angle:5,poly:[[1100,512],[1370,512],[1370,747],[1350,753],[1306,752],[1265,746],[1230,754],[1191,755],[1150,747],[1114,723],[1100,688]]}
];
function ashHeadDraw(ctx,sheet,k,adjust){
 const [cx,cy]=k.cell,head=ashHeads[ashKeys.indexOf(k)];
 const draw=()=>ctx.drawImage(sheet,cx,cy,512,512,0,0,512,512);
 if(!adjust||!head.angle){draw();return;}
 function path(){head.poly.forEach(([x,y],i)=>i?ctx.lineTo(x-cx,y-cy):ctx.moveTo(x-cx,y-cy));ctx.closePath();}
 ctx.save();ctx.beginPath();ctx.rect(0,0,512,512);path();ctx.clip('evenodd');draw();ctx.restore();
 // Keep a narrow existing hair/scarf overlap under the turning head.
 ctx.save();ctx.beginPath();path();ctx.clip();const seam=[211,193,211,716,0,733][ashKeys.indexOf(k)]-cy;
 ctx.beginPath();ctx.rect(0,seam,512,512-seam);ctx.clip();draw();ctx.restore();
 ctx.save();ctx.translate(head.pivot[0]-cx,head.pivot[1]-cy);ctx.rotate(head.angle*Math.PI/180);ctx.translate(cx-head.pivot[0],cy-head.pivot[1]);ctx.beginPath();path();ctx.clip();draw();ctx.restore();
}

// Reuse the approved hand-drawn poses, but change their order and timing so
// the return strike rises and the finisher has a deliberate overhead wind-up.
const ashCombos=[
 null,
 {duration:.30,hit:.11,frames:[[0,0],[.025,1],[.075,2],[.105,3],[.145,4],[.235,5]],trail:[2,3,4]},
 {duration:.30,hit:.10,frames:[[0,4],[.055,3],[.10,2],[.235,5]],trail:[4,3,2]},
 {duration:.38,hit:.17,frames:[[0,2],[.163,3],[.208,4],[.305,5]],trail:[2,3,4]}
];
function ashComboPose(p){
 const combo=Math.max(1,Math.min(3,p.combo||1)),seq=ashCombos[combo],elapsed=clamp(seq.duration-p.melee,0,seq.duration);
 let idx=seq.frames[0][1];for(const f of seq.frames)if(elapsed+1e-8>=f[0])idx=f[1];
 if(p.comboQueued&&idx===5)idx=combo===1?4:combo===2?2:5;
 const power=combo===3?Math.max(0,1-Math.abs(elapsed-.20)/.14):0;
 return {combo,seq,elapsed,idx,power};
}
function drawAshTrail(c,pose,weapon,s){
 const {seq,elapsed,combo}=pose,age=elapsed-seq.hit;
 if(age<-.018||age>.12)return;
 const opacity=clamp(1-Math.max(0,age)/.12,0,1)*.65;
 const n=weapon?105*equipped().range:26,inner=weapon?70*equipped().range:16,angles=seq.trail.map(i=>ashKeys[i]);
 // Interpolate the actual tip arc between the drawn hand positions.
 const points=[];for(let j=0;j<angles.length-1;j++){const a=angles[j],b=angles[j+1];for(let k=0;k<=6;k++){
  const t=k/6,q=a.angle+(b.angle-a.angle)*t,rad=q*Math.PI/180;
  const x=(a.grip[0]-a.hip)*s+(b.grip[0]-b.hip-a.grip[0]+a.hip)*s*t+(a.dx+(b.dx-a.dx)*t)*.58;
  const y=(a.grip[1]-a.sole)*s+(b.grip[1]-b.sole-a.grip[1]+a.sole)*s*t;
  points.push({x,y,rad});
 }}
 const count=Math.max(3,Math.ceil(points.length*clamp((age+.04)/.075,.18,1))),part=points.slice(0,count);
 const radius=n*(combo===3?1.10:1),tone=style();
 const path=(side,reverse=false)=>{
  const a=part.map((q,j)=>{
   const f=j/(part.length-1),r=radius-side*(radius-inner)*Math.pow(Math.sin(f*Math.PI),.82);
   return [q.x+Math.cos(q.rad)*r,q.y+Math.sin(q.rad)*r]
  });
  if(reverse)a.reverse();
  if(reverse)c.lineTo(...a[0]);else c.moveTo(...a[0]);
  for(let j=1;j<a.length-1;j++)c.quadraticCurveTo(...a[j],(a[j][0]+a[j+1][0])*.5,(a[j][1]+a[j+1][1])*.5);
  c.lineTo(...a[a.length-1])
 };
 c.save();c.globalAlpha*=opacity*(weapon?1:.48);
 const grad=c.createLinearGradient(0,-170,0,12);
 grad.addColorStop(0,combo===2?tone.light:tone.color);grad.addColorStop(.55,tone.light);grad.addColorStop(1,combo===2?tone.color:'#fffbd6');
 c.fillStyle=grad;c.beginPath();path(0);path(1,true);c.closePath();c.fill();
 c.lineCap='round';c.lineJoin='round';c.globalAlpha=Math.min(1,c.globalAlpha*1.6);
 c.beginPath();path(0);c.strokeStyle='#fffce3';c.lineWidth=combo===3?4:2.8;c.stroke();
 c.beginPath();path(.28);c.strokeStyle=tone.light;c.lineWidth=1.5;c.stroke();
 c.restore();

}
function drawAshSlash(c,sheet,weapon,p,x,y,rigScale){
 const pose=ashComboPose(p),{idx,combo,power}=pose;
 // The illustrated attack frames have a larger native body than the walk rig.
 // Calibrate to the standing rig's proportions, anchored at the soles.
 const k=ashKeys[idx],cx=k.cell[0],cy=k.cell[1],s=rigScale*(.40/.46);
 c.save();c.translate(x,y);c.scale(p.meleeDir||p.dir,1);
 const dt=pose.elapsed-pose.seq.hit;
 const load=dt<0?Math.sin(Math.PI*pose.elapsed/pose.seq.hit):0;
 const release=Math.exp(-Math.pow((dt-.039)/.062,2));
 c.rotate(.043*release-.048*load);
 c.scale(1+.024*load,1-.052*load+.018*release);
 drawAshTrail(c,pose,weapon,s);
 c.translate(k.dx*.58+power*11-(k.hip-cx)*s,-(k.sole-cy)*s);c.scale(s,s);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 ashHeadDraw(c,sheet,k,true);
 if(weapon){
  const h=220*.44/.46*rigScale/s,w=h*(weapon.naturalWidth||weapon.width)/(weapon.naturalHeight||weapon.height);
  c.save();c.translate(k.grip[0]-cx,k.grip[1]-cy);c.rotate((k.angle+48)*Math.PI/180);
  c.drawImage(weapon,-w*.235,-h*.79,w,h);c.restore();
  c.save();c.beginPath();k.hand.forEach(([hx,hy],i)=>i?c.lineTo(hx-cx,hy-cy):c.moveTo(hx-cx,hy-cy));c.closePath();c.clip();
  c.drawImage(sheet,cx,cy,512,512,0,0,512,512);c.restore();
 }
 c.restore();
}

// 宵闇の龍は、紙細工の体を蛇腹のように折りながら漂う。
const RYU_SPEC={segments:11,bodyR:19,segArc:.42,fold:1.0,headR:30,wingR:52,glow:'#ffb06a'};
function ryuArtKey(){return 'ryu'+Math.floor(t*(RYU_SPEC.fold*3.2))%2}
function drawRyu(c,e,x,y,sc){
 const boss=!!e.boss,seed=e.seed||0,phase=t*1.7+seed;
 const R=RYU_SPEC.bodyR*sc,H=RYU_SPEC.headR*sc,dir=e.dir||-1;
 const stepBody=(i)=>{const u=i/(RYU_SPEC.segments-1),a=phase-i*RYU_SPEC.segArc;
  return {x:x+dir*((i-3)*R*.92)+Math.sin(a)*R*.26,y:y-Math.sin(u*Math.PI)*R*.55+Math.cos(a)*R*.30};};
 const pts=[];for(let i=0;i<RYU_SPEC.segments;i++)pts.push(stepBody(i));
 c.save();
 // 発光する影
 c.globalAlpha=.5;c.fillStyle='#3a1f38';
 c.beginPath();for(let i=0;i<pts.length;i++){const q=pts[i];i?c.lineTo(q.x,q.y+R*.5):c.moveTo(q.x,q.y+R*.5)}c.lineWidth=R*1.5;c.strokeStyle='#3a1f38';c.stroke();
 c.globalAlpha=1;
 // 体の紙片
 for(let i=pts.length-1;i>=0;i--){const q=pts[i],u=i/(pts.length-1);
  const w=R*(1.02-u*.55),h=R*(.86-u*.34);
  c.save();c.translate(q.x,q.y);c.rotate(Math.sin(phase-i*RYU_SPEC.segArc)*.28);
  c.fillStyle=i%2?'#2f2450':'#3d2c5e';
  paperPoly(c,[[-w,-h*.5],[w*.9,-h*.4],[w,h*.5],[-w*.85,h*.55]],2);
  c.fillStyle='#ffcf8a';c.globalAlpha=.55;
  paperPoly(c,[[-w*.2,-h*.5],[w*.2,-h*.5],[w*.1,-h*.1],[-w*.3,-h*.1]],1);c.globalAlpha=1;
  if(i>2&&i%3===0){const f=Math.sin(phase*1.6+i)*.5+.5;c.strokeStyle='#ffd9a0';c.globalAlpha=.25+f*.35;c.lineWidth=2*sc;
   c.beginPath();c.moveTo(-w*.6,h*.5);c.lineTo(w*.7,h*.42);c.stroke();c.globalAlpha=1;}
  c.restore();}
 // 背のたてがみ
 c.strokeStyle='#ffe6b0';c.globalAlpha=.8;c.lineWidth=2.4*sc;
 for(let i=0;i<pts.length;i+=1){const q=pts[i],n=3;
  for(let j=0;j<n;j++){const a=(j/(n-1)-.5)*1.1;c.beginPath();c.moveTo(q.x,q.y-R*.42);
   c.lineTo(q.x+Math.sin(a)*R*.5+dir*R*.2,q.y-R*(1.0+Math.cos(a)*.3));c.stroke();}}
 c.globalAlpha=1;
 // 翼
 const flap=Math.sin(t*3.1+seed)*.34,wing=RYU_SPEC.wingR*sc,q0=pts[2];
 for(const s of [-1,1]){c.save();c.translate(q0.x,q0.y-R*.2);c.rotate(s*(.5+flap));
  c.fillStyle='#efe0f2';paperPoly(c,[[0,0],[wing*.9,-wing*.5],[wing*1.25,wing*.05],[wing*.7,wing*.42]],1);
  c.fillStyle='#c9a7d8';paperPoly(c,[[0,wing*.1],[wing*.7,wing*.05],[wing*.45,wing*.36]],1);c.restore();}
 // 頭
 const hd=pts[0],ang=(pts[0].y-pts[1].y)/(pts[0].x-pts[1].x||1)*.5+Math.sin(phase)*.06;
 c.save();c.translate(hd.x,hd.y);c.rotate(ang);c.scale(dir,1);
 c.fillStyle='#2b2148';paperPoly(c,[[-H*.7,-H*.55],[H*.6,-H*.62],[H*1.05,-H*.1],[H*.95,H*.4],[H*.2,H*.62],[-H*.75,H*.5]],2);
 c.fillStyle='#ffbb78';c.globalAlpha=.9;paperPoly(c,[[-H*.1,H*.02],[H*.72,H*.12],[H*.6,H*.34],[H*.02,H*.3]],1);c.globalAlpha=1;
 c.fillStyle='#ffeec2';paperPoly(c,[[-H*.95,-H*.75],[-H*.3,-H*.92],[-H*.42,-H*.5]],1);
 c.fillStyle='#2b2148';paperPoly(c,[[-H*.98,-1.0],[-H*.34,-1.34],[-H*.44,-.72]],1);
 c.fillStyle='#1c1531';c.beginPath();c.arc(H*.34,-H*.22,H*.11,0,TAU);c.fill();
 c.fillStyle='#ffd06a';c.beginPath();c.arc(H*.36,-H*.24,H*.05,0,TAU);c.fill();
 c.strokeStyle='#ffe6b0';c.lineWidth=2.2*sc;c.globalAlpha=.9;
 c.beginPath();c.moveTo(H*.7,H*.05);c.bezierCurveTo(H*1.2,H*.0,H*1.5,-H*.3,H*1.7,H*.12);c.stroke();
 c.beginPath();c.moveTo(-H*.6,H*.3);c.bezierCurveTo(-H*1.1,H*.5,-H*1.3,H*.2,-H*1.45,H*.42);c.stroke();c.globalAlpha=1;
 c.fillStyle='#ff9a4d';c.globalAlpha=.75;paperPoly(c,[[-H*.2,H*.2],[H*.55,H*.3],[H*.5,H*.5],[-H*.25,H*.4]],1);c.globalAlpha=1;
 c.restore();
 // 尾
 const tail=pts[pts.length-1];c.save();c.translate(tail.x,tail.y);c.rotate(Math.sin(phase*.7)*.4);
 c.fillStyle='#ffd9a0';paperPoly(c,[[0,-R*.3],[R*1.5,-R*.62],[R*2.4,-R*.2],[R*1.5,R*.12],[0,R*.28]],1);c.restore();
 if(boss){c.globalAlpha=.16+Math.sin(t*2.6)*.05;c.fillStyle=RYU_SPEC.glow;
  c.beginPath();c.ellipse(x,y-R*.3,RYU_SPEC.wingR*2.4*sc,RYU_SPEC.wingR*1.5*sc,0,0,TAU);c.fill();c.globalAlpha=1;}
 c.restore();
}
// ===== 追加章の組み込み口 =====
// 本体の定義を書き換えず、あとから読み込んだファイルで章を足せるようにする。


const ISSEN_SPRITE={scale:.74,anchorX:400,soleY:490,gripX:603,gripY:218,weaponAngle:-.63};
const $=id=>document.getElementById(id), R=PaperGirlsRig, base='../paper-girls/assets/', camp=base+'campaign/', W=1280,H=720, back=274, depth=393, worldD=420, TAU=Math.PI*2;
const load=s=>new Promise((ok,no)=>{let i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error(s));i.src=s}), mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const zones=[
 {name:'こもれびの森',sub:'木漏れ日の広場',bg:camp+'forest_stage.webp',color:'#f9d687',palette:['#a7ca66','#e8f5ac','#83ac4d'],portal:0,enemies:['slime','mushroom','acorn','frog','crane','hedgehog','golem','wisp'],material:'森のかけら'},
 {name:'青晶の洞窟',sub:'水晶の泉',bg:'art/spring-grotto.webp',color:'#a1ece6',palette:['#70c4bc','#d0f9ff','#699fbb'],portal:4,enemies:['thorn','bat','slime','lantern','snail'],material:'青晶のかけら'},
 {name:'宵祭りの里',sub:'提灯の灯る夜',bg:'art/festival-field.svg',color:'#ffcf8a',palette:['#8e2f3f','#ffb45e','#3b2a5e'],portal:0,enemies:['chochin','kingyo','omen','taiko','hyoshigi','nezumi','kitsune','matsuri'],material:'祭りのかけら'}
];
let A={},rig,game,scene,c,canvasTex,art={}, mode='map', field=0, mission=0, stage=0,difficulty=0,paused=true, t=0,cam=0, noticeTime=0,hitstop=0,shake=0,flash=0,hudClock=0,stepClock=0,combo=0,comboTime=0, modalGate=null;
const player=()=>({id:'p1',x:0,z:260,dir:1,phase:0,speed:0,hp:100,maxHp:100,melee:0,combo:1,meleeDir:1,comboQueued:false,hitDone:false,inv:0,dodge:0,dx:0,dz:0,skill:0,slashCd:0,charge:null,dash:null,slashPose:0,slashFacing:1,airX:0,airZ:0,heal:0,h:0,vy:0,land:0,jumpCd:0,kx:0,kz:0});
let players=[player()],p=players[0],monsters=[],particles=[],drops=[],floaters=[],shots=[],effects=[],run=null, input={x:0,z:0,attack:false,skill:false,dodge:false,jump:false,slash:false},keys=new Set(),stick=null;
// Private invite-only two-player session. The host owns enemies and wave progression.
const mp={relay:null,role:null,remote:null,peer:null,paired:false,last:0,next:0,scene:'',sync:false,worldShots:[],worldEffects:[],runId:0,seq:0,events:new Set(),connecting:false};
const mpGuest=()=>mp.paired&&mp.role==='guest',mpHost=()=>mp.paired&&mp.role==='host';
const mpSame=()=>mp.paired&&mp.remote&&mp.remote.mode===mode&&(mode==='village'||mp.remote.field===field)&&(mode!=='battle'||mp.remote.stage===stage&&mp.remote.mission===mission&&mp.remote.wave===run?.wave);
const mpSend=m=>mp.relay?.send(m);
function mpPlayer(){return {mode,field,stage,mission,wave:run?.wave||0,x:p.x,z:p.z,h:p.h,dir:p.dir,phase:p.phase,speed:p.speed,hp:p.hp,maxHp:p.maxHp,rank:profile.rank,melee:p.melee,combo:p.combo,meleeDir:p.meleeDir,slashPose:p.slashPose,slashFacing:p.slashFacing,dodge:p.dodge,inv:p.inv,charge:p.charge?.kind||'',shots:mode==='battle'&&mpGuest()?shots.filter(b=>b.owner==='player').slice(0,24).map(mpShot):[]}}
function mpShot(b){return {owner:b.owner,type:b.type,x:b.x,z:b.z,h:b.h,vx:b.vx,vz:b.vz,r:b.r,color:b.color,light:b.light}}
function mpRun(){return {wave:run.wave,intermission:run.intermission,toSpawn:run.toSpawn,kills:run.kills,elapsed:run.elapsed,lint:run.lint,material:run.material,bag:{...run.bag},done:run.done,won:run.won}}
function mpWorld(){return {kind:'state',player:mpPlayer(),host:true,runId:mp.runId,difficulty,world:mode==='battle'&&run?{run:mpRun(),monsters:monsters.map(e=>({...e})),drops:drops.map(d=>({...d})),shots:shots.slice(-85).map(mpShot),beams:effects.filter(e=>e.type==='beam').map(e=>({...e}))}:null}}
function mpStatus(){const b=$('online');if(b)b.textContent=mp.paired?'2人':mp.relay?.ready?'招待中':mp.connecting?'接続中':'協力';const badge=$('partyStatus');if(badge){badge.hidden=!mp.paired;badge.textContent=mp.paired?(mp.role==='host'?'1P':'2P')+' · '+(performance.now()-mp.last>4500?'通信待ち':'協力中'):''}}
function mpStop(quiet=false){
 const guest=mpGuest();mp.relay?.close();Object.assign(mp,{relay:null,role:null,peer:null,paired:false,remote:null,connecting:false,last:0,scene:'',sync:false,worldShots:[],worldEffects:[],seq:0,events:new Set()});mpStatus();
 if(guest&&mode==='battle'&&!run?.done){openMap(0);if(!quiet)notice('接続終了。フィールドに戻りました',2.5)}
}
function mpSceneState(m){
 const v=m.player;if(!v||!['map','village','battle'].includes(v.mode))return;
 const key=v.mode+':'+v.field+':'+v.stage+':'+v.mission+':'+m.runId;
 if(mp.scene!==key){
  mp.scene=key;mp.sync=true;
  if(v.mode==='village')openVillage();else if(v.mode==='map')openMap(v.field);else startBattle(v.stage,m.difficulty||0,v.mission);
  mp.sync=false;p.x=clamp(v.x+(v.mode==='map'?12:48),45,v.mode==='map'?W-20:width()-45);p.z=v.z;
  if(v.mode==='battle')cam=clamp(p.x-W*.48,0,width()-W);
  if(v.mode==='village')cam=clamp(p.x-W*.5,0,width()-W);
  mp.worldShots=[];mp.worldEffects=[];
 }
 if(v.mode!=='battle'||!m.world||!run)return;
 const w=m.world,oldWave=run.wave,previous=monsters;
 if(run.done)return;
 if(oldWave!==w.run.wave){p.x=clamp(v.x+48,50,width()-50);p.z=v.z;cam=clamp(p.x-W*.48,0,width()-W);p.inv=.85;if(p.hp<=0)p.hp=Math.ceil(p.maxHp*.55);shots=[];effects=[];particles=[];if(w.run.wave>1)notice('WAVE '+w.run.wave+'　協力討伐！',2)}
 monsters=w.monsters||[];drops=w.drops||[];mp.worldShots=w.shots||[];mp.worldEffects=w.beams||[];
 if(oldWave===w.run.wave){for(const e of previous)if(e.hp>0&&!monsters.some(n=>n.id===e.id)&&!w.run.intermission){burst(e,e.boss);play('pop')}}
 Object.assign(run,w.run,{done:false});
 if(!run.bonus&&run.kills>run.sent){const missing=previous.filter(e=>!monsters.some(n=>n.id===e.id));for(let j=0,n=run.kills-run.sent;j<n;j++)sendBeads(missing[j]||p,1)}
 clearJewels();
 if(w.run.done){mp.sync=true;report(!!w.run.won);mp.sync=false}
}
function mpReceive(m){
 if(!mp.relay||!m||typeof m.kind!=='string')return;
 if(mp.peer&&m.id!==mp.peer)return;
 if(!mp.peer){if(!['hello','state'].includes(m.kind))return;mp.peer=m.id;mp.paired=true;mp.last=performance.now();mpStatus();if($('partyReady')){$('partyReady').textContent='2人がつながりました！';$('partyGo').hidden=false}if(mp.role==='host')mpSend(mpWorld())}
 mp.last=performance.now();
 if(m.kind==='hello'){if(mp.role==='host')mpSend(mpWorld());else mpSend({kind:'state',player:mpPlayer()});return}
 if(m.kind==='state'){
  if(m.seq<=mp.seq)return;mp.seq=m.seq;const q=m.player;if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.z)||!['map','village','battle'].includes(q.mode))return;
  mp.remote=q;if(mp.role==='guest'&&m.host)mpSceneState(m);return
 }
 // De-duplicate damage events (only one invited peer is accepted).
 if(mp.events.has(m.seq))return;mp.events.add(m.seq);if(mp.events.size>256)mp.events.delete(mp.events.values().next().value);
 if(m.kind==='hit'&&mpHost()&&mode==='battle'&&!run?.done&&mpSame()){
  const e=monsters.find(e=>e.id===m.enemy);if(!e||!Number.isFinite(m.n)||!Number.isFinite(m.x)||!Number.isFinite(m.z)||hypot(e.x-m.x,e.z-m.z)>670)return;
  damage(e,clamp(Math.round(m.n),1,320),!!m.heavy,{dir:m.dir===-1?-1:1,remote:true,originZ:m.z});
 }else if(m.kind==='hurt'&&mpGuest()&&mode==='battle'&&!run?.done&&Number.isFinite(m.n))hurt(clamp(m.n,1,50),Number(m.x)||p.x,Number(m.z)||p.z)
 else if(m.kind==='bye'){mpStop();notice('相手が退出しました',2)}
}
function mpTick(){
 const now=performance.now();if(!mp.relay?.ready||now<mp.next)return;mp.next=now+(mp.paired?110:850);
 if(!mp.paired){mpSend({kind:'hello'});return}
 if(now-mp.last>14000){mpStop();notice('通信が切れました。協力ボタンから再接続してください',3);return}
 if(mp.role==='host')mpSend(mpWorld());else mpSend({kind:'state',player:mpPlayer()});
}
function mpHurtRemote(n,x,z){if(mpHost()&&mpSame()&&mp.remote.hp>0)mpSend({kind:'hurt',n,x,z})}
function mpExitReached(){return p.x>width()-175||mpHost()&&mpSame()&&mp.remote.hp>0&&mp.remote.x>width()-175}
function partyMenu(){
 if(mode==='battle'&&!mp.relay){notice('協力ルームは村かフィールドで作成できます',2.5);return}
 // Menu intentionally does not expose chat, public discovery, or account data.
 const current=mp.relay,active=mp.paired;
 modal('<p class="eyebrow">ふたりで冒険</p><h2>プライベート協力ルーム</h2><p id="partyReady">'+(active?'2人がつながりました！':current?.ready?'相手の参加を待っています。':'別のWi-Fi・モバイル回線でも遊べます。')+'</p><p>招待した相手だけと接続します。ホストが行き先を選びます。</p>'+
 (current?'<label>招待コード<textarea id="partyCode" readonly rows="2">'+(current.code||'')+'</textarea></label><button id="partyCopy">コードをコピー</button><button id="partyGo" '+(active?'':'hidden')+'>冒険へ戻る</button><button id="partyLeave">ルームを閉じる</button>':'<label>招待コード<textarea id="partyJoinCode" rows="2" placeholder="ここに貼り付け"></textarea></label><button id="partyJoin">コードで参加</button><button id="partyCreate">ルームを作る</button><button id="partyAlt">別の無料中継で作る</button><p class="partyNote">無料中継の試験版です。接続できない場合は別の中継をお試しください。コードは相手だけに共有してください。</p>')+'<button id="partyBack">戻る</button>','../paper-3d/leaf-art.webp');
 button('partyBack',close);
 if(current){button('partyCopy',async()=>{const input=$('partyCode');input.select();try{await navigator.clipboard.writeText(input.value);$('partyReady').textContent='コピーしました。相手に送ってね！'}catch(_){try{document.execCommand('copy');$('partyReady').textContent='コードを選択しました。コピーして送ってね！'}catch(_){}}});button('partyGo',close);button('partyLeave',async()=>{await mpSend({kind:'bye'});mpStop();close()})}
 else{button('partyCreate',()=>partyConnect('host','','E'));button('partyAlt',()=>partyConnect('host','','H'));button('partyJoin',()=>partyConnect('guest',$('partyJoinCode').value))}
}
async function partyConnect(role,code,provider){
 if(mp.connecting)return;mpStop(true);mp.role=role;mp.connecting=true;mpStatus();
 const relay=new PartyRelay(mpReceive,status=>{if(status==='lost'&&mp.relay===relay){mpStop();notice('中継への接続が切れました',3);if($('partyReady'))partyMenu()}});mp.relay=relay;
 const status=$('partyReady');if(status)status.textContent='中継サーバーに接続中…';
 try{await relay.start(role,code,provider);if(mp.relay!==relay){relay.close();return}mp.connecting=false;mp.next=0;mpStatus();partyMenu();mpSend({kind:'hello'})}
 catch(e){if(mp.relay!==relay)return;mpStop(true);partyMenu();$('partyReady').textContent=e.message||'接続に失敗しました'}
}
const saveKey='paper-girls-3d-test-v1',fresh=()=>({lint:0,forest:0,crystal:0,rank:1,armor:0,clears:[0,0],xp:0,ore:0,fang:0,core:0,flame:0,stats:{power:0,guard:0,spirit:0,agility:0},daily:{date:'',used:{}},economy:2});
let profile=fresh();try{let q=JSON.parse(localStorage.getItem(saveKey));if(q&&Number.isFinite(q.lint)&&Array.isArray(q.clears))profile={...profile,...q,stats:{...profile.stats,...q.stats},economy:2};if(q&&!q.economy){if(q.rank===2)profile.rank=3;if(q.rank===3)profile.rank=4}}catch(_){}
// Keep existing characters, inventory and legacy clear records.
const missions=[
 [{name:'木漏れ日の広場',sub:'森の入り口',light:'#fff0c2'},{name:'古樹の奥地',sub:'森の主を討伐',light:'#d8e9a9'}],
 [{name:'水晶の泉',sub:'洞窟の入り口',light:'#c0e8e1'},{name:'月晶の最深部',sub:'洞窟の主を討伐',light:'#c6c9fa'}],
 [{name:'屋台通り',sub:'提灯の並ぶ露店を抜けて',light:'#ffd9a0'},{name:'社の石段',sub:'宵闇の龍を討伐',light:'#ffb27a'}]
];
if(!Array.isArray(profile.fieldClears)||profile.fieldClears.length!==2&&profile.fieldClears.length!==3){
 profile.fieldClears=[[(profile.clears[0]||0)>0,(profile.clears[0]||0)>0],[(profile.clears[1]||0)>0,(profile.clears[1]||0)>0]];
 if(profile.clears[1]>0)profile.fieldClears[0]=[true,true];
}
profile.fieldClears=profile.fieldClears.map(a=>[!!a?.[0],!!a?.[1]]);
while(profile.fieldClears.length<zones.length)profile.fieldClears.push([false,false]);
while(profile.clears.length<zones.length)profile.clears.push(0);
const fieldOpen=i=>i===0||!!profile.fieldClears[i-1]?.[1];
const missionOpen=(i,j)=>fieldOpen(i)&&(j===0||profile.fieldClears[i][0]);
profile.rank=clamp(Math.floor(Number(profile.rank)||1),1,12);profile.armor=clamp(profile.armor||0,0,3);
const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify(profile))}catch(_){}};
const weapons=[null,
 {name:'木の剣',atk:20,cost:0,mat:{},speed:1,range:1,desc:'旅人の頼れる相棒'},
 {name:'鉄の剣',atk:27,cost:85,mat:{ore:5,forest:3},speed:1,range:1,desc:'扱いやすい片手剣'},
 {name:'森守の剣',atk:33,cost:400,mat:{forest:8,fang:5},speed:1.05,range:1.05,desc:'森の力を宿した緑の刃'},
 {name:'蒼晶の剣',atk:44,cost:800,mat:{crystal:10,ore:8},speed:1,range:1.12,desc:'青水晶を削り出した長剣'},
 {name:'紅蓮の剣',atk:58,cost:2000,mat:{flame:5,core:2},speed:1,range:1.12,desc:'燃えるような紅の結晶'},
 {name:'騎士の剣',atk:36,cost:480,mat:{ore:12,fang:3},speed:.97,range:1.1,desc:'安定した威力と間合い'},
 {name:'巨鉄の大剣',atk:48,cost:720,mat:{ore:18,core:1},speed:.78,range:1.25,desc:'重い一撃・広い間合い'},
 {name:'銀翼の短剣',atk:25,cost:200,mat:{ore:5,fang:4},speed:1.35,range:.8,desc:'素早い連撃が得意'},
 {name:'花の剣',atk:32,cost:340,mat:{forest:12,crystal:2},speed:1.15,range:.95,desc:'花びらのように軽やか'},
 {name:'星屑の剣',atk:52,cost:1250,mat:{crystal:14,core:2},speed:1.08,range:1.14,desc:'星明かりをまとう魔法剣'},
 {name:'黒曜の剣',atk:66,cost:2500,mat:{ore:20,flame:4,core:3},speed:.9,range:1.17,desc:'黒い鉱石の鋭い一撃'},
 {name:'黄金の竜牙剣',atk:78,cost:3800,mat:{fang:24,flame:8,core:5},speed:.96,range:1.2,desc:'竜の牙を象った黄金の名剣'}
];
profile.ownedWeapons=Array.isArray(profile.ownedWeapons)?[...new Set([1,profile.rank,...profile.ownedWeapons.filter(n=>Number.isInteger(n)&&weapons[n])])]:Array.from({length:Math.min(profile.rank,5)},(_,i)=>i+1);
if(!profile.ownedWeapons.includes(profile.rank))profile.rank=1;
const weaponArt=n=>n===1?camp+'sword.webp':'art/weapons/weapon-'+n+'.webp';
const heldWeapon=()=>A['weapon'+profile.rank]||A.sword;
const equipped=()=>weapons[profile.rank];
const styles=[null,
 {color:'#ffe1ad',light:'#fff7dc',knock:1,label:'木の斬撃'},
 {color:'#a8c9e5',light:'#f2fbff',knock:1.15,label:'鋼の斬撃'},
 {color:'#96d65c',light:'#e4ffc1',knock:.9,label:'蔓の追撃',shot:'vine'},
 {color:'#75d9ff',light:'#e9fcff',knock:.9,label:'氷結・鈍足',slow:2.6},
 {color:'#ff782f',light:'#ffe5a0',knock:1.15,label:'炎の継続ダメージ',burn:2.8},
 {color:'#ffda75',light:'#fff8d6',knock:1.5,label:'強い怯み',stun:.48},
 {color:'#d9b498',light:'#fff1d7',knock:2.5,label:'豪快な吹き飛ばし',stun:.38},
 {color:'#beb0ff',light:'#f4eaff',knock:.48,label:'高速連撃'},
 {color:'#ff87b8',light:'#fff1e7',knock:.75,label:'花びら三方向',shot:'petal'},
 {color:'#be9aff',light:'#fff6a6',knock:1,label:'追尾する星',shot:'star'},
 {color:'#d75170',light:'#ffb1b0',knock:1.4,label:'貫通する闇の刃',shot:'dark'},
 {color:'#ffc955',light:'#fff9cb',knock:2,label:'竜牙の衝撃波',shot:'dragon'}
];
const style=()=>styles[profile.rank];
const armors=[{name:'旅人の服',def:0,cost:0,mat:{}},{name:'森の革鎧',def:2,cost:120,mat:{forest:5,fang:2}},{name:'鉄の胸当て',def:4,cost:350,mat:{ore:10,fang:4}},{name:'青晶の鎧',def:7,cost:700,mat:{crystal:10,core:1}}];
const mats={forest:'古木',crystal:'青水晶',ore:'鉄鉱石',fang:'魔物の牙',core:'ボスの核',flame:'炎の結晶'};
const MAT_CAP=99;profile.reserve=profile.reserve||{};for(const k of Object.keys(mats)){const n=Math.max(0,Math.floor(Number(profile[k])||0));if(n>MAT_CAP)profile.reserve[k]=(profile.reserve[k]||0)+n-MAT_CAP;profile[k]=Math.min(n,MAT_CAP)};
const carried=k=>Math.min(MAT_CAP,profile[k]+(run&&!run.done?((run.bag[k]||0)+(k===(stage?'crystal':'forest')?run.material:0)):0));
function grantMaterial(k,n){const accepted=Math.min(Math.max(0,n),MAT_CAP-profile[k]);profile[k]+=accepted;return accepted}
const atk=()=>weapons[profile.rank].atk+profile.stats.power;
const def=()=>armors[profile.armor].def+Math.floor(profile.stats.guard/3);
const trainingNames={power:'道場',guard:'防御修練場',spirit:'滝行',agility:'俊敏修練場'},statNames={power:'力',guard:'守り',spirit:'精神',agility:'俊敏'};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());
function daily(){if(profile.daily.date!==today()){profile.daily={date:today(),used:{}};save()}return profile.daily.used}
const level=()=>1+Math.floor(profile.xp/50);
const maxHp=()=>100+Math.min(60,(level()-1)*4);
const TOWN_W=2250,TOWN_FOOT=632;
const width=()=>mode==='village'?TOWN_W:mode==='map'?2350:2110;
const sx=x=>x-cam, sy=z=>back+z/worldD*depth, sc=z=>.34+.044*z/worldD;
const rand=(a,b)=>a+Math.random()*(b-a), hypot=(x,z)=>Math.hypot(x,z*1.15);
// An orthographic illustrated overworld, separate from combat projection.
const mapXY=(x,y)=>({x:x/1672*W,z:y/941*H});
const fieldXY=(x,y)=>({x:x*W,z:y*H});
const fieldGates=[
 [{...fieldXY(.10,.77),kind:'village',name:'リーフ村',sub:'ギルド・鍛冶屋・修行'},
  {...fieldXY(.36,.49),kind:'mission0',name:missions[0][0].name,sub:'ステージ 1'},
  {...fieldXY(.50,.18),kind:'mission1',name:missions[0][1].name,sub:'ステージ 2'},
  {...fieldXY(.91,.50),kind:'nextField',name:'青晶の洞窟へ',sub:'次のフィールド'}],
 [{...fieldXY(.07,.52),kind:'prevField',name:'こもれびの森へ',sub:'前のフィールド'},
  {...fieldXY(.30,.76),kind:'mission0',name:missions[1][0].name,sub:'ステージ 1'},
  {...fieldXY(.65,.25),kind:'mission1',name:missions[1][1].name,sub:'ステージ 2'},
  {...fieldXY(.91,.52),kind:'nextField',name:'宵祭りの里へ',sub:'次のフィールド'}] ,
 [{...fieldXY(.07,.78),kind:'prevField',name:'青晶の洞窟へ',sub:'前のフィールド'},
  {...fieldXY(.30,.70),kind:'mission0',name:missions[2][0].name,sub:'ステージ 1'},
  {...fieldXY(.72,.28),kind:'mission1',name:missions[2][1].name,sub:'ステージ 2'},
  {...fieldXY(.92,.24),kind:'endField',name:'龍の間',sub:'宵闇の龍が眠る'}]
];
const gateDefs=fieldGates[0];
// Each illustrated map has its own traced walkable trail and varying corridor width.
const fieldTrails=[
 [
  [[.08,.77,25],[.14,.74,26],[.23,.74,33],[.30,.69,26],[.34,.64,26],[.35,.57,25],[.36,.49,25],[.40,.41,29],[.47,.37,31],[.50,.42,29],[.58,.49,27],[.65,.48,30],[.72,.42,30],[.78,.38,25],[.82,.43,25],[.86,.50,30],[.92,.50,25]],
  [[.47,.37,31],[.47,.29,26],[.46,.22,24],[.47,.18,25],[.50,.18,25],[.54,.16,20]],
  [[.34,.64,27],[.37,.73,25],[.40,.80,28],[.46,.81,24],[.51,.79,19],[.56,.76,23],[.63,.71,25],[.69,.64,25],[.72,.57,18],[.71,.49,23],[.72,.42,30]]
 ],
 [
  [[.07,.52,22],[.12,.56,29],[.13,.63,27],[.12,.70,25],[.19,.76,30],[.25,.78,31],[.30,.76,32],[.37,.74,29],[.43,.69,28],[.47,.62,30],[.48,.54,27],[.54,.45,28],[.60,.40,31],[.61,.32,30],[.61,.26,28],[.65,.25,34],[.70,.26,29],[.75,.31,25],[.79,.36,29],[.78,.43,26],[.81,.49,29],[.86,.52,32],[.91,.52,25]]
 ]
,
 [
  [[.06,.80,24],[.13,.79,27],[.22,.76,30],[.31,.72,29],[.30,.70,26],[.24,.62,24],[.27,.53,24],[.35,.47,24],[.44,.43,25],[.52,.41,25],[.60,.38,24],[.66,.33,24],[.71,.30,25],[.72,.28,24],[.78,.32,19],[.83,.40,22],[.87,.48,23],[.90,.52,20]],
  [[.72,.28,24],[.76,.22,22],[.80,.17,23],[.85,.13,24],[.89,.11,22],[.92,.24,24]]
 ]
].map(paths=>paths.map(path=>path.map(([x,y,r])=>({...fieldXY(x,y),r}))));
function onFieldTrail(x,z){
 for(const path of fieldTrails[field])for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,u=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);if(Math.hypot(x-a.x-u*dx,z-a.z-u*dz)<=a.r+(b.r-a.r)*u)return true}
 return false;
}
const gateLocked=a=>a.kind==='mission1'?!missionOpen(field,1):a.kind==='nextField'?!fieldOpen(field+1):a.kind==='endField'?true:false;
const gateDone=a=>a.kind==='mission0'?profile.fieldClears[field][0]:a.kind==='mission1'?profile.fieldClears[field][1]:false;
// A side-on village has one walking lane, with entrances anchored to the art.
const villageGates=[
 {x:178,z:TOWN_FOOT,kind:'exit',name:'村の入り口',sub:'フィールドへ'},
 {x:645,z:TOWN_FOOT,kind:'shop',name:'ミーナの鍛冶屋',sub:'武器・防具の製作'},
 {x:1170,z:TOWN_FOOT,kind:'guild',name:'冒険者ギルド',sub:'冒険の案内'},
 {x:1780,z:TOWN_FOOT,kind:'dojo',name:'修練道場',sub:'力・守り・俊敏を鍛える'},
 {x:2140,z:TOWN_FOOT,kind:'spirit',name:'星の祠',sub:'精神を鍛える'}
];
const activeGates=()=>mode==='village'?villageGates:fieldGates[field];
function mapCanWalk(x,z){return mode==='village'?x>=56&&x<=TOWN_W-56&&Math.abs(z-TOWN_FOOT)<1:onFieldTrail(x,z)}
const nearestVillageGate=()=>villageGates.find(g=>Math.abs(g.x-p.x)<98);
let villageNPCs=[],villageRigs=[];
function updateVillage(dt){
 const [ix]=readInput(),n=Math.abs(ix),speed=270;
 if(n>.08)p.dir=ix>0?1:-1;
 p.x=clamp(p.x+ix*speed*dt,56,TOWN_W-56);p.z=TOWN_FOOT;
 p.speed+=(n*280-p.speed)*Math.min(1,dt*12);p.phase+=dt*1.9*n;
 const target=clamp(p.x-W*.5,0,TOWN_W-W);cam+=(target-cam)*Math.min(1,dt*9);
 if(n>.15){stepClock-=dt;if(stepClock<=0){play('step');stepClock=.23}}else stepClock=0;
 for(const a of villageNPCs){
  if(a.wait>0){a.wait-=dt;continue}
  a.x+=a.dir*a.speed*dt;a.phase+=dt*a.speed/110;
  if(a.x<a.min||a.x>a.max){a.x=clamp(a.x,a.min,a.max);a.dir*=-1;a.wait=.7+a.id*.22}
 }
 const near=nearestVillageGate(),btn=$('villageEnter');btn.hidden=!near; if(near&&btn.dataset.kind!==near.kind){btn.dataset.kind=near.kind;btn.textContent=near.kind==='exit'?'フィールドへ出る':near.name+' に入る'}
}
function enterVillageGate(){if(paused||mode!=='village')return;const near=nearestVillageGate();if(near){unlock();gate(near)}}
function resetInput(){keys.clear();input.attack=input.skill=input.dodge=input.jump=input.slash=false;stick=null;input.x=input.z=0;$('base').style.display='none'}
function notice(s,sec=2){$('notice').textContent=s;noticeTime=sec}
function hud(){
 $('hud').hidden=false;mpStatus();$('mode').textContent=mode==='village'?'育成・装備':mode==='map'?'フィールド '+(field+1)+' / '+zones.length:(difficulty===0?'初級':'上級')+' ・ ステージ '+(mission+1);
 $('name').textContent=mode==='village'?'リーフ村':mode==='map'?zones[field].name:missions[stage][mission].name;
 $('level').textContent='Lv.'+level();$('xp').style.width=(profile.xp%50*2)+'%';$('weapon').textContent=weapons[profile.rank].name;
 $('hp').style.width=clamp(p.hp/p.maxHp*100,0,100)+'%';$('hpText').textContent=Math.ceil(p.hp)+' / '+p.maxHp;
 $('money').textContent='◆ '+(profile.lint+(run?.lint||0))+' リント';
 $('wave').textContent=mode==='map'?'ステージ '+profile.fieldClears[field].filter(Boolean).length+' / 2 クリア':mode!=='battle'?'':run?(run.intermission?'WAVE '+run.wave+' CLEAR　右へ進もう':'WAVE '+run.wave+' / 3　残り '+(monsters.length+run.toSpawn)):'';
 $('actions').hidden=mode!=='battle';if(mode!=='village')$('villageEnter').hidden=true;$('heal').disabled=p.heal<=0||p.hp===p.maxHp;$('healText').textContent='回復 ×'+p.heal;
 if($('skill').querySelector('img').getAttribute('src')!==weaponArt(profile.rank))$('skill').querySelector('img').src=weaponArt(profile.rank);$('skill').disabled=p.skill>0;$('skillText').textContent=p.skill>0?Math.ceil(p.skill)+' 秒':'武器奥義';$('slash').disabled=p.slashCd>0;$('slashText').textContent=p.slashCd>0?Math.ceil(p.slashCd)+' 秒':'一閃';
 $('combo').textContent=combo>1&&comboTime>0?combo+' HIT':'';
 $('tip').textContent=mode==='village'?'左右にスライドして歩く　お店の前で入る':mode!=='battle'?'左側をスライドして移動　入口に近づこう':'左側で移動　右側で攻撃・技・ジャンプ・回避';
}
let sound=true, ac, samples={}, audioLoading=false, lastHitSound=-1,lastStep=-1,lastSwing=-1;
// Streaming BGM: one media source per area, Web Audio gain for mobile volume control.
const bgmTracks={map:{file:'bgm-field',level:.17},village:{file:'bgm-village',level:.20},battle:{file:'bgm-battle',level:.20}};
let bgmActive=null,bgmStarted=false;
const bgmNodes={};
function bgmNode(key){
 if(bgmNodes[key])return bgmNodes[key];
 const el=new Audio('audio/'+bgmTracks[key].file+'.m4a');el.loop=true;el.preload='auto';el.volume=1;
 let gain=ac.createGain();gain.gain.value=0;ac.createMediaElementSource(el).connect(gain).connect(ac.destination);
 return bgmNodes[key]={el,gain,timer:0,playing:false};
}
function bgmFade(n,value,seconds=.5){
 const a=n.gain.gain,t=ac.currentTime;
 if(a.cancelAndHoldAtTime)a.cancelAndHoldAtTime(t);else{a.cancelScheduledValues(t);a.setValueAtTime(a.value,t)}
 a.linearRampToValueAtTime(value,t+seconds);
}
function syncBgm(){
 if(!bgmStarted||!ac||!sound||document.hidden)return;
 const key=mode==='battle'?'battle':mode==='village'?'village':'map';
 try{
  if(bgmActive===key&&bgmNodes[key]&&!bgmNodes[key].el.paused)return;
  for(const [k,n] of Object.entries(bgmNodes))if(k!==key){clearTimeout(n.timer);bgmFade(n,0);n.timer=setTimeout(()=>{if(bgmActive!==k)n.el.pause()},550)}
  const n=bgmNode(key);clearTimeout(n.timer);bgmActive=key;
  const begin=n.el.play();bgmFade(n,bgmTracks[key].level);
  if(begin?.catch)begin.catch(()=>{if(bgmActive===key)bgmActive=null});
 }catch(e){console.warn('BGM unavailable',e)}
}
function silenceBgm(){
 bgmActive=null;
 for(const n of Object.values(bgmNodes)){clearTimeout(n.timer);try{bgmFade(n,0,.18)}catch(_){}n.timer=setTimeout(()=>{if(!sound||document.hidden)n.el.pause()},200)}
}
function unlock(){if(!sound)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{});bgmStarted=true;syncBgm();if(!audioLoading){audioLoading=true;for(let [k,file] of Object.entries({step:'waraji-steps',swing:'sword-swings',hit:'physical-impacts',pop1:'se_wareru8',pop2:'se_garagara05',pop3:'se_smallgareki01'}))fetch('audio/'+file+'.mp3').then(r=>{if(!r.ok)throw Error(file);return r.arrayBuffer()}).then(a=>ac.decodeAudioData(a)).then(b=>samples[k]=b).catch(()=>{});}}catch(_){}}
function tone(a,b,d=.1,v=.04,type='sine'){if(!sound||ac?.state!=='running')return;const time=ac.currentTime,o=ac.createOscillator(),n=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,time);o.frequency.exponentialRampToValueAtTime(b,time+d);n.gain.setValueAtTime(v,time);n.gain.exponentialRampToValueAtTime(.001,time+d);o.connect(n).connect(ac.destination);o.start();o.stop(time+d+.01)}
function sample(k,i,start,len,rate,vol){if(!sound||ac?.state!=='running')return;let b=samples[k];if(!b||start>=b.duration){if(k!=='step')tone(k==='swing'?560:180,65,.12,.06,'triangle');return}let n=ac.createBufferSource(),g=ac.createGain(),time=ac.currentTime;n.buffer=b;n.playbackRate.value=rate;g.gain.setValueAtTime(.001,time);g.gain.linearRampToValueAtTime(vol,time+.006);g.gain.exponentialRampToValueAtTime(.001,time+len/rate);n.connect(g).connect(ac.destination);n.start(time,start,Math.min(len,b.duration-start));}
function play(k){if(k==='step'){let i=(lastStep+1+Math.floor(rand(0,27)))%28;lastStep=i;sample(k,i,i*.29,.23,1.2,mode==='map'?.16:.29)}else if(k==='swing'){let i=(lastSwing+1+Math.floor(rand(0,2)))%3;lastSwing=i;sample(k,i,i*.34,.28,p.combo===3?.95:1.18,.55)}else if(k==='hit'){let i=lastHitSound=lastHitSound===0?1:0;sample(k,i,i*.4,i===0?.35:.28,rand(.96,1.17),.47)}else if(k==='pop'){let key='pop'+(1+Math.floor(Math.random()*3));if(samples[key])sample(key,0,0,Math.min(1.5,samples[key].duration),rand(.98,1.12),.36);else tone(240,90,.075,.08,'triangle')}else if(k==='coin')tone(1100,1700,.09,.06,'triangle');else if(k==='skill'){tone(420,70,.25,.115,'sawtooth');tone(950,330,.22,.05)}else if(k==='charge'){tone(350,950,.145,.038,'sine');tone(680,1350,.13,.022,'triangle')}else if(k==='slash'){tone(1850,130,.19,.095,'triangle');tone(870,70,.13,.064,'sine');sample('swing',0,0,.22,1.65,.52)}else if(k==='win'){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f,.24,.055,'triangle'),i*100))}}
let bagSession=null;
function stopBag(){if(bagSession){bagSession.stop();bagSession=null}$('panel').classList.remove('bag-panel')}
function modal(html,im=camp+'forest_stage.webp'){ stopBag();$('panel').classList.remove('shop-panel');paused=true;resetInput();$('art').style.backgroundImage='url("'+im+'")';$('content').innerHTML=html;$('overlay').hidden=false}
function close(){stopBag();$('panel').classList.remove('shop-panel');paused=false;$('overlay').hidden=true;resetInput()}
function button(id,fn){$(id).onclick=()=>{unlock();fn()}}
function openMap(which=0,spot='start'){
 // Legacy call sites default to the forest; explicit field travel stays in the selected map.
 field=zones[which]&&(fieldOpen(which)||mp.sync)?which:0;
 mode='map';document.body.classList.add('overworld');document.body.classList.remove('village');
 run=null;monsters=[];particles=[];drops=[];floaters=[];shots=[];effects=[];p=players[0]=player();
 const points=field===2?{start:[.13,.79],prev:[.13,.79],mission0:[.22,.76],mission1:[.66,.33]}:field===0?{start:[.23,.74],village:[.15,.74],mission0:[.35,.57],mission1:[.46,.25],next:[.86,.50],prev:[.23,.74]}:{start:[.13,.59],prev:[.13,.59],mission0:[.25,.78],mission1:[.61,.32],next:[.86,.52],village:[.13,.59]};
 const pos=fieldXY(...(points[spot]||points.start));p.x=pos.x;p.z=pos.z;p.maxHp=maxHp();p.hp=p.maxHp;cam=0;modalGate=null;combo=0;comboTime=0;close();hud();
 notice(field===2?'宵祭りの里に到着！':field===1?'青晶の洞窟に到着！':fieldOpen(1)?'青晶の洞窟へ進めます':'森のステージを攻略して洞窟への道を開こう',2.7);syncBgm()
}
function openVillage(){openMap(0);mode='village';document.body.classList.add('village');p.x=360;p.z=TOWN_FOOT;cam=0;
 villageNPCs=[{id:0,x:500,min:310,max:1000,dir:1,speed:61,phase:0,wait:0,y:619},{id:1,x:1320,min:970,max:1910,dir:-1,speed:77,phase:.35,wait:0,y:639},{id:2,x:2020,min:1470,max:2180,dir:-1,speed:53,phase:.68,wait:0,y:618},{id:3,x:820,min:420,max:1370,dir:-1,speed:70,phase:.15,wait:0,y:650}];
 hud();notice('リーフ村へようこそ',1.7);syncBgm()}
function gate(g){
 modalGate=g.kind;
 if(mpGuest()&&!['shop','dojo','spirit','power','guard','agility'].includes(g.kind)){notice('ホストが行き先を選びます',1.5);return}
 if(g.kind==='village'){modal('<p class="eyebrow">リーフ村</p><h2>ギルドのある村</h2><p>冒険者ギルドや鍛冶屋、修練道場を訪ねよう。</p><button id="enterVillage">村へ入る</button><button id="cancel">戻る</button>','../paper-3d/leaf-art.webp');button('enterVillage',openVillage);button('cancel',close);return}
 if(g.kind==='exit'){openMap(0,'village');return}
 if(g.kind==='guild'){
  modal('<p class="eyebrow">冒険者ギルド</p><h2>冒険者の集う場所</h2><p>ようこそ、アッシュ。リーフ村を拠点に、森や洞窟の魔物を討伐しよう。</p><p>こもれびの森　'+profile.fieldClears[0].filter(Boolean).length+' / 2<br>青晶の洞窟　'+profile.fieldClears[1].filter(Boolean).length+' / 2<br>宵祭りの里　'+profile.fieldClears[2].filter(Boolean).length+' / 2</p><button id="guildField">フィールドへ出発</button><button id="cancel">村へ戻る</button>','../paper-3d/leaf-art.webp');
  button('guildField',()=>openMap(0,'village'));button('cancel',close);return
 }
 if(g.kind==='dojo'){
  modal('<p class="eyebrow">リーフ村</p><h2>修練道場</h2><p>旅の前に腕を磨こう。</p>'+['power','guard','agility'].map(k=>'<button data-train="'+k+'">'+trainingNames[k]+'　残り '+Math.max(0,3-(daily()[k]||0))+'回</button>').join('')+'<button id="cancel">村へ戻る</button>','../paper-3d/leaf-art.webp');
  document.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{unlock();trainMenu(b.dataset.train)});button('cancel',close);return
 }
 if(trainingNames[g.kind]){trainMenu(g.kind);return}
 if(g.kind==='shop'){shop();return}
 if(g.kind==='nextField'||g.kind==='prevField'){
  const next=field+(g.kind==='nextField'?1:-1);
  if(!fieldOpen(next)){notice(next===2?'月晶の最深部をクリアすると、宵祭りの里への道が開きます':'古樹の奥地をクリアすると、洞窟への道が開きます',3);return}
  modal('<p class="eyebrow">フィールド移動</p><h2>'+zones[next].name+'</h2><p>'+(next?'新しい素材と魔物が待っています。':'森へ戻って装備や素材を集めよう。')+'</p><button id="enter">進む</button><button id="cancel">戻る</button>',next===1?'art/field-crystal.webp':next===2?'art/festival-field.svg':'art/field-forest.webp');
  button('enter',()=>openMap(next,next>field?'prev':'next'));button('cancel',close);return
 }
 if(g.kind==='endField'){notice(field===2?(profile.fieldClears[2][1]?'龍の間を制した。祭りの夜は静かに更けていく。':'石段の先、宵闇の龍が待ち構えている'):(profile.fieldClears[1][1]?'第2フィールド踏破！ ここまでの冒険を自由に楽しもう。':'洞窟のステージを攻略しよう'),3);return}
 const i=field,j=g.kind==='mission1'?1:0,z=zones[i],m=missions[i][j];let d=0;
 if(!missionOpen(i,j)){notice('先に「'+missions[i][0].name+'」をクリアしよう',3);return}
 modal('<p class="eyebrow">'+z.name+' ・ ステージ '+(j+1)+'</p><h2>'+m.name+'</h2><p>'+m.sub+'。魔物を倒し、素材を集めよう。</p><div class="choices"><button id="easy" class="selected">初級<br><small>推奨 Lv.'+([1,3,6][i]||1)+'</small></button><button id="hard">上級<br><small>報酬増量</small></button></div><p id="reward">報酬：リント・'+z.material+'</p><button id="enter">冒険に出発</button><button id="cancel">戻る</button>',z.bg);
 const choose=n=>{d=n;$('easy').classList.toggle('selected',!n);$('hard').classList.toggle('selected',!!n);$('reward').textContent=(n?'報酬増量：':'報酬：')+'リント・'+z.material};
 button('easy',()=>choose(0));button('hard',()=>choose(1));button('enter',()=>startBattle(i,d,j));button('cancel',close)
}
function canForge(w){return !!w&&profile.lint>=w.cost&&Object.entries(w.mat).every(([k,v])=>profile[k]>=v)}
function shop(tab='weapon',selected=profile.rank,inventory=false){
 const owned=n=>profile.ownedWeapons.includes(n);
 const matText=w=>Object.entries(w.mat).map(([k,v])=>'<span class="material-chip '+(profile[k]>=v?'enough':'lack')+'">'+lootIcon(k)+mats[k]+' '+profile[k]+'/'+v+'</span>').join('　')||'素材不要';
 if(tab==='weapon'){
  if(!weapons[selected]||(inventory&&!owned(selected)))selected=profile.rank;
  const w=weapons[selected],isOwned=owned(selected),isEquipped=profile.rank===selected;
  const sorted=weapons.map((w,n)=>({w,n})).filter(({w,n})=>w&&(!inventory||owned(n))).sort((a,b)=>a.w.cost-b.w.cost);
  const items=sorted.map(({w,n})=>'<button class="weapon-card '+(selected===n?'active':'')+'" data-weapon="'+n+'"><img src="'+weaponArt(n)+'" alt=""><span><b>'+w.name+'</b><small>攻撃 '+w.atk+'　'+(profile.rank===n?'装備中':owned(n)?'所持済':w.cost+' リント')+'</small></span></button>').join('');
  modal('<div class="shop-head"><div><p class="eyebrow">'+(inventory?'冒険の手帳':'ミーナの鍛冶屋')+'</p><h2>'+(inventory?'武器の付け替え':'武器の製作')+'</h2></div><b>◆ '+profile.lint+' リント</b></div>'+(!inventory?'<div class="choices"><button id="weaponTab" class="selected">武器</button><button id="armorTab">防具</button></div>':'')+
  '<div class="weapon-detail"><img src="'+weaponArt(selected)+'" alt="'+w.name+'"><div><h3>'+w.name+'</h3><p>'+w.desc+'</p><p>攻撃力 <b>'+w.atk+'</b> <span class="'+(w.atk>=equipped().atk?'enough':'lack')+'">('+(w.atk-equipped().atk>=0?'+':'')+(w.atk-equipped().atk)+')</span></p><p>攻撃速度 '+Math.round(w.speed*100)+'%　間合い '+Math.round(w.range*100)+'%</p><p class="enough">'+styles[selected].label+'</p>'+(!isOwned?'<p>◆ '+w.cost+' リント</p><p class="material-list">'+matText(w)+'</p>':'')+'<button id="forgeWeapon" '+(isEquipped||(!isOwned&&!canForge(w))?'disabled':'')+'>'+(isEquipped?'装備中':isOwned?'装備する':'製作して装備')+'</button></div></div><div class="weapon-grid" id="weaponGrid">'+items+'</div><button id="cancel">戻る</button>',camp+'shop.webp');
  $('panel').classList.add('shop-panel');
  if(!inventory){button('weaponTab',()=>shop());button('armorTab',()=>shop('armor'))}
  for(let el of document.querySelectorAll('[data-weapon]'))el.onclick=()=>{let pos=$('weaponGrid').scrollTop;shop('weapon',Number(el.dataset.weapon),inventory);$('weaponGrid').scrollTop=pos};
  button('forgeWeapon',()=>{if(profile.rank===selected)return;if(!owned(selected)){if(inventory||!canForge(w))return;profile.lint-=w.cost;for(let [k,v] of Object.entries(w.mat))profile[k]-=v;profile.ownedWeapons.push(selected)}profile.rank=selected;save();play('coin');hud();shop('weapon',selected,inventory)});
  button('cancel',close);return;
 }
 const rank=profile.armor,next=armors[rank+1],have=canForge(next);
 modal('<p class="eyebrow">ミーナの鍛冶屋</p><h2>防具の製作</h2><p>◆ '+profile.lint+' リント</p><div class="choices"><button id="weaponTab">武器</button><button id="armorTab" class="selected">防具</button></div><div class="shopitem"><img src="'+camp+'armor.webp"><span><b>'+armors[rank].name+'</b><br>装備中　防御 '+armors[rank].def+'</span></div>'+(next?'<div class="shopitem"><img src="'+camp+'armor.webp"><span><b>'+next.name+'</b><br>'+next.cost+' リント<br>'+matText(next)+'</span><button id="forge" '+(!have?'disabled':'')+'>製作</button></div>':'<p>最高ランクです</p>')+'<p class="material-list">'+Object.entries(mats).map(([k,n])=>n+' ×'+profile[k]).join('　')+'</p><button id="cancel">戻る</button>',camp+'shop.webp');
 button('weaponTab',()=>shop());button('armorTab',()=>shop('armor'));
 if($('forge'))button('forge',()=>{if(!canForge(next))return;profile.lint-=next.cost;for(let [k,v] of Object.entries(next.mat))profile[k]-=v;profile.armor++;save();play('coin');hud();shop('armor')});button('cancel',close)
}
const lessons={
 power:['三段・薪割り','長押しで力をためて、金色の帯で離そう。丸太が太いほど、強い一撃が必要！','ためて離す',3],
 guard:['丸太返し','丸太が金色の盾に重なる瞬間にタップして弾こう。速さの違う丸太が6本飛んでくるよ。','弾く！',6],
 agility:['風走り','箱の手前でタップ。長く押すと高く跳べるよ。箱を越えながら金の星も集めよう。','跳ぶ・長押しで高く',6],
 spirit:['星の渡り糸','押すと上へ、離すと下へ。光を操って星の輪をくぐろう。中心に近いほど高得点！','長押しで上昇',8]
};
function trainMenu(kind){
 const [title,desc]=lessons[kind],left=Math.max(0,3-(daily()[kind]||0));
 modal('<p class="eyebrow">'+statNames[kind]+'の修練　・　現在 '+profile.stats[kind]+'</p><h2>'+title+'</h2><p>'+desc+'</p><button id="trainStart" '+(!left?'disabled':'')+'>本番　残り '+left+' / 3 回</button><button id="practice">練習する　回数消費・成長なし</button><button id="cancel">戻る</button>','../paper-3d/leaf-art.webp');
 button('cancel',close);button('practice',()=>startTraining(kind,true));
 button('trainStart',()=>{const u=daily();if((u[kind]||0)>=3)return;u[kind]=(u[kind]||0)+1;save();startTraining(kind,false)})
}
function startTraining(kind,practice){
 const [title,desc,label,total]=lessons[kind],power=kind==='power',guard=kind==='guard',jump=kind==='agility',sky=kind==='spirit';
 modal('<div class="lesson"><span>'+(practice?'練習':'本番')+'　'+title+'</span><button id="cancel">中断</button></div><canvas id="trainCanvas" width="1200" height="440"></canvas><div class="lessonBar"><p id="trainFeedback"></p><button id="trainAction">'+label+'</button></div>','../paper-3d/leaf-art.webp');
 const cv=$('trainCanvas'),g=cv.getContext('2d'),bt=$('trainAction'),status=$('trainFeedback');
 g.scale(2,2);
 let raf,end=false,last=performance.now(),tm=0,held=false,touch=null,round=0,pts=0,combo=0,best=0,wait=power?0:.65,age=0,feedback='',since=9,quality=0;
 let h=0,vy=0,gateY=110,trace=[],block=-9,logX=530,checked=false,star=false,wind=0,cut=0;
 const seed=Math.random()*6,sequence=[1.65,1.36,1.58,1.12,1.38,1.04],segment=[28,49,32,56,40,60],goal=[.48,.72,.9],stars=[108,71,142,92,68,136,79,118];
 const say=(str,x,y,size=16,col='#fff1cf')=>text(g,str,x,y,size,col,'#203030','sans-serif');
 const rect=(x,y,w,h,c,r=5)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const line=(x,y,u,v,w,col)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke()};
 function jewel(x,y,r){
  g.save();g.translate(x,y);g.rotate(tm*1.9);g.fillStyle='#ffdc6f';g.strokeStyle='#fff9c1';g.lineWidth=1.6;g.beginPath();
  for(let i=0;i<10;i++){let a=i*TAU/10,b=i%2?r*.48:r;g.lineTo(Math.cos(a)*b,Math.sin(a)*b)}g.closePath();g.fill();g.stroke();g.restore()
 }
 function clean(){
  end=true;cancelAnimationFrame(raf);removeEventListener('keydown',key,true);removeEventListener('keyup',key,true);removeEventListener('blur',blur)
 }
 function finish(){
  if(end)return;clean();
  const result=clamp(Math.round(100*pts/total),0,100),gain=result>=90?3:result>=65?2:result>=30?1:0;
  if(!practice){profile.stats[kind]+=gain;save();hud()}
  play('win');
  modal('<p class="eyebrow">'+title+'　'+(practice?'練習':'本番')+'</p><h2>'+result+' 点　・　最高 '+best+' 連続</h2><p>'+(practice?'練習なので能力値は変わりません':statNames[kind]+' ＋'+gain+'　現在 '+profile.stats[kind])+'</p><p>本日の残り '+Math.max(0,3-(daily()[kind]||0))+' 回</p><button id="again">修練に戻る</button><button id="againFree">もう一度練習</button><button id="cancel">村に戻る</button>','../paper-3d/leaf-art.webp');
  button('again',()=>trainMenu(kind));button('againFree',()=>startTraining(kind,true));button('cancel',close)
 }
 function score(q,msg){
  if(round>=total)return;
  quality=clamp(q,0,1);pts+=quality;round++;combo=q>=.6?combo+1:0;best=Math.max(combo,best);
  feedback=msg||(q>=.94?'会心！':q>=.6?'成功！':'惜しい！');since=0;
  if(q>=.6){tone(450+combo*45,840+combo*66,.11,.036);if(guard||power)play('hit')}else tone(200,95,.14,.03);
  if(round===total)wait=.84;
  else if(power||guard)wait=power?.75:.52
 }
 function down(){
  if(held||end||round>=total)return;held=true;bt.classList.add('active');unlock();
  if(power){if(wait<=0){wind=0;cut=0}}
  if(guard&&wait<=0&&tm-block>.49){block=tm;play('swing');let dist=Math.abs(logX-187);if(dist<=65){score(dist<24?1:.87-(dist-24)/110)}else{feedback='まだ早い！';since=0;quality=0}}
  if(jump&&h===0){vy=402;tone(280,565,.1,.024)}
 }
 function up(){
  if(!held)return;held=false;bt.classList.remove('active');
  if(power&&round<total&&wait<=0){
   let diff=cut-goal[round];score(Math.min(1,1.27-Math.abs(diff)*3.7),Math.abs(diff)<=.08?'一刀両断！':Math.abs(diff)<.18?'割れた！':diff<0?'力が足りない':'力みすぎ！')
  }
 }
 function key(e){if(e.code!=='Space')return;e.preventDefault();e.stopImmediatePropagation();if(e.type==='keyup')up();else if(!e.repeat)down()}
 function blur(){held=false;touch=null;bt.classList.remove('active');wind=0}
 for(const el of [bt,cv]){
  el.onpointerdown=e=>{if(touch!==null)return;e.preventDefault();touch=e.pointerId;el.setPointerCapture(touch);down()};
  el.onpointerup=e=>{if(e.pointerId===touch){touch=null;up()}};
  el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===touch)blur()};
  el.oncontextmenu=e=>e.preventDefault()
 }
 addEventListener('keydown',key,true);addEventListener('keyup',key,true);addEventListener('blur',blur);
 button('cancel',()=>{clean();close()});
 function ash(x,y,mode='idle',s=.29){
  R.draw(g,rig,{x,y,scale:s,dir:1,phase:tm*2.18,mode,speed:mode==='run'?315:0,idleTime:tm,weapon:null})
 }
 function log(x,y,r){
  ellipse(g,x,y,r+2,r+2,'#572f20');ellipse(g,x,y,r,r,'#b46330');ellipse(g,x,y,r*.79,r*.79,'#ffcd84');
  for(let j=1;j<=3;j++){g.strokeStyle='#c28245';g.lineWidth=1.5;g.beginPath();g.arc(x,y,r*.2*j,0,TAU);g.stroke()}
  line(x+r*.4,y,x+r*.8,y-4,2,'#834827')
 }
 function loop(now){
  if(end)return;if(!cv.isConnected||$('overlay').hidden){clean();return}
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;tm+=dt;since+=dt;
  if(wait>0){wait-=dt;if(wait<=0){if(round===total){finish();return}age=0;wind=0;cut=0;logX=530}}
  else age+=dt;
  const n=Math.min(total-1,round),bg=sky?A.crystalAlt:jump?A.forestAlt:A.leaf;
  g.drawImage(bg,...(sky||jump?[0,0,bg.width,bg.height]:[1385,270,610,301]),0,0,600,220);
  g.fillStyle=sky?'#0b1538ad':'#1c2a29a1';g.fillRect(0,0,600,220);
  if(!sky){rect(0,178,600,48,'#251c1dad');line(0,178,600,178,3,'#e7bd77')}
  if(power){
   if(held&&wait<=0){wind+=dt*(.86+n*.12);cut=1-Math.abs(1-wind%2)}
   let idx=wait>0?Math.max(0,n-(round<total?1:0)):n;
   let a=goal[idx],r=23+idx*7;
   rect(165,52,354,24,'#102c29');rect(169,56,346*cut,16,'#62caba');rect(169+346*(a-.08),52,55,24,'#ffcb53b8');
   line(169+346*cut,46,169+346*cut,82,4,'#ffffdb');
   if(since<.29)drawAshSlash(g,A.slash,heldWeapon(),{combo:1,melee:.3-since,meleeDir:1,dir:1},176,177,.32);
   else {ash(158,177);g.save();g.translate(186,132);g.rotate(-cut*1.2);line(0,0,64,-32,7,'#d4a460');line(54,-41,71,-20,15,'#ced6d2');g.restore()}
   const split=since<.7&&quality>.58?Math.min(1,since*4):0;
   for(let j of [-1,1]){g.save();g.translate(309+j*split*47,175-r-33*4*split*(1-split));g.rotate(j*split*.83);g.beginPath();g.rect(j===1?0:-51,-51,51,102);g.clip();log(0,0,r);g.restore()}
   say('金色で離す',461,139,18)
  }else if(guard){
   if(wait<=0)logX=530-343*age/sequence[n];
   ash(113,177);let active=tm-block<.19;
   ellipse(g,187,127,27,43,active?'#ffffbfba':'#ffcd5160');
   g.strokeStyle='#ffdf79';g.lineWidth=3;g.beginPath();g.ellipse(187,127,27,43,0,0,TAU);g.stroke();
   if(wait<=0){g.save();g.translate(logX,127);g.rotate(-age*7);log(0,0,26);g.restore();if(logX<135)score(0,'通過…')}
   else if(since<.5&&quality>.5)log(190+since*630,127-since*330,25);
   if(wait<=0)say(sequence[n]<1.24?'速い！':'盾で弾こう',450,76,17)
  }else if(jump){
   vy-=(held&&vy>0?774:1410)*dt;h=Math.max(0,h+vy*dt);if(!h)vy=0;
   ellipse(g,120,179,26,5,'#131b15aa');ash(120,177-h,h?'idle':'run',.22);
   for(let i=0;i<8;i++){const x=(i*100-tm*290%100);line(x,192,x+36,192,2,'#ffedc67a')}
   if(round<total){
    const speed=244+n*15,x=556-age*speed,b=segment[n];
    rect(x-16,178-b,32,b,'#ac6437');rect(x-19,173-b,38,8,'#ffcd79');line(x-11,179-b,x+11,174,3,'#e9aa67');
    if(!star)jewel(x,136-b,10);
    if(Math.abs(x-120)<27&&h<b+1)checked=true;
    if(Math.abs(x-120)<26&&Math.abs(177-h-22-(136-b))<32)star=true;
    if(x<84){score(checked?0:star?1:.7,checked?'箱に接触':star?'星も獲得！':'クリア！');age=.34;checked=false;star=false}
   }
  }else{
   if(wait<=0){vy+=((held?-171:144)-vy)*Math.min(1,dt*11);gateY=clamp(gateY+vy*dt,40,194)}
   trace.unshift(gateY);if(trace.length>48)trace.pop();
   for(let i=0;i<35;i++)ellipse(g,(i*83-tm*19%600+600)%600,38+i*53%165,1.3,1.3,'#f4dcad');
   const speed=160,space=176;
   for(let i=n;i<8;i++){
    let x=475+i*space-age*speed;if(x>642)break;
    let y=stars[i]+8*Math.sin(tm*1.8+seed+i);
    g.strokeStyle='#8ef3ea';g.lineWidth=4;g.beginPath();g.ellipse(x,y,13,27,0,0,TAU);g.stroke();jewel(x,y,7);
    if(i===round&&x<=132){const d=Math.abs(gateY-y);score(d<13?1:d<28?.75:0,d<13?'星の中心！':d<28?'通過！':'惜しい！')}
   }
   g.strokeStyle='#9dfff8';g.lineWidth=3;g.beginPath();trace.forEach((y,i)=>g.lineTo(132-i*2.7,y));g.stroke();
   ellipse(g,132,gateY,12,12,'#fff8c75c');jewel(132,gateY,9)
  }
  rect(8,5,584,28,'#102720cd');say(round+' / '+total,58,25,15);say(combo+' 連続',300,25,15);say(Math.round(pts*100/total)+' 点',539,25,16);
  if(since<.62){const x=power?310:guard?188:123,y=sky?gateY:108;
   if(quality>=.6)for(let j=0;j<9;j++){const a=j*TAU/9,r=15+since*99;jewel(x+Math.cos(a)*r,y+Math.sin(a)*r,5*(1-since/.62))}
   say(feedback,342,203,18,quality>.58?'#fff190':'#ffb897')
  }
  status.textContent=since<.61?feedback:power?'長押し → 金で離す':guard?'盾に重ねてタップ':jump?'長押しで高く跳ぶ':'押して上昇・離して下降';
  raf=requestAnimationFrame(loop)
 }
 raf=requestAnimationFrame(loop)
}

// EXP is settled once at report. Keep the bead ledger outside the capped debris pool.
const opening=()=>stage===0&&mission===0&&!difficulty;
function sendBeads(e,count){
 const pal=beadPalettes[e.kind]||beadPalettes.slime;
 for(let i=0;i<count;i++){
  const a=i*2.4+run.sent*1.73,rad=54+51*Math.abs(Math.sin(a*4));
  run.beads.push({age:0,x:e.x,z:e.z,h:e.boss?72:44,dx:rad*Math.cos(a),dz:rad*.64*Math.sin(a),wait:.24+(i%7)*.032,art:art.beads[pal[i%pal.length]]||art.beadSprites[0]})
 }
 run.sent+=count
}
function clearJewels(){
 if(run.wave!==3||!run.intermission||run.bonus)return;
 run.bonus=true;sendBeads(run.lastDefeat||p,17)
}
function collectBeads(dt){
 let arrived=0;
 for(const b of run.beads){
  b.age+=dt;
  if(b.age>=b.wait+.45)arrived++
 }
 if(!arrived)return;
 run.beads=run.beads.filter(b=>b.age<b.wait+.45);
 run.collected+=arrived;
 if(t-(run.chime||-1)>.085){tone(710+run.collected%5*65,1280,.081,.024,'sine');run.chime=t}
 if(!run.receipt||run.receipt.life<.32){
  run.receipt={x:p.x,z:p.z,h:110,life:.69,heavy:false,color:'#acfaff',n:0};floaters.push(run.receipt)
 }
 const f=run.receipt;f.n+=arrived;f.s='EXP +'+f.n;f.life=.69;f.x=p.x;f.z=p.z
}
function drawBeads(){
 for(const b of run.beads){
  const k=clamp(b.age/b.wait,0,1),u=clamp((b.age-b.wait)/.45,0,1),v=u*u*u;
  const tx=sx(p.x),ty=sy(p.z)-p.h-53;
  const ox=sx(b.x)+b.dx*k*(2-k),oy=sy(b.z)+b.dz*k-(1-k)*b.h-11-64*Math.sin(k*Math.PI);
  const pt=a=>[ox+(tx-ox)*a**3,oy+(ty-oy)*a**3-72*Math.sin(Math.PI*a)];
  const [x,y]=pt(u),r=11+3*Math.sin(Math.PI*u);
  c.save();
  if(u>0){c.lineCap='round';c.beginPath();for(let j=5;j>=0;j--)c.lineTo(...pt(Math.max(0,u-j*.023)));
   c.strokeStyle='#68f7fb60';c.lineWidth=8;c.stroke();c.strokeStyle='#fffad7de';c.lineWidth=2.5;c.stroke()}
  c.translate(x,y);c.rotate(b.age*8);
  ellipse(c,0,0,r+2,r+2,'#fffdcfb0');c.drawImage(b.art,-r,-r,r*2,r*2);c.restore()
 }
}

function startBattle(i,d,j=0){if(!mp.sync&&!missionOpen(i,j))return;gusts.length=0;fightClock=0;if(mpGuest()&&!mp.sync){notice('ホストが冒険先を選びます',2);return}if(!mpGuest())mp.runId++;stage=i;field=i;mission=j;difficulty=d;mode='battle';document.body.classList.remove('overworld','village');p=players[0]=player();p.x=width()*.42;p.z=235;p.hp=p.maxHp=maxHp();p.heal=2;cam=clamp(p.x-W*.5,0,width()-W);run={beads:[],sent:0,collected:0,bonus:false,wave:1,intermission:false,bag:{},toSpawn:9+(d?4:0),spawnQueue:i?['lantern','snail']:['golem','frog','crane'],spawnTimer:.2,wait:0,lint:0,material:0,kills:0,elapsed:0,done:false};monsters=[];particles=[];drops=[];floaters=[];shots=[];effects=[];combo=0;comboTime=0;hitstop=0;shake=0;close();hud();notice('WAVE 1　魔物の群れ！',2);syncBgm()}
function report(won){
 if(!run||run.done)return;if(mpGuest()&&!mp.sync)return;run.done=true;run.won=won;const r=run;const lint=won?r.lint+8+difficulty*5:Math.floor(r.lint*.5),material=grantMaterial(stage?'crystal':'forest',won?r.material:Math.floor(r.material*.5));profile.lint+=lint;const earned={};for(let [k,v] of Object.entries(r.bag))if(mats[k])earned[k]=grantMaterial(k,won?v:Math.floor(v*.5));const gained=r.kills+(won?17:0);r.collected=gained;r.beads=[];profile.xp+=gained;const first=won&&!profile.fieldClears[stage][mission];if(won){profile.clears[stage]++;profile.fieldClears[stage][mission]=true}save();play(won?'win':'pop');
 modal('<p class="eyebrow">'+zones[stage].name+'</p><h2>'+(won?'討伐クリア！':'力尽きた…')+'</h2><div class="result"><div>撃破数<b>'+r.kills+' 体　EXP ＋'+gained+'</b></div><div>時間<b>'+Math.floor(r.elapsed)+' 秒</b></div><div>リント<b>＋'+lint+'</b></div><div>素材<b>＋'+(material+Object.values(earned).reduce((a,v)=>a+v,0))+'</b></div></div><p>'+Object.entries(earned).filter(([k,v])=>v>0).map(([k,v])=>mats[k]+' ＋'+v).join('　')+'</p><p>'+(first?(mission===0?'次のステージ「'+missions[stage][1].name+'」が解放！':stage===0?'青晶の洞窟への道が開いた！':stage===1?'宵祭りの里への道が開いた！':'宵祭りの里踏破！'):won?'手に入れた素材で剣を強化しよう！':'拾った報酬の一部を持ち帰った。')+'</p><button id="return">フィールドへ戻る</button><button id="retry">もう一度挑戦</button>',zones[stage].bg);button('return',()=>{if(mpGuest()){close();notice('ホストの帰還を待っています',2)}else openMap(stage,'mission'+mission)});button('retry',()=>{if(mpGuest()){close();notice('ホストの再挑戦を待っています',2)}else startBattle(stage,difficulty,mission)})
}
function spawn(boss=false){
 const kinds=mission===1?[...zones[stage].enemies,zones[stage].enemies[2],zones[stage].enemies[1]]:zones[stage].enemies,queued=!boss&&run?.spawnQueue?.length?run.spawnQueue.shift():null,kind=boss?(stage===2?'ryu':'boss'):queued||kinds[Math.floor(rand(0,kinds.length))],side=Math.random()<.5?-1:1;
 let x=clamp(p.x+side*(queued?rand(340,500):rand(470,690)),65,width()-65),z=rand(45,worldD-35);
 const rawHP=boss?(stage===2?980+mission*120+300*difficulty:620+mission*80+240*difficulty):({thorn:190,mushroom:168,slime:145,acorn:176,bat:145,frog:132,crane:118,lantern:158,snail:285,hedgehog:180,golem:255,wisp:155,chochin:172,kingyo:126,omen:206,taiko:238,hyoshigi:150,nezumi:118,kitsune:196,matsuri:265}[kind]||160)+difficulty*55
 const hp=opening()?Math.round(rawHP*(boss?.8:.75)):rawHP;
 monsters.push({id:Math.random(),kind,boss,x,z,hp,max:hp,dir:-side,vx:0,vz:0,hit:0,wind:0,cd:rand(1.0,2.4),slow:0,burn:0,stun:0,seed:rand(0,7),born:.3,r:boss?(stage===2?92:68):kind==='bat'||kind==='crane'||kind==='kingyo'?27:kind==='golem'?46:kind==='snail'?38:32})
}
function addDrop(x,z,kind,value){drops.push({x,z,h:rand(25,55),vy:rand(170,285),vx:rand(-155,155),vz:rand(-90,90),kind,value,age:0})}
// Beads are cosmetic only; collectible material drops remain their own pixel sprites.
const beadPalettes={
 slime:['#c6eb56','#9bd337','#5fac38','#e3ef8e','#f7f5bd'],
 mushroom:['#ee5b83','#ff9fb5','#ffb7a2','#ffe4bb','#f8dbeb'],
 acorn:['#d99848','#a76138','#f1bd68','#f5dfae','#e3b078'],
 thorn:['#9bdedb','#4cb5cd','#6bc9ed','#c3f2ea','#d6e8ff'],
 bat:['#926ebc','#c999ea','#7570ba','#c4b8f7','#e4e2ff'],
 frog:['#7fc95e','#b7e39a','#4e9a4a','#ffe9a8','#f7f5bd'],
 crane:['#f6f1e3','#e8dcc3','#e86a6a','#bcd8e8','#fff8ea'],
 lantern:['#ffb35c','#ff8a4c','#ffd98a','#e85d4c','#fff0c2'],
 snail:['#c9a2e0','#9b7bc4','#f2c6d8','#a8d8c8','#f7e8ff'],
 hedgehog:['#b98259','#e9c69a','#f8e3bd'],golem:['#82936d','#a8b68a','#777d79'],wisp:['#9bdedb','#c6b7ef','#fff4c5'],
 boss:['#3fb8d0','#88e8e0','#bdf4ea','#f8d36f','#fff0af']
};
// Additional paper motifs have no hitboxes. Their clock follows the battle simulation.
let fightClock=0;
const gusts=[];
function paperCut(){
 const rank=profile.rank,d=p.meleeDir||p.dir;
 gusts.push({rank,d,x:p.x+68*d,z:p.z,h:p.h,at:fightClock,combo:p.combo});
 if(gusts.length>5)gusts.shift()
}
function windField(){
 const g=gusts[gusts.length-1];
 if(!g)return [0,0,0,0];
 let a=clamp((fightClock-g.at)/.49,0,1);
 return [g.x+g.d*66*a,sy(g.z),Math.sin(Math.PI*a)*(1-a)*1.9,g.d]
}
function motifs(){
 while(gusts.length&&fightClock-gusts[0].at>.66)gusts.shift();
 for(const g of gusts){
  const age=fightClock-g.at,st=styles[g.rank],big=g.combo===3;
  const x=sx(g.x),y=sy(g.z),u=age/.66;
  c.save();c.translate(x,y);c.scale(g.d,1);
  for(let j=0;j<(big?13:7);j++){
   const v=sceneryRand(j+31),w=sceneryRand(j+108);
   c.save();
   c.translate(84*v-58+(38+88*w)*u,(w-.5)*68-(21+v*49)*4*u*(1-u));
   c.rotate(j+u*(3+6*w));c.scale(.5+v,.35+Math.abs(Math.cos(j+8*u))*.7);
   c.globalAlpha=(1-u*u)*.87;c.fillStyle=[j%2?'#abbe43':'#628439','#7fddff','#ea6c3b'][stage];
   c.beginPath();c.moveTo(-9,0);c.lineTo(-1,-4);c.lineTo(8,0);c.lineTo(2,4);c.fill();
   c.fillStyle='#ffefbbaa';c.fillRect(-6,0,12,1);c.restore()
  }
  const a=age/(big?.48:.38);
  if(a<1){
   c.translate(0,-g.h-61);c.globalAlpha=(1-a)*.96;
   if(g.rank===7||g.rank===12){
    c.lineWidth=3*(1-a);c.strokeStyle=st.light;
    for(let k=0;k<(g.rank===12?3:1);k++){
     c.beginPath();c.ellipse(15+k*26,31,(110+42*k)*Math.sqrt(a+.04),26+a*14,0,0,TAU);c.stroke()
    }
   }
   for(let i=0;i<(g.rank===1?4:9);i++){
    const seed=sceneryRand(i+12),r=39+(i%3)*7+a*(38+seed*51);
    const theta=(i/8-.5)*2.86*(g.combo===2?-1:1);
    c.save();c.translate(Math.cos(theta)*r-22,Math.sin(theta)*r-a*a*12);
    c.rotate(theta+a*(seed-.5)*6);
    c.fillStyle=i%3?st.color:st.light;c.strokeStyle=st.light;c.lineWidth=1.6;
    const poly=(v)=>{c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fill()};
    switch(g.rank){
     case 1:poly([-6,0,0,-2,7,1,0,2]);break;
     case 2:c.fillRect(-12,-1,24,2);c.fillRect(-1,-4,2,8);break;
     case 3:poly([-11,0,0,-5,10,0,-2,5]);c.fillStyle=st.light;c.fillRect(-8,0,15,1);break;
     case 4:poly([-14,0,1,-5,12,0,0,4]);c.fillStyle='#fff';poly([-10,0,1,-4,8,0]);break;
     case 5:c.fillStyle='#ff6824';c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(8,-15,8,0);c.quadraticCurveTo(5,8,-17,0);c.fill();ellipse(c,3,0,5,2,'#fff3ab');break;
     case 6:poly([-13,0,-2,-2,0,-8,2,-2,13,0,2,2,0,8,-2,2]);break;
     case 7:poly([-9,-4,5,-5,10,2,-5,5]);break;
     case 8:for(let j=0;j<3;j++)c.fillRect(-15+j*3,j*3,18-j*2,1.4);break;
     case 9:c.beginPath();c.moveTo(-8,0);c.bezierCurveTo(7,-12,12,-3,7,0);c.bezierCurveTo(12,3,7,12,-8,0);c.fill();break;
     case 10:c.beginPath();for(let j=0;j<10;j++){const l=j%2?3:9;c.lineTo(Math.cos(j*.628)*l,Math.sin(j*.628)*l)}c.fill();break;
     case 11:c.fillStyle='#452039';poly([-13,0,7,-6,14,0,1,3]);c.strokeStyle='#ff678c';c.stroke();break;
     case 12:poly([-13,-6,15,0,-13,6,-5,0]);c.fillStyle=st.light;poly([-12,-4,10,0,-5,0]);break
    }
    c.restore()
   }
  }
  c.restore()
 }
}
function foldedBit(f,r){
 const angle=f.a+f.roll*.77;
 c.rotate(angle);c.scale(1,f.landed?.52:.18+.82*Math.abs(Math.sin(f.a+f.roll)));
 c.fillStyle=f.color;c.beginPath();c.moveTo(-r,-r*.83);c.lineTo(r*.95,-r*.48);c.lineTo(r*.53,r*.82);c.lineTo(-r*.65,r*.56);c.fill();
 c.fillStyle=Math.sin(angle)>0?'#fff8d566':'#30152542';
 c.beginPath();c.moveTo(-r,-r*.83);c.lineTo(r*.95,-r*.48);c.lineTo(r*.53,r*.82);c.fill()
}

function burst(e,heavy){
 const pal=beadPalettes[e.kind]||beadPalettes.slime,count=e.boss?38:heavy?24:15,dir=Math.sign(e.vx)||p.dir;
 for(let i=0;i<count;i++){const angle=rand(0,TAU),speed=rand(110,e.boss?520:380),size=rand(9,e.boss?19:16);
  particles.push({fold:true,bead:true,x:e.x+Math.cos(angle)*rand(3,14),z:e.z+Math.sin(angle)*rand(3,14),h:rand(12,e.boss?118:66),vx:Math.cos(angle)*speed+dir*35,vz:Math.sin(angle)*speed*.67,vy:rand(145,e.boss?525:360),a:rand(0,TAU),spin:0,size,color:pal[i%pal.length],life:rand(1.45,2.05),landed:false,roll:rand(0,TAU),bounces:0});
 }
 effects.push({type:'beadPop',x:e.x,z:e.z,h:e.boss?70:35,life:.32,max:.32,color:pal[1],boss:e.boss});
}
function updateParticle(f,dt){
 f.life-=dt;
 if(!f.bead){f.x+=f.vx*dt;f.z+=f.vz*dt;f.h+=f.vy*dt;f.vy-=1050*dt;f.a+=f.spin*dt;if(f.h<=0){f.h=0;f.vy=Math.abs(f.vy)*.31;f.vx*=.62;f.vz*=.62;f.spin*=.62}return}
 // The bead keeps its lateral momentum when it touches the ground, then actually rolls.
 f.x+=f.vx*dt;f.z+=f.vz*dt;let speed=Math.hypot(f.vx,f.vz);
 if(f.landed){const drag=Math.pow(.12,dt);f.vx*=drag;f.vz*=drag;f.roll+=speed*dt/Math.max(3,f.size*.5);if(speed<4)f.vx=f.vz=0}
 else{f.h+=f.vy*dt;f.vy-=1270*dt;f.roll+=speed*dt/Math.max(4,f.size*.5)*.7;
  if(f.h<=0){f.h=0;const impact=Math.abs(f.vy);f.bounces++;f.vx*=.86;f.vz*=.86;if(impact>75&&f.bounces<3)f.vy=impact*.41;else{f.vy=0;f.landed=true}
   if(impact>100&&run&&t-(run.lastBeadTick||-1)>.085){run.lastBeadTick=t;tone(rand(780,1400),rand(450,680),.045,.014,'sine')}
  }
 }
 if(f.x<12||f.x>width()-12){f.x=clamp(f.x,12,width()-12);f.vx*=-.38}
 if(f.z<12||f.z>worldD-12){f.z=clamp(f.z,12,worldD-12);f.vz*=-.38}
}
// Illustrated resin craft beads, cut from a transparent original sprite sheet.
function makeBeadArt(){
 const atlas=A.beadAtlas,cols=4,rows=3,cw=atlas.width/cols,ch=atlas.height/rows;
 const sprites=[];
 for(let i=0;i<cols*rows;i++){
  const raw=mk(Math.ceil(cw),Math.ceil(ch)),g=raw.getContext('2d');
  g.drawImage(atlas,(i%cols)*cw,Math.floor(i/cols)*ch,cw,ch,0,0,raw.width,raw.height);
  const pix=g.getImageData(0,0,raw.width,raw.height).data;
  let l=raw.width,r=-1,u=raw.height,b=-1;
  for(let y=0;y<raw.height;y++)for(let x=0;x<raw.width;x++)if(pix[(y*raw.width+x)*4+3]>32){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)}
  if(r<l)throw Error('Empty bead sprite '+i);
  const w=r-l+1,h=b-u+1,sz=64,scale=60/Math.max(w,h),cv=mk(sz,sz);
  cv.getContext('2d').drawImage(raw,l,u,w,h,(sz-w*scale)/2,(sz-h*scale)/2,w*scale,h*scale);
  sprites.push(cv);
 }
 art.beads={};art.beadSprites=sprites;
 // Preserve enemy-specific palettes, mixing in special flower and star beads.
 const indices={slime:[4,3,4,2,10],mushroom:[0,8,1,9,10],acorn:[1,1,9,2,10],thorn:[5,6,5,3,10],bat:[7,11,7,6,10],frog:[4,3,2,9,10],crane:[10,9,0,6,10],lantern:[1,9,3,0,10],snail:[7,11,8,5,10],boss:[5,6,3,9,10]};
 for(const [kind,colors] of Object.entries(beadPalettes))colors.forEach((color,i)=>art.beads[color]=sprites[(indices[kind]||[4,3,2,9,10])[i%5]]);
}
function drawParticle(f){
 c.save();let x=sx(f.x),y=sy(f.z);c.globalAlpha=Math.min(1,f.life*(f.bead?3.5:3));
 if(f.bead){let size=f.size*(.85+f.z/worldD*.24),r=size*.5;
  ellipse(c,x,y,r*.96,Math.max(1,r*.42),'#162b2355');
  c.translate(x,y-f.h-r);
  // Rotate the actual bead illustration so the threading hole rolls with it.
  if(f.fold){foldedBit(f,r);c.restore();return}c.rotate(f.a+f.roll);
  const im=art.beads[f.color]||art.beadSprites[0];c.drawImage(im,-r,-r,size,size);
 }else{ellipse(c,x,y,3,1.4,'#252c2540');c.translate(x,y-f.h);c.rotate(f.a);c.fillStyle=f.color;c.fillRect(-f.size/2,-f.size/3,f.size,f.size*.7);c.fillStyle='#ffffff85';c.fillRect(-f.size/2,-f.size/3,f.size,1)}
 c.restore()
}
function drawBeadPop(e){const k=1-e.life/e.max,r=(e.boss?48:25)+(e.boss?125:77)*k;
 c.save();c.translate(sx(e.x),sy(e.z)-e.h);c.globalAlpha=(1-k)*.85;c.strokeStyle=e.color;c.lineWidth=5*(1-k)+1;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
 c.strokeStyle='#fff8d8';c.lineWidth=2;for(let j=0;j<8;j++){const a=j*TAU/8+.2;c.beginPath();c.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);c.lineTo(Math.cos(a)*r*1.13,Math.sin(a)*r*1.13);c.stroke()}c.restore()
}
// Visual-only effects use the battle clock; never consume the game's random stream.
const finishFX=(()=>{
 let session=null,air=0,dodge=false,stepAt=0,land=-1,marks=[],hits=[],surface=null;
 const kick=new WeakMap(),noise=n=>sceneryRand(11.6+n*3.71);
 function reset(){
  if(session===run)return;
  session=run;air=0;dodge=false;stepAt=0;land=-1;marks=[];hits=[];surface=null
 }
 function hit(e,dir,strong,color){
  reset();
  const d=dir<0?-1:1;
  kick.set(e,d);
  hits.push({x:e.x,z:e.z,h:e.boss?91:e.kind==='golem'?66:44,dir:d,strong,color,t0:fightClock,up:p.combo===2});
  if(hits.length>14)hits.shift()
 }
 function strike(){
  for(const h of hits){
   let u=(fightClock-h.t0)/(h.strong?.35:.26);if(h.strong&&u===0)u=.054;
   if(u<0||u>=1)continue;
   let size=h.strong?1.38:1;
   c.save();c.translate(sx(h.x),sy(h.z)-h.h);c.scale(h.dir*size,size);
   c.rotate(h.up?-.63:.51);
   c.globalAlpha=Math.pow(1-u,1.3);
   if(u<.52){
    c.save();c.globalCompositeOperation='lighter';
    const g=c.createRadialGradient(0,0,1,0,0,52);
    g.addColorStop(0,'#fff4c2');g.addColorStop(.24,'#ffba4866');g.addColorStop(1,'#ff852000');
    c.fillStyle=g;c.fillRect(-52,-52,104,104);c.restore()
   }
   const a=Math.sqrt(u);
   for(let j=0;j<(h.strong?14:9);j++){
    c.save();c.rotate(j===0?0:(j%2?1:-1)*(.28+noise(j)*2.8));
    const r=(j===0?108:39+noise(j+33)*57),tip=(.28+.72*a)*r,base=a*r*.95,w=(1-u)*(j===0?6:2.8);
    c.fillStyle=j%3===1?h.color:'#fff6d4';
    c.beginPath();c.moveTo(base,0);c.lineTo(base+6,w);c.lineTo(tip,0);c.lineTo(base+5,-w);c.fill();c.restore()
   }
   if(h.strong){c.strokeStyle='#fff3c7';c.lineWidth=3*(1-u);c.beginPath();c.ellipse(0,0,76*a,48*a,0,0,TAU);c.stroke()}
   c.restore()
  }
  hits=hits.filter(h=>fightClock-h.t0<.36)
 }
 function ground(){
  reset();
  if(!surface){
   surface=mk(2160,720);let g=surface.getContext('2d');
   const tint=[['#354323','#ffdd75'],['#241840','#77eaff'],['#4b1e37','#ffa059']][stage];
   const shade=g.createLinearGradient(0,260,0,720);
   shade.addColorStop(0,tint[0]+'08');shade.addColorStop(.16,tint[0]+'58');shade.addColorStop(.56,tint[1]+'15');shade.addColorStop(1,tint[0]+'80');
   g.fillStyle=shade;g.fillRect(0,260,2160,460);
   for(let i=0;i<94;i++){
    let x=noise(i)*2170,y=308+noise(i+104)*399;
    g.save();g.translate(x,y);g.scale(1,.31);
    let r=36+noise(i+293)*121,v=g.createRadialGradient(0,0,3,0,0,r);
    v.addColorStop(0,tint[1]+(stage===0?'38':'25'));v.addColorStop(1,tint[1]+'00');g.fillStyle=v;g.fillRect(-r,-r,2*r,2*r);g.restore()
   }
   for(let i=1;i<185;i++){
    const x=2144*noise(i+431),y=310+404*noise(i+1050);
    if(y>379&&y<624&&i%6)continue;
    const s=(.3+noise(i+246)*.89)*y/510;
    g.save();g.translate(x,y);g.scale(s,s);
    ellipse(g,3,1,12,3,'#19162c40');
    for(let j=-1;j<=1;j++){
     g.save();g.rotate(j*.71+.28*Math.sin(i));g.scale(.64+.36*noise(i+j),.5+noise(i+j+41));
     let h=stage===2?8:12;
     g.fillStyle=[['#5a7836','#92a742','#c3be57'],['#5087b2','#88dfe4','#6faff2'],['#c94c32','#f58b32','#edb141']][stage][j+1];
     g.beginPath();g.moveTo(-1,0);g.lineTo(-4,-h*.61);g.lineTo(0,-h);g.lineTo(4,-h*.6);g.lineTo(2,0);g.fill();
     g.fillStyle='#fff5ce69';g.beginPath();g.moveTo(0,-h);g.lineTo(4,-h*.6);g.lineTo(1,0);g.fill();g.restore()
    }
    if(!stage&&i%5===0){for(let j=0;j<5;j++)ellipse(g,4*Math.cos(j*1.257),-10+4*Math.sin(j*1.257),2.8,2.8,'#fffbd1');ellipse(g,0,-10,2,2,'#ffb72b')}
    g.restore()
   }
  }
  c.drawImage(surface,-cam,0);
  for(let i=0;i<21;i++){
   const x=i*109-cam+30*Math.sin(t*.93+i),y=270+(t*(11+i%7)+i*79)%420;
   if(x<0||x>W)continue;
   c.save();c.translate(x,y);c.rotate(i+t*1.6);c.globalAlpha=.4+.22*Math.sin(t+i);ellipse(c,0,0,4+2*Math.sin(i+t),1.8,['#ffe78e','#9bfaff','#ff9e56'][stage]);c.restore()
  }
  const down=air>1&&p.h<=1,evade=p.dodge>0&&!dodge;
  if(down)land=t;
  if(down||evade||(p.h<=1&&p.speed>38&&t>=stepAt)){
   stepAt=t+(p.speed>220?.165:.24);
   marks.push({x:p.x,z:p.z,dir:p.dir,wide:down,fast:evade,at:t})
  }
  air=p.h;dodge=p.dodge>0;
  marks=marks.filter(m=>t-m.at<.39);
  for(const m of marks){
   const a=(t-m.at)/.39;
   c.save();c.translate(sx(m.x),sy(m.z));c.globalAlpha=(1-a)*.68;
   if(m.wide||m.fast){c.lineWidth=2;c.strokeStyle='#fff4cf';c.beginPath();c.ellipse(0,0,24+62*Math.sqrt(a),5+13*Math.sqrt(a),0,0,TAU);c.stroke()}
   for(let j=0;j<(m.wide?12:m.fast?9:4);j++){
    const d=m.wide?(j%2?-1:1):-m.dir;
    const x=d*(8+noise(j+6)*17+a*(m.fast?94:43)*noise(j+9)),y=(noise(j)-.5)*13-Math.sin(a*3.14)*(5+noise(j+2)*18);
    ellipse(c,x,y,3+a*6,2+a*3,['#ffe4ad','#c1f4ff','#ffc687'][stage])
   }
   c.restore()
  }
 }
 function player(x,y){
  const a=t-land;
  if(a>=0&&a<.17&&p.h<=1&&!p.melee){
   const k=.073*Math.sin(a/.17*Math.PI);c.translate(x,y);c.scale(1+k*.5,1-k);c.translate(-x,-y)
  }
 }
 function enemy(e){
  const h=clamp(e.hit/.12,0,1),k=Math.sin(Math.PI*h),d=kick.get(e)||1;
  const brace=e.wind>0?Math.min(1,e.wind*12):0;
  c.rotate(-d*k*(e.boss?.035:.104));
  c.scale(1+.085*k+.044*brace,1-.054*k-.072*brace)
 }
 return {ground,hit,strike,player,enemy}
})();

function damage(e,n,heavy=false,opts={}){
 if(e.hp<=0)return false;
 if(mpGuest()&&!opts.remote){mpSend({kind:'hit',enemy:e.id,n,heavy,dir:opts.dir||p.meleeDir||p.dir,x:p.x,z:p.z});e.hit=.12;floaters.push({x:e.x,z:e.z,h:64,s:String(n),life:.4,heavy,color:style().light});return false}
 const st=opts.remote?(styles[mp.remote?.rank]||style()):style(),dir=opts.dir||p.meleeDir||p.dir;e.hp-=n;if(!opts.dot)finishFX.hit(e,dir,heavy||p.combo===3,st.light);
 if(!opts.dot){e.hit=.12;e.stun=Math.max(e.stun||0,st.stun||0);if(heavy||st.stun)e.wind=0;e.cd=Math.max(.25,e.cd);e.vx=dir*(heavy?340:205)*st.knock*(e.boss?.24:(e.kind==='snail'||e.kind==='golem')?.25:1);e.vz=clamp((e.z-(opts.originZ??p.z))*2,-135,135)*st.knock*((e.kind==='snail'||e.kind==='golem')?.25:1);if(st.slow)e.slow=st.slow;if(st.burn&&!opts.dot){e.burn=st.burn;e.burnTick=.65}}
 floaters.push({x:e.x,z:e.z,h:e.boss?130:64,s:String(n),life:.63,heavy,color:opts.dot?'#ffab68':st.light});combo++;comboTime=2.2;
 if(!opts.dot){for(let i=0;i<(heavy?12:6);i++)particles.push({x:e.x,z:e.z,h:rand(20,70),vx:rand(-140,140),vz:rand(-75,75),vy:rand(70,160),a:rand(-3,3),spin:rand(-8,8),size:rand(3,7),color:i%2?st.color:st.light,life:rand(.22,.52)})}
 if(e.hp>0)return false;
 burst(e,e.boss||heavy);if(t-(run.lastPop||-1)>.045){play('pop');run.lastPop=t}run.kills++;run.lastDefeat={x:e.x,z:e.z,kind:e.kind,boss:e.boss};sendBeads(e,1);
 if(e.boss||Math.random()<.45)addDrop(e.x,e.z,'coin',e.boss?10:2);
 if(!e.boss&&Math.random()<.15){const type=e.kind==='acorn'||e.kind==='mushroom'||e.kind==='frog'?'forest':e.kind==='thorn'||e.kind==='lantern'?'crystal':e.kind==='bat'||e.kind==='crane'?'fang':'ore';addDrop(e.x,e.z,type,1)}
 if(!e.boss&&Math.random()<.03)addDrop(e.x,e.z,stage?'flame':'fang',1);
 if(!e.boss&&Math.random()<.005)addDrop(e.x,e.z,'core',1);
 if(e.boss){addDrop(e.x,e.z,'core',1);if(stage===1&&difficulty)addDrop(e.x,e.z,'flame',1)}
 p.hp=Math.min(p.maxHp,p.hp+1);return true
}
function hurt(n,fromX,fromZ){if(p.inv||p.dodge||p.dash||p.charge?.kind==='slash'||p.slashPose>0||p.hp<=0)return false;p.hp=Math.max(0,p.hp-Math.max(1,(opening()?Math.round(n*.8):n)-def()));p.inv=.78;p.melee=0;p.comboQueued=false;p.chain=0;p.charge=null;combo=0;comboTime=0;let dx=p.x-fromX,dz=p.z-fromZ,dist=Math.max(1,Math.hypot(dx,dz));p.kx=dx/dist*440;p.kz=dz/dist*280;shake=9;flash=.12;floaters.push({x:p.x,z:p.z,h:125,s:'−'+Math.max(1,n-def()),life:.8,heavy:true,color:'#ff8c83'});tone(130,60,.14,.079,'triangle');return true}
function addShot(owner,type,x,z,angle,damage,opts={}){const speed=opts.speed||360;shots.push({owner,type,x,z,px:x,pz:z,h:opts.h??38,vx:Math.cos(angle)*speed,vz:Math.sin(angle)*speed,damage,life:opts.life||1.25,r:opts.r||18,color:opts.color||'#ffc469',light:opts.light||'#fff5d4',pierce:!!opts.pierce,hit:new Set(),age:0,angle})}
function angleTo(x,z,xx,zz){return Math.atan2(zz-z,xx-x)}
function weaponShot(heavy,excluded=[],direction=null){
 const st=style(),kind=st.shot;if(!kind||(!heavy&&kind!=='petal'))return;
 const a=direction?Math.atan2(direction.z,direction.x):p.meleeDir<0?Math.PI:0,base=Math.round(atk()*(kind==='petal'?.42:kind==='dragon'?.65:.58)),angles=kind==='petal'?[-.34,0,.34]:kind==='star'?[-.16,.16]:[0];
 for(let delta of angles){addShot('player',kind,p.x+Math.cos(a)*34,p.z+Math.sin(a)*34,a+delta,base,{speed:kind==='vine'?380:kind==='dragon'?500:kind==='star'?300:430,h:42+p.h,life:kind==='star'?1.6:.92,color:st.color,light:st.light,pierce:kind==='dark'||kind==='dragon',r:kind==='dragon'?37:kind==='petal'?18:22});for(let e of excluded)shots[shots.length-1].hit.add(e.id)}
}
function fireEnemy(e){
 const type=e.action||'bite',a=angleTo(e.x,e.z,e.tx,e.tz),plus=difficulty*3;
 if(type==='roll'||type==='stomp'){const roll=type==='roll',reach=roll?190:125; if(roll){e.vx=Math.cos(a)*620;e.vz=Math.sin(a)*480} const hits=q=>{const dx=q.x-e.x,dz=q.z-e.z;return q.h<45&&(roll?dx*Math.cos(a)+dz*Math.sin(a)>0&&dx*Math.cos(a)+dz*Math.sin(a)<reach&&Math.abs(-dx*Math.sin(a)+dz*Math.cos(a))<42:hypot(dx,dz)<reach)};if(hits(p))hurt((roll?14:19)+plus,e.x,e.z);if(mpHost()&&mpSame()&&hits(mp.remote))mpHurtRemote((roll?14:19)+plus,e.x,e.z);if(!roll)for(let i=0;i<8;i++)addShot('enemy','ring',e.x,e.z,i*TAU/8,10+plus,{speed:190,h:12,life:.65,r:13,color:'#c5b78c'});return}
 if(type==='bite'){if(hypot(p.x-e.x,p.z-e.z)<(e.boss?120:72)&&p.h<48)hurt((e.boss?24:10)+plus,e.x,e.z);if(mpHost()&&mpSame()&&hypot(mp.remote.x-e.x,mp.remote.z-e.z)<(e.boss?120:72)&&mp.remote.h<48)mpHurtRemote((e.boss?24:10)+plus,e.x,e.z);return}
 if(type==='tongue'){effects.push({type:'beam',x:e.x,z:e.z,tx:e.tx,tz:e.tz,h:30,life:.22,max:.22,color:'#ff9fb5'});if(hypot(p.x-e.x,p.z-e.z)<175&&p.h<52)hurt(11+plus,e.x,e.z);if(mpHost()&&mpSame()&&hypot(mp.remote.x-e.x,mp.remote.z-e.z)<175&&mp.remote.h<52)mpHurtRemote(11+plus,e.x,e.z);tone(520,240,.12,.05,'triangle');return}
 if(type==='swoop'){e.vx=Math.cos(a)*580;e.vz=Math.sin(a)*430;if(hypot(p.x-e.x,p.z-e.z)<285&&p.h<70)hurt(13+plus,e.x,e.z);if(mpHost()&&mpSame()&&hypot(mp.remote.x-e.x,mp.remote.z-e.z)<285&&mp.remote.h<70)mpHurtRemote(13+plus,e.x,e.z);tone(700,320,.16,.05,'triangle');return}
 if(type==='beam'){effects.push({type:'beam',x:e.x,z:e.z,tx:e.tx,tz:e.tz,h:37,life:.28,max:.28,color:'#aff4ff'});const vx=e.tx-e.x,vz=e.tz-e.z,len=Math.max(1,vx*vx+vz*vz),q=clamp(((p.x-e.x)*vx+(p.z-e.z)*vz)/len,0,1);if(hypot(p.x-e.x-vx*q,p.z-e.z-vz*q)<31&&p.h<63)hurt(23+plus,e.x,e.z);if(mpHost()&&mpSame()){const r=mp.remote,u=clamp(((r.x-e.x)*vx+(r.z-e.z)*vz)/len,0,1);if(hypot(r.x-e.x-vx*u,r.z-e.z-vz*u)<31&&r.h<63)mpHurtRemote(23+plus,e.x,e.z)}return}
 const angles=type==='spore'?[-.32,0,.32]:type==='fan'?[-.48,-.24,0,.24,.48]:type==='ring'?Array.from({length:e.kind==='snail'?8:10},(_,i)=>i*TAU/(e.kind==='snail'?8:10)):[0];
 for(let d of angles)addShot('enemy',type,e.x,e.z,a+d,(type==='ring'?(e.kind==='snail'?12:21):type==='spore'?13:type==='fan'?11:15)+plus,{speed:type==='ring'?(e.kind==='snail'?240:285):type==='spore'?310:type==='fan'?330:400,h:type==='ring'?18:36,life:2.6,r:type==='ring'?21:16,color:type==='spore'?'#e391ff':type==='ring'?'#ff9874':type==='fan'?'#ffb35c':'#ffa96a',light:'#fff5d2'});
 tone(390,160,.14,.06,'triangle')
}
function tickShots(dt){
 for(let b of shots){b.life-=dt;b.age+=dt;if(b.life<=0)continue;
 if(b.type==='star'){let target=monsters.filter(e=>e.hp>0&&!b.hit.has(e.id)).sort((a,z)=>hypot(a.x-b.x,a.z-b.z)-hypot(z.x-b.x,z.z-b.z))[0];if(target){let a=angleTo(b.x,b.z,target.x,target.z);b.vx+=(Math.cos(a)*420-b.vx)*Math.min(1,dt*7);b.vz+=(Math.sin(a)*420-b.vz)*Math.min(1,dt*7)}}
 b.px=b.x;b.pz=b.z;b.x+=b.vx*dt;b.z+=b.vz*dt;
 if(b.x<-80||b.x>width()+80||b.z<-90||b.z>worldD+90){b.life=0;continue}
 if(b.owner==='enemy'){if(b.age>.09&&hypot(p.x-b.x,p.z-b.z)<b.r+21&&p.h<b.h+24){if(hurt(b.damage,b.px,b.pz)||p.inv||p.dodge||p.dash)b.life=0}if(b.life>0&&b.age>.09&&mpHost()&&mpSame()&&mp.remote.hp>0&&hypot(mp.remote.x-b.x,mp.remote.z-b.z)<b.r+21&&mp.remote.h<b.h+24){mpHurtRemote(b.damage,b.px,b.pz);b.life=0}}
 else for(let e of monsters){if(e.hp<=0||b.hit.has(e.id)||hypot(e.x-b.x,e.z-b.z)>e.r+b.r)continue;b.hit.add(e.id);damage(e,b.damage,false,{dir:Math.sign(b.vx)||p.dir});play('hit');shake=Math.max(shake,2);if(!b.pierce){b.life=0;break}}
 }
 shots=shots.filter(b=>b.life>0).slice(-180);for(let e of effects)e.life-=dt;effects=effects.filter(e=>e.life>0)
}
function beginAttack(){
 if(paused||mode!=='battle'||p.hp<=0||p.dodge||p.dash||p.charge||p.slashPose>0)return;
 let next=p.melee>0?Math.min(3,p.combo+1):p.chain>0?p.combo%3+1:1;
 if(p.melee>0){if(p.melee<.17)p.comboQueued=true;return}
 p.combo=next;p.melee=ashCombos[next].duration;p.meleeDir=p.dir;p.comboQueued=false;p.hitDone=false;p.chain=.52;play('swing')
}
function meleeHit(){paperCut();
 let hits=0,kills=0,hitEnemies=[];const heavy=p.combo===3,range=(heavy?172:136)*equipped().range,zrange=(heavy?116:88)*Math.sqrt(equipped().range);
 for(let e of monsters){let dx=(e.x-p.x)*p.meleeDir,dz=Math.abs(e.z-p.z);
 if(dx>=-30-e.r&&dx<=range+e.r*.55&&dz<zrange+e.r*.3){hits++;hitEnemies.push(e);if(damage(e,Math.round(atk()*(heavy?1.55:p.combo===2?1.08:1)),heavy))kills++}}
 weaponShot(heavy,hitEnemies);
 const st=style();for(let j=0;j<7;j++)particles.push({x:p.x+p.meleeDir*rand(38,102),z:p.z+rand(-20,20),h:rand(28,85)+p.h,vx:p.meleeDir*rand(75,205),vz:rand(-65,65),vy:rand(25,110),a:rand(-3,3),spin:rand(-10,10),size:rand(3,7),color:j%2?st.color:st.light,life:rand(.18,.4)});
 if(hits){play('hit');shake=Math.min(9,3+hits);hitstop=heavy?.071:.037;flash=heavy?.13:.055}
}
function aimDirection(){
 const [x,z]=readInput(),n=Math.hypot(x,z);return n>.08?{x:x/n,z:z/n}:{x:p.dir,z:0};
}
function actionRequest(name){if(paused||mode!=='battle'||p.hp<=0)return;const [x,z]=readInput();const dir=name==='jump'&&Math.hypot(x,z)<=.08?{x:0,z:0}:aimDirection();if(name==='slash'){startCharge('slash',dir);return}input[name]=dir}
function startCharge(kind,dir){
 if(paused||mode!=='battle'||p.hp<=0||p.charge||p.dash||(kind==='slash'?p.slashCd:p.skill)>0)return;
 const duration=kind==='slash'?.09:.20;
 if(Math.abs(dir.x)>.08)p.dir=dir.x>0?1:-1;
 p.melee=0;p.comboQueued=false;p.chain=0;p.charge={kind,dir,time:duration,max:duration};
 if(kind==='slash'){p.slashCd=7;p.inv=Math.max(p.inv,.37);p.kx=p.kz=0;p.dodge=0;hitstop=0;p.slashFacing=p.dir}else p.skill=9;
 play('charge');
}
function cast(dir=aimDirection()){startCharge('skill',dir)}
function executeSkill(dir){
 if(Math.abs(dir.x)>.08)p.dir=dir.x>0?1:-1;
 play('skill');let n=0,cx=p.x+dir.x*100,cz=p.z+dir.z*72;
 for(let e of monsters)if(hypot(e.x-cx,e.z-cz)<240){damage(e,48+Math.round((equipped().atk-20)*1.2)+profile.stats.spirit*2,true,{dir:Math.sign(dir.x)||p.dir});n++}
 if(style().shot){p.meleeDir=p.dir;weaponShot(true,[],dir)}
 art.ring={x:cx,z:cz,life:.4,color:style().color};shake=7;if(n){play('hit');hitstop=.055}flash=.13
}
function addGhost(d){
 effects.push({type:'slashGhost',x:p.x,z:p.z,h:p.h,dir:p.dir,life:.31,max:.31,im:d.im});
}
function launchSlash(dir){
 if(Math.abs(dir.x)>.08)p.dir=dir.x>0?1:-1;
 const cv=mk(250,250),g=cv.getContext('2d');
 drawIssenPose(g,125,205,.36,p.dir);
 g.globalCompositeOperation='source-in';g.fillStyle='#58caff';g.fillRect(0,0,250,250);
 const trail={type:'slashTrail',x:p.x,z:p.z,tx:p.x,tz:p.z,h:p.h,life:.37,max:.37};
 const arc={type:'slashArc',x:p.x,z:p.z,h:p.h,dir:dir.x<-.08?-1:dir.x>.08?1:p.dir,tilt:dir.z*.22,life:.33,max:.33};effects.push(trail,arc);
 p.dodge=0;p.kx=p.kz=0;p.slashFacing=p.dir;p.slashPose=.27;p.dash={dir,time:.115,hit:new Set(),ghost:0,im:cv,trail,arc};p.inv=Math.max(p.inv,.29);hitstop=0;
 addGhost(p.dash);play('slash');notice('一閃！',.55);
}
function tickSlash(x0,z0,dt){
 const d=p.dash;if(!d)return;
 const vx=p.x-x0,vz=(p.z-z0)*1.15,len=vx*vx+vz*vz;
 let hits=0;
 for(const e of monsters){if(e.hp<=0||d.hit.has(e.id))continue;const ex=e.x-x0,ez=(e.z-z0)*1.15,q=len?clamp((ex*vx+ez*vz)/len,0,1):0;
  if(Math.hypot(ex-vx*q,ez-vz*q)>48+e.r*.65)continue;
  d.hit.add(e.id);damage(e,Math.round(atk()*2.4+profile.stats.spirit*1.5),true,{dir:Math.sign(d.dir.x)||p.dir});hits++;
 }
 if(hits){play('hit');shake=Math.max(shake,8);flash=Math.max(flash,.09)}
 d.trail.tx=p.x;d.trail.tz=p.z;d.trail.life=.37;d.arc.x=p.x;d.arc.z=p.z;d.arc.h=p.h;d.arc.life=.33;d.ghost-=dt;
 if(d.ghost<=0){addGhost(d);d.ghost=.023}
 d.time-=dt;if(d.time<=0){p.dash=null;p.speed=405}
}
function heal(){if(!paused&&mode==='battle'&&p.heal>0&&p.hp<p.maxHp){p.heal--;p.hp=Math.min(p.maxHp,p.hp+40);play('coin');notice('HP 回復！',1);hud()}}
function readInput(){if(mode==='battle'&&p.hp<=0)return [0,0];let x=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0),z=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);if(stick){x=input.x;z=input.z}if(mode==='village')z=0;let n=Math.max(1,Math.hypot(x,z));return [x/n,z/n]}
function update(dt){
 mpTick();t+=dt;if(noticeTime>0){noticeTime-=dt;if(noticeTime<=0)$('notice').textContent=''}
 if(paused||mode==='battle'&&run?.done)return;
 if(mode==='village'){updateVillage(dt);return}
 if(mode!=='battle'){
  const [ix,iz]=readInput(),n=Math.hypot(ix,iz),speed=148;
  if(Math.abs(ix)>.08)p.dir=ix>0?1:-1;
  // Run cadence stays identical to combat; only the world/sprite scale differs.
  let nx=p.x+ix*speed*dt,nz=p.z+iz*speed*dt;
  if(mapCanWalk(nx,p.z))p.x=nx;if(mapCanWalk(p.x,nz))p.z=nz;
  p.speed+=(n*405-p.speed)*Math.min(1,dt*12);p.phase+=dt*2.55*n;
  if(n>.15){stepClock-=dt;if(stepClock<=0){play('step');stepClock=.19}}else stepClock=0;
  let near=activeGates().find(a=>Math.hypot(a.x-p.x,a.z-p.z)<33);
  if(!near)modalGate=null;else if(!mpGuest()&&modalGate!==near.kind)gate(near);
  return;
 }
 shake=Math.max(0,shake-dt*40);flash=Math.max(0,flash-dt);if(hitstop>0){if(p.charge?.kind==='slash'||p.dash||p.slashPose>0)hitstop=0;else{hitstop-=dt;return}}
 fightClock+=dt;collectBeads(dt);
 const [ix,iz]=readInput(), n=Math.hypot(ix,iz),speed=mode==='map'?190:405;
 p.inv=Math.max(0,p.inv-dt);p.chain=Math.max(0,(p.chain||0)-dt);p.skill=Math.max(0,p.skill-dt);p.slashCd=Math.max(0,p.slashCd-dt);p.slashPose=Math.max(0,p.slashPose-dt);comboTime=Math.max(0,comboTime-dt);if(!comboTime)combo=0;
 if(Math.abs(ix)>.1&&!p.melee&&!p.dash&&!p.slashPose&&p.charge?.kind!=='slash')p.dir=ix>0?1:-1;
 if(mode==='battle'){
 if(input.dodge){const d=input.dodge;input.dodge=false;if(!p.dodge&&!p.dash&&p.charge?.kind!=='slash'&&!(p.dodgeCd>0)){p.dodge=.22;p.dodgeCd=Math.max(.32,.7-profile.stats.agility*.008);p.inv=Math.max(p.inv,.42);p.dx=d.x;p.dz=d.z;if(Math.abs(d.x)>.08)p.dir=d.x>0?1:-1;p.melee=0;p.comboQueued=false;play('swing')}}
 p.dodgeCd=Math.max(0,(p.dodgeCd||0)-dt);
 if(input.jump){const d=input.jump;input.jump=false;if(!p.h&&!p.jumpCd){p.vy=535;p.h=1;p.jumpCd=.85;p.airX=d.x;p.airZ=d.z;play('swing')}}
 p.jumpCd=Math.max(0,p.jumpCd-dt);p.land=Math.max(0,p.land-dt);
 if(p.h>0){p.h+=p.vy*dt;p.vy-=1420*dt;if(p.h<=0){p.h=0;p.land=.18;p.landSpeed=-p.vy;p.vy=0;play('step')}}
 if(input.skill){cast(input.skill);input.skill=false}if(input.slash){startCharge('slash',input.slash);input.slash=false}if(p.charge){p.charge.time-=dt;if(p.charge.time<=0){const q=p.charge;p.charge=null;if(q.kind==='slash')launchSlash(q.dir);else executeSkill(q.dir)}}
 if(input.attack||keys.has('KeyJ'))beginAttack();
 if(p.melee){const s=ashCombos[p.combo],before=p.melee;p.melee=Math.max(0,p.melee-dt*equipped().speed);if(!p.hitDone&&s.duration-p.melee>=s.hit){p.hitDone=true;meleeHit()}if(!p.melee&&p.comboQueued){p.comboQueued=false;beginAttack()} }
 }
 if(p.h>0&&n>.08){p.airX=ix;p.airZ=iz}
 const travel=p.dash?p.dash.dir:p.dodge?{x:p.dx,z:p.dz}:p.h>0&&n<=.08?{x:p.airX,z:p.airZ}:{x:ix,z:iz};
 let moving=Math.hypot(travel.x,travel.z),ms=p.dash?3850:p.dodge?870:p.melee?speed*.20:speed;
 const x0=p.x,z0=p.z,step=p.dash?Math.min(dt,p.dash.time):dt;
 p.x=clamp(p.x+(travel.x*ms+p.kx)*step,50,width()-50);
 p.z=clamp(p.z+(travel.z*ms*.68+p.kz)*step,30,worldD-22);
 if(p.dash)tickSlash(x0,z0,dt);
 p.kx*=Math.pow(.015,dt);p.kz*=Math.pow(.015,dt);p.dodge=Math.max(0,p.dodge-dt);p.speed+=((moving*ms)-p.speed)*Math.min(1,dt*10);p.phase+=dt*(mode==='map'?1.45:2.55)*Math.min(1,moving);
 if(moving>.15&&!p.melee&&!p.h&&!p.dash&&!p.slashPose){stepClock-=dt;if(stepClock<=0){play('step');stepClock=mode==='map'?.33:.19}}else stepClock=0;
 cam+=(clamp(p.x-W*.48,0,width()-W)-cam)*Math.min(1,dt*5);
 if(mode==='map'){
 let near=gateDefs.find(a=>hypot(a.x-p.x,a.z-p.z)<84);if(!near)modalGate=null;else if(modalGate!==near.kind)gate(near);return
 }
 if(mpGuest()){
  tickShots(dt);for(let f of particles)updateParticle(f,dt);particles=particles.filter(f=>f.life>0).slice(-580);
  for(let f of floaters){f.life-=dt;f.h+=dt*45}floaters=floaters.filter(f=>f.life>0);if(art.ring)art.ring.life-=dt;return
 }
 run.elapsed+=dt;
 if(run.toSpawn>0){run.spawnTimer-=dt;while(run.spawnTimer<=0&&run.toSpawn>0&&monsters.length<(run.wave===3?5:6)){spawn();run.toSpawn--;run.spawnTimer=Math.max(.6,run.spawnTimer+1.2)}}
 for(let e of monsters){if(e.hp<=0)continue;e.born=Math.max(0,e.born-dt);e.hit=Math.max(0,e.hit-dt);e.cd-=dt;e.slow=Math.max(0,(e.slow||0)-dt);e.stun=Math.max(0,(e.stun||0)-dt);
 if(e.burn>0){e.burn-=dt;e.burnTick-=dt;if(e.burnTick<=0){e.burnTick=.65;damage(e,Math.max(2,Math.round(atk()*.12)),false,{dot:true});if(e.hp<=0)continue}}
 let target=mpHost()&&mpSame()&&mp.remote.hp>0&&(p.hp<=0||hypot(mp.remote.x-e.x,mp.remote.z-e.z)<hypot(p.x-e.x,p.z-e.z))?mp.remote:p;let dx=target.x-e.x,dz=target.z-e.z,dist=hypot(dx,dz),body=e.boss?88:42;e.dir=dx>0?1:-1;
 e.x+=e.vx*dt;e.z+=e.vz*dt;e.vx*=Math.pow(.012,dt);e.vz*=Math.pow(.012,dt);
 if(e.wind>0){e.wind-=dt;if(e.wind<=0){fireEnemy(e);e.cd=e.boss?2.1:rand(1.7,2.8)}}
 else if(e.hit>0||e.stun>0){}
 else {const ranged=['mushroom','thorn','bat','lantern','wisp'].includes(e.kind),reach=e.boss?440:ranged?320:e.kind==='hedgehog'?190:e.kind==='golem'?115:e.kind==='crane'?265:e.kind==='frog'?150:e.kind==='snail'?105:body+12;
 if(dist>reach){let v=(e.boss?105:e.kind==='bat'?150:e.kind==='crane'?185:e.kind==='frog'?(Math.sin(t*6+e.seed)>0?215:25):e.kind==='golem'?55:e.kind==='hedgehog'?145:e.kind==='snail'?58:e.kind==='lantern'?82:113)+difficulty*15;v*=e.slow>0?.48:1;e.x+=dx/Math.max(1,dist)*v*dt;e.z+=dz/Math.max(1,dist)*v*.76*dt}
 else if(e.cd<=0&&e.born<=0){e.action=e.boss?(dist<115?'bite':Math.random()<.5?'ring':'beam'):e.kind==='mushroom'?'spore':e.kind==='thorn'?'beam':e.kind==='bat'?'dart':e.kind==='frog'?'tongue':e.kind==='crane'?'swoop':e.kind==='lantern'?'fan':e.kind==='hedgehog'?'roll':e.kind==='golem'?'stomp':e.kind==='wisp'?'fan':e.kind==='snail'?'ring':'bite';e.wind=e.action==='beam'?.85:e.action==='ring'?.9:e.action==='bite'||e.action==='tongue'?.46:.60;let a=angleTo(e.x,e.z,target.x,target.z);e.tx=e.x+Math.cos(a)*(e.action==='beam'?850:dist);e.tz=e.z+Math.sin(a)*(e.action==='beam'?850:dist)}
 }
 for(let o of monsters){if(o===e||o.hp<=0)continue;let a=e.x-o.x,b=e.z-o.z,d=hypot(a,b),space=(e.r+o.r)*.64;if(d>1&&d<space){e.x+=a/d*(space-d)*dt*3;e.z+=b/d*(space-d)*dt*3}}
 e.x=clamp(e.x,40,width()-40);e.z=clamp(e.z,25,worldD-17)
 }
 tickShots(dt);monsters=monsters.filter(e=>e.hp>0);
 for(let f of particles)updateParticle(f,dt);
 particles=particles.filter(f=>f.life>0).slice(-580);
 for(let f of floaters){f.life-=dt;f.h+=dt*45}floaters=floaters.filter(f=>f.life>0);
 for(let d of drops){d.age+=dt;d.h+=d.vy*dt;d.vy-=950*dt;if(d.h<0){d.h=0;d.vy=Math.abs(d.vy)*.28;d.vx*=.64;d.vz*=.64}d.x+=d.vx*dt;d.z+=d.vz*dt;d.x=clamp(d.x,22,width()-22);d.z=clamp(d.z,14,worldD-14);let collector=mpHost()&&mpSame()&&mp.remote.hp>0&&hypot(mp.remote.x-d.x,mp.remote.z-d.z)<hypot(p.x-d.x,p.z-d.z)?mp.remote:p;let dx=collector.x-d.x,dz=collector.z-d.z,dis=hypot(dx,dz);if(d.age>.2&&(dis<(d.kind==='coin'?156:85))){d.x+=dx/Math.max(1,dis)*Math.min(dis,540*dt);d.z+=dz/Math.max(1,dis)*Math.min(dis,540*dt)}if(dis<40&&d.age>.18){let accepted=d.value,k=d.kind==='material'?(stage?'crystal':'forest'):d.kind;if(d.kind==='coin')run.lint+=d.value;else{accepted=Math.max(0,Math.min(d.value,MAT_CAP-carried(k)));if(d.kind==='material')run.material+=accepted;else run.bag[k]=(run.bag[k]||0)+accepted}d.taken=true;floaters.push({x:p.x,z:p.z,h:70,s:d.kind==='coin'?'◆ リント +'+accepted:accepted?mats[k]+' +'+accepted:mats[k]+' 満杯',life:1.15,heavy:false,color:accepted?'#fff1a6':'#e1c6a1'});if(accepted)play('coin')}}
 drops=drops.filter(d=>!d.taken);if(art.ring)art.ring.life-=dt;
 if(p.hp<=0&&(!mpHost()||!mpSame()||mp.remote.hp<=0)){report(false);return}
 if(!monsters.length&&!run.toSpawn){
  run.wait+=dt;if(run.wait>1.0){
   if(!run.intermission){run.intermission=true;clearJewels();shots=[];effects=[];notice(run.wave===3?'討伐成功！ 右へ進んで帰還 →':'WAVE CLEAR！ 右へ進もう →',3);play('win')}
   else if(run.wave===3&&!run.beads.length&&mpExitReached()){drops=[];report(true)}
   else if(run.wave<3&&mpExitReached()){run.intermission=false;run.wait=0;run.wave++;p.x=220;p.z=235;cam=0;p.inv=.6;if(mpHost()&&p.hp<=0)p.hp=Math.ceil(p.maxHp*.55);drops=[];shots=[];effects=[];particles=[];if(run.wave===2){run.toSpawn=17+difficulty*5;run.spawnQueue=stage?['snail','lantern','lantern','snail']:['golem','crane','frog','frog','crane'];run.spawnTimer=.1;notice('WAVE 2　魔物の群れ！',2)}else{spawn(true);run.toSpawn=6+difficulty*3;run.spawnQueue=stage?['lantern','snail']:['frog','crane'];run.spawnTimer=.5;notice('BOSS　デカスライム',2.5)}}
  }
 }else run.wait=0
}
function cover(ctx,img,x,y,w,h){let s=Math.max(w/img.width,h/img.height);ctx.drawImage(img,x+(w-img.width*s)/2,y+(h-img.height*s)/2,img.width*s,img.height*s)}
function ellipse(ctx,x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()}
function sprite(ctx,img,x,y,w,h,flip=false){ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(img,-w/2,-h,w,h);ctx.restore()}
function prop(ctx,frame,x,y,size,flip=false){ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(A.props,frame%3*384,Math.floor(frame/3)*384,384,384,-size/2,-size*.90,size,size);ctx.restore()}
function text(ctx,s,x,y,size=18,fill='#fff4d6',outline='#334536',font='serif'){ctx.font='bold '+size+'px '+font;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle=outline;ctx.strokeText(s,x,y);ctx.fillStyle=fill;ctx.fillText(s,x,y)}
// Hand-authored 12px pixel icons, rendered crisp at integer magnification.
function makeLootArt(){
 const patterns={
 coin:['....oooo....','..ooYYYYoo..','.oYYyyyyYYo.','.oYyWWwyyYo.','oYyWWwyyyyYo','oYywyyyyyyYo','oYyyyyyyyyYo','oYyyyyyywYYo','.oYYyyyyYYo.','.oYYYYYYUYo.','..ooUUUUoo..','....oooo....'],
 forest:['......oo....','.....oLLo...','....oLllLo..','...oLlLlo...','..oLlLo.....','.ooLbLo.....','oBBbbo......','oBbbbbo.....','.oBBBBbo....','..oBBBbo....','...ooo......','............'],
 ore:['............','.....ooo....','...ooSSSo...','..oSSwSSSo..','.oSwSSssSSo.','.oSSssSSsso.','oSSssSSsSSso','oSsSSssSSsso','oSsSSsSSssso','.ossSSsssoo.','..ooooooo...','............'],
 crystal:['.....o......','....oCo.....','...oCwCo....','...oCwCco...','..oCCwCcco..','..oCCwccco..','.oCCwcccCCo.','.oCCwccCCco.','..oCCcCCco..','...oCCcco...','....ooo.....','............'],
 fang:['......ooo...','....ooWWo...','...oWWWWo...','..oWWWwwo...','.oWWWwwwo...','.oWWwwwo....','oWWwwwo.....','oWwwoo......','owoo........','oo..........','............','............'],
 core:['....oooo....','..ooPpPPoo..','.oPpwwPPpPo.','.oPPwwpPPPo.','oPPwppPppPPo','oPpPPPPPPpPo','oPPpPpPPPPPo','oPPPPpPPpPPo','.oPPpPPPPPo.','.oPPPPPPpo..','..ooPPoo....','....oo......'],
 flame:['......o.....','.....oRo....','....oRYo....','....oRYRo...','..ooRYYRo...','.oRRYYwRRo..','.oRYYwwYRRo.','oRYYwwwYYRRo','oRRYYwYYRRRo','.oRRYYYRRoo.','..ooooooo...','............']
 };
 const pal={o:'#38292d',Y:'#f6ca59',y:'#d88b36',U:'#8c502c',W:'#fff1ce',w:'#fff9e4',L:'#b5df72',l:'#5f9d43',B:'#bd824c',b:'#805332',S:'#abb6c0',s:'#607483',C:'#7cd8f6',c:'#348ebc',P:'#bb8adb',p:'#7539a1',R:'#e55b36'};
 art.loot={};for(let [key,rows] of Object.entries(patterns)){let cv=mk(12,12),g=cv.getContext('2d');rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1)}}));art.loot[key]=cv}
}
function drawLoot(d){let x=sx(d.x),ground=sy(d.z),y=ground-d.h-12,kind=d.kind==='material'?(stage?'crystal':'forest'):d.kind,rare=kind==='core'||kind==='flame',size=kind==='coin'?24:36;
 ellipse(c,x,ground,12,4,'#203b256a');if(rare){c.save();c.globalAlpha=.42+.2*Math.sin(t*6);c.shadowColor=kind==='core'?'#d6a5ff':'#ffb45f';c.shadowBlur=12;ellipse(c,x,y,15,15,kind==='core'?'#ba83f766':'#ff895366');c.restore();text(c,'✦',x+15,y-14,15,'#fff5cd','#73553d')}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(art.loot[kind]||art.loot.ore,Math.round(x-size/2),Math.round(y-size/2),size,size);c.restore()
}
function drawBeam(x,z,tx,tz,h,color,preview){let x1=sx(x),y1=sy(z),x2=sx(tx),y2=sy(tz);c.save();c.lineCap='round';c.strokeStyle=preview?'rgba(255,120,89,.32)':'#8be7ff44';c.lineWidth=preview?38:46;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.strokeStyle=color;c.lineWidth=preview?3:24;if(preview)c.setLineDash([12,12]);c.beginPath();c.moveTo(x1,y1-h);c.lineTo(x2,y2-h);c.stroke();if(!preview){c.shadowColor=color;c.shadowBlur=15;c.strokeStyle='#f1fdff';c.lineWidth=9;c.stroke()}c.restore()}
function drawShot(b){let x=sx(b.x),y=sy(b.z)-b.h,ang=Math.atan2(b.vz*.94,b.vx),size=b.r;c.save();c.translate(x,y);c.rotate(ang);c.shadowColor=b.color;c.shadowBlur=b.owner==='enemy'?12:8;c.fillStyle=b.color;c.strokeStyle=b.light;c.lineWidth=2;
 if(b.type==='petal'){for(let j=0;j<3;j++){c.save();c.rotate(j*2.1+t*3);c.beginPath();c.ellipse(9,0,11,5,.25,0,TAU);c.fill();c.stroke();c.restore()}}
 else if(b.type==='star'){c.rotate(t*6);c.beginPath();for(let j=0;j<10;j++){let a=j*Math.PI/5,r=j%2?7:17;j?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.stroke()}
 else if(b.type==='vine'){c.lineWidth=7;c.beginPath();c.moveTo(-35,0);c.quadraticCurveTo(-3,-22,10,0);c.stroke();c.fillStyle=b.color;for(let i=0;i<3;i++){c.beginPath();c.ellipse(-i*10,-7,9,4,-.5,0,TAU);c.fill()}}
 else if(b.type==='dark'||b.type==='dragon'){c.beginPath();c.moveTo(-size,-size*.6);c.quadraticCurveTo(size*2,0,-size,size*.6);c.quadraticCurveTo(size*.4,0,-size,-size*.6);c.fill();c.stroke();if(b.type==='dragon'){c.fillStyle=b.light;c.beginPath();c.moveTo(8,-12);c.lineTo(38,0);c.lineTo(9,12);c.lineTo(19,1);c.closePath();c.fill()}}
 else {c.fillStyle=b.color;c.beginPath();c.moveTo(-size*2,0);c.quadraticCurveTo(0,-size,size,0);c.quadraticCurveTo(0,size,-size*2,0);c.fill();c.fillStyle=b.light;c.beginPath();c.arc(0,0,size*.48,0,TAU);c.fill()}
 c.restore()
}

function createArt(){
 makeLootArt();makeBeadArt();
 // Pre-render shallow depth of field and ground textures once, no texture blur per frame.
 let bgImgs=[A.town,A.forest,A.cave,A.festival];
 art.bg=bgImgs.map((im,i)=>{let cv=mk(W+230,H),g=cv.getContext('2d');g.filter='blur(1.6px)';cover(g,im,-12,-35,W+254,H+70);g.filter='none';let sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#192e2929');sky.addColorStop(.4,i===2?'#abd9da17':'#f4deb510');sky.addColorStop(1,'#243f2f44');g.fillStyle=sky;g.fillRect(0,0,cv.width,H);return cv});
 art.altBg=[0,1,2].map(i=>{let cv=mk(W+230,H),g=cv.getContext('2d');g.filter='blur(1px)';cover(g,i===2?A.festival:i===0?A.forestAlt:A.crystalAlt,-12,-35,W+254,H+70);g.filter='none';g.fillStyle=i===0?'#213c241c':'#32406020';g.fillRect(0,0,cv.width,H);return cv});
 art.floor=[0,1,2].map(i=>{let cv=mk(600,430),g=cv.getContext('2d');g.drawImage(A.ground,i===2?600:0,0,600,600,0,0,600,430);if(i===2){g.globalCompositeOperation='color';g.fillStyle='#426d77';g.fillRect(0,0,600,430);g.globalCompositeOperation='source-over';g.fillStyle='#28484b55';g.fillRect(0,0,600,430)}return cv});
 art.road=mk(600,180);let rc=art.road.getContext('2d');rc.drawImage(A.ground,600,0,600,600,0,0,600,180);
 art.near=[1,2,5,4].map(i=>{const cv=mk(410,410),g=cv.getContext('2d');g.filter='blur(7px)';prop(g,i,205,379,384);return cv});
 art.vignette=mk(W,H);let g=art.vignette.getContext('2d'),v=g.createRadialGradient(W*.5,H*.48,180,W*.5,H*.48,760);v.addColorStop(0,'#0000');v.addColorStop(.76,'#263e2300');v.addColorStop(1,'#14291f60');g.fillStyle=v;g.fillRect(0,0,W,H);
 // A broad paper facade, cut from the original painted house atlas.
 art.shop=mk(440,420);let h=art.shop.getContext('2d');
 h.drawImage(A.house,0,400,400,400,48,118,344,290);
 h.save();h.beginPath();h.moveTo(20,138);h.lineTo(103,28);h.lineTo(337,28);h.lineTo(420,138);h.closePath();h.clip();h.drawImage(A.house,800,400,400,400,0,25,440,120);h.restore();
 h.fillStyle='#715442';h.fillRect(20,134,400,10);
 // Mirror the texture at every joint so the paper grain is continuous.
 art.groundLayer=mk(W,H);
 // All compositing and defocus are baked once; battle frames only draw canvases.
 // Street illustration is fixed to the same world coordinates as the doors.
 art.villageStreet=mk(TOWN_W,H);
 const street=art.villageStreet.getContext('2d');street.imageSmoothingQuality='high';
 street.drawImage(A.guildStreet,0,-215,TOWN_W,1100);
 // The foreground is a separate transparent image atlas, blurred once at load.
 art.villageNear=Array.from({length:6},(_,i)=>{
  const cv=mk(512,512),g=cv.getContext('2d'),sw=A.villageForeground.width/3,sh=A.villageForeground.height/2;
  g.filter='blur(5px)';g.drawImage(A.villageForeground,(i%3)*sw,Math.floor(i/3)*sh,sw,sh,20,20,472,472);g.filter='none';return cv
 });
 art.stageGround=Array.from({length:4},(_,j)=>buildStageGround(j>>1,j%2));
 art.depthProps=Array.from({length:6},(_,frame)=>[0,1,2].map(layer=>{
   const size=512,cv=mk(size,size),g=cv.getContext('2d');
   g.filter=layer===0?'blur(2px) saturate(.72) contrast(.83)':layer===1?'blur(1px)':'blur(9px) saturate(.88)';
   prop(g,frame,256,466,456);g.filter='none';return cv;
 }));

}
// A continuous, world-space terrain canvas with a soft, irregular horizon and an
// organic clearing. The collision rectangle is unchanged and never drawn.
function buildStageGround(zone,variant){
 const pad=180,L=2110+pad*2,cv=mk(L,H),g=cv.getContext('2d'),texture=mk(720,520),tg=texture.getContext('2d');
 const rough=(x,k)=>Math.sin(x*.009+k)*13+Math.sin(x*.021+k*.8)*7+Math.sin(x*.047+2*k)*3;
 function tile(ctx,im,y,h,w){
  for(let n=0,x=0;x<L;x+=w,n++){ctx.save();ctx.translate(x+(n%2?w:0),y);if(n%2)ctx.scale(-1,1);ctx.drawImage(im,0,0,w,h);ctx.restore()}
 }
 if(zone===0){
  tg.drawImage(A.ground,0,0,600,600,0,0,720,520);tile(g,texture,back-90,H-back+90,710);
  // Winding exposed earth, wide enough for combat, dissolving into the grass.
  const soil=mk(L,H),sg=soil.getContext('2d'),dirt=mk(600,520),dg=dirt.getContext('2d');
  dg.drawImage(A.ground,600,0,600,600,0,0,600,520);dg.globalCompositeOperation='color';dg.fillStyle=variant?'#827049':'#a78c5b';dg.fillRect(0,0,600,520);
  tile(sg,dirt,back-90,H-back+90,670);
  // The mask is drawn into a separate canvas: outside the organic band is transparent.
  const mask=mk(L,H),mg=mask.getContext('2d');
  for(let x=0;x<L;x+=3){const top=back+52+rough(x,variant+1)*1.7,bottom=H-28+rough(x,5+variant)*1.8,m=mg.createLinearGradient(0,top,0,bottom);m.addColorStop(0,'#0000');m.addColorStop(.17,'#000b');m.addColorStop(.4,'#000e');m.addColorStop(.7,'#000d');m.addColorStop(1,'#0000');mg.fillStyle=m;mg.fillRect(x,top,3,bottom-top)}
  sg.globalCompositeOperation='destination-in';sg.drawImage(mask,0,0);g.drawImage(soil,0,0);
 }else{
  // Real illustrated stone from the existing crystal cavern; not a flat blue board.
  tg.drawImage(A.crystalAlt,230,535,1130,243,0,0,720,520);
  tg.globalCompositeOperation='color';tg.fillStyle=variant?'#6b6e9a':'#54848a';tg.fillRect(0,0,720,520);
  tg.globalCompositeOperation='source-over';tile(g,texture,back-90,H-back+90,995);
  g.globalAlpha=.19;tile(g,art.floor[2],back-90,H-back+90,610);g.globalAlpha=1;
 }
 const shade=g.createLinearGradient(0,back-60,0,H);shade.addColorStop(0,zone?'#9bd0d85e':'#d2dc9b52');shade.addColorStop(.43,'#ffffff00');shade.addColorStop(1,zone?'#111c4251':'#17382065');g.fillStyle=shade;g.fillRect(0,back-80,L,H-back+80);
 // Light patches are anchored to the terrain and stretch along its perspective.
 for(let j=0;j<12;j++){const x=95+j*199+Math.sin(j*4.2)*46,y=back+85+(j%4)*79;g.save();g.translate(x,y);g.scale(1,.38);const light=g.createRadialGradient(0,0,8,0,0,165);light.addColorStop(0,zone?'#bcefff24':'#fff1ad38');light.addColorStop(1,'#ffffff00');g.fillStyle=light;g.fillRect(-165,-165,330,330);g.restore()}
 // Fade the uneven rear edge into the scenery, and extend flooring to the screen bottom.
 const mask=mk(L,H),mg=mask.getContext('2d');
 for(let x=0;x<L;x+=3){const edge=back-61+rough(x,variant+zone*2),m=mg.createLinearGradient(0,edge,0,edge+120);m.addColorStop(0,'#0000');m.addColorStop(.42,'#0005');m.addColorStop(1,'#000');mg.fillStyle=m;mg.fillRect(x,0,3,H)}
 g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over';return cv;
}
function eveningRoad(){
 const cv=mk(2560,720),g=cv.getContext('2d');
 for(let row=0,y=244;y<735;row++){
  const h=18+row*2.5,w=86+row*4.4;
  for(let i=-1;i*w<2600;i++){
   const x=i*w+(row%2)*w*.5, v=sceneryRand(row*127+i);
   g.fillStyle='#61383d';g.fillRect(x,y,w+1,h+1);
   g.fillStyle='hsl('+(11+v*7)+' 30% '+(48+v*8-row*.54)+'%)';
   g.beginPath();g.roundRect(x+1,y+1,w-2,h-2,3);g.fill();
   g.fillStyle='#ffdb9c44';g.fillRect(x+4,y+1,w-8,2);
   for(let j=0;j<30;j++){
    const seed=(row+1)*1417+i*30+j;
    g.fillStyle=j%2?'#34182515':'#ffdb9c26';
    g.fillRect(x+sceneryRand(seed)*w,y+sceneryRand(seed+29)*h,1+sceneryRand(seed+97)*6,1);
   }
  }
  y+=h;
 }
 for(let i=0;i<10;i++){
  const x=130+i*264;
  const v=g.createRadialGradient(x,265,0,x,265,187);
  v.addColorStop(0,'#ffb95588');v.addColorStop(1,'#ffab3900');
  g.fillStyle=v;g.fillRect(x-189,243,379,226);
 }
 return cv
}
function lanterns(){
 c.save();
 for(let j=-1;j<18;j++){
  const x=105*j-cam*.48, y=94+47*Math.sin(j*.72+mission);
  c.strokeStyle='#4b2631';c.lineWidth=3;c.beginPath();c.moveTo(x-105,94+47*Math.sin((j-1)*.72+mission));c.lineTo(x,y);c.stroke();
  c.save();c.translate(x,y);c.rotate(.065*Math.sin(t*2+j));
  c.fillStyle='#3d1d2a';c.fillRect(-10,-2,20,46);
  c.shadowBlur=24;c.shadowColor='#ff9f31';
  ellipse(c,0,21,16,19,j%3?'#ff5433':'#ffb344');c.shadowBlur=0;
  ellipse(c,0,21,11,17,'#ffdd77');
  for(let k=0;k<5;k++){c.fillStyle='#b7332844';c.fillRect(-14,9+k*6,28,1)}
  c.restore()
 }
 c.restore()
}

function drawGround(i){
 const img=i===3?(art.evening??=eveningRoad()):art.stageGround[(i-1)*2+mission];
 if(diorama?.floor?.(c,img,i-1,cam,fightClock,windField()))return;
 if(i===3){art.evening??=eveningRoad();c.drawImage(art.evening,180+cam,0,W,H,0,0,W,H);return}c.drawImage(art.stageGround[Math.min(i-1,1)*2+mission],180+cam,0,W,H,0,0,W,H)}
const sceneryRand=n=>{let a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
function drawLayerProp(frame,layer,x,foot,size,flip,alpha=1){
 if(x+size*.58<0||x-size*.58>W)return;
 const im=art.depthProps[frame][layer];
 c.save();c.globalAlpha=alpha;c.translate(x,foot);if(flip)c.scale(-1,1);
 c.drawImage(im,-size*.5,-size*466/512,size,size);c.restore()
}
// Distant illustration, intermediate silhouettes, near edge foliage and foreground
// each follow their own camera speed. All props are purely visual.
function drawDepthScenery(zone,variant,layer){if(zone===2){if(!layer)lanterns();return}
 const far=layer===0,rate=far?.36:.72,baseFoot=far?back-12:back+34,seed=zone*90+variant*40+layer*15;
 for(let j=-2;j<15;j++){
  const n=j+seed,wx=j*(far?275:208)+(sceneryRand(n)-.5)*155,x=wx-cam*rate;
  const frame=zone?(far?4:(j%4===0?5:4)):(far?(j%3===0?0:1):[1,3,5,2,1,0][((j+variant*2)%6+6)%6]);
  const size=(far?240:125)+sceneryRand(n+44)*(far?200:110),foot=baseFoot+(sceneryRand(n+12)-.5)*(far?65:54);
  if(!far&&x>-size&&x<W+size){c.save();c.globalAlpha=.52;ellipse(c,x,foot+size*.055,size*.25,size*.043,zone?'#22364e66':'#293f2566');c.restore()}
  drawLayerProp(frame,layer,x,foot,size,j%2!==0,far?(zone?.36:.49):.97)
 }
}
function drawForeground(zone,variant){if(zone===2)return;
 // Large cut-out props enter from the lens edges; avoid blocking the active player.
 const seed=zone*99+variant*21,subjects=[p,...monsters,...drops];
 function visibleAlpha(x,foot,size,base){
  let a=base;
  for(const e of subjects){
   const y=sy(e.z)-(e.h||0),dist=Math.abs(x-sx(e.x));
   const overlap=clamp((size*.58-dist)/(size*.36),0,1)*clamp((y-(foot-size*.94))/(size*.35),0,1);
   a=Math.min(a,base*(1-.82*overlap));
  }
  return a
 }
 for(let j=-2;j<14;j++){
  const n=j+seed,x=j*440+(sceneryRand(n)-.5)*180-cam*1.48;
  const size=245+sceneryRand(n+5)*165,foot=H+size*(.23+sceneryRand(n+33)*.13);
  const frame=zone?4:[1,5,0,2,1][((j+variant)%5+5)%5];
  const alpha=visibleAlpha(x,foot,size,.83);
  drawLayerProp(frame,2,x,foot,size,j%2!==0,alpha)
 }
 // Sparse near-lens trunks and rock shapes at a second, faster speed.
 for(let j=-1;j<8;j++){
  const n=j+seed+91,x=j*910+sceneryRand(n)*250-cam*1.72,size=zone?410:560,foot=H+size*.31;
  drawLayerProp(zone?4:0,2,x,foot,size,j%2!==0,visibleAlpha(x,foot,size,.69))
 }
}
function lightDust(){for(let i=0;i<35;i++){let x=(i*139+Math.sin(t*.6+i)*24)%W,y=120+(i*73)%540+Math.sin(t*.9+i)*15,a=.17+.18*(.5+.5*Math.sin(t*1.8+i));ellipse(c,x,y,i%3?1.5:2.6,i%3?1.5:2.6,mode==='battle'&&stage===1?'rgba(180,244,255,'+a+')':'rgba(255,240,179,'+a+')')}}
function paintGate(a){
 let x=sx(a.x),y=sy(a.z),sz=a.kind==='shop'?240:275;if(x<-200||x>W+200)return;
 ellipse(c,x,y+6,75,19,'#1b36284a');if(a.kind==='shop'){sz=300;sprite(c,art.shop,x,y,sz,sz*.95)}else prop(c,a.frame,x,y,sz,a.kind==='cave');
 // Illustrated props are the physical entrance; a small floating label is enough.
 let yy=y-sz*(a.kind==='shop'?1.00:.81)+Math.sin(t*2.6+a.x)*5;c.fillStyle='#263e32de';c.strokeStyle='#e2c98b';c.lineWidth=1.5;c.beginPath();c.roundRect(x-93,yy-22,186,35,12);c.fill();c.stroke();text(c,a.name,x,yy,18,'#fff3cd','#294133');
 if(a.kind!=='shop'){text(c,a.kind==='forest'?'初級・上級':'青晶のかけら',x,yy+28,13,'#fbe1a5','#243e34','sans-serif')}
 ellipse(c,x,y+2,32,7,'#fff0a655');c.strokeStyle='#e6d78a88';c.lineWidth=2;c.beginPath();c.ellipse(x,y+2,35+Math.sin(t*3)*3,10,0,0,TAU);c.stroke()
}
// New paper enemies are drawn as layered cut-paper shapes, so no image asset is needed.
function paperPoly(pts,fill,stroke='#5a4632'){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
function paperBlob(cx,cy,rx,ry,n=28){const pts=[];for(let i=0;i<n;i++){const a=i/n*TAU;pts.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return pts}
function drawPaperEnemy(e,u){
 c.scale(e.dir*u,u);c.lineJoin='round';c.lineCap='round';
 if(e.kind==='hedgehog'){
  const rolling=Math.hypot(e.vx||0,e.vz||0)>200;c.save();if(rolling){c.translate(0,-30);c.rotate(t*15);c.translate(0,30)}const spikes=[];for(let i=0;i<24;i++){let a=i*TAU/24,r=i%2?34:46;spikes.push([Math.cos(a)*r, -36+Math.sin(a)*r*.83])}paperPoly(spikes,'#a76b49');paperPoly(paperBlob(13,-28,27,23),'#f4d7aa');ellipse(c,25,-35,4,5,'#302b29');ellipse(c,39,-25,5,4,'#49332b');ellipse(c,23,-22,5,3,'#e9a1a0');c.restore();
 }else if(e.kind==='golem'){
  paperPoly([[-32,-4],[-40,-24],[-30,-43],[30,-43],[40,-24],[32,-4]],'#777e75');paperPoly([[-36,-36],[-45,-64],[-28,-88],[22,-88],[40,-64],[32,-35]],'#a2a99a');for(const d of [-1,1]){paperPoly([[d*30,-65],[d*53,-57],[d*56,-27],[d*36,-20]],'#858e7c');ellipse(c,d*12,-61,5,7,'#37463a')}paperPoly([[-35,-75],[-26,-92],[-10,-84],[5,-94],[23,-85],[34,-75],[12,-72],[-8,-77]],'#8db75f');ellipse(c,0,-46,7,3,'#53634c');
 }else if(e.kind==='wisp'){
  c.save();c.globalAlpha=.25;ellipse(c,0,-45,42,42,'#b7e8ef');c.restore();paperPoly([[0,-94],[18,-72],[31,-52],[26,-29],[10,-16],[0,-3],[-10,-16],[-26,-29],[-31,-52],[-18,-72]],'#b9e4ed');paperPoly(paperBlob(0,-47,21,25),'#f7f4df');for(const d of [-1,1]){ellipse(c,d*8,-49,3.5,5,'#57617e');ellipse(c,d*13,-39,4,3,'#e9b6dc')}ellipse(c,0,-36,4,3,'#57617e');
 }else if(e.kind==='frog'){
  const breathe=Math.sin(t*5+e.seed)*1.6;
  paperPoly([[-28,-8],[-54,-14],[-58,2],[-42,5],[-22,2]],'#4e9a4a');
  paperPoly([[28,-8],[54,-14],[58,2],[42,5],[22,2]],'#4e9a4a');
  paperPoly(paperBlob(0,-30,38,28+breathe),'#7fc95e');
  paperPoly(paperBlob(0,-20,23,14,22),'#eaf3c8');
  for(const sd of[-1,1]){
   c.beginPath();c.arc(sd*17,-58,13,0,TAU);c.fillStyle='#b7e39a';c.fill();c.strokeStyle='#5a4632';c.lineWidth=2;c.stroke();
   c.beginPath();c.arc(sd*17+2,-57,6,0,TAU);c.fillStyle='#26332a';c.fill();
   c.beginPath();c.arc(sd*17+4,-60,2,0,TAU);c.fillStyle='#ffffff';c.fill();
  }
  c.beginPath();c.arc(0,-38,11,.2*Math.PI,.8*Math.PI);c.strokeStyle='#3f6b3a';c.lineWidth=2.5;c.stroke();
  ellipse(c,-27,-31,6,3.5,'#f2a7b8');ellipse(c,27,-31,6,3.5,'#f2a7b8');
 }else if(e.kind==='crane'){
  const flap=Math.sin(t*9+e.seed)*9;
  paperPoly([[-30,-20],[-58,-16],[-50,-6],[-28,-8]],'#e8dcc3');
  paperPoly([[-16,-36],[2,-40],[-10,-70-flap],[-34,-84-flap],[-28,-60]],'#e8dcc3');
  paperPoly([[-36,-22],[-10,-8],[20,-18],[26,-36],[4,-46],[-24,-42]],'#f6f1e3');
  paperPoly([[8,-22],[20,-42],[30,-62],[40,-74],[52,-68],[44,-52],[38,-34],[30,-16]],'#f6f1e3');
  c.beginPath();c.moveTo(-6,-12);c.lineTo(16,-22);c.strokeStyle='#c9b98f';c.lineWidth=1.5;c.stroke();
  paperPoly(paperBlob(44,-70,11,9,20),'#f6f1e3');
  paperPoly([[52,-74],[70,-70],[53,-66]],'#e8a13c');
  paperPoly([[34,-76],[38,-88],[42,-78]],'#e86a6a');
  c.beginPath();c.arc(47,-72,2.8,0,TAU);c.fillStyle='#26332a';c.fill();
 }else if(e.kind==='lantern'){
  c.save();c.globalAlpha=.3+.12*Math.sin(t*7+e.seed);ellipse(c,0,-44,46,52,'#ffb35c');c.restore();
  c.beginPath();c.moveTo(-28,-48);c.bezierCurveTo(-32,-90,32,-90,28,-48);c.lineTo(28,-14);
  for(let i=0;i<4;i++){const x1=28-14*(i+1),xm=x1+7;c.quadraticCurveTo(xm,-2,x1,-14)}
  c.closePath();c.fillStyle='#ffcf7d';c.fill();c.strokeStyle='#8a4b2a';c.lineWidth=2.5;c.stroke();
  c.strokeStyle='#e88a4c';c.lineWidth=2;
  c.beginPath();c.moveTo(-14,-80);c.quadraticCurveTo(-18,-50,-14,-18);c.moveTo(14,-80);c.quadraticCurveTo(18,-50,14,-18);c.moveTo(0,-84);c.lineTo(0,-18);c.stroke();
  paperPoly([[-9,-88],[9,-88],[9,-81],[-9,-81]],'#5a4632');
  for(const sd of[-1,1]){c.beginPath();c.arc(sd*10,-52,3.8,0,TAU);c.fillStyle='#26332a';c.fill();c.beginPath();c.arc(sd*10+1.2,-53.5,1.2,0,TAU);c.fillStyle='#ffffff';c.fill();}
  ellipse(c,0,-36,5,6,'#8a4b2a');
  ellipse(c,-18,-40,5,3,'#f2a7b8');ellipse(c,18,-40,5,3,'#f2a7b8');
  paperPoly([[-26,-40],[-44,-30],[-40,-22],[-24,-26]],'#ffd98a');
  paperPoly([[26,-40],[44,-30],[40,-22],[24,-26]],'#ffd98a');
  paperPoly([[-3,-14],[3,-14],[4,2],[0,6],[-4,2]],'#e85d7c');
 }else if(e.kind==='snail'){
  paperPoly([[-48,-2],[-42,-14],[-12,-20],[26,-20],[46,-14],[54,-4],[46,0],[-34,0]],'#a8d8c8');
  c.strokeStyle='#5a8a7a';c.lineWidth=4;c.beginPath();c.moveTo(34,-18);c.quadraticCurveTo(38,-34,38,-46);c.moveTo(46,-16);c.quadraticCurveTo(50,-30,52,-42);c.stroke();
  for(const[x,y]of[[38,-48],[52,-44]]){c.beginPath();c.arc(x,y,6,0,TAU);c.fillStyle='#dff2e4';c.fill();c.strokeStyle='#5a4632';c.lineWidth=2;c.stroke();c.beginPath();c.arc(x+1.5,y+1,2.5,0,TAU);c.fillStyle='#26332a';c.fill()}
  c.beginPath();c.arc(-10,-40,30,0,TAU);c.fillStyle='#c9a2e0';c.fill();c.strokeStyle='#5a4632';c.lineWidth=2.5;c.stroke();
  c.strokeStyle='#7c5aa8';c.lineWidth=3.5;c.beginPath();for(let a=0;a<TAU*2.3;a+=.2){const r=2+a*1.6;a===0?c.moveTo(-10+Math.cos(a)*r,-40+Math.sin(a)*r):c.lineTo(-10+Math.cos(a)*r,-40+Math.sin(a)*r)}c.stroke();
  ellipse(c,28,-8,5,3,'#f2a7b8');
  c.beginPath();c.arc(42,-8,4,.1*Math.PI,.7*Math.PI);c.strokeStyle='#3f6b3a';c.lineWidth=2;c.stroke();
 }
}
const enemyNames={hedgehog:'コロリン',golem:'モスゴーレム',wisp:'ウィスプ',frog:'折り紙カエル',crane:'折り鶴',lantern:'提灯おばけ',snail:'紙かたつむり'};
function drawEnemy(e){
 let x=sx(e.x),y=sy(e.z),s=sc(e.z),h=e.boss?200:e.kind==='golem'?150:83+(e.kind==='bat'?8:0),w=h,bob=e.kind==='wisp'||e.kind==='bat'||e.kind==='crane'||e.kind==='lantern'?19+8*Math.sin(t*8+e.seed):e.kind==='frog'?Math.abs(Math.sin(t*6+e.seed))*14:Math.abs(Math.sin(t*7+e.seed))*8;
 if(x<-200||x>W+200)return;ellipse(c,x,y,e.boss?63:e.kind==='golem'?47:26,e.boss?17:e.kind==='golem'?13:7,'#152d2449');
 if(e.wind>0&&e.action==='beam'){drawBeam(e.x,e.z,e.tx,e.tz,36,'#ffb071',true)}if(e.wind>0){c.strokeStyle='#ffb18f';c.lineWidth=3;c.beginPath();c.ellipse(x,y,e.boss?105:48,e.boss?42:22,0,0,TAU);c.stroke();ellipse(c,x,y,e.boss?105:48,e.boss?42:22,'#d46d4b27')}
 c.save();c.globalAlpha=clamp(1-e.born/.3,0,1);c.translate(x,y-((e.kind==='frog'&&A.frogJump||e.kind==='golem')?0:bob));finishFX.enemy(e);
 let im=A[e.kind],zoom=s/.36;if(e.kind==='golem'&&A.golemWalk){const sheet=A.golemWalk,fw=sheet.width/6,fh=sheet.height,cycle=((t+e.seed)%1.45+1.45)%1.45,walking=!e.wind&&!e.stun&&Math.hypot(p.x-e.x,p.z-e.z)>115,frame=!walking?0:cycle<.20?0:cycle<.43?1:cycle<.70?2:cycle<.94?3:cycle<1.12?4:5,impact=walking&&cycle>=.94&&cycle<1.06?(cycle-.94):null,jitter=impact===null?0:Math.sin(impact*2*Math.PI*34)*8*(1-impact/.12)*zoom;let dw=h*zoom*.95,dh=dw*fh/fw;c.save();c.translate(jitter,0);c.scale(e.dir===-1?-1:1,1);c.drawImage(sheet,frame*fw,0,fw,fh,-dw/2,-dh+dh*12/fh,dw,dh);c.restore()}else if(e.kind==='frog'&&A.frogJump){const sheet=A.frogJump,fw=sheet.width/6,fh=sheet.height,cycle=((t*6+e.seed)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),frame=e.wind>0?1:[2,3,3,4,5,0,0,1][Math.min(7,Math.floor(cycle/(Math.PI*2)*8))];let dw=h*zoom*1.42,dh=dw*fh/fw;c.save();c.scale(e.dir===-1?-1:1,1);c.drawImage(sheet,frame*fw,0,fw,fh,-dw/2,-dh+6,dw,dh);c.restore()}else if(im){
 const phase=t*7+e.seed,wind=e.wind>0,move=Math.hypot(e.vx,e.vz),rolling=e.kind==='hedgehog'&&move>200;
 const flying=['bat','crane','wisp','lantern'].includes(e.kind),step=Math.sin(phase);
 let squash=wind?.86:1+step*(flying?.035:.065),stretch=wind?1.12:1/squash;
 if(e.kind==='frog') {squash=wind?.72:1+Math.sin(phase)*.12;stretch=1/squash}
 if(e.kind==='snail') {stretch=1+step*.08;squash=1/stretch}
 if(e.kind==='golem') {squash=wind?1.12:1+step*.025;stretch=1/squash}
 c.save();c.scale(stretch,squash);
 if(rolling){c.translate(0,-h*zoom*.48);c.rotate(t*16*(e.dir||1));c.translate(0,h*zoom*.48)}
 else c.rotate((wind?-(e.dir||1)*.12:step*(flying?.065:.035)));
 let aspect=im.width/im.height;w=h*aspect;c.drawImage(im,-w*zoom/2,-h*zoom,w*zoom,h*zoom);c.restore();
 }else drawPaperEnemy(e,zoom);c.restore();
 if(e.slow>0||e.burn>0){ellipse(c,x,y-6,26,5,e.slow>0?'#88e4ff88':'#ff933688')}let yy=y-h*s/.36-bob-9;if(enemyNames[e.kind])text(c,enemyNames[e.kind],x,yy-4,13);if(e.hp<e.max||e.boss){let ww=e.boss?132:44;c.fillStyle='#162b25dc';c.fillRect(x-ww/2,yy,ww,6);c.fillStyle=e.boss?'#f4ae7f':'#ead99b';c.fillRect(x-ww/2+1,yy+1,(ww-2)*e.hp/e.max,4);if(e.boss)text(c,'デカスライム',x,yy-6,15)}
}
function drawCharge(x,y){
 const q=p.charge;if(!q)return;const k=clamp(1-q.time/q.max,0,1),blue=q.kind==='slash';
 c.save();const g=c.createRadialGradient(x,y-52,8,x,y-52,96);
 g.addColorStop(0,blue?'#e0f9ff88':'#fff8db88');g.addColorStop(.42,blue?'#74d9ff70':'#ffe29865');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-100,y-152,200,200);
 c.lineWidth=2+k*3;c.strokeStyle=blue?'#b1f1ff':'#ffeda7';c.shadowColor=blue?'#37baff':'#fff095';c.shadowBlur=13;c.beginPath();c.ellipse(x,y-5,35+k*19,12+k*6,0,0,TAU);c.stroke();
 for(let i=0;i<9;i++){let a=i*TAU/9+t*12,r=44+(1-k)*15;ellipse(c,x+Math.cos(a)*r,y-48+Math.sin(a)*r,2.5,2.5,blue?'#d5faff':'#fff8c7')}
 c.restore()
}
// Calibrated to the standing character's head size, not the lunging pose's total height.
function drawIssenPose(g,x,y,rigScale,dir){
 const im=A.issen,cal=ISSEN_SPRITE,s=rigScale*cal.scale;
 g.save();g.translate(x,y);g.scale(dir,1);g.scale(s,s);g.translate(-cal.anchorX,-cal.soleY);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const weapon=heldWeapon();
 if(weapon){const h=210*rigScale/s,w=h*(weapon.naturalWidth||weapon.width)/(weapon.naturalHeight||weapon.height);g.save();g.translate(cal.gripX,cal.gripY);g.rotate(cal.weaponAngle);g.drawImage(weapon,-w*.235,-h*.79,w,h);g.restore()}
 g.drawImage(im,0,0);
 g.restore()
}
function drawSlashEffect(e){
 const k=clamp(e.life/e.max,0,1);c.save();
 if(e.type==='slashGhost'){let zoom=sc(e.z)/.36;c.globalAlpha=k*.69;c.shadowColor='#39afff';c.shadowBlur=13;c.drawImage(e.im,sx(e.x)-125*zoom,sy(e.z)-e.h-205*zoom,250*zoom,250*zoom)}
 else if(e.type==='slashTrail'){
  const ax=sx(e.x),ay=sy(e.z)-e.h-50,bx=sx(e.tx),by=sy(e.tz)-e.h-50,dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy);
  if(l>8){const nx=-dy/l,ny=dx/l,g=c.createLinearGradient(ax,ay,bx,by);g.addColorStop(0,'#2a8bff00');g.addColorStop(.45,'#3fa5ff82');g.addColorStop(1,'#bcf8ffbd');c.globalAlpha=k;c.fillStyle=g;c.shadowColor='#2aaeff';c.shadowBlur=13;
   for(let j=0;j<3;j++){const w=(9+j*6)*k;c.beginPath();c.moveTo(ax,ay);c.bezierCurveTo(ax+dx*.5+nx*w,ay+dy*.5+ny*w,bx-dx*.18+nx*w,by-dy*.18+ny*w,bx,by);c.bezierCurveTo(bx-dx*.3-nx*w*.4,by-dy*.3-ny*w*.4,ax+dx*.2-nx*w,ay+dy*.2-ny*w,ax,ay);c.fill()}
  }
 }else if(e.type==='slashArc'){
  const age=1-k,rx=190+age*35,ry=154+age*24,from=1.77,to=5.83,span=to-from,steps=42;
  c.translate(sx(e.x)-e.dir*22,sy(e.z)-e.h-61);c.scale(e.dir,1);c.rotate(e.tilt);
  const point=(i,r,shift=0)=>{let u=i/steps,a=from+span*u+shift;return [Math.cos(a)*rx*r,Math.sin(a)*ry*r]};
  const band=(outer,inner,color,opacity,shift=0)=>{
   c.globalAlpha=opacity*k;c.fillStyle=color;c.beginPath();for(let i=0;i<=steps;i++){let q=point(i,outer,shift);i?c.lineTo(...q):c.moveTo(...q)}
   for(let i=steps;i>=0;i--){let taper=Math.pow(Math.sin(Math.PI*i/steps),.78),q=point(i,outer-(outer-inner)*taper,shift);c.lineTo(...q)}c.closePath();c.fill()
  };
  c.shadowColor='#268cff';c.shadowBlur=22;band(1.17,.66,'#218fff',.76);c.shadowBlur=10;
  const g=c.createLinearGradient(-rx,-ry,rx,ry);g.addColorStop(0,'#4acbff');g.addColorStop(.43,'#e8ffff');g.addColorStop(.73,'#85e8ff');g.addColorStop(1,'#217aff');band(1.06,.73,g,1);band(1.035,.94,'#efffff',.95);
  c.shadowBlur=0;band(1.22,1.16,'#96efff',.64,.085);band(.72,.67,'#76ccff',.75,-.065);
  for(let i=0;i<11;i++){let u=(i+.3)/11,a=from+span*u,r=1.23+(i%3)*.085;c.globalAlpha=k*(.5+i%3*.14);c.strokeStyle=i%2?'#c7faff':'#51bcff';c.lineWidth=2+(i%3);c.lineCap='round';c.beginPath();c.moveTo(Math.cos(a)*rx*r,Math.sin(a)*ry*r);c.lineTo(Math.cos(a+.15)*rx*(r+.035),Math.sin(a+.15)*ry*(r+.035));c.stroke()}
 }
 c.restore()
}
function drawPlayer(){
 const x=sx(p.x),ground=sy(p.z),y=ground-p.h,s=sc(p.z),lift=clamp(p.h/180,0,1);c.save();c.globalAlpha=1-.6*lift;ellipse(c,x+4,ground,36-10*lift,10,'#172d2650');ellipse(c,x,ground,20-6*lift,6,'#182b2577');c.restore();
 drawCharge(x,y);c.save();finishFX.player(x,y);if(p.inv>0&&!p.dash&&!p.slashPose&&p.charge?.kind!=='slash'&&Math.floor(p.inv*17)%2)c.globalAlpha=.60;
 if(p.dodge>0){c.globalAlpha*=.6;for(let i=2;i>0;i--){c.save();c.globalAlpha*=.22;R.draw(c,rig,{x:x-p.dx*i*20,y:y-p.dz*i*10,scale:s,dir:p.dir,phase:p.phase,mode:'run',speed:310,weapon:heldWeapon()});c.restore()}}
 if(p.dash||p.slashPose>0)drawIssenPose(c,x,y,s,p.slashFacing);else if(p.melee>0)drawAshSlash(c,A.slash,heldWeapon(),p,x,y,s);else R.draw(c,rig,{x,y,scale:s,dir:p.dir,phase:p.phase,mode:p.speed>220?'run':p.speed>16?'walk':'idle',speed:mode==='map'?p.speed*.5:p.speed,idleTime:t,weapon:heldWeapon(),jump:{airborne:p.h>0,vy:-p.vy,land:p.land,landSpeed:p.landSpeed}});
 c.restore()
}
function drawPartyTag(x,y,label){
 c.save();c.font='bold 15px sans-serif';c.textAlign='center';c.fillStyle='#22495ce8';c.beginPath();c.roundRect(x-20,y-19,40,23,8);c.fill();c.fillStyle='#effcff';c.fillText(label,x,y-3);c.restore()
}
function drawPartyRemote(){
 if(!mpSame())return;const a=mp.remote,place=mode==='village',map=mode==='map',x=map?a.x:sx(a.x),y=map?a.z:place?TOWN_FOOT:sy(a.z)-(a.h||0),sz=map?.15:place?.41:sc(a.z),weapon=place?null:A['weapon'+a.rank]||A.sword;
 if(x<-160||x>W+160)return;ellipse(c,x,y+4,map?12:28,map?4:8,'#26372b63');c.save();if(a.hp<=0&&mode==='battle')c.globalAlpha=.48;
 if(!map&&!place&&a.slashPose>0)drawIssenPose(c,x,y,sz,a.slashFacing||a.dir);
 else if(!place&&!map&&a.melee>0&&ashCombos[a.combo])drawAshSlash(c,A.slash,weapon,a,x,y,sz);
 else R.draw(c,rig,{x,y,scale:sz,dir:a.dir,phase:a.phase,mode:a.speed>220?'run':a.speed>16?'walk':'idle',speed:a.speed,idleTime:t,weapon});
 c.restore();drawPartyTag(x,y-(map?76:sz*410),mp.role==='host'?'2P':'1P');
}
function paperAir(zone){
 c.save();
 const gold=zone===0?'255,240,160':zone===1?'158,224,255':'255,148,94';
 c.globalCompositeOperation='screen';
 for(let j=0;j<6;j++){
  const x=j*270+85*Math.sin(17*j+t*.15)-cam*.19;
  let grad=c.createLinearGradient(x,0,x+125,65);
  [0,.35,.65,1].forEach((u,i)=>grad.addColorStop(u,'rgba('+gold+','+[0,.045,.095,0][i]+')'));
  c.fillStyle=grad;c.fillRect(0,0,W,H);
 }
 for(let j=0;j<56;j++){
  const x=((j*127.45+Math.sin(j+t*.5)*33+t*6-cam*.35)%W+W)%W,y=((j*81.39-t*(5+j%9))%H+H)%H;
  c.fillStyle='rgba('+gold+','+(.42+.33*Math.sin(t*1.5+j))+')';
  c.beginPath();c.arc(x,y,1+j%3*.51,0,TAU);c.fill();
 }
 c.restore()
}
// Painted elevation and suspended folded-paper ornaments share the village coordinates.
const leafTown=(()=>{
 let model=new URLSearchParams(location.search).get('village')==='3d';
 const px=x=>x*TOWN_W/2172;
 const lamps=[[62,377],[302,377],[474,377],[796,369],[1029,393],[1252,393],[1884,367],[1953,405],[2141,402]];
 const cords=[[43,80,504,134,53,10],[708,80,993,54,53,7],[1270,55,1675,86,60,10],[1728,84,2146,64,86,10]];
 const shades=[['#b84424','#ee7240'],['#21635b','#419686'],['#eba743','#ffdd88'],['#e9c07d','#fff1bf']];
 function glow(x,y,r,light){
  if(x<-r||x>W+r)return;
  const g=c.createRadialGradient(x,y,1,x,y,r);
  g.addColorStop(0,light);g.addColorStop(1,'#ff9d2b00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function face(a,b,d,color){
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath();c.fillStyle=color;c.fill()
 }
 // Project each fold separately. The top seam stays fixed to a sagging cord.
 function garland([x0,y0,x1,y1,sag,n]){
  if(px(x1)<cam-40||px(x0)>cam+W+40)return;
  const proj=(x,y,z)=>{
   const k=1600/(1600-z);
   return [640+(px(x)-cam-640)*k,360+(y-360)*k]
  };
  const at=(a)=>[x0+(x1-x0)*a,y0+(y1-y0)*a+4*sag*a*(1-a),Math.sin(Math.PI*a)*18];
  c.lineWidth=2.7;c.strokeStyle='#583724';c.beginPath();
  for(let i=0;i<=n*4;i++)c.lineTo(...proj(...at(i/(n*4))));
  c.stroke();
  for(let i=0;i<n;i++){
   const a=(i+.5)/n,[x,y,z]=at(a),phase=t*3.4-x*.025;
   const wind=.35+.4*Math.sin(phase)+.17*Math.sin(t*5.13+x*.047);
   const depth=14*Math.cos(phase)+7*Math.sin(t*2.1);
   const tip=proj(x+wind*22,y+Math.sqrt(Math.max(140,1390-depth*depth-wind*wind*390)),z+depth);
   const l=proj(...at(a-.39/n)),r=proj(...at(a+.39/n)),m=proj(x,y,z);
   const colors=shades[(i+Math.floor(x0/8))%4];
   face(l,m,tip,colors[0]);face(m,r,tip,colors[1]);
   c.strokeStyle='#70391665';c.lineWidth=1;c.beginPath();c.moveTo(...l);c.lineTo(...tip);c.lineTo(...r);c.stroke()
  }
 }
 function backdrop(){
  if(model&&diorama?.draw(c,'town',cam,t))return false;
  const img=A.leaf;
  // Match the unscaled foot line for every doorway, with integer pixel sampling.
  const left=Math.round(cam);
  c.drawImage(img,-left,0,TOWN_W,H);
  c.save();
  for(const cord of cords)garland(cord);
  c.globalCompositeOperation='screen';
  for(const [x,y] of lamps)glow(px(x)-left,y,44+4*Math.sin(t*4.3+x),'#ffae4188');
  const x=px(2048)-left,y=405;
  glow(x,y,86+15*Math.sin(t*2.6),'#ffe272cc');
  for(let j=0;j<10;j++){
   const v=(t*.33+j*.31)%1,k=3*Math.sin(v*Math.PI);
   const xx=x+Math.sin(j*20+v*3)*44,yy=y+46-v*139;
   c.fillStyle='#fffbcf';c.fillRect(xx-k,yy-.7,2*k,1.4);c.fillRect(xx-.7,yy-2*k,1.4,4*k)
  }
  c.restore();
  return true
 }
 function foreground(){
  diorama?.draw(c,"stall",cam,t);
  // Keep all roof ridges below the deepest pedestrian's feet (650).
  const props=[[0,15,340,653,1.34],[3,560,199,655,1.29],[5,840,243,655,1.32],[1,1304,395,654,1.44],[0,1840,342,657,1.36],[4,2120,215,655,1.32],[2,2650,376,655,1.49]];
  for(const [f,base,size,y,rate] of props){
   const x=base-cam*rate;
   if(x+size/2<0||x-size/2>W)continue;
   c.save();c.globalAlpha=.93;c.drawImage(art.villageNear[f],x-size/2,y,size,size);c.restore()
  }
 }
 addEventListener('keydown',e=>{if(mode==='village'&&!paused&&!e.repeat&&e.code==='KeyV')model=!model});
 return {backdrop,foreground}
})();

function townBreeze(painted){
 const breeze=Math.sin(t*1.64)+.44*Math.sin(3.44*t);
 c.save();
 // Airborne leaves on staggered arcs.
 for(let i=0;i<15;i++){
  const age=(t*(.086+.003*(i%4))+i*.382)%1;
  const wx=(i*479+90+age*370+31*Math.sin(11*age+i))%2380-60;
  const x=wx-cam,y=32+age*588+18*Math.sin(i+t*2.2);
  if(x<-14||x>W+14)continue;
  c.save();c.translate(x,y);c.rotate(t*1.9+i+age*6.2);c.scale(1,.33+.8*Math.abs(Math.sin(t*3+i)));
  c.globalAlpha=.86*Math.sin(age*Math.PI);
  c.fillStyle=['#98af39','#efad3c','#749844'][i%3];
  c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(0,-8,9,0);c.quadraticCurveTo(0,8,-9,0);c.fill();
  c.fillStyle='#ffdf85';c.fillRect(-6,-.45,11,.9);c.restore()
 }
 const project=(x,y,z)=>{
  const a=y-2.66,b=z-.55,w=1-(a*.217+b*.976)*.041;
  return [640+((x-6.4)*100-cam)/w,360-(a*.976-b*.217)*100/w]
 };
 const [sx,sy]=painted?[724-cam,111]:project(4.82,5.02,-2.24);
 for(let i=0;i<8;i++){
  const a=(t*.31+i/8)%1;
  ellipse(c,sx+54*a+13*a*Math.sin(5*a+t),sy-142*a,9+a*25,8+a*17,'rgba(255,245,212,'+(.27*Math.sin(Math.PI*a))+')')
 }
 const [x,y]=painted?[573-cam,458]:project(6.09,.61,-1.02);
 c.globalCompositeOperation='screen';
 const fire=c.createRadialGradient(x,y,1,x,y,82+4*breeze);
 fire.addColorStop(0,'#ff9626a0');fire.addColorStop(1,'#ff682100');c.fillStyle=fire;c.fillRect(x-94,y-94,188,188);
 for(let i=0;i<15;i++){
  let a=(t*(.61+(i%4)*.09)+i*.384)%1;
  ellipse(c,x+17*Math.sin(18*i+5*a)+16*a,y+28-92*a,1.6,2.8,'rgba(255,193,60,'+(1-a)+')')
 }
 c.restore()
}

function renderVillage(){
 c.clearRect(0,0,W,H);
 const painted=leafTown.backdrop();paperAir(0);townBreeze(painted);
 // Local NPCs follow short routes. They are not online players.
 const walkers=villageNPCs.filter(n=>villageRigs[n.id%villageRigs.length]).map(n=>({...n,costume:villageRigs[n.id%villageRigs.length]}));
 const actors=[...walkers,{x:p.x,y:TOWN_FOOT,dir:p.dir,phase:p.phase,speed:p.speed,player:true,costume:rig}].sort((a,b)=>a.y-b.y);
 for(const a of actors){
  const x=a.x-cam;if(x<-100||x>W+100)continue;
  const sz=a.player?.41:.35+(a.id%3)*.018;
  ellipse(c,x+6,a.y+3,a.player?42:30,10,'#4a29171f');
  ellipse(c,x,a.y+3,a.player?31:23,a.player?8:6,'#5b432d54');
  c.save();if(!a.player&&a.y>=TOWN_FOOT)c.globalAlpha=1-.38*clamp((65-Math.abs(a.x-p.x))/45,0,1);R.draw(c,a.costume,{x,y:a.y,scale:sz,dir:a.dir,phase:a.phase,mode:a.player?(a.speed>18?'walk':'idle'):(a.wait>0?'idle':'walk'),speed:a.player?a.speed*.65:(a.wait>0?0:a.speed),idleTime:t,weapon:a.player?null:undefined});c.restore();
 }
 if(mpSame()){drawPartyRemote();drawPartyTag(p.x-cam,TOWN_FOOT-170,mp.role==='host'?'1P':'2P')}
 leafTown.foreground();
 // Store labels only appear close to their entrances, not as permanent map nodes.
 const nearby=nearestVillageGate();
 if(nearby){const x=clamp(nearby.x-cam,114,W-114),y=435;c.save();c.shadowColor='#51372388';c.shadowBlur=7;c.fillStyle='#3b392be8';c.strokeStyle='#f4d8a4';c.lineWidth=1.5;c.beginPath();c.roundRect(x-110,y-29,220,34,11);c.fill();c.stroke();c.shadowBlur=0;c.fillStyle='#fff4d9';c.textAlign='center';c.font='bold 17px sans-serif';c.fillText(nearby.name,x,y-6);c.restore()}
 // Soft dust in warm light, detached from the walking lane.
 for(let j=0;j<13;j++){let x=((j*141-cam*.28+Math.sin(t*.5+j)*12)%W+W)%W,y=95+(j*83)%450;ellipse(c,x,y,1.5,1.5,'rgba(255,245,198,'+(.22+.11*Math.sin(t+j))+')')}
}
// Landmark art follows gate identity. Movement paths and interaction radii are unchanged.
const landmarkSheet=new Image();
landmarkSheet.src='../origami-hime/paper-girls-remake/art/landmarks.png';
const destinations=[
 {village:0,mission0:1,mission1:2,nextField:3},
 {prevField:1,mission0:4,mission1:5,nextField:6},
 {prevField:3,mission0:6,mission1:7,endField:8}
];
function drawDestination(a){
 const locked=gateLocked(a),done=gateDone(a),near=Math.hypot(a.x-p.x,a.z-p.z)<85;
 const index=destinations[field][a.kind],size=near?94:81;
 const low=a.z<150;
 const u=a.x,v=low?a.z+size+32:a.z-10,side=landmarkSheet.naturalWidth/3;
 c.save();
 c.textAlign='center';c.textBaseline='middle';
 if(low){
  c.fillStyle='#fff1b8';c.strokeStyle='#75532a';c.lineWidth=2;
  c.beginPath();c.moveTo(u-10,a.z+26);c.lineTo(u,a.z+13);c.lineTo(u+10,a.z+26);c.closePath();c.fill();c.stroke()
 }
 if(side&&index!=null){
  c.save();c.shadowColor=near?'#ffea93':'#21172799';c.shadowBlur=near?14:5;c.shadowOffsetY=4;
  if(locked)c.globalAlpha=.76;
  const col=index%3,row=Math.floor(index/3);
  c.drawImage(landmarkSheet,col*side,row*side,side,side,u-size/2,v-size+Math.sin(t*2+index)*2,size,size);
  c.restore()
 }
 const label=(done?'✓  ':'')+a.name;
 c.font='bold 17px "Yu Gothic",sans-serif';
 const w=Math.ceil(c.measureText(label).width)+24;
 const x=clamp(u,w/2+5,W-w/2-5),y=v+14+(Math.abs(p.x-u)<w/2+28&&p.z>v-3&&p.z<v+97?Math.min(64,p.z-v+10):0);
 c.fillStyle=near?'#fff0c7':locked?'#383043eb':done?'#245237f5':'#21382ef0';
 c.strokeStyle=near?'#af7036':'#ffdf97';c.lineWidth=1.7;
 c.beginPath();c.roundRect(x-w/2,y-15,w,30,6);c.fill();c.stroke();
 c.fillStyle=near?'#573221':'#fff6dc';c.fillText(label,x,y+1);
 if(locked){
  c.translate(u+25,v-24);c.lineWidth=5;c.strokeStyle='#452836';c.beginPath();c.arc(0,-7,7,Math.PI,2*Math.PI);c.stroke();
  c.strokeStyle='#ffe5a2';c.lineWidth=2;c.stroke();
  c.fillStyle='#ffd074';c.strokeStyle='#4a2930';c.beginPath();c.roundRect(-11,-7,22,17,4);c.fill();c.stroke();
  c.fillStyle='#4a2930';c.fillRect(-2,-2,4,7);c.translate(-u-25,24-v)
 }
 if(near){
  c.font='bold 16px sans-serif';c.strokeStyle='#241c19';c.lineWidth=4;c.lineJoin='round';c.fillStyle='#fff9da';
  const line=locked?'未解放':done?'クリア済み ・ 再挑戦可能':a.sub,tx=clamp(u,110,W-110);
  c.strokeText(line,tx,y+32);c.fillText(line,tx,y+32)
 }
 c.restore()
}
function renderMap(){
 c.clearRect(0,0,W,H);c.drawImage([A.fieldForest,A.fieldCrystal,A.festival][field],0,0,W,H);diorama?.draw(c,'map'+field,0,t);paperAir(field);
 for(const a of activeGates())drawDestination(a);
 const scale=mode==='village'?.128:.15;ellipse(c,p.x,p.z,12,4,'#443a245a');
 R.draw(c,rig,{x:p.x,y:p.z,scale,dir:p.dir,phase:p.phase,mode:p.speed>35?'run':'idle',speed:p.speed,idleTime:t,weapon:heldWeapon()});
 diorama?.foreground(c,p);if(mpSame()){drawPartyRemote();drawPartyTag(p.x,p.z-76,mp.role==='host'?'1P':'2P')}
 // Fine airborne motes, kept out of the way of the beautifully painted map.
 for(let j=0;j<18;j++){let x=(j*139+Math.sin(t*.55+j)*13)%W,y=(j*73+Math.sin(t*.8+j)*8+H)%H;ellipse(c,x,y,1.2,1.2,'rgba(255,244,183,'+(.2+.18*Math.sin(t+j))+')')}
}
function touchCooldown(){
 const el=$('dodge'),left=Math.max(0,p.dodgeCd||0),fraction=left/Math.max(.32,.7-profile.stats.agility*.008);
 const progress=left?Math.max(0,Math.floor(100*(1-fraction))):100;
 if(el.dataset.progress===String(progress))return;
 el.dataset.progress=String(progress);
 el.classList.toggle('recovering',left>0);
 el.style.setProperty('--ready',progress+'%')
}
for(const id of ['attack','jump','dodge','skill','slash','heal']){
 const button=$(id);
 button.addEventListener('pointerdown',ev=>{
  if(button.disabled||ev.pointerType==='mouse')return;
  button.classList.add('finger');
  button.setPointerCapture(ev.pointerId)
 });
 for(const ev of ['pointercancel','lostpointercapture','pointerup'])button.addEventListener(ev,()=>button.classList.remove('finger'))
}

function render(){
 if(mode==='village'){renderVillage();return}
 if(mode!=='battle'){renderMap();return}
 touchCooldown();let i=stage+1,sh=shake?rand(-shake,shake):0;
 c.fillStyle=stage?'#415d71':'#66834b';c.fillRect(0,0,W,H);c.save();c.translate(sh,sh*.3);if(!diorama?.draw(c,'fight'+(stage*2+mission),cam,t))c.drawImage(A['fight'+(stage*2+mission)],-clamp(cam*.12,0,205)-13,-10,W+256,H+20);
 paperAir(stage);drawDepthScenery(stage,mission,0);
 drawGround(i);finishFX.ground();
 drawDepthScenery(stage,mission,1);
 if(mission===1){c.fillStyle=stage?'#536eba22':'#496b3124';c.fillRect(0,0,W,H)}
 if(run?.intermission){const ex=sx(width()-100),ey=sy(220);if(ex<W+70){ellipse(c,ex,ey,48,16,'rgba(255,225,125,.32)');text(c,run.wave===3?'帰還 →':'次のWAVE →',ex,ey-36,24,'#fff2b0','#4b5335')}else{text(c,'次へ →',W-130,H*.53,26,'#fff2b0','#4b5335')}}

 // Midplane entities are sorted by their feet, including props and gates.
 let list=monsters.map(e=>({z:e.z,fn:()=>drawEnemy(e)}));
 if(mode==='map')for(let gate of gateDefs)list.push({z:gate.z,fn:()=>paintGate(gate)});
 for(let e of effects)if(e.type==='slashGhost')list.push({z:e.z,fn:()=>drawSlashEffect(e)});
 list.push({z:p.z,fn:()=>{drawPlayer();if(mp.paired)drawPartyTag(sx(p.x),sy(p.z)-p.h-sc(p.z)*410,mp.role==='host'?'1P':'2P')}});if(mpSame())list.push({z:mp.remote.z,fn:drawPartyRemote});
 for(let d of drops)list.push({z:d.z,fn:()=>drawLoot(d)});
 for(let b of shots)list.push({z:b.z,fn:()=>drawShot(b)});for(let b of (mpGuest()?mp.worldShots:mpHost()&&mpSame()?mp.remote.shots||[]:[]))list.push({z:b.z,fn:()=>drawShot(b)});
 for(let f of particles)list.push({z:f.z,fn:()=>drawParticle(f)});
 for(let e of effects)if(e.type==='slashTrail'||e.type==='slashArc')drawSlashEffect(e);
 list.sort((a,b)=>a.z-b.z);for(let o of list)o.fn();for(let e of effects)if(e.type==='beam'){c.save();c.globalAlpha=Math.min(1,e.life*8);drawBeam(e.x,e.z,e.tx,e.tz,e.h,e.color,false);c.restore()}else if(e.type==='beadPop')drawBeadPop(e);
 if(mpGuest())for(const e of mp.worldEffects)drawBeam(e.x,e.z,e.tx,e.tz,e.h,e.color,false);
 if(art.ring?.life>0){let a=art.ring,k=1-a.life/.4,r=35+245*k;c.save();c.globalAlpha=a.life/.4;c.strokeStyle='#ffe5a3';c.lineWidth=12*(1-k)+2;c.beginPath();c.ellipse(sx(a.x),sy(a.z),r,r*.58,0,0,TAU);c.stroke();c.strokeStyle=a.color||'#ee8a42';c.lineWidth=4;c.stroke();c.restore()}
 motifs();finishFX.strike();drawBeads();for(let f of floaters){c.save();c.globalAlpha=Math.min(1,f.life*4);text(c,f.s,sx(f.x),sy(f.z)-f.h,f.heavy?29:21,f.color||(f.heavy?'#ffdf75':'#fff9da'),'#9d5639','sans-serif');c.restore()}
 lightDust();c.restore();
 // Near-lens objects are actual illustrated leaves and mushrooms, softly defocused.
 drawForeground(stage,mission);c.drawImage(art.vignette,0,0);
 if(flash>0){c.fillStyle='rgba(255,238,191,'+Math.min(.16,flash*.7)+')';c.fillRect(0,0,W,H)}
}
async function phaser(){let r=await fetch('vendor/phaser.min.js.gz');if(!r.ok)throw Error('Phaser');let bytes=await r.arrayBuffer(),blob=new Blob([bytes]);if(new Uint8Array(bytes)[0]===31)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();let url=URL.createObjectURL(new Blob([blob],{type:'text/javascript'}));await new Promise((ok,no)=>{let s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=no;document.head.append(s)});URL.revokeObjectURL(url)}
function setupGame(){game=new Phaser.Game({type:Phaser.CANVAS,width:W,height:H,parent:'game',backgroundColor:'#20382e',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},fps:{target:60},scene:{create(){scene=this;canvasTex=this.textures.createCanvas('diorama',W,H);c=canvasTex.getContext();this.add.image(0,0,'diorama').setOrigin(0);openMap();paused=true;modal('<p class="eyebrow">紙の少女たち</p><h1>こもれびの冒険</h1><p>森の奥には、まだ見ぬ宝物。<br>アッシュと小さな世界へ旅立とう。</p><button id="begin">冒険へ</button><a href="index.html?v=woodland01">以前の冒険版</a><a href="../">ゲーム工房</a>','art/field-forest.webp');button('begin',async()=>{try{if(!document.fullscreenElement&&innerWidth>innerHeight)await document.documentElement.requestFullscreen()}catch(_){}openMap()})},update(time,delta){update(Math.min(delta/1000,.055));render();canvasTex.refresh();if(time-hudClock>130){hudClock=time;hud()}}}})}
const assets={leaf:'../paper-3d/leaf-art.webp',...Object.fromEntries(Array.from({length:6},(_,i)=>['fight'+i,i===0?'../paper-3d/forest-glade.webp':'../paper-3d/paperFight'+i+'.webp'])),festival:'art/festival-field.svg',golemWalk:'art/enemy-golem-walk.png?v=34',frogJump:'art/enemy-frog-jump.svg',guildStreet:'../paper-3d/leaf-art.webp',villageForeground:'art/village-foreground.webp',bagTray:'art/bag-tray.webp',issen:'art/ash-issen.webp',beadAtlas:'art/beads09.webp',fieldForest:'art/field-forest.webp',fieldCrystal:'art/field-crystal.webp',forestAlt:'art/forest-deep.webp',crystalAlt:'art/crystal-deep.webp',overworld:'art/leaf-village-map.webp',village:'../paper-3d/leaf-art.webp',house:'../paper-depth/house-textures.webp',forest:zones[0].bg,cave:zones[1].bg,town:camp+'town.webp',ground:'art/ground-materials.webp',props:'art/forest-props.webp',slash:'art/ash-slash.webp',sword:camp+'sword.webp',hp:camp+'hp.webp',mp:camp+'mp.webp',...Object.fromEntries(weapons.slice(2).map((w,i)=>['weapon'+(i+2),weaponArt(i+2)])),...Object.fromEntries(['slime','mushroom','acorn','thorn','bat','boss'].map(k=>[k,camp+'enemy_'+k+'.webp'])),...Object.fromEntries(['hedgehog','bat','frog','crane','lantern','mushroom','golem','snail','wisp'].map(k=>[k,'art/enemy-'+k+'.svg?v=1']))};
Promise.all([phaser(),R.load([PAPER_GIRLS[0]],load,mk,base.slice(0,-1)),Promise.all(Object.entries(assets).filter(([k,v])=>!v.startsWith('art/enemy-')).map(async ([k,v])=>[k,await load(v).catch(e=>{throw Error('素材 '+v+': '+e.message)})]))]).then(([,r,a])=>{rig=r[0];A=Object.fromEntries(a);createArt();setupGame();(async()=>{for(const [k,v] of Object.entries(assets)){if(v.startsWith('art/enemy-')){try{A[k]=await load(v)}catch(e){console.warn('Enemy image',v,e)}}}})();Promise.all([PAPER_GIRLS[2],PAPER_GIRLS[4],PAPER_GIRLS[5],PAPER_GIRLS[1]].map(cfg=>R.load([cfg],load,mk,base.slice(0,-1)).then(x=>x[0]).catch(()=>null))).then(rs=>villageRigs=rs.filter(Boolean))}).catch(e=>{$('start').textContent='読み込み失敗・再読み込み';$('start').insertAdjacentElement('afterend',Object.assign(document.createElement('p'),{textContent:String(e?.message||e)}));$('start').disabled=false;$('start').onclick=()=>location.reload();console.error(e)});
$('pad').onpointerdown=e=>{if(paused||stick)return;e.preventDefault();unlock();stick={id:e.pointerId,x:e.clientX,y:e.clientY};let b=$('base'),r=$('pad').getBoundingClientRect();b.style.display='block';b.style.left=e.clientX-r.left+'px';b.style.top=e.clientY-r.top+'px';b.firstElementChild.style.transform='translate(-50%,-50%)';$('pad').setPointerCapture(e.pointerId)};
$('pad').onpointermove=e=>{if(stick?.id!==e.pointerId)return;const dx=e.clientX-stick.x,dz=e.clientY-stick.y,m=Math.max(42,Math.hypot(dx,dz));input.x=dx/m;input.z=dz/m;$('base').firstElementChild.style.transform='translate(calc(-50% + '+input.x*36+'px),calc(-50% + '+input.z*36+'px))'};
for(let n of ['pointerup','pointercancel','lostpointercapture'])$('pad').addEventListener(n,e=>{if(stick?.id===e.pointerId){stick=null;input.x=input.z=0;$('base').style.display='none'}});
$('attack').onpointerdown=e=>{e.preventDefault();unlock();input.attack=true;$('attack').setPointerCapture(e.pointerId);beginAttack()};for(let n of ['pointerup','pointercancel','lostpointercapture'])$('attack').addEventListener(n,()=>input.attack=false);$('attack').onclick=e=>{if(e.detail===0){unlock();beginAttack()}};
// Pointer-down fires immediately without releasing the other thumb's captured movement pointer.
function bindAction(id,fn){
 const el=$(id);el.addEventListener('pointerdown',e=>{if(el.disabled)return;e.preventDefault();e.stopPropagation();unlock();fn()});
 el.addEventListener('click',e=>{if(e.detail===0&&!el.disabled){unlock();fn()}});
}
for(const id of ['skill','dodge','jump','slash'])bindAction(id,()=>actionRequest(id));
bindAction('heal',heal);
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♪':'消音';if(sound)unlock();else silenceBgm()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();try{await screen.orientation?.lock?.('landscape')}catch(_){}}}catch(_){}};
function lootIcon(k){return art.loot?.[k]?'<img class="pixel-icon" src="'+art.loot[k].toDataURL()+'" alt="">':''}
// The case has a real rotor: every compartment carries individual material pieces.
const BAG_TRAY_ART={x:0,y:0,w:1024,h:1024,angle:0};
const bagKeys=Object.keys(mats), bagColors=['#9c754b','#67c6df','#adaba3','#e5d4b7','#b492cf','#ed9b58'];
function bagSound(k,force=1){
 const freqs={forest:330,crystal:2300,ore:640,fang:1020,core:1550,flame:1280},f=(freqs[k]||800)*rand(.84,1.16),v=clamp(force,.16,1)*.032;
 tone(f,f*.62,k==='crystal'||k==='core'?.105:.055,v,'triangle');if(k==='crystal'||k==='core')tone(f*1.64,f*1.25,.08,v*.36,'sine');
}
function bagLatch(){tone(740,320,.045,.062,'triangle');tone(230,140,.07,.042,'sine')}
function openBag(initial=0){
 const count=k=>carried(k);
 modal('<div class="bag-head"><div><h2>冒険者のバッグ</h2><small>素材ごとに99個まで</small></div><button id="bagClose">閉じる ×</button></div><div class="bag-body"><div class="bag-left"><div class="bag-list">'+bagKeys.map((k,i)=>'<button class="bag-row" data-bag="'+i+'">'+lootIcon(k)+'<span>'+mats[k]+'</span><small>'+count(k)+'</small></button>').join('')+'</div><div class="bag-detail" id="bagDetail" hidden><button id="bagReserve" hidden>預かり素材を取り出す</button></div><button id="bagBack">手帳へ戻る</button></div><div class="bag-right"><canvas id="bagCanvas" width="540" height="540" aria-label="回転式素材ケース。指で素材をかき混ぜる"></canvas><div class="bag-tools"><button id="bagShake" aria-label="バッグを振る">↔ 振る</button><span class="bagHint">なぞって、ころころ。</span></div></div></div>');
 $('panel').classList.add('bag-panel');bagLatch();
 const cv=$('bagCanvas'),g=cv.getContext('2d'),C=540,cx=536,R=438,sector=TAU/6,limit=Math.tan(sector/2),hub=57;let H=540,cy=270,scale=1;
 let selected=clamp(initial,0,5),angle=Math.PI-selected*sector,target=angle,angular=0,raf=0,last=0,stopped=false,pointer=null,lastSound=0,lastTurnSound=0,shakeAt=-10000,shakeSecond=false,shakeDir=1;const activeUntil=Array(6).fill(0),massByKind=[.85,1,1.25,.9,1.12,.96];
 const rows=[...document.querySelectorAll('[data-bag]')],worlds=bagKeys.map(k=>[]);
 function confine(p){
  // In the compartment's local coordinates x is outward, y across the wedge.
  let hit=false;const r=Math.hypot(p.x,p.y),max=R-54-p.r;
  if(r>max){const nx=p.x/r,ny=p.y/r;p.x=nx*max;p.y=ny*max;let n=p.vx*nx+p.vy*ny;if(n>0){p.vx-=1.38*n*nx;p.vy-=1.38*n*ny;hit=true}}
  if(p.x<hub+p.r){p.x=hub+p.r;if(p.vx<0){p.vx*=-.32;hit=true}}
  const yMax=Math.max(0,p.x*limit-p.r*1.18-5);
  if(Math.abs(p.y)>yMax){const side=Math.sign(p.y)||1;p.y=side*yMax;if(p.vy*side>0){p.vy*=-.36;hit=true}}
  return hit
 }
 function populate(i){let n=count(bagKeys[i]),arr=worlds[i];arr.length=0;const radius=n>90?10:n>70?11:n>60?12:n>50?13:n>30?14:n>20?17:21;
  // Scatter on shuffled non-overlapping seats. Nothing is moving when the case opens.
  const step=radius*2.3,sites=[];
  for(let x=hub+radius+12;x<R-54;x+=step)for(let y=-x*limit+radius*1.6+12;y<=x*limit-radius*1.6-12;y+=step){if(Math.hypot(x,y)<R-54-radius)sites.push({x,y})}
  for(let j=sites.length-1;j>0;j--){let k=Math.floor(rand(0,j+1));[sites[j],sites[k]]=[sites[k],sites[j]]}
  for(let j=0;j<n;j++){let q=sites[j]||{x:rand(hub+35,R-70),y:0},p={x:q.x+rand(-1.2,1.2),y:q.y+rand(-1.2,1.2),r:radius*rand(.87,1.03),vx:0,vy:0,a:rand(-Math.PI,Math.PI),w:0};confine(p);arr.push(p)}
  for(let j=0;j<10;j++)collide(arr,false);
 }
 function collide(arr,bounce){
  let energy=0;
  for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++){let a=arr[i],b=arr[j],dx=b.x-a.x,dy=b.y-a.y,min=a.r+b.r,dd=dx*dx+dy*dy;if(dd>=min*min)continue;let d=Math.sqrt(dd);
   let nx=d>.001?dx/d:1,ny=d>.001?dy/d:0,shift=(min-d)*.5;a.x-=nx*shift;a.y-=ny*shift;b.x+=nx*shift;b.y+=ny*shift;
   if(bounce){let q=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(q<0){let impulse=-q*.69;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;a.w-=impulse*.012;b.w+=impulse*.012;energy=Math.max(energy,-q)}}
  }
  for(const p of arr)confine(p);return energy
 }
 bagKeys.forEach((_,i)=>populate(i));
 function sync(){
  rows.forEach((r,i)=>{r.classList.toggle('active',i===selected);r.setAttribute('aria-pressed',String(i===selected))});
  let k=bagKeys[selected];
  const reserve=profile.reserve[k]||0;$('bagReserve').hidden=!reserve||mode==='battle';$('bagDetail').hidden=$('bagReserve').hidden;$('bagReserve').textContent='預かり '+reserve+'個を取り出す';$('bagReserve').disabled=count(k)>=MAT_CAP;
 }
 function select(i){if(i===selected)return;selected=i;let next=Math.PI-i*sector;while(next-target>Math.PI)next-=TAU;while(next-target<-Math.PI)next+=TAU;target=next;for(const arr of worlds)for(const p of arr){p.vx=p.vy=p.w=0}activeUntil.fill(0);shakeAt=-10000;shakeSecond=false;sync();bagLatch()}
 rows.forEach((r,i)=>r.onclick=()=>{unlock();select(i)});
 $('bagReserve').onclick=()=>{let k=bagKeys[selected],n=grantMaterial(k,profile.reserve[k]||0);profile.reserve[k]-=n;save();populate(selected);rows[selected].querySelector('small').textContent=count(k);sync();bagLatch()};
 button('bagClose',()=>{bagLatch();close()});button('bagBack',()=>{bagLatch();stopBag();menu(true)});
 function shakeImpulse(dir,power,now){
  for(let i=0;i<6;i++){
   const a=angle+i*sector,ux=dir*Math.cos(a),uy=-dir*Math.sin(a),mass=massByKind[i];
   for(const p of worlds[i]){
    const force=power*rand(.65,1.25)/mass;
    p.vx=clamp(p.vx*.42+ux*force+rand(-75,75),-440,440);
    p.vy=clamp(p.vy*.42+uy*force+rand(-85,85),-440,440);
    p.w=clamp(p.w*.4+rand(-7,7),-8,8)
   }
   if(worlds[i].length)activeUntil[i]=now+1350
  }
 }
 function shake(){
  const now=performance.now();shakeAt=now;shakeSecond=true;shakeDir=-shakeDir;
  shakeImpulse(shakeDir,285,now);
  if(worlds.some(a=>a.length)){
   if(samples.pop3)sample('pop3',0,0,.34,1.55,.29);
   else {tone(1800,210,.11,.052,'triangle');tone(980,190,.12,.056,'triangle')}
   bagSound(bagKeys[selected],1)
  }else bagLatch();
 }
 button('bagShake',shake);
 function pointerXY(e){const box=cv.getBoundingClientRect();return {x:(e.clientX-box.left)*C/box.width,y:(e.clientY-box.top)*H/box.height}}
 function trayPoint(i,x,y){let a=angle+i*sector,dx=(x-cx)/scale,dy=(y-cy)/scale;return {x:dx*Math.cos(a)+dy*Math.sin(a),y:-dx*Math.sin(a)+dy*Math.cos(a)}}
 function stir(e,initial=false){
  let q=pointerXY(e),prev=initial?q:pointer,dx=q.x-prev.x,dy=q.y-prev.y;pointer={id:e.pointerId,...q};
  if(Math.abs(target-angle)>.05||performance.now()-shakeAt<240)return;
  if(initial||Math.hypot(dx,dy)<.8)return;
  let lp=trayPoint(selected,q.x,q.y),old=trayPoint(selected,prev.x,prev.y),vx=lp.x-old.x,vy=lp.y-old.y,len=vx*vx+vy*vy,hit=false;
  const mass=massByKind[selected];
  // Sweep the finger through the material, not a large invisible radial blast.
  for(const p of worlds[selected]){let f=clamp(((p.x-old.x)*vx+(p.y-old.y)*vy)/Math.max(1,len),0,1),x=p.x-old.x-vx*f,y=p.y-old.y-vy*f,d=Math.hypot(x,y),reach=p.r+21;if(d>reach)continue;
   const strength=.35+.65*(1-d/reach),push=Math.min(330,Math.sqrt(len)*17/mass)*strength,mag=Math.max(1,Math.sqrt(len));
   p.vx=clamp(p.vx*.42+vx/mag*push,-390,390);p.vy=clamp(p.vy*.42+vy/mag*push,-390,390);p.w=clamp(p.w*.45+(vx*y-vy*x)*.008/mass,-7,7);hit=true
  }
  if(hit){activeUntil[selected]=performance.now()+1150;if(performance.now()-lastSound>44){lastSound=performance.now();bagSound(bagKeys[selected],Math.min(1,.25+Math.hypot(dx,dy)/28))}}
 }
 cv.onpointerdown=e=>{if(pointer)return;e.preventDefault();unlock();cv.setPointerCapture(e.pointerId);stir(e,true)};
 cv.onpointermove=e=>{if(pointer?.id===e.pointerId){e.preventDefault();stir(e)}};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(name,e=>{if(pointer?.id===e.pointerId)pointer=null});
 function draw(){
  const box=cv.getBoundingClientRect(),next=Math.max(1,Math.round(C*box.height/Math.max(1,box.width)));if(cv.height!==next)cv.height=next;H=next;cy=H/2;scale=Math.min(1,H/460);g.clearRect(0,0,C,H);let bg=g.createLinearGradient(0,0,C,H);bg.addColorStop(0,'#30251e');bg.addColorStop(1,'#241b18');g.fillStyle=bg;g.fillRect(0,0,C,H);
  const elapsed=performance.now()-shakeAt,shake=elapsed<320?Math.sin(elapsed/1000*TAU*8)*Math.pow(1-elapsed/320,2):0;
  g.save();g.translate(cx+shake*12,cy+shake*3);g.scale(scale,scale);g.rotate(angle+shake*.025);
  const tray=A.bagTray,cal=BAG_TRAY_ART;
  g.save();g.rotate(cal.angle);g.shadowColor='#130b09';g.shadowBlur=18;
  g.drawImage(tray,cal.x,cal.y,cal.w,cal.h,-R-12,-R-12,2*(R+12),2*(R+12));g.restore();
  for(let i=0;i<6;i++){
   g.save();g.rotate(i*sector);
   // Clip each piece to the real empty compartment, whose walls rotate with the illustration.
   g.beginPath();g.moveTo(hub,0);g.arc(0,0,R-48,-sector/2,sector/2);g.closePath();g.clip();
   for(const p of worlds[i]){g.save();g.translate(p.x,p.y);g.rotate(p.a);let sz=p.r*2.13;ellipse(g,1,3,p.r*.87,p.r*.55,'#301e1870');g.imageSmoothingEnabled=false;g.drawImage(art.loot[bagKeys[i]],-sz/2,-sz/2,sz,sz);g.restore()}
   g.restore();
  }
  g.restore();
  // Brass selector aligned with the selected compartment.
  g.fillStyle='#e1ba75';g.beginPath();g.moveTo(cx-(R+24)*scale,cy-12);g.lineTo(cx-(R+3)*scale,cy);g.lineTo(cx-(R+24)*scale,cy+12);g.closePath();g.fill();
  if(!worlds[selected].length&&Math.abs(target-angle)<.04){g.fillStyle='#65462e';g.font='bold 16px sans-serif';g.textAlign='center';g.fillText('まだ入っていない',cx-R*.58*scale,cy)}
 }
 function tick(now){
  if(stopped||!cv.isConnected)return;const dt=Math.min(.032,Math.max(.001,(now-(last||now-16))/1000));last=now;
  let before=angle,delta=target-angle;angle+=delta*Math.min(1,dt*13);if(Math.abs(delta)<.002)angle=target;angular=(angle-before)/dt;
  if(Math.abs(angular)>.12&&now-lastTurnSound>75){lastTurnSound=now;if(worlds.some(a=>a.length)){bagSound(bagKeys[selected],.38)}else tone(280,170,.035,.018,'triangle')}
  // Rolling resistance, not gravity. Only contact or an explicit shake supplies energy.
  if(shakeSecond&&now-shakeAt>105){shakeSecond=false;shakeImpulse(-shakeDir,185,now);if(worlds.some(a=>a.length))bagSound(bagKeys[selected],.85)}
  let peak=0,peakKind=selected;
  for(let i=0;i<6;i++){
   if(!activeUntil[i])continue;const arr=worlds[i],mass=massByKind[i];let energy=0;
   if(now>=activeUntil[i]){for(const p of arr)p.vx=p.vy=p.w=0;activeUntil[i]=0;continue}
   const steps=Math.max(1,Math.ceil(dt/.012)),h=dt/steps;
   for(let step=0;step<steps;step++){
    for(const p of arr){
     let speed=Math.hypot(p.vx,p.vy),next=Math.max(0,speed-(92+mass*23)*h),factor=speed>0?next/speed*Math.exp(-h*3.8):0;
     p.vx*=factor;p.vy*=factor;if(next<5)p.vx=p.vy=0;
     p.x+=p.vx*h;p.y+=p.vy*h;
     // Translating beads visibly roll, with some extra spin after collisions.
     p.a+=(p.vx*.88+p.vy*.32)/p.r*h+p.w*h;p.w*=Math.exp(-h*7);
     if(Math.abs(p.w)<.07)p.w=0;if(confine(p))energy=Math.max(energy,speed)
    }
    energy=Math.max(energy,collide(arr,true));
   }
   if(energy>peak){peak=energy;peakKind=i}
   if(arr.every(p=>Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.w)<.1))activeUntil[i]=0;
  }
  if(peak>35&&now-lastSound>55){lastSound=now;bagSound(bagKeys[peakKind],Math.min(1,peak/205))}
  draw();raf=requestAnimationFrame(tick)
 }
 bagSession={stop(){stopped=true;cancelAnimationFrame(raf)},get selected(){return selected},worlds,select,shake};sync();draw();raf=requestAnimationFrame(tick)
}
function resetOptions(){
 modal('<p class="eyebrow">開発用設定</p><h2>リセット</h2><p>レベルだけ初期化する場合は、装備・素材・攻略状況はそのままです。</p><button id="resetLevel">レベルをリセット</button><button id="resetAll">すべてのセーブを初期化</button><button id="resetBack">戻る</button>',camp+'portrait_0.webp');
 button('resetBack',()=>menu(true));
 const ask=all=>{modal('<h2>'+(all?'すべて初期化しますか？':'Lv.1 に戻しますか？')+'</h2><p>'+(all?'このゲームの素材・装備・育成・攻略状況が消えます。元に戻せません。':'経験値のみ0にします。')+'</p><button id="confirmReset">初期化する</button><button id="cancelReset">キャンセル</button>');
 button('cancelReset',resetOptions);button('confirmReset',()=>{if(all){localStorage.removeItem(saveKey);location.reload();return}profile.xp=0;p.maxHp=maxHp();p.hp=Math.min(p.hp,p.maxHp);save();hud();menu(true)})};
 button('resetLevel',()=>ask(false));button('resetAll',()=>ask(true))
}
function menu(force=false){if(paused&&!force)return;modal('<p class="eyebrow">冒険の手帳</p><h2>アッシュ　Lv.'+level()+'</h2><p>◆ '+profile.lint+' リント</p><p>攻撃力 '+atk()+'　守り '+def()+'　精神 '+profile.stats.spirit+'　俊敏 '+profile.stats.agility+'　討伐 '+profile.clears.reduce((a,b)=>a+b,0)+' 回　EXP '+profile.xp%50+'/50</p><button id="bagOpen">▣ バッグを開く</button><button id="resume">冒険を続ける</button>'+(mode==='battle'?'<button id="abandon">冒険を中断して街へ</button>':'<button id="shop">所持武器を装備</button><button id="resetOptions">設定・リセット</button>'+ (mode==='village'?'<button id="forgeShop">鍛冶屋</button>':''))+'<a href="../">ゲーム工房</a><a href="index.html">従来の横スクロール版</a>',camp+'portrait_0.webp');button('bagOpen',()=>openBag());button('resume',close);if($('abandon'))button('abandon',()=>{if(mpGuest()){close();notice('ホストが帰還を選びます',2)}else openMap(stage,'mission'+mission)});if($('shop'))button('shop',()=>shop('weapon',profile.rank,true));if($('forgeShop'))button('forgeShop',()=>shop());if($('resetOptions'))button('resetOptions',()=>{if(mp.paired){close();notice('協力中はリセットできません',2)}else resetOptions()})}
$('online').onclick=partyMenu;$('menu').onclick=()=>menu();$('villageEnter').onclick=enterVillageGate;
addEventListener('keydown',e=>{if(mode==='village'&&['KeyE','Enter'].includes(e.code)){if(!e.repeat){e.preventDefault();enterVillageGate()}return}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space','KeyJ','KeyK','KeyH','KeyL','KeyI','Escape'].includes(e.code))return;e.preventDefault();if(paused)return;unlock();keys.add(e.code);if(e.code==='KeyJ'&&!e.repeat)beginAttack();if(e.code==='KeyH'&&!e.repeat)heal();if(!e.repeat){if(e.code==='KeyL')actionRequest('jump');if(e.code==='Space')actionRequest('dodge');if(e.code==='KeyK')actionRequest('skill');if(e.code==='KeyI')actionRequest('slash')}if(e.code==='Escape'&&!e.repeat)menu()});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',resetInput);document.addEventListener('visibilitychange',()=>{resetInput();if(document.hidden)silenceBgm();else if(sound&&bgmStarted){if(ac?.state==='suspended')ac.resume().catch(()=>{});syncBgm()}});
})();


