const TravelGear=(()=>{
const weapons=[null,
 {name:'木の剣',atk:20,cost:0,mat:{},speed:1,range:1,desc:'旅人の頼れる相棒'},
 {name:'鉄の剣',atk:27,cost:85,mat:{ore:5,forest:3},speed:1,range:1,desc:'扱いやすい片手剣'},
 {name:'森守の剣',atk:33,cost:180,mat:{forest:6,ore:7,core:3},speed:1.05,range:1.05,desc:'森の力を宿した緑の刃'},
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
const armors=[{name:'旅人の服',def:0,cost:0,mat:{}},{name:'森の革鎧',def:2,cost:75,mat:{forest:3,ore:2}},{name:'鉄の胸当て',def:4,cost:350,mat:{ore:10,fang:4}},{name:'青晶の鎧',def:7,cost:700,mat:{crystal:10,core:1}}];
const mats={forest:'古木',crystal:'青水晶',ore:'鉄鉱石',fang:'魔物の牙',core:'ボスの核',flame:'炎の結晶'};
const remedies={
 bread:{name:'くるみパン',hp:20,price:5},
 herb:{name:'薬草',hp:30,price:18},
 inkDrop:{name:'墨のしずく',mp:true,price:8}
};

const charms=[
 {name:'装備なし',atk:0,def:0},
 {name:'紅玉の指輪',atk:2,def:0,cost:60,mat:{ore:2}},
 {name:'若葉のお守り',atk:0,def:1,cost:40,mat:{forest:2}}
];
function charm(p){return charms[p.charm]||charms[0]}
function prepare(p){
 migrateGrowth(p);
 if(!p.economy&&[2,3].includes(p.rank))p.rank++;
 p.economy=2;p.rank||=1;p.armor||=0;p.lint??=0;p.clears??=[0,0];
 p.ownedWeapons??=Array.from({length:Math.min(p.rank,5)},(_,i)=>i+1);
 if(!p.ownedWeapons.includes(p.rank))p.ownedWeapons.push(p.rank);
 p.armorUnlocked=Math.max(p.armor,p.armorUnlocked||0);
 initGems(p);
 return p
}
function buy(p,k,n){
 const item=remedies[k],count=p[k]||0;
 if(!item||![1,5,10].includes(n)||count+n>99||p.lint<n*item.price)return false;
 p.lint-=n*item.price;p[k]=count+n;return true
}
function gear(p,sail,tab,shop){
 const armor=tab===1,accessory=tab===2;
 const key=accessory?'charm':sail?(armor?'sailArmor':'sailAxe'):armor?'armor':'rank';
 const list=accessory?charms:sail?(armor?sailCoats:sailAxes):armor?armors:weapons;
 const current=p[key]||0,bag=accessory?'charms':sail?'ownedAxes':'ownedWeapons';
 const owned=n=>n===current||n===0||(armor?n<=(p[key+'Unlocked']||0):(p[bag]||[]).includes(n));
 const ids=list.map((_,i)=>i).filter(i=>list[i]&&(owned(i)||shop&&i<=(armor?1:sail||accessory?2:3)));
 function allowed(n){
  if(!ids.includes(n)||current===n)return false;
  const item=list[n];
  return owned(n)||shop&&p.lint>=item.cost&&Object.entries(item.mat).every(([k,v])=>(p[k]||0)>=v)
 }
 function wear(n){
  if(!allowed(n))return false;
  if(!owned(n)){
   const item=list[n];p.lint-=item.cost;
   for(const [k,v] of Object.entries(item.mat))p[k]-=v;
   if(armor)p[key+'Unlocked']=n;else (p[bag]??=[]).push(n)
  }
  p[key]=n;return true
 }
 return {key,list,current,owned,ids,allowed,wear}
}
return {weapons,armors,mats,remedies,charms,charm,prepare,buy,gear}
})();
