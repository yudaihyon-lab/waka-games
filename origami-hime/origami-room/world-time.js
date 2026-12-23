// One clock per adventure. Advance once per simulation step, even with multiple views.
const WorldTime=(()=>{
 const unit=t=>Math.max(0,Math.min(1,t));
 const smooth=t=>unit(t)**2*(3-2*unit(t));
 function create({start=22,secondsPerDay=720}={}){
  if(!(secondsPerDay>0))throw RangeError('secondsPerDay');
  let elapsed=start,started=false;
  return {
   waitUntil(h){elapsed+=((h-elapsed%24)+24)%24},
   restore(h){elapsed=h;started=true},
   start(){started=true},
   tick(dt){if(started&&dt>0)elapsed+=dt*24/secondsPerDay},
   read(){
    const hour=elapsed%24,minutes=Math.floor(hour*60+1e-7)%1440;
    const elevation=Math.sin((hour-6)*Math.PI/12);
    return {hour,dayIndex:Math.floor(elapsed/24),day:smooth((elevation+.26)*1.6),
     warm:smooth(1-Math.abs(elevation)*2.8),
     label:[Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(' : ')}
   }
  }
 }
 // World coordinates, independent of camera. Clip to the local skyline.
 function sky(ctx,state,{left,right,horizon,peak,radius,outline,moon}){
  const {hour}=state;
  const night=hour<6||hour>=18;
  const t=((hour+6)%12)/12;
  const x=left+(right-left)*t,y=horizon-(horizon-peak)*Math.sin(Math.PI*t);
  ctx.save();
  if(outline)ctx.clip(outline);
  ctx.globalAlpha=smooth(Math.min(t,1-t)*14);
  const halo=ctx.createRadialGradient(x,y,0,x,y,radius*3);
  halo.addColorStop(0,night?'#95eaffef':'#fff7b4');
  halo.addColorStop(1,night?'#65cfff00':'#ffe09200');
  ctx.fillStyle=halo;ctx.fillRect(x-radius*3,y-radius*3,radius*6,radius*6);
  ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.clip();
  if(night&&moon)ctx.drawImage(moon,x-radius,y-radius,radius*2,radius*2);
  else{ctx.fillStyle=night?'#dbfaff':'#fffce2';ctx.fill()}
  ctx.restore()
 }
 function light(ctx,{day,warm,hour},width,height){
  ctx.save();ctx.fillStyle='rgba(9,13,59,'+(.32*(1-day))+')';ctx.fillRect(0,0,width,height);
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=day;
  const wash=ctx.createLinearGradient(0,0,0,height);
  wash.addColorStop(0,'#7abdea');wash.addColorStop(.47,'#594c33');wash.addColorStop(1,'#a47948');
  ctx.fillStyle=wash;ctx.fillRect(0,0,width,height);
  ctx.globalAlpha=warm;
  const x=hour<12?0:width;
  const blush=ctx.createRadialGradient(x,height*.22,0,x,height*.22,width);
  blush.addColorStop(0,'#ff702b');blush.addColorStop(1,'#ff702b00');
  ctx.fillStyle=blush;ctx.fillRect(0,0,width,height);ctx.restore()
 }
 return {create,sky,light}
})();
const adventureTime=WorldTime.create();
