// Wind shares the same jump, blade, vortex and impact clock in the book and field.
const Kaze=(()=>{
 const unit=x=>Math.min(1,Math.max(0,x)),tau=Math.PI*2;
 const cut=1.21,hits=[1.39,1.72,2.05,2.42],duration=3.04;
 function area(x,z,dir){
  const cx=x+dir.x*285,cz=z+dir.z*215,rx=290,rz=182;
  return {x:cx,z:cz,rx,rz,hits:e=>Math.hypot((e.x-cx)/(rx+e.r),(e.z-cz)/(rz+e.r))<=1}
 }
 function jump(t){
  const u=unit((t-.71)/.84);
  return 4*u*(1-u)
 }
 function lift(t,height,seed=0){
  const u=unit((t-hits[0])/1.37);
  if(u===0||u===1)return 0;
  return height*Math.sin(Math.PI*u)**.72*(.92+.08*Math.cos(seed+t*13))
 }
 function halo(g,x,y,w,h,color){
  g.save();g.translate(x,y);g.scale(w,h);
  const glow=g.createRadialGradient(0,0,0,0,0,1);
  glow.addColorStop(0,color);glow.addColorStop(1,'#00d6dc00');
  g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore()
 }
 function burst(g,t,x,y){
  const u=unit((t-cut)/.55);
  if(!u||u===1)return;
  g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
  g.globalAlpha=(1-u)**2;
  halo(g,0,0,600,235,'#daffed');
  for(let j=0;j<3;j++){
   const r=480*Math.sqrt(u)*(1-j*.18);
   g.strokeStyle=j?'#4ceacc':'white';g.lineWidth=3+10*(1-u);
   g.beginPath();g.ellipse(0,0,r,r*.24,-.035,0,tau);g.stroke()
  }
  for(let i=0;i<32;i++){
   const a=i*2.4,r=110+u*(290+i%5*55);
   g.save();g.scale(1,.55);g.rotate(a);
   g.fillStyle=i%2?'white':'#7affde';g.beginPath();g.moveTo(45,0);
   g.lineTo(r*.62,-5);g.lineTo(r,0);g.lineTo(r*.62,5);g.fill();g.restore()
  }
  g.restore()
 }
 function vortex(g,t,x,y,front){
  const age=t-cut;
  if(age<=0||t>=duration)return;
  const grow=1-(1-unit(age/.47))**3,fade=unit((duration-t)/.52);
  const h=Math.max(445,y+65)*grow,w=365*grow*(1+.38*(1-fade));
  g.save();g.translate(x,y);g.globalAlpha=fade;
  if(!front){
   halo(g,0,-h*.58,540,h,'#209fb581');
   halo(g,0,0,285,68,'#bcfff4');
   const fog=g.createLinearGradient(-w,0,w,0);
   for(const [p,c] of [[0,'#a3fff400'],[.26,'#52ddcf91'],[.45,'#075b87dc'],[.56,'#08386da6'],[.82,'#66efde8a'],[1,'#93ffff00']])fog.addColorStop(p,c);
   g.fillStyle=fog;g.beginPath();g.moveTo(-24,5);
   g.quadraticCurveTo(-84,-h*.59,-w,-h);g.lineTo(w,-h);g.quadraticCurveTo(80,-h*.59,24,5);g.fill()
  }
  // Ground shear spins wider than the foot of the funnel.
  if(front){
   g.save();g.scale(1,.26);g.globalCompositeOperation='lighter';
   for(let j=0;j<11;j++){
    const a=age*(6+j%4)+j*2.4,r=(56+j*17)*grow;
    g.globalAlpha=fade*grow*(1-j/13);g.lineWidth=3+j%5;
    g.strokeStyle=j%3?'#44ffe9':'#ffffdb';
    g.beginPath();g.arc(0,0,r,a,a+2.9);g.stroke()
   }
   g.restore()
  }
  // Project tapered ribbons onto the near and far halves of a rotating funnel.
  g.globalCompositeOperation='lighter';
  for(let i=0;i<33;i++){
   const u=(i*.618034+age*(.48+.046*(i%4)))%1;
   const a=(i*4.1+age*(8+i%4))%tau;
   const r=(55+w*.86*u**1.7)*(1+(i%5-2)*.072);
   const thick=(i%4?5:22)*(1+u);
   const drift=34*Math.sin(t*6-u*5)*u;
   g.globalAlpha=fade*unit((1-u)*9)*unit(u*14)*(front?(i%4?.78:.3):.48);
   g.fillStyle=['#249eaa','#92fff2','#54d8ff','#fffecc'][i%4];
   g.beginPath();
   for(let side=0;side<2;side++)for(let j=0;j<=18;j++){
    const f=(side?18-j:j)/18,b=Math.PI*(f+(front?0:1));
    const depth=Math.sin(b),sweep=front?1-f:f;
    const width=thick*Math.sin(f*Math.PI)*(.58+.42*Math.cos(b-a));
    const py=-h*u+depth*r*.22-(sweep-.5)*(.24*r+35);
    const px=drift+Math.cos(b)*r*(1+.08*Math.sin(b+a));
    g.lineTo(px,py+(side?width:0))
   }
   g.fill()
  }
  // White folded paper and green leaves spiral up past the camera.
  g.globalCompositeOperation='source-over';
  if(front){
   for(let i=0;i<34;i++){
    const f=(age*1.9+i*.618)%1,a=i*2.4-age*4;
    const dist=60+146*f;
    g.save();g.translate(Math.cos(a)*dist,Math.sin(a)*dist*.23-250*f*(1-f));
    g.rotate(i+age*10);g.globalAlpha=fade*grow*(1-f);
    g.fillStyle=i%2?'#395246':'#846644';
    g.beginPath();g.moveTo(-8,-5);g.lineTo(3,-7);g.lineTo(9,2);g.lineTo(-3,6);g.fill();
    g.fillStyle='#e7dfa0';g.beginPath();g.moveTo(-8,-5);g.lineTo(3,-7);g.lineTo(-3,0);g.fill();
    g.restore()
   }
  }
  for(let i=0;i<82;i++){
   const u=(i*.381966+age*(.36+.07*(i%6)))%1,a=i*12.17-age*(5+i%5);
   if((Math.sin(a)>0)!==front)continue;
   const r=(95+w*u**1.48)*(.95+i%7*.09);
   g.save();g.translate(Math.cos(a)*r,-u*h+Math.sin(a)*r*.18);
   g.rotate(a*1.2+u*3);g.scale(1,.25+Math.abs(Math.sin(a*2)));
   g.globalAlpha=fade*unit((1-u)*8)*(front?1:.6);
   const d=4+(i%5)*3;
   g.fillStyle=i%3?'#d6ffac':'#f9ffff';
   g.beginPath();g.moveTo(-d,0);g.lineTo(0,-d*.48);g.lineTo(d,0);g.fill();
   g.fillStyle=i%3?'#26bb89':'#65cfe0';
   g.beginPath();g.moveTo(-d,0);g.lineTo(0,d*.35);g.lineTo(d,0);g.fill();g.restore()
  }
  g.restore()
 }
 // The camera holds while the wind gathers, then releases with the blade.
 function dark(t){
  return .28+.46*unit((t-.65)/.39)*unit((cut+.19-t)/.2)
 }
 function rays(g,count,radius,phase,inner){
  for(let i=0;i<count;i++){
   const a=i*2.4+phase,r=radius*(.42+.58*(i%7)/6),w=2+i%5;
   g.save();g.rotate(a);g.fillStyle=i%3?'#68eaff':'#ffffed';
   g.beginPath();g.moveTo(inner,0);g.lineTo(inner+r*.22,w);
   g.lineTo(inner+r,0);g.lineTo(inner+r*.22,-w);g.fill();g.restore()
  }
 }
 function updraft(g,t,x,y,dir){
  const age=t-.71;
  if(age<0||age>.57)return;
  const u=age/.57,fade=unit((1-u)*2),r=45+295*Math.sqrt(u);
  g.save();g.translate(x,y);g.scale(dir,1);g.globalCompositeOperation='lighter';
  g.globalAlpha=fade;
  halo(g,0,0,r,65,'#c2ffff');
  g.save();g.scale(1,.24);
  g.globalAlpha=(1-u)**2;rays(g,38,400,0,20);
  for(let i=0;i<3;i++){
   g.strokeStyle=i?'#44ffe1':'white';g.lineWidth=4+9*(1-u);
   g.beginPath();g.arc(0,0,r*(1-.13*i),0,tau);g.stroke()
  }
  g.restore();
  const h=80+unit(age/.22)*440;
  g.transform(1,0,-.15,1,0,0);
  g.globalAlpha=fade*.75;
  halo(g,0,-h*.4,133,h*.72,'#12dcff');
  for(let i=0;i<32;i++){
   const x0=135*Math.sin(14*i),top=-h*(.56+i%9*.055);
   g.globalAlpha=fade*(i%4?.48:.92);
   g.fillStyle=i%4?'#45ffd9':'#efffff';
   g.beginPath();g.moveTo(x0*.28,-u*250);g.lineTo(x0*.94-2-i%6,top*.66-u*85);
   g.lineTo(x0*1.25,top);g.lineTo(x0*.94+3,top*.66-u*85);g.fill()
  }
  for(let i=0;i<6;i++){
   const v=(i/6+u*1.3)%1,w=58+100*v;
   g.globalAlpha=fade*Math.sin(Math.PI*v);g.fillStyle=i%2?'#72ffdf':'#eaffff';
   g.beginPath();g.moveTo(-w,-h*v+44);
   g.bezierCurveTo(-w*1.5,-h*v-21,w*1.5,-h*v-22,w,-h*v-83);
   g.bezierCurveTo(w*1.2,-h*v-6,-w*1.4,-h*v+5,-w,-h*v+44);g.fill()
  }
  g.restore()
 }
 function focus(g,t){
  const u=unit((t-.93)/.25);
  if(!u||t>=cut)return;
  g.save();g.translate(16,-194);g.globalCompositeOperation='lighter';
  g.globalAlpha=u;
  halo(g,0,0,148,140,'#19cbff');
  halo(g,0,0,270,9,'#dfffff');
  halo(g,0,0,7,240,'#dfffff');
  g.strokeStyle='#e6fff4';g.lineWidth=6;g.beginPath();g.moveTo(17,76);g.lineTo(0,0);g.stroke();
  const r=48+175*(1-u)**2;
  g.save();g.rotate(-.24);g.scale(1,.46);
  for(let i=0;i<9;i++){
   const a=i*tau/3+t*12+i*.47;
   g.strokeStyle=['#58faff','#fffef3','#a8afff'][i%3];g.lineWidth=2+i%4;
   g.beginPath();g.arc(0,0,r*(1+i*.12),a,a+1.55);g.stroke()
  }
  g.restore();
  g.globalAlpha=u*u; rays(g,15,118,t*1.4,0);
  halo(g,0,0,51,52,'white');g.restore()
 }
 function release(g,t,dx,dy){
  const age=t-cut;
  if(age<0||age>.42)return;
  const u=age/.42,f=unit(age/(hits[0]-cut));
  g.save();g.translate(110,-66);g.globalCompositeOperation='lighter';
  g.globalAlpha=(1-u)**2;
  halo(g,0,0,265,216,'#66faff');rays(g,36,395+360*u,.12,20);
  g.rotate(Math.atan2(dy+66,dx-110));
  const length=Math.hypot(dx-110,dy+66);
  g.translate(f*length,0);
  halo(g,0,0,610,22,'#eaffff');
  for(let i=0;i<3;i++){
   g.fillStyle=['#536aff88','#46ffdebb','#ffffff'][i];
   const w=(3-i)*12;
   g.beginPath();g.moveTo(-length*f-165,0);g.lineTo(0,-w);
   g.lineTo(380,0);g.lineTo(0,w);g.fill()
  }
  g.restore()
 }
 function paint(g,t,x,y,dir,cx,cy,pose){
  const u=jump(t),dy=u*Math.min(185,Math.max(56,y-235));
  const swing=unit((t-1.05)/.16),arc=unit((t-(cut-.055))/.14);
  const px=x+dir*60*u,py=y-dy;
  updraft(g,t,x,y,dir);
  g.save();g.translate(px,py);g.scale(dir,1);
  if(arc&&t<1.56){
   g.save();g.translate(12,-90);g.globalAlpha=unit((1.56-t)/.27);
   g.globalCompositeOperation='lighter';
   for(let i=0;i<5;i++){
    const end=-1.62+arc*2.86,r=248-i*28;
    g.fillStyle=['#488bff99','#3affdfcc','#ffffff','#7bfdec99','#28ceff55'][i];
    g.beginPath();
    for(let j=0;j<=40;j++){
     const f=j/40,a=end-(1-f)*2.86*arc;
     g.lineTo(Math.cos(a)*r,Math.sin(a)*r*.57)
    }
    for(let j=40;j>=0;j--){
     const f=j/40,a=end-(1-f)*2.86*arc,m=r-(i===2?16:36)*Math.sin(f*Math.PI);
     g.lineTo(Math.cos(a)*m,Math.sin(a)*m*.57)
    }
    g.fill()
   }
   g.restore()
  }
  g.restore();
  g.save();g.translate(px,py);g.scale(dir,1);
  release(g,t,(cx-px)*dir,cy-py);g.restore();
  pose(px,py,dir,t<.94?0:2,t<.94?unit((t-.65)/.32):swing,Math.min(.18,Math.max(0,t-cut-.07)));
  g.save();g.translate(px,py);g.scale(dir,1);
  focus(g,t);g.restore();
  burst(g,t,cx,cy);vortex(g,t,cx,cy,true)
 }
 return {area,jump,cut,hits,lift,duration,vortex,paint,dark}
})();
