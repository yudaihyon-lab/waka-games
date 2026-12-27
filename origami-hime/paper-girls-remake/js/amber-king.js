// 千年の年輪。座標・速度は共通戦闘の単位で扱い、実際の移動は床に任せる。
const AmberKing=(()=>{
 const tau=2*Math.PI, radius=76;
 // Inward normals of the actual tree-ring floor. Close the stair opening for the ball only.
 function walls(edges,scale){
  const planes=[];
  function side(x,z,nx,nz){
   const d=Math.hypot(nx,nz);
   planes.push({x:x/scale,z:z/scale,nx:nx/d,nz:nz/d})
  }
  side(0,edges[0][0],0,1);side(0,edges[edges.length-1][0],0,-1);
  for(let i=1;i<edges.length;i++){
   const [z,l,r]=edges[i-1],[v,a,b]=edges[i];
   side(l,z,v-z,l-a);side(r,z,z-v,b-r)
  }
  return planes
 }
 function contact(e,planes){
  let closest=Infinity,wall;
  for(const w of planes){
   const approach=-(e.ux*w.nx+e.uz*w.nz);
   if(approach<=0)continue;
   const gap=((e.x-w.x)*w.nx+(e.z-w.z)*w.nz-78)/approach;
   if(gap<closest){closest=gap;wall=w}
  }
  return {gap:Math.max(0,closest),wall}
 }
 function spin(e,dt,fx){
  e.spin+=dt*22;
  const {gap,wall}=contact(e,fx.planes);
  const step=Math.min(gap,dt*1740);
  e.x+=e.ux*step;e.z+=e.uz*step;
  fx.targets((q,id)=>{
   if(!(e.contacts&id)&&Math.hypot(q.x-e.x,q.z-e.z)<106){
    e.contacts|=id;fx.hit(e,q,id,21)
   }
  });
  if(step<gap)return;
  const dot=e.ux*wall.nx+e.uz*wall.nz;
  e.ux-=2*dot*wall.nx;e.uz-=2*dot*wall.nz;
  e.contacts=0;fx.clang(e,wall);
  if(!--e.bounces){e.rest=2.1;e.dizzy=true;fx.stop()}
 }
 function update(e,target,dt,fx){
  if(e.wings>0)e.wings-=dt;
  e.fissures??=[];
  for(const f of e.fissures){
   const before=f.age;
   f.age+=dt;
   if(before<.56&&f.age>=.56){
    fx.crack(f);
    fx.targets((q,id)=>{
     if((q.h||0)<50&&Math.hypot(q.x-f.x,q.z-f.z)<radius)fx.hit(e,q,id,18)
    })
   }
  }
  e.fissures=e.fissures.filter(f=>f.age<.97);
  if(e.bounces>0)return spin(e,dt,fx);
  if(e.runLeft>0){
   const step=Math.min(dt*1190,e.runLeft);
   e.dir=e.ux>0?1:-1;
   e.x+=step*e.ux;e.z+=step*e.uz;
   e.runLeft-=step;e.nextCrack-=step;
   if(e.nextCrack<=0){
    e.fissures.push({x:e.x,z:e.z,age:0});e.nextCrack+=99
   }
   fx.targets((q,id)=>{
    if(!(e.contacts&id)&&(q.h||0)<65&&Math.hypot(q.x-e.x,q.z-e.z)<94){
     e.contacts|=id;fx.hit(e,q,id,26)
    }
   });
   if(!e.runLeft){e.rest=.86;fx.stop()}
   return
  }
  if(e.rest>0){e.rest-=dt;return}
  if(e.prepare>0){
   e.dir=e.ux>0?1:-1;
   e.prepare-=dt;
   if(e.prepare>0)return;
   if(e.action==='pinball'){
    e.bounces=e.hp<=e.max/2?7:5;e.contacts=0;fx.charge()
   }else if(e.action==='furrow'){
    e.contacts=0;e.nextCrack=0;e.runLeft=Math.max(1,e.length);fx.charge()
   }else{
    const n=e.hp<=e.max/2?14:10;
    for(let i=0;i<n;i++)fx.sap(e,tau*i/n+e.turn*.31);
    fx.open();e.rest=1.95;e.wings=.45
   }
   return
  }
  const dx=target.x-e.x,dz=target.z-e.z,dist=Math.hypot(dx,dz);
  const a=Math.atan2(dz,dx);
  e.ux=Math.cos(a);e.uz=Math.sin(a);
  if(dist>610){
   const step=dt*(e.slow>0?94:182);
   e.x+=e.ux*step;e.z+=e.uz*step;return
  }
  if(e.turn==null&&e.cd>0)return;
  e.turn=(e.turn||0)+1;
  e.dizzy=false;
  e.action=['furrow','resin','pinball'][(e.turn-1)%3];
  if(e.action==='pinball'){
   // An oblique launch keeps a centred target from causing a vertical loop.
   const angle=a+(e.turn%2?.36:-.36);
   e.ux=Math.cos(angle);e.uz=Math.sin(angle);e.spin=0
  }
  e.length=Math.min(780,dist+215,contact(e,fx.planes).gap);
  e.prepare=e.action==='pinball'?1.1:e.action==='furrow'?.93:.74;
  fx.cue(e.action)
 }
 // Spread out, hang in the air, then aim once. Sidestepping after the flash is safe.
 function guide(b,p){
  if(b.age<.48){
   b.h=35+76*Math.sin(Math.PI*b.age/.48);
   return false
  }
  if(b.age<1.04){b.h=35;b.vx=b.vz=0;return false}
  if(!b.released){
   b.released=true;
   b.angle=Math.atan2(p.z-b.z,p.x-b.x);
   b.vx=525*Math.cos(b.angle);b.vz=525*Math.sin(b.angle)
  }
  return true
 }
 function ground(c,e,{sx,sy}){
  c.save();
  if(e.prepare>0&&e.action!=='resin'){
   c.save();c.translate(sx(e.x),sy(e.z));c.rotate(Math.atan2(e.uz,e.ux));
   c.fillStyle='#ff52143f';c.fillRect(0,-94,e.length,188);
   c.strokeStyle='#ffe482';c.lineWidth=4;c.strokeRect(0,-94,e.length,188);
   c.lineWidth=8;
   for(let x=55+64*(1-e.prepare);x<e.length-40;x+=106){
    c.beginPath();c.moveTo(x,-39);c.lineTo(x+35,0);c.lineTo(x,39);c.stroke()
   }
   c.restore()
  }
  for(const f of e.fissures||[]){
   c.save();c.translate(sx(f.x),sy(f.z));
   const u=f.age-.56;
   c.globalAlpha=Math.min(1,(.41-u)*4);
   c.beginPath();c.arc(0,0,radius,0,tau);c.fillStyle='#79200880';c.fill();
   c.lineWidth=3;c.strokeStyle='#ffc147';c.stroke();
   c.shadowColor='#ff7200';c.shadowBlur=12;
   for(let i=-1;i<=1;i++){
    const h=u<0?5+12*f.age:130*Math.sin(Math.PI*u/.41)*(i?.7:1);
    c.fillStyle='#f5740a';c.beginPath();c.moveTo(i*32-23,14);c.lineTo(i*49,-h);
    c.lineTo(i*32+22,10);c.closePath();c.fill();c.stroke();
    c.fillStyle='#fff8ab';c.beginPath();c.moveTo(i*32,14);c.lineTo(i*49,-h);c.lineTo(i*32+18,9);c.fill()
   }
   c.restore()
  }
  c.restore()
 }
 function roll(c,e,img,now){
  c.save();c.scale(2,2);
  c.translate(0,-91);
  if(e.bounces){
   for(let i=3;i>0;i--){
    c.globalAlpha=.28/i;
    c.drawImage(img,-102-i*42*e.ux,-102-i*42*e.uz,204,204)
   }
   c.globalAlpha=1
  }
  c.rotate(e.bounces?e.spin:18*(1.1-e.prepare)**2);
  c.drawImage(img,-102,-102,204,204);
  c.strokeStyle='#fff6a9';c.lineWidth=4;
  for(let i=0;i<3;i++){
   c.beginPath();c.arc(0,0,99+Math.sin(now*21)*4,i*tau/3,i*tau/3+1.47);c.stroke()
  }
  c.restore()
 }
 function stars(c,t){
  c.save();c.fillStyle='#ffea59';c.strokeStyle='#943a12';c.lineWidth=2;
  for(let i=0;i<4;i++){
   const a=t*5+i*tau/4;
   c.save();c.translate(155*Math.cos(a),-420+19*Math.sin(a));c.rotate(-a);
   c.beginPath();
   for(let j=0;j<10;j++){
    const r=j%2?7:17;c.lineTo(r*Math.cos(j*tau/10),r*Math.sin(j*tau/10))
   }
   c.closePath();c.fill();c.stroke();c.restore()
  }
  c.restore()
 }
 return {update,guide,ground,roll,stars,walls}
})();
