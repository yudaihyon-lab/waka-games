const mirrorWater=new Path2D('M694 658 L724 645 L800 628 L786 621 Q882 596 994 619 L987 626 Q1058 636 1070 653 Q1048 685 929 696 Q795 706 694 658 Z')
const caveWater=new Path2D('M721 630 L790 613 L803 607 L790 598 L818 591 L899 585 L992 594 L990 605 L1044 623 L1010 644 L956 662 L829 670 L750 651 Z')
let water=caveWater
let x=466,goal=x,faceDir=6,lastT=0,cycle=0,previous=[false,false],waves=[],ac
function sound(wet,gain=1){
 if(!ac)return
 const len=wet?.16:.056,b=ac.createBuffer(1,Math.floor(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain()
 n.buffer=b;f.type='lowpass';f.frequency.value=wet?4100:750;a.gain.value=gain*(wet?.19:.12);n.connect(f).connect(a).connect(ac.destination);n.start()
 if(wet)for(let j=0;j<3;j++){
  let o=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+j*.02
  o.frequency.setValueAtTime(430+j*190,s);o.frequency.exponentialRampToValueAtTime(950+j*250,s+.04)
  v.gain.setValueAtTime(.024*gain,s);v.gain.exponentialRampToValueAtTime(.0001,s+.052)
  o.connect(v).connect(ac.destination);o.start(s);o.stop(s+.06)
 }
}

// Cache only the distortion patch. Live reflections and foot ripples stay in sync.
const drawSurface=(()=>{
 const patch=document.createElement('canvas')
 patch.width=400;patch.height=126
 const ctx=patch.getContext('2d')
 ctx.translate(-680,-580)
 let source,remaining=0
 return function(target,image,seconds,every){
  if(every===1){
   remaining=0
   RiverFishing.bands(target,image,seconds,680,400,580,705,0,1)
   return
  }
  if(source!==image||!remaining){
   source=image
   ctx.clearRect(680,580,400,126)
   RiverFishing.bands(ctx,image,seconds,680,400,580,705,0,1)
   remaining=every
  }
  target.drawImage(patch,680,580)
  remaining--
 }
})()
