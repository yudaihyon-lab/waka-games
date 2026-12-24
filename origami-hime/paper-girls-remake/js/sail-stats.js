// Shared by the town journal and the adventure. Older saves have no sailXp.
function sailStats(profile){
 const xp=profile.sailXp||0, growth=Math.floor(xp/50);
 return {
  level:1+growth,exp:xp%50,
  maxHp:100+Math.min(60,growth*4),
  attack:10+Math.min(24,growth*2),
  defense:Math.min(10,Math.floor(growth/2))
 }
}
