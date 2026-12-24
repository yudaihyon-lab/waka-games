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
  maxHp:100+Math.min(60,growth*4),
  attack:10+Math.min(24,growth*2),
  defense:Math.min(10,Math.floor(growth/2))
 }
}
