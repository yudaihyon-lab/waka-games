// The diagonal join runs from (942,594) at the verge to (795,762) in front.
// Compare each planted foot against the same boundary as the listener.
const seam=(()=>{
 const room=caveSection(12,1,'M76 610L695 608L950 605L1600 602V736L995 741L480 738L76 727Z')
 caveRooms[12]={...room,spawn:[178,664]}
 const offset=(x,z)=>x-(942-.875*(z-594))
 let shoe=0
 function contact(gain=1){
  // Six heel strikes 750 ms apart, with attacks at 23–26 ms.
  sample('leather',shoe,.75*shoe+.012,.22,1,.26*gain)
  shoe=(shoe+1)%6
 }
 const loops=new Map()
 function level(name,gain){
  let track=loops.get(name)
  if(!track){
   if(!gain||!loadedAudio[name])return
   const source=ac.createBufferSource(),volume=ac.createGain()
   source.buffer=loadedAudio[name]
   source.loop=true
   volume.gain.value=0
   source.connect(volume).connect(ac.destination)
   source.start()
   track={source,volume}
   loops.set(name,track)
  }
  if(track.gain===gain)return
  track.volume.gain.setTargetAtTime(gain,ac.currentTime,.09)
  track.gain=gain
 }
 function update(){
  if(!ac||trial)return
  rojiMusic.volume()
  const audible=!document.hidden&&!paused&&(area>=11&&area<=15)
  const volume=lapiesa.active?0:rojiMusic.track ? .075 : .32
  const blend=area>=13?1:area===12?clamp(.5+offset(companion.point.x,companion.point.z)/240,0,1):0
  level('meadow',audible?Math.sqrt(1-blend)*volume:0)
  level('works',audible?Math.sqrt(blend)*volume:0)
  if(!audible){
   for(const {source} of loops.values())source.stop(ac.currentTime+.45)
   loops.clear()
  }
 }
 document.addEventListener('visibilitychange',update)
 return {offset,contact,update}
})()
