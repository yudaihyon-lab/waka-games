(function(root){'use strict';
const courses=[
  {name:'木漏れ日の練習路',rank:'初級',reward:12,version:2,description:'キノコ、揺れる吊り葉、風の谷、崩れる橋。光の種を5つ探そう！',pads:[[0,535,465,'start'],[585,500,175,'log'],[875,455,210,'log'],[1185,500,245,'spring'],[1560,265,180,'branch'],[1830,325,270,'check'],[2200,350,155,'swing'],[2515,410,220,'branch'],[2850,330,145,'swing'],[3150,400,230,'check'],[3860,330,245,'branch'],[4205,395,260,'check'],[4560,350,140,'break'],[4810,315,125,'break'],[5050,375,125,'break'],[5290,435,170,'log'],[5570,405,400,'goal']]},
 {name:'風渡る空中庭園',rank:'中級',reward:22,description:'動く足場と、時間差のジャンプ',pads:[[0,535,260],[420,475,125],[690,415,125,'move'],[990,355,140],[1240,420,185,'check'],[1550,365,105,'move'],[1810,295,115],[2020,385,100,'break'],[2240,445,255,'goal']]},
 {name:'星降る断崖',rank:'上級',reward:35,description:'狭い足場・崩れる床・精密ジャンプ',pads:[[0,535,240],[405,455,85],[645,375,75,'break'],[875,305,85,'move'],[1100,385,90],[1340,325,150,'check'],[1640,285,75,'break'],[1840,365,75,'move'],[2090,305,70,'break'],[2310,390,250,'goal']]}
];
const furniture=[
 {id:'bed',name:'木製ベッド',price:0},{id:'table',name:'丸いテーブル',price:5},{id:'plant',name:'鉢植え',price:4},{id:'sofa',name:'苺色のソファ',price:12},{id:'lamp',name:'星のランプ',price:8},{id:'shelf',name:'本棚',price:10},
 ...courses.map((c,i)=>({id:'trophy'+i,name:c.rank+'の記念杯',price:null}))
];
function fresh(){return {owned:['bed','table','plant'],placed:[{id:'bed',slot:6},{id:'table',slot:10},{id:'plant',slot:2}],records:{}}}
function restore(s){const d=fresh();if(!s||typeof s!=='object')return d;const ids=new Set(furniture.map(x=>x.id));if(Array.isArray(s.owned))d.owned=[...new Set(s.owned.filter(x=>ids.has(x)))];if(Array.isArray(s.placed))d.placed=s.placed.filter(x=>d.owned.includes(x.id)&&Number.isInteger(x.slot)&&x.slot>=0&&x.slot<18).filter((x,i,a)=>a.findIndex(y=>y.slot===x.slot||y.id===x.id)===i);if(s.records)for(let i=0;i<courses.length;i++){let r=s.records[i];if(r&&Number.isFinite(r.best)&&r.best>0)d.records[i]={best:r.best,falls:r.falls||0,version:r.version||1,stars:r.stars||0}}return d}
function place(d,id,slot){if(!d.owned.includes(id)||!Number.isInteger(slot)||slot<0||slot>=18)return false;d.placed=d.placed.filter(x=>x.id!==id&&x.slot!==slot);d.placed.push({id,slot});return true}
function buy(d,r,id){const item=furniture.find(x=>x.id===id);if(!item||item.price===null||d.owned.includes(id)||r.lints<item.price)return false;r.lints-=item.price;d.owned.push(id);return true}
function finish(d,r,i,seconds,falls,stars=0){if(!courses[i])return 0;const old=d.records[i],version=courses[i].version||1,first=!old&&!d.owned.includes('trophy'+i);if(!old||old.version!==version||seconds<old.best)d.records[i]={best:seconds,falls,version,stars:Math.max(old?.version===version?old.stars||0:0,stars)};else d.records[i].stars=Math.max(old.stars||0,stars);if(first){r.lints+=courses[i].reward;d.owned.push('trophy'+i)}return first?courses[i].reward:0}
function setup(i){return courses[i].pads.map(([x,y,w,kind],n)=>({x,y,w,kind:kind||'solid',baseX:x,baseY:y,id:n,crumble:0,broken:false}))}
function reset(pads){for(const p of pads){p.broken=false;p.crumble=0}}
function timeText(s){return Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0')}
const api={courses,furniture,fresh,restore,place,buy,finish,setup,reset,timeText};if(typeof module!=='undefined')module.exports=api;else root.PaperHub=api;
})(globalThis);

