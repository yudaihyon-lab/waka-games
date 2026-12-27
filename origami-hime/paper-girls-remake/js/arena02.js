(function(){'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const {ashCombos,drawAshSlash,drawArmoredSlash}=createAshSlash({
 actor:()=>rig,armor:()=>profile.armor,mk:(w,h)=>mk(w,h),equipped:()=>equipped(),style:()=>style()
});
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
const $=id=>document.getElementById(id), R=PaperGirlsRig, base='../paper-girls/assets/', camp=base+'campaign/', W=1280,H=720, back=274, depth=393, TAU=Math.PI*2;
const load=s=>new Promise((ok,no)=>{let i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error(s));i.src=s}), mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const zones=[
 {name:'こもれびの森',sub:'木漏れ日の広場',bg:camp+'forest_stage.webp',color:'#f9d687',palette:['#a7ca66','#e8f5ac','#83ac4d'],portal:0,enemies:['slime','mushroom','acorn','frog','crane','hedgehog','golem','wisp'],material:'森のかけら'},
 {name:'青晶の洞窟',sub:'水晶の泉',bg:'art/spring-grotto.webp',color:'#a1ece6',palette:['#70c4bc','#d0f9ff','#699fbb'],portal:4,enemies:['thorn','bat','slime','lantern','snail'],material:'青晶のかけら'},
 {name:'宵祭りの里',sub:'提灯の灯る夜',bg:'art/festival-field.svg',color:'#ffcf8a',palette:['#8e2f3f','#ffb45e','#3b2a5e'],portal:0,enemies:['chochin','kingyo','omen','taiko','hyoshigi','nezumi','kitsune','matsuri'],material:'祭りのかけら'}
];
let A={},rig,c,art={}, mode='map', field=0, mission=0, stage=0,difficulty=0,paused=true, t=0,cam=0, noticeTime=0,hitstop=0,shake=0,flash=0,hudClock=0,combo=0,comboTime=0, modalGate=null;
const player=(lv=1,owner)=>({id:'p1',mp:Ink.capacity(lv,owner),x:0,z:260,dir:1,phase:0,speed:0,hp:100,maxHp:100,sailHp:100,sailInv:0,melee:0,combo:1,meleeDir:1,comboQueued:false,hitDone:false,inv:0,dodge:0,dx:0,dz:0,slashCd:0,charge:null,dash:null,slashPose:0,slashFacing:1,airX:0,airZ:0,heal:0,h:0,vy:0,land:0,jumpCd:0,kx:0,kz:0});
const contacts=[];
let players=[player()],p=players[0],monsters=[],particles=[],drops=[],floaters=[],shots=[],effects=[],run=null, input={x:0,z:0,attack:false,dodge:false,jump:false,slash:false},keys=new Set(),stick=null;
// Private invite-only two-player session. The host owns enemies and wave progression.
const mp={relay:null,role:null,remote:null,peer:null,paired:false,last:0,next:0,scene:'',sync:false,worldShots:[],worldEffects:[],runId:0,seq:0,events:new Set(),connecting:false};
const mpGuest=()=>mp.paired&&mp.role==='guest',mpHost=()=>mp.paired&&mp.role==='host';
const mpSame=()=>mp.paired&&mp.remote&&mp.remote.mode===mode&&(mode==='village'||mp.remote.field===field)&&(mode!=='battle'||mp.remote.stage===stage&&mp.remote.mission===mission&&mp.remote.wave===run?.wave);
const mpSend=m=>mp.relay?.send(m);
function mpPlayer(){return {mode,field,stage,mission,wave:run?.wave||0,x:p.x,z:p.z,h:p.h,dir:p.dir,phase:p.phase,speed:p.speed,hp:p.hp,maxHp:p.maxHp,rank:profile.rank,melee:p.melee,combo:p.combo,meleeDir:p.meleeDir,slashPose:p.slashPose,slashFacing:p.slashFacing,dodge:p.dodge,inv:p.inv,charge:p.charge?.kind||''}}
function mpShot(b){return {owner:b.owner,type:b.type,x:b.x,z:b.z,h:b.h,vx:b.vx,vz:b.vz,r:b.r,color:b.color,light:b.light}}
function mpRun(){return {shared:true,mist:!!run.mist,crossing:!!run.crossing,wave:run.wave,intermission:run.intermission,toSpawn:run.toSpawn,kills:run.kills,xp:run.xp,elapsed:run.elapsed,lint:run.lint,material:run.material,bag:{...run.bag},done:run.done,won:run.won}}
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
  if(v.mode==='village'){leafSpot={x:v.x,z:v.z};cam=clamp(p.x-W*.5,0,width()-W)}
  mp.worldShots=[];mp.worldEffects=[];
 }
 if(v.mode!=='battle'||!m.world||!run)return;
 const w=m.world,oldWave=run.wave,previous=monsters;
 if(run.done)return;
 if(oldWave!==w.run.wave){p.x=clamp(v.x+48,50,width()-50);p.z=v.z;cam=clamp(p.x-W*.48,0,width()-W);p.inv=.85;if(p.hp<=0)p.hp=Math.ceil(p.maxHp*.55);shots=[];effects=[];particles=[];if(w.run.wave>1)notice('WAVE '+w.run.wave+'　協力討伐！',2)}
 monsters=w.monsters||[];drops=w.drops||[];mp.worldShots=w.shots||[];mp.worldEffects=w.beams||[];
 if(oldWave===w.run.wave){for(const e of previous)if(e.hp>0&&!monsters.some(n=>n.id===e.id)&&!w.run.intermission){burst(e,e.boss);play('pop')}}
 if(w.run.xp>(run.cloudSeen||0)){
  earnCloudXp(w.run.xp-(run.cloudSeen||0));run.cloudSeen=w.run.xp
 }
 Object.assign(run,w.run,{done:false});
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
 if(m.kind==='inkOrb'&&mpGuest()&&mpSame()&&mode==='battle'&&!run?.done){takeInkOrb();return}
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
function partyMenu(){if(inTree||interior||woods.live())return;
 if(mode==='battle'&&!mp.relay){notice('協力ルームは村かフィールドで作成できます',2.5);return}
 // Menu intentionally does not expose chat, public discovery, or account data.
 const current=mp.relay,active=mp.paired;
 modal('<p class="eyebrow">ふたりで冒険</p><h2>プライベート協力ルーム</h2><p id="partyReady">'+(active?'2人がつながりました！':current?.ready?'相手の参加を待っています。':'別のWi-Fi・モバイル回線でも遊べます。')+'</p><p>招待した相手だけと接続します。ホストが行き先を選びます。</p>'+
 (current?'<label>招待コード<textarea id="partyCode" readonly rows="2">'+(current.code||'')+'</textarea></label><button id="partyCopy">コードをコピー</button><button id="partyGo" '+(active?'':'hidden')+'>冒険へ戻る</button><button id="partyLeave">ルームを閉じる</button>':'<label>招待コード<textarea id="partyJoinCode" rows="2" placeholder="ここに貼り付け"></textarea></label><button id="partyJoin">コードで参加</button><button id="partyCreate">ルームを作る</button><button id="partyAlt">別の無料中継で作る</button><p class="partyNote">無料中継の試験版です。接続できない場合は別の中継をお試しください。コードは相手だけに共有してください。</p>')+'<button id="partyBack">戻る</button>','art/leaf-art.webp');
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
const saveKey='origami-hime-arena-v1',fresh=()=>({lint:0,forest:0,crystal:0,rank:1,armor:0,clears:[0,0],xp:0,sailXp:0,ore:0,fang:0,core:0,flame:0,stats:{power:0,guard:0,spirit:0,agility:0},daily:{date:'',used:{}},economy:2});
let profile=fresh();try{let q=JSON.parse(gameStore.getItem(saveKey));if(q&&Number.isFinite(q.lint)&&Array.isArray(q.clears))profile={...profile,...q,stats:{...profile.stats,...q.stats},economy:2};if(q&&!q.economy){if(q.rank===2)profile.rank=3;if(q.rank===3)profile.rank=4}}catch(_){}
migrateGrowth(profile);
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
const fieldOpen=i=>i===0||(i!==1||/^(fight|boss)[23]$/.test(debugScene))&&!!profile.fieldClears[i-1]?.[1];
const missionOpen=(i,j)=>fieldOpen(i)&&(j===0||profile.fieldClears[i][0]);
profile.rank=clamp(Math.floor(Number(profile.rank)||1),1,12);profile.armor=clamp(profile.armor||0,0,3);
const save=()=>{try{gameStore.setItem(saveKey,JSON.stringify(profile))}catch(_){}};
const weapons=TravelGear.weapons;
profile.armorUnlocked=Math.max(profile.armor,profile.armorUnlocked||0);
profile.ownedWeapons=Array.isArray(profile.ownedWeapons)?[...new Set([1,profile.rank,...profile.ownedWeapons.filter(n=>Number.isInteger(n)&&weapons[n])])]:Array.from({length:Math.min(profile.rank,5)},(_,i)=>i+1);
if(!profile.ownedWeapons.includes(profile.rank))profile.rank=1;
initGems(profile);MoonBoard.init(profile);
const weaponArt=n=>n===1?camp+'sword.webp':'art/weapons/weapon-'+n+'.webp';
const carrySword=PaperGirlsRig.swordCarry();
const heldWeapon=()=>A['weapon'+profile.rank]||A.sword;
const equipped=()=>weapons[profile.rank];
const styles=[null,
 {color:'#ffe1ad',light:'#fff7dc',knock:1,label:'木の斬撃'},
 {color:'#a8c9e5',light:'#f2fbff',knock:1.15,label:'鋼の斬撃'},
 {color:'#96d65c',light:'#e4ffc1',knock:.9,label:'森守の斬撃'},
 {color:'#75d9ff',light:'#e9fcff',knock:.9,label:'氷結・鈍足',slow:2.6},
 {color:'#ff782f',light:'#ffe5a0',knock:1.15,label:'炎の継続ダメージ',burn:2.8},
 {color:'#ffda75',light:'#fff8d6',knock:1.5,label:'強い怯み',stun:.48},
 {color:'#d9b498',light:'#fff1d7',knock:2.5,label:'豪快な吹き飛ばし',stun:.38},
 {color:'#beb0ff',light:'#f4eaff',knock:.48,label:'高速連撃'},
 {color:'#ff87b8',light:'#fff1e7',knock:.75,label:'花の連撃'},
 {color:'#be9aff',light:'#fff6a6',knock:1,label:'星屑の斬撃'},
 {color:'#d75170',light:'#ffb1b0',knock:1.4,label:'黒曜の重撃'},
 {color:'#ffc955',light:'#fff9cb',knock:2,label:'竜牙の重撃'}
];
const style=()=>styles[profile.rank];
const {armors,mats}=TravelGear;
const MAT_CAP=99;profile.reserve=profile.reserve||{};for(const k of Object.keys(mats)){const n=Math.max(0,Math.floor(Number(profile[k])||0));if(n>MAT_CAP)profile.reserve[k]=(profile.reserve[k]||0)+n-MAT_CAP;profile[k]=Math.min(n,MAT_CAP)};
const carried=k=>Math.min(MAT_CAP,profile[k]+(run?.shared&&!run.done?((run.bag[k]||0)+(k===(stage?'crystal':'forest')?run.material:0)):0));
function grantMaterial(k,n){const accepted=Math.min(Math.max(0,n),MAT_CAP-profile[k]);profile[k]+=accepted;return accepted}
const atk=()=>(profile.moonBoard.bonus.atk||0)+weapons[profile.rank].atk+profile.stats.power+gemAttack(profile)+TravelGear.charm(profile).atk;
const def=()=>(profile.moonBoard.bonus.def||0)+armors[profile.armor].def+Math.floor(profile.stats.guard/3)+TravelGear.charm(profile).def;
const trainingNames={power:'道場',guard:'防御修練場',spirit:'滝行',agility:'俊敏修練場'},statNames={power:'力',guard:'守り',spirit:'精神',agility:'俊敏'};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());
function daily(){if(profile.daily.date!==today()){profile.daily={date:today(),used:{}};save()}return profile.daily.used}
const level=()=>1+Math.floor(profile.xp/150);
const trial=debugScene==='skills';
if(trial)document.body.classList.add('trial');

function learnedMoves(before){
 const gain=BasicLake.budget(level())-BasicLake.budget(before);
 return gain>0?'　育成 ＋'+gain+' Pt':''
}
function nextMove(){return '　育成 '+MoonBoard.points(profile)+' Pt'}
// Credit once at defeat, independent of bead collection, bonuses and ink absorption.
function earnCloudXp(amount){
 const gain=CloudDragon.earn(profile,amount);
 if(gain){
  const unlocked=['support','combat'].flatMap(slot=>CloudDragon.learned(profile,slot)).filter(s=>s.level===gain.level);
  notice((CloudDragon.swift(profile)?'飛び竜':'雲竜')+' Lv.'+gain.level+(gain.ready?'　手帳で進化できます':unlocked.map(s=>'　'+s.name+' 習得').join('')),2.4)
 }
}
function giveAshXp(amount){
 if(amount<=0)return;
 const before=level();
 profile.xp+=FishBook.xp(profile,amount,'ashBonus');
 if(level()===before)return;
 p.mp+=Ink.capacity(level(),profile)-Ink.capacity(before,profile);
 const extra=maxHp()-p.maxHp;
 p.maxHp=maxHp();
 if(p.hp>0)p.hp+=extra;
 notice('アッシュ Lv.'+level()+learnedMoves(before),2.5)
}
const maxHp=()=>100+(profile.moonBoard.bonus.hp||0)+Math.min(60,(level()-1)*4);
const TOWN_W=2250,TOWN_FOOT=632;
const bakuArena=()=>mode==='battle'&&run?.mist&&run.wave===4;
const arenaDepth=()=>interior?.vault?1024/RootVault.scale:bakuArena()?MistBaku.arena.depth:420;
const finalWave=()=>run.mist?4:3;
const width=()=>interior?.vault?1536/RootVault.scale:bakuArena()?MistBaku.arena.width:mode==='village'?laneWidth():mode==='map'?2350:2110;
const sx=x=>x-cam, sy=z=>interior?.vault?z-vaultTop:back+z/arenaDepth()*depth, sc=z=>interior?.vault ? .34 : .34+.044*z/arenaDepth();
const rand=(a,b)=>a+Math.random()*(b-a), hypot=(x,z)=>Math.hypot(x,z*1.15);
// An orthographic illustrated overworld, separate from combat projection.
const mapXY=(x,y)=>({x:x/1672*W,z:y/941*H});
const fieldXY=(x,y)=>({x:x*W,z:y*H});
const fieldGates=[
 [{...fieldXY(.69,.64),kind:'village',name:'リーフ村',sub:'ギルド・鍛冶屋・修行'},
  {...fieldXY(.36,.49),kind:'mission0',name:missions[0][0].name,sub:'ステージ 1'},
  {...fieldXY(.68,.32),kind:'tree',name:'大樹の王国',sub:'根元から入る'},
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
const hillGate={...fieldXY(.50,.18),kind:'hill',name:'月見の丘',sub:'丘の頂へ'};
let changingScene=false,holdingRabbit=false;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function blackout(change,story=false){
 if(changingScene)return;
 changingScene=paused=true;resetInput();
 const veil=document.createElement('div');
 veil.className='storyBlack';document.body.append(veil);
 const fade=(el,a,b,duration)=>el.animate([{opacity:a},{opacity:b}],{duration,fill:'forwards',easing:'ease-in-out'}).finished;
 try{
  if(story)await delay(650);
  await fade(veil,0,1,story?1500:700);
  if(story){
   const line=document.createElement('p');
   line.textContent='紙の耳が、風でぱたぱた鳴った。\nアッシュは両手でそっと包んだ。';
   veil.append(line);await fade(line,0,1,850);await delay(1900);await fade(line,1,0,800);
   profile.sawMoon=true;save()
  }
  await change();paused=true;hud();
  // Several bundles can be loading in parallel. Keep the veil until all are ready.
  await sceneAssets(true);
  render();
  await fade(veil,1,0,story?1200:700)
 }finally{
  veil.remove();changingScene=false;
  if(!$('moonRoad').open)close()
 }
}
// Context actions live in the scene. Walking away dismisses them without pausing.
const fieldActions=document.createElement('div');
fieldActions.id='fieldActions';fieldActions.hidden=true;
$('overlay').before(fieldActions);
function clearActions(){
 if(fieldActions.hidden&&!fieldActions.childNodes.length)return;
 fieldActions.hidden=true;fieldActions.removeAttribute('data-kind');fieldActions.replaceChildren()
}
function offer(label,actions){
 clearActions();
 const title=document.createElement('span');
 title.textContent=label;fieldActions.append(title);
 for(const [text,act] of actions){
  const b=document.createElement('button');b.textContent=text;
  b.onclick=()=>{
   if(paused||changingScene||fieldActions.hidden||!$('overlay').hidden)return;
   unlock();clearActions();act()
  };
  fieldActions.append(b)
 }
 fieldActions.hidden=false
}
function wrapUp(lines,actions){
 resetInput();notice('',0);
 offer(lines.filter(Boolean).join('\n'),actions);
 fieldActions.dataset.kind='result'
}
function sceneCaption(title,subtitle=''){
 const el=document.createElement('div'),small=document.createElement('small');
 el.className='sceneCaption';small.textContent=subtitle;el.append(small,title);
 $('game').querySelector('.sceneCaption')?.remove();
 $('game').append(el);setTimeout(()=>el.remove(),2350)
}
function found(text){
 const el=document.createElement('div');
 el.className='itemFound';el.textContent=text;
 for(let i=0;i<9;i++){
  const star=document.createElement('i');star.textContent='✦';
  star.style.setProperty('--a',i*40+'deg');el.append(star)
 }
 $('game').append(el);setTimeout(()=>el.remove(),1900)
}
function promptHill(){
 offer('月見の丘',[['丘を登る',()=>blackout(enterHill)]])
}
function enterHill(){
 WorldTime.moonImage();
 openVillage();holdingRabbit=false;
 const room=moonClimb({road,leave:()=>blackout(()=>openMap(0,'hill')),arrive:atSummit,view:()=>({daylight,angleViews,holding:holdingRabbit})});
 enterInterior(room);sceneCaption('月見の丘')
}
function atSummit(){
 if(changingScene||!interior?.summit)return;
 p.x=interior.summit.x;p.z=interior.summit.z;cam=p.x-W*.5;p.speed=0;p.dir=-1;resetInput();
 const h=skyClock.read().hour;
 if(h>=6&&h<18){
  offer('月見の丘',[['夜まで待つ',async()=>{
   await blackout(()=>{close();skyClock.waitUntil(20);daylight=skyClock.read()});
   summitStory()
  }],['まだ待たない',clearActions]])
 }else summitStory()
}
function summitStory(){
 if(profile.sawMoon){notice('月見城の灯りが、遠くに揺れている。',3);return}
 holdingRabbit=paused=true;resetInput();hud();
 road.hill(()=>blackout(()=>{
  holdingRabbit=false;openVillage();gate({kind:'guild'});
  notice('',0);takeSeat(road.guild)
 },true))
}
const gateDefs=fieldGates[0];
// Each illustrated map has its own traced walkable trail and varying corridor width.
let inTree=false;
const fieldTrails=[
 [
  [[.08,.77,25],[.14,.74,26],[.23,.74,33],[.30,.69,26],[.34,.64,26],[.35,.57,25],[.36,.49,20],[.40,.41,20],[.425,.376,16],[.47,.37,17]],
  [[.72,.42,30],[.78,.38,25],[.82,.43,25],[.86,.50,30],[.92,.50,25]],
  [[.47,.37,17],[.47,.29,22],[.46,.22,24],[.47,.18,25],[.50,.18,25],[.54,.16,20]],
  [[.72,.42,30],[.70,.38,22],[.68,.32,26]],
  [[.34,.64,27],[.37,.73,25],[.40,.80,28],[.46,.81,24],[.51,.79,19],[.56,.76,23],[.63,.71,25],[.69,.64,18],[.71,.57,16],[.71,.49,23],[.72,.42,30]]
 ],
 [
  [[.07,.52,22],[.12,.56,29],[.13,.63,27],[.12,.70,25],[.19,.76,30],[.25,.78,31],[.30,.76,32],[.37,.74,29],[.43,.69,28],[.47,.62,30],[.48,.54,27],[.54,.45,28],[.60,.40,31],[.61,.32,30],[.61,.26,28],[.65,.25,34],[.70,.26,29],[.75,.31,25],[.79,.36,29],[.78,.43,26],[.81,.49,29],[.86,.52,32],[.91,.52,25]]
 ]
,
 [
  [[.06,.80,24],[.13,.79,27],[.22,.76,30],[.31,.72,29],[.30,.70,26],[.24,.62,24],[.27,.53,24],[.35,.47,24],[.44,.43,25],[.52,.41,25],[.60,.38,24],[.66,.33,24],[.71,.30,25],[.72,.28,24],[.78,.32,19],[.83,.40,22],[.87,.48,23],[.90,.52,20]],
  [[.72,.28,24],[.76,.22,22],[.80,.17,23],[.85,.13,24],[.89,.11,22],[.92,.24,24]]
 ]
].map(paths=>paths.map(path=>path.map(([x,y,r])=>({...fieldXY(x,y),r:r+6}))));
// Project onto the nearest legal point on a trail. At an edge, retain
// the tangential part of the stride instead of rejecting both axes.
function fieldStep(x,z,dx,dz,paths){
 const tree=!paths&&inTree;
 if(tree&&(dx||dz)){
  const guided=TreeKingdom.bridgeStep(x,z,dx,dz);
  if(guided)return guided
 }
 const nx=x+dx;
 // Each entrance cuts its trail in two, including the rounded sliding margins.
 // Only a scene transition can place the party on the opposite bank.
 const gate=!paths&&!tree&&field===0&&(nx>W*.29&&nx<W*.43?fieldGates[0][1]:
  nx>W*.60&&nx<W*.78?fieldGates[0][0]:null);
 const north=gate&&z<gate.z;
 if(north&&gate.kind==='mission0'&&!clearedGlade())return null;
 const nz=!gate?z+dz:north?Math.min(z+dz,gate.z-.01):Math.max(z+dz,gate.z);
 const onLane=!tree||TreeKingdom.onDeck(nx,nz);
 let best=null,error=Infinity;
 for(const path of paths||(tree?TreeKingdom.paths:fieldTrails[field]))for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],vx=b.x-a.x,vz=b.z-a.z;
  const u=clamp(((nx-a.x)*vx+(nz-a.z)*vz)/(vx*vx+vz*vz),0,1);
  const rx=nx-a.x-u*vx,rz=nz-a.z-u*vz;
  const r=a.r+(b.r-a.r)*u,d=Math.hypot(rx,rz);
  if(d<=r){if(onLane)return {x:nx,z:nz};continue}
  if(d-r>=error||d-r>Math.hypot(dx,dz))continue;
  const correction=(d-r+.01)/d;
  const px=nx-rx*correction,pz=nz-rz*correction;
  if((gate&&(pz<gate.z)!==north)||tree&&!TreeKingdom.onDeck(px,pz))continue;
  if((px-x)*dx+(pz-z)*dz<=0||Math.hypot(px-x,pz-z)>Math.hypot(dx,dz)+.01)continue;
  best={x:px,z:pz};error=d-r
 }
 return best
}
// Optional artwork: keep the original rig playable if a download fails.
let angleViews;
function equipAsh(baseRig){
 rig=AshArmor.wear(baseRig,profile.armor);
 if(!angleViews)return;
 angleViews[0]=rig;
 for(const depth of [-1,1]){
  const arm=angleViews[depth].images;
  arm.upperArm=rig.images.upperArm;arm.foreArm=rig.images.foreArm
 }
}
function drawAnglePlayer(ctx,x,y,scale,ghost=false){
 const combo=p.melee>0?p.combo:0,seq=ashCombos[combo],depth=p.depth||0;
 const cut=seq?AshAngles.comboTime(combo,seq,seq.duration-p.melee,depth):null;
 AshAngles.draw(ctx,angleViews,{x,y,scale,dir:combo?p.meleeDir:p.dir,depth,clock:t,phase:p.phase,
  speed:p.speed,weapon:heldWeapon(),sheathed:carrySword.amount(),cut,combo,dodge:p.dodge,
  hurt:ghost?0:Math.max(0,.32-(t-(p.hitAt??-1))),
  jump:{airborne:p.h>0,vy:-p.vy,land:p.land,landSpeed:p.landSpeed}})
}
function walkField(dt,motion,scale,paths){
 if(angleViews)AshAngles.face(p,motion.x,motion.z);
 const {x,z}=p,step=motion.v*scale*dt;
 if(Math.abs(motion.x)>.15)p.dir=Math.sign(motion.x);
 const next=fieldStep(x,z,motion.x*step,motion.z*step,paths);
 if(next){p.x=next.x;p.z=next.z}
 walkPlayer(dt,motion,Math.hypot(p.x-x,p.z-z))
}
function onFieldTrail(x,z){return !!fieldStep(x,z,0,0)}
const treeOpen=()=>profile.sail&&(profile.rootStory.treeOpen||profile.rootStory.intro)&&!mp.paired;
const gateLocked=a=>a.kind==='canopyTown'?!profile.rootStory.visitedCanopy:a.kind==='springGate'?!profile.rootStory.boss:a.kind==='tree'?!treeOpen():a.kind==='mission1'?!missionOpen(field,1):a.kind==='nextField'?!fieldOpen(field+1):a.kind==='endField'?true:false;
const gateDone=a=>a.kind==='hill'?profile.sawMoon:a.kind==='mission0'?profile.fieldClears[field][0]:a.kind==='mission1'?profile.fieldClears[field][1]:false;
// A side-on village has one walking lane, with entrances anchored to the art.
const villageGates=[
 {x:178,z:TOWN_FOOT,kind:'exit',name:'村の入り口',sub:'フィールドへ'},
 {x:578,z:TOWN_FOOT,kind:'shop',name:'ミーナの鍛冶屋',sub:'武器・防具の製作'},
 {x:1170,z:TOWN_FOOT,kind:'guild',name:'冒険者ギルド',sub:'冒険の案内'},
 {x:1730,z:TOWN_FOOT,kind:'dojo',name:'修練道場',sub:'力・守り・俊敏を鍛える'},
 {x:2140,z:TOWN_FOOT,kind:'spirit',name:'星の祠',sub:'精神を鍛える'}
];
let interior=null,vaultTop=0;
const laneWidth=()=>interior?.width??(woods.street()?.width??TOWN_W);
function enterInterior(room){
 leafPlaza=null;p.z=room.startZ??TOWN_FOOT;
 resetInput();buddy=null;interior=room;document.body.classList.add('indoors');p.x=room.start;p.speed=cam=0;p.dir=1;paused=false;
 $('villageEnter').hidden=true;hud();notice('',0)
}
// The woodland and the underground floors share the battle renderer.
// Field transitions carry the party, while attacks and transient effects stay behind.
function forestParty(){
 return {hp:p.hp,sailHp:p.sailHp,heal:p.heal,mp:p.mp}
}
function forestRecord(){
 return profile.woodland??={used:{},defeated:{}}
}
function populateForest(area){
 const today=daylight.dayIndex,record=forestRecord();
 area.day=today;
 area.pack.forEach(([kind,x,z],slot)=>{
  const forestId=area.id+'-'+slot;
  const king=kind==='amberKing';
  if(king){
   area.soul=null;
   const day=record.defeated[forestId];
   if(day!=null&&day<today&&!monsters.some(e=>e.boss&&e.hp>0))
    area.soul={kind,x:profile.cloudDragon?x:x+140,z,key:forestId};
   // The first encounter starts at the seal. Returning souls keep the existing rematch flow.
   return
  }
  if(record.defeated[forestId]===today||monsters.some(e=>e.forestId===forestId&&e.hp>0))return;
  spawn(kind==='boss',{kind,forestId,room:0,...RootVault.inBattle({x,z}),born:.55})
 })
}
function startForest(d,north=false,heartwood=false){
 const team=mode==='map'&&p.hp>0?forestParty():null;
 if(interior?.vault?.area)clearExploration();
 prepareBattle(0,d,heartwood?1:0,false);
 if(team)Object.assign(p,team,{heal:profile.forestHeal??p.heal});
 run.forest=new Map();run.toSpawn=0;run.spawnQueue=[];
 document.body.classList.add('indoors','vault','woodland');
 if(heartwood){
  inTree=false;document.body.classList.remove('treeMap');
  if(debugScene==='amberKing'||debugScene==='boss1')return visitForest(21,20);
  return visitForest(18,0)
 }
 const preview=Number(sceneParams.get('area'));
 if(debugScene==='forestEntry'&&!north&&entryStudy.layouts[preview])return visitForest(preview,Woodland.area(preview).gates[0].to);
 const glade=debugScene==='woodland'&&sceneParams.get('area')==='2'&&!north;
 visitForest(glade?2:north?9:1,glade?1:north?10:0)
}
function meetTrailEnemies(area,pos){
 let delay=.55;
 const defeated=forestRecord().defeated,cleared=!!profile.rootStory.mistClear;
 if(area.day!==daylight.dayIndex)area.refresh(daylight.dayIndex,defeated,cleared,monsters);
 for(const [kind,x,z,forestId] of area.encounter(pos,monsters,defeated,cleared)){
  spawn(kind==='baku'||kind==='fogLion',{kind,forestId,room:0,...RootVault.inBattle({x,z}),born:delay});
  delay+=.14
 }
}
let cloudScene=null;
const swiftPose={};
function cloudCompanion(x,y,scale,behind=false){
 if(!profile.cloudDragon||profile.cloudRest||cloudScene)return;
 const evolved=CloudDragon.swift(profile),img=evolved?A.cloudSwift:A.cloudPet;
 if(!img)return;
 const fx=mode==='battle'&&effects.find(e=>e.type==='inhale');
 if(evolved&&A.swiftRig){
  if(behind){
   const flying=!!fx||mode==='battle'&&(p.h>0||monsters.some(e=>e.hp>0&&(!interior?.vault||e.room===interior.vault.room)&&hypot(e.x-p.x,e.z-p.z)<510));
   SwiftRig.step(swiftPose,t,p.x,p.z,p.dir,flying,mode,p.depth||0)
  }
  const cast=mode==='battle'&&effects.find(e=>e.type==='dragonCast');
  if(cast&&!fx)return;
  if(!behind&&swiftPose.wrap===1&&CloudDragon.equipped(profile,'support').id==='calm')SwiftRig.aura(c,x,y,scale,t);
  if(fx){
   if(behind)return;
   const pose=CloudDragon.flight(profile);
   CloudDragon.inhale(c,img,x,y,scale,fx,sx(fx.shot.x),sy(fx.shot.z)-fx.shot.h,drawShot,true,pose,
    k=>SwiftRig.draw(c,A.swiftRig,{...swiftPose,flight:1,dir:1},pose.behind*k,pose.above*k,k,false));
   return
  }
  return SwiftRig.draw(c,A.swiftRig,swiftPose,x,y,scale,!behind,A.swiftViews)
 }
 if(behind)return;
 if(fx)return CloudDragon.inhale(c,img,x,y,scale,fx,sx(fx.shot.x),sy(fx.shot.z)-fx.shot.h,drawShot,evolved);
 const pose=CloudDragon.flight(profile);
 CloudDragon.fly(c,img,x-pose.behind*scale*p.dir,y-pose.above*scale,p.dir,pose.size*scale,t,evolved)
}
function touchAmber(floor,action){
 if(cloudScene||p.hp<=0||paused||changingScene)return;
 unlock();clearActions();resetInput();$('villageEnter').hidden=true;
 const free=action==='free',area=floor.area,origin=RootVault.onFloor(p),startZoom=battleZoom();
 const scene=cloudScene={reach:0,broken:false};
 tracing=paused=true;
 document.body.classList.add('otsuActive');
 Object.assign(p,{dir:1,h:0,vy:0,dodge:0,melee:0,charge:null,dash:null,kx:0,kz:0,inv:0});
 const ease=CloudDragon.smooth;
 let elapsed=0,last,king;
 function finish(){
  p.h=0;p.speed=0;shake=0;
  if(king){delete king.lift;king.wings=0}
  cloudScene=null;tracing=paused=false;resetInput();hud();
  document.body.classList.remove('otsuActive')
 }
 function tick(now){
  const dt=last==null||document.hidden?0:clamp((now-last)/1000,0,.065);
  last=now;
  const old=elapsed;elapsed+=dt;t+=dt;
  const cue=at=>old<at&&elapsed>=at;
  const land=elapsed-1.94,film=elapsed-1,orbit=film-4.85;
  const walk=ease(elapsed/.57),jump=free?0:ease((land+.28)/.53);
  const x=origin.x+(461-origin.x)*walk-125*jump,z=origin.z+(154-origin.z)*walk+130*jump;
  Object.assign(p,RootVault.inBattle({x,z}),{speed:walk<1?160:0,h:Math.sin(jump*Math.PI)*74});
  if(walk<1)p.phase+=dt*2;
  scene.reach=ease((elapsed-.47)/.51)*(1-(free?ease((film-2)/.6):jump));
  area.zoom=startZoom+(2.72-startZoom)*walk-(free?.3*ease(orbit):.74*ease((land+.84)/.95));
  if(!free){
   if(cue(1.12))tone(520,62,.77,.12,'triangle');
   if(cue(1.34)){
    spawn(true,{kind:'amberKing',forestId:CloudDragon.key,room:0,...RootVault.inBattle({x:526,z:222}),born:0,dir:-1,cd:1.45});
    king=monsters.at(-1)
   }
   if(king){
    king.wings=land<.24?1:0;
    king.lift=land<0?1050*(1-unitFall(land)**2):0;
   }
   if(cue(1.94)){
    play('hit');tone(165,27,.68,.42,'triangle');tone(86,28,.94,.38);
    for(let i=0;i<9;i++)tone(195+i*103,38+i*8,.11+i*.027,.035,'sawtooth')
   }
   if(land>=0)shake=25*Math.exp(-land*5)
  }else{
   if(cue(1))tone(550,910,.55,.052);
   for(const at of [1.78,2.15,2.52])if(cue(at)){
    tone(2300,280,.08,.05,'sawtooth');tone(1070,820,.18,.04)
   }
   if(cue(3.05)){
    scene.broken=true;play('pop');tone(310,48,.39,.2);
    for(let i=0;i<12;i++)tone(1360+i*98,700+i*115,.33+.084*i,.021)
   }
   if(cue(4.14))tone(1040,1500,.64,.04);
   if(cue(9.96))tone(880,1820,.16,.09);
   if(cue(10.11))tone(1800,1200,.23,.065)
  }
  floor.frame(dt,{x,z:z-32*walk*(1-jump)},king);
  render();
  const view=floor.view(),k=area.zoom;
  c.save();
  if(!free)CloudDragon.impact(c,(526-view.left)*k,(222-view.top)*k,land);
  else{
   if(orbit>=0){
    const ax=(x-view.left)*k,ay=(z-view.top)*k;
    const dragon=CloudDragon.orbit(c,A.cloudPet,ax,ay,orbit,t);
    const fade=(a,b)=>ease((elapsed-a)/.14)*ease((b-elapsed)/.14);
    if(elapsed>=7.63&&elapsed<9.92)
     sceneBubble(c,['……ずっと、','ひとりだったの？'],fade(7.63,9.92),ax+266,ay-205,227,94,39,ax+29,ay-114);
    if(elapsed>=9.92&&elapsed<10.94)
     sceneBubble(c,['キュウ！'],fade(9.92,10.94),dragon.x-189,dragon.y-85,134,61,41,dragon.x-31,dragon.y-27)
   }
   if(film>=0&&orbit<.4){
    c.save();c.globalAlpha=ease(film/.29)*(1-ease(orbit/.4));CloudDragon.portrait(c,A,film);c.restore()
   }
  }
  const end=free?11.35:3.02;
  const bar=40*ease(elapsed/.35)*ease((end-elapsed)/.4);
  c.fillStyle='#100d1b';c.fillRect(0,0,W,bar);c.fillRect(0,H-bar,W,bar);
  c.restore();
  if(elapsed<end)return requestAnimationFrame(step);
  if(free){profile.cloudDragon=true;profile.cloudRest=false;save()}
  else p.inv=.8;
  finish()
 }
 function unitFall(d){return clamp(1+d/.60,0,1)}
 function step(now){
  try{tick(now)}catch(err){finish();throw err}
 }
 requestAnimationFrame(step)
}
function checkSoul(area,pos){
 const soul=area.soul;
 const near=soul&&Math.hypot(pos.x-soul.x,pos.z-soul.z)<47;
 if(!near){
  if(fieldActions.dataset.kind==='soul')clearActions();
  area.offered=false;
  return
 }
 if(area.offered||p.hp<=0)return;
 area.offered=true;
 const name=soul.kind==='baku'?MistBaku.spec.name:MistBeasts.roster[soul.kind].name;
 offer(name+'の魂',[['再戦する',()=>{
  if(area.soul?.key!==soul.key||interior?.vault?.area!==area)return;
  area.soul=null;
  const z=pos.z<245?327:139;
  spawn(true,{kind:soul.kind,forestId:soul.key,room:0,...RootVault.inBattle({x:512,z}),born:.75})
 }],['見送る',()=>{}]]);
 fieldActions.dataset.kind='soul'
}
function visitForest(id,from){
 if(fieldActions.dataset.kind==='soul')clearActions();
 const old=interior?.vault?.area;
 if(old){old.monsters=monsters;old.drops=drops}
 const visited=run.trail||run.forest;
 const area=visited.get(id)||Woodland.area(id);
 entryStudy.setup(area);
 visited.set(id,area);
 area.objects.forEach((o,i)=>{o.used=!!forestRecord().used[o.key??(id+'-'+i)]});
 const floor=RootVault.create(area),pos=area.landing(from);
 interior={name:area.name,vault:floor,gates:[]};
 floor.arrive(pos);
 if(id===21&&!profile.cloudDragon)area.zoom=1.42;
 Object.assign(p,RootVault.inBattle(pos),{inv:1,melee:0,charge:null,dodge:0,dash:0,slashPose:0,kx:0,kz:0,h:0,vy:0});
 monsters=area.monsters||[];drops=area.drops;area.offered=false;
 if(run.trail){
  run.wave=id===13?4:1;
  area.refresh(daylight.dayIndex,forestRecord().defeated,!!profile.rootStory.mistClear,monsters);
  meetTrailEnemies(area,pos)
 }else populateForest(area);
 shots=[];effects=[];particles=[];floaters=[];buddy=null;art.ring=null;
 syncBgm();
 $('villageEnter').hidden=true;notice('',0);hud()
}
function clearExploration(){
 interior=null;buddy=null;$('villageEnter').hidden=true;
 document.body.classList.remove('indoors','vault','woodland','storyVault');
 const btn=$('villageEnter');
 btn.removeAttribute('aria-label');delete btn.dataset.kind;
 btn.style.removeProperty('--foot-x');btn.style.removeProperty('--foot-y')
}
function leaveForest(north){
 profile.forestHeal=p.heal;
 const first=north&&!clearedGlade();
 if(first){
  profile.fieldClears[0][0]=true;profile.clears[0]++;
  profile.moonTrail=true;profile.lint+=5;giveAshXp(17);earnSailXp(17)
 }
 const team=forestParty();
 save();
 return blackout(()=>{
  clearExploration();openMap(0,north?'cleared':'mission0');
  Object.assign(p,team);
  if(first)notice('月見の丘への道が開いた！',3);
  hud()
 })
}
function markForestObject(area,o){
 o.used=true;forestRecord().used[area.id+'-'+area.objects.indexOf(o)]=true;play('coin');
 if(o.type==='stone')found(area.sealed()?'石碑に光が宿った　あと一つ':'北の道が開いた！');
}
function forestAction(area,o){
 if(!o||changingScene||run.done||p.hp<=0)return;
 const danger=monsters.some(e=>e.hp>0);
 if(o.gate&&run.trail){
  if(o.dir==='N'&&monsters.some(e=>e.boss&&e.hp>0)){
   return notice(area.id===12?'霧笛の獅子が道を塞いでいる':'大獏が道を塞いでいる',1)
  }
  if(o.to===17)return profile.rootStory.mistClear?blackout(()=>woods.backFromMist(true)):report(true);
  if(!o.to)return blackout(()=>woods.backFromMist(false));
  return blackout(()=>visitForest(o.to,area.id))
 }
 if(o.gate){
  if(o.to===0&&Woodland.isHeartwood(area.id)){
   profile.forestHeal=p.heal;
   const team=forestParty();
   return blackout(()=>{enterKingdom('mission1');Object.assign(p,team);hud()})
  }
  if(o.to===0)return leaveForest(false);
  if(o.to===10){
   if(danger)return notice('森の主を倒そう',1.5);
   return leaveForest(true)
  }
  if(o.dir==='N'&&area.sealed())return notice('左右の石碑に触れよう',2);
  blackout(()=>visitForest(o.to,area.id));return
 }
 if(o.used)return;
 if(o.type==='stone'&&area.startWave){
  const group=area.startWave(o);
  if(!group.length)return;
  $('villageEnter').hidden=true;
  play('coin');
  group.forEach(({kind,x,z,forestId},i)=>spawn(false,{kind,forestId,room:0,...RootVault.inBattle({x,z}),born:.55+i*.1}));
  return
 }
 if(o.type==='chest'){
  const blocked=danger||area.pending;
  const loot=Woodland.openChest(o,forestRecord().used,blocked,profile,p,grantMaterial);
  if(blocked)return notice('周りの魔物を倒そう',1.5);
  if(!loot)return;
  if(run.forest)profile.forestHeal=p.heal;
  save();play('coin');found(loot)
 }else{
  markForestObject(area,o);
  if(o.type==='mirror'||o.type==='spring'){restAtRecoveryPoint();recoveryLight()}
 }
 $('villageEnter').hidden=true;hud()
}
function tickForest(dt,floor,pos){
 const a=floor.area;
 if(!run.trail&&a.day!==daylight.dayIndex)populateForest(a);
 a.time+=dt;
 const clearedStone=a.finishWave?.(monsters);
 if(clearedStone)markForestObject(a,clearedStone);
 if(a.id===21){
  const king=monsters.find(e=>e.hp>0&&e.kind==='amberKing');
  const rolling=king?.action==='pinball'&&(king.prepare>0||king.bounces>0);
  const span=king?pos.z-RootVault.onFloor(king).z+212:0;
  const fit=king?clamp(720/Math.max(1,span),1.42,RootVault.zoom):
   profile.cloudDragon?RootVault.zoom:clamp(720/(pos.z+118),1.42,RootVault.zoom);
  const zoom=a.zoom??RootVault.zoom;
  a.zoom=zoom+((rolling?1.42:fit)-zoom)*(1-Math.exp(-dt*5))
 }
 if(run.trail){
  if(a.pending||a.day!==daylight.dayIndex)meetTrailEnemies(a,pos);
 }
 if(run.trail||a.id===21)checkSoul(a,pos);
 // Only deliberate outward motion crosses an edge.
 if(!p.h&&!p.dodge&&!p.dash){
  const g=a.crossing(pos,...readInput());
  if(g)forestAction(a,g)
 }
}
function enterPassage(){
 return blackout(()=>{
  woods.leave();
  enterVault(1,true);
  sceneCaption(interior.name,'地下一階')
 })
}
function returnFromPassage(complete){
 if(changingScene||!run?.storyVault||run.done)return;
 return blackout(()=>{
  // Settle the exploration without awarding a field mission clear.
  run.done=true;
  // The passage credits loot at pickup.
  giveAshXp(run.xp-run.absorbed);earnSailXp(run.xp);
  clearExploration();openVillage();
  if(complete)woods.go(7,310);
  else woods.go(1,1390)
 })
}
function passageExit(defeated=false){
 modal('<h2>'+(defeated?'力尽きた…':'木霊の木道に戻りますか？')+'</h2><p>木道に戻ると、次の探索は地下1階からです。</p>'+
  (defeated?'<button id="restartVault">この階の入口から再挑戦</button>':'')+
  '<button id="leaveVault">木霊の木道へ戻る</button>'+
  (defeated?'':'<button id="cancel">探索を続ける</button>'),assets[interior.vault.art]);
 if(defeated)button('restartVault',()=>blackout(()=>{
  restoreTeam();travelVault(interior.vault.level)
 }));
 else button('cancel',close);
 button('leaveVault',()=>returnFromPassage(false))
}
function enterVault(level=1,story=false){
 const floor=RootVault.floor(level);
 interior={name:floor.name,vault:floor,gates:[]};
 document.body.classList.add('indoors','vault');
 prepareBattle(0,0,0,false);
 run.storyVault=story;document.body.classList.toggle('storyVault',story);
 run.toSpawn=0;run.spawnQueue=[];buddy=null;art.ring=null;
 Object.assign(p,RootVault.inBattle({x:floor.start,z:floor.startZ}));
 $('villageEnter').hidden=true;hud();vaultHint(floor);syncBgm()
}
function vaultHint(floor){
 if(floor.shrine&&!floor.shrine.open)notice('左右の守り手を倒し、二つの星を灯そう',4);
 else notice('',0)
}
function travelVault(level){
 const current=interior.vault;
 run.floors??={};
 run.floors[current.level]=current;
 const saved=run.floors[level];
 const floor=saved||RootVault.floor(level);
 const pos=level>=current.level?{x:floor.start,z:floor.startZ}:floor.stairs[1];
 interior.name=floor.name;interior.vault=floor;floor.arrive(pos);
 monsters=[];drops=[];particles=[];buddy=null;shots=[];effects=[];floaters=[];art.ring=null;
 Object.assign(p,RootVault.inBattle(pos),{inv:1,melee:0,charge:null,dodge:0,kx:0,kz:0,h:0,vy:0});
 $('villageEnter').hidden=true;close();hud();vaultHint(floor)
}
function leaveVault(){
 if(parent!==window)parent.postMessage('leaveRootVault',location.origin);
 else location.assign('../debug.html')
}
let stairWalk=null;
async function walkStairs(stair,target){
 if(changingScene||stairWalk)return;
 const start={x:p.x,z:p.z},end=RootVault.inBattle(stair);
 const descending=target>interior.vault.level;
 paused=changingScene=true;resetInput();$('villageEnter').hidden=true;
 p.melee=p.h=p.vy=p.dodge=p.slashPose=0;p.charge=null;
 p.dir=end.x>=p.x?1:-1;
 const begin=performance.now();
 stairWalk={depth:0};
 try{
  await new Promise(resolve=>{
   function walk(now){
    const u=clamp((now-begin)/550,0,1);
    p.x=start.x+(end.x-start.x)*u;p.z=start.z+(end.z-start.z)*u;
    p.phase=u*13;p.speed=210;stairWalk.depth=descending?u*u:0;
    if(u<1)requestAnimationFrame(walk);else resolve()
   }
   requestAnimationFrame(walk)
  })
 }finally{changingScene=false;p.speed=0}
 try{
  await blackout(()=>{stairWalk=null;travelVault(target)});
  sceneCaption(interior.name,'地下'+['','一','二','三','四'][target]+'階')
 }finally{stairWalk=null}
}
function useVaultStairs(defeated=false){
 const floor=interior.vault,pos=RootVault.onFloor(p);
 if(floor.area){
  if(defeated){if(!run.trail)profile.forestHeal=p.heal;$('villageEnter').hidden=true;return report(false)}
  const action=CloudDragon.action(profile,floor.area,pos,monsters);
  if(action)return touchAmber(floor,action);
  const object=floor.area.near(pos);
  if(object&&!object.gate)forestAction(floor.area,object);return
 }
 const stair=floor.near(pos);
 if(!defeated&&floor.shrine?.near(pos)){
  const reward=floor.shrine.ignite(pos,monsters);
  if(!reward)return notice('この部屋の守り手を倒そう',2);
  p.heal++;play('coin');
  if(reward==='chest'){profile.lint+=40;found('◆ 40 リント　回復薬 ×1')}
  else found(floor.shrine.open?'北の封印が解けた！　回復薬 ×1':'星が灯った　あと一つ！　回復薬 ×1');
  $('villageEnter').hidden=true;hud();return
 }
 if(!defeated&&floor.shrine&&stair===floor.stairs[1]&&monsters.some(e=>e.room===0&&e.hp>0))return notice('最後の守り手を倒そう',2);
 if(!defeated&&floor.roots?.open(pos)){
  profile.lint+=60;p.heal+=2;play('coin');found('◆ 60 リント　回復薬 ×2');
  $('villageEnter').hidden=true;hud();return
 }
 if(!stair&&!defeated)return;
 const down=stair===floor.stairs[1],target=floor.level+(down?1:-1),travel=!defeated&&target>=1&&target<=RootVault.lastLevel;
 if(travel)return walkStairs(stair,target);
 if(run.storyVault){
  if(defeated||!down)return passageExit(defeated);
  if(!floor.shrine.open)return notice('二つの星を灯そう',2);
  return returnFromPassage(true)
 }
 const title=defeated?'力尽きた…':down?'地下四階の最深部に到達！':'探索を終えますか？';
 const stats='地下'+floor.level+'階';
 modal('<h2>'+title+'</h2><p>'+stats+'</p>'+
  (defeated||down?'<button id="restartVault">この階の入口からやり直す</button>':'')+
  '<button id="leaveVault">探索を終えてシーン選択へ</button>'+
  (defeated?'':'<button id="cancel">探索を続ける</button>'),assets[floor.art]);
 if(defeated||down)button('restartVault',()=>{close();blackout(()=>enterVault(floor.level))});
 if(!defeated)button('cancel',close);
 button('leaveVault',leaveVault)
}
function exploreVault(dt,m){
 const floor=interior.vault;
 floor.explore(dt,p,m,spot=>spawn(false,spot),floor.area&&monsters.find(e=>e.boss));
 const pos=RootVault.onFloor(p),roots=floor.roots;
 if(roots){
  roots.tick(dt,pos,floor.room>=0&&monsters.some(e=>e.room===floor.room&&e.hp>0&&!e.born),(point,inside)=>{
   const origin=RootVault.inBattle(point);
   play('hit');shake=Math.max(shake,5);
   if(p.h<36&&inside(pos))hurt(16,origin.x,origin.z);
   for(const e of monsters){
    if(!e.born&&e.hp>0&&inside(RootVault.onFloor(e)))damage(e,65,true,{dir:e.x<origin.x?-1:1,originZ:origin.z})
   }
  })
 }
 if(floor.area){tickForest(dt,floor,pos);if(changingScene||paused||run.done)return}
 const seal=CloudDragon.action(profile,floor.area,pos,monsters);
 const stair=seal?CloudDragon.seal:floor.area?floor.area.near(pos):roots?.near(pos)||floor.shrine?.near(pos)||floor.near(pos),btn=$('villageEnter');
 btn.hidden=!stair||!!stair.gate;
 if(stair&&!stair.gate){
  const label=stair===floor.stairs[1]?(floor.level===RootVault.lastLevel?(run.storyVault?'沈んだ倉庫へ':'最深部を調べる'):'▼ 地下'+(floor.level+1)+'階へ'):
   stair===floor.stairs[0]?(floor.level===1?(run.storyVault?'木霊の木道へ':'探索を終える'):'▲ 地下'+(floor.level-1)+'階へ'):stair.name;
  const {left,top}=floor.view();
  interactionBubble(label,((stair.x??pos.x)-left)*battleZoom()+(seal?255:0),((stair.z??pos.z)-top)*battleZoom()-120)

 }
}
function battleZoom(){return interior?.vault?.area?.zoom??RootVault.zoom}
function drawVault(list,sh){
 const floor=interior.vault,{left,top}=floor.view(),k=RootVault.scale;
 cam=left/k;vaultTop=top/k;
 if(floor.area?.id===21&&!profile.cloudDragon&&!cloudScene?.broken){
  const {x,z}=CloudDragon.seal;
  list.push({z:(z-17)/k,fn:()=>{c.save();c.scale(1/k,1/k);CloudDragon.amber(c,A.cloudAmber,x-left,z-top,t);c.restore()}})
 }
 const actors=list.map(o=>({x:o.x,z:o.z*k,fn:o.fn}));
 function paint(o){
  c.save();
  const perspective=floor.area?.study?.perspective;
  if(perspective&&o.x!=null){
   const [far,near,min,max]=perspective,size=min+(max-min)*clamp((o.z-far)/(near-far),0,1);
   c.translate(o.x*k,o.z);c.scale(size,size);c.translate(-o.x*k,-o.z)
  }
  c.translate(left,top);c.scale(k,k);o.fn();c.restore()
 }
 c.save();c.translate(sh,sh*.3);
 if(floor.area)Woodland.draw(c,A,floor.area,{left,top},RootVault.onFloor(p),actors,paint,t,daylight,landLight,light);
 else floor.draw(c,A,RootVault.onFloor(p),actors,paint,t);
 c.scale(battleZoom()*k,battleZoom()*k);drawBattleEffects();c.restore()
}
function exitInterior(){
 interior=null;document.body.classList.remove('indoors');resetInput();buddy=null;p.z=TOWN_FOOT;p.x=1170;p.speed=0;cam=p.x-W/2;leafSpot='guild';close();hud()
}
function takeSeat(scene){
 const room=interior;
 paused=true;resetInput();room.seated=true;
 const seat=room.gates.find(g=>g.kind==='seat');
 p.x=seat.x;p.z=seat.z;p.speed=0;p.dir=-1;$('villageEnter').hidden=true;
 scene(()=>{room.seated=false;buddy=null;close();hud()})
}
const activeGates=()=>inTree?TreeKingdom.gates:mode==='village'?(interior?.gates??villageGates):field===0&&clearedGlade()&&!mp.paired?[...fieldGates[0],hillGate]:fieldGates[field];
const nearestVillageGate=()=>{
 if(debugScene==='leafStudy')return null;
 if(leafPlaza){
  const g=leafPlaza.near();
  if(!g)return null;
  if(g.kind==='south'||g.kind==='north'){
   if(mpGuest())return null;
   const north=g.kind==='north';
   return {...g,name:north?'北口から出る':'南口から出る',use:()=>walkExit(north?1:-1)}
  }
  return {...villageGates.find(a=>a.kind===g.kind),...g}
 }
 const nearby=()=>activeGates().find(g=>!isWalkExit(g)&&Math.hypot(g.x-p.x,interior?.paths?g.z-p.z:0)<98);
 if(interior)return nearby();
 return woods.live()?woods.near():nearby()
};
const isWalkExit=g=>['exit','hillExit','door'].includes(g.kind);
function interactionBubble(label,x,y){
 const btn=$('villageEnter'),scale=Math.min(innerWidth/W,innerHeight/H);
 const u=innerWidth/2+(x-W/2)*scale,v=innerHeight/2+(y-H/2)*scale;
 const side=Math.min(innerWidth*.24,116);
 btn.hidden=false;
 hudText(btn,label);
 if(btn.getAttribute('aria-label')!==label)btn.setAttribute('aria-label',label);
 btn.style.setProperty('--foot-x',clamp(u,side,innerWidth-side)+'px');
 btn.style.setProperty('--foot-y',clamp(innerHeight-v,56,innerHeight-96)+'px')
}
function walkExit(dir){
 if(woods.live())return woods.cross(dir);
 if(dir<0){
  const door=activeGates().find(isWalkExit);
  if(door?.use)return door.use()
 }
 if(!interior&&!mpGuest())return blackout(()=>leaveLeaf(dir>0))
}
let villageNPCs=[],villageRigs=[],rineRig;
function cycleStudyHour(){
 const h=daylight.hour;
 skyClock.restore(daylight.dayIndex*24+(h<6||h>=19?9:h<16?17.55:21))
}
let leafPlaza=null,leafCache,leafLoading,leafSpot,leafFailed=false;
const mainPlaza=()=>mode==='village'&&!interior&&!woods.live()&&debugScene!=='leafStudy'&&!leafFailed;
function loadPlaza(){
 if(leafPlaza)return null;
 if(leafCache){
  leafPlaza=leafCache;leafPlaza.enter(p,leafSpot);buddy=null;cam=0;
  return null
 }
 return leafLoading??=createPlaza().then(study=>{
  leafCache=study;
  if(mainPlaza())loadPlaza()
 }).catch(error=>{
  leafFailed=true;console.warn('Leaf plaza unavailable',error)
 })
}
async function createPlaza(){
 const {square}=await import('./leaf-square.mjs?v=guild4');
 function paintActor(ctx,i,x,y,k,dir,side,time,speed){
  if(i===-3){
   const a=mp.remote;
   R.draw(ctx,rig,{x,y,dir,scale:.249*k,phase:a.phase,mode:AshWalk.mode(a.speed),speed:a.speed,idleTime:time});
   drawPartyTag(x,y-105*k,mp.role==='host'?'2P':'1P');return
  }
  if(i===-2)return drawSail(ctx,A.sailRig,A.sailLimbs,A.sailHands,x,y,.249*k*sailTownScale/.41,dir,time,buddy.phase,false,false,0,buddy.speed,false,SailSkin,false,profile);
  const ash=i===-1,costume=ash?rig:villageRigs[i];
  if(!costume)return;
  const pose={x,y,dir,scale:(ash?.249:.19)*k,phase:ash?p.phase:i===2?time*.82:i*.36,
   mode:AshWalk.mode(ash?p.speed:speed),speed:ash?p.speed:speed,idleTime:time};
  if(ash)cloudCompanion(x,y,.61*k,true);
  SceneLight.actor(ctx,x,y,{...fieldLight(x,y),day:daylight.day,side,dark:.025+.23*(1-daylight.day),stretch:.42,compact:!ash},
   layer=>ash&&angleViews?AshAngles.draw(layer,angleViews,{...pose,depth:p.depth||0,clock:time}):R.draw(layer,costume,pose))
  if(ash)cloudCompanion(x,y,.61*k);
  if(ash&&mp.paired)drawPartyTag(x,y-105*k,mp.role==='host'?'1P':'2P')
 }
 return square({mk,load,paintActor})
}
async function startLeafStudy(){
 const study=await createPlaza();
 study.enter(p);
 leafPlaza=study;
 const controls=document.createElement('div');
 controls.style.cssText='position:fixed;bottom:3%;right:2%;z-index:4;display:flex;gap:6px';
 const add=(label,fn)=>{
  const button=document.createElement('button');
  button.style.cssText='font:bold clamp(12px,2.1vh,17px) serif;padding:.6em .95em;border:1px solid #ebd09891;border-radius:2em;background:#152326dc;color:#fff2ce;box-shadow:0 2px 8px #140a0844';
  button.textContent=label;button.onclick=fn;controls.append(button);return button
 };
 add('昼・夕・夜',cycleStudyHour);
 let saved;
 const compare=add('元の村と比較',()=>{
  resetInput();
  if(leafPlaza){
   saved={x:p.x,z:p.z};p.x=clamp(900+p.x,56,TOWN_W-56);p.z=TOWN_FOOT;
   cam=clamp(p.x-W*.5,0,TOWN_W-W);leafPlaza=null;compare.textContent='立体広場へ'
  }else{
   Object.assign(p,saved);leafPlaza=study;compare.textContent='元の村と比較'
  }
 });
 document.body.append(controls);
 $('online').style.display='none';
 notice('リーフ村　・　中央の階段で上の通りへ',2.5)
}
function updateVillage(dt){
 const motion=movement(),old=p.x;
 if(leafPlaza){
  if(angleViews)AshAngles.face(p,motion.x,motion.z);
  leafPlaza.tick(dt,motion,walkPlayer);
  const near=nearestVillageGate(),btn=$('villageEnter');
  btn.hidden=!near||!fieldActions.hidden;
  if(!btn.hidden){
   const [x,y]=leafPlaza.projectGate(near);
   interactionBubble(near.use?near.name:near.name+'に入る',x,y);
   if(near.use&&Math.abs(p.x)>=960&&motion.x*p.x>0)near.use()
  }
  return
 }
 if(interior?.paths){
  walkField(dt,motion,1,interior.paths);
  for(const gate of interior.gates){
   if(isWalkExit(gate)&&Math.hypot(p.x-gate.x,p.z-gate.z)<55)return gate.use()
  }
 }else{
  const last=laneWidth()-56,next=clamp(old+motion.x*motion.v*dt,56,last);
  p.x=next;p.z=TOWN_FOOT;
  if(debugScene!=='leafStudy'&&old!==next&&(next===56||next===last)){
   walkExit(next===56?-1:1);
   if(changingScene||mode!=='village'||p.x!==next)return
  }
  if(Math.abs(motion.x)>.15)p.dir=Math.sign(motion.x);
  walkPlayer(dt,motion,Math.abs(p.x-old));
 }
 const target=clamp(p.x-W*.5,0,laneWidth()-W);cam+=(target-cam)*Math.min(1,dt*9);
 if(!interior)for(const a of villageNPCs){
  if(a.wait>0){a.wait-=dt;continue}
  a.x+=a.dir*a.speed*dt;a.phase+=dt*a.speed/110;
  if(a.x<a.min||a.x>a.max){a.x=clamp(a.x,a.min,a.max);a.dir*=-1;a.wait=.7+a.id*.22}
 }
 if(interior?.summit&&Math.hypot(p.x-interior.summit.x,p.z-interior.summit.z)>35)clearActions();
 if(interior?.summit&&old<interior.summit.x&&p.x>=interior.summit.x&&Math.abs(p.z-interior.summit.z)<55&&!profile.sawMoon){
  atSummit();return
 }
 const near=nearestVillageGate(),btn=$('villageEnter');
 if(fieldActions.dataset.kind==='board'&&(!near||Math.abs(p.x-Number(fieldActions.dataset.x))>45))clearActions();
 btn.hidden=!near||!fieldActions.hidden;
 if(!btn.hidden)interactionBubble(near.use||near.key?near.name:near.name+'に入る',interior?.screenX?.(near.x)??near.x-cam,near.bubbleY??388)
}
function enterVillageGate(){if(paused)return;if(interior?.vault)return useVaultStairs();if(mode!=='village')return;const near=nearestVillageGate();if(near){$('villageEnter').hidden=true;unlock();if(near.use)return near.use();if(near.key)return woods.use(near.key);gate(near)}}
var skillFan;
function resetInput(){skillFan?.cancel();contacts.length=0;hitstop=0;walking=false;footAudio();keys.clear();input.attack=input.dodge=input.jump=input.slash=false;stick=null;input.x=input.z=0;$('base').style.display='none'}
function notice(s,sec=2){$('notice').textContent=s;noticeTime=sec}
const road=moonRoad(profile,save,resetInput,()=>skyClock.read());
// The forest is another set of streets in the village renderer.
const woods=(()=>{
const scenes={
 n:[
 ['紙すき職人 トワ','こんのぉぉぉ！！',,,, 'hammer'],
 ['アッシュ','ひゃっ！',,'shock','shock'],
 ['セイル','……ありゃあ、何してんだ？',,'think'],
 ['トワ','動けっつってんのよ！！',,,, 'wheel'],
 ['セイル','……おい、姉ちゃん。',,'worry',,'wheel'],
 ['トワ','ああん！？',,,, 'wheel'],
 ['セイル','水、流れてねえぞ。',,'normal',,'wheel'],
 ['トワ','知ってるわよ！！！！',,,, 'retort'],
 ['トワ','はぁ〜……。もう七日よ、七日。',,,, 'sink'],
 ['アッシュ','あの……ここ、紙を作ってるお店ですよね？',,'tilt'],
 'トワ|作ってた、ね。……どのくらい要るんだい？',
 ['アッシュ','ええと、これくらいの……',,'spread'],
 ['アッシュ','何万倍？',,'tilt','shock'],
 ['セイル','俺に聞くな。',,'worry'],
 'トワ|……ふふっ。向こう岸まで干しても、足りないね。',
 ['トワ','昔はね、春になると、川いっぱいに大樹の皮が流れてきたんだ。',,,, 'memory'],
 ['トワ','朝から水車が回ってさ。夕方には、町じゅう真っ白。',,,, 'memory'],
 ['トワ','干した紙の下でかくれんぼして、よく叱られたっけ。',,,, 'memory'],
 ['トワ','……昔ならね、作れたかもしれないわね。',,,, 'memory'],
 'アッシュ|その皮、誰が流してくれるんですか？',
 'トワ|上流のモクレンにいる森の姫、リネさ。今年は皮どころか、水まで来やしない。',
 ['アッシュ','じゃあ、会いに行こう。リネさんも困ってるかもしれない。',,'nod'],
 ['セイル','右の三叉路から霧笛の街道だ。橋の向こうじゃ魔物も出るぞ。',,'grin']],
 mistEcho:[
 ['アッシュ','……セイル、ちょっと静かにして。',,'tilt','think'],
 ['セイル','俺ぁ、さっきから息まで止めてるぜ。',,'worry'],
 ['アッシュ','あの子、最後に鼻を上げて、プオーッて吹いたでしょ。',,'nod'],
 ['アッシュ','そしたら、木の上で鐘が二度。お返事みたいに。',,'tilt'],
 ['セイル','……お嬢。片っぽの耳、ここの板にくっつけてみな。',,'think'],
 ['アッシュ','ごうごういってる……。川、からっぽなのに。',,'shock','worry'],
 ['セイル','下を流れてやがる。こいつは、ずいぶんな水の量だぞ。',,'worry'],
 ['アッシュ','上の人たち、知ってるかな。急ごう、モクレンへ！',,'nod']],
 warning:[
 'リネ|……ええ。あの霧笛が聞こえたら、私が鐘を鳴らすの。',
 'リネ|先週も、あの子が真っ先に気づいてくれた。私が鐘を二度鳴らしたときには、もう階段が川になってた。',
 ['アッシュ','みんな、上まで登れたの？',,'tilt'],
 'リネ|うん。最後のひとりは、あの子が鼻で持ち上げてくれたの。',
 ['セイル','……あの鼻でか。そいつは、ちっとばかり礼を言いそびれたな。',,'kind'],
 'リネ|でも、今朝からまた根っこが震えてる。耳を当ててみて。'],
 P:['森の姫 リネ|斧を置いて。……この子、今は足音だけでも痛がるの。',
 ['セイル','そいつは悪かった。……おい、根っこに、ずいぶん古い杭が打ってあるぞ。',undefined,'angry'],
 'リネ|おばあさまの作った堰よ。先週の大雨で、町が沈みそうで……私、両方閉めたの。もう、開かない。',
 'アッシュ|水、どこにたまってるの？',
 'リネ|わからない。根の中は真っ暗で、入った子たちも同じ出口に戻ってくる。',
 ['セイル','地図なら任せな。……で、どっから潜る？',undefined,'grin'],
 'リネ|鐘を聞いた木道に、古い扉があったでしょう？',
 ['アッシュ','あっ、木の幹についてた、あの扉？',,'tilt'],
 'リネ|うん。手、出して。……これ、抜け道の鍵。',
 'リネ|あそこから、根の迷宮の地下に降りられるの。地下四階の祭殿を抜けると、沈んだ倉庫があるわ。水門の鍵は、そこよ。',
 ['アッシュ','私もひとつ、試したいことがあるんだ。セイル、地図の端っこ、ちょっとちょうだい。',undefined,'offer']],
 B:['アッシュ|お舟を折って、ここに浮かべて……あ、動いた！',
 ['セイル','左の水路で一回くるり。右でまた一回。……おい、戻ってきちまったぞ。',undefined,'shock'],
 'アッシュ|おかえり！　……あれ？　舟の底、真っ黒だ。',
 '水路のメモ|舟底に煤で文字が写っている。「西をひらき、東をひらけ」。舟が一周する間だけ、古い歯車が動き出す。'],
 G:['アッシュ|あの子、ずっと両手で水を押さえてたんだ。爪の間まで、泥だらけ。',
 'リネ|……番人。ごめんね。もう、離していいよ。',
 ['セイル','お嬢、さっきの舟だ。ほら、今度はまっすぐ流れてくぜ。',undefined,'kind']],
 spring:['リネ|町へ戻ったら、あの子に伝えて。来年の春も皮を流すからって。',
 'アッシュ|リネが自分で言ったら？　お舟に乗せて。',
 'リネ|……手紙なんて、書いたことない。',
 'アッシュ|一行でいいよ。あとはね、こうして角と角を合わせるの。',
 '水鏡の泉|「水をとめたのは、わたしです。」小さな舟が、先に町へ下っていった。',
 ['セイル','じゃ、俺たちはこのでっかい樹皮を運ぶか。……お嬢、そっち持ってくれ。地図が見えねえ。',undefined,'worry']],
 end:['トワ|おかえり。水車の音、聞こえる？　さっきね、樹皮より先に手紙が着いたよ。',
 'アッシュ|返事、書く？',
 'トワ|もう書いた。「町を守ってくれて、ありがとう」って。だけど川は逆には流れないでしょ？',
 ['アッシュ','じゃあ、今度は飛ぶものを折ろう！',undefined,'joy'],
 '紙すきの町　翌朝|干し場いっぱいの白い紙。その上を、手紙の鶴が一羽、森へ飛んでいった。',
 ['セイル','さあ、月までの一枚だ。……どうした、お嬢。折らねえのか？',undefined,'worry'],
 'アッシュ|向こうの端まで、歩いて何分かかると思う？',
 ['セイル','……こいつぁ、地図が要るな。',undefined,'think'],
 'アッシュ|ふふっ。ね、風の強いところなら、あっちの端、持ち上げてくれないかな？',
 ['セイル','西の岬に、年がら年中、洗濯物が空を飛んでる港があるぜ。',undefined,'grin'],
 '森の姫と水の地図　了|「大樹の紙」を手に入れた。次の行き先は、風待ちの港。'+(true?'　古木 ×5、青水晶 ×2 を冒険の手帳に追加。':'')]
};
 const rooms=[
  ['紙すきの町 ミツマタ','mill',Mitsumata.gates],
  ['木霊の木道','mist',[[120,'西','三叉路'],[620,'宝','古い宝箱'],[1550,'枝','朽ちた抜け道'],[2110,'東','木上の都']]],
  ['木上の都 モクレン','mokuren',Mokuren.gates],
  ['根の迷宮・根の回廊','forestAlt',[[130,'西','木上の都'],[740,'下','下層への階段'],[1510,'宝','根元の宝箱'],[2100,'東','水門の扉']]],
  ['双子の堰・中央水路','spring',[[130,'西','根の回廊'],[550,'左','西の堰へ'],[1080,'舟','水路を調べる'],[1620,'右','東の堰へ'],[2100,'東','大樹の心臓']]],
  ['大樹の心臓','crystalAlt',[[130,'西','双子の堰'],[2110,'東','水鏡の泉']]],
  ['水鏡の泉','spring',[[130,'西','大樹の心臓'],[1100,'泉','森の姫 リネ'],[2100,'船','町へ下る舟']]],
  ['根の迷宮・沈んだ倉庫','crystalAlt',[[150,'枝','木霊の木道へ'],[620,'鍵','水門の鍵'],[1310,'宝','漂着した箱'],[2090,'上','根の回廊へ']]],
  ['双子の堰・西の洞穴','forestAlt',[[180,'西堰','西の歯車'],[1200,'宝','古びた箱'],[2100,'中央','中央へ戻る']]],
  ['双子の堰・東の洞穴','crystalAlt',[[140,'中央','中央へ戻る'],[1090,'宝','水晶の箱'],[2050,'東堰','東の歯車']]]
 ];
 const circus=rooms.push(['木の実大サーカス','circus',[
  [115,'戻','ワールドマップへ'],[448,'券','リスの受付'],[770,'的','射的'],[1125,'団','キツネ団長'],[1805,'鼓','森の大太鼓']
 ]])-1;
 const junction=rooms.push(['ミツマタの三叉路','fork',[]])-1;
 const atFork=()=>live()&&room===junction;
 const state=profile.rootStory??={room:0,loot:{},down:{}};
 let room=-1,forestBeads=[],foes=[],axe=0,axeDir=1,smash=null;
 if(state.quest||state.room===2)state.visitedCanopy=true;
 if(state.room===circus){state.room=0;state.x=270}
 const live=()=>room>=0&&mode==='village';
 const laneEnemies={3:['bat','snail'],5:['golem'],7:['hedgehog','bat'],8:['mushroom'],9:['frog','wisp']};
 const danger=()=>live()&&!!laneEnemies[room];
 const sword=document.createElement('button');
 sword.id='rootSword';sword.textContent='斬';sword.hidden=true;document.body.append(sword);
 sword.onpointerdown=e=>{e.stopPropagation();e.preventDefault();strike()};
 let conversation=null;
 function objective(){
  if(state.end||room===circus)return '';
  if(room===0){
   if(state.paper)return '工房のトワに樹皮を届けよう';
   if(state.boss)return '大樹の地図から水鏡の泉へ';
   return state.town?'右端の三叉路から霧笛の街道へ':'月まで届く紙を作るため、工房のトワに聞こう'
  }
  if(state.quest&&!state.key){
   if(room===2)return '左の木霊の木道へ戻り、抜け道の鍵を使おう';
   if(room===1)return '木の幹の扉から根の迷宮・地下1階へ'
  }
  if(room===1)return '川を上って、右の木上の都へ';
  if(room===2)return state.quest?'木霊の木道の扉から根の迷宮へ':'森の姫リネに水車のことを聞こう';
  if(room===3)return state.key?'右の水門の扉を開けよう':'下層への階段から倉庫へ';
  if(room===7)return state.key?'右の階段から根の回廊へ上がろう':'倉庫の左側で水門の鍵を探そう';
  if(room===5)return state.boss?'右へ進んで水鏡の泉へ':'水を押さえている番人を解放しよう';
  if(room===6)return state.paper?'右の舟でミツマタの工房へ':'泉でリネに話しかけよう';
  if(room===8||room===9){
   if(!state.boat||room===9&&!state.west||room===8&&state.west||state.east)return '中央水路に戻ろう';
   return room===8?'西の歯車を回そう':'東の歯車を回そう'
  }
  if(room===4)return !state.boat?'中央で水路を調べよう':!state.west?'左の洞穴から西の堰へ':!state.east?'右の洞穴から東の堰へ':'右の大樹の心臓へ進もう';
  return ''
 }
 let meetingArt,meetingTrack;
 function prepareMeeting(){
  if(state.quest||state.sawRine)return;
  meetingArt??=load('art/rine-meeting.webp').catch(()=>null);
  if(sound)meetingTrack??=fetch('audio/rine-meeting.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
 }
 async function meetRine(pages){
  if(state.sawRine){pages.shift();return}
  const music=bgmNodes.village;
  try{
   prepareMeeting();
   const audio=sound&&ac?Promise.resolve(meetingTrack).then(data=>data&&ac.decodeAudioData(data)).catch(()=>null):null;
   const [art,track]=await Promise.all([Promise.race([meetingArt,delay(4500)]),Promise.race([audio,delay(1200)])]);
   if(!art)return;
   if(music)bgmFade(music,.012,.3);
   await RineMeeting.play(art,daylight,ac,sound&&track);
   pages.shift();state.sawRine=true;save()
  }catch(error){console.warn('Rine meeting',error)}
  finally{
   meetingArt=meetingTrack=null;
   if(music&&sound&&!document.hidden&&bgmActive==='village')bgmFade(music,bgmTracks.village.level,1)
  }
 }
 function say(lines,fn=()=>{},before){
  const key=near()?.key;
  const person=villageNPCs.find(n=>n.key===key);
  person?.wand?.ready();
  conversation={person,guest:lines===scenes.G};
  if(lines===scenes.n){
   conversation.mill={cam,hits:0};
   cam=1600;
   for(const src of ['art/mill0.webp','art/mill1.webp'])new Image().src=src
  }
  notice('',0);
  paused=true;resetInput();
  const pages=lines.map(l=>Array.isArray(l)?l:l.split('|'));
  road.rootScene(pages,()=>{
   if(conversation.mill)cam=conversation.mill.cam;
   conversation=null;close();fn();save();hud();
   const goal=objective();
   if(goal&&noticeTime<=0)notice(goal,4)
  },before?()=>before(pages):undefined)
 }
 function settleBeads(){
  if(forestBeads.length){giveAshXp(forestBeads.length);forestBeads=[];save()}
 }
 function leave(){
  settleBeads();
  room=-1;sword.hidden=true;document.body.classList.remove('inRoots');$('online').hidden=false;buddy=null;
 }
 function go(n,x=270){
  settleBeads();
  if(n===2){state.visitedCanopy=true;prepareMeeting()}
  room=n;if(n!==circus&&n!==junction){state.room=n;state.x=x;save()}resetInput();buddy=null;catFriend=null;axe=0;smash=null;
  p.x=x;p.z=TOWN_FOOT;p.dir=x>1400?-1:1;p.melee=p.speed=0;p.inv=1;
  if(n===junction){
   p.x=640;p.z=512;buddy=null;
  }
  cam=clamp(p.x-W/2,0,laneWidth()-W);
  document.body.classList.add('inRoots');$('online').hidden=true;
  villageNPCs=rooms[n][2].filter(g=>['姫','泉','職','弟','兄','宿'].includes(g[1])).map(([x,k],i)=>({
    key:k,rine:k==='姫'||k==='泉',wand:(k==='姫'||k==='泉')?Rine.carry():null,id:({弟:0,兄:0,職:2,宿:3})[k],x:x+58,min:x+58,max:x+58,dir:-1,speed:0,phase:i,wait:1e7,y:616
  }));
  foes=(laneEnemies[n]||[]).map((k,i)=>{
   const boss=k==='golem',x=boss?1310:i?1650:865,hp=boss?350:60;
   return {id:n+'-'+i,k,boss,x,home:x,hp,max:hp,wind:0,cd:0,hit:0}
  }).filter(e=>!state.down[e.id]);
  sword.hidden=!danger();$('villageEnter').hidden=true;hud();notice('',0);
  if(n!==junction)sceneCaption(rooms[n][0])
 }
 function start(){
  const launch=()=>{openVillage();go(0,state.room===0?state.x||270:270)};
  if(state.intro)return launch();
  launch();
  if(state.paperTalk){state.intro=true;save();return}
  // Older saves can have Sail without having seen the map conversation.
  say(road.paperTalk,()=>{state.intro=true;state.paperTalk=true})
 }
 // Completing Rine's request dialogue grants permanent access, including older saves.
 const hasPassageKey=()=>state.quest||state.key;
 function mistLabel(key,label){
  if(key==='宝'&&state.loot[1])return '手紙を読む';
  if(key==='枝')return hasPassageKey()?'根の迷宮・地下1階へ':'抜け道・施錠中';
  return label
 }
 // Only open lane ends change rooms. Locks, stairs and people remain interactive.
 function edge(key){
  if(['西','帰','戻'].includes(key)||room===7&&key==='枝'||room===9&&key==='中央')return -1;
  if(['東','辻','上'].includes(key)||room===8&&key==='中央')return 1;
  return 0
 }
 function cross(dir){
  const target=rooms[room][2].find(([,key])=>edge(key)===dir);
  if(target)use(target[1])
 }
 function near(){
  if(!live())return null;
  const v=rooms[room][2].find(([x,key])=>!edge(key)&&Math.abs(p.x-x)<109);
  return v&&{kind:'root'+room+v[1],x:v[0],name:room===1?mistLabel(v[1],v[2]):v[2],key:v[1]}
 }
 function use(k){
  const hint=m=>notice(m,2.3);
  if(k==='釣'){
   if(!state.boss)return hint('川の水が戻ったら、ここで釣りができそうだ。');
   paused=true;return road.minamo(fishingMenu)
  }
  if(k==='輪')return hint(state.boss?'水車の音が町に響いている。':'水車は止まっている。水路の底が乾いている。');
  if(k==='辻')return blackout(()=>go(junction));
  if(k==='戻')return blackout(()=>enterKingdom('bigTop'));
  if(k==='的')return galleryMenu();
  if(k==='券')return circusCounter();
  if(k==='団')return circusShow();
  if(k==='鼓')return say(['アッシュ|うわっ、おっきい！　これを思いっきり叩いたら……','キツネ団長|去年は木の実がぜんぶ落っこちたよ。リスたちは大喜びさ！']);
  if(k==='帰')return blackout(()=>enterKingdom('paperTown'));
  if(k==='東'){
   const lock=[!state.town&&'トワと話そう',false,!state.quest&&'森の姫と話そう',!state.key&&'下層の倉庫に鍵がある',!state.east&&'二つの堰を開こう',!state.boss&&'番人の泥を落とそう'][room];
   return lock?hint(lock):go(room+1)
  }
  if(k==='西')return room===1?blackout(()=>mistBattle(false,true)):go(room-1,room===3?Mokuren.width-320:1930);
  if(k==='下')return go(7,1920);
  if(k==='上')return go(3,910);
  if(k==='枝')return room===7?go(1,1390):hasPassageKey()?enterPassage():hint('木の幹に古い扉がある。鍵が掛かっている。');
  if(k==='左')return go(8,1920);
  if(k==='右')return go(9,310);
  if(k==='中央')return go(4,room===8?720:1460);
  if(k==='宿'){
   modal('<h2>木の実の宿</h2><p>翌朝まで泊まって体力とインクを全快しますか？</p><button id="stayNight">泊まる</button><button id="cancel">戻る</button>');
   button('cancel',close);
   button('stayNight',()=>blackout(()=>{
    close();restAtRecoveryPoint();skyClock.nextMorning();daylight=skyClock.read()
   }).then(()=>WorldTime.flashDate($('clock'))));
   return
  }
  if(k==='宝'){
   if(room===1){
    for(const src of ['art/letter-seal.webp','art/letter-open.webp'])new Image().src=src;
    const first=!state.loot[1];
    if(first){
     state.loot[1]=true;delete $('villageEnter').dataset.kind;profile.lint+=25;recoverParty(remedies.herb.hp);save()
    }
    const pages=[
     ['アッシュ','……鐘が、ふたつ。',,'tilt',,'seal'],
     ['アッシュ','鐘が二度鳴ったら、\n子どもたちを高い枝へ。',,'shock',,'letter']
    ];
    if(first){
     pages.unshift('古い宝箱|25リントと薬草を見つけた。蓋の裏に、濡れた手紙が一通。');
     if(state.mistEcho&&!state.quest)pages.push(['アッシュ','セイル……さっき、何回鳴った？',,'unsure'],
      ['セイル','……二度だ。',,'worry']);
     pages.push(
      ['セイル','見ろ。あんな高い枝に、川藻が引っかかってる。',,'shock'],
      ['アッシュ','あそこまで、水が……？',,'shock'])
    }
    return say(pages)
   }
   if(state.loot[room])return hint('空の宝箱');
   state.loot[room]=true;profile.lint+=25;recoverParty(remedies.herb.hp);save();

   return found('◆ 25 リント')
  }
  if(k==='鍵'){
   if(state.key)return hint('水門の鍵はもう持っている。');
   state.key=true;save();found('水門の鍵を入手！');return hint('右の階段から根の回廊へ')
  }
  if(k==='舟')return say(scenes.B,()=>state.boat=true);
  if(k==='西堰'||k==='東堰'){
   if(!state.boat)return hint('歯車が固い。中央の水路を見てみよう');
   if(k==='東堰'&&!state.west)return hint('西の歯車が引っかかっている');
   state[k==='東堰'?'east':'west']=true;save();return hint('堰が上がった！　中央水路へ戻ろう')
  }
  if(k==='船')return state.paper?go(0,Mitsumata.workshop):hint('リネに話しかけよう');
  if(k==='職'&&!state.town)return say(scenes.n,()=>state.town=true);
  if(k==='職'&&state.paper&&!state.end)return say(scenes.end,()=>{
   state.end=true;if(!profile.waterGift){profile.waterGift=true;profile.forest+=5;profile.crystal+=2}
  });
  if(k==='職')return say([state.end?'トワ|今朝は舟が三つも来たよ。最後の一艘には「また明日」って。':'トワ|水車さえ回れば、町じゅうのすき枠を並べてみせるよ。']);
  if(k==='姫'&&!state.quest){
   const lines=scenes.P.slice();
   if(state.mistEcho){
    const question=state.loot[1]?'木道の箱の手紙、読んだよ。さっきの鐘、リネが鳴らしたの？':'霧笛のあと、鐘が二度聞こえたよ。リネが鳴らしたの？';
    lines.splice(1,1,['セイル','おっと。……そっと、だな。',,'worry'],['アッシュ',question,,'tilt'],...scenes.warning,
     ['セイル','木道の下と同じ音だ。……おい、この根っこの古い杭は？',,'think'])
   }
   return say(lines,()=>{
    state.quest=true;
    notice('抜け道の鍵を受け取った！　左の木霊の木道へ',4)
   },meetRine)
  }
  if(k==='泉'&&!state.paper)return say(scenes.spring,()=>state.paper=true);
  if(k==='弟'&&!state.letter)return say(['チコ|兄ちゃんに手紙を届けてくれる？　木上の都の木靴職人なんだ。','チコ|水車の音がないと眠れないって書いたのは、内緒ね。'],()=>state.letter=true);
  if(k==='兄'&&state.letter&&!state.reply)return say(['ニコ|……あいつ。よし、この靴を持ってってくれ。',['セイル','靴の裏に小さな水車か！　歩くとコトコト鳴りやがる。',undefined,'shock']],()=>state.reply=true);
  if(k==='弟'&&state.reply&&!state.boots)return say(['チコ|コトコト、コトコト！　これじゃ寝る暇がないよ！','木靴のお守り|迷宮で受けるダメージが３減った。'],()=>state.boots=true);
  say([k==='弟'?'チコ|川の向こうまで、音、届くかな。':k==='兄'?'ニコ|弟は元気かい？':state.paper?'リネ|お返事、来るかな。':state.key?'リネ|水門の鍵が見つかったのね。番人を、お願い。':'リネ|抜け道の鍵は、木霊の木道にある木の扉に使ってね。'])
 }
 function strike(){
  if(!danger()||paused||p.melee)return;
  const e=foes.slice().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
  if(e&&Math.abs(e.x-p.x)<200)p.dir=Math.sign(e.x-p.x)||1;
  p.meleeDir=p.dir;p.combo=1;p.melee=ashCombos[1].duration;p.hitDone=false;play('swing')
 }
 function tick(dt){
  if(!live())return;
  if(room===1&&state.mistClear&&!state.mistEcho&&!state.quest){
   return say(scenes.mistEcho,()=>state.mistEcho=true,listenToBells)
  }
  if(room!==circus&&Math.abs(state.x-p.x)>95){state.x=p.x;save()}
  if(room===2&&!state.quest&&!state.sawRine&&near()?.key==='姫')return use('姫');
  if(room===0&&!state.town&&near()?.key==='職')return use('職');
  if(forestBeads.length){
   for(const bead of forestBeads)updateParticle(bead,dt);
   forestBeads=forestBeads.filter(b=>b.life>0);
   if(!forestBeads.length)save()
  }
  if(smash&&(smash.life-=dt)<=0)smash=null;
  const before=axe;
  axe=Math.max(0,axe-dt);p.inv=Math.max(0,p.inv-dt);
  if(buddy&&axe>0)buddy.dir=axeDir;
  if(buddy&&before>1.6-SailMotion.impact&&axe<=1.6-SailMotion.impact){
   smash={...sailLanding(buddy,sailTownScale),life:.37};play('hit',sailAttackVolume);
   for(const e of foes){
    if(Math.abs(e.x-smash.x)>118&&Math.abs(e.x-buddy.x)>24)continue;
    e.hp-=sailStats(profile).attack;
    EnemyReaction.strike(e,Math.sign(e.x-buddy.x)||axeDir,true,1,0,true);
    if(!e.boss){e.wind=0;e.cd=.65}
   }
  }
  p.melee=Math.max(0,p.melee-dt);
  const hit=!p.hitDone&&p.melee>0&&p.melee<=ashCombos[1].duration-ashCombos[1].hit;
  if(hit)p.hitDone=true;
  for(const e of foes.slice()){
   if(e.push){
    e.x=clamp(e.x+e.push*dt,55,laneWidth()-55);
    e.push*=Math.pow(.012,dt)
   }
   let d=Math.abs(p.x-e.x),dir=Math.sign(p.x-e.x)||1;
   e.hit=Math.max(0,e.hit-dt);e.cd=Math.max(0,e.cd-dt);
   if(hit&&d<185){e.hp-=atk();EnemyReaction.strike(e,-dir)}
   if(buddy&&p.sailHp&&!axe&&Math.abs(buddy.x-e.x)<162&&d<260){
    axe=1.6;axeDir=buddy.dir=Math.sign(e.x-buddy.x)||1
   }
   if(e.hp<=0){
    foes.splice(foes.indexOf(e),1);
    const clear=()=>{state.down[e.id]=true;profile.lint+=20;
     burst({x:e.x,z:200,kind:e.k,boss:e.boss},false,e.boss?25:10,forestBeads);
     grantMaterial(e.boss?'core':'forest',1);
     earnCloudXp(e.boss?25:10);
     const reward=earnSailXp(e.boss?25:10);
     save();notice('討伐　＋20 リント　'+reward,2.5)};
    if(e.boss)return say(scenes.G,()=>{state.boss=true;clear()});
    clear();continue
   }
   const reach=e.boss?190:108;
   if(e.wind>0){
    e.wind=Math.max(0,e.wind-dt);
    if(!e.wind){
     e.cd=1.45;
     if(buddy&&Math.abs(buddy.x-e.x)<reach)hurtSail((e.boss?27:12)-(state.boots?3:0));
     if(d<reach&&!p.inv){
      p.hp=Math.max(0,p.hp-Math.max(1,(e.boss?27:12)-def()-(state.boots?3:0)));p.inv=.8;hurtSound();
      if(!p.hp){restoreTeam();go(state.quest?2:0,620);return say([['セイル','おい、お嬢。……よし、目ぇ覚めたな。宿まで担いできたぜ。',undefined,'worry']])}
     }
    }
   }else if(e.hit>0)continue;
   else if((d<reach-12||buddy&&Math.abs(buddy.x-e.x)<reach-12)&&!e.cd)e.wind=e.boss?1.1:.72;
   else if(d<420&&d>80)e.x+=dir*dt*(e.boss?75:118)
  }
 }
 function wheel(x,y,r,on){
  c.save();c.translate(x,y);if(on)c.rotate(t*.65);
  for(const [color,w] of [['#392219',17],['#be8143',10],['#f3c483',2]]){
   c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
   for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(0,0);c.lineTo(0,r+7);c.stroke();c.strokeRect(-12,r,24,5)}
  }
  ellipse(c,0,0,12,12,'#5b3427');c.restore()
 }
 let nightLeaves;
 function prop(k,x,y,size){
  const im=A.props,w=im.width/3,h=im.height/2;
  c.drawImage(im,k%3*w,Math.floor(k/3)*h,w,h,x-size/2,y-size,size,size)
  if(room===1&&daylight.day<1){
   if(!nightLeaves){
    nightLeaves=mk(im.width,im.height);
    const ctx=nightLeaves.getContext('2d');
    ctx.drawImage(im,0,0);ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle='#09133ac9';ctx.fillRect(0,0,im.width,im.height)
   }
   c.save();c.globalAlpha=1-daylight.day;
   c.drawImage(nightLeaves,k%3*w,Math.floor(k/3)*h,w,h,x-size/2,y-size,size,size);c.restore()
  }
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,'#ffe79300');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function circusStage(){
  c.save();c.translate(-cam,0);
  road.actor(c,"fox",1125-cam,464,38);c.drawImage(A.circus,0,0,TOWN_W,H);
  c.globalCompositeOperation='lighter';
  for(const x of [310,745,1125,1505,2058])glow(x,x===1125?148:x===745||x===1505?241:130,77+9*Math.sin(t*3+x),'#ffac3638');
  for(const side of [-1,1]){
   const x=1125+side*250,y=110,aim=1125+side*165*Math.sin(t*.83);
   const beam=c.createLinearGradient(x,y,x,460);
   beam.addColorStop(0,'#fff9be04');beam.addColorStop(1,'#ffdb762b');
   c.fillStyle=beam;c.beginPath();c.moveTo(x,y);c.lineTo(aim-100,460);c.lineTo(aim+100,460);c.fill();
   ellipse(c,aim,460,100,8,'#ffe39933')
  }
  c.restore()
 }
 function circusFront(){
  c.save();
  for(let i=0;i<55;i++){
   const y=(i*97+t*(32+i%29))%660;
   const x=i*283%2600-cam*1.12+25*Math.sin(t*1.4+i);
   if(x<0||x>W)continue;
   c.save();c.translate(x,y);c.rotate(i+t*1.8);
   c.globalAlpha=.86*Math.min(1,(660-y)/135);
   c.fillStyle=['#ffda64','#e74755','#75dfcb','#fff1c6'][i%4];
   c.fillRect(-3,-4,6*Math.cos(i+3*t),9);c.restore()
  }
  for(const [world,key,name] of rooms[circus][2]){
   const x=world-cam,near=Math.abs(world-p.x)<109;
   if(x<-110||x>W+110)continue;
   const y=key==='団'?276:321;
   if(key==='的'){
    c.fillStyle='#784426';c.fillRect(x-7,360,14,190);
    for(let i=5;i>0;i--)ellipse(c,x,420,i*13,i*13,i%2?'#ca2936':'#fff1bf');
    ellipse(c,x,420,7,7,'#ffda52')
   }
   c.fillStyle=near?'#762338f5':'#321b30e6';c.strokeStyle=near?'#fff9bf':'#e7b45d';c.lineWidth=2;
   c.beginPath();c.roundRect(x-86,y-20,172,40,20);c.fill();c.stroke();
   c.fillStyle='#fff1c4';c.textAlign='center';c.font='bold 20px serif';
   c.fillText((key==='戻'?'← ':'')+name,x,y+7)
  }
  c.restore()
 }
 // Temporary junction. The last persistent street remains the resume point.
 const lanes=[[238,391,'smith'],[640,196,1],[1042,391,'pets'],[640,668,0,Mitsumata.fork]];
 // Broad plaza, shop approaches, bridge and south exit in background coordinates.
 const forkPaths=[
  [[238,410,48],[425,478,66],[640,512,124],[855,478,66],[1042,410,48]],
  [[640,196,39],[640,357,67],[640,512,124],[640,668,51]]
 ].map(path=>path.map(([x,z,r])=>({x,z,r})));
 function petShop(){
  const active=profile.townCat;
  modal('<p class="eyebrow">三叉路のペット屋</p><h2>黒猫のスミ</h2><canvas id="kitten" width="180" height="90"></canvas><p>'+(active?'お店でひと休みさせる？':'鈴のついた赤い首輪。手を出すと、鼻先をちょん、と寄せた。')+'</p><button id="takeCat">'+(active?'預ける':'一緒に歩く　無料')+'</button><button id="leaveCat">三叉路へ</button>','art/fork-shops.webp');
  drawTownCat($('kitten').getContext('2d'),{x:92,dir:1},1,83);
  button('takeCat',()=>{profile.metSumi=true;profile.townCat=!active;catFriend=null;save();close();notice(active?'スミを預けた':'スミが町と木道を一緒に歩くよ')});
  button('leaveCat',close)
 }
 let catFriend=null;
 function followCat(y){
  if(!profile.townCat||!live()||mp.paired||room===circus||conversation||danger())return;
  const now=performance.now(),dt=Math.min(.06,(now-(catFriend?.time??now))/1000);
  if(!catFriend||catFriend.room!==room)catFriend={room,x:p.x-50,z:y,phase:0,dir:1};
  const cat=catFriend;cat.time=now;
  const dx=p.x-cat.x,dz=y-cat.z,d=Math.hypot(dx,dz),step=Math.min(dt*460,Math.max(0,d-50));
  cat.moving=step>.1;
  if(step){cat.x+=dx*step/d;cat.z+=dz*step/d;cat.dir=dx<0?-1:1;cat.phase+=step/85}
  return cat
 }
 function drawPet(cat,x,scale=1){
  c.save();c.translate(x,cat.z+13);c.scale(scale,scale);
  ellipse(c,0,0,32,6,'#281b2466');drawTownCat(c,{...cat,x:0},t,0);c.restore()
 }
 function mistBattle(startAtBridge=false,reverse=false){
  leave();
  if(mp.paired)return startBattle(0,0,0,true);
  clearExploration();prepareBattle(0,0,0,true);
  run.trail=new Map();run.toSpawn=0;run.spawnQueue=[];
  document.body.classList.add('indoors','vault','woodland');
  if(reverse)visitForest(13,17);else if(startAtBridge===true)visitForest(15,12);else visitForest(11,0);
  syncBgm()
 }
 function backFromMist(won){
  if(run?.trail)clearExploration();
  if(won)state.mistClear=true;
  openVillage();go(won?1:junction)
 }
 function walkFork(dt){
  const m=movement();
  walkField(dt,m,1,forkPaths);
  if(withSail()&&p.sailHp){
   buddy??={x:550,z:512,phase:0,speed:0,dir:1};
   const vx=p.x-buddy.x,vz=p.z-buddy.z,d=Math.hypot(vx,vz);
   const move=Math.min(430*dt,Math.max(0,d-86));
   if(move){buddy.x+=vx*move/d;buddy.z+=vz*move/d;if(Math.abs(vx)>8)buddy.dir=Math.sign(vx)}
   Object.assign(buddy,AshWalk.advance(dt,buddy.speed,buddy.phase,m,move>0))
  }
  for(const [tx,tz,destination,spawnX] of lanes)if(Math.hypot(p.x-tx,p.z-tz)<(tx===640?57:78)){
   if(destination===1&&!state.town){p.z=272;notice('まず水車小径でトワに話を聞こう');return}
   if(destination==='smith'||destination==='pets'){
    resetInput();p.x=destination==='smith'?343:937;p.z=437;buddy=null;
    return destination==='smith'?shop('weapon',profile.rank):petShop()
   }
   return blackout(()=>destination===1?mistBattle():go(destination,spawnX))
  }
 }
 function mistLight(fork){
  const night=1-daylight.day;
  Mitsumata.shadeStreet(c,daylight);
  if(fork&&night>.1)for(const x of [115,289,988,1161])glow(x,289,123,'rgba(255,175,65,'+night*.65+')');
  for(let j=0;j<7;j++){
   const x=((j*327+t*12-cam*.5+2000)%2000)-350;
   c.save();c.translate(x,(fork?127:325)+j%3*53+12*Math.sin(t*.46+j));c.scale(1,.21);
   c.globalAlpha=1-night*.8;glow(0,0,340,'#e5f9ff49');c.restore()
  }
 }
 function drawFork(){
  c.drawImage(A.forkShops,0,0,W,H);mistLight(true);
  const cat=followCat(p.z),group=buddy?[p,buddy]:[p];
  if(cat)group.push(cat);
  const depth=a=>a.z+(a===cat?13:0);
  for(const a of group.sort((a,b)=>depth(a)-depth(b))){
   if(a===cat){drawPet(cat,cat.x,.63);continue}
   const {x,z,dir,phase,speed}=a,s=.13+z*.00026;
   ellipse(c,x,z,73*s,15*s,'#341e2170');
   SceneLight.actor(c,x,z,fieldLight(x,z),ctx=>{
    if(a===p&&angleViews)AshAngles.draw(ctx,angleViews,{x,y:z,scale:s,dir,phase,speed,clock:t,depth:p.depth||0,weapon:heldWeapon(),sheathed:1});
    else if(a===p)R.draw(ctx,rig,{x,y:z,scale:s,dir,phase,mode:AshWalk.mode(speed),speed,idleTime:t,weapon:heldWeapon(),sheathed:1});
    else drawSail(ctx,A.sailRig,A.sailLimbs,A.sailHands,x,z,s*sailTownScale/.41,dir,t,phase,false,false,0,speed,false,SailSkin,false,profile)
   })
  }
 }
 function mistStreet(){
  c.drawImage(A.junction,0,610,1536,414,-cam,0,TOWN_W,835);mistLight(false);
  for(const [world,key,label] of rooms[1][2]){
   const x=world-cam;
   if(x< -110||x>W+110)continue;
   const done=key==='宝'&&state.loot[1];
   if(!done)glow(x,495,64+8*Math.sin(t*3),'#ffe39576');

  }
 }
 function backLayer(){
  if(room===2)return Mokuren.draw(c,A,cam,t,daylight,glow);
  if(room===0)return Mitsumata.draw(c,A,cam,t,daylight,state.boss,glow);
  if(room===circus)return circusStage();
  c.save();
  if(room===1)mistStreet();else{
  const im=A[rooms[room][1]];
  // Far scenery drifts more slowly than the walkable foreground.
  c.drawImage(im,-cam*.43,-170,1720,900);
  const shade=c.createLinearGradient(0,245,0,715);
  shade.addColorStop(0,'#07243600');shade.addColorStop(1,'#0e192bd9');c.fillStyle=shade;c.fillRect(0,0,W,H);
  if([4,6,8,9].includes(room)||!room&&state.boss){
   c.fillStyle='#2eaabb83';c.fillRect(0,518,W,160);
   for(let i=0;i<110;i++)ellipse(c,((i*147+t*34-cam*.7)%W+W)%W,521+i*23%71,9+8*Math.sin(t+i),1,'#a8f5ef99');
   if(state.boat){
    const x=920-cam+Math.sin(t*.8)*151,y=545+Math.sin(t*3)*4;
    c.fillStyle='#fff9d2';c.beginPath();c.moveTo(x-38,y);c.lineTo(x-4,y-2);c.lineTo(x+4,y-29);c.lineTo(x+16,y-2);c.lineTo(x+38,y);c.lineTo(x+21,y+16);c.lineTo(x-18,y+16);c.fill()
   }
  }
  for(let i=0;i<9;i++){
   const x=i*320-cam*.88;if(x<-250||x>W+180)continue;
   prop([1,3,4,5][(room+i)%4],x,592,120+(i*43)%115)
  }
  for(let i=0;i<41;i++){
   const x=i*58-cam-20;
   c.fillStyle=['#71412f','#714731','#744029','#855337'][i%4];c.fillRect(x,574,57,103);
   c.fillStyle='#997254';c.fillRect(x,574,57,62);
   c.fillStyle='#ffc67c88';c.fillRect(x,575,57,3);
   for(let j=0;j<4;j++){c.fillStyle='#3c221b45';c.fillRect(x+8+(j*13+i)%30,581+j*13,1,17)}
   ellipse(c,x+27,628,3,2,'#442626')
  }
  c.fillStyle='#342323';c.fillRect(0,668,W,52);
  for(let j=0;j<15;j++){
   const x=j*161-cam;
   c.drawImage(A.ground,0,0,600,600,x,649,162,152)
  }
  for(const [world,k,name] of rooms[room][2]){
   const x=world-cam;if(x<-180||x>W+180)continue;
   if(['下','左','右','上','枝','中央'].includes(k)){
    c.fillStyle='#101620df';c.beginPath();c.roundRect(x-74,405,148,170,[74,74,0,0]);c.fill();
    for(let i=0;i<6;i++){c.fillStyle=i%2?'#856751':'#624d41';c.fillRect(x-45-i*5,510+i*11,90+i*10,10)}
    prop(0,x,588,280)
   }
   if(k.endsWith('堰'))wheel(x+33,500,73,k==='西堰'?state.west:state.east);
   if(k==='宝'||k==='鍵'){
    c.fillStyle='#61311c';c.fillRect(x-44,518,88,57);
    c.strokeStyle='#f6bb53';c.lineWidth=5;c.strokeRect(x-40,524,80,46);
    c.fillStyle='#f6bb53';c.fillRect(x-44,538,88,6);c.fillRect(x-7,533,14,21);
    if(k==='鍵'?state.key:state.loot[room]){c.fillStyle='#291e19';c.fillRect(x-45,511,90,25)}
   }
   if(conversation||edge(k))continue;
   c.fillStyle='#543824';c.fillRect(x-56,377,8,200);glow(x-52,383,90,'#ffb845dd');
   ellipse(c,x-52,383,9,16,'#fff4b3');
   c.fillStyle='#291e16dc';c.beginPath();c.roundRect(x-36,363,143,35,7);c.fill();
   c.font='bold 16px sans-serif';c.textAlign='center';c.fillStyle='#ffe4aa';c.fillText(name,x+36,381,135)
  }
  }
  for(const e of foes){
   const x=e.x-cam,y=631+(e.k==='bat'?-82+Math.sin(t*5)*15:0),w=e.boss?225:104;
   const im=A[e.k],h=im?w*im.height/im.width:w;
   ellipse(c,x,631,w*.43,10,'#20172377');
   if(e.wind){ellipse(c,x,626,e.boss?190:108,19,'#ff593977');glow(x,y-65,115,'#ff4a29aa')}
   c.save();c.translate(x,y);if(!EnemyReaction.draw(c,e,A.enemyHurt,h)&&im?.width)EnemyReaction.laneSprite(c,e,im,w,h);c.restore();
   c.fillStyle='#382423';c.fillRect(x-45,y-h-11,90,7);c.fillStyle='#ffa879';c.fillRect(x-45,y-h-11,90*e.hp/e.max,7)
  }
  c.restore()
 }
 function front(){
  const cat=followCat(TOWN_FOOT);if(cat)drawPet(cat,cat.x-cam);
  if(room===2)return Mokuren.front(c,A,cam,t,daylight);
  if(room===0)return Mitsumata.front(c,A.mitsuDetails,cam,t,daylight,p.x);
  if(room===circus)return circusFront();
  if(smash)drawSailSmash(smash,TOWN_FOOT-6);
  c.save();
  for(let i=0;i<12;i++){
   const x=i*264-cam*1.29;
   if(x<-210||x>W+210)continue;
   prop(i%2?1:3,x,854,210);
   if(i%3===0){c.save();c.translate(x,100);c.rotate(Math.PI);prop(1,0,200,390);c.restore()}
  }
  if(room===1)c.globalAlpha=1-daylight.day*.9;
  for(let j=0;j<32;j++){const x=(j*113+Math.sin(t+j)*16+2*W-cam*1.12)%W,y=175+(j*71)%400+Math.sin(t+j)*20;glow(x,y,7,'#ffed7b99')}
  c.restore()
 }
 return {get room(){return room},junction,mistBattle,backFromMist,atFork,walkFork,drawFork,get conversation(){return conversation},background:()=>room===circus?'circus':rooms[room][1],street:()=>!live()?null:room===0?Mitsumata:room===2?Mokuren:null,circus,go,live,danger,near,cross,use,start,leave,strike,tick,backLayer,front,name:()=>rooms[room][0],armed:()=>axe>1.1,elapsed:()=>1.6-axe}
})();

const clearedGlade=()=>profile.fieldClears[0][0];
function readRoad(){
 if(profile.moonTrail||interior||paused||mp.paired||mode==='battle')return;
 paused=true;
 road.intro(()=>{close();hud()})
}
// Health belongs to the adventure, not the movement rig rebuilt each wave.
const withSail=()=>profile.sail&&!mp.paired;
function earnSailXp(amount){
 if(!withSail()||!amount)return '';
 const before=sailStats(profile);
 profile.sailXp+=FishBook.xp(profile,amount,'sailBonus');
 const after=sailStats(profile);
 if(p.sailHp>0)p.sailHp+=after.maxHp-before.maxHp;
 return 'セイル　EXP ＋'+amount+(after.level>before.level?'　Lv.'+after.level+' に上がった！':'')
}
function sailRecord(){
 if(!profile.sail)return '';
 const s=sailStats(profile);
 return '<p>セイル　Lv.'+s.level+'　EXP '+s.exp+'/150<br>最大HP '+s.maxHp+'　攻撃力 '+s.attack+'　守り '+s.defense+'</p>'
}
function restAtRecoveryPoint(){
 restoreTeam();p.mp=Ink.capacity(level(),profile)
}
function restoreTeam(){
 p.hp=p.maxHp;p.sailHp=sailStats(profile).maxHp;
 p.sailInv=0
}
// One short thud even when the same attack catches both party members.
let lastHurtSound=-Infinity;
function hurtSound(){
 if(!sound||ac?.state!=='running'||ac.currentTime-lastHurtSound<.12)return;
 lastHurtSound=ac.currentTime;
 if(!combatSound('strike',.88,.78))sample('hit',0,0,.24,.9,.32)
}
function hurtSail(n){
 if(!withSail()||!buddy||p.sailInv>0||!p.sailHp)return;
 p.sailHp=Math.max(0,p.sailHp-Math.max(1,n-sailStats(profile).defense));
 p.sailInv=1.28;p.sailHitAt=t;hurtSound();
 if(!p.sailHp){
  buddy.pending=buddy.cd=buddy.speed=0;
  notice('セイルが戦闘不能',2)
 }
}
function canHeal(){
 return p.hp>0&&(p.heal>0||stock("bread")||stock("herb"))&&(p.hp<p.maxHp||withSail()&&p.sailHp<sailStats(profile).maxHp)
}
function hudText(el,value){if(el.textContent!==value)el.textContent=value}
function partnerHud(){
 const row=$('partner'),remote=mp.paired&&mp.remote;
 row.hidden=!remote&&!withSail();
 if(row.hidden)return;
 const stats=sailStats(profile);
 const hp=remote?remote.hp:p.sailHp,max=remote?remote.maxHp:stats.maxHp;
 hudText($('partnerLevel'),remote||hp<=0?'':'Lv.'+stats.level);
 $('partnerExp').hidden=!!remote;
 if(!remote)$('partnerExp').firstChild.style.width=stats.exp/1.5+'%';
 const name=remote?(mp.role==='host'?'アッシュ 2P':'アッシュ 1P'):'セイル';
 if(row.dataset.actor!==name){
  const face=$('partnerFace');
  face.parentElement.classList.toggle('ash',!!remote);
  face.src=remote?document.querySelector('#team .player img').src:'art/sail-portrait.webp';
  row.dataset.actor=name
 }
 hudText($('partnerName'),name+(hp<=0?'  戦闘不能':''));
 $('partnerHp').style.width=clamp(hp/max*100,0,100)+'%';
 hudText($('partnerText'),Math.ceil(hp)+' / '+max);
 row.classList.toggle('down',hp<=0)
}
function spendInk(cost){
 if(Ink.spend(p,cost))return true;
 notice('インク不足',1.4);return false
}
function hud(){
 $('inkMeter').hidden=mode!=='battle';
 $('inkFill').style.width=(100*p.mp/Ink.capacity(level(),profile))+'%';
 hudText($('inkText'),'インク '+p.mp+'/'+Ink.capacity(level(),profile));
 partnerHud();
 $('hud').hidden=false;mpStatus();
 WorldTime.showDate($('clock'),daylight,false);
 hudText($('name'),run?.mist?'霧笛の街道':inTree&&mode==='map'?'大樹の王国':interior?interior.name:woods.live()?woods.name():mode==='village'?'リーフ村':mode==='map'?zones[field].name:missions[stage][mission].name);
 hudText($('level'),'Lv.'+level());$('xp').style.width=(profile.xp%150/1.5)+'%';hudText($('weapon'),weapons[profile.rank].name);
 $('hp').style.width=clamp(p.hp/p.maxHp*100,0,100)+'%';hudText($('hpText'),Math.ceil(p.hp)+' / '+p.maxHp);
 hudText($('money'),'◆ '+(profile.lint+(run?.shared&&!run.done?run.lint:0))+' リント');
 const wave=mode==='battle'&&!interior?.vault&&run&&!run.done&&!run.crossing;
 $('wave').hidden=!wave;
 if(wave)hudText($('wave'),'WAVE '+run.wave+(run.intermission?' CLEAR':' / '+finalWave()));
 $('actions').hidden=mode!=='battle'||!!run?.done||!!interior?.vault?.area?.peaceful;if(mode!=='village'&&!interior?.vault)$('villageEnter').hidden=true;$('heal').disabled=!canHeal();hudText($('healText'),'回復 ×'+(p.heal+stock('bread')+stock('herb')));
 const slash=$('slash'),move=mp.paired?glyphMoves[0].name+' '+glyphMoves[0].cost:'長押し';
 slash.querySelector('.slash-icon').textContent=mp.paired?'':'技';
 slash.setAttribute('aria-label',mp.paired?move:'技を長押し（Iを押しながら1〜3で選択）');
 const wait=Math.max(p.slashCd,skillFan?.cooldown||0);
 slash.disabled=wait>0;
 hudText($('slashText'),wait>0?Math.ceil(wait)+' 秒':move);
 hudText($('combo'),combo>1&&comboTime>0?combo+' HIT':'');

}
const journey=window!==parent&&new URLSearchParams(location.search).get('via')==='town'?parent.Journey:null;
// Town stops updating while the field owns the simulation.
const castleArt=new Image();
castleArt.src='art/tsukimi.svg';
if(journey)fieldGates[0].push({...fieldXY(.10,.77),kind:'castle',name:'月見城',sub:'城と城下町へ'});
const skyClock=journey?.clock||WorldTime.create({start:9});
if(!journey&&!debugScene){
 try{
  const mark=JSON.parse(gameStore.getItem('origami-town-1'));
  if(Number.isFinite(mark?.hour))skyClock.restore((mark.dayIndex||0)*24+mark.hour)
 }catch{}
}
skyClock.start();
skyClock.moonStory(()=>WorldTime.darkness(profile));
let daylight=skyClock.read();
if(!profile.moonTrail)road.prepareTrail();
let sound=journey?journey.sound:true, ac, samples={}, audioLoading=false, lastHitSound=-1,lastStep=-1,lastSwing=-1;
// Streaming BGM: one media source per area, Web Audio gain for mobile volume control.
const bgmTracks={board:{file:'sacred-board',ext:'.mp3',level:.20},map:{file:'bgm-field',level:.17},village:{file:'bgm-village',level:.20},battle:{file:'bgm-battle',level:.20},glade:{file:'misty-forest',ext:'.mp3',level:.20}};
let bgmActive=null,bgmStarted=false,boardOpen=false;
const bgmNodes={};
function bgmNode(key){
 if(bgmNodes[key])return bgmNodes[key];
 const el=new Audio('audio/'+bgmTracks[key].file+(bgmTracks[key].ext||'.m4a'));el.loop=true;el.preload='auto';el.volume=1;
 let gain=ac.createGain();gain.gain.value=0;ac.createMediaElementSource(el).connect(gain).connect(ac.destination);
 return bgmNodes[key]={el,gain,timer:0,playing:false};
}
function bgmFade(n,value,seconds=.5){
 const a=n.gain.gain,t=ac.currentTime;
 if(a.cancelAndHoldAtTime)a.cancelAndHoldAtTime(t);else{a.cancelScheduledValues(t);a.setValueAtTime(a.value,t)}
 a.linearRampToValueAtTime(value,t+seconds);
}
function syncBgm(){
 if(!bgmStarted||!ac||!sound||document.hidden||$('trainCanvas')?.dataset.ambient)return;
 const glade=run?.forest&&interior?.vault?.area?.id===2;
 const key=boardOpen?'board':mode==='battle'?(glade?'glade':'battle'):mode==='village'?'village':'map';
 try{
  if(bgmActive===key&&bgmNodes[key]&&!bgmNodes[key].el.paused)return;
  for(const [k,n] of Object.entries(bgmNodes))if(k!==key){clearTimeout(n.timer);bgmFade(n,0);n.timer=setTimeout(()=>{if(bgmActive!==k)n.el.pause()},550)}
  const n=bgmNode(key);clearTimeout(n.timer);bgmActive=key;
  const begin=n.el.play();bgmFade(n,bgmTracks[key].level);
  if(begin?.catch)begin.catch(()=>{if(bgmActive===key)bgmActive=null});
 }catch(e){console.warn('BGM unavailable',e)}
}
function silenceBgm(){
 for(const src of combatSources)src.stop();
 bgmActive=null;
 for(const n of Object.values(bgmNodes)){clearTimeout(n.timer);try{bgmFade(n,0,.18)}catch(_){}n.timer=setTimeout(()=>{if(!sound||document.hidden)n.el.pause()},200)}
}
// One mono sprite for battle only. Offsets and lengths are source seconds.
// Each slice has its own release fade and a 50 ms guard before the next cue.
const combatClips={
 sweep1:[0.05,0.35,0.23], // 振り回す1
 sweep2:[0.45,0.35,0.22], // 振り回す2
 sweep3:[0.85,0.35,0.31], // 振り回す3
 cut1:[1.25,0.5,0.26], // 斬撃1
 cut2:[1.8,0.45,0.25], // 斬撃2
 cut3:[2.3,0.55,0.26], // 斬撃3
 cut5:[2.9,0.65,0.27], // 斬撃5
 cut6:[3.6,0.45,0.36], // 斬撃6
 cut7:[4.1,0.55,0.26], // 斬撃7
 cut9:[4.7,0.6,0.25], // 斬撃9
 cut10:[5.35,0.6,0.33], // 斬撃10
 cut11:[6.0,0.75,0.28], // 斬撃11
 dash:[6.8,1.6,0.36], // 高速斬撃1
 gale:[8.45,1.8,0.33], // 高速斬撃2
 chop:[10.3,0.65,0.28], // 振り下ろす一撃
 critical:[11.0,0.45,0.28], // 会心の一撃3
 impact:[11.5,0.75,0.24], // 衝撃
 blast:[12.3,1.6,0.19], // 爆発
 burst:[13.95,0.95,0.16], // 爆発2
 rubble:[14.95,1.85,0.24], // 破壊音_たくさん破壊
 strike:[16.85,0.3,0.21], // 打撃5
};
let combatLoading=false;
const combatSources=new Set();
function loadCombatAudio(){
 if(!sound||!ac||combatLoading||samples.combat)return;
 combatLoading=true;
 fetch('audio/combat-se.mp3').then(r=>{
  if(!r.ok)throw Error('combat-se');
  return r.arrayBuffer()
 }).then(data=>ac.decodeAudioData(data)).then(buffer=>{samples.combat=buffer})
 .catch(()=>{}).finally(()=>{combatLoading=false})
}
const sailAttackVolume=.5;
function sailAttackSound(key,rate=1,level=1){
 return combatSound(key,rate,level*sailAttackVolume)
}
function combatSound(key,rate=1,level=1){
 if(!sound||ac?.state!=='running'||!samples.combat)return false;
 const [offset,length,volume]=combatClips[key],src=ac.createBufferSource(),gain=ac.createGain();
 src.buffer=samples.combat;src.playbackRate.value=rate;
 gain.gain.value=volume*level;
 src.connect(gain).connect(ac.destination);
 combatSources.add(src);src.onended=()=>combatSources.delete(src);
 src.start(0,offset,length);
 return true
}
function unlock(){if(!sound)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{});bgmStarted=true;syncBgm();if(mode==='battle')loadCombatAudio();if(!audioLoading){audioLoading=true;for(let [k,file] of Object.entries({poko:'poko',tan:'dojo-tan',step:'waraji-steps',swing:'sword-swings',hit:'physical-impacts',pop1:'se_wareru8',pop2:'se_garagara05',pop3:'se_smallgareki01'}))fetch('audio/'+file+'.mp3').then(r=>{if(!r.ok)throw Error(file);return r.arrayBuffer()}).then(a=>ac.decodeAudioData(a)).then(b=>{
 samples[k]=b;
 if(k==='step'&&!journey){hallSound.init(b,ac);footAudio()}
}).catch(()=>{});}}catch(_){}}
// Church_Bell03-05 (Far-High-Mid) contains BOTH strikes. Play it once,
// independently of rendering speed, and leave room for the second decay.
async function listenToBells(){
 const music=bgmNodes.village;
 if(music)bgmFade(music,.025,.45);
 try{
  const quiet=delay(750);
  if(!sound||!ac){await quiet;return}
  const recording=fetch('audio/Church_Bell03-05.mp3').then(r=>{
   if(!r.ok)throw Error('Bell '+r.status);
   return r.arrayBuffer()
  }).then(data=>ac.decodeAudioData(data));
  const buffer=await Promise.race([recording,delay(4000)]);
  await quiet;
  if(!buffer||!sound||ac.state!=='running')return;
  const source=ac.createBufferSource(),gain=ac.createGain();
  source.buffer=buffer;gain.gain.value=.67;
  source.connect(gain).connect(ac.destination);
  const ended=new Promise(resolve=>source.onended=resolve);
  source.start();
  await Promise.race([ended,delay(buffer.duration*1000+1500)]);
  source.disconnect();gain.disconnect();
  await delay(300)
 }catch(error){console.warn('Woodwalk bell unavailable',error)}
 finally{
  if(music&&sound&&!document.hidden&&bgmActive==='village')bgmFade(music,bgmTracks.village.level,1.3)
 }
}
function tone(a,b,d=.1,v=.04,type='sine'){if(!sound||ac?.state!=='running')return;const time=ac.currentTime,o=ac.createOscillator(),n=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,time);o.frequency.exponentialRampToValueAtTime(b,time+d);n.gain.setValueAtTime(v,time);n.gain.exponentialRampToValueAtTime(.001,time+d);o.connect(n).connect(ac.destination);o.start();o.stop(time+d+.01)}
function sample(k,i,start,len,rate,vol){if(!sound||ac?.state!=='running')return;let b=samples[k];if(!b||start>=b.duration){if(k!=='step')tone(k==='swing'?560:180,65,.12,.06,'triangle');return}let n=ac.createBufferSource(),g=ac.createGain(),time=ac.currentTime;n.buffer=b;n.playbackRate.value=rate;g.gain.setValueAtTime(.001,time);g.gain.linearRampToValueAtTime(vol,time+.006);g.gain.exponentialRampToValueAtTime(.001,time+len/rate);n.connect(g).connect(ac.destination);n.start(time,start,Math.min(len,b.duration-start));}
function play(k,hitVolume=1){if(k==='landing'){let i=(lastStep+1+Math.floor(rand(0,27)))%28;lastStep=i;sample('step',i,i*.29,.23,1,mode==='map'?.16:.29)}else if(k==='swing'){let i=(lastSwing+1+Math.floor(rand(0,2)))%3;lastSwing=i;sample(k,i,i*.34,.28,p.combo===3?.95:1.18,.55)}else if(k==='hit'){let i=lastHitSound=lastHitSound===0?1:0;sample(k,i,i*.4,i===0?.35:.28,rand(.96,1.17),.47*hitVolume)}else if(k==='pop'){let key='pop'+(1+Math.floor(Math.random()*3));if(samples[key])sample(key,0,0,Math.min(1.5,samples[key].duration),rand(.98,1.12),.36);else tone(240,90,.075,.08,'triangle')}else if(k==='coin')tone(1100,1700,.09,.06,'triangle');else if(k==='skill'){tone(420,70,.25,.115,'sawtooth');tone(950,330,.22,.05)}else if(k==='charge'){tone(350,950,.145,.038,'sine');tone(680,1350,.13,.022,'triangle')}else if(k==='slash'){tone(1850,130,.19,.095,'triangle');tone(870,70,.13,.064,'sine');sample('swing',0,0,.22,1.65,.52)}else if(k==='win'){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f,.24,.055,'triangle'),i*100))}}
let bagSession=null;
function stopBag(){if(bagSession){bagSession.stop();bagSession=null}$('panel').classList.remove('bag-panel')}
function modal(html,im=camp+'forest_stage.webp'){ stopBag();$('panel').classList.remove('shop-panel','supply-panel','with-back');$('panelBack')?.remove();paused=true;resetInput();$('art').style.backgroundSize=im==='art/tsukimi.svg'?'contain':'';$('art').style.backgroundRepeat='no-repeat';$('art').style.backgroundImage='url("'+im+'")';$('content').innerHTML=html;
 const content=$('content'),panel=$('panel');
 const back=content.querySelector(':scope > :is(#cancel,#resume,#partyBack,#resetBack,#return,#again)');
 if(back){
  const footer=document.createElement('footer');
  footer.id='panelBack';footer.append(back);panel.append(footer);panel.classList.add('with-back')
 }
 content.scrollTop=panel.scrollTop=0;
 $('overlay').hidden=false}
function close(){stopBag();$('panel').classList.remove('shop-panel','supply-panel','with-back');$('panelBack')?.remove();paused=false;$('overlay').hidden=true;resetInput()}
function button(id,fn){$(id).onclick=()=>{unlock();fn()}}
function enterKingdom(from){
 openMap(0,'tree');inTree=true;document.body.classList.add('treeMap');$('online').hidden=true;
 const [x,z]=({paperTown:[139,1090],bigTop:[675,770],mission1:[724,1264]})[from]||[513,1390];
 p.x=x;p.z=z;buddy=null;hud();
 if(!from)notice('幹を登って左へ　ミツマタ ↑',2.5)
}
function openMap(which=0,spot='start'){
 leafPlaza=null;leafSpot=null;
 if(interior?.vault?.area)clearExploration();
 document.querySelector('.sceneCaption')?.remove();
 clearActions();
 if(inTree&&which===0&&spot==='mission1')return enterKingdom('mission1');
 inTree=false;document.body.classList.remove('treeMap');interior=null;document.body.classList.remove('indoors');woods.leave();
 // Legacy call sites default to the forest; explicit field travel stays in the selected map.
 field=zones[which]&&(fieldOpen(which)||mp.sync)?which:0;
 mode='map';document.body.classList.add('overworld');document.body.classList.remove('village');
 run=null;monsters=[];particles=[];drops=[];floaters=[];shots=[];effects=[];p=players[0]=player(level(),profile);
 const points=field===2?{start:[.13,.79],prev:[.13,.79],mission0:[.22,.76],mission1:[.66,.33]}:field===0?{start:[.23,.74],village:[.63,.71],villageNorth:[.71,.55],tree:[.72,.42],hill:[.46,.25],cleared:[.40,.41],mission0:[.35,.57],mission1:[.72,.42],next:[.86,.50],prev:[.23,.74]}:{start:[.13,.59],prev:[.13,.59],mission0:[.25,.78],mission1:[.61,.32],next:[.86,.52],village:[.13,.59]};
 const pos=fieldXY(...(points[spot]||points.start));p.x=pos.x;p.z=pos.z;p.maxHp=maxHp();restoreTeam();cam=0;modalGate=null;combo=0;comboTime=0;close();hud();
 notice(field===2?'宵祭りの里に到着！':field===1?'青晶の洞窟に到着！':'',2.7);syncBgm()
}
function openVillage(){openMap(0);mode='village';document.body.classList.add('village');p.x=360;p.z=TOWN_FOOT;cam=0;
 villageNPCs=[{id:0,x:500,min:310,max:1000,dir:1,speed:61,phase:0,wait:0,y:619},{id:1,x:1320,min:970,max:1910,dir:-1,speed:77,phase:.35,wait:0,y:639},{id:2,x:2020,min:1470,max:2180,dir:-1,speed:53,phase:.68,wait:0,y:618},{id:3,x:820,min:420,max:1370,dir:-1,speed:70,phase:.15,wait:0,y:650}];
 hud();notice('リーフ村　・　中央の階段から上の通りへ',2.5);syncBgm()}
function leaveLeaf(north=false){
 const unlockTree=profile.sail&&!mp.paired&&!profile.rootStory.treeOpen;
 if(unlockTree){profile.rootStory.treeOpen=true;save()}
 openMap(0,north?'villageNorth':'village');
 if(unlockTree)notice('大樹の王国 ミツマタへの道が開いた！',3)
}
function gate(g){
 modalGate=g.kind;
 if(g.kind==='hill')return promptHill();
 if(g.kind==='tree'){
  if(!treeOpen())return notice(mp.paired?'協力プレイ中は入れません':'大樹への道はまだ閉ざされている',3);
  const story=profile.rootStory;
  if(story.sawKingdom)return blackout(()=>enterKingdom());
  // Fetch the next map during the introduction, never at game startup.
  images.kingdom();
  const artReady=Promise.all(['look','spire','branch'].map(key=>load('art/arrival-'+key+'.webp')))
   .catch(()=>null);
  return blackout(async()=>{
   // Don't trap the player behind the fade if an illustration stalls.
   const art=await Promise.race([artReady,delay(8000)]);
   if(art){
    try{
     await TreeKingdom.arrival(art);
     story.sawKingdom=true;save()
    }catch(error){console.warn('Mitsumata arrival',error)}
   }
   enterKingdom()
  })
 }
 if(inTree&&g.kind!=='mission1'){
  if(gateLocked(g))return notice(g.kind==='canopyTown'?'霧笛の街道からモクレンを訪れると開通します':'大樹の心臓に水が戻ると開通します',2);
  const resume=g.kind==='paperTown'&&profile.rootStory.room>0;
  const options=[];
  if(resume)options.push(['続きから',()=>blackout(()=>{
   openVillage();woods.go(profile.rootStory.room,profile.rootStory.x||270)
  })]);
  options.push([g.kind==='forestExit'?'森へ戻る':'入る',()=>{
   if(g.kind==='paperTown'&&!profile.rootStory.intro){close();return woods.start()}
   blackout(()=>{
    if(g.kind==='forestExit')return openMap(0,'tree');
    if(g.kind==='paperTown')return woods.start();
    openVillage();woods.go(g.kind==='bigTop'?woods.circus:g.kind==='canopyTown'?2:6)
   })
  }]);offer(g.name,options);return
 }
 if(mpGuest()&&!['shop','dojo','spirit','power','guard','agility'].includes(g.kind)){notice('ホストが行き先を選びます',1.5);return}
 if(g.kind==='castle'){
  if(mp.paired){notice('協力を終了すると城に戻れます',2);return}
  offer('月見城',['アッシュの部屋','パン屋通り'].map((name,i)=>[name,()=>{
   silenceBgm();journey.back(window,sound,i===0)
  }]));return
 }
 if(g.kind==='village'){
  offer('リーフ村',[['村へ入る',()=>blackout(()=>{
   const north=p.z<g.z;openVillage();leafSpot=north?'north':'south';
   if(north){p.x=2000;p.dir=-1;cam=TOWN_W-W}
  })]]);return
 }
 if(g.kind==='exit')return leaveLeaf();
 if(g.kind==='guild'&&!mp.paired){
  enterInterior(guildInterior({profile,road,fieldStep,leave:exitInterior,view:()=>({plaza:leafCache,daylight,angleViews}),
   seat:takeSeat,board:()=>gate({kind:'guildBoard'})}));
  return
 }
 if(g.kind==='guildBoard'&&!mp.paired){
  const records=zones.map((zone,i)=>zone.name+' '+profile.fieldClears[i].filter(Boolean).length+'/2');
  offer(records.join('　'),[['フィールドへ出発',()=>blackout(()=>leaveLeaf())],['閉じる',clearActions]]);
  fieldActions.dataset.kind='board';fieldActions.dataset.x=p.x;
  $('villageEnter').hidden=true;return
 }
 if(g.kind==='guild'||g.kind==='guildBoard'){
  modal('<p class="eyebrow">冒険者ギルド</p><h2>冒険者の集う場所</h2><p>ようこそ、アッシュ。リーフ村を拠点に、森や洞窟の魔物を討伐しよう。</p><p>こもれびの森　'+profile.fieldClears[0].filter(Boolean).length+' / 2<br>青晶の洞窟　'+profile.fieldClears[1].filter(Boolean).length+' / 2<br>宵祭りの里　'+profile.fieldClears[2].filter(Boolean).length+' / 2</p><button id="guildField">フィールドへ出発</button><button id="cancel">村へ戻る</button>','art/leaf-art.webp');
  button('guildField',leaveLeaf);button('cancel',interior?exitInterior:close);return
 }
 if(g.kind==='dojo'){
  modal('<p class="eyebrow">リーフ村</p><h2>修練道場</h2><p>旅の前に腕を磨こう。</p>'+['power','guard','agility'].map(k=>'<button data-train="'+k+'">'+statNames[k]+'・'+lessons[k][0]+'　残り '+Math.max(0,3-(daily()[k]||0))+'回</button>').join('')+'<button id="cancel">村へ戻る</button>','art/leaf-art.webp');
  document.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{unlock();trainMenu(b.dataset.train)});button('cancel',close);return
 }
 if(trainingNames[g.kind]){trainMenu(g.kind);return}
 if(g.kind==='shop'){shop();return}
 if(g.kind==='nextField'||g.kind==='prevField'){
  const next=field+(g.kind==='nextField'?1:-1);
  if(!fieldOpen(next)){notice(next===2?'月晶の最深部をクリアすると、宵祭りの里への道が開きます':'青晶の洞窟はまだ通れません',3);return}
  offer(zones[next].name,[['進む',()=>blackout(()=>openMap(next,next>field?'prev':'next'))]]);return
 }
 if(g.kind==='endField'){notice(field===2?(profile.fieldClears[2][1]?'龍の間を制した。祭りの夜は静かに更けていく。':'石段の先、宵闇の龍が待ち構えている'):(profile.fieldClears[1][1]?'第2フィールド踏破！ ここまでの冒険を自由に楽しもう。':'洞窟のステージを攻略しよう'),3);return}
 if(!mp.paired&&field===0&&g.kind==='mission0'&&!profile.moonTrail){
  paused=true;road.intro(()=>{close();gate(g)});return
 }
 const i=field,j=g.kind==='mission1'?1:0,z=zones[i],m=missions[i][j];
 if(!missionOpen(i,j)){notice('先に「'+missions[i][0].name+'」をクリアしよう',3);return}
 if(inTree&&g.kind==='mission1')return blackout(()=>startForest(0,false,true));
 battleAssets(i,j);
 const glade=i===0&&j===0;
 if(glade&&!mp.paired){
  const north=p.z<g.z&&clearedGlade();
  return blackout(()=>startForest(0,north))
 }
 const enter=()=>blackout(()=>startBattle(i,0,j));
 const choices=glade?[['はい',enter],['いいえ',()=>{}]]:[
  ['初級　推奨Lv.'+[1,3,6][i],enter],
  ['上級　報酬増量',()=>blackout(()=>startBattle(i,1,j))]
 ];
 if(glade&&p.z<g.z&&clearedGlade()&&!mpGuest()){
  choices.push(['入口へ戻る',()=>blackout(()=>{
   startBattle(0,0,0,false,true);run.crossing=true;run.toSpawn=0;p.x=width()-220;p.dir=-1;cam=width()-W;
   notice('広場の左端から入口へ戻ろう　←',3)
  })])
 }
 offer(glade?m.name+'に入りますか？':m.name+'　◆ '+z.material,choices)
}
function fishingMenu(){
 const records=profile.riverRecords??={};
 modal(`<h2>ミツマタの清流</h2><p>釣り場の主人　魔術師ミナモ</p><p>釣った魚は共有水槽で見られます。</p><button id="castLine">釣りを始める</button><button id="tankDoor">不思議な共有水槽</button><button id="cancel">町に戻る</button>`,'art/minamo.webp');
 button('cancel',close);
 button('tankDoor',async()=>{
  const btn=$('tankDoor');btn.disabled=true;
  const images=await Promise.all(['aquarium','river-fish'].map(n=>load('art/'+n+'.webp'))).catch(()=>null);
  if(!btn.isConnected||$('overlay').hidden)return;
  if(!images){btn.disabled=false;btn.textContent='読み込み失敗　再試行';return}
  $('overlay').hidden=true;
  SharedAquarium.open(...images,records,rig,fishingMenu)
 });
 button('castLine',async()=>{
  const btn=$('castLine');btn.disabled=true;
  const images=await Promise.all(['river-bank','river-fish','angler-right-reel','reel'].map(n=>load('art/'+n+'.webp'))).catch(()=>null);
  if(!btn.isConnected||$('overlay').hidden)return;
  if(!images){btn.disabled=false;btn.textContent='読み込み失敗　再試行';return}
  $('overlay').hidden=true;
  RiverFishing.play(...images,()=>daylight,records,()=>{save();fishingMenu()},k=>sample(k,0,0,.23,1,.5),()=>{FishBook.state(profile).candy++})
 })
}
function galleryMenu(){
 modal(`<h2>モンスター射的</h2><p>左下をスライドして照準を移動。右下をタップで発射！　指を離すと照準は止まるよ。</p><p>30秒勝負　★ 金の的 ＋1000　赤い爆弾 −500<br>100点でメダル1枚（最大40枚）　最高記録 ${profile.galleryBest||0} 点</p><button id="shoot">迷彩服に着替えて挑戦</button><button id="cancel">戻る</button>`,'art/cork-stage.webp');
 button('cancel',close);
 button('shoot',async()=>{
  const btn=$('shoot');btn.disabled=true;btn.textContent='準備中…';
  const art=await Promise.all(['cork-stage.webp','cork-ash.webp','enemy-mushroom.svg','enemy-frog.svg','enemy-bat.svg'].map(file=>load('art/'+file))).catch(()=>null);
  if(!btn.isConnected||$('overlay').hidden)return;
  if(!art){btn.disabled=false;btn.textContent='読み込み失敗　もう一度';return}
  $('overlay').hidden=true;
  corkGallery(art,k=>{if(samples[k])sample(k,0,0,.25,1,.6)},result=>{
   if(!result)return galleryMenu();
   const {score,best,hits,shots}=result;
   const earned=Math.min(40,Math.floor(score/100));
   profile.galleryBest=Math.max(profile.galleryBest||0,score);
   profile.medals+=earned;save();
   modal(`<h2>射的　${score} 点</h2><p>命中 ${hits} / ${shots}　最高 ${best} 連続<br>メダル ＋${earned} 枚　所持 ${profile.medals} 枚</p><button id="again">もう一度</button><button id="counter">景品交換</button><button id="cancel">戻る</button>`,'art/cork-stage.webp');
   button('again',galleryMenu);button('counter',circusCounter);button('cancel',close)
  })
 })
}
function circusCounter(){
 const rows=gems.map(m=>{
  const owned=profile.gems[m.id]!=null;
  return `<button id="redeem${m.id}" ${owned||profile.medals<m.price?'disabled':''}>${m.name}　${owned?'交換済み':m.price+' 枚'}<br><small>${m.desc}</small></button>`
 });
 modal(`<h2>リスの交換所　◆ ${profile.medals} 枚</h2><p>射的や中央舞台でメダルを集めよう！　交換後はアッシュの武器にセットしてね。</p>${rows.join('')}<button id="equipGems">装備を開く</button><button id="cancel">戻る</button>`,'art/acorn-circus.webp');
 for(const m of gems)button('redeem'+m.id,()=>{
  if(redeemGem(profile,m)){save();circusCounter()}
 });
 button('equipGems',()=>shop('weapon',profile.rank,true));button('cancel',close)
}
function circusShow(){
 modal(`<h2>キツネ団長の舞台</h2><p>守りの拍子　・　盾が金の輪に重なったらタップ！</p><p>30点からメダル獲得。90点で30枚、全連続ならさらに10枚！</p><select id="dojoRank"><option>初級</option><option>中級</option><option>上級</option></select><button id="showStart">演奏する</button><button id="cancel">戻る</button>`,'art/acorn-circus.webp');
 $('dojoRank').selectedIndex=guardRank;
 button('showStart',()=>startTraining('guard',true,true));button('cancel',close)
}
// Bookmark world coordinates and puzzle state, never active inputs or animations.
function bookmarkPlace(){
 const floor=interior?.vault,area=floor?.area;
 const kind=mp.paired?'map':area?'wood':floor?'vault':mode==='battle'?'battle':
  mode==='map'?(inTree?'tree':'map'):woods.live()?'town':interior?(interior.summit?'hill':'guild'):'village';
 const place={kind,field,x:p.x,z:p.z,dir:p.dir,label:interior?.name||$('name').textContent,
  ...forestParty()};
 if(mp.paired||kind==='battle')return {kind:'map',field,spot:'mission'+mission,label:zones[field].name+'・入口'};
 if(kind==='hill')place.trailArt=true;
 if(kind==='guild')place.hall=true;
 if(kind==='village'&&leafPlaza)place.plaza=true;
 if(kind==='town')place.room=woods.room;
 if(area){
  place.area=area.id;
  if(run.trail)place.trail=Array.from(run.trail,([id,a])=>[id,a.groupIndex,
   (a===area?monsters:a.monsters||[]).filter(e=>e.hp>0).map(({kind,x,z,hp,forestId})=>({kind,x,z,hp,forestId})),a.day])
 }else if(floor){
  place.level=floor.level;
  place.floors=Object.values({...run.floors,[floor.level]:floor}).map(f=>({
   level:f.level,visited:[...f.visited],roots:f.roots?.record(),shrine:f.shrine?.record()
  }));
  place.encounters=floor.encounters();
  place.foes=monsters.filter(e=>e.hp>0).map(({room,kind,x,z,hp,boss})=>({room,kind,x,z,hp,boss}))
 }
 return place
}
function resumePlace(a){
 if(!a)return;
 if(a.kind==='map')openMap(a.field,a.spot);
 else if(a.kind==='tree')enterKingdom('resume');
 else if(a.kind==='town'&&Number.isInteger(a.room)&&a.room>=0&&a.room<=woods.junction){
  openVillage();woods.go(a.room,a.x)
 }else if(a.kind==='village'){
  openVillage();
  leafSpot=a.plaza?{x:a.x,z:a.z}:villageGates.find(g=>g.kind!=='exit'&&Math.abs(g.x-a.x)<130)?.kind
 }
 else if(a.kind==='hill')enterHill();
 else if(a.kind==='guild'){openVillage();gate({kind:'guild'})}
 else if(a.kind==='wood'&&Number.isInteger(a.area)&&((a.area>=1&&a.area<=16&&a.area!==10)||Woodland.isHeartwood(a.area))){
  const trail=a.area>=11&&a.area<=16;
  prepareBattle(0,0,Woodland.isHeartwood(a.area)?1:0,trail);
  const visited=new Map();
  if(trail)run.trail=visited;else run.forest=visited;
  run.toSpawn=0;run.spawnQueue=[];
  document.body.classList.add('indoors','vault','woodland');
  for(const [id,n,foes,day] of a.trail||[]){
   const area=Woodland.area(id);
   area.resumeGroups(n);area.day=day;
   monsters=[];
   for(const e of foes)spawn(e.kind==='baku'||e.kind==='fogLion',{...e,room:0,born:.55});
   area.monsters=monsters;visited.set(id,area)
  }
  const room=visited.get(a.area)||Woodland.area(a.area);
  visited.set(a.area,room);
  visitForest(a.area,room.gates[0].to)
 }else if(a.kind==='vault'&&Number.isInteger(a.level)&&a.level>=1&&a.level<=RootVault.lastLevel){
  enterVault(a.level,true);run.floors={};
  for(const rec of a.floors||[]){
   const f=rec.level===a.level?interior.vault:RootVault.floor(rec.level);
   for(const n of rec.visited)f.visited.add(n);
   f.roots?.restore(rec.roots);f.shrine?.restore(rec.shrine);
   run.floors[rec.level]=f
  }
  for(const e of a.foes||[])spawn(e.boss,{...e,born:.55})
 }else return;
 if(Number.isFinite(a.x)&&Number.isFinite(a.z)){
  const fallback=a.kind==='village'&&a.plaza;
  // Old horizontal hill bookmarks used town height and distance along the lane.
  const pos=a.kind==='hill'&&!a.trailArt?interior.fromLane(a.x):
   a.kind==='guild'&&!a.hall?{x:interior.start,z:interior.startZ}:a;
  Object.assign(p,{x:fallback?360:pos.x,z:fallback?TOWN_FOOT:pos.z,dir:a.dir===-1?-1:1,inv:1.5});
  for(const k of ['hp','sailHp','heal','mp'])if(Number.isFinite(a[k]))p[k]=a[k];
  p.mp=clamp(p.mp,0,Ink.capacity(level(),profile));p.hp=clamp(p.hp,1,p.maxHp);
  if(interior?.vault){
   // Older forest bookmarks can now be in water, roots or a sealed passage.
   const room=interior.vault.area,pos=RootVault.onFloor(p);
   if(room?.study&&!room.walkable(pos.x,pos.z)){
    Object.assign(p,RootVault.inBattle(room.landing(room.gates[0].to)))
   }
   interior.vault.arrive(RootVault.onFloor(p));
   interior.vault.resumeEncounters(a.encounters||[])
  }else if(mode==='village')cam=clamp(p.x-W/2,0,laneWidth()-W)
 }
 hud()
}
function bookOptions(){
 return {place:bookmarkPlace,profile,rig,actor:p,boardMusic(open){boardOpen=open;if(open)unlock();else syncBgm()},partner:withSail(),commit:()=>{
   equipAsh(rig);save();hud()
  },use:k=>{
   if(mode!=='battle'||run?.done||p.hp<=0||!stock(k)||!remedies[k])return false;
   if(remedies[k].mp){
    if(!Ink.recover(p,level(),profile))return false;
    profile[k]--;return true
   }
   if(!canHeal())return false;
   profile[k]--;recoverParty(remedies[k].hp);return true
  },battle:mode==='battle'&&!run?.done}
}
function shop(tab='weapon',selected,inventory=false,sail=false){
 paused=true;resetInput();$('overlay').hidden=true;
 TravelBook.open({...bookOptions(),shop:!inventory,items:mode==='village'&&!inventory,
  start:tab==='items'?'items':'gear',tab:tab==='armor'?1:0,selected,sail,
  paid:()=>play('coin'),done:close})
}
const lessons={
 power:['果物一閃','飛んでくる果物をスワイプで斬ろう！ 岩は斬るな！ 岩に当たると１個分減点。','',12],
 guard:['守りの拍子','和風の鼓動に合わせて、盾が金の輪に重なる瞬間にタップ！ 初級は４拍ごと、中級は連打、上級は裏拍にも注意。空振りは減点！','',9],
 agility:['師匠と早押し三本勝負','「よーい」のあとは、じっと待つ。「タン！」で画面をタップ！ 師匠より早ければ勝ち。お手つきは１敗。','',3],
 spirit:['星の渡り糸','押すと上へ、離すと下へ。光を操って星の輪をくぐろう。中心に近いほど高得点！','長押しで上昇',8]
};
function trainMenu(kind){
 const [title,desc]=lessons[kind],left=Math.max(0,3-(daily()[kind]||0));
 modal('<p class="eyebrow">'+statNames[kind]+'の修練　・　現在 '+profile.stats[kind]+'</p><h2>'+title+'</h2><p>'+desc+'</p>'+((kind==='agility'||kind==='guard'||kind==='power')?'<label>難易度　<select id="dojoRank"><option>初級</option><option>中級</option><option>上級</option></select></label>':'')+'<button id="trainStart"  '+(!left?'disabled':'')+'>本番　残り '+left+' / 3 回</button><button id="practice">練習する　回数消費・成長なし</button><button id="cancel">戻る</button>',kind==='power'?'art/dojo-ash.webp':kind==='agility'?'art/dojo-garden.webp':kind==='guard'?'art/dojo-clock.webp':'art/leaf-art.webp');
 if($('dojoRank'))$('dojoRank').selectedIndex=kind==='guard'?guardRank:kind==='power'?fruitRank:dojoRank;
 button('cancel',close);button('practice',()=>startTraining(kind,true));
 button('trainStart',()=>startTraining(kind,false))
}
let dojoRank=0,guardRank=0,fruitRank=0;
function startTraining(kind,practice,show=false){
 const duel=kind==='agility',fruit=kind==='power';
 if(kind==='guard'&&$('dojoRank'))guardRank=$('dojoRank').selectedIndex;
 if(fruit&&$('dojoRank'))fruitRank=$('dojoRank').selectedIndex;
 if(duel&&$('dojoRank'))dojoRank=$('dojoRank').selectedIndex;
 function consume(){
  if(practice)return true;
  const u=daily();
  if((u[kind]||0)>=3)return false;
  u[kind]=(u[kind]||0)+1;save();return true
 }
 function results(pts,best,total=lessons[kind][3]){
  const title=lessons[kind][0];
  const result=clamp(Math.round(100*pts/total),0,100),gain=result>=90?3:result>=65?2:result>=30?1:0;
  if(show){
   const earned=(result>=90?30:result>=75?20:result>=50?10:result>=30?5:0)+(best===total?10:0);
   profile.medals+=earned;save();
   modal(`<h2>${result} 点　・　${best} 連続</h2><p>メダル ＋${earned} 枚　所持 ${profile.medals} 枚</p><button id="again">もう一度</button><button id="counter">景品交換</button><button id="cancel">戻る</button>`,'art/acorn-circus.webp');
   button('again',circusShow);button('counter',circusCounter);button('cancel',close);return
  }
  if(!practice){profile.stats[kind]+=gain;save();hud()}
  play('win');
  modal('<p class="eyebrow">'+title+'　'+(practice?'練習':'本番')+'</p><h2>'+(duel?pts+' 勝 '+(3-pts)+' 敗':result+' 点　・　最高 '+best+' 連続')+'</h2><p>'+(practice?'練習なので能力値は変わりません':statNames[kind]+' ＋'+gain+'　現在 '+profile.stats[kind])+'</p><p>本日の残り '+Math.max(0,3-(daily()[kind]||0))+' 回</p><button id="again">修練に戻る</button><button id="againFree">もう一度練習</button><button id="cancel">村に戻る</button>','art/leaf-art.webp');
  button('again',()=>trainMenu(kind));button('againFree',()=>startTraining(kind,true));button('cancel',close)
 }
 if(kind==='guard'){
  const title=lessons.guard[0]+' ・ '+['初級','中級','上級'][guardRank];
  modal('<div class="lesson"><span>'+(show?'大サーカス':practice?'練習':'本番')+'　'+title+'</span><button id="cancel">中断</button></div><canvas class="dojo" id="trainCanvas" width="1280" height="720"></canvas>');
  const cv=$('trainCanvas');
  button('cancel',close);
  const music=sound&&ac?fetch('audio/dojo-guard.m4a').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)):null;
  Promise.all([load('art/dojo-clock.webp'),load('art/dojo-warrior.webp'),music]).then(([bg,sheet,track])=>{
   if(!cv.isConnected||$('overlay').hidden)return;
   if(!consume())return trainMenu(kind);
   cv.dataset.ambient='active';
   silenceBgm();
   const stop=guardGame(cv,bg,sheet,guardRank,ac,track,results,{
    resume:()=>{delete cv.dataset.ambient;syncBgm()},
    block:()=>{if(samples.tan)sample('tan',0,0,.55,1,.9)},
    ash:(g,x,y,bob)=>R.draw(g,rig,{x,y,scale:.408,dir:1,mode:'idle',stance:33,sink:8+bob,bow:7,
     nearArm:[1.02,1.92,1],farArm:[1.27,1.58,1],weapon:null})
   });
   button('cancel',()=>{stop();close()})
  },()=>{
   if(!cv.isConnected||$('overlay').hidden)return;
   if(show)return circusShow();
   trainMenu(kind);$('content').querySelector('p').textContent='読み込めませんでした。回数は消費していません。'
  });
  return
 }
 if(duel||fruit){
  const rank=fruit?fruitRank:dojoRank;
  const title=lessons[kind][0]+' ・ '+['初級','中級','上級'][rank];
  modal('<div class="lesson"><span>'+(show?'大サーカス':practice?'練習':'本番')+'　'+title+'</span><button id="cancel">中断</button></div><canvas class="dojo" id="trainCanvas" width="1280" height="720"></canvas>');
  const cv=$('trainCanvas');
  button('cancel',close);
  const names=fruit?['ash','targets']:['garden','master'];
  const files=names.map(n=>load('art/dojo-'+n+'.webp'));
  if(duel&&sound&&ac)files.push(...['wind','tan'].map(async name=>{
   const r=await fetch('audio/dojo-'+name+'.mp3');
   return ac.decodeAudioData(await r.arrayBuffer())
  }));
  Promise.all(files).then(images=>{
   if(!cv.isConnected||$('overlay').hidden)return;
   if(!consume())return trainMenu(kind);
   let breeze;
   if(duel){cv.dataset.ambient='quiet';silenceBgm()}
   function quiet(){if(breeze){breeze.stop();breeze.disconnect();breeze=null}}
   const stop=dojoGame(cv,images,fruit,rank,results,{
    wait:()=>{
     if(!images[2]||!sound)return;
     breeze=ac.createBufferSource();breeze.buffer=images[2];
     const volume=ac.createGain();volume.gain.value=.30;
     breeze.connect(volume).connect(ac.destination);breeze.start()
    },
    quiet,
    resume:()=>{if(duel){quiet();delete cv.dataset.ambient;syncBgm()}},
    cue:()=>{
     quiet();
     if(!images[3]||!sound)return;
     const clap=ac.createBufferSource(),volume=ac.createGain();
     clap.buffer=images[3];volume.gain.value=1.32;
     clap.connect(volume).connect(ac.destination);clap.start()
    },
    hit:stone=>play(stone?'hit':'swing'),
    ash:(g,x,y,time,run)=>{
     const breath=Math.sin(time*3.1);
     const pose=run?{mode:'run',speed:315,phase:time*2.2}:{
      mode:'idle',idleTime:time,stance:32,sink:9,bow:7+breath,
      nearArm:[.74,2.29+breath*.06,1],farArm:[1.32,1.96+breath*.04,1]
     };
     R.draw(g,rig,{x,y,scale:.49,dir:1,weapon:null,...pose})
    }
   });
   button('cancel',()=>{stop();close()})
  },()=>{if(cv.isConnected&&!$('overlay').hidden)trainMenu(kind)});
  return
 }
 if(!A.crystalAlt){
  const panel=$('content').firstElementChild;
  imageFor('crystalAlt').then(()=>{
   if(panel?.isConnected&&!$('overlay').hidden)startTraining(kind,practice,show)
  },()=>notice('背景を読み込めませんでした。回数は消費していません。',3));
  return
 }
 if(!consume())return trainMenu(kind);
 const [title,desc,label,total]=lessons[kind];
 modal('<div class="lesson"><span>'+(show?'大サーカス':practice?'練習':'本番')+'　'+title+'</span><button id="cancel">中断</button></div><canvas id="trainCanvas" width="1200" height="440"></canvas><div class="lessonBar"><p id="trainFeedback"></p><button id="trainAction">'+label+'</button></div>','art/leaf-art.webp');
 const cv=$('trainCanvas'),g=cv.getContext('2d'),bt=$('trainAction'),status=$('trainFeedback');
 g.scale(2,2);
 let raf,end=false,last=performance.now(),tm=0,held=false,touch=null,round=0,pts=0,combo=0,best=0,wait=.65,age=0,feedback='',since=9,quality=0;
 let vy=0,gateY=110,trace=[];
 const seed=Math.random()*6,stars=[108,71,142,92,68,136,79,118];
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
  results(pts,best)
 }
 function score(q,msg){
  if(round>=total)return;
  quality=clamp(q,0,1);pts+=quality;round++;combo=q>=.6?combo+1:0;best=Math.max(combo,best);
  feedback=msg||(q>=.94?'会心！':q>=.6?'成功！':'惜しい！');since=0;
  if(q>=.6){tone(450+combo*45,840+combo*66,.11,.036);}else tone(200,95,.14,.03);
  if(round===total)wait=.84;
 }
 function down(){
  if(held||end||round>=total)return;held=true;bt.classList.add('active');unlock();
 }
 function up(){
  if(!held)return;held=false;bt.classList.remove('active');
 }
 function key(e){if(e.code!=='Space')return;e.preventDefault();e.stopImmediatePropagation();if(e.type==='keyup')up();else if(!e.repeat)down()}
 function blur(){held=false;touch=null;bt.classList.remove('active')}
 for(const el of [bt,cv]){
  el.onpointerdown=e=>{if(touch!==null)return;e.preventDefault();touch=e.pointerId;el.setPointerCapture(touch);down()};
  el.onpointerup=e=>{if(e.pointerId===touch){touch=null;up()}};
  el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===touch)blur()};
  el.oncontextmenu=e=>e.preventDefault()
 }
 addEventListener('keydown',key,true);addEventListener('keyup',key,true);addEventListener('blur',blur);
 button('cancel',()=>{clean();close()});
 function loop(now){
  if(end)return;if(!cv.isConnected||$('overlay').hidden){clean();return}
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;tm+=dt;since+=dt;
  if(wait>0){wait-=dt;if(wait<=0){if(round===total){finish();return}age=0}}
  else age+=dt;
  const n=Math.min(total-1,round),bg=A.crystalAlt;
  g.drawImage(bg,0,0,600,220);
  g.fillStyle='#0b1538ad';g.fillRect(0,0,600,220);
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
  rect(8,5,584,28,'#102720cd');say(round+' / '+total,58,25,15);say(combo+' 連続',300,25,15);say(Math.round(pts*100/total)+' 点',539,25,16);
  if(since<.62){const x=123,y=gateY;
   if(quality>=.6)for(let j=0;j<9;j++){const a=j*TAU/9,r=15+since*99;jewel(x+Math.cos(a)*r,y+Math.sin(a)*r,5*(1-since/.62))}
   say(feedback,342,203,18,quality>.58?'#fff190':'#ffb897')
  }
  status.textContent=since<.61?feedback:'押して上昇・離して下降';
  raf=requestAnimationFrame(loop)
 }
 raf=requestAnimationFrame(loop)
}

function startBattle(i,d,j=0,mist=false,crossing=false){if(!mp.sync&&!missionOpen(i,j))return;if(mpGuest()&&!mp.sync){notice('ホストが冒険先を選びます',2);return}if(!mpGuest())mp.runId++;
 if(!i&&!j&&!mist&&!crossing&&!mp.paired&&!trial&&(!debugScene||debugScene==='woodland'||debugScene==='continue'))return startForest(d);
 prepareBattle(i,d,j,mist);notice('WAVE 1　魔物の群れ！',2);syncBgm()}
function prepareBattle(i,d,j,mist){
 loadCombatAudio();
 clearActions();
 stage=i;field=i;mission=j;difficulty=d;mode='battle';
 document.body.classList.remove('overworld','village');
 p=players[0]=player(level(),profile);p.x=width()*.42;p.z=235;p.maxHp=maxHp();restoreTeam();p.heal=profile.sail&&!mp.paired?3:2;cam=clamp(p.x-W*.5,0,width()-W);
 run={shared:mp.paired,mist,startLevel:level(),wave:1,intermission:false,bag:{},toSpawn:gladeEasy()?4:9+(d?4:0),spawnQueue:mist?MistBeasts.wave(1):i?['lantern','snail']:['golem','frog','crane'],spawnTimer:.2,wait:0,lint:0,material:0,kills:0,xp:0,absorbed:0,elapsed:0,done:false};
 monsters=[];particles=[];drops=[];floaters=[];shots=[];effects=[];combo=0;comboTime=0;hitstop=0;shake=0;close();hud();
}
// A first-clear memory follows the parcel across the six missions.
const moonLetters=[
 ['水たまりに、月がひとつ。紙の耳をそっと映してみた。','風が吹いた。水の中のうさぎだけ、ぴょんと跳ねた。'],
 ['水晶の壁に、百匹のうさぎ。どの子も右耳が少し短い。','短い耳を直しかけて、やめた。あの子が笑ったのは、この顔だ。'],
 ['祭りの笛がやむと、袋の中で、かさりと音がした。','「ねえ、月に着いたら、私も少し遊んでいっていい？」']
];
function mistExit(won){
 button('return',()=>{close();blackout(()=>woods.backFromMist(won))});
 if(!won)button('retry',woods.mistBattle);
}
function report(won){
 if(!run||run.done)return;if(mpGuest()&&!mp.sync)return;run.done=true;run.won=won;const r=run;const bonus=won?(gladeEasy()?5:15+difficulty*10):0;
 const credit=n=>r.shared&&!won?Math.floor(n*.5):n;
 const lint=credit(r.lint)+bonus,earned={};
 profile.lint+=r.shared?lint:bonus;
 const material=r.shared?grantMaterial(stage?'crystal':'forest',credit(r.material)):0;
 for(const [k,v] of Object.entries(r.bag))if(mats[k])earned[k]=r.shared?grantMaterial(k,credit(v)):v;
 const xp=r.xp+(won?17:0);
 giveAshXp(xp-r.absorbed);
 const learned=learnedMoves(r.startLevel);
 const sailReward=r.forest?'':earnSailXp(r.trail?xp-r.absorbed:xp);
 if(r.mist){
  save();play(won?'win':'pop');
  if(won&&r.trail)return blackout(()=>woods.backFromMist(true));
  if(won&&!mp.paired){
   wrapUp(['霧が晴れた！','◆ ＋'+lint+' リント　EXP ＋'+xp,'橋の向こうに古い宝箱が見える。'],
    [['木霊の木道へ',()=>blackout(()=>woods.backFromMist(true))]]);
   return
  }
  modal('<p class="eyebrow">霧笛の街道</p><h2>'+(won?'霧が晴れた！':'霧に包まれた……')+'</h2><p>◆ ＋'+lint+' リント　EXP ＋'+xp+'</p><p>'+(won?'橋の向こうに古い宝箱が見える。':'三叉路で体勢を立て直そう。')+'</p><button id="return">'+(won?'木霊の木道へ':'三叉路へ')+'</button>'+(won?'':'<button id="retry">もう一度挑む</button>'),'art/fork-shops.webp');
  mistExit(won);
  return
 }
 const first=won&&!profile.fieldClears[stage][mission];if(won){profile.clears[stage]++;profile.fieldClears[stage][mission]=true}save();play(won?'win':'pop');
 const hill=won&&!stage&&!mission&&!profile.sawMoon&&!mp.paired;
 const support=!won&&gladeEasy()&&profile.rank===1&&!profile.ownedWeapons.includes(2)&&!profile.forgeAid;
 if(support){
  profile.forgeAid=true;
  profile.lint+=5;
  save()
 }
 if(won&&!mp.paired){
  const forest=!stage&&!mission;
  const unlocked=forest?'月見の丘への道が開いた！':!mission?'次のステージ「'+missions[stage][1].name+'」が解放！':
   ['古樹の奥地を踏破！','宵祭りの里への道が開いた！','宵祭りの里踏破！'][stage];
  const loot=Object.entries(earned).filter(([,n])=>n>0).map(([k,n])=>mats[k]+' ＋'+n);
  if(material)loot.unshift(mats[stage?'crystal':'forest']+' ＋'+material);
  wrapUp([
   first?'✧ '+moonLetters[stage][mission]:'討伐クリア！',
   Math.floor(r.elapsed)+' 秒　◆ ＋'+lint+' リント　EXP ＋'+xp,
   loot.join('　'),'アッシュ Lv.'+level()+(learned||nextMove()),sailReward,first&&unlocked
  ],[
   [forest?'森の奥へ進む':'フィールドへ戻る',()=>blackout(()=>{
    if(hill){profile.moonTrail=true;save()}
    openMap(stage,forest?'cleared':'mission'+mission);
    if(hill)notice('森の奥に「月見の丘」が現れた！　月印へ ↑',4)
   })],
   ['もう一度挑戦',()=>blackout(()=>startBattle(stage,difficulty,mission))]
  ]);
  return
 }
 modal('<p class="eyebrow">'+zones[stage].name+'</p><h2>'+(won?'討伐クリア！':'力尽きた…')+'</h2><div class="result"><div>時間<b>'+Math.floor(r.elapsed)+' 秒</b></div><div>リント<b>＋'+lint+'</b></div><div>素材<b>＋'+(material+Object.values(earned).reduce((a,v)=>a+v,0))+'</b></div></div><p>アッシュ　EXP ＋'+xp+'　Lv.'+level()+(learned||nextMove())+'</p>'+(sailReward?'<p>'+sailReward+'</p>':'')+(first?'<p>✧　'+moonLetters[stage][mission]+'</p>':'')+'<p>'+Object.entries(earned).filter(([k,v])=>v>0).map(([k,v])=>mats[k]+' ＋'+v).join('　')+'</p><p>'+(first?(stage===0&&mission===0?'月見の丘への道が開いた！':mission===0?'次のステージ「'+missions[stage][1].name+'」が解放！':stage===0?'古樹の奥地を踏破！':stage===1?'宵祭りの里への道が開いた！':'宵祭りの里踏破！'):won?'手に入れた素材で剣を強化しよう！':'拾った報酬の一部を持ち帰った。')+'</p><button id="return">'+(won&&stage===0&&mission===0?'森の奥へ進む':support?'鍛冶支援 ＋5リントを受け取り、町へ':'フィールドへ戻る')+'</button><button id="retry">もう一度挑戦</button>',zones[stage].bg);button('return',()=>{
  if(won&&stage===0&&mission===0&&!mpGuest()){
   if(hill){profile.moonTrail=true;save()}
   openMap(0,'cleared');
   if(hill)notice('森の奥に「月見の丘」が現れた！　月印へ ↑',4);
   return
  }
  if(support){openVillage();return}
  if(mpGuest()){close();notice('ホストの帰還を待っています',2)}else openMap(stage,'mission'+mission)});button('retry',()=>{if(mpGuest()){close();notice('ホストの再挑戦を待っています',2)}else startBattle(stage,difficulty,mission)})
}
function arriving(){return monsters.find(e=>e.intro!=null)}
function introduce(e,dt){
 if(!e.intro)notice('',0);
 const old=e.intro;
 e.intro+=dt;
 if(interior?.vault?.area)interior.vault.frame(dt,RootVault.onFloor(p),e,e.intro<2.36);
 if(old<.5&&e.intro>=.5){
  shake=e.kind==='baku'?14:8;
  if(e.kind==='baku')bakuFX.horn();else tone(125,620,.29,.13,'triangle')
 }
 if(old<.88&&e.intro>=.88)play('slash');
 shake=Math.max(0,shake-dt*55);
 if(e.intro>=BossStage.duration){
  delete e.intro;resetInput();p.inv=Math.max(p.inv,.65)
 }
}
function gladeEasy(){return stage===0&&mission===0&&!difficulty&&!mp.paired}
// Keep the opening forest gentler than the subsequent routes. Drop rates
// and experience are independent of the combat tuning.
function enemyHealth(hp,boss,floor,easy){
 if(!floor)return hp;
 const opening=easy&&floor.area&&floor.area.id<=9;
 return Math.round(hp*(opening?(boss?.95:.82):(boss?1.12:1.24)))
}
function spawn(boss=false,spot=null){
 const kinds=mission===1?[...zones[stage].enemies,zones[stage].enemies[2],zones[stage].enemies[1]]:zones[stage].enemies,queued=!boss&&run?.spawnQueue?.length?run.spawnQueue.shift():null,kind=spot?.kind||(bakuArena()?'baku':run.mist?(boss?'fogLion':queued||'bellFox'):boss?(stage===2?'ryu':'boss'):queued||kinds[Math.floor(rand(0,kinds.length))]),side=Math.random()<.5?-1:1;
 let x=clamp(p.x+side*(queued?rand(340,500):rand(470,690)),65,width()-65),z=rand(45,arenaDepth()-35);
 if(kind==='baku'){x=p.x+750;z=p.z}
 const hp=kind==='baku'?MistBaku.spec.hp:MistBeasts.roster[kind]?.hp??(boss?(stage===2?980+mission*120+300*difficulty:620+mission*80+240*difficulty):({thorn:190,mushroom:168,slime:145,acorn:176,bat:145,frog:132,crane:118,lantern:158,snail:285,hedgehog:180,golem:255,wisp:155,chochin:172,kingyo:126,omen:206,taiko:238,hyoshigi:150,nezumi:118,kitsune:196,matsuri:265}[kind]||160)+difficulty*55)
 const health=enemyHealth(hp,boss,interior?.vault,gladeEasy());
 monsters.push({id:Math.random(),kind,boss,x,z,hp:health,max:health,dir:-side,vx:0,vz:0,hit:0,wind:0,cd:rand(1.0,2.4),slow:0,burn:0,stun:0,seed:rand(0,7),born:.3,r:kind==='baku'?82:boss?(stage===2?92:68):kind==='bat'||kind==='crane'||kind==='kingyo'?27:kind==='golem'?46:kind==='snail'?38:32,...spot})
 if(kind==='boss'||kind==='baku'){
  const e=monsters.at(-1);
  e.intro=0;e.born=0;e.dir=p.x<e.x?-1:1;
  if(!spot&&kind==='boss'){e.x=clamp(p.x+(p.x<width()/2?455:-455),110,width()-110);e.dir=p.x<e.x?-1:1}
  resetInput()
 }
}
function collectLoot(k,value){
 // Paired battles still synchronise the host's counters at the result screen.
 if(!run.shared){
  if(k==='coin')profile.lint+=value;
  else value=grantMaterial(k,value);
 }else if(k!=='coin')value=Math.max(0,Math.min(value,MAT_CAP-carried(k)));
 if(k==='coin')run.lint+=value;
 else run.bag[k]=(run.bag[k]||0)+value;
 return value
}
function addDrop(x,z,kind,value){drops.push({x,z,h:rand(25,55),vy:rand(170,285),vx:rand(-155,155),vz:rand(-90,90),kind,value,age:0})}
// Each enemy bead carries exactly one EXP. The clear bonus stays on the results screen.
const enemyXp=e=>e.boss?12:4;
let lastPoko=-1;
function collectBead(f){
 f.life=0;
 if(f.woods){giveAshXp(1)}
 else if(run&&!run.done&&run.absorbed<run.xp){
  run.absorbed++;giveAshXp(1);
  if(run.absorbed===run.xp)save()
 }
 if(samples.poko&&t-lastPoko>.038){
  sample('poko',0,0,.23,rand(.94,1.18),.8);lastPoko=t
 }
}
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
function burst(e,heavy,count=enemyXp(e),pool=particles){
 const pal=beadPalettes[e.kind]||beadPalettes.slime,dir=Math.sign(e.vx)||p.dir;
 for(let i=0;i<count;i++){const angle=rand(0,TAU),speed=rand(110,e.boss?520:380),size=rand(22,29);
  pool.push({bead:true,woods:pool!==particles,delay:.26+i*.075,x:e.x+Math.cos(angle)*rand(3,14),z:e.z+Math.sin(angle)*rand(3,14),h:rand(12,e.boss?118:66),vx:Math.cos(angle)*speed+dir*35,vz:Math.sin(angle)*speed*.67,vy:rand(145,e.boss?360:300),a:rand(0,TAU),spin:0,size,color:pal[i%pal.length],life:5,landed:false,roll:rand(0,TAU),bounces:0});
 }
 if(pool===particles)effects.push({type:'beadPop',x:e.x,z:e.z,h:e.boss?70:35,life:.32,max:.32,color:pal[1],boss:e.boss});
}
function updateParticle(f,dt){
 f.life-=dt;
 if(!f.bead){f.x+=f.vx*dt;f.z+=f.vz*dt;f.h+=f.vy*dt;f.vy-=1050*dt;f.a+=f.spin*dt;if(f.h<=0){f.h=0;f.vy=Math.abs(f.vy)*.31;f.vx*=.62;f.vz*=.62;f.spin*=.62}return}
 if(f.landed&&(f.delay-=dt)<=0){
  if(!f.origin)f.origin={x:f.x,z:f.z};
  const u=Math.min(1,-f.delay/.39),k=u*u*(3-2*u);
  f.x=f.origin.x+(p.x-f.origin.x)*k;
  f.z=f.origin.z+((f.woods?200:p.z)-f.origin.z)*k;
  f.h=(65+(p.h||0))*k+55*Math.sin(u*Math.PI);
  f.roll+=dt*17;
  if(u===1)collectBead(f);
  return
 }
 // The bead keeps its lateral momentum when it touches the ground, then actually rolls.
 f.x+=f.vx*dt;f.z+=f.vz*dt;let speed=Math.hypot(f.vx,f.vz);
 if(f.landed){const drag=Math.pow(.12,dt);f.vx*=drag;f.vz*=drag;f.roll+=speed*dt/Math.max(3,f.size*.5);if(speed<4)f.vx=f.vz=0}
 else{f.h+=f.vy*dt;f.vy-=1270*dt;f.roll+=speed*dt/Math.max(4,f.size*.5)*.7;
  if(f.h<=0){f.h=0;const impact=Math.abs(f.vy);f.bounces++;f.vx*=.86;f.vz*=.86;if(impact>75&&f.bounces<3)f.vy=impact*.41;else{f.vy=0;f.landed=true}
   if(impact>100&&run&&t-(run.lastBeadTick||-1)>.085){run.lastBeadTick=t;tone(rand(780,1400),rand(450,680),.045,.014,'sine')}
  }
 }
 const edge=(f.woods?laneWidth():width())-12;
 if(f.x<12||f.x>edge){f.x=clamp(f.x,12,edge);f.vx*=-.38}
 if(f.z<12||f.z>arenaDepth()-12){f.z=clamp(f.z,12,arenaDepth()-12);f.vz*=-.38}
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
 c.save();let x=sx(f.x),y=f.woods?631+(f.z-200)*.18:sy(f.z);c.globalAlpha=Math.min(1,f.life*(f.bead?3.5:3));
 if(f.bead){let size=f.size*(.85+f.z/arenaDepth()*.24),r=size*.5;
  ellipse(c,x,y,r*.96,Math.max(1,r*.42),'#162b2355');
  c.translate(x,y-f.h-r);
  if(f.origin){c.shadowColor="#ffe598";c.shadowBlur=10}
  // Rotate the actual bead illustration so the threading hole rolls with it.
  c.rotate(f.a+f.roll);
  const im=art.beads[f.color]||art.beadSprites[0];c.drawImage(im,-r,-r,size,size);
 }else{ellipse(c,x,y,3,1.4,'#252c2540');c.translate(x,y-f.h);c.rotate(f.a);c.fillStyle=f.color;c.fillRect(-f.size/2,-f.size/3,f.size,f.size*.7);c.fillStyle='#ffffff85';c.fillRect(-f.size/2,-f.size/3,f.size,1)}
 c.restore()
}
function drawBeadPop(e){const k=1-e.life/e.max,r=(e.boss?48:25)+(e.boss?125:77)*k;
 c.save();c.translate(sx(e.x),sy(e.z)-e.h);c.globalAlpha=(1-k)*.85;c.strokeStyle=e.color;c.lineWidth=5*(1-k)+1;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
 c.strokeStyle='#fff8d8';c.lineWidth=2;for(let j=0;j<8;j++){const a=j*TAU/8+.2;c.beginPath();c.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);c.lineTo(Math.cos(a)*r*1.13,Math.sin(a)*r*1.13);c.stroke()}c.restore()
}
function advanceImpulse(e,dt){
 const decay=Math.pow(.012,dt),distance=(decay-1)/Math.log(.012);
 if(interior?.vault)interior.vault.move(e,e.vx*distance,e.vz*distance);
 else{e.x+=e.vx*distance;e.z+=e.vz*distance}
 e.vx*=decay;e.vz*=decay
}
function vulnerable(e){
 return e.intro==null&&e.hp>0&&e.phase!=='vanish'&&!(e.room!=null&&e.born>0)
}
function damage(e,n,heavy=false,opts={}){
 if(!vulnerable(e))return false;
 // A wooden edge glances off the boss. Training can make up the difference.
 if(e.boss&&gladeEasy()&&atk()<27)n=Math.max(1,Math.round(n*(.46+.54*(atk()-20)/7)));
 if(mpGuest()&&!opts.remote){mpSend({kind:'hit',enemy:e.id,n,heavy,dir:opts.dir||p.meleeDir||p.dir,x:p.x,z:p.z});e.hit=.12;floaters.push({x:e.x,z:e.z,h:64,s:String(n),life:.4,heavy,color:style().light});return false}
 const st=opts.remote?(styles[mp.remote?.rank]||style()):style(),dir=opts.dir||p.meleeDir||p.dir;e.hp-=n;
 if(!opts.dot){
  EnemyReaction.strike(e,dir,heavy,st.knock,e.z-(opts.originZ??p.z),opts.smash,opts.rapid);
  if(e.kind==='baku')e.hit=e.hitDuration=.09;
  e.stun=Math.max(e.stun||0,st.stun||0);
  if(heavy||st.stun)e.wind=0;
  e.cd=Math.max(.25,e.cd);
  if(st.slow)e.slow=st.slow;
  if(st.burn){e.burn=st.burn;e.burnTick=.65}
 }
 if(!opts.rapid)floaters.push({x:e.x,z:e.z,h:e.boss?130:64,s:String(n),life:.63,heavy,color:opts.dot?'#ffab68':st.light});combo++;comboTime=2.2;
 if(!opts.dot&&(!opts.rapid||heavy)){for(let i=0;i<(heavy?12:6);i++)particles.push({x:e.x,z:e.z,h:rand(20,70),vx:rand(-140,140),vz:rand(-75,75),vy:rand(70,160),a:rand(-3,3),spin:rand(-8,8),size:rand(3,7),color:i%2?st.color:st.light,life:rand(.22,.52)})}
 if(e.hp>0)return false;
 if(e.forestId){
  forestRecord().defeated[e.forestId]=daylight.dayIndex;
  const xp=enemyXp(e);giveAshXp(xp);earnSailXp(xp);run.absorbed+=xp
 }
 if(e.kind==='baku')bakuFX.horn();
 earnCloudXp(enemyXp(e));
 run.xp+=enemyXp(e);burst(e,e.boss||heavy);if(t-(run.lastPop||-1)>.045){play('pop');run.lastPop=t}run.kills++;
 if(Ink.rollsOrb())addDrop(e.x,e.z,'ink',Ink.refill(level(),profile));
 addDrop(e.x,e.z,'coin',gladeEasy()?(e.boss?5:2):(e.boss?22:7+difficulty*2));
 if(gladeEasy()&&[2,5,8].includes(run.kills))addDrop(e.x,e.z,run.kills===5?'forest':'ore',1);
 if(!gladeEasy()&&!e.boss&&Math.random()<.48){const type=e.kind==='acorn'||e.kind==='mushroom'||e.kind==='frog'?'forest':e.kind==='thorn'||e.kind==='lantern'?'crystal':e.kind==='bat'||e.kind==='crane'?'fang':'ore';addDrop(e.x,e.z,type,1)}
 if(!e.boss&&Math.random()<.09)addDrop(e.x,e.z,stage?'flame':'fang',1);
 if(!e.boss&&Math.random()<.02)addDrop(e.x,e.z,'core',1);
 if(e.boss){addDrop(e.x,e.z,'core',1);if(stage===1&&difficulty)addDrop(e.x,e.z,'flame',1)}
 p.hp=Math.min(p.maxHp,p.hp+1);return true
}
function evadeLight(){
 if(t-p.evadedAt<.42)return;
 p.evadedAt=t;tone(1550,2550,.13,.054);tone(2480,1750,.21,.028)
}
function hurt(n,fromX,fromZ,shot){
 if(p.hp>0&&p.inv&&t-p.rollAt<.42)evadeLight();
 if(p.inv||p.dodge||p.dash||p.charge?.kind==='slash'||p.slashPose>0||p.hp<=0)return false;
 if(shot&&CloudDragon.absorb(profile,p,shot)){
  const gain=CloudDragon.equipped(profile,'support').id==='guard'?Math.min(CloudDragon.refill,Math.max(0,Ink.capacity(level(),profile)-p.mp)):0;
  p.mp+=gain;
  effects.push({type:'inhale',counter:p.cloudCounter,gain,shot:{...shot},dir:p.dir,life:.68,max:.68});
  tone(340,1690,.42,.07,'triangle');
  return true
 }
 p.hitAt=t;p.hp=Math.max(0,p.hp-Math.max(1,n-def()));p.inv=.78;p.melee=0;p.comboQueued=false;p.chain=0;p.charge=null;combo=0;comboTime=0;let dx=p.x-fromX,dz=p.z-fromZ,dist=Math.max(1,Math.hypot(dx,dz));p.kx=dx/dist*440;p.kz=dz/dist*280;shake=9;flash=.12;hurtSound();return true}
function addShot(owner,type,x,z,angle,damage,opts={}){const speed=opts.speed||360;shots.push({owner,type,x,z,px:x,pz:z,h:opts.h??38,vx:Math.cos(angle)*speed,vz:Math.sin(angle)*speed,damage,life:opts.life||1.25,r:opts.r||18,color:opts.color||'#ffc469',light:opts.light||'#fff5d4',age:0,angle})}
function angleTo(x,z,xx,zz){return Math.atan2(zz-z,xx-x)}
function bossTargets(fn){
 fn(p,1);
 if(withSail()&&buddy&&p.sailHp>0)fn(buddy,2);
 if(mpHost()&&mpSame()&&mp.remote.hp>0)fn(mp.remote,4)
}
function bossHit(e,q,id,n){
 if(id===1)hurt(n,e.x,e.z);
 else if(id===2)hurtSail(n);
 else mpHurtRemote(n,e.x,e.z)
}
const amberFX={
 planes:AmberKing.walls(Woodland.ringEdges,RootVault.scale),
 clang(e,w){
  shake=7;
  const hz=900+e.bounces%3*95;
  tone(hz,hz*.93,.21,.12);tone(hz*2.68,hz*2.64,.16,.051);tone(385,110,.08,.085,'triangle');
  for(let i=0;i<23;i++)particles.push({x:e.x-w.nx*74,z:e.z-w.nz*74,h:65,vx:w.nx*420+rand(-370,370),vz:w.nz*420+rand(-370,370),vy:rand(45,480),a:rand(0,7),spin:rand(-12,12),size:rand(4,12),life:.32,heavy:true,color:i%2?'#ffbb34':'#fffceb'})
 },
 targets:bossTargets,hit:bossHit,
 cue(action){tone(98,action==='furrow'?320:890,.64,.07,'triangle')},
 charge(){tone(280,50,.48,.11,'triangle');shake=5},
 stop(){tone(150,38,.27,.12,'triangle');shake=8},
 crack(f){
  tone(345,80,.14,.045,'triangle');
  for(let i=0;i<9;i++)particles.push({x:f.x,z:f.z,h:10,vx:rand(-200,200),vz:rand(-95,95),vy:rand(170,430),a:rand(0,7),spin:rand(-9,9),size:rand(3,9),life:.42,heavy:true,color:i%2?'#ffac22':'#fff3a4'})
 },
 open(){tone(420,1140,.34,.08)},
 sap(e,a){addShot('enemy','resin',e.x,e.z,a,15,{speed:475,r:16,h:35,life:3.6,color:'#ff8b00'})}
};
const slimeFX={
 targets:bossTargets,hit:bossHit,
 cue(action){
  if(CrownSlime.names[action])notice(CrownSlime.names[action],1.1);
  tone(180,action==='rain'?1200:580,CrownSlime.windup[action],.06,'triangle')
 },
 fire(e,a){addShot('enemy','jelly',e.x,e.z,a,10,{speed:305,r:18,h:24,life:2.4,color:'#40f7ff'})},
 impact(b){
  const big=b.kind==='boss'||b.r>100;
  if(big)shake=10;
  tone(big?183:435,big?47:160,big?.37:.12,big?.14:.04,'triangle')
 },
 children:e=>monsters.filter(o=>o.parentBoss===e.id&&o.hp>0),
 split(e){
  for(let i=-1;i<=1;i++)spawn(false,{kind:'slime',parentBoss:e.id,x:e.x,z:e.z,
   room:e.room,hp:36,max:36,vx:i*420,vz:i?180:-400,cd:1})
 },
 drain(e){
  for(const child of slimeFX.children(e)){
   child.hp=0;e.hp=Math.min(e.max,e.hp+Math.round(.04*e.max));
   effects.push({type:'beam',x:child.x,z:child.z,tx:e.x,tz:e.z,h:35,color:'#77ffb6',life:.23})
  }
 }
};
const bakuFX={
 horn(){tone(122,59,1.12,.14,'triangle');tone(184,88,.91,.065)},
 pull(e,dt){
  if(p.dodge||p.dash||p.h>12)return;
  const dx=e.x-p.x,dz=e.z-p.z,d=hypot(dx,dz)||1;
  const step=clamp(d-110,0,dt*185);
  if(interior?.vault)return interior.vault.move(p,dx/d*step,dz/d*step);
  p.x=clamp(p.x+dx/d*step,40,width()-40);p.z=clamp(p.z+dz/d*step,30,arenaDepth()-22)
 },
 blast(e,a){
  for(let j=-2;j<=2;j++)addShot('enemy','fogHorn',e.x,e.z,a+j*.32,15,{speed:325,h:26,r:26,color:'#9ff5ff',life:2.1})
 },
 slam(e){
  shake=12;tone(130,33,.38,.16,'triangle');
  const {radius,damage}=MistBaku.attackZone(e);
  bossTargets((q,id)=>{if(hypot(q.x-e.x,q.z-e.z)>=radius)return;
   if((q.h||0)<36)bossHit(e,q,id,damage);
   else if(id===1)evadeLight()})
 },
 charge(e){
  bossTargets((q,id)=>{
   if(!(e.contacts&id)&&Math.abs(q.x-e.x)<128&&Math.abs(q.z-e.z)<MistBaku.attackZone(e).halfLane&&(q.h||0)<90){
    e.contacts|=id;bossHit(e,q,id,run?.trail?32:20)
   }
  })
 }
};
function fireEnemy(e){
 function strike(hits,damage){
  if(hits(p))hurt(damage,e.x,e.z);
  if(withSail()&&buddy&&hits(buddy))hurtSail(damage);
  if(mpHost()&&mpSame()&&!e.rushRemoteHit&&hits(mp.remote)){
   mpHurtRemote(damage,e.x,e.z);
   if(e.rush)e.rushRemoteHit=true
  }
 }
 const type=e.action||'bite',a=angleTo(e.x,e.z,e.tx,e.tz),plus=difficulty*3;
 if(type==='rush'){
  if(!e.rush){e.rush=MistBeasts.rushLength;e.heading=a;e.rushRemoteHit=false;tone(450,100,.21,.05);return}
  strike(q=>q.h<45&&hypot(q.x-e.x,q.z-e.z)<42,14+plus);
  return
 }
 if(e.kind==='fogLion'||type==='pearl'||type==='bubble'){
  MistBeasts.volley(e,a,plus,addShot);
  if(e.kind==='fogLion')tone(158,46,.49,.12,'triangle');
  else if(type==='bubble')tone(320,780,.2,.05);
  else tone(940,610,.13,.04);
  return
 }
 if(type==='roll'||type==='stomp'){const roll=type==='roll',reach=roll?190:125; if(roll){e.vx=Math.cos(a)*620;e.vz=Math.sin(a)*480} const hits=q=>{const dx=q.x-e.x,dz=q.z-e.z;return q.h<45&&(roll?dx*Math.cos(a)+dz*Math.sin(a)>0&&dx*Math.cos(a)+dz*Math.sin(a)<reach&&Math.abs(-dx*Math.sin(a)+dz*Math.cos(a))<42:hypot(dx,dz)<reach)};strike(hits,(roll?14:19)+plus);if(!roll)for(let i=0;i<8;i++)addShot('enemy','ring',e.x,e.z,i*TAU/8,10+plus,{speed:190,h:12,life:.65,r:13,color:'#c5b78c'});return}
 if(type==='bite'){strike(q=>hypot(q.x-e.x,q.z-e.z)<(e.boss?120:72)&&q.h<48,(e.boss?24:10)+plus);return}
 if(type==='tongue'){effects.push({type:'beam',x:e.x,z:e.z,tx:e.tx,tz:e.tz,h:30,life:.22,max:.22,color:'#ff9fb5'});strike(q=>hypot(q.x-e.x,q.z-e.z)<175&&q.h<52,11+plus);tone(520,240,.12,.05,'triangle');return}
 if(type==='swoop'){e.vx=Math.cos(a)*580;e.vz=Math.sin(a)*430;strike(q=>hypot(q.x-e.x,q.z-e.z)<285&&q.h<70,13+plus);tone(700,320,.16,.05,'triangle');return}
 if(type==='beam'){effects.push({type:'beam',x:e.x,z:e.z,tx:e.tx,tz:e.tz,h:37,life:.28,max:.28,color:'#aff4ff'});const vx=e.tx-e.x,vz=e.tz-e.z,len=Math.max(1,vx*vx+vz*vz);
  strike(r=>{
   const u=clamp(((r.x-e.x)*vx+(r.z-e.z)*vz)/len,0,1);
   return hypot(r.x-e.x-vx*u,r.z-e.z-vz*u)<31&&r.h<63
  },23+plus);return}
 const angles=type==='spore'?[-.32,0,.32]:type==='fan'?[-.48,-.24,0,.24,.48]:type==='ring'?Array.from({length:e.kind==='snail'?8:10},(_,i)=>i*TAU/(e.kind==='snail'?8:10)):[0];
 for(let d of angles)addShot('enemy',type,e.x,e.z,a+d,(type==='ring'?(e.kind==='snail'?12:21):type==='spore'?13:type==='fan'?11:15)+plus,{speed:type==='ring'?(e.kind==='snail'?240:285):type==='spore'?310:type==='fan'?330:400,h:type==='ring'?18:36,life:2.6,r:type==='ring'?21:16,color:type==='spore'?'#e391ff':type==='ring'?'#ff9874':type==='fan'?'#ffb35c':'#ffa96a',light:'#fff5d2'});
 tone(390,160,.14,.06,'triangle')
}
function windReturn(fx){
 if(!fx.counter||profile.cloudRest||p.hp<=0)return;
 const target=CloudDragon.counterTarget(p,monsters,e=>vulnerable(e)&&(!interior?.vault||e.room===interior.vault.room));
 if(!target)return;
 const pose=CloudDragon.flight(profile),scale=sc(p.z)/.4;
 let x=p.x-fx.dir*(pose.behind-pose.size*.64)*scale;
 if(interior?.vault&&!interior.vault.walkable(x*RootVault.scale,p.z*RootVault.scale))x=p.x;
 const dist=hypot(target.x-x,target.z-p.z);
 addShot('pet','windReturn',x,p.z,angleTo(x,p.z,target.x,target.z),Math.round(atk()*1.2),
  {h:p.h+pose.above*scale,speed:940,life:1,r:22,color:'#80ffe9'});
 const b=shots.at(-1);
 b.target=target.id;b.originHeight=b.h;b.flight=Math.max(.1,dist/940);
 tone(1040,310,.26,.07,'triangle')
}
function petTarget(e){
 return vulnerable(e)&&(!interior?.vault||e.room===interior.vault.room)
}
function tickShots(dt){
 if(p.petCd>0)p.petCd=Math.max(0,p.petCd-dt);
 if(CloudDragon.swift(profile)&&!profile.cloudRest&&!effects.some(e=>e.type==='inhale'||e.type==='dragonCast')){
  const cast=CloudDragon.cast(profile,p,monsters,petTarget);
  if(cast){
   effects.push(cast);
   floaters.push({x:p.x,z:p.z,h:210,s:cast.skill.name,life:.76,color:'#b2fff5'});
   tone(350,950,.26,.06)
  }
 }
 if(p.cloudCd>0)p.cloudCd=Math.max(0,p.cloudCd-dt);
 for(let b of shots){b.life-=dt;b.age+=dt;if(b.life<=0)continue;
 const target=b.type==='windReturn'&&monsters.find(e=>e.id===b.target);
 if(b.type==='windReturn'){
  if(!target||!vulnerable(target)){b.life=0;continue}
  const dx=target.x-b.x,dz=target.z-b.z,d=hypot(dx,dz)||1;
  const step=Math.min(940,d/dt);
  b.vx=step*dx/d;b.vz=step*dz/d;
  b.h=44+(b.originHeight-44)*Math.max(0,1-b.age/b.flight)
 }
 const harmless=b.type==='resin'&&!AmberKing.guide(b,p);
 if(b.type==='bubble')b.h=27+7*Math.sin(b.age*6+b.angle);
 b.px=b.x;b.pz=b.z;b.x+=b.vx*dt;b.z+=b.vz*dt;
 if(interior?.vault&&!interior.vault.walkable(b.x*RootVault.scale,b.z*RootVault.scale)){b.life=0;continue}
 if(b.x<-80||b.x>width()+80||b.z<-90||b.z>arenaDepth()+90){b.life=0;continue}
 if(target){
  if(hypot(target.x-b.x,target.z-b.z)<=target.r+b.r&&b.h<=enemyHeight(target)){
   b.life=0;damage(target,b.damage,false,{dir:Math.sign(b.vx)||p.dir,originZ:b.pz});
   effects.push({type:'windFlare',x:b.x,z:b.z,life:.48,max:.48})
  }
  continue
 }
 if(!harmless&&b.owner==='enemy'){if(b.age>.09&&hypot(p.x-b.x,p.z-b.z)<b.r+21&&p.h<b.h+24){if(hurt(b.damage,b.px,b.pz,b)||p.inv||p.dodge||p.dash)b.life=0}if(b.life>0&&b.age>.09&&withSail()&&buddy&&p.sailHp>0&&hypot(buddy.x-b.x, buddy.z-b.z)<b.r+21&&b.h+24>0){hurtSail(b.damage);b.life=0}
 if(b.life>0&&b.age>.09&&mpHost()&&mpSame()&&mp.remote.hp>0&&hypot(mp.remote.x-b.x,mp.remote.z-b.z)<b.r+21&&mp.remote.h<b.h+24){mpHurtRemote(b.damage,b.px,b.pz);b.life=0}}
 }
 shots=shots.filter(b=>b.life>0).slice(-180);for(let e of effects){
  if(e.type==='dragonCast'){
   if(profile.cloudRest||p.hp<=0||CloudDragon.equipped(profile,'combat')!==e.skill){e.life=0;continue}
   CloudDragon.strike(e,dt,monsters,petTarget,(enemy,skill,dir)=>{
    damage(enemy,Math.round(atk()*skill.power),skill.id!=='breath',{dir,smash:skill.id==='dive',rapid:skill.id==='breath'})
   })
  }
  if(e.type==='inhale'&&e.life>.31&&e.life-dt<=.31){
   tone(880,1820,.16,.075);
   if(e.counter)windReturn(e);
   if(e.gain)floaters.push({x:p.x-87*e.dir,z:p.z,h:p.h+186,s:'＋'+e.gain,life:.92,heavy:false,color:'#82f5ff'})
  }
  e.life-=dt
 }
 effects=effects.filter(e=>e.life>0)
}
function beginAttack(){if(interior?.vault?.area?.peaceful)return;if(woods.live())return woods.strike();
 if(paused||mode!=='battle'||run?.done||p.hp<=0||p.dodge||p.dash||p.charge||p.slashPose>0)return;
 let next=p.melee>0?Math.min(3,p.combo+1):p.chain>0?p.combo%3+1:1;
 if(p.melee>0){if(p.melee<.17)p.comboQueued=true;return}
 if(angleViews){
  const m=movement();
  AshAngles.face(p,m.x,m.z);
  p.cutX=p.depth?p.aimX:p.dir;p.cutZ=p.depth?p.aimZ:0
 }
 carrySword.ready();p.combo=next;p.melee=ashCombos[next].duration;p.meleeDir=p.dir;p.comboQueued=false;p.hitDone=false;p.chain=.52;
 play('swing')
}
function strikeCore(inRange){
 const f=interior?.vault,r=f?.roots;
 if(!r?.hp||f.room!==0||!inRange(RootVault.inBattle(r.core)))return false;
 const left=r.hit();
 notice(left?'根の核　あと '+left+' 撃':'根がほどけた！　東の橋が開いた',2.6);
 if(!left){play('win');shake=9}
 return true
}
function contact(e){
 const h=e.boss?86:e.kind==='golem'?64:['bat','crane','lantern','wisp'].includes(e.kind)?58:36;
 contacts.push({x:e.x,z:e.z,h,dir:p.meleeDir,combo:p.combo,time:t})
}
function drawContacts(){
 for(const mark of contacts){
  SwordImpact.draw(c,sx(mark.x),sy(mark.z)-mark.h,mark,t-mark.time,style())
 }
}
function swordFeedback(count){
 const beat=SwordImpact.pulse(p.combo,count);
 const i=lastHitSound=lastHitSound===0?1:0;
 sample('hit',i,i*.4,i===0?.35:.28,beat.pitch,.57);
 tone(beat.bass,52,p.combo===3?.115:.071,p.combo===3?.105:.068,'triangle');
 hitstop=Math.max(hitstop,beat.stop);
 shake=Math.max(shake,beat.shake);
 flash=Math.max(flash,p.combo===3?.13:.055)
}
function meleeHit(){
 let hits=0;
 const heavy=p.combo===3,reach=SwordImpact.reach(p.combo,equipped().range);
 if(strikeCore(a=>{
  if(angleViews&&p.cutZ)a=AshAngles.relative(p,a);
  const dx=(a.x-p.x)*p.meleeDir;
  return dx>=-55&&dx<=reach.forward+35&&Math.abs(a.z-p.z)<reach.depth+28
 })){hits++;contact(RootVault.inBattle(interior.vault.roots.core))}
 for(const e of monsters){
  if(!vulnerable(e)||!SwordImpact.touches(p,angleViews&&p.cutZ?AshAngles.relative(p,e):e,reach))continue;
  hits++;contact(e);
  damage(e,Math.round(atk()*(heavy?1.55:p.combo===2?1.08:1)),heavy)
 }
 const st=style();for(let j=0;j<7;j++)particles.push({x:p.x+p.meleeDir*rand(38,102),z:p.z+rand(-20,20),h:rand(28,85)+p.h,vx:p.meleeDir*rand(75,205),vz:rand(-65,65),vy:rand(25,110),a:rand(-3,3),spin:rand(-10,10),size:rand(3,7),color:j%2?st.color:st.light,life:rand(.18,.4)});
 if(hits){swordFeedback(hits)}
}
function aimDirection(){
 const [x,z]=readInput(),n=Math.hypot(x,z);return n>.08?{x:x/n,z:z/n}:{x:p.dir,z:0};
}
function actionRequest(name){if(arriving()||interior?.vault?.area?.peaceful||paused||mode!=='battle'||run?.done||p.hp<=0)return;const [x,z]=readInput();const dir=name==='jump'&&Math.hypot(x,z)<=.08?{x:0,z:0}:aimDirection();if(name==='slash'){cast(dir);return}input[name]=dir}
function chargeOtsu(dir){
 if(paused||mode!=='battle'||run?.done||p.hp<=0||p.charge||p.dash||p.slashCd>0)return;
 if(!spendInk(glyphMoves[0].cost))return;
 const duration=.09;
 if(Math.abs(dir.x)>.08)p.dir=dir.x>0?1:-1;
 p.melee=0;p.comboQueued=false;p.chain=0;p.charge={kind:'slash',dir,time:duration,max:duration};
 p.slashCd=9;p.inv=Math.max(p.inv,.37);p.kx=p.kz=0;p.dodge=0;hitstop=0;p.slashFacing=p.dir;
 play('charge');
}
let tracing=false;
let chiriAudio;
// Geometry is sampled again on release. Use the same predicates for markers and hits.
function skillArea(id,dir,ring=0){
 const facing=Math.sign(dir.x)||p.dir;
 if(id==='乙'){
  const x=p.x+dir.x*100,z=p.z+dir.z*72;
  return {x,z,hits:e=>hypot(e.x-x,e.z-z)<240,draw:()=>c.ellipse(sx(x),sy(z),240,sy(z+240)-sy(z),0,0,TAU)}
 }
 const box=(l,r,h,pad=true)=>({
  hits:e=>{
   const d=pad?e.r:0;
   return sx(e.x)>=l-d&&sx(e.x)<=r+d&&Math.abs(e.z-p.z)<=h+d
  },
  draw:()=>c.rect(l,sy(p.z-h),r-l,sy(p.z+h)-sy(p.z-h))
 });
 if(id==='風'){
  const area=Kaze.area(p.x,p.z,dir);
  return {...area,draw:()=>c.ellipse(sx(area.x),sy(area.z),area.rx,sy(area.z+area.rz)-sy(area.z),0,0,TAU)}
 }
 if(id==='回'){
  const r=kaiRadii[ring];
  return {...box(sx(p.x)-r,sx(p.x)+r,r,false),x:p.x,z:p.z}
 }
 if(id==='塵'){
  const x=sx(p.x),end=x+facing*445;
  return box(Math.min(x,end),Math.max(x,end),102)
 }
 if(id==='山'){
  const peaks=Yama.peaks(clamp(sx(p.x)+facing*65,425,W-425),facing);
  const hits=e=>Yama.target(peaks,sx(e.x),e.z-p.z,e.r);
  return {peaks,hits,draw:()=>{for(const v of peaks)box(v.x-v.width/2,v.x+v.width/2,155).draw()}}
 }
 const visible=e=>sx(e.x)>=0&&sx(e.x)<=W;
 if(id==='閃')return {hits:e=>visible(e)&&Math.abs(e.z-p.z)<=150+e.r,draw:box(0,W,150).draw};
 return {hits:visible,draw:()=>c.rect(0,sy(0),W,sy(arenaDepth())-sy(0))}
}
function previewSkill(id,dir){
 const area=skillArea(id,dir);
 c.save();
 if(interior?.vault){
  const scale=battleZoom()*RootVault.scale;
  c.scale(scale,scale)
 }
 SkillFan.mark(c,area.draw);
 if(id==='回')SkillFan.mark(c,skillArea(id,dir,1).draw);
 for(const e of monsters)if(vulnerable(e)&&area.hits(e)){
  SkillFan.mark(c,()=>c.ellipse(sx(e.x),sy(e.z),Math.max(24,e.r),13,0,0,TAU))
 }
 c.restore()
}
function createChiri(dir,mult){
 const facing=Math.sign(dir.x)||p.dir,reach=445;
 const area=skillArea('塵',dir);
 const targets=monsters.filter(e=>e.hp>0&&area.hits(e)).map(e=>({e,total:0,last:-1}));
 const power=skillPower()*mult;
 let index=0,started=false;
 function pose(x,u){
  R.draw(c,rig,{x,y:0,dir:1,mode:'idle',scale:.45,weapon:heldWeapon(),
   stance:50,sink:18+u*13,bow:12+u*19,bladeAngle:12,
   nearArm:[-.42+1.85*u,1.86-.25*u,1],farArm:[-1.4,-1.07,1]})
 }
 return {
  name:'塵',duration:Chiri.duration,dark:.25,impact:0,
  behind(g,t){
   g.save();g.globalAlpha=.92*Chiri.unit((t-.52)/.23)*Chiri.unit((Chiri.duration-t)/.36);
   g.fillStyle='#100314';g.fillRect(-24,-24,1328,768);g.restore()
  },
  paint(g,t){
   const scale=interior?.vault?battleZoom()*RootVault.scale:1;
   g.save();g.scale(scale,scale);
   Chiri.paint(g,t,sx(p.x),sy(p.z),facing,reach,heldWeapon(),pose);
   for(const q of targets)if(q.last>=0)Chiri.sparks(g,sx(q.e.x),sy(q.e.z)-(q.e.boss?95:45),t,q.last)
   g.restore()
  },
  update(t){
   if(!started){
    started=true;
    if(sound&&ac?.state==='running'){
     if(!chiriAudio){
      const data=Chiri.sound(24000);
      chiriAudio=ac.createBuffer(1,data.length,24000);chiriAudio.copyToChannel(data,0)
     }
     const source=ac.createBufferSource();source.buffer=chiriAudio;
     source.connect(ac.destination);source.start()
    }
   }
   while(index<Chiri.hits.length&&t>=Chiri.hits[index]){
    const big=index===Chiri.hits.length-1;
    if(big)combatSound('critical');
    for(const q of targets)if(q.e.hp>0){
     const n=Chiri.amount(power,index),before=q.e.hp;
     damage(q.e,n,big,{dir:facing,rapid:true,smash:big});
     q.total+=before-q.e.hp;q.last=index;
     if(!big){q.e.vx=q.e.vz=0;q.e.wind=0}
    }
    index++
   }
   const age=t-Chiri.hits[index-1];
   this.impact=!index?0:t>=Chiri.final?Chiri.unit(1-age/.35):.18*Chiri.unit(1-age/.055)
  },
  finish(){
   for(const {e,total} of targets)if(total)floaters.push({x:e.x,z:e.z,h:e.boss?130:64,s:String(total),life:.68,heavy:true,color:style().light});
   p.dir=facing;p.inv=Math.max(p.inv,.4);
  }
 }
}
function createAme(dir,mult){
 const facing=Math.sign(dir.x)||p.dir;
 const area=skillArea('雨',dir);
 const targets=monsters.filter(e=>e.hp>0&&area.hits(e))
  .map(e=>({e,x:sx(e.x),y:sy(e.z)}));
 const hand={x:sx(p.x)+55*facing,y:sy(p.z)-128};
 const power=skillPower()*mult;
 let index=0,opened=false,charging=false;
 return {
  name:'雨',duration:Ame.duration,impact:0,dark:.58,
  paint(g,t){
   const raise=Ame.unit((t-.61)/.18)*Ame.unit((3.47-t)/.4);
   R.draw(g,rig,{x:sx(p.x),y:sy(p.z),dir:facing,mode:'idle',scale:.42,
    stance:34,bow:-14*raise,nearArm:[.54+1.7*raise,.85+1.89*raise,1],farArm:[-.68,-.27,1]});
   Ame.paint(g,t,A.ame,hand,targets)
  },
  update(t){
   if(!opened&&t>=.72){opened=true;tone(330,1650,.49,.07);play('swing')}
   if(!charging&&t>=2.57){charging=true;tone(1400,90,.34,.1,'triangle')}
   while(index<Ame.hits.length&&t>=Ame.hits[index]){
    const big=Ame.hits[index]===Ame.final;
    if(!combatSound(big?'burst':'cut6',big?1:1.15+index*.11,big?1:.7)){
     if(big){play('slash');tone(120,26,.55,.24,'triangle')}
     sample('tan',0,0,big?.5:.17,big?.62:1.15+index*.14,big?.95:.46)
    }
    for(const {e} of targets)if(e.hp>0){
     damage(e,Math.round(power*(big?.63:.13)),big,{dir:Math.sign(sx(e.x)-640)||facing})
    }
    index++
   }
   this.impact=index?Ame.unit(1-(t-Ame.hits[index-1])/.28)*(index===Ame.hits.length?1:.16):0
  },
  finish(){
   p.inv=Math.max(p.inv,.36);
  }
 }
}
function createYama(dir,mult){
 const facing=Math.sign(dir.x)||p.dir,foot=sy(p.z);
 const {peaks,hits}=skillArea('山',dir);
 const targets=new Map();
 for(const e of monsters){
  const peak=hits(e);
  if(e.hp>0&&peak)targets.set(e,{peak,lift:0})
 }
 let slammed=false,index=0;
 const power=Math.round(skillPower()*mult*1.08);
 return {
  name:'山',duration:Yama.duration,impact:0,dark:.09,
  lift:e=>targets.get(e)?.lift||0,
  behind(g,t){
   g.save();g.globalAlpha=.81*Yama.unit((t-.58)/.31)*Yama.unit((Yama.duration-t)/.55);
   g.fillStyle='#10091b';g.fillRect(-24,-24,1328,768);g.restore();
   Yama.paint(g,t,peaks,foot,A.yama)
  },
  paint(g,t){
   const drop=Yama.unit((t-.7)/.17)**2*(1-Yama.unit((t-2.37)/.39));
   R.draw(g,rig,{x:sx(p.x),y:foot,dir:facing,mode:'idle',scale:.42,weapon:heldWeapon(),
    stance:38,sink:8+45*drop,bow:5+28*drop,bladeAngle:-23+144*drop,
    nearArm:[1.5-drop,2.8-2.45*drop,1],farArm:[1.7-drop,2.5-2*drop,1]})
   Yama.debris(g,t,peaks,foot,true)
  },
  update(t){
   if(!slammed&&t>=Yama.slam){slammed=true;if(!combatSound('rubble'))play('slash');tone(210,42,.3,.09)}
   while(index<peaks.length&&t>=peaks[index].at){
    const peak=peaks[index++];
    if(!combatSound(index===peaks.length?'blast':'strike',1.1-index*.08))sample('tan',0,0,.32,1.1-index*.16,.88);
    for(const [e,q] of targets)if(q.peak===peak){
     damage(e,power,true,{dir:Math.sign(e.x-p.x)||facing});
     e.stun=Math.max(e.stun||0,e.boss?.12:.32)
    }
   }
   this.impact=index?Yama.unit(1-(t-peaks[index-1].at)/.21)*.63:0;
   for(const [e,q] of targets){
    const h=Math.min(sy(e.z)-(e.boss?205:118),q.peak.height+70);
    q.lift=Yama.lift(t-q.peak.at,h)*(e.boss?.42:e.kind==='golem'||e.kind==='snail'?.72:1)
   }
  },
  finish(){
   p.inv=Math.max(p.inv,.35);
  }
 }
}
function createKaze(dir,mult){
 const area=skillArea('風',dir),facing=Math.sign(dir.x)||p.dir;
 const scale=interior?.vault?battleZoom()*RootVault.scale:1;
 const x=sx(p.x),foot=sy(p.z),cx=sx(area.x),cy=sy(area.z);
 const power=skillPower()*mult;
 const targets=new Map(monsters.filter(e=>vulnerable(e)&&area.hits(e)).map((e,i)=>[e,{i,lift:0}]));
 let launched=false,cut=false,index=0;
 return {
  name:'風',duration:Kaze.duration,dark:.28,impact:0,
  lift:e=>targets.get(e)?.lift||0,
  behind(g,t){
   g.save();g.scale(scale,scale);Kaze.vortex(g,t,cx,cy,false);g.restore()
  },
  paint(g,t){
   g.save();g.scale(scale,scale);
   Kaze.paint(g,t,x,foot,facing,cx,cy,(px,py,d,k,u,end)=>{
    const seq=ashCombos[k+1];
    drawArmoredSlash(g,A.slash,heldWeapon(),{combo:k+1,meleeDir:d,melee:seq.duration-seq.hit*u-end},px,py,.45)
   });
   g.restore()
  },
  update(t){
   this.dark=Kaze.dark(t);
   if(!launched&&t>=.71){launched=true;sample('swing',0,0,.18,1.3,.8)}
   if(!cut&&t>=Kaze.cut){
    cut=true;if(!combatSound('cut11'))play('slash');tone(220,45,.45,.09,'triangle')
   }
   while(index<Kaze.hits.length&&t>=Kaze.hits[index]){
    const last=index===Kaze.hits.length-1;
    for(const e of targets.keys())if(vulnerable(e)){
     damage(e,Math.max(1,Math.round(power*(last ? .55 : .21))),last,{dir:facing,rapid:!last,originZ:area.z});
     if(!last){e.vx=e.vz=0;e.wind=0}
    }
    if(!last||!combatSound('impact'))sample('tan',0,0,last ? .32 : .12,last ? .73 : 1.15+.1*index,.5);
    index++
   }
   this.impact=Math.max(0,.6-Math.abs(t-.73)/.18,1-Math.abs(t-Kaze.cut)/.19,1-Math.abs(t-Kaze.hits[3])/.21)*.49;
   for(const [e,q] of targets){
    const height=Math.max(0,Math.min(270,sy(e.z)-105))*(e.boss ? .27 : 1);
    q.lift=Kaze.lift(t,height,q.i)
   }
  },
  finish(){
   p.dir=facing;p.inv=Math.max(p.inv,.35);
  }
 }
}
function createSen(dir,mult){
 const facing=Math.sign(dir.x)||p.dir,foot=sy(p.z);
 const power=Math.round(skillPower()*mult*.94);
 const area=skillArea('閃',dir);
 const targets=monsters.filter(e=>e.hp>0&&area.hits(e))
  .map(e=>({e,at:Sen.hitAt(sx(e.x),facing),elapsed:0,hit:false})).sort((a,b)=>a.at-b.at);
 const track=bgmActive,music=bgmNodes[track];
 let dashed=false,cut=false,count=0;
 const pose=x=>drawIssenPose(c,x,0,.43,1);
 return {
  name:'閃',duration:Sen.duration,impact:0,dark:.66,
  paint(g,t){Sen.paint(g,t,facing,foot,pose)},
  update(t){
   if(!dashed&&t>=Sen.start){
    dashed=true;
    if(music)bgmFade(music,0,.12);
    sample('swing',0,0,.19,1.55,.9);tone(1700,150,.15,.06)
   }
   const age=t-Sen.impact;
   this.impact=age<0?0:Sen.unit(1-age/.46);
   this.dark=age<0?.68:.24;
   if(!cut&&age>=0){
    cut=true;if(!combatSound('cut9'))play('slash');tone(140,35,.4,.1,'triangle')
   }
   for(const target of targets){
    const {e,at}=target;
    if(t<at)break;
    if(!target.hit){
     target.hit=true;count++;
     damage(e,power,true,{dir:facing});
     sample('tan',0,0,.16,1+count*.05,.45)
    }
    const elapsed=Math.min(.23,(t-at)*.4),dt=elapsed-target.elapsed;
    if(dt>0){
     advanceImpulse(e,dt);
     e.x=clamp(e.x,40,width()-40);e.z=clamp(e.z,25,arenaDepth()-17);
     e.hit=Math.max(.04,e.hit-dt);target.elapsed=elapsed
    }
   }
  },
  finish(){
   if(music&&sound&&bgmActive===track)bgmFade(music,bgmTracks[track].level,.35);
   p.dir=facing;
   const end=clamp(cam+(facing>0?W-125:125),50,width()-50);
   if(interior?.vault)interior.vault.move(p,end-p.x,0);else p.x=end;
   p.kx=p.kz=p.dodge=0;p.inv=Math.max(p.inv,.45);
  }
 }
}
function canSelectSkill(){
 return !skillFan?.cooldown&&mode==='battle'&&!mp.paired&&!arriving()&&!interior?.vault?.area?.peaceful&&!paused&&!changingScene&&p.hp>0&&!p.slashCd&&!p.charge&&!p.dash&&!run?.done
}
let trialPage=0;
function preparedSkills(){
 return trial?glyphMoves.slice(trialPage,trialPage+3):battleMoves(profile,level())
}
function cast(dir=aimDirection(),glyph){
 if(mp.paired){if(profile.otsuLearned!==false)chargeOtsu(dir);return}
 if(!canSelectSkill())return;
 const move=preparedSkills().find(m=>m.id===glyph);
 if(!move||!spendInk(move.cost))return;
 tracing=paused=true;resetInput();
 p.melee=0;p.comboQueued=false;p.chain=0;
 const kai=glyph==='回',hits=kai?kaiHits:otsuHits,mult=gemSkill(profile);
 function release(){
  document.body.classList.remove('otsuActive');
  tracing=paused=false;resetInput();hud()
 }
 p.slashCd=trial?0:9;
 document.body.classList.add('otsuActive');
 const scene=glyph==='風'?createKaze(dir,mult):glyph==='塵'?createChiri(dir,mult):glyph==="雨"?createAme(dir,mult):glyph==='閃'?createSen(dir,mult):glyph==='山'?createYama(dir,mult):null;
 const draw=otsuScene(dir,kai,scene);
 let start,hit=0,swing=0,recoil=0,charged=false;
 function tick(now){
  start??=now;
  const sec=(now-start)/1000;
  // Align the rising slash samples' loudest transients with the release.
  if(!charged&&(glyph==='風'||glyph==='閃')){
   const wind=glyph==='風',at=wind?Kaze.cut-.8:Sen.impact-.7;
   if(sec>=at){charged=true;combatSound(wind?'gale':'dash')}
  }
  if(scene){
   scene.update(sec);
   draw(Math.min(sec,scene.duration));
   if(sec<scene.duration)requestAnimationFrame(tick);
   else{scene.finish();release()}
   return
  }
  while(swing<hits.length&&sec>=hits[swing]-.105){
   const clip=kai?['cut5','cut10'][swing]:['cut6','cut7','cut9'][swing];
   if(!combatSound(clip,swing===2?.93:1.08)&&samples.swing)sample('swing',swing,swing*.34,.28,swing===2?.93:1.4,.77);
   swing++
  }
  while(hit<hits.length&&sec>=hits[hit]){
   if(!samples.combat&&samples.tan)sample('tan',0,0,.3,1,.98);
   if(kai)executeSkill(dir,mult,false,hit);
   else if(hit===hits.length-1)executeSkill(dir,mult,true);
   hit++
  }
  // Only advance recoil after the last hit so the inner square keeps its targets.
  const elapsed=clamp((sec-hits[hits.length-1])*.36,0,.12);
  if(elapsed>recoil){
   const dt=elapsed-recoil;
   for(const e of monsters)if(e.hit>0){
    advanceImpulse(e,dt);
    e.x=clamp(e.x,40,width()-40);e.z=clamp(e.z,25,arenaDepth()-17);
    e.hit=Math.max(0,e.hit-dt)
   }
   recoil=elapsed
  }
  draw(Math.min(sec,otsuDuration));
  if(sec<otsuDuration)requestAnimationFrame(tick);
  else release()
 }
 requestAnimationFrame(tick)
}
function otsuScene(dir,kai,scene){
 render(true,true);
 const field=mk(c.canvas.width,c.canvas.height);
 field.getContext('2d').drawImage(c.canvas,0,0);
 const scale=interior?.vault?battleZoom()*RootVault.scale:1;
 const cx=kai?sx(p.x)*scale:clamp(sx(p.x+dir.x*100)*scale,360,800);
 const cy=kai?(sy(p.z)-40)*scale:clamp((sy(p.z+dir.z*72)-92)*scale,240,318);
 const pose=(x,y,facing,step,u,finish)=>{
  if(finish>.11){
   R.draw(c,rig,{x,y,dir:1,mode:'idle',scale:.55,weapon:heldWeapon(),stance:38,sink:12,bow:9,
    nearArm:[1.15,2.17,1],farArm:[-.86,-.43,1]});
  }else{
   const combo=step+1,seq=ashCombos[combo];
   drawArmoredSlash(c,A.slash,heldWeapon(),{combo,meleeDir:facing,melee:seq.duration-seq.hit*u-Math.max(0,finish)},x,y,.43)
  }
 };
 // Keep the background cached. Only the enemy layer reacts during time stop.
 const actors=monsters.slice().sort((a,b)=>a.z-b.z);
 const drawActors=()=>{
  c.save();c.scale(scale,scale);
  for(const e of actors)drawEnemy(e,scene?.lift?.(e)||0);
  c.restore()
 };
 return sec=>{
  paintOtsu(c,field,A.otsuCut,pose,cx,cy,sec,kai,drawActors,scene);
  c.save();c.scale(scale,scale);
  for(const e of actors){
   if(!e.flashMs)continue;
   EnemyReaction.glint(c,e,sx(e.x),sy(e.z)-(scene?.lift?.(e)||0),enemyHeight(e)*sc(e.z)/.36)
  }
  c.restore()
 }
}
function drawOtsuMark(e){
 const u=1-e.life/e.max;
 c.save();c.translate(sx(e.x),sy(e.z)-e.h-12*u);
 c.globalAlpha=Math.min(1,2*(1-u));
 c.rotate(-.13);
 c.shadowColor='#008aff';c.shadowBlur=16;
 c.lineJoin=c.lineCap='round';
 const r=34+13*u;
 c.beginPath();c.arc(0,0,r*1.36,-.4,5.5);
 c.strokeStyle='#70edff';c.lineWidth=3;c.stroke();
 c.beginPath();c.moveTo(-r,-r*.76);c.lineTo(r,-r*.86);
 c.bezierCurveTo(-r*1.75,r,-r*1.4,r*.8,-r*.35,r*.8);
 c.lineTo(r*.88,r*.8);c.quadraticCurveTo(r*1.16,r*.8,r*1.18,r*.32);
 c.strokeStyle='#117bff';c.lineWidth=12;c.stroke();
 c.strokeStyle='#edffff';c.lineWidth=5;c.stroke();
 for(let i=0;i<9;i++){
  c.rotate(TAU/9);c.fillStyle=i%2?'#fff7ac':'#99faff';
  c.fillRect(52+u*(65+i*4),0,26*(1-u),3)
 }
 c.restore()
}
function skillPower(){return (48+Math.round((equipped().atk-20)*1.2)+(profile.stats.spirit+(profile.moonBoard.bonus.spirit||0))*2)}
function executeSkill(dir,mult=1,otsu=false,ring=null){
 const kai=ring!==null;
 const {x:cx,z:cz,hits:inRange}=skillArea(kai?'回':'乙',dir,ring);
 if(Math.abs(dir.x)>.08)p.dir=dir.x>0?1:-1;
 if(!ring&&!samples.combat)play('skill');
 let n=0;
 const power=Math.round(mult*(kai ? .6 : 1)*skillPower());
 if(strikeCore(inRange))n++;
 for(let e of monsters)if(e.hp>0&&inRange(e)){
  damage(e,power,true,{dir:Math.sign(kai?e.x-p.x:dir.x)||p.dir});n++;
  if(kai&&!ring)effects.push({type:'kaiFlare',x:e.x,z:e.z,life:.48,max:.48});
  if(otsu)effects.push({type:'otsuMark',x:e.x,z:e.z,h:e.boss?78:34,life:.86,max:.86})
 }
 if(kai)p.inv=Math.max(p.inv,.35);

 art.ring={x:cx,z:cz,life:.4,color:style().color};shake=7;if(n){if(!combatSound('strike',1,.8))play('hit');hitstop=.055}flash=.13
}
const remedies=TravelGear.remedies;
const stock=k=>profile[k]||0;
function supplies(){shop('items')}
function recoveryLight(){
 p.healedAt=t;
 tone(485,1160,.57,.045);tone(732,1630,.72,.027)
}
function recoverParty(amount){
 if(mode==='battle')recoveryLight();
 p.hp=Math.min(p.maxHp,p.hp+amount);
 if(withSail()){
  if(!p.sailHp)p.sailInv=1;
  p.sailHp=Math.min(sailStats(profile).maxHp,p.sailHp+amount)
 }
}
function heal(){
 if(paused||mode!=='battle'||run?.done||!canHeal())return;
 const k=p.heal>0?null:stock('bread')?'bread':'herb';
 const item=k?remedies[k]:{name:'支給品',hp:20};
 if(k){profile[k]--;save()}else p.heal--;
 recoverParty(item.hp);hud()
}

function movement(){
 return AshWalk.input(keys,stick?{a:input.x,b:input.z}:null,mode==='village'&&!woods.atFork()&&!leafPlaza&&!interior?.paths)
}
function readInput(){
 if(mode==='battle'&&p.hp<=0)return [0,0];
 const m=movement();return [m.x,m.z]
}
// Only the active scene drives the opening room's existing sandal recording.
let walking=false;
function walkPlayer(dt,motion,distance){
 walking=distance>.005;
 Object.assign(p,AshWalk.advance(dt,p.speed,p.phase,motion,walking))
}
function footAudio(){
 const active=walking&&sound&&!paused&&!changingScene&&!document.hidden;
 const echo=interior&&!interior.summit&&!interior.vault?.area ? .55 : .16;
 if(journey)journey.walking(window,active,echo);
 else hallSound.walking(active,echo)
}
let buddy=null;
// On the world map walk the route Ash actually took, including turns at bridges.
function sailTrail(b,dt,gap=44,speed=206){
 const q=b.path,last=q[q.length-1];
 if(Math.hypot(last.x-p.x,last.z-p.z)>2)q.push({x:p.x,z:p.z});
 let distance=0;
 for(let i=q.length-1;i>0;i--){
  distance+=Math.hypot(q[i].x-q[i-1].x,q[i].z-q[i-1].z);
  if(distance>=gap){q.splice(0,i-1);break}
 }
 const goal=q[0];
 if(SailMotion.move(b,dt,goal.x,goal.z,speed,2.7)<3)b.dir=p.dir
}
function followSail(dt){
 if(!withSail()){buddy=null;return}
 p.sailInv=Math.max(0,p.sailInv-dt);
 if(!p.sailHp){buddy=null;return}
 const plaza=leafPlaza||(interior?.escortPoint?interior:null);
 if(plaza){
  if(!buddy?.plaza){
   const {x,z}=plaza.escortPoint(p);
   buddy={plaza:true,x,z,dir:p.dir,phase:0,speed:0,path:[{x,z},{x:p.x,z:p.z}]}
  }
  sailTrail(buddy,dt,99,460);return
 }
 if(mode==='village'){
  buddy=SailMotion.escort(buddy?.mode===mode?buddy:null,dt,p.x,p.dir,112,52,laneWidth()-52);
  Object.assign(buddy,{mode,z:TOWN_FOOT,cd:0});return
 }
 const battle=mode==='battle',wave=run?.wave;
 if(!buddy||buddy.mode!==mode||buddy.run!==run||buddy.wave!==wave||buddy.field!==field){
  const x=battle?SailMotion.behind(p.x,p.dir,108,40,width()-40):p.x;
  buddy={mode,field,run,wave,x,h:0,z:battle?p.z-22:p.z,dir:p.dir,phase:0,speed:0,cd:0,path:[]};
  if(interior?.vault)Object.assign(buddy,interior.vault.escort);
  if(!battle){
   for(const [dx,dz] of [[-42*p.dir,0],[42*p.dir,0],[0,42],[0,-42]]){
    if(onFieldTrail(p.x+dx,p.z+dz)){buddy.x+=dx;buddy.z+=dz;break}
   }
   buddy.path=[{x:buddy.x,z:buddy.z},{x:p.x,z:p.z}]
  }
 }
 const b=buddy;
 if(!battle){sailTrail(b,dt);return}
 if(!run||p.hp<=0)return;
 b.cd=Math.max(0,b.cd-dt);
 const living=e=>e&&e.hp>0&&!(e.born>0)&&(!interior?.vault||e.room===interior.vault.room);
 const range=(a,e)=>Math.hypot(e.x-a.x,e.z-a.z);
 const ready=e=>living(e)&&Math.abs(e.z-b.z)<39&&Math.abs(e.x-b.x)<94;
 run.breakerCd=Math.max(0,(run.breakerCd||0)-dt);
 if(b.breaker){
  const s=b.breaker;
  if(s.time<SailBreaker.release&&s.time+dt>=SailBreaker.release){
   if(!sailAttackSound('cut11',.78))sample('swing',1,0,.47,.65,.86*sailAttackVolume);
   tone(126,38,.36,.08*sailAttackVolume,'triangle');
   shake=Math.max(shake,4)
  }
  SailBreaker.advance(s,dt,monsters,e=>living(e)&&vulnerable(e),(e,w)=>{
   damage(e,w.power,!e.boss,{dir:w.dir,originZ:w.z,smash:true});
   if(w.hit.size===1&&!sailAttackSound('impact',.9,.8))sample('tan',0,0,.18,.78,.5*sailAttackVolume)
  });
  if(s.time>=SailBreaker.duration)b.breaker=null;
  return
 }
 const locked=b.cd>SailMotion.period-1.21;
 if(run.intermission){b.target=null;b.pending=0}
 if(!locked){
  const danger=monsters.find(e=>living(e)&&e.wind>0&&range(b,e)<195);
  if(danger){
   const dz=b.z<danger.z?-1:1;
   const side=b.z<80?1:b.z>arenaDepth()-80?-1:dz;
   SailMotion.move(b,dt,clamp(b.x+Math.sign(b.x-danger.x)*95,40,width()-40),clamp(b.z+side*105,25,arenaDepth()-20),430);
   return
  }
 }
 if(locked){
  Object.assign(b,SailMotion.advance(dt,b.speed,b.phase,0));
  if(b.pending===1&&!b.chopped&&SailMotion.period-b.cd>=SailMotion.impact-.21){
   b.chopped=true;sailAttackSound('chop')
  }
  // Each cut tests its own arc. A defeated target cannot consume the next cut.
  for(const [strike,at] of [[1,SailMotion.impact],[2,SailMotion.uppercut]]){
   if(b.pending!==strike||b.cd>SailMotion.period-at)continue;
   b.pending=strike===1?2:0;
   const inArc=e=>ready(e)&&(e.x-b.x)*b.dir>=-8;
   const target=inArc(b.target)?b.target:monsters.find(inArc);
   const down=Math.ceil(b.power*.56),amount=strike===1?down:b.power-down;
   if(strike===1){
    const landing=sailLanding(b,sc(b.z));
    effects.push({type:'sailSmash',...landing,z:b.z,life:.37});
    shake=Math.max(shake,5);if(!sailAttackSound('strike',.82))play('hit',sailAttackVolume);
    for(const e of monsters.slice()){
     if(!living(e)||(e!==target&&Math.hypot(e.x-landing.x,(e.z-b.z)*1.45)>119))continue;
     const dir=e.x<b.x?-1:1;
     damage(e,e===target?b.power:Math.ceil(down*.5),!e.boss,{dir,originZ:b.z,smash:true});
     e.stun=Math.max(e.stun||0,e.boss?.12:.38);
    }
   }else if(target&&amount>0){sailAttackSound('cut7',.87);damage(target,amount,false,{dir:b.dir,originZ:b.z})}
  }
  return
 }
 // Hysteresis keeps Sail from shuttling between a distant enemy and Ash.
 const separation=range(b,p);
 if(separation>485)b.returning=true;
 if(separation<155)b.returning=false;
 if(b.returning||run.intermission)b.target=null;
 else if(!living(b.target)||!monsters.includes(b.target)||range(p,b.target)>310){
  b.target=null;
  let best=Infinity;
  for(const e of monsters){
   if(!living(e)||range(p,e)>275)continue;
   const score=range(b,e)+range(p,e)*.65;
   if(score<best){best=score;b.target=e}
  }
 }
 const e=b.target;
 if(!e){
  if(interior?.vault){
   const goal=interior.vault.escort;
   if(range(b,goal)>300)Object.assign(b,goal);
   else if(SailMotion.move(b,dt,goal.x,goal.z,480)<6)b.dir=p.dir;
   return
  }
  const tx=SailMotion.behind(p.x,p.dir,108,42,width()-42);
  if(SailMotion.move(b,dt,tx,clamp(p.z-23,25,arenaDepth()-17),separation>240?540:355)<6)b.dir=p.dir;
  return
 }
 // Approach from this side and line up in depth before planting the boots.
 const dir=Math.sign(e.x-b.x)||b.dir;
 if(!run.breakerCd&&!b.cd&&!profile.breakerOff&&vulnerable(e)&&Math.abs(e.z-b.z)<54&&Math.abs(e.x-b.x)<390){
  b.dir=dir;b.speed=0;b.breaker=SailBreaker.cast(b,sailStats(profile).attack);
  run.breakerCd=SailBreaker.cooldown;
  sample('swing',0,0,.32,.66,.42*sailAttackVolume);
  return
 }
 if(Math.abs(e.z-b.z)>18||Math.abs(e.x-b.x)>79){
  SailMotion.move(b,dt,clamp(e.x-dir*75,35,width()-35),e.z,345);
  b.dir=dir;return
 }
 Object.assign(b,SailMotion.advance(dt,b.speed,b.phase,0));
 b.dir=dir;
 if(!b.cd){b.cd=SailMotion.period;b.pending=1;b.chopped=false;b.power=sailStats(profile).attack}
}
function paintBuddy(){
 const b=buddy;
 if(!b||b.mode!==mode||mp.paired||!p.sailHp||!b.breaker&&p.sailInv>0&&Math.floor(p.sailInv*12)%2)return;
 const battle=mode==='battle',village=mode==='village';
 const x=battle||village?sx(b.x):b.x,y=village?TOWN_FOOT-6:battle?sy(b.z):b.z;
 const size=village?sailTownScale:battle?sc(b.z):.15;
 ellipse(c,x,y,82*size,18*size,'#28162366');
 if(b.breaker){
  const age=b.breaker.time;
  SceneLight.actor(c,x,y,fieldLight(x,y),ctx=>
   drawSail(ctx,A.sailRig,A.sailLimbs,A.sailHands,x,y,size,b.dir,t,b.phase,true,false,age,0,false,SailSkin,false,profile,SailBreaker.pose));
  return
 }
 SceneLight.actor(c,x,y,fieldLight(x,y),ctx=>drawSail(ctx,A.sailRig,A.sailLimbs,A.sailHands,x,y,size,b.dir,t,b.phase,battle||woods.armed(),false,woods.live()?woods.elapsed():SailMotion.period-b.cd,woods.armed()?0:b.speed,false,SailSkin,false,profile))
}
function update(dt){
 walking=false;
 mpTick();t+=dt;if(noticeTime>0){noticeTime-=dt;if(noticeTime<=0)$('notice').textContent=''}
 if(mode==='village'&&!changingScene&&(!paused||woods.conversation)){
  for(const npc of villageNPCs)npc.wand?.tick(dt)
 }
 if(changingScene||paused||mode==='battle'&&run?.done)return;
 if(!trial)FishBook.tick(profile,p,dt);
 if(CloudDragon.swift(profile)&&!trial){
  const wrapped=swiftPose.scene===mode&&swiftPose.wrap===1&&swiftPose.flight===0&&t-swiftPose.time<.12&&p.hp>0;
  const gain=CloudDragon.calm(profile,p,wrapped,dt,Ink.capacity(level(),profile));
  if(gain){
   tone(860,1300,.14,.035);
   if(mode==='battle')floaters.push({x:p.x,z:p.z,h:156,s:'朝凪 ＋'+gain,life:.94,color:'#98faff'})
  }
 }
 if(woods.atFork())return woods.walkFork(dt);
 if(mode!=='battle')followSail(dt);
 carrySword.tick(dt,p.melee>0||p.dash||p.slashPose>0||p.charge);
 if(mode==='village'){updateVillage(dt);if(!changingScene&&!paused)woods.tick(dt);return}
 if(mode!=='battle'){
  walkField(dt,movement(),148/405);
  let near=activeGates().find(a=>Math.hypot(a.x-p.x,a.z-p.z)<(field===0&&a.kind==='mission0'?39:(a.radius||33)));
  if(!near){modalGate=null;clearActions()}else if(!mpGuest()&&modalGate!==near.kind){clearActions();gate(near)}
  return;
 }
 const intro=arriving();
 if(intro){if(!mpGuest())introduce(intro,dt);return}
 while(contacts.length&&t-contacts[0].time>=.22)contacts.shift();
 // Consume only the paused fraction of the frame, including on slow devices.
 if(hitstop>0){
  if(p.charge?.kind==='slash'||p.dash||p.slashPose>0)hitstop=0;
  const held=Math.min(dt,hitstop);
  hitstop-=held;dt-=held;
  if(dt<=0)return
 }
 shake=Math.max(0,shake-dt*40);flash=Math.max(0,flash-dt);
 const floor=interior?.vault;
 const prev=floor&&buddy&&{x:buddy.x,z:buddy.z};
 followSail(dt);
 if(prev&&buddy&&Math.hypot(prev.x-buddy.x,prev.z-buddy.z)<100){
  const dx=buddy.x-prev.x,dz=buddy.z-prev.z;
  Object.assign(buddy,prev);interior.vault.move(buddy,dx,dz)
 }
 const motion=movement(),ix=p.hp>0?motion.x:0,iz=p.hp>0?motion.z:0,n=Math.hypot(ix,iz),speed=motion.v;
 p.inv=Math.max(0,p.inv-dt);p.chain=Math.max(0,(p.chain||0)-dt);p.slashCd=Math.max(0,p.slashCd-dt);p.slashPose=Math.max(0,p.slashPose-dt);comboTime=Math.max(0,comboTime-dt);if(!comboTime)combo=0;
 if(angleViews&&!p.melee&&!p.dodge&&!p.dash&&!p.slashPose&&n>.12){
  AshAngles.face(p,ix,iz)
 }
 if(Math.abs(ix)>.1&&!p.melee&&!p.dash&&!p.slashPose&&p.charge?.kind!=='slash')p.dir=ix>0?1:-1;
 if(mode==='battle'){
 if(input.dodge){const d=input.dodge;input.dodge=false;if(!p.dodge&&!p.dash&&p.charge?.kind!=='slash'&&!(p.dodgeCd>0)){p.rollAt=t;p.dodge=.22;p.dodgeCd=Math.max(.32,.7-profile.stats.agility*.008);p.inv=Math.max(p.inv,.42);p.dx=d.x;p.dz=d.z;if(angleViews){AshAngles.face(p,d.x,d.z)}if(Math.abs(d.x)>.08)p.dir=d.x>0?1:-1;p.melee=0;p.comboQueued=false;play('swing')}}
 p.dodgeCd=Math.max(0,(p.dodgeCd||0)-dt);
 if(input.jump){const d=input.jump;input.jump=false;if(!p.h&&!p.jumpCd){p.vy=535;p.h=1;p.jumpCd=.85;p.airX=d.x;p.airZ=d.z;play('swing')}}
 p.jumpCd=Math.max(0,p.jumpCd-dt);p.land=Math.max(0,p.land-dt);
 if(p.h>0){p.h+=p.vy*dt;p.vy-=1420*dt;if(p.h<=0){p.h=0;p.land=.18;p.landSpeed=-p.vy;p.vy=0;play('landing')}}
 if(input.slash){cast(input.slash);input.slash=false;if(tracing)return}if(p.charge){p.charge.time-=dt;if(p.charge.time<=0){const q=p.charge;p.charge=null;executeSkill(q.dir,gemSkill(profile),true)}}
 if(input.attack||keys.has('KeyJ'))beginAttack();
 if(p.melee){const s=ashCombos[p.combo],before=p.melee;p.melee=Math.max(0,p.melee-dt*equipped().speed);if(!p.hitDone&&s.duration-p.melee>=s.hit){p.hitDone=true;meleeHit()}if(!p.melee&&p.comboQueued){p.comboQueued=false;beginAttack()} }
 }
 if(p.h>0&&n>.08){p.airX=ix;p.airZ=iz}
 const travel=p.dodge?{x:p.dx,z:p.dz}:p.h>0&&n<=.08?{x:p.airX,z:p.airZ}:{x:ix,z:iz};
 const grounded=n>0&&!p.melee&&!p.h&&!p.dash&&!p.slashPose&&!p.dodge;
 const ms=p.dodge?870:p.melee?speed*.20:speed;
 const x0=p.x,z0=p.z,step=dt;
 if(floor){
  interior.vault.move(p,(travel.x*ms+p.kx)*step,(travel.z*ms+p.kz)*step);
  exploreVault(dt,motion);
  if(changingScene||paused||run.done)return
 }else{
 p.x=clamp(p.x+(travel.x*ms+p.kx)*step,50,width()-50);
 p.z=clamp(p.z+(travel.z*ms*.68+p.kz)*step,30,arenaDepth()-22);
 }
 p.kx*=Math.pow(.015,dt);p.kz*=Math.pow(.015,dt);p.dodge=Math.max(0,p.dodge-dt);walkPlayer(dt,motion,grounded?Math.hypot(p.x-x0,p.z-z0):0);

 if(!floor)cam+=(clamp(p.x-W*.48,0,width()-W)-cam)*Math.min(1,dt*5);
 if(mode==='map'){
 let near=gateDefs.find(a=>hypot(a.x-p.x,a.z-p.z)<84);if(!near)modalGate=null;else if(modalGate!==near.kind)gate(near);return
 }
 if(mpGuest()){
  const inhaling=monsters.find(e=>e.kind==='baku'&&e.phase==='inhale');
  if(inhaling)bakuFX.pull(inhaling,dt);
  tickShots(dt);for(let f of particles)updateParticle(f,dt);particles=particles.filter(f=>f.life>0).slice(-580);
  for(let f of floaters){f.life-=dt;f.h+=dt*45}floaters=floaters.filter(f=>f.life>0);if(art.ring)art.ring.life-=dt;return
 }
 run.elapsed+=dt;
 if(run.toSpawn>0){run.spawnTimer-=dt;while(run.spawnTimer<=0&&run.toSpawn>0&&monsters.length<(run.wave===3?5:6)){spawn();run.toSpawn--;run.spawnTimer=Math.max(.6,run.spawnTimer+1.2)}}
 for(let e of monsters){if(e.hp<=0)continue;
 const oldX=e.x,oldZ=e.z;
 if(floor&&e.born>0){
  if(e.born>.48&&e.born-dt<=.48)play('pop');
  e.born=Math.max(0,e.born-dt);continue
 }
 if(floor&&e.room!==floor.room){e.wind=0;e.vx=e.vz=0;continue}
 e.born=Math.max(0,e.born-dt);e.hit=Math.max(0,e.hit-dt);e.cd-=dt;e.slow=Math.max(0,(e.slow||0)-dt);e.stun=Math.max(0,(e.stun||0)-dt);
 if(e.burn>0){e.burn-=dt;e.burnTick-=dt;if(e.burnTick<=0){e.burnTick=.65;damage(e,Math.max(2,Math.round(atk()*.12)),false,{dot:true});if(e.hp<=0)continue}}
 let target=mpHost()&&mpSame()&&mp.remote.hp>0&&(p.hp<=0||hypot(mp.remote.x-e.x,mp.remote.z-e.z)<hypot(p.x-e.x,p.z-e.z))?mp.remote:p;
 if(withSail()&&buddy&&p.sailHp>0&&hypot(buddy.x-e.x,buddy.z-e.z)+65<hypot(p.x-e.x,p.z-e.z))target=buddy;
 let dx=target.x-e.x,dz=target.z-e.z,dist=hypot(dx,dz),body=e.boss?88:42;
 if(e.kind!=='baku')e.dir=(e.wind>0&&MistBeasts.roster[e.kind]?e.tx-e.x:dx)>0?1:-1;
 advanceImpulse(e,dt);
 if(e.kind==='amberKing')AmberKing.update(e,target,dt,amberFX);
 else if(e.kind==='baku'){
  MistBaku.update(e,target,dt,bakuFX,floor?{width:1024/RootVault.scale,depth:512/RootVault.scale}:undefined);
 }
 else if(e.kind==='boss')CrownSlime.update(e,target,dt,slimeFX);
 else if(e.rush>0){
  if(e.hit>0||e.stun>0)e.rush=0;
  else{
   const step=Math.min(e.rush,dt*790);
   e.dir=Math.cos(e.heading)>0?1:-1;
   e.x+=step*Math.cos(e.heading);e.z+=step*Math.sin(e.heading);
   fireEnemy(e);e.rush-=step
  }
 }
 else if(e.wind>0){e.wind-=dt;if(e.wind<=0){fireEnemy(e);e.cd=e.boss?2.1:floor?rand(1.35,2.2):rand(1.7,2.8)}}
 else if(e.hit>0||e.stun>0){}
 else {const beast=MistBeasts.roster[e.kind],ranged=['mushroom','thorn','bat','lantern','wisp'].includes(e.kind),reach=beast?beast.reach:e.boss?440:ranged?320:e.kind==='hedgehog'?190:e.kind==='golem'?115:e.kind==='crane'?265:e.kind==='frog'?150:e.kind==='snail'?105:body+12;
 if(dist>reach){let v=(beast?beast.speed:e.boss?105:e.kind==='bat'?150:e.kind==='crane'?185:e.kind==='frog'?(Math.sin(t*6+e.seed)>0?215:25):e.kind==='golem'?55:e.kind==='hedgehog'?145:e.kind==='snail'?58:e.kind==='lantern'?82:113)+difficulty*15;v*=e.slow>0?.48:1;e.x+=dx/Math.max(1,dist)*v*dt;e.z+=dz/Math.max(1,dist)*v*.76*dt}
 else if(e.cd<=0&&e.born<=0){e.action=beast?MistBeasts.attack(e,dist):e.boss?(dist<115?'bite':Math.random()<.5?'ring':'beam'):e.kind==='mushroom'?'spore':e.kind==='thorn'?'beam':e.kind==='bat'?'dart':e.kind==='frog'?'tongue':e.kind==='crane'?'swoop':e.kind==='lantern'?'fan':e.kind==='hedgehog'?'roll':e.kind==='golem'?'stomp':e.kind==='wisp'?'fan':e.kind==='snail'?'ring':'bite';e.wind=e.action==='beam'?.85:e.action==='ring'?.9:e.action==='bite'||e.action==='tongue'?.46:.60;let a=angleTo(e.x,e.z,target.x,target.z);e.tx=e.x+Math.cos(a)*(e.action==='beam'?850:dist);e.tz=e.z+Math.sin(a)*(e.action==='beam'?850:dist)}
 }
 for(let o of monsters){if(o===e||o.hp<=0)continue;let a=e.x-o.x,b=e.z-o.z,d=hypot(a,b),space=(e.r+o.r)*.64;if(d>1&&d<space){e.x+=a/d*(space-d)*dt*3;e.z+=b/d*(space-d)*dt*3}}
 if(floor){
  const dx=e.x-oldX,dz=e.z-oldZ;
  e.x=oldX;e.z=oldZ;interior.vault.move(e,dx,dz);continue
 }
 const edge=e.kind==='baku'?MistBaku.spec.edge:40;
 e.x=clamp(e.x,edge,width()-edge);e.z=clamp(e.z,e.kind==='baku'?82:25,arenaDepth()-17)
 }
 tickShots(dt);monsters=monsters.filter(e=>e.hp>0);
 for(let f of particles)updateParticle(f,dt);
 particles=particles.filter(f=>f.life>0).slice(-580);
 for(let f of floaters){f.life-=dt;f.h+=dt*45}floaters=floaters.filter(f=>f.life>0);
 for(let d of drops){d.age+=dt;d.h+=d.vy*dt;d.vy-=950*dt;if(d.h<0){d.h=0;d.vy=Math.abs(d.vy)*.28;d.vx*=.64;d.vz*=.64}d.x+=d.vx*dt;d.z+=d.vz*dt;d.x=clamp(d.x,22,width()-22);d.z=clamp(d.z,14,arenaDepth()-14);let collector=mpHost()&&mpSame()&&mp.remote.hp>0&&hypot(mp.remote.x-d.x,mp.remote.z-d.z)<hypot(p.x-d.x,p.z-d.z)?mp.remote:p;let dx=collector.x-d.x,dz=collector.z-d.z,dis=hypot(dx,dz);if(d.age>.2&&(dis<155||d.age>.75)){d.x+=dx/Math.max(1,dis)*Math.min(dis,Math.max(640,dis*8)*dt);d.z+=dz/Math.max(1,dis)*Math.min(dis,Math.max(640,dis*8)*dt)}if(dis<40&&d.age>.18){
  if(d.kind==='ink'){d.taken=true;if(collector===p)takeInkOrb();else mpSend({kind:'inkOrb'});continue}
  const k=d.kind==='material'?(stage?'crystal':'forest'):d.kind,accepted=collectLoot(k,d.value);d.taken=true;floaters.push({x:p.x,z:p.z,h:70,s:d.kind==='coin'?'◆ リント +'+accepted:accepted?mats[k]+' +'+accepted:mats[k]+' 満杯',life:1.15,heavy:false,color:accepted?'#fff1a6':'#e1c6a1'});if(accepted)play('coin')}}
 drops=drops.filter(d=>!d.taken);if(art.ring)art.ring.life-=dt;
 if(floor){
  if(p.hp<=0)useVaultStairs(true);
  return
 }
 if(run.crossing){
  if(p.x<=70||mpHost()&&mpSame()&&mp.remote.x<=70)blackout(()=>openMap(0,'mission0'));
  return
 }
 if(p.hp<=0&&(!mpHost()||!mpSame()||mp.remote.hp<=0)){report(false);return}
 if(!monsters.length&&!run.toSpawn){
  run.wait+=dt;if(run.wait>1.0&&!drops.length&&!particles.some(f=>f.bead)){
   if(!run.intermission){run.intermission=true;shots=[];effects=[];notice(run.wave===finalWave()?run.mist?'霧が晴れた！':'討伐成功！':'WAVE CLEAR！',3);play('win')}
   else if(run.wave===finalWave()&&mpExitReached()){drops=[];report(true)}
   else if(run.wave<finalWave()&&mpExitReached()){run.intermission=false;run.wait=0;run.wave++;p.x=220;p.z=235;cam=0;p.inv=.6;if(mpHost()&&p.hp<=0)p.hp=Math.ceil(p.maxHp*.55);drops=[];shots=[];effects=[];particles=[];if(bakuArena()){
    run.toSpawn=0;run.spawnQueue=[];p.x=width()/2-285;p.z=arenaDepth()/2;cam=width()/2-W/2;
    if(buddy){buddy.x=p.x-90;buddy.z=p.z}
    spawn(true)
   }else if(run.wave===2){run.toSpawn=gladeEasy()?5:17+difficulty*5;run.spawnQueue=run.mist?MistBeasts.wave(2):stage?['snail','lantern','lantern','snail']:['golem','crane','frog','frog','crane'];run.spawnTimer=.1;notice('WAVE 2　魔物の群れ！',2)}else{spawn(true);run.toSpawn=gladeEasy()?1:6+difficulty*3;run.spawnQueue=run.mist?MistBeasts.wave(3):stage?['lantern','snail']:['frog','crane'];run.spawnTimer=.5;if(run.mist)notice('BOSS　霧笛の獅子',2.5)}}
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
function takeInkOrb(){
 const n=Ink.recover(p,level(),profile);
 if(n)floaters.push({x:p.x,z:p.z,h:70,s:'＋'+n,life:1.15,heavy:false,color:'#82f5ff'});
 play('coin')
}
function drawLoot(d){let x=sx(d.x),ground=sy(d.z),y=ground-d.h-12,kind=d.kind==='material'?(stage?'crystal':'forest'):d.kind,rare=kind==='core'||kind==='flame',size=kind==='coin'?24:36;
 if(kind==='ink'){
  c.save();c.translate(x,y+3*Math.sin(d.age*6));
  const g=c.createRadialGradient(-4,-5,1,0,0,14);
  g.addColorStop(0,'white');g.addColorStop(.32,'#71faff');g.addColorStop(.82,'#1550ce');g.addColorStop(1,'#c4ffff');
  c.shadowColor='#38efff';c.shadowBlur=16;c.fillStyle=g;c.beginPath();c.arc(0,0,14,0,Math.PI*2);c.fill();
  c.restore();return
 }
 ellipse(c,x,ground,12,4,'#203b256a');if(rare){c.save();c.globalAlpha=.42+.2*Math.sin(t*6);c.shadowColor=kind==='core'?'#d6a5ff':'#ffb45f';c.shadowBlur=12;ellipse(c,x,y,15,15,kind==='core'?'#ba83f766':'#ff895366');c.restore();text(c,'✦',x+15,y-14,15,'#fff5cd','#73553d')}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(art.loot[kind]||art.loot.ore,Math.round(x-size/2),Math.round(y-size/2),size,size);c.restore()
}
function drawBeam(x,z,tx,tz,h,color,preview){let x1=sx(x),y1=sy(z),x2=sx(tx),y2=sy(tz);c.save();c.lineCap='round';c.strokeStyle=preview?'rgba(255,120,89,.32)':'#8be7ff44';c.lineWidth=preview?38:46;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.strokeStyle=color;c.lineWidth=preview?3:24;if(preview)c.setLineDash([12,12]);c.beginPath();c.moveTo(x1,y1-h);c.lineTo(x2,y2-h);c.stroke();if(!preview){c.shadowColor=color;c.shadowBlur=15;c.strokeStyle='#f1fdff';c.lineWidth=9;c.stroke()}c.restore()}
function drawShot(b,x=sx(b.x),y=sy(b.z)-b.h,ang=Math.atan2(b.vz*.94,b.vx),scale=1){let size=b.r;c.save();c.translate(x,y);c.rotate(ang);if(scale!==1)c.scale(scale,scale);c.shadowColor=b.color;c.shadowBlur=12;c.fillStyle=b.color;c.strokeStyle=b.light;c.lineWidth=2;
 if(b.type==='windReturn'){CloudDragon.blade(c);c.restore();return}
 if(b.type==='jelly'){BossStage.glob(c,0,0,size,false);c.restore();return}
 if(b.type==='fogHorn'){
  c.lineWidth=4;c.strokeStyle='#aeffff';c.beginPath();c.arc(0,0,size,0,TAU);c.stroke();
  c.strokeStyle='#ffffff';c.beginPath();c.arc(0,0,size*.68,-1.4,1.4);c.stroke();c.restore();return
 }
 if(MistBeasts.drawShot(c,b)){c.restore();return}
 c.fillStyle=b.color;c.beginPath();c.moveTo(-size*2,0);c.quadraticCurveTo(0,-size,size,0);c.quadraticCurveTo(0,size,-size*2,0);c.fill();c.fillStyle=b.light;c.beginPath();c.arc(0,0,size*.48,0,TAU);c.fill()
 c.restore()
}

function createBattleArt(){
 // Pre-render shallow depth of field and ground textures once, no texture blur per frame.
 let bgImgs=[,A.forest];
 art.bg=bgImgs.map((im,i)=>{let cv=mk(W+230,H),g=cv.getContext('2d');g.filter='blur(1.6px)';cover(g,im,-12,-35,W+254,H+70);g.filter='none';let sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#192e2929');sky.addColorStop(.4,i===2?'#abd9da17':'#f4deb510');sky.addColorStop(1,'#243f2f44');g.fillStyle=sky;g.fillRect(0,0,cv.width,H);return cv});
 art.altBg=[0].map(i=>{let cv=mk(W+230,H),g=cv.getContext('2d');g.filter='blur(1px)';cover(g,i===2?A.festival:i===0?A.forestAlt:A.crystalAlt,-12,-35,W+254,H+70);g.filter='none';g.fillStyle=i===0?'#213c241c':'#32406020';g.fillRect(0,0,cv.width,H);return cv});
 art.floor=[,,2].map(i=>{let cv=mk(600,430),g=cv.getContext('2d');g.drawImage(A.ground,i===2?600:0,0,600,600,0,0,600,430);if(i===2){g.globalCompositeOperation='color';g.fillStyle='#426d77';g.fillRect(0,0,600,430);g.globalCompositeOperation='source-over';g.fillStyle='#28484b55';g.fillRect(0,0,600,430)}return cv});
 art.vignette=mk(W,H);let g=art.vignette.getContext('2d'),v=g.createRadialGradient(W*.5,H*.48,180,W*.5,H*.48,760);v.addColorStop(0,'#0000');v.addColorStop(.76,'#263e2300');v.addColorStop(1,'#14291f60');g.fillStyle=v;g.fillRect(0,0,W,H);
 art.depthProps=Array.from({length:6},()=>[]);
}
function createVillageArt(){
 // The foreground is a separate transparent image atlas, blurred once at load.
 art.villageNear=Array.from({length:6},(_,i)=>{
  const cv=mk(512,512),g=cv.getContext('2d'),sw=A.villageForeground.width/3,sh=A.villageForeground.height/2;
  g.filter='blur(5px)';g.drawImage(A.villageForeground,(i%3)*sw,Math.floor(i/3)*sh,sw,sh,20,20,472,472);g.filter='none';return cv
 });
}
function depthSprite(frame,layer){
 const size=light?320:512,cv=mk(size,size),g=cv.getContext('2d');
 g.scale(size/512,size/512);
 g.filter=layer===0?'blur(2px) saturate(.72) contrast(.83)':layer===1?'blur(1px)':'blur(9px) saturate(.88)';
 prop(g,frame,256,466,456);return cv
}
// A continuous, world-space terrain canvas with a soft, irregular horizon and an
// organic clearing. The collision rectangle is unchanged and never drawn.
function buildStageGround(zone,variant){
 const pad=180,L=width()+pad*2,cv=mk(L,H),g=cv.getContext('2d'),texture=mk(720,520),tg=texture.getContext('2d');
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

function drawGround(i){if(i===3){art.evening??=eveningRoad();c.drawImage(art.evening,180+cam,0,W,H,0,0,W,H);return}const id=bakuArena()?99:(i-1)*2+mission;
 if(art.groundId!==id){art.stageGround=buildStageGround(i-1,mission);art.groundId=id}
 c.drawImage(art.stageGround,180+cam,0,W,H,0,0,W,H)}
const sceneryRand=n=>{let a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
function drawLayerProp(frame,layer,x,foot,size,flip,alpha=1){
 if(x+size*.58<0||x-size*.58>W)return;
 const im=art.depthProps[frame][layer]??=depthSprite(frame,layer);
 c.save();c.globalAlpha=alpha;c.translate(x,foot);if(flip)c.scale(-1,1);
 c.drawImage(im,-size*.5,-size*466/512,size,size);c.restore()
}
// Distant illustration, intermediate silhouettes, near edge foliage and foreground
// each follow their own camera speed. All props are purely visual.
function drawDepthScenery(zone,variant,layer){if(light&&layer===0&&zone!==2)return;if(zone===2){if(!layer)lanterns();return}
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
 // Keep the foreground below the fighting lane, independent of actor positions.
 const seed=zone*99+variant*21;
 for(let j=-2;j<14;j++){
  const n=j+seed,x=j*440+(sceneryRand(n)-.5)*180-cam*1.48;
  const size=155+sceneryRand(n+5)*94,foot=H+size*(.49+sceneryRand(n+33)*.13);
  const frame=zone?4:[1,5,0,2,1][((j+variant)%5+5)%5];
  drawLayerProp(frame,2,x,foot,size,j%2!==0)
 }
 // Sparse near-lens trunks and rock shapes at a second, faster speed.
 for(let j=-1;j<8;j++){
  const n=j+seed+91,x=j*910+sceneryRand(n)*250-cam*1.72,size=zone?260:320,foot=H+size*.55;
  drawLayerProp(zone?4:0,2,x,foot,size,j%2!==0)
 }
}
function lightDust(){for(let i=0;i<35;i++){let x=(i*139+Math.sin(t*.6+i)*24)%W,y=120+(i*73)%540+Math.sin(t*.9+i)*15,a=.17+.18*(.5+.5*Math.sin(t*1.8+i));ellipse(c,x,y,i%3?1.5:2.6,i%3?1.5:2.6,mode==='battle'&&stage===1?'rgba(180,244,255,'+a+')':'rgba(255,240,179,'+a+')')}}

// New paper enemies are drawn as layered cut-paper shapes, so no image asset is needed.
function paperPoly(pts,fill,stroke='#5a4632'){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
function paperBlob(cx,cy,rx,ry,n=28){const pts=[];for(let i=0;i<n;i++){const a=i/n*TAU;pts.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return pts}
function drawPaperEnemy(c,e,u){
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
function enemyHeight(e){return MistBeasts.roster[e.kind]?.height??(e.boss?200:e.kind==='golem'?150:83+(e.kind==='bat'?8:0))}
function drawEnemy(e,lift=0){
 if(e.room!=null&&e.born>0){
  if(e.born>.48)return;
  const u=1-e.born/.48,x=sx(e.x),y=sy(e.z);
  c.save();c.translate(x,y);
  c.globalAlpha=Math.sqrt(1-u);c.globalCompositeOperation='lighter';
  ellipse(c,0,0,20+u*65,7+u*22,'#56eac488');
  c.lineWidth=4;c.strokeStyle='#affff2';c.stroke();
  for(let i=0;i<12;i++){
   const a=i*TAU/12+e.seed,r=25+u*78;
   ellipse(c,r*Math.cos(a),r*.34*Math.sin(a)-u*(i%2?35:85),12-9*u,14-11*u,i%3?'#69cebd':'#ffe696')
  }
  c.restore();
  const k=Math.min(1,u*2.3)+.22*Math.sin(Math.PI*u);
  c.save();c.translate(x,y-26*Math.sin(Math.PI*u));c.scale(k,k);c.translate(-x,-y);
  drawEnemy({...e,born:0},lift);c.restore();return
 }
 let x=sx(e.x),y=sy(e.z),s=sc(e.z),h=enemyHeight(e),w=h,bob=e.kind==='wisp'||e.kind==='bat'||e.kind==='crane'||e.kind==='lantern'?19+8*Math.sin(t*8+e.seed):e.kind==='frog'?Math.abs(Math.sin(t*6+e.seed))*14:Math.abs(Math.sin(t*7+e.seed))*8;
 if(x<-200||x>(interior?.vault?W/(RootVault.scale*battleZoom()):W)+200||e.phase==='vanish'&&e.clock>.35)return;ellipse(c,x,y,e.kind==='baku'?85:e.boss?63:e.kind==='golem'?47:26,e.kind==='baku'?22:e.boss?17:e.kind==='golem'?13:7,'#152d2449');
 y-=lift+(e.lift||0);
 if(e.intro!=null){
  const u=e.intro;
  if(e.kind==='boss')y-=510*Math.max(0,1-4*u*u)+Math.max(0,1-Math.abs(u-.67)/.17)*45;
  else x+=Math.max(0,1-2*u)*135;
 }
 const baku=e.kind==='baku',beast=baku?MistBaku.spec:MistBeasts.roster[e.kind];
 if(baku){
  h=beast.height;bob=0;
  const zone=MistBaku.attackZone(e),projection=interior?.vault?1:depth/arenaDepth();
  if(e.phase==='rear'||e.phase==='slam'&&e.clock<.39){
   const warning=e.phase==='rear',u=Math.min(1,e.clock/(warning?zone.windup:.39));
   const r=zone.radius*(warning?1:Math.min(1,u*2));
   c.save();
   if(!warning)c.globalAlpha=1-u;
   ellipse(c,x,y,r,r*projection,warning?'#df391b4d':'#ffda7666');
   c.strokeStyle=warning?'#ff6132':'#fff7b2';c.lineWidth=6;c.stroke();
   if(warning){
    c.strokeStyle='#fff2a8';c.lineWidth=4;
    c.beginPath();c.ellipse(x,y,r*u,r*u*projection,0,0,TAU);c.stroke()
   }
   c.restore()
  }
  if(e.phase==='aim'){
   const half=zone.halfLane*projection;
   c.fillStyle='#ff782e66';c.fillRect(x,y-half,e.dir*825,half*2)
  }
 }else if(beast){
  h=beast.height;
  bob=beast.hover||e.kind==='moonMoth'?(beast.hover||30)+9*Math.sin(t*5+e.seed):e.wind||e.hit?0:Math.abs(Math.sin(t*8+e.seed))*(e.kind==='bellFox'?10:3);
  if(e.wind>0&&e.kind==='fogLion'&&e.action!=='stomp'){
   const a=angleTo(e.x,e.z,e.tx,e.tz),arc=e.action==='fan'?.52:Math.PI;
   c.save();c.translate(x,y);c.scale(1,.46);
   c.strokeStyle='#bbfaff';c.lineWidth=5;
   for(let i=0;i<2;i++){
    c.beginPath();c.arc(0,0,95+i*37+42*(1-e.wind),a-arc,a+arc);c.stroke()
   }
   c.restore()
  }
  if(e.wind>0&&e.action==='rush'){
   const a=angleTo(e.x,e.z,e.tx,e.tz),reach=MistBeasts.rushLength;
   drawBeam(e.x,e.z,e.x+reach*Math.cos(a),e.z+reach*Math.sin(a),0,'#ffb071',true)
  }
 }
 if(e.wind>0&&e.action==='beam'){drawBeam(e.x,e.z,e.tx,e.tz,36,'#ffb071',true)}if(e.wind>0&&e.kind!=='boss'){c.strokeStyle='#ffb18f';c.lineWidth=3;c.beginPath();c.ellipse(x,y,e.boss?105:48,e.boss?42:22,0,0,TAU);c.stroke();ellipse(c,x,y,e.boss?105:48,e.boss?42:22,'#d46d4b27')}
 // Fit the doubled king inside the fixed lighting canvas, anchored at its feet.
 const giant=e.kind==='amberKing';
 if(giant){c.save();c.translate(x,y);c.scale(2,2);c.translate(-x,-y)}
 SceneLight.actor(c,x,y,{...fieldLight(x,y),compact:!giant},c=>{
 if(giant){c.translate(x,y);c.scale(.5,.5);c.translate(-x,-y)}
 c.save();c.globalAlpha=clamp(1-e.born/.3,0,1);c.translate(x,y-((e.kind==='frog'&&A.frogJump||e.kind==='golem')?0:bob));if(beast){
  EnemyReaction.draw(c,e,null,h*s/.36);
  if(baku){
   const pose=e.intro==null?e:{...e,phase:e.intro<.48?'walk':e.intro<.66?'slam':'horn',clock:e.intro};
   MistBaku.draw(c,pose,A.baku,h*s/.36,t)
  }else if(e.action==='pinball'&&(e.bounces||e.prepare>0)&&!e.hit)AmberKing.roll(c,e,A.amberRoll,t);
  else MistBeasts.draw(c,e,A[beast.sheet||'mistBeasts'],h*s/.36,t);
  if(e.dizzy)AmberKing.stars(c,t);
  EnemyReaction.tint(c,EnemyReaction.warning(e));
  c.restore();return
 }
 if(EnemyReaction.draw(c,e,A.enemyHurt,h*s/.36)){c.restore();return}
 c.scale(1,e.wind>0?.9:1);
 let im=A[e.kind],zoom=s/.36;if(e.kind==='golem'&&A.golemWalk){const sheet=A.golemWalk,fw=sheet.width/6,fh=sheet.height,cycle=((t+e.seed)%1.45+1.45)%1.45,walking=!e.wind&&!e.stun&&Math.hypot(p.x-e.x,p.z-e.z)>115,frame=!walking?0:cycle<.20?0:cycle<.43?1:cycle<.70?2:cycle<.94?3:cycle<1.12?4:5,impact=walking&&cycle>=.94&&cycle<1.06?(cycle-.94):null,jitter=impact===null?0:Math.sin(impact*2*Math.PI*34)*8*(1-impact/.12)*zoom;let dw=h*zoom*.95,dh=dw*fh/fw;c.save();c.translate(jitter,0);c.scale(e.dir===-1?-1:1,1);c.drawImage(sheet,frame*fw,0,fw,fh,-dw/2,-dh+dh*12/fh,dw,dh);c.restore()}else if(e.kind==='frog'&&A.frogJump){const sheet=A.frogJump,fw=sheet.width/6,fh=sheet.height,cycle=((t*6+e.seed)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),frame=e.wind>0?1:[2,3,3,4,5,0,0,1][Math.min(7,Math.floor(cycle/(Math.PI*2)*8))];let dw=h*zoom*1.42,dh=dw*fh/fw;c.save();c.scale(e.dir===-1?-1:1,1);c.drawImage(sheet,frame*fw,0,fw,fh,-dw/2,-dh+6,dw,dh);c.restore()}else if(im){
 const phase=t*7+e.seed,wind=e.wind>0,move=Math.hypot(e.vx,e.vz),rolling=e.kind==='hedgehog'&&move>200;
 const flying=['bat','crane','wisp','lantern'].includes(e.kind),step=Math.sin(phase);
 let squash=wind?.86:1+step*(flying?.035:.065),stretch=wind?1.12:1/squash;
 if(e.kind==='frog') {squash=wind?.72:1+Math.sin(phase)*.12;stretch=1/squash}
 if(e.kind==='snail') {stretch=1+step*.08;squash=1/stretch}
 if(e.kind==='golem') {squash=wind?1.12:1+step*.025;stretch=1/squash}
 if(e.kind==='boss'){
  const u=e.intro==null?10:e.intro-.5;
  if(u>=0&&u<.55)squash=1-.38*Math.exp(-u*6)*Math.cos(25*u);
  if(e.state==='rest'&&(e.action==='press'||e.action==='rain'))squash=1-.45*clamp(e.timer*2,0,1);
  if(e.state==='rush')squash=.73;
  stretch=1/Math.sqrt(squash)
 }
 c.save();c.scale(stretch,squash);
 if(rolling){c.translate(0,-h*zoom*.48);c.rotate(t*16*(e.dir||1));c.translate(0,h*zoom*.48)}
 else c.rotate((wind?-(e.dir||1)*.12:step*(flying?.065:.035)));
 let aspect=im.width/im.height;w=h*aspect;c.drawImage(im,-w*zoom/2,-h*zoom,w*zoom,h*zoom);c.restore();
 }else drawPaperEnemy(c,e,zoom);c.restore();
 EnemyReaction.tint(c,EnemyReaction.warning(e));
 });
 if(giant)c.restore();
 if(e.intro!=null)return;
 if(e.slow>0||e.burn>0){ellipse(c,x,y-6,26,5,e.slow>0?'#88e4ff88':'#ff933688')}let yy=y-h*s/.36-bob-9;
 if(giant){
  const raised=e.hit>0||e.wings>0||e.action==='resin'&&e.prepare>0;
  yy=Math.max(32,y-(raised?540:e.dizzy?463:414)-bob)
 }
 if(!e.boss&&(beast||enemyNames[e.kind]))text(c,beast?.name||enemyNames[e.kind],x,yy-4,13);if(e.hp<e.max||e.boss){let ww=e.boss?132:44;c.fillStyle='#162b25dc';c.fillRect(x-ww/2,yy,ww,6);c.fillStyle=e.boss?'#f4ae7f':'#ead99b';c.fillRect(x-ww/2+1,yy+1,(ww-2)*Math.max(0,e.hp)/e.max,4);if(e.boss)text(c,beast?.name||'デカスライム',x,yy-6,15)}
}
function drawCharge(x,y){
 const q=p.charge;if(!q)return;const k=clamp(1-q.time/q.max,0,1);
 c.save();const g=c.createRadialGradient(x,y-52,8,x,y-52,96);
 g.addColorStop(0,'#e0f9ff88');g.addColorStop(.42,'#74d9ff70');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-100,y-152,200,200);
 c.lineWidth=2+k*3;c.strokeStyle='#b1f1ff';c.shadowColor='#37baff';c.shadowBlur=13;c.beginPath();c.ellipse(x,y-5,35+k*19,12+k*6,0,0,TAU);c.stroke();
 for(let i=0;i<9;i++){let a=i*TAU/9+t*12,r=44+(1-k)*15;ellipse(c,x+Math.cos(a)*r,y-48+Math.sin(a)*r,2.5,2.5,'#d5faff')}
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
function drawSailSmash(e,y=sy(e.z)){
 const u=1-e.life/.37,r=12+120*(1-(1-u)**3);
 c.save();c.translate(sx(e.x),y+e.offsetY);c.globalAlpha=1-u;
 for(const k of [1,.73]){
  c.beginPath();c.ellipse(0,0,r*k,r*k*.34,0,0,TAU);
  c.strokeStyle=k===1?'#ffe6a2':'#fffce9';c.lineWidth=9*(1-u)+1;c.stroke()
 }
 for(let i=0;i<19;i++){
  const a=i*2.4,dx=Math.cos(a)*r,dy=Math.sin(a)*r*.32-(30+i%4*15)*Math.sin(u*Math.PI);
  c.fillStyle=i%2?'#fff2bb':'#e29936';c.beginPath();c.moveTo(dx-4,dy);
  c.lineTo(dx+4,dy+3);c.lineTo(dx*1.2,dy-18*(1-u));c.fill()
 }
 c.restore()
}
function skyDrift(){
 return Math.cos((daylight.hour-6)*Math.PI/12)*(2*daylight.day-1)
}
function forestBeam(j){
 return {x:j*360-65-cam*.24+Math.sin(t*.48+j*19)*19,
  y:330+((j*131+mission*71)%265),slope:skyDrift()*.55+.17}
}
function fieldLight(x,y){
 if(interior?.vault?.area){
  const k=RootVault.scale*battleZoom();
  x*=k;y*=k
 }
 if(light&&!interior?.vault?.area)return {compact:true,dark:.08+.18*(1-daylight.day),moon:1-daylight.day,warm:0,shade:0,side:.3,day:daylight.day};
 if(mode==='village')return SceneLight.sample(x+Math.round(cam),daylight,woods.street()?.lamps??leafTown.lamps,105);
 const zone=mode==='battle'?stage:field;
 if(zone===1)return {moon:.92,warm:0,day:0,side:Math.sin(x/125),shade:.12,dark:.32};
 let shade=0;
 if(mode==='battle'&&zone===0){
  let beam=0;
  for(let j=0;j<5;j++){
   const b=forestBeam(j),dx=x-b.x-b.slope*y;
   beam=Math.max(beam,Math.exp(-((dx/95)**2+((y-b.y)/145)**2)))
  }
  shade=.55*(1-beam)
 }
 const sample=SceneLight.sample(x,daylight,[],170,shade);
 if(interior?.vault?.area)sample.dark*=interior.vault.area.study ? .25+.30*daylight.day : .55;
 return sample
}
function drawPlayer(){
 if(stairWalk){
  c.save();
  const y=sy(p.z);
  c.beginPath();c.rect(sx(p.x)-220,y-270,440,275);c.clip();
  c.translate(0,stairWalk.depth*110)
 }
 if(!stairWalk)cloudCompanion(sx(p.x),sy(p.z)-p.h,sc(p.z)/.4,true);
 paintPlayer();
 if(!stairWalk)cloudCompanion(sx(p.x),sy(p.z)-p.h,sc(p.z)/.4);
 if(stairWalk)c.restore()
}
function paintPlayer(){
 const x=sx(p.x),ground=sy(p.z),y=ground-p.h,s=sc(p.z);ellipse(c,x,ground,30,9,'#172d2673');ellipse(c,x,ground,15,5,'#182b2566');
 drawCharge(x,y);c.save();if(p.inv>0&&!(t-p.rollAt<.42)&&!p.dash&&!p.slashPose&&p.charge?.kind!=='slash'&&Math.floor(p.inv*17)%2)c.globalAlpha=.60;
 if(p.dodge>0){for(let i=2;i>0;i--){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.45/i;if(angleViews)drawAnglePlayer(c,x-p.dx*i*32,y-p.dz*i*(interior?.vault?32:15),s,true);else R.draw(c,rig,{x:x-p.dx*i*32,y:y-p.dz*i*(interior?.vault?32:15),scale:s,dir:p.dir,phase:p.phase,mode:'run',speed:310,weapon:heldWeapon(),sheathed:carrySword.amount()});c.restore()}}
 SceneLight.actor(c,x,y,fieldLight(x,ground),c=>{
  if(cloudScene)R.draw(c,rig,{x,y,scale:s,dir:1,mode:AshWalk.mode(p.speed),speed:p.speed,phase:p.phase,idleTime:t,nearArm:[1.32,1.94,cloudScene.reach]});
  else if(p.dash||p.slashPose>0)drawIssenPose(c,x,y,s,p.slashFacing);else if(angleViews)drawAnglePlayer(c,x,y,s);else if(p.melee>0)drawArmoredSlash(c,A.slash,heldWeapon(),p,x,y,s);else R.draw(c,rig,{x,y,scale:s,dir:p.dir,phase:p.phase,mode:AshWalk.mode(p.speed),speed:p.speed,idleTime:t,weapon:heldWeapon(),sheathed:carrySword.amount(),jump:{airborne:p.h>0,vy:-p.vy,land:p.land,landSpeed:p.landSpeed}});
 },ground);
 c.restore()
}
function drawPartyTag(x,y,label){
 c.save();c.font='bold 15px sans-serif';c.textAlign='center';c.fillStyle='#22495ce8';c.beginPath();c.roundRect(x-20,y-19,40,23,8);c.fill();c.fillStyle='#effcff';c.fillText(label,x,y-3);c.restore()
}
function drawPartyRemote(){
 if(!mpSame())return;const a=mp.remote,place=mode==='village',map=mode==='map',x=map?a.x:sx(a.x),y=map?a.z:place?TOWN_FOOT:sy(a.z)-(a.h||0),sz=map?.15:place?.41:sc(a.z),weapon=place?null:A['weapon'+a.rank]||A.sword;
 if(x<-160||x>W+160)return;ellipse(c,x,y+4,map?12:28,map?4:8,'#26372b63');c.save();if(a.hp<=0&&mode==='battle')c.globalAlpha=.48;
 SceneLight.actor(c,x,y,fieldLight(x,map||place?y:sy(a.z)),c=>{
  if(!map&&!place&&a.slashPose>0)drawIssenPose(c,x,y,sz,a.slashFacing||a.dir);
  else if(!place&&!map&&a.melee>0&&ashCombos[a.combo])drawAshSlash(c,A.slash,weapon,a,x,y,sz);
  else R.draw(c,rig,{x,y,scale:sz,dir:a.dir,phase:a.phase,mode:AshWalk.mode(a.speed),speed:a.speed,idleTime:t,weapon});
 },map||place?y:sy(a.z));
 c.restore();drawPartyTag(x,y-(map?76:sz*410),mp.role==='host'?'2P':'1P');
}
// Grade only the scenery. Keep enemy cues, loot and destination labels legible.
function landLight(zone){
 if(light&&!interior?.vault?.area){
  c.fillStyle='rgba(18,31,88,'+((1-daylight.day)*.36)+')';c.fillRect(0,0,W,H);return
 }
 const {day,warm,hour}=daylight,night=1-day;
 const battle=mode==='battle',cave=zone===1,forest=battle&&zone===0;
 const strength=cave?.32:interior?.vault?.area ? .80 : 1;
 const drift=skyDrift();
 const source=W*(.5-.39*drift);
 c.save();
 if(night>.001){
  const g=c.createLinearGradient(0,0,0,H);
  // Moonlight keeps the path and combat silhouettes readable through the forest vignette.
  const moonlit=interior?.vault?.area?.study;
  g.addColorStop(0,moonlit?'#537fc4':'#314d93');
  g.addColorStop(.53,moonlit?'#758ed2':'#433e83');
  g.addColorStop(1,moonlit?'#546db0':'#192951');
  c.globalCompositeOperation='multiply';c.globalAlpha=night*.91*strength;
  c.fillStyle=g;c.fillRect(0,0,W,H);
  c.globalCompositeOperation='source-over';c.globalAlpha=night*(moonlit ? .19 : .28)*strength;
  c.fillStyle='#213877';c.fillRect(0,0,W,H)
 }
 if(warm>.001){
  c.globalCompositeOperation='source-over';c.globalAlpha=warm*.32*strength;
  c.fillStyle=hour<12?'#ff9b75':'#ce5052';c.fillRect(0,0,W,H)
 }
 c.globalCompositeOperation='screen';
 const glow=c.createRadialGradient(source,0,0,source,0,740);
 const tint=(a,b,d)=>Math.round((a*night+b*day)*(1-warm)+d*warm);
 glow.addColorStop(0,'rgb('+tint(120,255,255)+','+tint(203,251,189)+','+tint(255,200,88)+')');
 glow.addColorStop(1,'rgba(0,0,0,0)');
 c.globalAlpha=(.09+.4*warm+.15*night)*strength;c.fillStyle=glow;c.fillRect(0,0,W,H);
 if(forest){
  // Soft pools on the floor follow the same swaying shafts as the canopy.
  const hue=[tint(119,255,255),tint(204,230,175),tint(255,134,105)].join(',');
  for(let j=0;j<5;j++){
   const {x,y,slope}=forestBeam(j);
   c.save();c.transform(1,0,slope,1,x,0);
   const beam=c.createLinearGradient(-90,0,90,0);
   for(const [u,a] of [[0,0],[.39,.09],[.47,.04],[.61,.13],[1,0]])beam.addColorStop(u,'rgba('+hue+','+a+')');
   c.fillStyle=beam;c.globalAlpha=.72+.2*Math.sin(t*.67+j);
   c.fillRect(-90,0,180,y);c.translate(0,y);c.scale(1,.28);
   const pool=c.createRadialGradient(0,0,0,0,0,137);
   pool.addColorStop(0,'rgba('+hue+',.33)');pool.addColorStop(1,'rgba('+hue+',0)');
   c.fillStyle=pool;c.fillRect(-137,-137,274,274);c.restore()
  }
 }
 c.restore()
}
function paperAir(zone){
 c.save();
 const gold=daylight.day<.45?'153,205,255':zone===0?'255,240,160':zone===1?'158,224,255':'255,148,94';
 c.globalCompositeOperation='screen';
 for(let j=0;j<(light||mode==='battle'&&zone===0?0:6);j++){
  const x=j*270+85*Math.sin(17*j+t*.15)-cam*.19;
  let grad=c.createLinearGradient(x,0,x+125,65);
  [0,.35,.65,1].forEach((u,i)=>grad.addColorStop(u,'rgba('+gold+','+[0,.045,.095,0][i]+')'));
  c.fillStyle=grad;c.fillRect(0,0,W,H);
 }
 for(let j=0;j<(light?16:56);j++){
  const x=((j*127.45+Math.sin(j+t*.5)*33+t*6-cam*.35)%W+W)%W,y=((j*81.39-t*(5+j%9))%H+H)%H;
  c.fillStyle='rgba('+gold+','+(.42+.33*Math.sin(t*1.5+j))+')';
  c.beginPath();c.arc(x,y,1+j%3*.51,0,TAU);c.fill();
 }
 c.restore()
}
const leafTown=(()=>{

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

  const img=A.leaf;
  // Match the unscaled foot line for every doorway, with integer pixel sampling.
  const left=Math.round(cam);
  c.drawImage(img,-left,0,TOWN_W,H);
  c.save();
  for(const cord of cords)garland(cord);
  c.restore();
  landLight(0);
  c.save();c.globalCompositeOperation='screen';
  c.globalAlpha=1-daylight.day*.7;
  for(const [x,y] of lamps)glow(px(x)-left,y,44+4*Math.sin(t*4.3+x),'#ffae4188');
  c.globalAlpha=1;
  const x=px(2048)-left,y=405;
  glow(x,y,86+15*Math.sin(t*2.6),'#ffe272cc');
  for(let j=0;j<10;j++){
   const v=(t*.33+j*.31)%1,k=3*Math.sin(v*Math.PI);
   const xx=x+Math.sin(j*20+v*3)*44,yy=y+46-v*139;
   c.fillStyle='#fffbcf';c.fillRect(xx-k,yy-.7,2*k,1.4);c.fillRect(xx-.7,yy-2*k,1.4,4*k)
  }
  c.restore();

 }
 function foreground(){
  c.save();
  c.globalAlpha=.64+.36*daylight.day;
  !light&&diorama?.draw(c,"stall",cam,t);
  // Keep all roof ridges below the deepest pedestrian's feet (650).
  const props=[[0,15,340,653,1.34],[3,560,199,655,1.29],[5,840,243,655,1.32],[1,1304,395,654,1.44],[0,1840,342,657,1.36],[4,2120,215,655,1.32],[2,2650,376,655,1.49]];
  for(const [f,base,size,y,rate] of props){
   const x=base-cam*rate;
   if(x+size/2<0||x-size/2>W)continue;
   c.save();c.globalAlpha*=.93;c.drawImage(art.villageNear[f],x-size/2,y,size,size);c.restore()
  }
  c.restore();
 }
 return {backdrop,foreground,lamps:lamps.map(([x])=>px(x))}
})();

function townBreeze(){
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
 const [sx,sy]=[724-cam,111];
 for(let i=0;i<8;i++){
  const a=(t*.31+i/8)%1;
  ellipse(c,sx+54*a+13*a*Math.sin(5*a+t),sy-142*a,9+a*25,8+a*17,'rgba(255,245,212,'+(.27*Math.sin(Math.PI*a))+')')
 }
 const [x,y]=[573-cam,458];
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
 if(leafPlaza)return leafPlaza.draw(c,t,daylight,buddy?.plaza?buddy:null,mpSame()?mp.remote:null);

 if(woods.atFork())return woods.drawFork();
 if(interior){interior.draw(c,A,R,rig,p,buddy,t);return}
 c.clearRect(0,0,W,H);
 if(woods.live())woods.backLayer();else{leafTown.backdrop();paperAir(0);townBreeze()}
 const talk=woods.conversation;
 const mill=talk?.mill, beat=road.beat;
 const hammer=mill&&beat==='hammer';
 const age=road.seconds;
 if(hammer){
  const hits=Number(age>=Towa.strike)+Number(age>=Towa.strike+1.18);
  if(hits>mill.hits){mill.hits=hits;tone(208,69,.16,.17,'triangle');tone(820,310,.055,.035,'square')}
 }
 const ashX=mill?526:talk?clamp(p.x-cam,260,1000):p.x-cam;
 if(talk&&withSail()){
  const x=ashX-164,y=TOWN_FOOT-6;
  ellipse(c,x,y,34,7,'#28162366');
  c.save();road.actor(c,'sail',x,y,205*sailTownScale/.41);
  drawSail(c,A.sailRig,A.sailLimbs,A.sailHands,x,y,sailTownScale,1,t,0,false,road.sailFace,0,0,false,SailSkin,false,profile);
  c.restore()
 }else paintBuddy();
 const locals=talk?.guest?[...villageNPCs,{id:1,y:616,dir:-1,phase:0,wait:1,speed:0,guest:true}]:villageNPCs;
 const walkers=locals.map(n=>{
  const speaking=talk&&(n===talk.person||n.guest);
  return {...n,speaking,x:speaking?mill?cam+777:cam+ashX+174:n.x,costume:n.rine?rineRig:n.key==='職'?A.towa:villageRigs[n.id%villageRigs.length]}
 }).filter(a=>a.costume);
 const actors=[...walkers,{x:cam+ashX,y:TOWN_FOOT,dir:talk?(talk.person||talk.guest?1:-1):p.dir,phase:p.phase,speed:talk?0:p.speed,player:true,costume:rig}].sort((a,b)=>a.y-b.y);
 for(const a of actors){
  const x=a.x-cam;if(x<-100||x>W+100)continue;
  if(!talk&&a.player)cloudCompanion(ashX,TOWN_FOOT,1,true);
  if(!talk&&a.player&&woods.live()&&p.melee){drawArmoredSlash(c,A.slash,heldWeapon(),p,x,a.y,.41);cloudCompanion(ashX,TOWN_FOOT,1);continue}
  const sz=(a.player||a.rine)?.41:.35+(a.id%3)*.018;
  ellipse(c,x,a.y+3,a.player?31:23,a.player?8:6,'#5b432d54');
  c.save();
  const acting=talk&&(a.player||a.speaking)?road.actor(c,a.player?'ash':'npc',x,a.y,a.player||a.rine?211:a.key==='職'?202:181):null;
  if(a.key==='職'){
   const atWheel=mill&&!mill.turned&&a.speaking;
   if(mill&&beat==='sink')mill.turned=true;
   const swing=hammer&&age<2.36;
   const rest=mill&&a.speaking?(beat==='sink'?Math.min(1,age*2.3):mill.rest?Math.max(0,1-age*2.5):0):0;
   if(mill&&a.speaking)mill.rest=rest>0||beat==='sink';
   SceneLight.actor(c,x,a.y,fieldLight(x,a.y),ctx=>Towa.draw(ctx,A.towa,x,a.y,atWheel&&!rest?1:a.dir,t,swing?'strike':a.speaking&&road.npcTalking?'talk':'idle',age%1.18,false,rest));
   c.restore();continue
  }
  if(!a.player&&a.y>=TOWN_FOOT)c.globalAlpha=1-.38*clamp((65-Math.abs(a.x-p.x))/45,0,1);
  const pose={...acting,x,y:a.y,scale:sz,dir:a.dir,phase:a.phase,mode:a.player?AshWalk.mode(a.speed):(a.wait>0?'idle':'walk'),speed:a.player?a.speed:(a.wait>0?0:a.speed),idleTime:t,weapon:a.player?(woods.danger()?heldWeapon():null):undefined};
  if(a.wand)Rine.equip(pose,a.costume,a.wand.amount());
  // In light mode the ground ellipse already anchors each passer-by.
  // Skip the extra lighting buffer and projected shadow for background NPCs.
  if(light&&!a.player&&!a.rine)R.draw(c,a.costume,pose);
  else SceneLight.actor(c,x,a.y,fieldLight(x,a.y),ctx=>R.draw(ctx,a.costume,pose));
  c.restore();
  if(!talk&&a.player)cloudCompanion(ashX,TOWN_FOOT,1);
 }
 if(mpSame()){drawPartyRemote();drawPartyTag(p.x-cam,TOWN_FOOT-170,mp.role==='host'?'1P':'2P')}
 if(woods.live())woods.front();else{
  leafTown.foreground();
 }
 // Soft dust in warm light, detached from the walking lane.
 for(let j=0;j<13;j++){let x=((j*141-cam*.28+Math.sin(t*.5+j)*12)%W+W)%W,y=95+(j*83)%450;ellipse(c,x,y,1.5,1.5,'rgba(255,245,198,'+(.22+.11*Math.sin(t+j))+')')}
}
// Landmark art follows gate identity. Movement paths and interaction radii are unchanged.
const landmarkSheet=new Image();
landmarkSheet.src='art/landmarks-fast.webp';
const destinations=[
 {village:0,mission0:1,tree:2,nextField:3},
 {prevField:1,mission0:4,mission1:5,nextField:6},
 {prevField:3,mission0:6,mission1:7,endField:8}
];
function drawDestination(a){
 const locked=gateLocked(a),done=gateDone(a),near=Math.hypot(a.x-p.x,a.z-p.z)<(inTree?60:85);
 const index=a.icon??destinations[field][a.kind],size=near?114:99;
 const low=a.z<150&&a.kind!=='hill';
 const u=a.x,v=low?a.z+size+32:a.z-10,side=landmarkSheet.naturalWidth/3;
 c.save();
 c.textAlign='center';c.textBaseline='middle';
 if(low){
  c.fillStyle='#fff1b8';c.strokeStyle='#75532a';c.lineWidth=2;
  c.beginPath();c.moveTo(u-10,a.z+26);c.lineTo(u,a.z+13);c.lineTo(u+10,a.z+26);c.closePath();c.fill();c.stroke()
 }
 if(a.kind==='hill'){
  c.save();c.translate(u,v-45+Math.sin(t*2)*3);
  ellipse(c,0,0,34,34,'#1b3056');c.lineWidth=2;c.strokeStyle='#ffe499';c.stroke();
  c.shadowBlur=12;c.shadowColor='#ffdb80';ellipse(c,0,-7,17,17,'#ffedb3');c.shadowBlur=0;
  c.fillStyle='#88a987';c.fill(new Path2D('M-30 12Q-11 -4 22 18Q0 43 -30 12'));
  c.fillStyle='#437073';c.fill(new Path2D('M-23 21Q5 2 31 10Q10 44 -23 21'));c.restore()
 }
 if(a.kind==='castle'&&castleArt.naturalWidth){
  c.save();c.shadowBlur=near?16:6;c.shadowColor=near?'#ffdf80':'#261b37';c.shadowOffsetY=4;
  c.drawImage(castleArt,u-size*.65,v-size*1.3,size*1.3,size*1.3);c.restore()
 }
 if(inTree||a.kind==='tree')TreeKingdom.landmark(c,A.treeIcons,a,t,near);
 else if(side&&index!=null){
  c.save();c.shadowColor=near?'#ffea93':'#21172799';c.shadowBlur=near?14:5;c.shadowOffsetY=4;
  if(locked)c.globalAlpha=.76;
  const col=index%3,row=Math.floor(index/3);
  c.drawImage(landmarkSheet,col*side,row*side,side,side,u-size/2,v-size+Math.sin(t*2+index)*2,size,size);
  c.restore()
 }
 const label=(done?'✓  ':'')+a.name;
 c.font='bold 17px "Yu Gothic",sans-serif';
 const w=Math.ceil(c.measureText(label).width)+24;
 const crowding=inTree&&[p,buddy].some(a=>a&&Math.abs(a.x-u)<w/2+38&&a.z>v-10&&a.z<v+115);
 const x=clamp(u+(a.kind==='bigTop'?62:0),w/2+5,W-w/2-5),y=a.kind==='bigTop'?a.z+73:crowding&&!low?v-144:v+14+(Math.abs(p.x-u)<w/2+28&&p.z>v-3&&p.z<v+97?Math.min(64,p.z-v+10):0);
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
// Exclude the near canopy from the actor layer, preserving the exact lit forest pixels.
const gladeCanopy=new Path2D('M0 0H1280V720H0Z M484 343L492 323L507 315L512 305L531 299L532 291L551 284L555 274L569 266L585 274L604 271L627 283L654 263L678 256L690 390L518 393Z');
function renderMap(){
 c.save();
 if(inTree)TreeKingdom.backdrop(c,A.kingdom,p,t);
 else{c.clearRect(0,0,W,H);c.drawImage(A[fieldImages[field]],0,0,W,H);!light&&diorama?.draw(c,'map'+field,0,t);landLight(field);paperAir(field)}
 if(!inTree)for(const a of activeGates())drawDestination(a);
 if(!inTree&&!field)c.clip(gladeCanopy,'evenodd');
 const partnerFirst=!inTree||!buddy||buddy.z<=p.z;
 if(partnerFirst)paintBuddy();
 const scale=mode==='village'?.128:.15;cloudCompanion(p.x,p.z,scale/.4,true);ellipse(c,p.x,p.z,12,4,'#443a245a');
 SceneLight.actor(c,p.x,p.z,fieldLight(p.x,p.z),c=>angleViews?drawAnglePlayer(c,p.x,p.z,scale):R.draw(c,rig,{x:p.x,y:p.z,scale,dir:p.dir,phase:p.phase,mode:AshWalk.mode(p.speed),speed:p.speed,idleTime:t,weapon:heldWeapon(),sheathed:carrySword.amount()}));

 cloudCompanion(p.x,p.z,scale/.4);
 if(inTree){
  if(!partnerFirst)paintBuddy();
  TreeKingdom.foreground(c);
  c.save();c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);landLight(0);c.restore();
  for(const a of activeGates())drawDestination(a)
 }
 c.restore();if(!inTree&&!light)diorama?.foreground(c,p);if(mpSame()){c.save();if(!inTree&&!field)c.clip(gladeCanopy,'evenodd');drawPartyRemote();c.restore();drawPartyTag(p.x,p.z-76,mp.role==='host'?'1P':'2P')}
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
for(const id of ['attack','jump','dodge','heal']){
 const button=$(id);
 button.addEventListener('pointerdown',ev=>{
  if(button.disabled||ev.pointerType==='mouse')return;
  button.classList.add('finger');
  button.setPointerCapture(ev.pointerId)
 });
 for(const ev of ['pointercancel','lostpointercapture','pointerup'])button.addEventListener(ev,()=>button.classList.remove('finger'))
}

function drawPartyLight(actor,hitAt,ash){
 const x=sx(actor.x),y=sy(actor.z)-(actor.h||0);
 if(t-p.healedAt<1.25)CombatLight.heal(c,x,y,(t-p.healedAt)/1.25);
 if(ash&&t-p.evadedAt<.4)CombatLight.response(c,x,y,(t-p.evadedAt)/.4,false);
 if(t-hitAt<.26)CombatLight.response(c,x,y,(t-hitAt)/.26,true)
}
function bossView(){return {sx,sy,ratio:interior?.vault?1:depth/arenaDepth()}}
function drawBattleEffects(){
 for(const e of monsters)if(e.zones||e.intro!=null)BossStage.above(c,e,bossView());
 drawPartyLight(p,p.hitAt,true);
 if(withSail()&&buddy)drawPartyLight(buddy,p.sailHitAt,false);
 drawContacts();
 for(const e of effects)if(e.type==='dragonCast'&&A.swiftRig&&!profile.cloudRest&&!effects.some(f=>f.type==='inhale'))
  SwiftRig.attack(c,A.swiftRig,swiftPose,e,sx,sy,sc(p.z)/.4);
 for(let e of effects)if(e.type==='kaiFlare'||e.type==='windFlare')CombatLight.burst(c,sx(e.x),sy(e.z),e.max-e.life,.8,e.type==='kaiFlare');else if(e.type==='otsuMark')drawOtsuMark(e);else if(e.type==='sailSmash')drawSailSmash(e);else if(e.type==='beam'){c.save();c.globalAlpha=Math.min(1,e.life*8);drawBeam(e.x,e.z,e.tx,e.tz,e.h,e.color,false);c.restore()}else if(e.type==='beadPop')drawBeadPop(e);
 if(mpGuest())for(const e of mp.worldEffects)drawBeam(e.x,e.z,e.tx,e.tz,e.h,e.color,false);
 if(art.ring?.life>0){let a=art.ring,k=1-a.life/.4,r=35+245*k;c.save();c.globalAlpha=a.life/.4;c.strokeStyle='#ffe5a3';c.lineWidth=12*(1-k)+2;c.beginPath();c.ellipse(sx(a.x),sy(a.z),r,r*.58,0,0,TAU);c.stroke();c.strokeStyle=a.color||'#ee8a42';c.lineWidth=4;c.stroke();c.restore()}
 for(let f of floaters){c.save();c.globalAlpha=Math.min(1,f.life*4);text(c,f.s,sx(f.x),sy(f.z)-f.h,f.heavy?29:21,f.color||(f.heavy?'#ffdf75':'#fff9da'),'#9d5639','sans-serif');c.restore()}
}
function render(hideAsh=false,hideEnemies=false){
 if(sceneAssets())return;
 if(mode==='village'){renderVillage();return}
 if(mode!=='battle'){renderMap();return}
 touchCooldown();
 let i=stage+1,sh=shake?rand(-shake,shake):0;
 // Midplane entities are sorted by their feet, including props and gates.
 let list=hideEnemies?[]:monsters.map(e=>({x:e.x,z:e.z,fn:()=>drawEnemy(e)}));
 if(!hideEnemies)for(const e of monsters)if(e.kind==='amberKing')list.push({z:-1,fn:()=>AmberKing.ground(c,e,bossView())});
 if(!hideEnemies)for(const e of monsters)if(e.zones?.length)list.push({z:-1,fn:()=>BossStage.floor(c,e,bossView())});
 if(buddy?.breaker){
  const s=buddy.breaker;
  list.push({x:s.x,z:Math.min(s.z,p.z)-1,fn:()=>SailBreaker.paint(c,s.time,sx(s.x),sy(s.z),s.dir)})
 }
 if(buddy)list.push({x:buddy.x,z:buddy.z,fn:paintBuddy});
 if(!hideAsh)list.push({x:p.x,z:p.z,fn:()=>{drawPlayer();if(mp.paired)drawPartyTag(sx(p.x),sy(p.z)-p.h-sc(p.z)*410,mp.role==='host'?'1P':'2P')}});if(mpSame())list.push({z:mp.remote.z,fn:drawPartyRemote});
 for(let d of drops)list.push({z:d.z,fn:()=>drawLoot(d)});
 for(let b of shots)list.push({z:b.z,fn:()=>drawShot(b)});for(let b of (mpGuest()?mp.worldShots:[]))list.push({z:b.z,fn:()=>drawShot(b)});
 for(let f of particles)list.push({z:f.z,fn:()=>drawParticle(f)});
 if(interior?.vault){
  drawVault(list,sh);
  if(arriving())BossStage.arrival(c,arriving(),A.arrival);
  if(flash>0){c.fillStyle='rgba(255,238,191,'+Math.min(.16,flash*.7)+')';c.fillRect(0,0,W,H)}
  return
 }
 c.fillStyle=stage?'#415d71':'#66834b';c.fillRect(0,0,W,H);c.save();c.translate(sh,sh*.3);if(stage===0)c.drawImage(mission?art.altBg[0]:art.bg[1],-clamp(cam*.14,0,230),-32);
 else if(light||!diorama?.draw(c,'fight'+(stage*2+mission),cam,t))c.drawImage(A['fight'+(stage*2+mission)],-clamp(cam*.12,0,205)-13,-10,W+256,H+20);
 drawDepthScenery(stage,mission,0);
 drawGround(i);
 drawDepthScenery(stage,mission,1);
 landLight(stage);paperAir(stage);
 if(run?.mist){
  const boss=bakuArena()&&monsters.find(e=>e.kind==='baku');
  if(boss&&boss.phase!=='vanish'&&Math.abs(sx(boss.x)-W/2)>W/2){
   const left=sx(boss.x)<0;text(c,left?'◀ 大獏':'大獏 ▶',left?85:W-85,sy(boss.z),22,'#fff3c4','#462443')
  }
  const amount=boss?.phase==='vanish'?.82:run.wave===finalWave()&&run.intermission?0:.23-run.wave*.035;
  for(let j=0;j<7;j++){
   const x=(j*317+t*38)%1900-285;
   c.save();c.translate(x,185+46*(j%4));c.scale(1,.33);
   const fog=c.createRadialGradient(0,0,0,0,0,355);
   fog.addColorStop(0,'rgba(213,244,245,'+amount+')');fog.addColorStop(1,'rgba(213,244,245,0)');
   c.fillStyle=fog;c.fillRect(-355,-355,710,710);c.restore()
  }
 }
 if(mission===1){c.fillStyle=stage?'#536eba22':'#496b3124';c.fillRect(0,0,W,H)}
 if(run?.intermission){const ex=sx(width()-100),ey=sy(220);if(ex<W+70){ellipse(c,ex,ey,48,16,'rgba(255,225,125,.32)');text(c,run.wave===finalWave()?run.mist?'木道へ →':'帰還 →':'次のWAVE →',ex,ey-36,24,'#fff2b0','#4b5335')}else{text(c,'次へ →',W-130,H*.53,26,'#fff2b0','#4b5335')}}

 list.sort((a,b)=>a.z-b.z);for(let o of list)o.fn();drawBattleEffects();
 lightDust();c.restore();
 // Near-lens objects are actual illustrated leaves and mushrooms, softly defocused.
 drawForeground(stage,mission);
 c.fillStyle="rgba(28,38,110,"+(.11*(1-daylight.day))+")";c.fillRect(0,0,W,H);c.drawImage(art.vignette,0,0);
 if(arriving())BossStage.arrival(c,arriving(),A.arrival);
 if(flash>0){c.fillStyle='rgba(255,238,191,'+Math.min(.16,flash*.7)+')';c.fillRect(0,0,W,H)}
}
const sideWash=mk(96,54);
sideWash.style.cssText='position:absolute;inset:-6%;width:112%;height:112%;filter:blur(16px) brightness(.62);pointer-events:none';
$('game').before(sideWash);
// Preserve the 1280x720 game coordinates independently of the display buffer.
let light=false,screenMode='自動',slow=false;
try{screenMode=gameStore.getItem('origami-quality')||'自動'}catch{}
function quality(){
 light=screenMode==='軽量'||(screenMode==='自動'&&(slow||matchMedia('(pointer:coarse)').matches||innerWidth<800));
 if(!light)prepareDiorama();
 const scale=light?.75:1;
 c.canvas.width=W*scale;c.canvas.height=H*scale;c.setTransform(scale,0,0,scale,0,0);
 document.body.classList.toggle('liteView',light)
}
function jumpToScene(id){
 const forest=/^root[0-9]$/.test(id),battle=/^(fight|boss)([0-5])$/.exec(id);
 const hour=Number(sceneParams.get('hour'));
 if(sceneParams.has('hour')&&hour>=0&&hour<24)skyClock.restore(hour);
 const lv=Number(sceneParams.get('level'));
 Object.assign(profile,{
  xp:(trial?5:Number.isInteger(lv)&&lv>=1&&lv<=12?lv-1:1)*150,sailXp:150,
  sail:forest||(!['meet','intro','hill'].includes(id)&&sceneParams.get('ally')==='1'),
  moonTrail:id!=='intro',sawMoon:!['intro','hill'].includes(id),
  lint:1000,bread:10,herb:10,ore:40,forest:40,core:12
 });
 if(id!=='intro')profile.fieldClears=zones.map(()=>[true,true]);
 if(debugScene)profile.medals=140;
 openMap();
 if(trial){
  profile.inkDrop=15;
  startForest(0);
  modal('<p class="eyebrow">おりがみ姫　・　アッシュ Lv.6</p><h1>木漏れ日の広場・六技の稽古</h1><p>「技」を長押し。技へ滑らせて離すと発動。<br>左手で狙い、右指を戻すと中止。短押しで３技切替。</p><p>全6技解放　・　セーブなし<br>選択は6秒。時間切れで10秒間、技を封印。<br>インク最大'+Ink.capacity(level(),profile)+'。MP玉・墨のしずくで＋'+Ink.refill(level(),profile)+'</p><button id="beginTrial">稽古を始める</button>');
  button('beginTrial',()=>{close();notice('技を長押し。短押しで３技切替',3)});
  return
 }
 if(id==='afterBaku'){
  profile.sail=true;
  Object.assign(profile.rootStory,{intro:true,town:true,treeOpen:true,paperTalk:true});
  modal('<p class="eyebrow">霧笛の街道</p><h2>霧が晴れた！</h2><p>橋の向こうに古い宝箱が見える。</p><button id="return">木霊の木道へ</button>','art/fork-shops.webp');
  return mistExit(true)
 }
 if(id==='amberKing'&&sceneParams.get('preset')==='amber'){
  profile.rootStory.treeOpen=true;
  profile.otsuLearned=true;
  profile.moonBoard.skills=['閃','雨'];
  profile.skillSlots=['閃','雨','乙'];
  startForest(0,false,true);
  restAtRecoveryPoint();
  modal('<p class="eyebrow">千年の年輪　・　お試しプレイ</p><h2>アッシュ Lv.'+level()+'</h2><p>閃　・　雨　・　乙<br>「技」を長押しで選択。セーブなし。</p><button id="amberStart" disabled>読み込み中…</button>','art/heartwood.webp');
  const start=$('amberStart');
  sceneAssets(true).then(()=>{
   start.disabled=false;start.textContent='ボス戦を始める';
   button('amberStart',()=>{
    close();
    Object.assign(p,RootVault.inBattle({x:461,z:166}));
    touchAmber(interior.vault,'fall')
   })
  });
  return
 }
 if(id==='amberKing'||id==='heartwood'||id==='fight1'||id==='boss1'){
  profile.rootStory.treeOpen=true;
  return startForest(0,false,true)
 }
 if(id==='treeRoot'){
  profile.sail=true;Object.assign(profile.rootStory,{treeOpen:true,paperTalk:true});
  return openMap(0,'tree')
 }
 if(id==='hill')return enterHill();
 if(id==='intro')return readRoad();
 if(battle){
  const n=Number(battle[2]);
  startBattle(Math.floor(n/2),clamp(parseInt(sceneParams.get('rank'),10)||0,0,2),n%2);
  if(battle[1]==='boss'){
   run.wave=3;run.toSpawn=0;spawn(true);if(!arriving())notice('ボス戦　'+missions[stage][mission].name,2)
  }
  return
 }
 openVillage();
 if(id==='leafStudy'){
  profile.sail=false;
  if(!sceneParams.has('hour'))skyClock.restore(9);
  paused=true;
  startLeafStudy().catch(error=>{
   console.error(error);
   notice('広場を読み込めませんでした。'+error.message,9)
  }).finally(()=>paused=false);
  return
 }
 if(id==='mistTrail'||id==='mistBridge'){
  profile.sail=sceneParams.get('ally')!=='0';
  Object.assign(profile.rootStory,{intro:true,town:true,treeOpen:true,paperTalk:true});
  return woods.mistBattle(id==='mistBridge')
 }
 if(id==='forestEntry'){
  profile.sail=sceneParams.get('ally')==='1';
  if(!sceneParams.has('hour'))skyClock.restore(9);
  const toggle=document.createElement('button');
  toggle.textContent='昼・夕・夜';toggle.onclick=cycleStudyHour;
  toggle.style.cssText='position:fixed;top:12%;right:2%;z-index:4;background:#122a26ce;color:#ffefcb;border:1px solid #dcc18988;border-radius:2em;padding:.5em .95em;font:bold clamp(12px,2vh,16px) serif';
  document.body.append(toggle);
  return startForest(0)
 }
 if(id==='woodland'){
  if(sceneParams.get('board')==='sail')profile.sailXp=profile.xp;
  if(sceneParams.get('board')==='basic'){
   profile.moonBoard={lake:true,owned:[0],at:0,skills:[],bonus:{}};
   if(sceneParams.get('equip')==='wind'){
    for(const node of [12,8,3,2])MoonBoard.advance(profile,false,node,true);
    if(profile.moonBoard.skills.includes('風'))profile.skillSlots=['風','乙']
   }
   profile.sail=false
  }else profile.sail=sceneParams.get('ally')!=='0';
  return startForest(0)
 }
 if(/^vault[234]?$/.test(id)){
  profile.sail=sceneParams.get('ally')!=='0';restoreTeam();return enterVault(Number(id.slice(5))||1)
 }
 if(id==='fishing'){profile.sail=true;Object.assign(profile.rootStory,{intro:true,town:true,quest:true,boss:true});woods.go(0,2920);return fishingMenu()}
 if(id==='gallery'){woods.go(woods.circus,770);return galleryMenu()}
 if(id==='circus')return woods.go(woods.circus);
 if(forest){
  const n=Number(id[4]);
  if(n===1&&sceneParams.get('passage')==='1'){
   Object.assign(profile.rootStory,{intro:true,town:true,mistClear:true,mistEcho:true,quest:true,visitedCanopy:true});
   return woods.go(1,1550)
  }
  if(n===2)Object.assign(profile.rootStory,{treeOpen:true,paperTalk:true,mistClear:true,mistEcho:true});
  if(n===0&&sceneParams.get("fork")==="1"){Object.assign(profile.rootStory,{intro:true,town:true});return woods.go(woods.junction)}
  Object.assign(profile.rootStory,{intro:true,town:n!==0,quest:n>=3,key:[4,5,6,8,9].includes(n),
   boat:[5,6,8,9].includes(n),west:[5,6,9].includes(n),east:[5,6].includes(n),boss:n===6});
  return woods.go(n,n===5?900:270)
 }
 if(id==='meet'||id==='guild'){
  gate({kind:'guild'});
  if(id==='meet')takeSeat(road.guild)
 }else if(id==='shop')shop();
 else if(id==='items')supplies();
 else if(Object.hasOwn(lessons,id))trainMenu(id)
}
function setupGame(){
 const canvas=mk(W,H);
 canvas.style.cssText='width:min(100vw,177.77778dvh);height:auto;aspect-ratio:16/9';
 $('game').append(canvas);
 c=canvas.getContext('2d',{alpha:false});quality();
 let loadingSince=0,last=0,frames=0,total=0,lastPaint=-Infinity;
 function frame(time){
  requestAnimationFrame(frame);
  if(document.hidden||tracing||((changingScene||paused)&&document.querySelector('.treeArrival[open]'))){last=0;return}
  if(sceneAssets()){
   walking=false;footAudio();mpTick();last=0;
   if(!loadingSince)loadingSince=time;
   if(time-loadingSince>180&&loadingLabel.hidden)loadingLabel.hidden=false;
   return
  }
  if(loadingSince){loadingSince=0;loadingLabel.hidden=true;loadingLabel.textContent='読み込み中…'}
  const delta=last?time-last:16.67;
  const dialogue=paused&&$('moonRoad').open&&$('moonRoad').classList.contains('live');
  if(!dialogue&&delta<15)return;
  last=time;
  if(!paused&&!light&&screenMode==='自動'&&delta<200){
   total+=delta;
   if(++frames===15){if(total>15*32){slow=true;quality()}frames=total=0}
  }
  if(skillFan.active&&!canSelectSkill())skillFan.cancel();
  const dt=Math.min(delta/1000,.055)*(skillFan.active?SkillFan.rate:1);
  if(!paused||$('river'))skyClock.tick(dt);
  const previousDay=daylight.dayIndex;
  daylight=skyClock.read();update(dt);footAudio();
  if(previousDay!==daylight.dayIndex)WorldTime.showDate($('clock'),daylight,!paused&&!changingScene&&!$('moonRoad').open&&!woods.conversation&&(!interior?.vault||!!interior.vault.area));
  if(paused&&$('aquarium'))return;
  if(paused&&!dialogue&&!interior&&($('river')||$('corkGallery')||$('trainCanvas')||$('moonRoad').open))return;
  if(paused&&!dialogue&&!holdingRabbit&&time-lastPaint<(interior?50:210))return;
  lastPaint=time;render();
  if(skillFan.active){
   c.save();
   if(interior?.vault){const zoom=battleZoom()*RootVault.scale;c.scale(zoom,zoom)}
   const size=sc(p.z);
   SkillFan.focus(c,sx(p.x),sy(p.z)-p.h-size*175,size*325);
   c.restore()
  }
  if(skillFan.move&&canSelectSkill())previewSkill(skillFan.move.id,aimDirection());
  if(time-hudClock>130){
   hudClock=time;hud();
   sideWash.hidden=light||mode==='map'||Math.abs(innerWidth/innerHeight-W/H)<.02;
   if(!sideWash.hidden)sideWash.getContext('2d').drawImage(canvas,0,0,96,54)
  }
 }
 requestAnimationFrame(frame);
 if(debugScene&&debugScene!=='continue')return jumpToScene(debugScene);
 openMap();
if(journey){
 const arrival=journey.takeArrival();
 if(arrival)resumePlace(arrival);
 $('sound').textContent=sound?'♪':'消音';
 requestAnimationFrame(()=>requestAnimationFrame(()=>{journey.ready(window);if(!arrival&&!profile.moonTrail)readRoad()}));
 return
}
paused=true;modal('<p class="eyebrow">おりがみ姫</p><h1>こもれびの冒険</h1><p>森の奥には、まだ見ぬ宝物。<br>アッシュと小さな世界へ旅立とう。</p><button id="begin">冒険へ</button><a href="../origami-room/">月見城へ戻る</a><a href="../../">ゲーム工房</a>','art/paperRoute0.webp');button('begin',async()=>{try{if(!document.fullscreenElement&&innerWidth>innerHeight)await document.documentElement.requestFullscreen()}catch(_){}openMap();if(!profile.moonTrail)readRoad()})}
const assets={cloudAmber:'art/cloud-amber.webp',swiftRig:'art/swift-rig.webp',swiftViews:'art/swift-views.webp',cloudSwift:'art/cloud-swift.webp',cloudPet:'art/cloud-dragon.webp',cloudTouch:'art/cloud-touch.webp',cloudWake:'art/cloud-wake.webp',amberKing:'art/amber-king.webp',amberRoll:'art/amber-roll.webp',heartwoodBeasts:'art/heartwood-beasts.webp',heartwood:'art/heartwood.webp',cloudBough:'art/cloud-bough.webp',arrival:"art/boss-arrival.webp",...Rine.assets,...Mokuren.assets,mistAltar:'art/mist-altar.webp',mistMirror:'art/mist-mirror.webp',mistTrail:'art/mist-trail.webp?v=2',mistBridge:'art/mist-bridge.webp?v=2',woodland0:'art/woodland0.webp',woodland1:'art/woodland1.webp',woodland2:'art/woodland2.webp',vaultFloor4:'art/root-vault4.webp',vaultFloor3:'art/root-vault3.webp',rootTraps:'art/root-traps.webp',vaultFloor2:'art/root-vault2.webp',vaultFloor:'art/root-vault.webp',vaultProps:'art/root-props.webp',baku:'art/mist-baku.webp',mistBeasts:'art/mist-beasts.webp',forkShops:'art/fork-shops.webp',junction:'art/mist-junction.webp',towa:'art/towa.webp',kingdom:'art/canopy-garden.webp',treeIcons:'art/canopy-icons.webp',mitsuDetails:'art/mitsu-details.webp',mitsuProps:'art/mitsu-props.webp',mitsuValley:'art/mitsu-valley.webp',mitsuHouses:'art/mitsu-houses.webp',mitsuRoad:'art/mitsu-road.webp',circus:'art/acorn-circus.webp',susuki:'art/hill-susuki.webp',valley:'art/hill-valley.webp',hillNight:'art/hill-night.webp',hillTrail:'art/hill-trail.webp',ame:"art/ame.webp",yama:"art/yama.webp",enemyHurt:'art/enemy-hurt.webp',otsuCut:'art/otsu-cut.webp',spring:'art/spring-grotto.webp',guildRoom:'art/guild-hall.webp',guildSky:'../origami-room/sky-fast.webp',sailRig:'art/sail-rig.webp',sailLimbs:'art/sail-limbs-fast.webp',sailHands:'art/sail-grip-fast.webp',leaf:'art/leaf-art.webp',...Object.fromEntries([2,3,4,5].map(i=>['fight'+i,'art/paperFight'+i+'.webp'])),festival:'art/festival-field.svg',golemWalk:'art/enemy-golem-walk-fast.webp?v=34',frogJump:'art/enemy-frog-jump.svg',villageForeground:'art/village-foreground.webp',bagTray:'art/bag-tray.webp',issen:'art/ash-issen.webp',beadAtlas:'art/beads09.webp',fieldForest:'art/field-forest.webp?v=closed1',fieldCrystal:'art/field-crystal.webp',forestAlt:'art/forest-deep.webp',crystalAlt:'art/crystal-deep.webp',forest:zones[0].bg,ground:'art/ground-materials.webp',props:'art/forest-props.webp',slash:'art/ash-slash.webp',sword:camp+'sword.webp',...Object.fromEntries(weapons.slice(2).map((w,i)=>['weapon'+(i+2),weaponArt(i+2)])),...Object.fromEntries(['slime','mushroom','acorn','thorn','bat','boss'].map(k=>[k,camp+'enemy_'+k+'.webp'])),...Object.fromEntries(['hedgehog','bat','frog','crane','lantern','mushroom','golem','snail','wisp'].map(k=>[k,'art/enemy-'+k+'.svg?v=1']))};
// Shared requests are keyed by asset, even when several scenes use the same image.
const loadingLabel=document.createElement('div');
loadingLabel.hidden=true;
loadingLabel.textContent='読み込み中…';
loadingLabel.setAttribute('role','status');
loadingLabel.style.cssText='position:fixed;bottom:10%;left:50%;transform:translateX(-50%);padding:8px 16px;background:#152820ed;border-radius:10px;z-index:9999;pointer-events:none';
document.body.append(loadingLabel);
const fieldImages=['fieldForest','fieldCrystal','festival'];
const requests=new Map();
function imageFor(key){
 if(!requests.has(key)){
  const task=load(assets[key]).then(im=>A[key]=im).catch(error=>{
   requests.delete(key);throw error
  });
  requests.set(key,task)
 }
 return requests.get(key)
}
function bundle(keys,prepare){
 let ready=false,pending=null;
 return ()=>{
  if(ready)return null;
  if(!pending)pending=Promise.all(keys.map(imageFor)).then(()=>{
   prepare?.();ready=true
  }).catch(error=>{
   console.warn('Scene assets',error);
   loadingLabel.textContent='素材の読み込みに失敗。再試行中…';
   setTimeout(()=>pending=null,2500)
  });
  return pending
 }
}
const combatKeys=['enemyHurt','slash','slime','acorn','thorn','boss',...Object.keys(assets).filter(k=>assets[k].startsWith('art/enemy-')&&k!=='enemyHurt')];
const combatArt=bundle([...combatKeys,'ame','yama','otsuCut','issen']);
const battleArt=bundle(['ground','props','forest','forestAlt','crystalAlt'],createBattleArt);
const streetArt=bundle(['villageForeground'],createVillageArt);
const rineArt=bundle(Object.keys(Rine.assets),()=>{rineRig=Rine.create(rig,A)});
// Retain two adjacent areas for backtracking. Only evict private backgrounds.
// Shared props, actors and skill sheets stay in their original bundles.
const recentAreas=[];
function areaArt(privateKeys,shared=[]){
 let ensure=bundle([...privateKeys,...shared]);
 const area={release(){
  for(const key of privateKeys){requests.delete(key);delete A[key]}
  ensure=bundle([...privateKeys,...shared])
 }};
 return ()=>{
  const pending=ensure();
  if(pending||recentAreas[0]===area)return pending;
  const index=recentAreas.indexOf(area);
  if(index>=0)recentAreas.splice(index,1);
  recentAreas.unshift(area);
  if(recentAreas.length>2)recentAreas.pop().release();
  return null
 }
}
const images={
 cloudSwift:bundle(['cloudSwift','swiftRig','swiftViews']),cloudPet:bundle(['cloudPet']),cloudSeal:bundle(['cloudAmber','cloudPet','cloudTouch','cloudWake']),
 amberKing:bundle(['amberKing','amberRoll']),arrival:bundle(["arrival"]), mokuren:areaArt(Object.keys(Mokuren.assets)),
 heartwood:areaArt(['heartwood'],['rootTraps','heartwoodBeasts']),
 cloudBough:areaArt(['cloudBough'],['heartwoodBeasts']),
 mistAltar:areaArt(['mistAltar'],['props','rootTraps','mistBeasts']),
 mistTrail:areaArt(['mistTrail'],['props','rootTraps','mistBeasts']),
 mistMirror:areaArt(['mistMirror']),
 mistBridge:areaArt(['mistBridge']),
 woodland:[0,1,2].map(n=>areaArt(['woodland'+n],['props','vaultProps','rootTraps'])),
 vault4:areaArt(['vaultFloor4'],['vaultProps','rootTraps']),
 vault3:areaArt(['vaultFloor3'],['vaultProps','rootTraps']),
 vault2:areaArt(['vaultFloor2'],['vaultProps']),
 vault:areaArt(['vaultFloor'],['vaultProps']),
 kingdom:bundle(['kingdom','treeIcons']),leaf:areaArt(['leaf']),guild:bundle(['guildRoom','guildSky']),hill:bundle(['susuki','valley','hillNight','hillTrail']),
 baku:bundle(['baku'],()=>{A.baku=MistBaku.prepare(A.baku)}),mistBeasts:bundle(['mistBeasts']),fork:areaArt(['forkShops']),mist:areaArt(['junction'],['ground','props',...combatKeys]),
 mill:areaArt(['mitsuDetails','towa','mitsuHouses','mitsuRoad','mitsuValley','mitsuProps']),
 circus:bundle(['circus','props'])
};
for(const key of ['spring','forestAlt','crystalAlt'])images[key]=bundle([key,'ground','props',...combatKeys]);
for(const key of [...fieldImages,'fight2','fight3','fight4','fight5'])images[key]=bundle(key===fieldImages[0]?[key,'treeIcons']:[key]);
let villagersStarted=false;
function battleAssets(zone,index,waitAll=false){
 const common=combatArt(),scenery=battleArt(),background=zone?images['fight'+(zone*2+index)]():null;
 return waitAll?Promise.all([common,scenery,background]):common||scenery||background
}
function sceneAssets(waitAll=false){
 const petKey=CloudDragon.swift(profile)?'cloudSwift':'cloudPet';
 const pet=profile.cloudDragon&&!profile.cloudRest&&images[petKey]();
 if(pet)return waitAll?pet.then(()=>A[petKey]&&sceneAssets(true)):pet;
 if(mode==='battle'&&arriving()&&!A.arrival){
  const loading=images.arrival();
  if(loading)return waitAll?loading.then(()=>A.arrival&&sceneAssets(true)):loading
 }
 if(interior?.vault){
  const {area,level}=interior.vault;
  const backdrop=area?(images[area.sheet]||images.woodland[area.sheet])():images[level===1?'vault':'vault'+level]();
  const combat=combatArt(),boss=area?.id===21?images.amberKing():bakuArena()?images.baku():null;
  const seal=area?.id===21&&!profile.cloudDragon&&images.cloudSeal();
  return waitAll?Promise.all([backdrop,combat,boss,seal]):backdrop||combat||boss||seal
 }
 if(mode==='map')return images[inTree?'kingdom':fieldImages[field]]();
 if(mode==='battle'){
  const beasts=bakuArena()?images.baku():run?.mist&&images.mistBeasts();
  const battle=battleAssets(stage,mission,waitAll);
  return waitAll?Promise.all([battle,beasts]):battle||beasts
 }

 if(interior){
  if(interior.summit)return images.hill();
  const hall=images.guild(),outside=leafCache||leafFailed?null:loadPlaza();
  return waitAll?Promise.all([hall,outside]):hall||outside
 }
 const key=woods.live()?woods.background():'leaf';
 const plaza=mainPlaza()||leafPlaza;
 const scene=plaza?loadPlaza():images[key](),street=!plaza&&key==='leaf'&&streetArt();
 const princess=(key==='mokuren'||key==='spring'&&villageNPCs.some(n=>n.rine))&&rineArt();
 if(!villagersStarted&&(villageNPCs.length||woods.conversation?.guest)){
  villagersStarted=true;
  Promise.all([2,4,5,1].map(i=>R.load([PAPER_GIRLS[i]],load,mk,base.slice(0,-1)).then(x=>x[0]).catch(()=>null))).then(rs=>villageRigs=rs.filter(Boolean))
 }
 return waitAll?Promise.all([scene,street,princess]):scene||street||princess||null
}
let entryStudy=null;
const entryReady=import('./forest-entry.mjs?v=11').then(module=>{
 entryStudy=module;
 const folder='art/forest-entry/';
 assets.entryLeaves=folder+'branches.webp';
 assets.pennant=folder+'pennant.webp';
 for(const {sheet,image,flags,portal,shared=[]} of Object.values(module.layouts)){
  assets[sheet]=folder+image+'.webp?v=2';
  if(portal)assets[portal.image]=folder+portal.image+'.webp';
  images[sheet]=areaArt([sheet,...(portal?[portal.image]:[]),...(flags?['pennant']:[])],['entryLeaves',...shared])
 }
 return module.create(mk)
});
const angleArt=Promise.all([
 import('../../paper-girls/ash-angles.js?v=ash6'),
 ...['angles','boot-front','boot-rear'].map(n=>load(base+'adventurer/'+n+'.webp'))
]).catch(e=>{console.warn('Ash artwork unavailable',e);return null});
const initial=['fieldForest','sailRig','sailLimbs','sailHands','sword','beadAtlas','bagTray',...Object.keys(assets).filter(k=>k.startsWith('weapon'))];
Promise.all([R.load([PAPER_GIRLS[0]],load,mk,base.slice(0,-1)),Promise.all(initial.map(imageFor))]).then(async ([r])=>{
 const [art,scene]=await Promise.all([angleArt,entryReady]);
 A.entryScene=scene;
 if(art){
  const [,atlas,front,rear]=art;
  angleViews=window.AshAngles.create(r[0],atlas,{1:front,[-1]:rear})
 }
 equipAsh(r[0]);makeLootArt();makeBeadArt();setupGame()
}).catch(e=>{if(journey){journey.fail(window);return}$('start').textContent='読み込み失敗・再読み込み';$('start').insertAdjacentElement('afterend',Object.assign(document.createElement('p'),{textContent:String(e?.message||e)}));$('start').disabled=false;$('start').onclick=()=>location.reload();console.error(e)});
$('pad').onpointerdown=e=>{if(paused||stick)return;e.preventDefault();unlock();stick={id:e.pointerId,x:e.clientX,y:e.clientY};let b=$('base'),r=$('pad').getBoundingClientRect();b.style.display='block';b.style.left=e.clientX-r.left+'px';b.style.top=e.clientY-r.top+'px';b.firstElementChild.style.transform='translate(-50%,-50%)';$('pad').setPointerCapture(e.pointerId)};
$('pad').onpointermove=e=>{if(stick?.id!==e.pointerId)return;const dx=e.clientX-stick.x,dz=e.clientY-stick.y,r=AshWalk.radius(journey?.moveWidth||document.querySelector('#game canvas').clientWidth),m=Math.max(r,Math.hypot(dx,dz));input.x=dx/r;input.z=dz/r;$('base').firstElementChild.style.transform='translate(calc(-50% + '+dx/m*36+'px),calc(-50% + '+dz/m*36+'px))'};
for(let n of ['pointerup','pointercancel','lostpointercapture'])$('pad').addEventListener(n,e=>{if(stick?.id===e.pointerId){stick=null;input.x=input.z=0;$('base').style.display='none'}});
$('attack').onpointerdown=e=>{e.preventDefault();unlock();input.attack=true;$('attack').setPointerCapture(e.pointerId);beginAttack()};for(let n of ['pointerup','pointercancel','lostpointercapture'])$('attack').addEventListener(n,()=>input.attack=false);$('attack').onclick=e=>{if(e.detail===0){unlock();beginAttack()}};
// Pointer-down fires immediately without releasing the other thumb's captured movement pointer.
function bindAction(id,fn){
 const el=$(id);
 el.addEventListener('pointerdown',e=>{if(el.disabled)return;e.preventDefault();e.stopPropagation();unlock();fn()});
 el.addEventListener('click',e=>{if(e.detail===0&&!el.disabled){unlock();fn()}});
}
skillFan=SkillFan.bind($('slash'),{
 timeout:()=>{notice('時間切れ　10秒間は技を使えません',2);hud()},
 enabled:canSelectSkill,moves:preparedSkills,ink:()=>p.mp,start:unlock,
 empty:()=>notice('手帳の「技」で戦闘技をセットしよう',2),
 tap:()=>{
  if(trial){trialPage=3-trialPage;notice(preparedSkills().map(m=>m.id).join(' ・ '),1)}
  else notice('長押しして技に滑らせ、離して発動',1.5)
 },
 fire:move=>cast(aimDirection(),move.id)
});
$('slash').addEventListener('click',()=>{if(mp.paired){unlock();actionRequest('slash')}});
for(const id of ['dodge','jump'])bindAction(id,()=>actionRequest(id));
bindAction('heal',heal);
$('sound').onclick=()=>{sound=!sound;journey?.toggleAudio(window,sound);footAudio();$('sound').textContent=sound?'♪':'消音';if(sound)unlock();else silenceBgm()};
$('full').onclick=async()=>{if(journey)return journey.full(window);try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();try{await screen.orientation?.lock?.('landscape')}catch(_){}}}catch(_){}};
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
 const ask=all=>{modal('<h2>'+(all?'すべて初期化しますか？':'Lv.1 に戻しますか？')+'</h2><p>'+(all?'このゲームの素材・装備・育成・攻略状況が消えます。元に戻せません。':'仲間を含む全員の経験値のみ0にします。')+'</p><button id="confirmReset">初期化する</button><button id="cancelReset">キャンセル</button>');
 button('cancelReset',resetOptions);button('confirmReset',()=>{if(all){gameStore.removeItem(saveKey);if(journey)return journey.back(window,sound);location.reload();return}profile.xp=profile.sailXp=0;p.maxHp=maxHp();p.hp=Math.min(p.hp,p.maxHp);p.sailHp=Math.min(p.sailHp,sailStats(profile).maxHp);save();hud();menu(true)})};
 button('resetLevel',()=>ask(false));button('resetAll',()=>ask(true))
}
function menu(force=false){
 if(changingScene)return;
 if(paused&&!force)return;
 if(!force){
  paused=true;resetInput();
  if(run?.forest)profile.forestHeal=p.heal;
  save();
  const options={...bookOptions(),done:more=>more?menu(true):close()};
  if(journey)journey.journal(window,$('name').textContent,options);
  else TravelBook.open({...options,bookmark:debugScene?null:()=>{
   const {dayIndex,hour}=skyClock.read();
   save();gameStore.setItem('origami-town-1',JSON.stringify({dayIndex,hour,x:2110}));
   return 'パン屋通り東口から再開'
  }});
  return
 }
 modal('<p class="eyebrow">冒険の手帳</p><h2>アッシュ　Lv.'+level()+'</h2><p>◆ '+profile.lint+' リント</p><p>攻撃力 '+atk()+'　守り '+def()+'　精神 '+(profile.stats.spirit+(profile.moonBoard.bonus.spirit||0))+'　俊敏 '+profile.stats.agility+'　EXP '+profile.xp%150+'/150</p>'+sailRecord()+'<p>くるみパン ×'+stock('bread')+'　薬草 ×'+stock('herb')+'</p><button id="fishOpen">魚図鑑</button><button id="bagOpen">▣ バッグを開く</button><button id="resume">冒険を続ける</button>'+(run?.forest?'':mode==='battle'?'<button id="abandon">'+(run?.storyVault?'木霊の木道へ戻る':'冒険を中断して街へ')+'</button>':'<button id="shop">所持武器を装備</button><button id="resetOptions">設定・リセット</button>'+ (mode==='village'?'<button id="supplies">道具屋で回復アイテムを買う</button><button id="forgeShop">鍛冶屋</button>':''))+(journey?(mode==='battle'||mp.paired?'':'<button id="toTown">パン屋通りに戻る</button>'):'<a href="../../">ゲーム工房</a><a href="../origami-room/">月見城へ戻る</a>'),camp+'portrait_0.webp');const qualityButton=document.createElement('button');
 if(!journey&&!debugScene){
  const mark=document.createElement('button');
  mark.textContent='しおりを挟む（パン屋通り東口から再開）';
  mark.onclick=()=>{
   try{
    const {dayIndex,hour}=skyClock.read();
    if(run?.forest)profile.forestHeal=p.heal;
    gameStore.setItem(saveKey,JSON.stringify(profile));
    gameStore.setItem('origami-town-1',JSON.stringify({dayIndex,hour,x:2110}));
    mark.textContent='しおりを挟んだ。'
   }catch{mark.textContent='記録できませんでした。'}
  };
  $('bagOpen').before(mark)
 }
 qualityButton.textContent='画質　'+screenMode;
 qualityButton.onclick=()=>{
  screenMode=({'自動':'軽量','軽量':'高画質','高画質':'自動'})[screenMode]||'自動';
  try{gameStore.setItem('origami-quality',screenMode)}catch{}
  quality();qualityButton.textContent='画質　'+screenMode;
 };
 $('resume').before(qualityButton);
 button('fishOpen',()=>FishBook.open(profile,save));
 button('bagOpen',()=>openBag());button('resume',close);if($('toTown'))button('toTown',()=>{silenceBgm();journey.back(window,sound)});if($('abandon'))button('abandon',()=>{if(run?.storyVault)return passageExit();if(interior?.vault)return leaveVault();if(run?.mist)return woods.backFromMist(false);if(mpGuest()){close();notice('ホストが帰還を選びます',2)}else openMap(stage,'mission'+mission)});if($('shop'))button('shop',()=>shop('weapon',profile.rank,true));if($('supplies'))button('supplies',supplies);if($('forgeShop'))button('forgeShop',()=>shop());if($('resetOptions'))button('resetOptions',()=>{if(mp.paired){close();notice('協力中はリセットできません',2)}else resetOptions()})}
$('online').onclick=partyMenu;$('menu').onclick=()=>menu();$('villageEnter').onclick=enterVillageGate;
addEventListener('keydown',e=>{if((!fieldActions.hidden||mode==='village'||interior?.vault)&&['KeyE','Enter'].includes(e.code)&&!e.target.closest?.('button:focus-visible')){if(!e.repeat){e.preventDefault();if(!fieldActions.hidden){if(fieldActions.querySelectorAll('button').length===1)fieldActions.querySelector('button').click();else fieldActions.querySelector('button').focus()}else enterVillageGate()}return}if(!['ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space','KeyJ','KeyH','KeyL','KeyI','Escape'].includes(e.code))return;e.preventDefault();if(paused)return;unlock();keys.add(e.code);if(e.code==='KeyJ'&&!e.repeat)beginAttack();if(e.code==='KeyH'&&!e.repeat)heal();if(!e.repeat){if(e.code==='KeyL')actionRequest('jump');if(e.code==='Space')actionRequest('dodge');if(e.code==='KeyI'){if(journey&&mode!=='battle')menu();else actionRequest('slash')}}if(e.code==='Escape'&&!e.repeat)interior?.summit?interior.gates.find(isWalkExit).use():interior&&!interior.vault?exitInterior():menu()});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',resetInput);document.addEventListener('visibilitychange',()=>{resetInput();if(document.hidden)silenceBgm();else if(sound&&bgmStarted){if(ac?.state==='suspended')ac.resume().catch(()=>{});syncBgm()}});
})();


