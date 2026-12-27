const water=new Path2D('M721 630 L790 613 L803 607 L790 598 L818 591 L899 585 L992 594 L990 605 L1044 623 L1010 644 L956 662 L829 670 L750 651 Z')
let x=466,goal=x,faceDir=6,lastT=0,cycle=0,previous=[false,false],waves=[],ac
function sound(wet){
 if(!ac)return
 const len=wet?.16:.056,b=ac.createBuffer(1,Math.floor(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain()
 n.buffer=b;f.type='lowpass';f.frequency.value=wet?4100:750;a.gain.value=wet?.19:.12;n.connect(f).connect(a).connect(ac.destination);n.start()
 if(wet)for(let j=0;j<3;j++){
  let o=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+j*.02
  o.frequency.setValueAtTime(430+j*190,s);o.frequency.exponentialRampToValueAtTime(950+j*250,s+.04)
  v.gain.setValueAtTime(.024,s);v.gain.exponentialRampToValueAtTime(.0001,s+.052)
  o.connect(v).connect(ac.destination);o.start(s);o.stop(s+.06)
 }
}
