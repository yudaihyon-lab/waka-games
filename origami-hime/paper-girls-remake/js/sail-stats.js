// Preserve existing levels and fractional progress when upgrading 50 EXP saves.
function migrateGrowth(p){
 if(p.growthVersion===1)return p;
 p.xp=(p.xp||0)*3;
 p.sailXp=(p.sailXp||0)*3;
 p.growthVersion=1;
 return p
}
// Shared by the town journal and the adventure. Older saves have no sailXp.
function sailStats(profile){
 const xp=profile.sailXp||0, growth=Math.floor(xp/150);
 return {
  level:1+growth,exp:xp%150,
  maxHp:100+(profile.sailBoard?.bonus.hp||0)+Math.min(60,growth*4),
  attack:10+(profile.sailBoard?.bonus.atk||0)+sailAxes[profile.sailAxe||0].atk+Math.min(24,growth*2),
  defense:(profile.sailBoard?.bonus.def||0)+sailCoats[profile.sailArmor||0].def+Math.min(10,Math.floor(growth/2))
 }
}

const sailAxes=[
 {name:'旅の斧',atk:0,cost:0,mat:{},desc:'使い込んだ相棒'},
 {name:'鉄の斧',atk:4,cost:85,mat:{ore:5,forest:3},desc:'鋼の刃と革巻きの柄。振り下ろしを強化'},
 {name:'森守の斧',atk:8,cost:180,mat:{forest:6,ore:7,core:3},desc:'古木に翡翠の刃を合わせた重い斧'}
];
const sailCoats=[
 {name:'旅の外套',def:0,cost:0,mat:{}},
 {name:'猟師の革鎧',def:2,cost:75,mat:{forest:3,ore:2}}
];
