(function(root){'use strict';
const E=typeof module!=='undefined'?require('./magic-engine.js'):root.MagicTraining;
const T=typeof module!=='undefined'?require('./hub.js'):root.PaperHub;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const stages=[
 {x:0,name:'木漏れ日の入口',hint:'走ってジャンプ！ 足場の端から飛ぼう'},
 {x:1050,name:'きのこの谷',hint:'赤いキノコに乗ると大ジャンプ！'},
 {x:1750,name:'揺れる樹上',hint:'吊り葉に乗って、右へ揺れたらジャンプ'},
 {x:3290,name:'風の谷',hint:'羽の光へ向かってジャンプ。上昇気流に乗ろう'},
 {x:4190,name:'朽ちた木橋',hint:'ひび割れた床は立ち止まらず駆け抜けて！'},
 {x:5450,name:'ひだまりの広場',hint:'もう少し！ ゴールの花門を目指そう'}
];
const seeds=[{x:780,y:385},{x:1625,y:195},{x:2910,y:265},{x:3760,y:158},{x:4930,y:235}];
const wind={x:3380,end:3825,top:135,bottom:580};
function init(g,i){g.parkour={i,width:g.platforms.at(-1).x+g.platforms.at(-1).w+70,checkpoint:0,falls:0,section:-1,seeds:i===0?seeds.map(s=>({...s,taken:false})):[],windUsed:false,buffer:0,coyote:0,done:false};g.player.x=130;g.player.y=g.platforms[0].y;g.player.vx=g.player.vy=0;g.player.grounded=true;g.notice=i===0?stages[0].hint:'ゴールの旗を目指そう！';g.noticeT=3}
function floor(g,p){return g.platforms.find(l=>!l.broken&&p.grounded&&Math.abs(p.y-l.y)<4&&p.x>=l.x-12&&p.x<=l.x+l.w+12)}
function burst(g,x,y,color,n=12){for(let i=0;i<n;i++){const a=i*Math.PI*2/n;g.particles.push({x,y,vx:Math.cos(a)*(40+i*4),vy:Math.sin(a)*(40+i*4)-24,life:.65,max:.65,r:3+i%3,color,kind:'leaf',spin:a})}}
function step(g,dt,input={}){
 const p=g.player,k=g.parkour;if(k.done)return {done:true};let standing=floor(g,p);const enhanced=k.i===0;
 for(const l of g.platforms){
  if(l.kind==='move'||l.kind==='swing'){
   const prev=l.x,prevY=l.y;
   if(l.kind==='swing'){const ang=Math.sin((g.t+dt)*1.45+l.id)*.49;l.x=l.baseX+Math.sin(ang)*240;l.y=l.baseY-(1-Math.cos(ang))*240; }
   else l.x=l.baseX+Math.sin((g.t+dt)*1.8+l.id)*47;
   if(l===standing){p.x+=l.x-prev;p.y+=l.y-prevY}
  }
  if(l.kind==='break'&&!l.broken&&(l===standing||l.crumble>0)){l.crumble+=dt;if(l.crumble>(enhanced?.63:.66)){l.broken=true;if(l===standing&&!input.jump)p.grounded=false;burst(g,l.x+l.w/2,l.y+10,'#c9a273',10);g.events.push('crumble')}}
 }
 if(enhanced){
  // Coyote time & buffered taps make mobile precision forgiving, not automatic.
  k.buffer=input.jump?.12:Math.max(0,k.buffer-dt);k.coyote=p.grounded?.085:Math.max(0,k.coyote-dt);
  if(k.buffer>0&&k.coyote>0){p.grounded=true;input={...input,jump:true};k.buffer=k.coyote=0}else input={...input,jump:false};
  if(p.x>wind.x&&p.x<wind.end&&p.y<wind.bottom&&p.y>wind.top&&!p.grounded){if(!k.windUsed){k.windUsed=true;p.vy=Math.min(p.vy,-495);g.events.push('wind');burst(g,p.x,p.y-45,'#c9f6e2',12)}else if(p.y>175)p.vy-=dt*1900;else p.vy=Math.max(p.vy,0)}
 }
 E.step(g,dt,input);const on=floor(g,p);
 if(enhanced&&on){k.windUsed=false;if(on.kind==='spring'&&p.x>on.x+on.w*.60){p.vy=-940;p.grounded=false;g.events.push('spring');burst(g,p.x,p.y,'#ffdb96',22);k.coyote=k.buffer=0}}
 if(on?.kind==='check'&&on.id>k.checkpoint){k.checkpoint=on.id;g.notice='チェックポイント！';g.noticeT=1.2;g.events.push('coin');burst(g,p.x,p.y-40,'#ffe8a6')}
 if(enhanced){let index=0;for(let j=0;j<stages.length;j++)if(p.x>=stages[j].x)index=j;if(index!==k.section){k.section=index;g.notice=stages[index].hint;g.noticeT=3.1}for(const s of k.seeds){if(!s.taken&&Math.abs(p.x-s.x)<42&&Math.abs(p.y-60-s.y)<62){s.taken=true;g.events.push('seed');burst(g,s.x,s.y,'#ffe8a0',22)}}}
 if(on?.kind==='goal'){k.done=true;return {done:true}}
 if(p.y>710){k.falls++;T.reset(g.platforms);const cp=g.platforms[k.checkpoint];Object.assign(p,{x:cp.x+cp.w*.5,y:cp.y,vx:0,vy:0,grounded:true,landPose:0,motion:null,dash:0});k.windUsed=false;k.buffer=k.coyote=0;g.events.push('hurt');g.notice='もう一度！';g.noticeT=.85;return {fall:true}}
 return {};
}
function stars(k){return k.seeds.filter(s=>s.taken).length}
const api={init,step,stages,wind,stars};if(typeof module!=='undefined')module.exports=api;else root.ParkourCourse=api;
})(globalThis);
