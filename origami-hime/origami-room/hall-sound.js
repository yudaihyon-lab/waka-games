'use strict';
// Dry boot strike, early reflections and a shared stereo stone-hall tail.
const hallSound=(()=>{
 let ctx,master,room,boot;
 let source,walk,send,last=-1;
 function walking(moving,echo=.78){
  if(!walk)return;
  const value=moving?echo:0;
  if(value===last)return;
  last=value;
  walk.gain.setTargetAtTime(moving?.34:0,ctx.currentTime,.018);
  send.gain.setTargetAtTime(echo,ctx.currentTime,.03)
 }
 function init(track,context){
  if(!ctx){
   ctx=context||new AudioContext();
   master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination);
   const hz=ctx.sampleRate;
   room=ctx.createConvolver();
   const impulse=ctx.createBuffer(2,Math.floor(hz*1.62),hz);
   for(let channel=0;channel<2;channel++){
    let a=impulse.getChannelData(channel),lp=0;
    for(let i=0;i<a.length;i++){
     const t=i/hz;
     lp=.78*lp+.22*(Math.random()*2-1);
     if(t>.043)a[i]=lp*Math.exp(-4.4*t)*.42;
    }
    for(let [ms,gain] of [[37,.94],[82,.69],[141,.52],[213,.26]])a[Math.floor((ms+channel*6)*hz/1000)]=gain;
   }
   room.buffer=impulse;room.connect(master);
   if(context){
    // Standalone scenes reuse the decoded landing sample and the game audio context.
    source=ctx.createBufferSource();source.buffer=track;source.loop=true;source.start()
   }else source=ctx.createMediaElementSource(track);
   walk=ctx.createGain();walk.gain.value=0;
   send=ctx.createGain();
   source.connect(walk);walk.connect(master);walk.connect(send);send.connect(room);
   boot=ctx.createBuffer(1,Math.floor(hz*.31),hz);
   const a=boot.getChannelData(0);
   for(let i=0;i<a.length;i++){
    const t=i/hz;
    let v=0;
    for(let offset of [0,.068]){
     let u=t-offset;if(u<0)continue;
     const tone=f=>Math.sin(2*Math.PI*f*u);
     v+=(offset?.38:1)*Math.min(1,u*1100)*(.43*tone(126)*Math.exp(-29*u)+.31*tone(314)*Math.exp(-48*u)+.19*tone(787)*Math.exp(-64*u)+.5*(Math.random()-.5)*Math.exp(-74*u)+.049*tone(1837)*Math.exp(-20*u));
    }
    a[i]=v;
   }
  }
  master.gain.value=.65;if(!context)ctx.resume()
 }
 function foot(distance,light=false){
  if(!ctx||ctx.state!=='running'||Math.abs(distance)>1160)return;
  const src=ctx.createBufferSource(),pan=ctx.createStereoPanner(),dry=ctx.createGain(),wet=ctx.createGain();
  src.buffer=boot;src.playbackRate.value=(light?1.43:.94)+Math.random()*.085;
  const range=Math.abs(distance)/1160;
  pan.pan.value=clamp(distance/605,-.92,.92);
  dry.gain.value=(light?.24:1)*(1-range)**2;
  wet.gain.value=(light?.18:.72)*(1-range);
  src.connect(pan);pan.connect(dry).connect(master);pan.connect(wet).connect(room);
  src.start()
 }
 function bell(){
  if(!ctx)return;
  [1318,988,1976].forEach((f,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+[0,.14,.145][i];
   o.frequency.value=f;g.gain.setValueAtTime(.09/(1+i*.6),t);g.gain.exponentialRampToValueAtTime(.0001,t+1.35);
   o.connect(g).connect(master);o.start(t);o.stop(t+1.4)
  })
 }
 return {init,walking,foot,bell,mute(){if(master)master.gain.value=0}}
})();
