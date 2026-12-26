// Left and right folds open first. Their shared ridge becomes the final peak.
const Yama=(()=>{
 const unit=v=>Math.min(1,Math.max(0,v)),duration=2.84,slam=.87;
 function peaks(cx,dir){
  return [-dir,dir,0].map((side,i)=>({
   x:cx+side*265,at:1.08+i*.24,height:side?189:288,width:side?326:398
  }))
 }
 function target(peaks,x,dz,r){
  if(Math.abs(dz)>155+r)return null;
  const nearest=peaks.reduce((a,b)=>Math.abs(x-a.x)<Math.abs(x-b.x)?a:b);
  return Math.abs(x-nearest.x)<=nearest.width/2+r?nearest:null
 }
 function lift(age,height){
  const u=unit(age/1.12);
  return 4*u*(1-u)*height
 }
 // Jagged seams propagate along the floor before each fold opens.
 function fissure(g,span){
  g.beginPath();
  for(const side of [-1,1]){
   g.moveTo(0,0);
   for(let i=1;i<=18;i++){
    const x=i*span/18*side,y=Math.sin(i*8+side)*9;
    g.lineTo(x,y);
    if(i%4===2){
     const d=(i%8===2?1:-1)*side*span/440*(.74+.42*Math.cos(i*18+side));
     const length=side*(55+36*Math.sin(i+side))*span/440;
     g.lineTo(x+length*.46,y+35*d);g.lineTo(x+length*.26,y+49*d);
     g.lineTo(x+length,y+97*d);g.moveTo(x,y)
    }
   }
  }
  g.lineJoin='round';
  for(const [w,col] of [[53,'#ff670028'],[23,'#ff86004a'],[10,'#ffad13'],[4,'#fffde0']]){
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
  }
 }
 function eruption(g,age,peak){
  if(age<-.16||age>.65)return;
  const k=unit((age+.16)/.16),u=unit(age/.65),s=peak.height/220;
  g.save();g.translate(peak.x,0);g.scale(s,s);
  g.globalCompositeOperation='lighter';g.globalAlpha=k*(1-u)**2;
  const halo=g.createRadialGradient(0,-70,0,0,-70,305);
  halo.addColorStop(0,'#fffce6');halo.addColorStop(.44,'#ffac28c0');halo.addColorStop(1,'#ff500000');
  g.fillStyle=halo;g.fillRect(-305,-375,610,610);
  const light=g.createLinearGradient(0,0,0,-490);
  light.addColorStop(0,'#fff9b9');light.addColorStop(.48,'#ffae19aa');light.addColorStop(1,'#ff6d0000');
  g.fillStyle=light;
  for(let i=-7;i<=7;i++){
   const x=i*19,h=k*(95+unit(age/.065)*(260+155*Math.cos(i*8)));
   g.beginPath();g.moveTo(x-22,5);g.lineTo(x*2.45-4,-h);
   g.lineTo(x*2.45+4,-h);g.lineTo(x+22,5);g.fill()
  }
  g.restore()
 }
 // Near fragments cross the player. Far fragments stay behind the peaks.
 function debris(g,t,peaks,y,near){
  g.save();g.translate(0,y);
  for(const peak of peaks){
   const age=t-peak.at;
   if(age<0||age>1.04)continue;
   const size=peak.height/220;
   g.save();g.translate(peak.x,0);g.scale(size,size);
   if(near){
    g.save();g.globalCompositeOperation='lighter';
    const r=65+400*(1-Math.exp(-age*6));
    g.globalAlpha=unit(1-age/.52)**2;
    if(peak===peaks[2]){
     const flash=g.createRadialGradient(0,-40,0,0,-40,420);
     flash.addColorStop(0,'white');flash.addColorStop(.29,'#ffdb6b');flash.addColorStop(1,'#ff940000');
     g.fillStyle=flash;g.fillRect(-420,-460,840,840)
    }
    g.scale(1,.29);
    const flare=g.createRadialGradient(0,0,0,0,0,r);
    flare.addColorStop(0,'#fff5a9');flare.addColorStop(.65,'#ff8e0088');flare.addColorStop(1,'#ff600000');
    g.fillStyle=flare;g.fillRect(-r,-r,r*2,r*2);
    g.restore()
   }
   for(let i=0;i<72;i++){
    const a=i*2.4+peak.at*7,z=Math.sin(a);
    if((z>0)!==near)continue;
    const u=age-i%6*.014;
    if(u<0)continue;
    const dist=(120+i*59%320)*(1-Math.exp(-u*4)),perspective=900/(900-z*dist);
    const x=Math.cos(a)*(dist+36)*perspective;
    const vy=435+i*113%740,h=u*(vy-1190*u);
    if(h<0)continue;
    const dy=(z*dist*.32-h)*perspective;
    g.save();g.translate(x,dy);g.globalAlpha=unit((1.04-age)*4)*unit(h/36);
    if(i%4===0){
     const r=(6+i%11)*perspective;
     g.rotate(a+u*8);g.scale(r,r);
     g.fillStyle='#382034';g.beginPath();g.moveTo(-1,-.4);g.lineTo(.32,-1.2);g.lineTo(1,.46);g.lineTo(-.53,1);g.fill();
     g.fillStyle='#bc6330';g.beginPath();g.moveTo(-1,-.4);g.lineTo(.32,-1.2);g.lineTo(.35,.33);g.fill();
     g.fillStyle='#ffdc71';g.beginPath();g.moveTo(.32,-1.2);g.lineTo(1,.46);g.lineTo(.35,.33);g.fill()
    }else{
     g.rotate(Math.atan2(vy-2380*u,-Math.cos(a)*dist/(u+.04)));
     g.fillStyle=i%3?'#ffb51c':'#ffffd4';
     g.beginPath();g.moveTo(0,-2*perspective);g.lineTo(0,2*perspective);
     g.lineTo(6+85*Math.exp(-u*6),0);g.fill()
    }
    g.restore()
   }
   g.restore()
  }
  g.restore()
 }
 function paint(g,t,peaks,y,art){
  if(t<slam)return;
  g.save();g.translate(0,y);
  const fade=unit((duration-t)/.48);
  const center=peaks[2].x;
  g.save();g.translate(center,0);
  g.globalAlpha=fade;
  const span=unit((t-slam)/.23)*435;
  fissure(g,span);
  g.restore();
  for(const peak of peaks)eruption(g,t-peak.at,peak);
  debris(g,t,peaks,0,false);
  for(const peak of peaks){
   const age=t-peak.at;
   if(age<0)continue;
   const h=peak.height,w=peak.width;
   g.save();g.translate(peak.x,0);
   const rise=1-(1-unit(age/.29))**3,burst=unit((t-1.98)/.62);
   g.globalAlpha=(1-burst)*.65;g.fillStyle='#0b1b23';
   g.beginPath();g.ellipse(0,0,w*.52,21,0,0,Math.PI*2);g.fill();
   // Hinged vertical strips fold up from the crease. Release them as paper tiles.
   const cols=8,rows=burst?6:1;
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=(i+j*cols)*2.4;
    const dx=(i+.5)/cols-.5,dy=(j+.5)/rows-1;
    g.save();
    g.translate(dx*w*(1+.26*(1-rise))+burst*(dx*330+68*Math.sin(a)),
     dy*h*rise+Math.abs(dx)*24*(1-rise)+burst*(330*burst-245+105*Math.cos(a)));
    g.rotate(burst*4*Math.sin(a));
    g.scale(1-.84*burst,(1-.76*burst)*Math.cos(burst*7*Math.sin(a)));
    g.globalAlpha=1-burst**2;
    const sw=art.width/cols,sh=art.height/rows,dw=w/cols+1,dh=h*rise/rows+1;
    g.drawImage(art,i*sw,j*sh,sw,sh,-dw/2,-dh/2,dw,dh);
    g.restore()
   }
   g.restore()
  }
  g.restore()
 }
 return {peaks,target,lift,paint,debris,slam,duration,unit}
})();
