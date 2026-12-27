// Local units at Ash scale .4. Atlas coordinates refer to the half-size model sheet.
const SwiftRig=(()=>{
 const {sin,cos,PI}=Math, ease=CloudDragon.smooth;
 const mix=(a,b,f)=>a+(b-a)*f;
 const head=[39,14,287,170,211,139],body=[26,212,332,117,87,274],
 wing=[355,54,381,124,719,163],tail=[395,215,352,119,720,249],
 thigh=[65,360,100,115,119,400],shin=[233,368,111,123,263,402],
 arm=[425,374,74,91,466,402],paw=[572,384,119,102,596,409];
 function step(r,t,x,z,dir,flying,scene){
  const gap=t-r.time,reset=r.scene!==scene||!(gap>=0&&gap<.4)||Math.hypot(x-r.x,z-r.z)>300;
  if(reset)Object.assign(r,{idle:0,stride:0,flight:+flying,wrap:0,sit:0,stand:0,phase:0,offset:-dir*236,dir});
  const dt=reset?0:gap,travel=reset?0:Math.hypot(x-r.x,z-r.z);
  const approach=(a,b,rate)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*rate);
  r.idle=travel>.01||flying||dir!==r.dir?0:r.idle+dt;
  r.wrap=approach(r.wrap,+(r.idle>3.25),r.idle>3.25?1.4:5);
  if(r.wrap>0)dir=r.dir;
  r.sit=approach(r.sit,+(r.idle>2.8||r.wrap>0),2.5);
  r.stand=approach(r.stand,+(r.idle>.28&&r.idle<1.85),3.2);
  r.flight=approach(r.flight,+flying,3);
  const near=ease((r.idle-2.12)/.76);
  const target=-dir*mix(236,133,near);
  const last=r.offset;
  r.offset=r.wrap>0?last:approach(last,target,670);
  const walk=travel+Math.abs(r.offset-last);
  r.phase+=Math.min(dt*18,walk*.061);
  r.stride=approach(r.stride,+(walk>.01),7);
  Object.assign(r,{time:t,x,z,dir,scene});
  return r
 }
 function draw(c,img,r,x,y,scale,front){
  const t=r.time,air=ease(r.flight),up=ease(r.stand)*(1-air),sit=ease(r.sit)*(1-air);
  const wrap=ease(r.wrap)*(1-air),motion=r.stride*(1-air)*(1-up)*(1-sit);
  if(front&&!wrap)return;
  const breath=sin(2.55*t),flap=sin(t*8);
  const hipY=mix(-65-7*up+33*sit-4*motion*cos(2*r.phase),-169+6*flap,air);
  const angle=-.08-1.24*up-.94*sit+.06*air+.018*breath;
  const sx=103*cos(angle),sy=103*sin(angle)+4;
  c.save();c.translate(x,y);c.scale(scale*r.dir,scale);
  c.translate(mix(r.offset*r.dir,-230,air),hipY-7);
  function part(rect,X,Y,a,k,h=k){
   const [u,v,w,l,ox,oy]=rect;
   c.save();c.translate(X,Y);c.rotate(a);c.scale(k,h);
   c.drawImage(img,u*1.5,v*1.5,w*1.5,l*1.5,u-ox,v-oy,w,l);
   if(rect===head&&(t%4.1<.11||(wrap===1&&r.idle%6>4.6))){
    c.fillStyle='#f4dfc7';c.beginPath();c.ellipse(61,-2,18,11,.38,0,2*PI);c.fill();
    c.strokeStyle='#432c2d';c.lineWidth=2.6;c.beginPath();c.moveTo(46,-6);
    c.quadraticCurveTo(55,7,74,2);c.stroke()
   }
   c.restore()
  }
  // The near curl unrolls from the rump across the boots after Ash has been painted.
  if(front){
   part(tail,-22,-hipY-2,.02+.016*breath,-.69*wrap,-.51);
   c.restore();return
  }
  if(air<1){
   c.save();c.globalAlpha*=1-air;c.fillStyle='#291b2352';c.beginPath();
   c.ellipse(sx*.48,-hipY,42+sx*.44,9,0,0,PI*2);c.fill();c.restore()
  }
  part(tail,-15,4,-.18-.03*sit+.08*sin(3*t)-.1*motion*sin(r.phase),.56*(1-wrap)+.07,.52);
  function leg(fore,far){
   const wave=r.phase+(fore!==far?PI:0);
   const X=(fore?sx:0)+(far?7:-4),Y=fore?sy:0;
   let dx=(fore?5:-8)+motion*26*sin(wave)+(far?6:-5);
   let dy=-hipY-Y-7-motion*16*Math.max(0,cos(wave));
   if(fore){
    dx=mix(dx,29,up);dy=mix(dy,38,up);
    dx=mix(dx,45,air);dy=mix(dy,15,air)
   }else{
    dx=mix(dx,17,sit);dx=mix(dx,-63,air);dy=mix(dy,15,air)
   }
   // Fold the elbow backwards and the knee forwards, feet stay on the ground.
   const kx=dx*.5+(fore?-13:19)*(1-air)+(fore?0:8*sit),ky=dy*.49-(fore?9*up:0);
   const link=(rect,x,y,u,v,a,b,w)=>{
    const length=Math.hypot(u,v),width=Math.min(w,.85*length/Math.abs(a));
    const height=Math.sqrt(length*length-(width*a)**2)/b;
    const rot=Math.atan2(v,u)-Math.atan2(b*height,a*width);
    part(rect,x,y,rot,width,height)
   };
   c.save();if(far)c.globalAlpha*=.87;
   link(fore?arm:thigh,X,Y,kx,ky,-28,fore?46:56,fore?.45:.54);
   link(fore?paw:shin,X+kx,Y+ky,dx-kx,dy-ky,fore?50:34,fore?62:70,.43);
   c.restore()
  }
  function wings(far){
   const lift=air*(.5+.83*flap);
   part(wing,sx-9,sy-8,.54*angle+lift+(far?.18:0)+.03*breath,.52,far?.46:.58)
  }
  wings(true);leg(false,true);leg(true,true);
  part(body,0,0,angle,.54,.61);
  leg(false,false);leg(true,false);wings(false);
  const look=up*sin(t*5)*.16;
  part(head,sx+29*cos(angle)+6-16*air,sy+29*sin(angle)-20+breath*2,.08*sit+look+.025*breath,.49);
  c.restore()
 }
 function aura(c,x,y,k,t){
  c.save();c.translate(x,y);c.scale(k,k);
  for(let i=0;i<10;i++){
   const u=(i*.37+t*.56)%1;
   c.globalAlpha=.86*sin(PI*u);
   c.fillStyle=i%2?'#c4ffff':'#67ebff';
   c.beginPath();c.arc(55*sin(i*31+u),-15-103*u,2+i%3,0,PI*2);c.fill()
  }
  c.restore()
 }
 function streak(c,x,y,angle,length,power){
  if(power<=0)return;
  c.save();c.translate(x,y);c.rotate(angle);c.globalCompositeOperation='lighter';
  c.globalAlpha*=power;
  Sen.flare(c,0,0,length,43,'#248cff');
  for(let i=0;i<11;i++){
   const l=length*(i?.38+(i*37%60)/100:1),h=i?1.7:6;
   const offset=i?sin(i*24)*28:0;
   c.fillStyle=i===0?'#ffffff':i%3?'#52eaffbd':'#ffdc87';
   c.beginPath();c.moveTo(-l,offset);c.lineTo(0,-h);c.lineTo(l,offset*.4);c.lineTo(0,h);c.fill()
  }
  c.restore()
 }
 function vortex(c,t){
  // Rising ribbons wind around the same axis as the leaves and the hit volume.
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<3;j++){
   c.beginPath();
   for(let i=0;i<=94;i++){
    const v=i/94,a=15*v-12*t+j*2.094;
    const x=(20+142*v*v)*cos(a),y=-260*v+sin(a)*(12+32*v);
    c.lineTo(x,y)
   }
   for(const width of [22,8,2]){
    c.strokeStyle=width===22?'#136dff50':width===8?'#48daff93':'#f9fff8';
    c.lineWidth=width;c.stroke()
   }
  }
  Sen.flare(c,0,-90,37,207,'#42bdff');c.restore()
 }
 function attack(c,img,r,fx,sx,sy,k){
  const age=fx.max-fx.life,id=fx.skill.id,d=fx.dir;
  const at=CloudDragon.center(fx,age),X=sx(at.x),Y=sy(at.z);
  const bx=sx(fx.ox)-230*k*fx.face,by=sy(fx.oz)-176*k;
  function soar(x,y,scale,dir,alpha){
   c.save();c.globalAlpha*=alpha;
   draw(c,img,{...r,dir,flight:1},x+230*scale*dir,y+176*scale,scale,false);c.restore()
  }
  c.save();
  if(id==='breath'){
   const u=ease(age/.32)*(1-ease(1-fx.life/.36));
   const mx=bx+176*d*k,my=by-25*k;
   const dx=X-mx,dy=Y-80-my;
   streak(c,mx+dx*.5,my+dy*.5,Math.atan2(dy,dx),Math.hypot(dx,dy)*.54,u*.64);
   soar(bx,by,k,d,1);
   CombatLight.burst(c,X,Y,age-.22,1.2,false);
   c.translate(X,Y);c.scale(d*u,u);
   vortex(c,age);
   const glow=c.createRadialGradient(0,-83,5,0,-83,110);
   glow.addColorStop(0,'#95fff8aa');glow.addColorStop(1,'#28aded00');
   c.fillStyle=glow;c.fillRect(-110,-193,220,220);
   for(let j=0;j<22;j++){
    const v=(age*1.4+j*.31)%1,phase=j*4+age*15;
    c.save();c.translate((32+v*91)*cos(phase),-210*v+16*sin(phase));c.rotate(phase);
    c.fillStyle=j%3?'#fff7bc':'#6db78c';c.beginPath();c.moveTo(-9,0);c.lineTo(0,-3);c.lineTo(9,0);c.lineTo(0,4);c.fill();c.restore()
   }
   for(let i=0;i<11;i++){
    const a=i*.71+age*11,w=30+i*8;
    c.lineWidth=3+i%4;c.strokeStyle=['#ebffff','#5ce0e6','#abffe5'][i%3];
    c.beginPath();c.ellipse(11*sin(a),-16-i*17,w,.29*w,-.13,a,a+4.1);c.stroke()
   }
  }else if(id==='dive'){
   const u=ease((age-.19)/.36),v=ease(1-fx.life/.41);
   const x=mix(mix(bx,X-95*k*d,u),bx,v),y=mix(mix(by,Y-44,u)-156*sin(PI*ease(age/.55)),by,v);
   const hit=age-fx.skill.hits[0];
   const dx=X-bx,dy=Y-by+130;
   streak(c,x+90*k*d,y-12,Math.atan2(dy,dx),280,ease((age-.19)/.25)*(1-ease(hit/.22)));
   CombatLight.burst(c,X,Y-18,hit,1.58,false);
   if(hit>0){
    const force=(1-v)**2;
    streak(c,X,Y-32,0,347,force);
    streak(c,X,Y-32,-1.36,273,force);
   }
   soar(x,y,k,d,1);
   if(age>=.55){
    c.globalAlpha*=1-v;c.lineWidth=6;c.strokeStyle='#edfffb';
    c.beginPath();c.ellipse(X,Y,15+146*v,9+51*v,0,0,PI*2);c.stroke()
   }
  }else{
   for(let i=0;i<2;i++){
    const dt=age-fx.skill.hits[i],a=d*(i?.42:-.42);
    streak(c,X,Y-78,a,370,ease((dt+.14)/.14)*(1-ease(dt/.45)));
    CombatLight.burst(c,X,Y-56,dt,.84,false)
   }
   // Place the front of the original Sen beam exactly over the third hit.
   const final=age-fx.skill.hits[2],beamTime=final+Sen.sweep*.5;
   if(beamTime>0&&final<.4){
    c.save();c.translate(X,Y-74);c.scale(1.04*d,.36);c.rotate(.105);c.translate(-640,0);
    Sen.beam(c,beamTime+Math.max(0,final)*.65);c.restore()
   }
   if(age<.69){
    const u=ease(age/.69);soar(bx,by-180*u,k*(1-.8*u),fx.face,1-u)
   }
   c.globalCompositeOperation='lighter';
   for(let i=0;i<3;i++){
    const u=(age-fx.skill.hits[i])/.21;
    if(Math.abs(u)>=1)continue;
    const dir=i===1?-d:d;
    for(let j=2;j>=0;j--){
     const a=u-j*.17;
     c.globalCompositeOperation=j?'lighter':'source-over';
     soar(X+dir*(435*a-80),Y-93+(i===2?32:-193)*a,k*1.68,dir,(1-Math.abs(u))*(j?.19:1))
    }
   }
   c.globalCompositeOperation='source-over';
   if(fx.life<.28)soar(bx,by,k,fx.face,ease(1-fx.life/.28))
  }
  c.restore()
 }
 return {step,draw,attack,aura}
})();
