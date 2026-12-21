(function(root){'use strict';
const W=5100,G=540,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const TERRAIN=[[0,540],[340,540],[590,487],[830,487],[1060,548],[1390,548],[1580,497],[1810,497],[2050,497],[2260,429],[2530,429],[2810,535],[3110,535],[3370,459],[3690,459],[3930,530],[4290,530],[4500,495],[5100,495]];
function groundAt(x){x=clamp(x,0,W);for(let i=1;i<TERRAIN.length;i++){const a=TERRAIN[i-1],b=TERRAIN[i];if(x<=b[0])return lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));}return G;}
const MAGIC=[
 {name:'炎',color:'#ff7939',light:'#ffe38e',normal:'火の玉',charge:'炎の柱',ultimate:'炎の竜巻',skill:'炎のダッシュ',info:'炎の弾・柱・竜巻で攻撃。ダッシュで敵をすり抜けながら攻撃。'},
 {name:'水',color:'#36bbee',light:'#caf7ff',normal:'水弾',charge:'大波',ultimate:'水竜',skill:'シャボン飛行',info:'水弾、大波で敵を押す。シャボンで浮かび、ジャンプで上昇。'},
 {name:'狐火',color:'#efa33c',light:'#fff2a0',normal:'狐の爪',charge:'幻影乱舞',ultimate:'狐火大乱舞',skill:'分身',info:'敵に近づいて三連斬り！ チャージで敵の周囲から狐の幻影が襲う。'},
 {name:'星',color:'#a481ff',light:'#fff3ae',normal:'星弾',charge:'流星',ultimate:'星降る夜',skill:'ほうき飛行',info:'星弾と降り注ぐ流星。ほうきに乗って空中を移動。'},
 {name:'植物',color:'#82c454',light:'#eff8ae',normal:'種の弾',charge:'つるの拘束',ultimate:'大樹の祝福',skill:'回復の花',info:'種の弾とつるで敵を止める。花でライフを回復できる。'},
 {name:'お菓子',color:'#f3adc6',light:'#fff1db',normal:'ドーナツローラー',charge:'プリンプレス',ultimate:'お菓子の雨',skill:'クッキーの盾',info:'ドーナツが敵を貫通、巨大プリンが落下。クッキーの盾は敵の攻撃を1回防ぐ。'}
];
const ACTIONS=['normal','charge','ultimate','skill'];
const UNLOCK=[1,2,4,3],MP_COST=[3,7,14,8];
function cooldown(el,i){return i===0&&(el===2||el===5)?(el===2?.46:.55):[.25,1.05,2.25,2.5][i];}
function createGame(){
 let g={t:0,cam:0,selected:0,score:0,casts:0,notice:'的に向かって魔法を使ってみよう！',noticeT:5,projectiles:[],zones:[],particles:[],impacts:[],castFx:null,texts:[],clones:[],flowers:[],tempPlatforms:[],targets:[],events:[],shake:0,flash:0,flashColor:'#fff',cd:[0,0,0,0],pending:null,platforms:[{x:805,y:354,w:190},{x:1330,y:310,w:175},{x:2080,y:344,w:190}],player:{x:220,y:G,vx:0,vy:0,dir:1,grounded:true,phase:0,mode:'idle',hp:5,maxHp:5,inv:0,flight:0,flightKind:'',shield:0,dash:0,pose:0,normalTimer:0}};
 resetTargets(g);return g;
}
function resetTargets(g){g.targets=[{x:500,y:G,type:'dummy'},{x:740,y:G,type:'slime'},{x:900,y:354,type:'dummy'},{x:1120,y:G,type:'dummy'},{x:1405,y:310,type:'dummy'},{x:1600,y:G,type:'slime'},{x:1890,y:G,type:'dummy'},{x:2155,y:344,type:'dummy'},{x:2395,y:G,type:'slime'}].map((t,i)=>({...t,home:t.x,hp:t.type==='dummy'?7:5,max:t.type==='dummy'?7:5,dead:0,root:0,hit:0,vx:0,seed:i,hitBy:{}}));}
function setNotice(g,s,secs=2.7){g.notice=s;g.noticeT=secs;}
function event(g,s){g.events.push(s)}
function select(g,i){if(i<0||i>5||i===g.selected)return;g.selected=i;g.cd=[0,0,0,0];g.pending=null;g.castFx=null;g.impacts=[];g.player.flight=0;g.player.dash=0;g.player.shield=0;g.player.pose=0;g.projectiles=[];g.zones=[];g.clones=[];g.flowers=[];g.tempPlatforms=[];setNotice(g,MAGIC[i].name+'魔法に切り替え');}
function particle(g,x,y,color,n=12,kind='spark',power=1){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,v=(35+Math.random()*160)*power;g.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-18,life:.38+Math.random()*.45,max:.85,r:2+Math.random()*4,color,kind,spin:Math.random()*6.28});}if(g.particles.length>460)g.particles.splice(0,g.particles.length-460)}
function txt(g,x,y,s,color='#fff'){g.texts.push({x,y,s,color,life:.9,max:.9});}
function hit(g,t,dmg,el,knock=0,root=0,art=null){if(t.dead>0||t.locked)return;if(g.rpg)dmg=Math.max(1,Math.round(dmg*(1+Math.max(0,g.rpg.attack-2)*.25)));t.hp-=dmg;t.hit=.22;if(art==='physical')g.hitStop=Math.max(g.hitStop||0,g.player.combo===3?.095:.055);t.root=Math.max(t.root,root);if(t.type==='slime'||t.type==='enemy')t.vx+=knock*(t.boss?.23:1);g.score+=dmg;g.impacts.push({x:t.x,y:t.y-42,el,art,life:.34,max:.34,power:dmg});if(g.impacts.length>40)g.impacts.shift();g.shake=Math.max(g.shake,dmg>=3?4:1.5);particle(g,t.x,t.y-38,MAGIC[el].light,11+dmg*3,el===4?'leaf':'spark');txt(g,t.x,t.y-57,'−'+dmg,MAGIC[el].light);event(g,art==='physical'?(g.player.combo===3?'hitHeavy':'hitPhysical'):'hit');if(t.hp<=0){t.dead=g.rpg?1:1.8;t.hp=0;if(g.rpg)g.defeated.push(t.seed);t.vx=0;particle(g,t.x,t.y-34,MAGIC[el].color,24,'spark',1.25);txt(g,t.x,t.y-95,'HIT!','#fff4a3');g.score+=10;}}
function heal(g,amount){const p=g.player,old=p.hp;p.hp=Math.min(p.maxHp,p.hp+amount);particle(g,p.x,p.y-60,'#9be778',22,'leaf');txt(g,p.x,p.y-125,p.hp>old?'＋'+(p.hp-old)+' LIFE':'LIFE MAX','#d9ffa6');event(g,'heal');}
function nearTarget(g,p,range=650){let nearest=null,dist=Infinity;for(let t of g.targets){if(t.dead>0||t.locked)continue;let dx=t.x-p.x;if(dx*p.dir< -50||Math.abs(dx)>range)continue;let d=Math.abs(dx)+Math.abs(t.y-p.y)*.6;if(d<dist){nearest=t;dist=d;}}return nearest;}
function shot(g,opt){let p=g.player,d=opt.dir??p.dir,x=opt.x??p.x+d*35,y=opt.y??p.y-67;let a={x,y,vx:opt.vx??d*480,vy:opt.vy??0,life:opt.life??2,r:opt.r??13,dmg:opt.dmg??1,el:opt.el??g.selected,kind:opt.kind??'orb',art:opt.art??null,landY:opt.landY??G,gravity:opt.gravity??0,homing:opt.homing??false,explode:opt.explode??0,root:opt.root??0,knock:opt.knock??0,trail:[],trailT:0,delay:opt.delay??0,spin:0,pierce:opt.pierce??false,hit:new Set()};g.projectiles.push(a);return a;}
let zoneId=0;
function zone(g,o){let a={x:o.x,y:o.y??G,el:o.el??g.selected,kind:o.kind,art:o.art??null,dir:o.dir??1,strike:o.strike??0,life:o.life??1.0,max:o.life??1.0,w:o.w??100,h:o.h??140,dmg:o.dmg??1,interval:o.interval??.35,delay:o.delay??0,vx:o.vx??0,root:o.root??0,knock:o.knock??0,id:++zoneId,next:{},age:0};g.zones.push(a);return a;}
function meteor(g,x,el,delay=0){shot(g,{x,y:65,vx:0,vy:460,el,kind:el===5?'candy':'star',r:18,dmg:2,gravity:480,explode:75,life:1.8,delay});}
function explode(g,p){zone(g,{x:p.x,y:Math.min(groundAt(p.x),p.y+64),el:p.el,kind:p.el===5?'cream':'burst',art:p.art,w:p.explode*1.6,h:146,life:.32,dmg:p.dmg,interval:1});particle(g,p.x,p.y,MAGIC[p.el].color,25,p.el===5?'candy':'spark',1.4)}
// Ash's three strikes have distinct wind-up and contact timing.
const ashMeleeTiming=[null,{duration:.30,contact:.11},{duration:.30,contact:.10},{duration:.38,contact:.17}];
function meleeTiming(g){return g.selected===0?ashMeleeTiming[g.player.combo]||ashMeleeTiming[1]:{duration:.42,contact:.17};}
function normalAttack(g){const p=g.player;if(g.rpg?.ko||g.rpg?.cleared||p.pose>0||g.pending||p.hurt>0)return false;if(p.melee>0){if(p.combo<3&&p.melee<meleeTiming(g).duration-(g.selected===0?.07:.10))p.comboQueued=true;return false;}p.combo=1;p.comboQueued=false;startMelee(g);return true;}
function dodge(g,dir){const p=g.player;if(g.rpg?.ko||g.rpg?.cleared||p.hurt>0||p.pose>0||g.pending||p.dash>0||p.dodgeCd>0)return false;p.dir=dir;p.melee=0;p.comboQueued=false;p.dash=.22;p.dodgeCd=.85;p.inv=Math.max(p.inv,.32);event(g,'dodge');return true;}
function startMelee(g){const p=g.player;p.melee=meleeTiming(g).duration;p.meleeDir=p.dir;p.meleeHit=false;if(g.selected!==0)event(g,'swing');}
function cast(g,action,now=false){if(!now&&g.player.melee>0)return false;
 const idx=typeof action==='number'?action:ACTIONS.indexOf(action);if(idx<0||idx>3||g.cd[idx]>0)return false;
 if(g.rpg&&!now){if(g.rpg.ko||g.rpg.cleared)return false;if(g.rpg.level<UNLOCK[idx]){setNotice(g,'Lv'+UNLOCK[idx]+'で習得！',1.8);return false;}if(idx===1&&g.pending)return false;if(g.rpg.mp<MP_COST[idx]){setNotice(g,'MPが足りない！ 青い金平糖で回復',1.8);return false;}g.rpg.mp-=MP_COST[idx];}
 const p=g.player,m=MAGIC[g.selected],el=g.selected,d=p.dir,x=p.x,y=p.y,enemy=nearTarget(g,p),ahead=clamp(enemy?.x??x+d*(idx===2?300:180),80,W-60),ey=enemy?.y??groundAt(ahead);
 if(idx===1&&!now){if(g.pending)return false;g.pending={time:.42,el,action:idx};g.castFx={el,action:idx,life:.42,max:.42,charging:true};g.cd[idx]=1.1;p.pose=.68;setNotice(g,'チャージ中…',.8);event(g,'charge');return true;}
 g.cd[idx]=cooldown(el,idx);const fxDuration=idx===2?.85:.30;g.castFx={el,action:idx,life:fxDuration,max:fxDuration,charging:false};p.pose=idx===2?.65:.28;g.casts++;setNotice(g,m[ACTIONS[idx]],1.5);event(g,idx===2?'ultimate':m.name);particle(g,x+d*34,y-67,m.light,idx===2?24:12,'spark',.7);
 if(idx===2){g.flash=.23;g.flashColor=m.color;g.shake=7;}
 switch(el){
 case 0:
   if(idx===0)shot(g,{el,kind:'fire',r:15,dmg:1,vx:d*590,knock:d*80});
   if(idx===1)zone(g,{x:ahead,y:ey,kind:'pillar',el,w:100,h:210,life:1.1,dmg:2,interval:.42,knock:d*65});
   if(idx===2)zone(g,{x:x+d*75,y:G,kind:'tornado',el,w:165,h:250,life:2.2,dmg:2,interval:.31,vx:d*300,knock:d*160});
   if(idx===3){p.dash=.38;p.inv=Math.max(p.inv,.5);zone(g,{x:x+d*30,y:y,kind:'dash',el,w:110,h:130,life:.4,dmg:3,interval:1,vx:d*660});}
   break;
 case 1:
   if(idx===0)shot(g,{el,kind:'water',r:15,dmg:1,vx:d*530,knock:d*130});
   if(idx===1)zone(g,{x:x+d*70,y:G,kind:'wave',el,w:120,h:145,life:1.3,dmg:2,interval:.55,vx:d*390,knock:d*250});
   if(idx===2)zone(g,{x:x+d*72,y:G,kind:'dragon',el,w:205,h:230,life:2.1,dmg:3,interval:.55,vx:d*370,knock:d*320});
   if(idx===3){p.flight=3.5;p.flightKind='bubble';p.vy=-260;p.grounded=false;p.inv=Math.max(p.inv,.25);}
   break;
 case 2:
   if(idx===0){p.pose=.44;for(let j=0;j<3;j++)zone(g,{x:x+d*(57+j*14),y,kind:'claw',art:'claw',el,dir:d,strike:j,w:106,h:115,life:.17,dmg:1,interval:1,delay:j*.105,knock:d*45});}
   if(idx===1){const origins=[[-150,-52],[145,-52],[-115,-172],[115,-172]];origins.forEach(([dx,dy],i)=>{let sx=clamp(ahead+dx,25,W-25),sy=Math.max(-35,ey+dy),tx=ahead-sx,ty=ey-42-sy,dist=Math.max(1,Math.hypot(tx,ty));shot(g,{el,kind:'phantom',art:'foxspirit',x:sx,y:sy,r:18,dmg:2,vx:tx/dist*560,vy:ty/dist*560,life:.85,delay:i*.095});});}
   if(idx===2){for(let i=0;i<8;i++)shot(g,{el,kind:'fox',r:16,dmg:2,homing:true,vx:d*(390+i*25),vy:((i%4)-1.5)*135,life:2.8,delay:i*.09,y:y-75+(i%3)*15});}
   if(idx===3){g.clones.push({x:clamp(x+d*120,50,W-50),y,life:4,max:4,dir:d,next:.15});}
   break;
 case 3:
   if(idx===0)shot(g,{el,kind:'star',r:15,dmg:1,vx:d*560});
   if(idx===1){meteor(g,ahead-37,el,.02);meteor(g,ahead+37,el,.20);}
   if(idx===2){for(let i=0;i<9;i++)meteor(g,clamp(ahead+(i%5-2)*94,30,W-30),el,i*.17);}
   if(idx===3){p.flight=4;p.flightKind='broom';p.vy=-290;p.grounded=false;}
   break;
 case 4:
   if(idx===0)shot(g,{el,kind:'seed',r:12,dmg:1,vx:d*520,root:.45});
   if(idx===1)zone(g,{x:ahead,y:ey,kind:'vines',el,w:125,h:165,life:2.2,dmg:1,interval:.6,root:1.6});
   if(idx===2){zone(g,{x:ahead,y:ey,kind:'tree',el,w:235,h:260,life:2.7,dmg:2,interval:.48,root:1.3});heal(g,2);}
   if(idx===3){g.flowers.push({x:clamp(x+d*75,55,W-55),y:groundAt(x+d*75),life:8});setNotice(g,'花に触れると回復！',2.5);}
   break;
 case 5:
   if(idx===0)shot(g,{el,kind:'donut',art:'donut',x:x+d*45,y:y-39,r:31,dmg:2,vx:d*345,gravity:1150,pierce:true,knock:d*135,life:2.65});
   if(idx===1){shot(g,{el,kind:'pudding',art:'pudding',x:ahead,y:-65,landY:ey,vx:0,vy:115,gravity:1220,r:44,dmg:4,life:2});}
   if(idx===2){for(let i=0;i<10;i++)meteor(g,clamp(ahead+(i%5-2)*82,40,W-40),el,i*.13);}
   if(idx===3){p.shield=6;setNotice(g,'クッキーの盾',2.5);}
   break;
 }
 return true;
}
function hurtPlayer(g,dmg,dir,t){const p=g.player;if(p.inv>0||p.dash>0||g.rpg.ko)return;if(p.shield>0){p.shield=0;p.inv=.85;txt(g,p.x,p.y-125,'GUARD!','#fff0b8');event(g,'guard');return;}dmg=Math.max(1,dmg-g.rpg.defense);p.hp=Math.max(0,p.hp-dmg);p.inv=1.2;p.hurt=.24;p.melee=0;p.comboQueued=false;p.vx=dir*240;g.hitStop=.065;g.shake=4;particle(g,p.x,p.y-68,'#ff8ba2',12);event(g,'hurt');if(p.hp<=0){g.rpg.ko=true;setNotice(g,'力尽きてしまった…',3);}}
function enemyStep(g,t,dt){const p=g.player,dx=p.x-t.x,dist=Math.abs(dx),dir=Math.sign(dx)||1,cl=g.clones.find(c=>Math.abs(c.x-t.x)<180);t.dir=dir;if(t.locked)return;if(t.boss){if(dist<340){t.timer=(t.timer??2.15)-dt;if(t.timer<=0){t.timer=3.25; t.slam=.85;}if(t.slam>0){const was=t.slam;t.slam=Math.max(0,t.slam-dt);if(was>0&&t.slam===0){t.wave=.5;g.shake=7;particle(g,t.x,t.y-10,'#8de6d4',24,'spark',1.2);if(dist<145&&p.y>groundAt(p.x)-55)hurtPlayer(g,3,dir,t);}}else if(dist>48&&!t.root)t.x+=dir*dt*42;}t.wave=Math.max(0,(t.wave||0)-dt);t.x=clamp(t.x,t.home-340,t.home+340);t.y=groundAt(t.x);if(dist<70&&Math.abs(p.y-t.y)<105&&t.slam<=0&&!cl)hurtPlayer(g,2,dir,t);return;}const speeds={slime:45,mushroom:53,bat:68,acorn:88,thorn:34},range=185,goal=cl?cl.x:p.x;let d=goal-t.x;t.attackCd=Math.max(0,(t.attackCd??.9)-dt);const winding=t.windup||0;t.windup=Math.max(0,winding-dt);t.rush=Math.max(0,(t.rush||0)-dt);if(winding>0&&!t.windup)t.rush=.45;if(!t.root){let speed=speeds[t.species]||45;if(t.species==='acorn'&&dist<145&&t.attackCd===0&&!t.rush&&!t.windup){t.windup=.42;t.attackCd=2.5;t.attackDir=dir;}let chase=t.windup?0:t.rush?t.attackDir*230:Math.abs(goal-t.home)<range?Math.sign(d)*speed:Math.sin(g.t*1.35+t.seed)*speed*.45;t.x+=dt*(chase+t.vx);}t.vx*=Math.pow(.055,dt);t.x=clamp(t.x,t.home-range-35,t.home+range+35);if(t.species==='bat')t.y=groundAt(t.x)-65-Math.sin(g.t*3+t.seed)*24;else if(t.species==='mushroom')t.y=groundAt(t.x)-Math.max(0,Math.sin(g.t*2.5+t.seed))*19;else t.y=groundAt(t.x);if(Math.abs(t.x-p.x)<35&&Math.abs(t.y-p.y)<70&&!cl)hurtPlayer(g,t.species==='thorn'?2:1,dir,t);}
function step(g,dt,input={}){
 dt=clamp(dt,0,.05);if(g.rpg&&(g.rpg.ko||g.rpg.cleared))return;g.t+=dt;let p=g.player;if(g.rpg)g.rpg.mp=Math.min(g.rpg.maxMp,g.rpg.mp+dt*3.0);g.noticeT=Math.max(0,g.noticeT-dt);g.shake=Math.max(0,g.shake-dt*22);g.flash=Math.max(0,g.flash-dt);if(g.castFx){g.castFx.life-=dt;if(g.castFx.life<=0)g.castFx=null;}for(let h of g.impacts)h.life-=dt;
 g.cd=g.cd.map(v=>Math.max(0,v-dt));p.landPose=Math.max(0,(p.landPose||0)-dt);p.stopPose=Math.max(0,(p.stopPose||0)-dt);p.dodgeCd=Math.max(0,(p.dodgeCd||0)-dt);p.hurt=Math.max(0,(p.hurt||0)-dt);p.pose=Math.max(0,p.pose-dt);p.inv=Math.max(0,p.inv-dt);p.shield=Math.max(0,p.shield-dt);p.flight=Math.max(0,p.flight-dt);p.dash=Math.max(0,p.dash-dt);
 if(g.pending){g.pending.time-=dt;if(g.pending.time<=0){let a=g.pending;g.pending=null;if(g.selected===a.el){g.cd[a.action]=0;cast(g,a.action,true)}}}
 let ix=(input.right?1:0)-(input.left?1:0);
 // Visual-only anticipation and braking. Physics and attack facing stay responsive.
 const priorInput=p.motionInput||0,oldVx=p.vx,speed=Math.abs(oldVx),moveDir=Math.sign(oldVx)||p.dir;
 const locomote=g.selected===0&&p.grounded&&!p.melee&&!p.dash&&!p.hurt&&!p.pose&&!p.flight&&!input.jump;
 if(!locomote)p.motion=null;
 else{
  if(p.motion){p.motion.left=Math.max(0,p.motion.left-dt);if(!p.motion.left)p.motion=null;}
  if(ix!==priorInput){
   if(speed>175&&(!ix||ix!==moveDir)){
    p.motion={kind:ix?'turn':'brake',left:.21,duration:.21,dir:moveDir,strength:clamp(speed/365,.5,1)};
    const bridge=p.x>=1810&&p.x<=2050&&Math.abs(p.y-497)<8;
    if(!bridge)particle(g,p.x+moveDir*9,p.y-3,'#d4c49a',9,'leaf',.34);event(g,'skid');
   }else if(ix&&speed<90)p.motion={kind:'launch',left:.19,duration:.19,dir:ix,strength:1};
   else p.motion=null;
  }
  if(p.motion?.kind==='turn'&&ix&&moveDir===ix)p.motion={kind:'launch',left:.17,duration:.17,dir:ix,strength:1};
 }
 p.motionInput=ix;
 if(ix&&!(p.melee>0)&&!(p.dash>0))p.dir=ix;
 let target=p.hurt>0?p.vx:ix*(Number.isFinite(input.moveStrength)?(115+250*clamp(input.moveStrength,0,1)):365)*(p.melee>0?.28:1);if(p.dash>0)target=p.dir*640;
 if(p.grounded&&!ix&&Math.abs(p.vx)>200&&!(p.dash>0)&&!(p.hurt>0))p.stopPose=.13;p.vx=lerp(p.vx,target,Math.min(1,dt*(ix?7.2:12)));
 if(p.motion?.kind==='turn'&&ix&&p.vx*ix>=0)p.motion={kind:'launch',left:.17,duration:.17,dir:ix,strength:1};
 let prevGround=g.parkour?Infinity:groundAt(p.x);p.x=clamp(p.x+p.vx*dt,55,(g.parkour?.width||W)-45);if(p.grounded&&Math.abs(p.y-prevGround)<5)p.y=groundAt(p.x);
 if(input.jump){if(p.flight>0){p.vy=-250;p.grounded=false;event(g,'jump');}else if(p.grounded){p.vy=-595;p.grounded=false;p.landPose=0;event(g,'jump');}}
 let oldY=p.y,wasGrounded=p.grounded,fallSpeed=p.vy;p.vy+=dt*(p.flight>0?(p.flightKind==='bubble'?85:100):1470);if(p.flight>0)p.vy=Math.min(p.vy,95);p.y+=p.vy*dt;p.y=Math.max(115,p.y);p.grounded=false;
 if(p.vy>=0){let best=g.parkour?Infinity:groundAt(p.x);for(let l of [...g.platforms,...g.tempPlatforms])if(!l.broken&&p.x>l.x-12&&p.x<l.x+l.w+12&&oldY<=l.y+6&&p.y>=l.y&&l.y<best)best=l.y;if(p.y>=best){p.y=best;p.vy=0;p.grounded=true;}}
 if(g.rpg&&p.grounded&&!wasGrounded&&fallSpeed>200){p.landPose=.18;p.landSpeed=fallSpeed;particle(g,p.x,p.y-3,'#dac9a3',8,'leaf',.36);event(g,'land');}
 p.mode=!p.grounded?'idle':Math.abs(p.vx)>205?'run':Math.abs(p.vx)>18?'walk':'idle';
 if(p.mode!=='idle'){const before=p.phase,after=before+dt*(g.selected===0?1.45+1.05*clamp((Math.abs(p.vx)-135)/150,0,1):p.mode==='run'?2.5:1.45);p.phase=after%1;if(Math.floor(before*2)!==Math.floor(after*2)&&p.grounded&&wasGrounded&&!(p.motion&&p.motion.kind!=='launch'&&p.motion.left>.055)&&!(p.melee>0)&&!(p.pose>0)&&!(p.dash>0)&&!(p.hurt>0)){event(g,'step');if(g.rpg&&!(p.x>=1810&&p.x<=2050&&Math.abs(p.y-497)<8))particle(g,p.x-p.dir*12,p.y-3,'#d4c49a',3,'leaf',.22);}}else p.normalTimer=0;
 if(p.melee>0){p.melee=Math.max(0,p.melee-dt);if(!p.meleeHit&&p.melee<=meleeTiming(g).duration-meleeTiming(g).contact+1e-8){p.meleeHit=true;if(g.selected===0)event(g,'swing');const reach=(g.rpg?.weapon?150:100)+(p.combo===3?20:0);for(const t of g.targets){const dx=(t.x-p.x)*p.meleeDir;if(dx>=-12&&dx<=reach+(t.boss?35:0)&&Math.abs(t.y-p.y)<85)hit(g,t,(g.rpg?.weapon?2:1)+(p.combo===3?1:0),g.selected,p.meleeDir*(p.combo===3?180:85),0,'physical');}}if(p.melee===0&&p.comboQueued&&p.combo<3){p.combo++;p.comboQueued=false;startMelee(g);}else if(p.melee===0){p.combo=0;p.comboQueued=false;}}
 // training targets and contact-damage slimes
 for(let t of g.targets){
   t.hit=Math.max(0,t.hit-dt);t.root=Math.max(0,t.root-dt);
   if(t.dead>0){if(g.rpg)continue;t.dead-=dt;if(t.dead<=0){t.dead=0;t.hp=t.max;t.x=t.home;t.root=0;t.vx=0;particle(g,t.x,t.y-22,'#b6f4c2',9,'spark');}continue;}
   if(g.rpg){enemyStep(g,t,dt);continue;}
   if(t.type==='slime'){let goal=p.x;let cl=g.clones.find(c=>Math.abs(c.x-t.x)<235);if(cl)goal=cl.x;
     if(!t.root){let chase=Math.abs(goal-t.home)<230?Math.sign(goal-t.x)*47:Math.sign(t.home-t.x)*28;t.x+=dt*(chase+t.vx);}t.vx*=Math.pow(.06,dt);t.x=clamp(t.x,t.home-105,t.home+105);
     if(Math.abs(t.x-p.x)<36&&Math.abs(t.y-p.y)<46&&p.inv===0&&p.dash===0&&!cl){if(p.shield>0){p.shield=0;p.inv=.85;hit(g,t,1,5,p.dir*120);txt(g,p.x,p.y-125,'GUARD!','#ffdb91')}else{p.hp--;p.inv=1.35;p.vx=-p.dir*120;particle(g,p.x,p.y-70,'#ff8ba2',13);event(g,'hurt');if(p.hp<=0){p.hp=p.maxHp;p.x=220;p.y=G;p.vx=p.vy=0;setNotice(g,'練習なので何度でも復活！',2.3);}}}
   }
 }
 for(let c of g.clones){c.life-=dt;c.next-=dt;if(c.next<=0&&c.life>0){c.next=.62;shot(g,{el:2,x:c.x+c.dir*26,y:c.y-60,dir:c.dir,kind:'fox',r:13,dmg:1,homing:true,vx:c.dir*400});}}
 for(let f of g.flowers){f.life-=dt;if(Math.abs(f.x-p.x)<40&&Math.abs(f.y-p.y)<55&&f.life>0){heal(g,2);f.life=0;}}
 for(let l of g.tempPlatforms)l.life-=dt;
 for(let z of g.zones){if(z.delay>0){z.delay-=dt;continue;}z.age+=dt;z.life-=dt;z.x+=z.vx*dt;if(['tornado','wave','dragon'].includes(z.kind))z.y=groundAt(z.x);
   for(let t of g.targets){if(t.dead>0||t.locked||Math.abs(t.x-z.x)>z.w*.5+(t.boss?60:20)||t.y<z.y-z.h-25||t.y>z.y+52)continue;let n=z.next[t.seed]??0;if(g.t<n)continue;z.next[t.seed]=g.t+z.interval;hit(g,t,z.dmg,z.el,z.knock,z.root,z.art);}
   if(Math.random()<dt*30)particle(g,z.x+(Math.random()-.5)*z.w*.8,z.y-Math.random()*z.h*.6,MAGIC[z.el].light,1,z.kind==='vines'||z.kind==='tree'?'leaf':'spark',.6);
 }
 for(let a of g.projectiles){
   if(a.delay>0){a.delay-=dt;continue;}a.life-=dt;if(a.life<=0)continue;
   if(a.homing){let nearest=null,bd=Infinity;for(let t of g.targets){if(t.dead>0||a.hit.has(t.seed))continue;let d=Math.hypot(t.x-a.x,t.y-39-a.y);if(d<bd&&d<720){bd=d;nearest=t;}}
     if(nearest){let dx=nearest.x-a.x,dy=nearest.y-40-a.y,d=Math.max(1,Math.hypot(dx,dy)),v=430;a.vx=lerp(a.vx,dx/d*v,Math.min(1,dt*5));a.vy=lerp(a.vy,dy/d*v,Math.min(1,dt*5));}}
   a.vy+=a.gravity*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.spin+=dt*(a.kind==='donut'?a.vx/37:5);
   if(a.kind==='donut'&&(a.rolling||a.y>=groundAt(a.x)-37)){a.rolling=true;a.y=groundAt(a.x)-37;a.vy=0;}
   if(a.kind==='pudding'){if(a.y>=a.landY-48){zone(g,{x:a.x,y:a.landY,kind:'puddingSplat',art:'pudding',el:a.el,w:204,h:135,life:.5,dmg:a.dmg,interval:1,knock:0});g.shake=8;particle(g,a.x,a.landY-35,'#ffc0d0',35,'spark',1.5);event(g,'hit');a.life=0;}continue;}a.trailT+=dt;if(a.trailT>.025){a.trailT=0;a.trail.unshift({x:a.x,y:a.y});if(a.trail.length>10)a.trail.pop();}
   if(a.explode&&a.y>groundAt(a.x)-7){a.y=groundAt(a.x)-7;explode(g,a);a.life=0;continue;}
   for(let t of g.targets){if(t.dead>0||t.locked||a.hit.has(t.seed)||Math.abs(a.x-t.x)>a.r+(t.boss?68:26)||Math.abs(a.y-(t.y-(t.boss?68:39)))>a.r+(t.boss?69:39))continue;a.hit.add(t.seed);
     if(a.explode){explode(g,a);a.life=0;break;}hit(g,t,a.dmg,a.el,a.knock,a.root,a.art);if(!a.pierce){a.life=0;break;}}
   if(a.x<-50||a.x>W+50||a.y<-100||a.y>G+70)a.life=0;
 }
 for(let q of g.particles){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=dt*115;q.spin+=dt*3}
 for(let f of g.texts){f.life-=dt;f.y-=dt*38}
 for(let name of ['projectiles','zones','particles','impacts','texts','clones','flowers','tempPlatforms'])g[name]=g[name].filter(o=>o.life>0);
 if(g.events.length>100)g.events.splice(0,g.events.length-100);
}
const api={MAGIC,ACTIONS,UNLOCK,MP_COST,G,W,TERRAIN,groundAt,cooldown,meleeTiming,createGame,resetTargets,select,cast,normalAttack,dodge,step,heal};
if(typeof module!=='undefined')module.exports=api;else root.MagicTraining=api;
})(typeof globalThis!=='undefined'?globalThis:this);



