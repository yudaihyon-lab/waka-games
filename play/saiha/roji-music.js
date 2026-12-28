// Scene 06 cutaway and Scene 08 conversation share the office theme.
// Keep music separate from live ambience and the resonance of the thread.
const rojiMusic=(()=>{
 let current
 const buffers=new Map()
 async function prepare(name){
  if(!ac)return
  if(!buffers.has(name)){
   buffers.set(name,fetch('roji-'+name+'.mp3')
    .then(response=>response.arrayBuffer())
    .then(bytes=>ac.decodeAudioData(bytes))
    .catch(()=>{buffers.delete(name);console.warn('音楽を読み込めませんでした',name)}))
  }
  return buffers.get(name)
 }
 function volume(){
  if(!current)return
  const gain=current.level.gain
  const target=paused||document.hidden?0:current.name==='office'?.48:.82
  if(current.target===target)return
  current.target=target
  gain.setTargetAtTime(target,ac.currentTime,.055)
 }
 function stop(){
  if(!current)return
  const {source,level}=current
  const t=ac.currentTime
  level.gain.cancelScheduledValues(t)
  level.gain.setValueAtTime(level.gain.value,t)
  level.gain.linearRampToValueAtTime(0,t+.36)
  source.stop(t+.38)
  current=null
 }
 async function play(name){
  stop()
  const buffer=await prepare(name)
  if(!buffer||name==='office'&&!lapiesa.active)return
  const source=ac.createBufferSource(),level=ac.createGain()
  source.buffer=buffer
  source.loop=name==='office'
  level.gain.value=0
  source.connect(level).connect(ac.destination)
  source.onended=()=>{
   if(current?.source===source)current=null
   source.disconnect();level.disconnect()
  }
  current={name,source,level}
  volume()
  source.start()
  // No need to retain long decoded tracks outside this encounter.
  buffers.delete(name)
 }
 document.addEventListener('visibilitychange',volume)
 return {prepare,play,stop,volume,get track(){return current?.name}}
})()
