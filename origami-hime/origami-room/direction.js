// All shot and pose times are seconds from the first visible frame.
const StageDirection=(()=>{
 const clamp=x=>Math.min(1,Math.max(0,x));
 function ease(x){x=clamp(x);return x*x*(3-2*x)}
 function track(keys,t){
  let a=keys[0];
  for(const b of keys.slice(1)){
   if(t<b[0])return a.slice(1).map((x,i)=>x+(b[i+1]-x)*ease((t-a[0])/(b[0]-a[0])));
   a=b
  }
  return a.slice(1)
 }
 function pose(id,elapsed,actor){
  const clip=AshAct.clips.find(c=>c.id===id);
  return AshAct.sample(id,Math.min(clip.duration,Math.max(0,elapsed)),actor.config.id)
 }
 function place(c,r,x,y,size,dir,o){
  // Skip the lighting layers for actors wholly outside a close-up.
  const camera=c.getTransform(),screenX=camera.a*x+camera.e,pad=270*camera.a;
  if(screenX+pad<0||screenX-pad>c.canvas.width)return;
  glow(c,x,y,108*size,22*size,'50,12,28',.7);
  SceneLight.actor(c,x,y,SceneLight.indoor(x,0,[-480,480]),c=>PaperGirlsRig.draw(c,r,{...o,x:x+dir*(o.offset||0),y:y-(o.lift||0)*size,dir:dir*(o.facing||1),scale:size}))
 }
 return {track,ease,pose,place}
})();
const FireDebut=(()=>{
 const {track,ease,pose,place}=StageDirection;
 const shots=[
  [0,0,396,1],[3.8,50,422,1.11],[5.8,-475,529,2.06],[7,-480,530,2.13],
  [8,-270,488,1.48],[10,-94,498,1.69],[12.8,-45,470,2.04],
  [13.3,0,448,1.84],[14,0,396,1],[16.7,0,396,1],
  [18.3,-490,521,2.19],[20,-490,525,2.14],[21.4,0,396,1],[28,0,396,1]
 ];
 function burst(c,x,y,age,size,seed){
  if(age<0||age>2.75)return;
  const progress=1-Math.exp(-age*2.5),fade=1-ease((age-1)/1.7);
  c.save();c.translate(x,y);c.lineCap='round';
  glow(c,0,0,size*1.3,size*1.3,'255,103,14',.85*fade);
  for(let i=0;i<84;i++){
   const a=i*2.399+seed,r=size*(.48+.52*Math.sin(15.7*i+seed)**2);
   const dx=r*Math.cos(a),dy=r*Math.sin(a),tail=Math.max(0,age-.13);
   const px=dx*progress,py=dy*progress+age*age*74;
   c.globalAlpha=fade*(.67+.33*Math.sin(17*age+i));
   c.strokeStyle=i%3?'#ff9b24':'#ff5c35';c.lineWidth=4;
   c.beginPath();c.moveTo(dx*(1-Math.exp(-tail*2.5)),dy*(1-Math.exp(-tail*2.5))+74*tail*tail);c.lineTo(px,py);c.stroke();
   c.fillStyle='#fff9b6';c.fillRect(px-2,py-3,4,6)
  }
  c.restore()
 }
 function draw(c,t,w,art,cast,ash){
  const [cx,cy,z]=track(shots,t),mid=w/2;
  const [light]=track([[0,.08],[8,.08],[11,.49],[13.9,.55],[14.2,.32],[17,.06]],t);
  const lift=ease((t-10.5)/1.2),rise=ease((t-13)/1),flash=Math.exp(-Math.abs(t-14)*6);
  const fx=-36+rise*56,fy=578-lift*57-rise*335;
  c.save();c.translate(mid,396);c.scale(z,z);c.translate(-cx,-cy);
  c.drawImage(art,0,2,1536,508,-1190,0,2380,792);
  c.fillStyle='rgba(30,12,46,'+light+')';c.fillRect(-1190,0,2380,792);
  const [px]=track([[0,-265],[7.4,-265],[9.1,-96],[20,-96],[22,-265]],t);
  const [py]=track([[0,603],[7.4,603],[9.1,676],[20,676],[22,603]],t);
  const returning=t>20&&t<22,walking=t>7.4&&t<9.1||returning;
  for(const [name,x,start,d] of [['water',174,21.7,t<20?-1:1],['forest',477,23.7,-1]]){
   const o=pose('idle',t%4,cast[name]);
   if(t>start&&t<start+2.8)o.cast=true;
   place(c,cast[name],x,605,.48,d,o)
  }
  const fire=cast.ember;
  const f=pose('idle',t%4,fire);
  if(walking)Object.assign(f,{mode:'walk',speed:255,phase:t*1.9});
  else{
   const weight=ease((t-9.25)/.85)*(1-ease((t-15.4)/1.1));
   f.nearArm=[1.09+lift*.64,1.72+lift*.7,weight];f.farArm=[-.32,.49,weight];
   f.bow=-6*lift*weight+13*Math.sin(Math.PI*ease((t-16.2)/1.6))
  }
  place(c,fire,px,py,.61,returning?-1:1,f);
  const nervous=t>3.9&&t<7.6;
  const a=nervous?pose('unsure',(t-3.9)*.68,ash):t>17&&t<20.8?pose('shock',(t-17)*.48,ash):pose('idle',t%4,ash);
  if(t>12&&t<17)a.headAngle=-.16*ease((t-12)/1.4);
  place(c,ash,-516,692,.58,1,a);
  if(t>10&&t<14.15){
   const strength=ease((t-10)/1.3);
   glow(c,fx,fy,135,134,'255,115,12',strength);
   for(let i=0;i<22;i++){
    const u=(t*1.5+i*.137)%1;
    const x=fx+Math.sin(i*13+t*6)*10*(1-u),y=fy-u*65;
    c.fillStyle=u>.65?'#ff6632':u>.26?'#ffb428':'#fff5a9';
    c.beginPath();c.arc(x,y,(1-u)*14*strength,0,7);c.fill()
   }
   if(rise)glow(c,fx,fy+55,26,105,'255,185,57',.94)
  }
  burst(c,20,168,t-14,183,1);burst(c,-328,230,t-14.44,140,2);burst(c,353,194,t-14.71,156,4);
  c.save();c.globalCompositeOperation='lighter';
  glow(c,0,688,490,55,'255,110,26',light+.43*flash);
  glow(c,0,280,880,610,'255,154,58',flash*.65);
  for(let j=0;j<53;j++){
   const x=(j*331)%1750-875,y=(868+j*73-t*18)%770;
   c.fillStyle='#ffde8b95';c.fillRect(x,y,3,3)
  }
  c.restore();
  // The front row lives below the actors' boots, moving faster than the stage.
  if(z<1.28){
   c.save();c.globalAlpha=.83*(1-ease((z-1)/.28));
   for(let j=-7;j<=7;j++){
    const x=j*163-cx*.22,y=828+16*Math.sin(j*77)+(t>15&&t<19?10*Math.sin(t*9+j):0);
    const r=[cast.chef,cast.witch,cast.water,cast.forest][(j+8)%4];
    c.save();c.translate(x,y);c.scale(j>0?-1:1,1);
    c.drawImage(r.images.body.dark, -103,-101,188,246);c.restore()
   }
   c.restore()
  }
  c.restore();
  if(t>18&&t<19.8){
   const k=ease((t-18)/.22)*(1-ease((t-19.4)/.4));
   c.save();c.translate(mid+139,205);c.scale(k,k);c.fillStyle='#fff1c8';c.strokeStyle='#874624';c.lineWidth=3;
   c.beginPath();c.roundRect(-40,-40,80,70,24);c.fill();c.stroke();c.font='bold 48px serif';c.textAlign='center';c.fillStyle='#8e3726';c.fillText('！',0,11);c.restore()
  }
  const curtain=1-ease(t/1.2);
  c.fillStyle='rgba(8,6,20,'+curtain+')';c.fillRect(0,0,w,792);
  c.fillStyle='#0c0714';c.fillRect(0,0,w,26);c.fillRect(0,766,w,26);
  return walking
 }
 return {draw}
})();
