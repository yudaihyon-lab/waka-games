// One clock drives the blade, contact sounds and damage, even across skipped frames.
const Chiri=(()=>{
 const unit=x=>Math.max(0,Math.min(1,x));
 const hits=Array.from({length:24},(_,i)=>.87+i*.071-i*i*.00068);
 const last=hits.at(-1),final=last+.32,duration=final+.69;
 hits.push(final);
 function amount(total,i){
  const sum=k=>Math.round(total*(k===25?1.52:k*.042));
  return sum(i+1)-sum(i)
 }
 // Render a short mono percussion track once. No per-thrust audio nodes.
 function sound(rate){
  const data=new Float32Array(Math.ceil(duration*rate));
  let seed=173;
  function strike(at,len,pitch,level,bass){
   let prev=0;
   for(let j=0;j<len*rate;j++){
    const t=j/rate,u=t/len;
    seed=Math.imul(seed,1664525)+1013904223|0;
    const noise=seed/2147483648;
    const snap=(noise-prev)*.28*Math.exp(-u*13);
    prev=noise;
    const thud=Math.sin(6.283*t*pitch*(1-.46*u))*Math.exp(-u*6);
    const ring=Math.sin(6.283*t*pitch*(bass?13:5.4))*Math.exp(-u*4);
    data[Math.floor(at*rate)+j]+=.74*level*(snap+.55*thud+.19*ring)*Math.min(1,t*1800)
   }
  }
  hits.forEach((at,i)=>{
   if(i===24){strike(at,.64,103,.88,true);strike(at+.013,.32,247,.5,false)}
   else strike(at,.108,340+(i%4)*48+i*4,i%4===0?.81:.59,false)
  });
  return data
 }
 // Each thrust leaves a cluster of embers. They collapse into the blade
 // during the pause, then fan out from the same point on the final hit.
 function embers(g,t,reach){
  if(t<hits[0])return;
  const age=t-final,charge=unit((t-last)/.30),out=unit(age/.69);
  const spread=1-(1-out)**4,heat=unit((t-hits[0])/(last-hits[0]));
  g.save();g.translate(reach*.68,-77);g.globalCompositeOperation='lighter';
  function glow(w,h,color,opacity){
   g.save();g.globalAlpha=unit(opacity);g.scale(w,h);
   const light=g.createRadialGradient(0,0,0,0,0,1);
   light.addColorStop(0,'#fff6b8');light.addColorStop(.23,color);
   light.addColorStop(1,'#b9000000');
   g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore()
  }
  if(age<0){
   glow(350-255*charge,245-150*charge,'#fb2404',.18+.45*heat+charge);
   if(charge>0)glow(360,6,'#ff9822',charge)
  }else{
   const flash=(1-out)**3;
   glow(670,570,'#ff3000',flash*1.8);
   glow(1030,99,'#ff9906',flash*2);
   glow(84,590,'#ffdd53',flash);
   g.save();g.translate(spread*375,0);
   for(let i=0;i<3;i++){
    const r=spread*(490-i*71);
    g.beginPath();g.ellipse(-i*83,0,r*.29,r,-.16,0,Math.PI*2);
    g.globalAlpha=flash;g.strokeStyle=i?'#ff6615':'#ffec94';
    g.lineWidth=(1-out)*(i?9:21)+1;g.stroke()
   }
   g.restore()
  }
  const pull=1-charge**2;
  for(let j=0;j<24&&t>=hits[j];j++){
   const dt=t-hits[j];
   for(let k=0;k<8;k++){
    const i=j*8+k,a=i*2.4+dt*1.65;
    const r=(55+i*73%260)*unit(dt*4)*pull;
    const depth=1+.47*Math.sin(i*31);
    const angle=i*2.4,speed=(290+i*97%530)*depth;
    const dx=Math.cos(angle)*speed+285,dy=Math.sin(angle)*speed;
    const x=r*Math.cos(a)+dx*spread;
    const y=r*Math.sin(a)*.79+dy*spread+out*out*165;
    const w=(1+i%4)*depth*(1-out);
    const tail=age<0?.055+.25*charge:.23*(1-out)**4;
    g.globalAlpha=(1-out)*(.66+.34*Math.sin(i+dt*18));
    g.fillStyle=['#ff4112','#ff8d11','#ffefab'][i%3];
    g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-w*1.4);g.lineTo(x+w,y);g.lineTo(x,y+w*1.4);
    g.lineTo(x-(age<0?-x:dx)*tail,y-(age<0?-y:dy)*tail);g.fill()
   }
  }
  g.restore()
 }
 function paint(g,t,x,y,dir,reach,blade,pose){
  const age=t-final,finish=age>=0;
  const i=hits.findLastIndex(at=>at<=t);
  const phase=i<0?0:unit((t-hits[i])/.061);
  const thrust=finish?1-unit(age/.51):i<0?0:Math.exp(-phase*3);
  const fade=unit((duration-t)/.32);
  const step=unit((t-.62)/.24)*fade;
  g.save();g.translate(x,y);g.scale(dir,1);
  const base=step*56+thrust*(finish?77:26);
  if(t<last+.09||finish){
   g.save();g.globalCompositeOperation='lighter';
   for(let k=0;k<38;k++){
    const py=Math.sin(k*71)*340-80;
    const px=((k*347+2400*t)%1750)-870;
    g.fillStyle=finish?'#ffb95480':'#f350392e';
    g.globalAlpha=step*(finish?unit(1-age/.32):.7);
    g.fillRect(px,py,110+k%6*52,1+k%3)
   }
   g.restore()
  }
  // Staggered sword afterimages fan out from the grip.
  for(let j=Math.max(0,i-4);j<=i;j++){
   const dt=t-hits[j],big=j===24;
   const a=unit(1-dt/(big?.53:.21));
   if(!a)continue;
   const end=reach+(big?135:Math.sin(j*17)*48);
   const dy=big?0:Math.sin(j*2.37)*118;
   g.save();g.translate(70,-77);g.rotate(Math.atan2(dy,end));
   g.globalAlpha=a;
   g.save();g.globalCompositeOperation='lighter';
   for(const [w,color] of [[54,'#ff402b66'],[21,'#ffad3c'],[7,'#fff8d1']]){
    const r=w*(big?2.5:1)*a;
    g.beginPath();g.moveTo(-105,0);g.lineTo(end*.67,-r);g.lineTo(end,0);g.lineTo(end*.67,r);g.closePath();
    g.fillStyle=color;g.fill()
   }
   g.restore();
   if(!big&&blade){
    const h=182,w=h*blade.width/blade.height;
    g.save();g.translate(end-140-dt*330,0);g.rotate(.98);
    g.drawImage(blade,-w*.235,-h*.79,w,h);g.restore()
   }
   g.restore()
  }
  embers(g,t,reach);
  pose(base,thrust,finish);
  g.restore();

 }
 function sparks(g,x,y,t,i){
  const dt=t-hits[i],big=i===24,u=unit(dt/(big?.55:.14));
  if(u>=1)return;
  g.save();g.translate(x,y);g.globalAlpha=1-u;g.globalCompositeOperation='lighter';
  for(let j=0;j<(big?52:14);j++){
   const a=j*2.4+i*1.4;
   g.save();g.rotate(a);g.fillStyle=j%3?'#ffae42':'#fff2d4';
   g.fillRect(u*(big?380:84)*(1+j%4*.23),-2,(big?112:34)*(1-u),3+j%4);g.restore()
  }
  g.restore()
 }
 return {hits,final,duration,unit,amount,paint,sparks,sound}
})();
