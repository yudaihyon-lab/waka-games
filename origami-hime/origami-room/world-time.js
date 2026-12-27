// One clock per adventure. Advance once per simulation step, even with multiple views.
const WorldTime=(()=>{
 const unit=t=>Math.max(0,Math.min(1,t));
 const smooth=t=>unit(t)**2*(3-2*unit(t));
 function create({start=22,secondsPerDay=720}={}){
  if(!(secondsPerDay>0))throw RangeError('secondsPerDay');
  let elapsed=start,started=false,story=()=>.78;
  return {
   nextMorning(){elapsed=(Math.floor(elapsed/24)+1)*24+7},
   moonStory(read){story=read},
   waitUntil(h){elapsed+=((h-elapsed%24)+24)%24},
   restore(h){elapsed=h;started=true},
   start(){started=true},
   tick(dt){if(started&&dt>0)elapsed+=dt*24/secondsPerDay},
   read(){
    const hour=elapsed%24,minutes=Math.floor(hour*60+1e-7)%1440;
    const elevation=Math.sin((hour-6)*Math.PI/12);
    return {hour,shadow:story(),dayIndex:Math.floor(elapsed/24),day:smooth((elevation+.26)*1.6),
     warm:smooth(1-Math.abs(elevation)*2.8),
     label:[Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(' : ')}
   }
  }
 }
 // Paint behind the map's silhouette. Clouds drift with play time, light follows the shared clock.
 function sky(ctx,state,{left,right,horizon,peak,radius,art,moon,width},seconds){
  const {hour}=state;
  const sun=Math.sin((hour-6)*Math.PI/12);
  const dusk=smooth(1-Math.abs(sun)*2.65);
  const brightness=smooth((sun+.35)/.75);
  const stars=1-smooth((sun+.32)/.31);
  ctx.save();
  const depth=horizon*1.6;
  const g=ctx.createLinearGradient(0,0,0,depth);
  g.addColorStop(0,'#06123d');g.addColorStop(.5,'#184794');g.addColorStop(1,'#619fd0');
  ctx.fillStyle=g;ctx.fillRect(0,0,width,depth);
  const tile=depth*3;
  if(art?.naturalWidth){
   ctx.globalAlpha=.16+.84*brightness;
   const offset=(seconds*5+130)%(tile*2);
   for(let i=-2;i*tile+offset<width;i++){
    const a=i*tile+offset;
    ctx.save();ctx.translate(a+(i%2?tile:0),0);if(i%2)ctx.scale(-1,1);
    ctx.drawImage(art,0,0,tile+.5,depth);ctx.restore()
   }
  }
  const glow=ctx.createLinearGradient(0,0,0,horizon*1.08);
  glow.addColorStop(0,hour<12?'#7771bf':'#553074');
  glow.addColorStop(.52,hour<12?'#ff9c94':'#ff6350');glow.addColorStop(1,'#ffde83');
  ctx.globalAlpha=dusk*.87;ctx.fillStyle=glow;ctx.fillRect(0,0,width,depth);
  if(stars>0){
   ctx.fillStyle='#fff9ce';
   for(let i=0;i<270;i++){
    let a=(i*755.73)%width,b=(i*i*11.36)%horizon,r=i%11?1.4:3;
    ctx.globalAlpha=stars*(.64+.28*Math.sin(seconds*1.7+i));
    ctx.fillRect(a-r,b-r,r*2,r*2);
    if(i%11===0){ctx.fillRect(a-1,b-9,2,18);ctx.fillRect(a-8,b-1,16,2)}
   }
  }
  ctx.restore()
  celestial(ctx,state,{left,right,horizon,peak,radius,moon})
 }
 // Use the same orbit on painted panoramas and procedural skies.
 function celestial(ctx,{hour,shadow},{left,right,horizon,peak,radius,moon,moonOpacity}){
  const night=hour<6||hour>=18;
  const stars=1-smooth((Math.sin((hour-6)*Math.PI/12)+.32)/.31);
  const t=((hour+6)%12)/12;
  const x=left+(right-left)*t,y=horizon-(horizon-peak)*Math.sin(Math.PI*t);
  const alpha=night&&moonOpacity!=null?moonOpacity:smooth(Math.min(t,1-t)*15)*(night?stars:1);
  if(!alpha)return;
  ctx.save();
  ctx.globalAlpha=alpha;
  if(night){drawMoon(ctx,x,y,radius,shadow,{image:moon});ctx.restore();return}
  const halo=ctx.createRadialGradient(x,y,0,x,y,radius*3.35);
  halo.addColorStop(0,'#ffffd8');
  halo.addColorStop(1,'#ffe29000');
  ctx.fillStyle=halo;ctx.fillRect(x-radius*4,y-radius*4,radius*8,radius*8);
  ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.clip();
  ctx.fillStyle='#fffce2';ctx.fill()
  ctx.restore()
 }
 function light(ctx,{day,warm,hour},width,height){
  ctx.save();ctx.fillStyle='rgba(9,13,59,'+(.32*(1-day))+')';ctx.fillRect(0,0,width,height);
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=day*.72;
  const wash=ctx.createLinearGradient(0,0,0,height);
  wash.addColorStop(0,'#7abdea');wash.addColorStop(.47,'#594c33');wash.addColorStop(1,'#a47948');
  ctx.fillStyle=wash;ctx.fillRect(0,0,width,height);
  ctx.globalAlpha=warm;
  const x=hour<12?0:width;
  const blush=ctx.createRadialGradient(x,height*.22,0,x,height*.22,width);
  blush.addColorStop(0,'#ff702b');blush.addColorStop(1,'#ff702b00');
  ctx.fillStyle=blush;ctx.fillRect(0,0,width,height);ctx.restore()
 }
 function darkness(p){
  const s=p?.rootStory;
  return s?.end? .22:s?.boss? .36:s?.quest? .48:p?.sawMoon? .63:.78
 }
 // Single decoded lunar disk per document. The URL follows this script, not the host page.
 const moonURL=typeof document!=='undefined'&&document.currentScript?.src?
  new URL('full-moon.webp',document.currentScript.src).href:null;
 let surface,ink;
 function moonImage(){
  if(!surface&&moonURL){
   surface=new Image();surface.decoding='async';surface.src=moonURL;
   ink=new Image();ink.decoding='async';ink.src=new URL('moon-ink.webp',moonURL).href
  }
  return surface
 }
 // Coordinates and radius are in the caller's scene. Shadow is the story's
 // normalized eclipse depth. The outer glow can be omitted in painted windows.
 function drawMoon(ctx,x,y,r,shadow=0,{glow=true,image=moonImage()}={}){
  ctx.save();
  if(glow){
   const light=ctx.createRadialGradient(x,y,r*.8,x,y,r*3.2);
   light.addColorStop(0,'#fcf8ffca');light.addColorStop(.12,'#b0ddff79');
   light.addColorStop(.36,'#84baff36');light.addColorStop(1,'#94c8ff00');
   ctx.fillStyle=light;ctx.fillRect(x-r*3.2,y-r*3.2,r*6.4,r*6.4)
  }
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
  if(image&&image.naturalWidth!==0)ctx.drawImage(image,x-r,y-r,r*2,r*2);
  else{ctx.fillStyle='#fff4db';ctx.fill()}
  shadeMoon(ctx,x,y,r,shadow);
  ctx.restore();
  if(glow&&shadow&&ink?.naturalWidth&&r>24){
   ctx.save();
   ctx.globalAlpha*=unit(shadow)*.62;
   ctx.drawImage(ink,x+r*.36,y-r*1.45,r*1.55,r*1.26)
   ctx.restore()
  }
 }
 function shadeMoon(ctx,x,y,r,amount){
  if(!amount)return;
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip();
  const depth=unit(amount);
  if(ink?.naturalWidth){
   // Advance the same translucent ink wash diagonally over the lunar seas.
   const size=2.35+depth*.94;
   ctx.globalAlpha*=.9;
   ctx.drawImage(ink,1.42-depth*1.33-size*.42,-1.25+depth*1.2-size*.55,size,size)
  }else{
   const haze=ctx.createRadialGradient(.7,-.58,0,.7,-.58,depth*2.45);
   haze.addColorStop(0,'#190e36ee');haze.addColorStop(.6,'#352150c9');haze.addColorStop(1,'#57407800');
   ctx.fillStyle=haze;ctx.fillRect(-1,-1,2,2)
  }
  ctx.restore()
 }
 function moonReady(paint){
  moonImage();
  for(const art of [surface,ink])if(art&&!art.complete)art.addEventListener('load',paint,{once:true})
 }
 function dateLabel(day){
  return '春夏秋冬'[Math.floor(day/30)%4]+'の月 '+(day%30+1)+'日'
 }
 function flashDate(el){
  el.firstChild.animate([{color:'#fff2bd'},{color:'#fff',textShadow:'0 0 9px #ffdb75',transform:'scale(1.12)',offset:.3},{color:'#fff2bd'}],1200)
 }
 function showDate(el,state,flash){
  const tag=dateLabel(state.dayIndex);
  if(!el.firstChild){
   const date=document.createElement('span'),moon=document.createElement('canvas');
   date.style.display='inline-block';moon.width=moon.height=40;
   moon.style.cssText='height:1.1em;width:1.1em;vertical-align:middle;margin-right:.25em';
   date.append(moon,document.createTextNode(''));el.append(date,document.createTextNode(''))
  }
  const date=el.firstChild,moon=date.firstChild;
  if(date.lastChild.data!==tag)date.lastChild.data=tag;
  if(moon.shadow!==state.shadow||moon.ink!==ink?.naturalWidth){
   moon.ink=ink?.naturalWidth;
   moon.shadow=state.shadow;
   const c=moon.getContext('2d');c.clearRect(0,0,40,40);c.fillStyle='#ffe9b7';
   c.beginPath();c.arc(20,20,19,0,Math.PI*2);c.fill();shadeMoon(c,20,20,19,state.shadow)
  }
  const time='　'+state.label.replaceAll(' ','');
  if(el.lastChild.data!==time)el.lastChild.data=time;
  if(flash)flashDate(el)
 }
 return {create,sky,celestial,light,moonImage,moonReady,drawMoon,shadeMoon,darkness,dateLabel,showDate,flashDate}
})();
const adventureTime=WorldTime.create();
