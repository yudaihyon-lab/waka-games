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
 function celestial(ctx,{hour,shadow},{left,right,horizon,peak,radius,moon,moonCrop}){
  const night=hour<6||hour>=18;
  const stars=1-smooth((Math.sin((hour-6)*Math.PI/12)+.32)/.31);
  const t=((hour+6)%12)/12;
  const x=left+(right-left)*t,y=horizon-(horizon-peak)*Math.sin(Math.PI*t);
  const alpha=smooth(Math.min(t,1-t)*15)*(night?stars:1);
  if(!alpha)return;
  ctx.save();
  ctx.globalAlpha=alpha;
  const halo=ctx.createRadialGradient(x,y,0,x,y,radius*3.35);
  halo.addColorStop(0,night?'#bdeeff':'#ffffd8');
  halo.addColorStop(1,night?'#70ceff00':'#ffe29000');
  ctx.fillStyle=halo;ctx.fillRect(x-radius*4,y-radius*4,radius*8,radius*8);
  ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.clip();
  if(night&&moon&&moonCrop)ctx.drawImage(moon,...moonCrop,x-radius,y-radius,radius*2,radius*2);
  else if(night&&moon)ctx.drawImage(moon,x-radius,y-radius,radius*2,radius*2);
  else{ctx.fillStyle=night?'#dbfaff':'#fffce2';ctx.fill()}
  if(night)shadeMoon(ctx,x,y,radius,shadow)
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
 function shadeMoon(ctx,x,y,r,amount){
  if(!amount)return;
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip();
  ctx.rotate(-.52);ctx.translate(2*amount-1,0);
  ctx.beginPath();ctx.moveTo(-2,-1);ctx.lineTo(-.12,-1);
  for(let i=1;i<=18;i++)ctx.lineTo(.06*Math.sin(i*2.4)-.12*((i-9)/9)**2,i/9-1);
  ctx.lineTo(-2,1);ctx.closePath();ctx.fillStyle='#140e32ed';ctx.fill();
  ctx.strokeStyle='#c59bff';ctx.lineWidth=.025;ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,.08);ctx.lineTo(-.26,-.16);ctx.lineTo(-.23,-.32);ctx.lineTo(-.49,-.51);
  ctx.moveTo(-.26,-.16);ctx.lineTo(-.57,-.1);ctx.stroke();ctx.restore()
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
  if(moon.shadow!==state.shadow){
   moon.shadow=state.shadow;
   const c=moon.getContext('2d');c.clearRect(0,0,40,40);c.fillStyle='#ffe9b7';
   c.beginPath();c.arc(20,20,19,0,Math.PI*2);c.fill();shadeMoon(c,20,20,19,state.shadow)
  }
  const time='　'+state.label.replaceAll(' ','');
  if(el.lastChild.data!==time)el.lastChild.data=time;
  if(flash)flashDate(el)
 }
 return {create,sky,celestial,light,shadeMoon,darkness,dateLabel,showDate,flashDate}
})();
const adventureTime=WorldTime.create();
