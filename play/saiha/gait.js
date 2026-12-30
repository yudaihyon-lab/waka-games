// Distances are one full left/right cycle in unscaled rig coordinates.
const Gait=(()=>{
 const profiles={
  saiha:{walk:1,run:1,lag:.095,shoe:'step'},
  roji:{walk:1.15,run:1.08,lag:.18,shoe:'rojiStep'}
 }
 const reach=(hero,run)=>profiles[hero][run?'run':'walk']
 const cycle=(hero,run,scale)=>scale*(run?928:600)*reach(hero,run)
 // Ease into motion and coast to a stop along the recorded path. Only
 // consume the part beyond the resting gap, even after a long frame.
 function follow(hero,excess,dt,limit){
  if(dt<=0||excess<=0)return 0
  const lag=profiles[hero].lag
  const fraction=excess<1?1:-Math.expm1(-dt/lag)
  return Math.min(excess*fraction,limit*dt)
 }
 function shoe(last,run,random=Math.random){
  // Eight 300 ms slots with a 50 ms silent tail in each.
  const index=last<0?Math.floor(random()*8):(last+1+Math.floor(random()*7))%8
  return {index,start:index*.3,rate:(run?1.07:.985)+.06*(random()-.5),gain:.22+.032*random()}
 }
 return {profiles,reach,cycle,follow,shoe}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Gait
