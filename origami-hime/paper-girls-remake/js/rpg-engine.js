(function(root){'use strict';
const E=typeof module!=='undefined'?require('./magic-engine.js'):root.MagicTraining;
const names=['アッシュ','マリン','コハク','ルナ','リーフ','ミルフィ'];
const weapons=[
 {id:'sword',name:'赤樫の木剣',price:22,atk:2,owner:0},
 {id:'shell',name:'しずくの杖',price:22,atk:2,owner:1},
 {id:'fan',name:'狐火の扇',price:22,atk:2,owner:2},
 {id:'starwand',name:'星のステッキ',price:22,atk:2,owner:3},
 {id:'leafstaff',name:'若葉の杖',price:22,atk:2,owner:4},
 {id:'whisk',name:'お菓子の泡立て器',price:22,atk:2,owner:5}
];
const armor={id:'armor',name:'旅人の軽装',price:18,def:1};
const goods={hp:{id:'hp',name:'緑の金平糖',price:5},mp:{id:'mp',name:'青の金平糖',price:5}};
const levels=[0,8,20,36,56,80,112,150],maxLevel=levels.length;
function levelFor(xp){let i=0;while(i+1<levels.length&&xp>=levels[i+1])i++;return i+1}
function stats(g,refill=false){const r=g.rpg,p=g.player,r0=p.maxHp||0,m0=r.maxMp||0;r.level=levelFor(r.xp);r.attack=2+(r.level-1)+(r.weapon?2:0);r.defense=r.armor?1:0;p.maxHp=8+2*(r.level-1);r.maxMp=24+4*(r.level-1);if(refill){p.hp=p.maxHp;r.mp=r.maxMp;}else{p.hp=Math.min(p.maxHp,p.hp+Math.max(0,p.maxHp-r0));r.mp=Math.min(r.maxMp,r.mp+Math.max(0,r.maxMp-m0));}}
const spawn=[
 [430,'slime',4,4,6],[860,'mushroom',5,4,7],[1260,'slime',4,4,6],[1580,'bat',5,5,8],[2250,'acorn',6,5,8],[2680,'mushroom',6,5,8],[3250,'thorn',8,5,10],[3690,'bat',7,5,9],[4120,'acorn',8,6,10],[4710,'boss',48,18,35]
];
function create(i){const g=E.createGame();E.select(g,i);g.selected=i;g.player.x=165;g.player.y=E.groundAt(165);g.rpg={level:1,xp:0,lints:0,mp:24,maxMp:24,attack:2,defense:0,weapon:null,armor:false,ownedWeapon:false,ownedArmor:false,items:{hp:2,mp:2},cleared:false,ko:false};g.defeated=[];g.coins=[];g.deathFx=[];g.targets=spawn.map(([x,species,hp,xp,lints],i)=>({x,home:x,y:E.groundAt(x),type:'enemy',species,boss:species==='boss',locked:species==='boss',hp,max:hp,xp,lints,dead:0,hit:0,root:0,vx:0,seed:i,dir:-1,timer:2.2,slam:0,wave:0}));g.platforms=[{x:620,y:375,w:170},{x:815,y:282,w:200},{x:1210,y:397,w:180},{x:1510,y:298,w:150},{x:2120,y:342,w:160},{x:2320,y:250,w:170},{x:2950,y:414,w:180},{x:3180,y:322,w:180},{x:3570,y:340,w:170},{x:3800,y:264,w:190}];g.springs=[1125,2890,3500].map(x=>({x,y:E.groundAt(x),cool:0}));g.supplies=[{id:0,x:910,y:282,kind:'hp'},{id:1,x:1585,y:298,kind:'mp'},{id:2,x:2400,y:250,kind:'hp'},{id:3,x:3260,y:322,kind:'mp'},{id:4,x:3890,y:264,kind:'hp'}];g.notice='魔物を倒しながら、泉を目指そう！';g.noticeT=4;stats(g,true);return g}
// Coins are physical pickups; their values add up to the original enemy reward.
function dropCoins(g,t){
 const n=t.boss?5:Math.min(3,t.lints),base=Math.floor(t.lints/n),extra=t.lints%n;
 for(let i=0;i<n;i++){const spread=i-(n-1)/2;g.coins.push({x:t.x,y:Math.min(E.groundAt(t.x)-14,t.y-38),vx:spread*92,vy:-175-Math.abs(spread)*25,value:base+(i<extra?1:0),boss:!!t.boss,age:0,landed:false,bounces:0});}
 g.events.push('drop');
}
function collectCoins(g,dt){
 const p=g.player,r=g.rpg;let received=0,bossCollected=false;
 for(const c of g.coins){
  c.age+=dt;
  if(!c.landed){c.x=Math.max(24,Math.min(E.W-24,c.x+c.vx*dt));c.vy+=850*dt;c.y+=c.vy*dt;
   if(c.y>=E.groundAt(c.x)-13){c.y=E.groundAt(c.x)-13;if(c.bounces<1&&c.vy>100){c.vy=-c.vy*.28;c.vx*=.52;c.bounces++;}else{c.landed=true;c.vx=c.vy=0;}}}
  if(!r.ko&&c.age>.32&&Math.abs(c.x-p.x)<40&&c.y>=p.y-108&&c.y<=p.y+14){c.picked=true;received+=c.value;bossCollected ||= c.boss;
   for(let i=0;i<6;i++){let a=i*Math.PI/3;g.particles.push({x:c.x,y:c.y,vx:Math.cos(a)*65,vy:Math.sin(a)*65-35,life:.35,max:.35,r:3,color:'#ffdc78',kind:'spark',spin:a});}}
 }
 g.coins=g.coins.filter(c=>!c.picked);
 if(received){r.lints+=received;g.texts.push({x:p.x,y:p.y-120,s:'+'+received+' リント',color:'#fff1a3',life:1.1,max:1.1});g.events.push('coin');}
 if(bossCollected&&!g.coins.some(c=>c.boss)){r.cleared=true;r.ko=false;r.items.hp++;r.items.mp++;g.events.push('win');}
}
function step(g,dt,input){dt=Math.max(0,Math.min(.05,dt));E.step(g,dt,input);if(!g.rpg.cleared&&!g.rpg.ko)stageFeatures(g,dt);for(const f of g.deathFx)f.life-=dt;g.deathFx=g.deathFx.filter(f=>f.life>0);let r=g.rpg;for(const id of g.defeated.splice(0)){const t=g.targets[id];if(!t||t.rewarded)continue;t.rewarded=true;const old=r.level;r.xp+=t.xp;dropCoins(g,t);g.deathFx.push({x:t.x,y:t.y,species:t.species,dir:t.dir,boss:t.boss,life:.44,max:.44});g.shake=Math.max(g.shake,t.boss?12:5);g.events.push('defeat');stats(g);if(r.level>old){g.notice='レベル '+r.level+'！ '+(r.level===2?E.MAGIC[g.selected].charge:r.level===3?E.MAGIC[g.selected].skill:r.level===4?E.MAGIC[g.selected].ultimate:'ステータス上昇')+' 習得！';g.noticeT=3.8;g.events.push('level');}if(t.boss){g.notice='デカスライム撃破！ 落ちたリントを拾おう';g.noticeT=5;}}collectCoins(g,dt);
const boss=g.targets.find(t=>t.boss);if(boss?.locked&&g.targets.filter(t=>!t.boss).every(t=>t.dead>0)){boss.locked=false;g.notice='デカスライムが目を覚ました！';g.noticeT=4;}}
function stageFeatures(g,dt){const p=g.player;for(const s of g.springs){s.cool=Math.max(0,s.cool-dt);if(s.cool===0&&p.grounded&&Math.abs(p.x-s.x)<27&&Math.abs(p.y-s.y)<8){p.vy=-850;p.grounded=false;s.cool=.75;g.events.push('spring');g.notice='バネキノコ！';g.noticeT=1.1;}} for(const a of g.supplies){if(a.taken||Math.abs(a.x-p.x)>30||a.y-22<p.y-110||a.y-22>p.y+8)continue;a.taken=true;g.rpg.items[a.kind]++;g.events.push('supply');g.texts.push({x:p.x,y:p.y-120,s:(a.kind==='hp'?'緑':'青')+'の金平糖 ＋1',color:a.kind==='hp'?'#d5ff99':'#a4ecff',life:1.4,max:1.4});}}
function buy(g,id){const r=g.rpg,w=weapons[g.selected];let p=id===w.id?w:id==='armor'?armor:goods[id];if(!p)return 'このキャラクターは装備できません';if((id===w.id&&r.ownedWeapon)||(id==='armor'&&r.ownedArmor))return '購入済みです';if(r.lints<p.price)return 'リントが足りません';r.lints-=p.price;if(id===w.id){r.ownedWeapon=true;r.weapon=w.id;}else if(id==='armor'){r.ownedArmor=true;r.armor=true;}else r.items[id]++;stats(g);return '購入しました！'}
function equip(g,id){let r=g.rpg,w=weapons[g.selected];if(id===w.id&&r.ownedWeapon){r.weapon=r.weapon?null:w.id;stats(g);return true;}if(id==='armor'&&r.ownedArmor){r.armor=!r.armor;stats(g);return true;}return false}
function use(g,id){let r=g.rpg;if(!r.items[id]||r.ko)return false;if(id==='hp'){if(g.player.hp>=g.player.maxHp)return false;E.heal(g,5);}else if(id==='mp'){if(r.mp>=r.maxMp-.1)return false;r.mp=Math.min(r.maxMp,r.mp+18);g.events.push('heal');g.notice='MP 回復！';g.noticeT=1.8;}else return false;r.items[id]--;return true}
function rest(g){stats(g,true);g.rpg.ko=false;g.player.inv=1;g.player.vx=0;g.player.vy=0;}
function snapshot(g,scene='town'){return {v:1,scene,selected:g.selected,rpg:{...g.rpg,ko:false,items:{...g.rpg.items}},hp:g.player.hp,x:g.player.x,coins:g.coins.map(c=>({...c})),supplies:g.supplies.filter(a=>a.taken).map(a=>a.id),targets:g.targets.map(t=>({hp:t.hp,dead:t.dead,rewarded:!!t.rewarded,locked:!!t.locked,x:t.x})),}}
function restore(s){if(!s||s.v!==1||!Number.isInteger(s.selected)||s.selected<0||s.selected>5)return null;const g=create(s.selected);Object.assign(g.rpg,s.rpg);g.rpg.ko=false;stats(g);g.player.hp=Math.max(1,Math.min(g.player.maxHp,s.hp||g.player.maxHp));g.player.x=Math.max(55,Math.min(E.W-45,s.x||165));g.player.y=E.groundAt(g.player.x);if(Array.isArray(s.coins))g.coins=s.coins.filter(c=>Number.isFinite(c.x)&&Number.isFinite(c.y)&&Number.isFinite(c.value)&&c.value>0).map(c=>({...c,picked:false}));if(Array.isArray(s.supplies))g.supplies.forEach(a=>a.taken=s.supplies.includes(a.id));if(Array.isArray(s.targets))s.targets.forEach((t,i)=>{if(g.targets[i])Object.assign(g.targets[i],t)});return g}
const api={names,weapons,armor,goods,levels,create,step,buy,equip,use,rest,snapshot,restore,stats,levelFor};
if(typeof module!=='undefined')module.exports=api;else root.PaperRPG=api;
})(typeof globalThis!=='undefined'?globalThis:this);
