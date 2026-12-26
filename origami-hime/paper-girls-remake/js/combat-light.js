// World-space feedback. Durations are measured on the battle clock, so
// pausing or tracing a glyph freezes the lights with their owners.
const CombatLight=(()=>{
 const tau=Math.PI*2;
 function glow(g,x,y,r,color){
  const fill=g.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,color);fill.addColorStop(1,'transparent');
  g.fillStyle=fill;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function ring(g,r,ratio,color,w){
  g.strokeStyle=color;g.lineWidth=w;
  g.beginPath();g.ellipse(0,0,r,r*ratio,0,0,tau);g.stroke()
 }
 function sparks(g,u,count,r,warm){
  for(let i=0;i<count;i++){
   const a=i*2.4,d=(1-(1-u)**3)*r*(.45+.55*(i*37%53)/53);
   g.save();g.rotate(a);g.fillStyle=i%3===0?'#fffce1':warm?'#ff9b28':'#57eaff';
   const w=(1-u)*(2+i%4);
   g.beginPath();g.moveTo(d-6*w,0);g.lineTo(d,-w);g.lineTo(d+2*w,0);g.lineTo(d,w);g.fill();g.restore()
  }
 }
 function heal(g,x,y,u){
  if(u<0||u>=1)return;
  g.save();g.translate(x,y);g.globalAlpha=Math.sin(Math.PI*u)**.7;
  g.save();g.scale(1,1.22);glow(g,0,-48,91,'#00b044ac');g.restore();
  g.globalCompositeOperation='lighter';
  g.save();g.scale(1,.29);glow(g,0,0,109,'#23ed89c0');g.restore();
  ring(g,46+36*u,.26,'#84ffb6',3*(1-u));
  g.save();g.scale(.78,1.35);glow(g,0,-49,81,'#29ed7966');g.restore();
  for(let i=0;i<20;i++){
   const v=Math.max(0,Math.min(1,(u-i%5*.055)*1.31));
   if(!v||v===1)continue;
   const a=i*2.4+v*1.7,px=Math.cos(a)*(46+i%4*6),py=Math.sin(a)*15-v*(102+i%6*14);
   const r=(5+i%5)*Math.sin(Math.PI*v);
   glow(g,px,py,2*r,'#47ff92');
   g.fillStyle=i%3?'#c5ffb1':'#fffedf';g.beginPath();
   for(let j=0;j<8;j++){
    const d=j%2?r*.23:r;
    g.lineTo(px+Math.cos(j*tau/8)*d*.72,py+Math.sin(j*tau/8)*d)
   }
   g.fill()
  }
  g.restore()
 }
 function response(g,x,y,u,hit){
  if(u<0||u>=1)return;
  g.save();g.translate(x,y-55);g.globalAlpha=(1-u)**.65;
  if(hit){
   glow(g,0,0,105,'#ff1414ed');g.rotate(-.62);g.fillStyle='#ff4722';
   g.fillRect(-86,-6,172,12);g.fillStyle='#fff6d6';g.fillRect(-73,-2,146,4);
   sparks(g,u,13,115,true)
  }else{
   g.rotate(-.35);ring(g,40+u*98,.53,'#006dcf',11*(1-u));
   g.globalCompositeOperation='lighter';glow(g,0,0,88,'#009dfc99');
   ring(g,40+u*98,.53,'#57efff',7*(1-u));
   ring(g,37+u*87,.53,'#eaffff',2);sparks(g,u,12,132,false)
  }
  g.restore()
 }
 function burst(g,x,y,age,size,fire){
  const u=age/.48;
  if(u<0||u>=1)return;
  g.save();g.translate(x,y);g.scale(size,size);
  g.globalAlpha*=Math.min(1,(1-u)*2);
  const r=25+85*(1-(1-u)**3);
  glow(g,0,-12,r,fire?'#ff6214cf':'#007dffcc');
  ring(g,r,.36,fire?'#ffbc43':'#5aefff',6*(1-u));
  if(!fire){
   g.save();g.globalCompositeOperation='lighter';
   for(let j=0;j<9;j++){
    const a=j*2.4,dx=Math.cos(a)*u*85,dy=-u*(61+j%4*34)+Math.sin(a)*u*34;
    glow(g,dx,dy,(1-u)*(21+13*(j%3)),j%2?'#0a6affb5':'#20deff93')
   }
   g.restore()
  }
  if(fire){
   for(let i=-3;i<=3;i++){
    const h=(153-24*Math.abs(i)+15*Math.sin(i*7+u*9))*Math.sin(Math.PI*u)**.65;
    const drift=18*Math.sin(i*4+u*7);
    g.save();g.translate(i*14,-u*39);
    for(const color of ['#ff4606da','#ffae18','#fffac2']){
     g.fillStyle=color;g.beginPath();g.moveTo(-17,0);
     g.bezierCurveTo(-31,-h*.41,drift+16,-h*.46,drift,-h);
     g.bezierCurveTo(drift+37,-h*.61,33,-h*.1,9,0);g.fill();
     g.scale(.63,.69)
    }
    g.restore()
   }
  }
  g.globalCompositeOperation='lighter';
  glow(g,0,0,82*(1-u),fire?'#ffdd64':'#87fbff');
  sparks(g,u,23,171,fire);g.restore()
 }
 // Project the two halves separately so the near rim passes in front of Ash.
 function nova(g,x,y,age,fire,front){
  const life=fire?.28:.515;
  if(age<-.11||age>=life)return;
  const t=Math.max(0,age),u=t/life,open=1-Math.exp(-t*19);
  const power=Math.min(1,(age+.11)/.11,(1-u)*2.6);
  const rim=fire?'#ff5614':'#2358ff',light=fire?'#ffcf47':'#65eaff';
  g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
  g.globalAlpha=power;
  const radius=65+open*385;
  const project=(a,r,h=0)=>{
   const z=r*Math.sin(a),s=980/(980-z*.72);
   return [r*Math.cos(a)*s,(z*.39-h)*s]
  };
  if(!front){
   g.save();g.scale(1,.54);
   glow(g,0,0,radius*1.6,fire?'#ff4100bb':'#3e23ffb0');
   g.restore();
   // The hairline leads the impact. Successive shafts follow the last stroke.
   for(let i=-2;i<=2;i++){
    const delay=fire?Math.abs(i)*.018:(i+2)*.038;
    const dt=age-delay;
    if(dt<-.085||dt>.28)continue;
    const k=dt<0?.028:(.08+.92*(1-Math.exp(-dt*58)))*(1-dt/.28)**1.7;
    const w=k*(fire?135:91)*(i===0?1.45:1);
    g.save();g.translate(i*(fire?92:96),fire?-i*i*6:-i*4);
    g.transform(1,0,-i*.055,1,0,0);
    const beam=g.createLinearGradient(-w,0,w,0);
    for(const [v,color] of [[0,'transparent'],[.28,rim],[.43,light],[.49,'white'],[.51,'white'],[.57,light],[.72,rim],[1,'transparent']])beam.addColorStop(v,color);
    g.fillStyle=beam;
    const h=fire?100+k*(i===0?640:390):820;
    if(fire){
     // Uneven crests break up the rising plume.
     g.beginPath();g.moveTo(-w,0);
     for(let j=-8;j<=8;j++){
      const f=j/8,tip=.66-.36*Math.abs(f)+.13*Math.sin(43*t+i*13+j*4);
      g.lineTo(w*f+Math.sin(i*9+t*30)*w*.36,-h*tip)
     }
     g.lineTo(w,0);g.fill()
    }else g.fillRect(-w,-h,2*w,h);
    if(dt>=0){g.scale(1,.26);glow(g,0,0,w*3,'white')}
    g.restore()
   }
  }
  if(age>=0){
   g.beginPath();
   for(const r of [radius,radius*.95,radius*.75]){
    for(let j=0;j<=48;j++){
     const a=(front?0:Math.PI)+j*Math.PI/48;
     const pt=project(a,r);
     if(j===0)g.moveTo(...pt);else g.lineTo(...pt)
    }
   }
   for(let j=0;j<32;j++){
    const a=j*tau/32+t*2.6;
    if((Math.sin(a)>0)!==front)continue;
    g.moveTo(...project(a,radius*.75));
    for(const [off,r] of [[.072,.83],[0,1.05],[-.072,.83],[0,.75]])g.lineTo(...project(a+off,radius*r))
   }
   for(const [width,color] of [[26,rim+'38'],[10,rim+'9a'],[4,light],[1.6,'white']]){
    g.lineWidth=width;g.strokeStyle=color;g.stroke()
   }
   if(!front){
    // A short, broad bloom at contact, before the sparks overtake the rim.
    g.save();g.scale(1,.47);
    glow(g,0,0,580*Math.exp(-t*10),fire?'#fff492':'#c1feff');
    g.restore()
   }
   // Ballistic sparks with perspective and tapered motion trails.
   for(let i=0;i<86;i++){
    const a=i*2.4;
    if((Math.sin(a)>0)!==front)continue;
    const speed=180+i*73%530,vy=220+i*151%1510;
    const path=v=>project(a,speed*(1-Math.exp(-v*8)),vy*v-970*v*v);
    const [px,py]=path(t),[bx,by]=path(Math.max(0,t-.014-i%5*.006));
    const w=(front?2.4:1)*(1+i%4)*(1-u);
    g.fillStyle=i%3?light:'white';g.beginPath();
    g.moveTo(bx,by);g.lineTo(px-w,py);g.lineTo(px,py-w*2);g.lineTo(px+w,py);g.fill();
    if(i%4===0)glow(g,px,py,w*5,rim)
   }
  }
  g.restore()
 }
 return {heal,response,burst,nova}
})();
