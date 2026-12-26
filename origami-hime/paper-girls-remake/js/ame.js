// Each volley has a matching blade for every target. Background blades are cosmetic.
const Ame=(()=>{
 const hits=[1.61,1.83,2.05,2.27,2.92],final=hits.at(-1),duration=3.78;
 const unit=v=>Math.max(0,Math.min(1,v));
 function bloomAt(g,x,y,r,color){
  const glow=g.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,'#f5ffff');glow.addColorStop(.29,color);glow.addColorStop(1,'#1226ff00');
  g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function ripple(g,x,y,age,scale){
  if(age<0||age>.34)return;
  const u=age/.34;
  g.save();g.translate(x,y);g.scale(scale,scale);g.globalCompositeOperation='lighter';
  g.globalAlpha=(1-u)**2;
  bloomAt(g,0,0,112,'#237cff');
  g.beginPath();g.ellipse(0,0,12+u*150,4+u*41,0,0,Math.PI*2);
  g.strokeStyle='#83fbff';g.lineWidth=5;g.stroke();
  for(let i=-4;i<=4;i++){
   const x=i*u*34,y=-u*(520-380*u-74*Math.abs(i)+53*Math.sin(i*7));
   g.fillStyle=i%2?'#38b9ff':'#ffffff';
   g.beginPath();g.moveTo(x,y);g.lineTo(x*.65-4,y*.58);g.lineTo(x*.65+4,y*.58);g.fill()
  }
  g.restore()
 }
 // Two moving curtains of water bracket the sword. The far one rises higher,
 // while the near one breaks towards the viewer and falls below the frame.
 function wave(g,age,near){
  if(age<0||age>.86)return;
  const u=age/.86,spread=1-Math.exp(-age*6);
  const extent=(near?965:735)*spread,base=605+(near?230:-105)*spread;
  const height=unit(age/.18)*(near?410:550);
  g.save();g.translate(640,base);g.globalAlpha=unit((1-u)*3);
  const water=g.createLinearGradient(0,-height,0,70);
  water.addColorStop(0,'#ecffff');water.addColorStop(.28,'#49efff');
  water.addColorStop(.61,'#1475f9e8');water.addColorStop(1,'#330ba600');
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   for(let i=0;i<16;i++){
    const f=(i+.5)/16,seed=i*47+side*8+(near?13:0);
    const v=unit((age-.07*f)/(.53+.17*Math.cos(seed)));
    if(!v||v===1)continue;
    const x=extent*f,w=extent*(.08+.022*Math.sin(seed));
    const h=height*4*v*(1-v)*(.69+.31*Math.sin(seed*5))*(near?.32+.88*f:1);
    const reach=x+v*(95+67*Math.sin(seed));
    g.beginPath();g.moveTo(x-w*2,70);
    g.bezierCurveTo(x-w,-h*.72,reach-w*.7,-h*.72,reach,-h);
    g.quadraticCurveTo(reach+w*.32,-h*.92,reach+w*.65,-h*.73);
    g.quadraticCurveTo(x+w,-h*.43,x+w*1.4,70);
    g.fillStyle=water;g.fill();
    g.beginPath();g.moveTo(x-w,-h*.34);
    g.quadraticCurveTo(reach-w*.76,-h*.7,reach,-h);
    g.quadraticCurveTo(reach+w*.3,-h*.94,reach+w*.48,-h*.81);
    g.quadraticCurveTo(reach,-h*1.08,x-w,-h*.34);
    g.fillStyle='#dfffffe6';g.fill();
    // Foam rolls outward off the lip and separates into drops.
    const foam=Math.min(w*.43,h*.12);
    g.beginPath();
    for(let j=0;j<9;j++){
     const f=j/8,r=foam*(.19+.37*(1-f)+.12*Math.sin(seed+j*4));
     const px=reach+foam*(f*2.7-.23),py=-h+foam*(2.8*f*f-1.15*f+.29*Math.cos(seed+j));
     g.moveTo(px+r,py);g.arc(px,py,r,0,Math.PI*2)
    }
    g.fill()
   }
   g.restore()
  }
  g.globalCompositeOperation='lighter';
  for(let i=0;i<135;i++){
   const a=i*2.4,v=age-i%7*.013;
   if(v<0)continue;
   const speed=690+i*79%1290,dx=Math.cos(a)*(380+i*53%1600);
   const h=v*(speed-1770*v);
   if(h<0)continue;
   const size=(near?1.7:.76)*(1+i%5);
   g.save();g.translate(dx*v,-h);g.rotate(Math.atan2(dx,speed-3540*v));
   g.fillStyle=i%3?'#52ccff':'#ffffff';
   g.beginPath();g.ellipse(0,0,size,size*(1+Math.abs(speed-3540*v)/360),0,0,Math.PI*2);
   g.fill();g.restore()
  }
  g.restore()
 }
 function blade(g,im,x,y,h,angle){
  g.save();g.translate(x,y);g.rotate(angle);
  g.drawImage(im,-h/3,-h,h*2/3,h);g.restore()
 }
 function paint(g,t,art,hand,targets){
  const age=t-final;
  if(t<1.19){
   const u=unit((t-.69)/.49);
   g.save();g.translate(hand.x+(640-hand.x)*u,hand.y+(146-hand.y)*u-125*Math.sin(u*Math.PI));
   g.rotate(.78+u*6.28);g.scale(1+u,1+u);
   g.fillStyle='#fff3ce';g.fillRect(-34,-34,68,68);
   g.beginPath();g.moveTo(-34,-34);g.lineTo(34,-34);g.lineTo(-34,34);g.closePath();
   g.fillStyle='#ed4740';g.fill();g.restore()
  }
  if(t<1.06)return;
  g.save();g.fillStyle='#080233';
  g.globalAlpha=.84*unit((t-2.39)/.24)*unit((duration-t)/.5);
  g.fillRect(-24,-24,1328,768);g.restore();
  const bloom=unit((t-1.06)/.34);
  g.save();g.globalCompositeOperation='lighter';
  g.globalAlpha=bloom*unit((2.65-t)/.38);
  bloomAt(g,640,140,370,'#553dff');
  for(let i=0;i<42;i++){
   const a=i*2.4+t*.2;
   g.save();g.translate(640,140);g.rotate(a);
   g.fillStyle=i%3?'#3995ff28':'#7f55ff45';
   g.beginPath();g.moveTo(0,0);g.lineTo(900,-22);g.lineTo(900,22);g.fill();g.restore()
  }
  g.restore();
  for(let i=0;i<68;i++){
   const x=20+(i*481)%1240,y=320+(i*89)%355;
   const at=1.57+i*.014,u=unit((t-at+.34)/.34);
   if(i%2===0)ripple(g,x,y,t-at,.53);
   if(t>at+.12)continue;
   const sx=640+(x+110-640)*bloom,sy=140+(i%6*38-95)*bloom;
   g.save();g.globalAlpha=bloom*unit((at+.12-t)/.12)*.86;
   const px=sx+(x-sx)*u,py=sy+(y-sy)*u*u;
   if(u>0){
    g.globalCompositeOperation='lighter';
    g.strokeStyle='#334fff73';g.lineWidth=13;
    g.beginPath();g.moveTo(px,py);g.lineTo(px+45,py-240);g.stroke();
    g.strokeStyle='#8aeaffda';g.lineWidth=3;
    g.beginPath();g.moveTo(px,py);g.lineTo(px+45,py-240);g.stroke()
   }
   g.globalCompositeOperation='source-over';blade(g,art,px,py,(60+i%5*16)*bloom,.19);g.restore()
  }
  for(const q of targets)for(const at of hits.slice(0,-1)){
   const dt=t-at;
   if(dt>=-.24&&dt<0)blade(g,art,q.x-dt*460,q.y+dt*2600,166,.18);
   ripple(g,q.x,q.y,dt,1)
  }
  if(age<-.31)return;
  const fall=unit(1+age/.31)**3,fade=unit((duration-t)/.43);
  g.save();g.globalAlpha=fade;
  const tip=615*fall;
  wave(g,age,false);
  g.save();g.globalCompositeOperation='lighter';
  const width=10+fall*240;
  const light=g.createLinearGradient(640-width,0,640+width,0);
  for(const [pos,col] of [[0,'#3212ff00'],[.3,'#4e30ff'],[.45,'#2bdfff'],[.5,'#ffffff'],[.55,'#2bdfff'],[.7,'#4e30ff'],[1,'#3212ff00']])light.addColorStop(pos,col);
  g.fillStyle=light;
  g.beginPath();g.moveTo(640-width,0);g.lineTo(640+width,0);
  g.lineTo(640+width,tip*.63);g.lineTo(640,tip+30);
  g.lineTo(640-width,tip*.63);g.fill();
  bloomAt(g,640,tip,55+260*fall,'#00adff');
  g.restore();
  blade(g,art,640,tip,645,0);
  if(age>=0){
   g.save();g.globalCompositeOperation='lighter';
   g.globalAlpha=unit(1-age/.32)**2;
   bloomAt(g,640,605,810,'#46dfff');
   g.restore();
   wave(g,age,true)
  }
  g.restore()
 }
 return {duration,hits,final,paint,unit}
})();
