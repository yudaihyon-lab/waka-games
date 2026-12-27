// Coordinates on the 1024 x 512 tree ring. The seal is scenery, never a combat obstacle.
const CloudDragon=(()=>{
 const seal={x:512,z:151,name:'琥珀に触れる'},key='21-0';
 const cooldown=8,refill=5;
 const effect='同行中の効果　雲の守り<br>'+cooldown+'秒に1回、敵弾を1発吸い込み<br>インクを'+refill+'回復する。';
 function absorb(profile,actor,shot){
  if(!profile.cloudDragon||profile.cloudRest||actor.cloudCd>0||shot.owner!=='enemy'||shot.h<=12)return false;
  actor.cloudCd=cooldown;
  return true
 }
 const unit=x=>Math.max(0,Math.min(1,x));
 function smooth(x){x=unit(x);return x*x*(3-2*x)}
 function action(profile,area,pos,foes){
  if(area?.id!==21||profile.cloudDragon||foes.some(e=>e.kind==='amberKing'&&e.hp>0))return;
  if(Math.hypot(pos.x-seal.x,pos.z-seal.z)>68)return;
  return profile.woodland?.defeated?.[key]!=null?'free':'fall'
 }
 function light(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function amber(c,img,x,z,time){
  c.save();c.translate(x,z);
  light(c,0,-60,99,'#ffb324a6');
  c.drawImage(img,-51,-132,102,136);
  for(let i=0;i<11;i++){
   const f=(time*.26+i*.37)%1;
   c.globalAlpha=Math.sin(f*Math.PI);
   light(c,49*Math.sin(i*33+f),-120*f,3,'#fffbd4')
  }
  c.restore()
 }
 function fly(c,img,x,y,dir,h,time){
  if(!img)return;
  c.save();c.translate(x,y+h*.065*Math.sin(time*3));c.scale(dir,1);
  const w=img.width/2;
  c.drawImage(img,0,0,w,img.height,-.75*h,-h/2,1.5*h,h);
  c.restore()
 }
 // Work in the dragon's facing direction. The sprite's smile is at (270,97) on a 480x320 frame.
 function inhale(c,img,x,y,scale,fx,startX,startY,drawShot){
  const age=fx.max-fx.life,dir=fx.dir;
  const lean=smooth(age/.17)*(1-smooth((age-.38)/.28));
  const open=smooth(age/.12)*(1-smooth((age-.34)/.09));
  const pop=Math.sin(Math.PI*unit((age-.35)/.28));
  const h=scale*(98+lean*24+pop*9),tilt=.48*lean-.23*pop;
  const ox=x-dir*scale*(105-16*lean+8*pop),oy=y-scale*(160-17*lean+14*pop);
  const mx=h*.094,my=-h*.195;
  c.save();c.translate(ox,oy);c.scale(dir,1);c.rotate(tilt);
  fly(c,img,0,0,1,h,0);
  if(open){
   c.fillStyle='#562f35';c.beginPath();c.ellipse(mx,my,h*.032,h*.032*open,-.13,0,2*Math.PI);c.fill();
   light(c,mx+3,my+2,h*.14*open,'#93ffffad')
  }
  c.restore();
  const tx=ox+dir*(mx*Math.cos(tilt)-my*Math.sin(tilt)),ty=oy+mx*Math.sin(tilt)+my*Math.cos(tilt);
  const u=unit(age/.37),dx=startX-tx,dy=startY-ty;
  c.save();c.translate(tx,ty);c.scale(dir,1);
  if(u<1){
   const path=v=>[dx*dir*(1-v)+scale*62*Math.sin(Math.PI*v),dy*(1-v)-scale*91*Math.sin(Math.PI*v)];
   const v=u*u*.6+u*.4;
   c.lineCap='round';
   for(let j=-1;j<=1;j++){
    c.beginPath();
    for(let i=0;i<=24;i++){
     const q=unit(v-.25+i/24*.25),[a,b]=path(q);
     c.lineTo(a+j*13*Math.sin(Math.PI*q*3)*(1-q),b+j*10*Math.sin(q*Math.PI))
    }
    c.lineWidth=j?2:5;c.strokeStyle=j?'#aeffffaa':'#f1ffffdc';c.stroke()
   }
   const [a,b]=path(v),[nextX,nextY]=path(v+.01);
   light(c,a,b,36*(1-v)+15,'#46efffc9');
   drawShot(fx.shot,a,b,Math.atan2(nextY-b,nextX-a),1-v*v)
  }else if(pop){
   c.globalAlpha=pop;
   light(c,0,0,42*scale,'#ceffff');
   c.strokeStyle='#b6faff';c.lineWidth=2;c.beginPath();c.arc(0,0,scale*(9+100*(age-.37)),0,Math.PI*2);c.stroke();
   c.fillStyle='white';
   for(let i=0;i<6;i++){
    c.rotate(Math.PI/3);
    c.fillRect(-1,scale*(16+120*(age-.37)),2,9*pop)
   }
  }
  c.restore()
 }
 // Time since impact, in screen space.
 function impact(c,x,y,t){
  if(t<-.8||t>1)return;
  c.save();c.translate(x,y);c.scale(1,.44);
  const r=45+179*smooth(1+t/.8);
  c.globalAlpha=unit(1-t*3);
  light(c,0,0,r,'#160d1bfa');
  if(t>=0){
   c.globalAlpha=unit(1-t*2);
   c.strokeStyle='#ffe2a2';c.lineWidth=16*(1-t);
   c.beginPath();c.arc(0,0,75+680*t,0,Math.PI*2);c.stroke();
   c.scale(1,1/.44);
   for(let i=0;i<58;i++){
    const a=i*2.4,d=(80+430*t)*(1+i%5*.07);
    const u=d*Math.cos(a),v=d*.36*Math.sin(a);
    c.globalAlpha=unit(1-t)*.72;
    light(c,u,v-90*t,55+t*40,'#f7d490');
    c.save();c.translate(u,v-t*(270+i%8*55)+680*t*t);
    c.rotate(a+8*t);c.fillStyle=['#ffb54d','#763919','#d08741'][i%3];
    c.fillRect(-9,-4,10+i%12,5+i%4);c.restore()
   }
  }
  c.restore()
 }
 function cracks(c,t){
  c.save();c.translate(697,361);c.strokeStyle='#fffde1';c.shadowColor='#ffe336';c.shadowBlur=13;
  for(let i=0;i<8;i++){
   const f=smooth((t-.78-(i%3)*.37)/.34);
   if(!f)continue;
   c.save();c.rotate(-1.25+i*.34);c.lineWidth=2+i%3;
   c.beginPath();c.moveTo(0,0);
   for(let j=1;j<=12*f;j++){
    const x=41*j,y=18*Math.sin(j*13.6+i*3);
    c.lineTo(x,y);
    if(j%4===2){c.lineTo(x+40,y+36);c.lineTo(x,y)}
   }
   c.stroke();c.restore()
  }
  light(c,0,0,80+smooth((t-1.55)/.48)*800,'#ffffef');c.restore()
 }
 function portrait(c,A,t){
  const wake=t-2.05;
  c.save();
  const zoom=wake<0?1+t*.038:1.16-.16*smooth(wake/2.6);
  c.translate(640,360);c.scale(zoom,zoom);c.translate(-640,-360);
  c.drawImage(wake<0?A.cloudTouch:A.cloudWake,0,0,1280,720);
  if(wake<0)cracks(c,t);
  c.restore();
  if(wake>=0&&wake<1.6){
   for(let i=0;i<42;i++){
    const a=2.4*i,r=120+wake*(350+103*(i%6));
    c.save();c.globalAlpha=unit(1.5-wake);
    c.translate(670+Math.cos(a)*r,350+Math.sin(a)*r*.7+180*wake*wake);
    c.rotate(a+4*wake);c.fillStyle='#ffb42dda';c.strokeStyle='#fff5ae';
    c.beginPath();c.moveTo(-10,0);c.lineTo(5,-14);c.lineTo(9,7);c.closePath();c.fill();c.stroke();c.restore()
   }
  }
  const white=unit(1-Math.abs(wake)/(wake<0?.22:.67));
  c.fillStyle='rgba(255,253,230,'+white+')';c.fillRect(0,0,1280,720)
 }
 function orbit(c,img,x,y,t,time){
  const phase=smooth(t/2.35)*Math.PI*2;
  const radius=85+105*Math.sin(phase/2);
  const dx=-radius*Math.cos(phase),dy=-136-85*Math.sin(phase)-90*(1-smooth(t));
  c.save();c.globalAlpha=smooth(t/.3);
  for(let i=1;i<=14;i++){
   const a=phase-i*.044;
   light(c,x-radius*Math.cos(a),y-136-85*Math.sin(a),12-i*.65,'#fffad7')
  }
  fly(c,img,x+dx,y+dy,Math.sin(phase)>=0||t>2.16?1:-1,83-17*Math.sin(phase),time);
  c.restore();
  return {x:x+dx,y:y+dy}
 }
 return {inhale,absorb,refill,effect,seal,key,action,amber,fly,impact,portrait,orbit,smooth}
})();
