// Only the renderer is paced. Never use this clock for movement or hit timing.
function createFrameBudget(fps=30){
 const interval=1000/fps
 const tiers=[
  {dust:44,waterEvery:1},
  {dust:18,waterEvery:2},
  {dust:0,waterEvery:4}
 ]
 let next,start,count,steady,tier=0
 function reset(){
  next=start=undefined
  count=steady=0
 }
 reset()
 function due(ms){
  if(next===undefined||ms-next>500){
   reset()
   start=ms
   next=ms+interval
   return true
  }
  // Keep fractional deadlines on 60/90/120 Hz screens. Drop missed slots.
  if(ms+.5<next)return false
  next+=(1+Math.floor((ms+.5-next)/interval))*interval
  count++
  const elapsed=ms-start
  if(elapsed>=1000-.5){
   const rate=count*1000/elapsed
   if(rate<fps*.94){
    tier=Math.min(tier+1,tiers.length-1)
    steady=0
   }else if(rate>=fps*.98){
    if(++steady>=4){tier=Math.max(0,tier-1);steady=0}
   }else steady=0
   start=ms;count=0
  }
  return true
 }
 return {due,reset,get quality(){return tiers[tier]}}
}
if(typeof module!=='undefined')module.exports=createFrameBudget
