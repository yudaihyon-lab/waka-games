// Each volley has a matching blade for every target. Background blades are cosmetic.
const Ame=(()=>{
 const hits=[1.61,1.83,2.05,2.27,2.92],final=hits.at(-1),duration=3.78;
 const unit=v=>Math.max(0,Math.min(1,v));
 function burst(g,x,y,age,big){
  if(age<0||age>.57)return;
  const u=age/.57;
  g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
  g.globalAlpha=1-u;
  for(let j=0;j<(big?3:1);j++){
   const r=(big?860:95)*Math.max(.01,1-(1-u)**3-j*.13);
   g.beginPath();g.ellipse(0,0,r,r*.22,0,0,Math.PI*2);
   g.strokeStyle=j===1?'#ff992e':'#7ceaff';g.lineWidth=(big?14:4)*(1-u)+1;g.stroke()
  }
  for(let i=0;i<(big?100:15);i++){
   const a=i*2.4,v=(big?5:1)*(45+i%9*13);
   g.save();g.translate(Math.cos(a)*v*u,(u-1.1)*v*u*1.8+Math.sin(a)*v*u*.33);
   g.rotate(a+u*6);g.fillStyle=i%3?'#ffbc4b':'#7bdeff';
   g.fillRect(-2,-8,4,big?25:12);g.restore()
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
  const bloom=unit((t-1.06)/.34);
  g.save();g.globalCompositeOperation='lighter';
  g.globalAlpha=bloom*unit((2.65-t)/.38);
  for(let i=0;i<42;i++){
   const a=i*2.4+t*.2;
   g.save();g.translate(640,140);g.rotate(a);
   g.fillStyle=i%3?'#3995ff28':'#ffc54038';
   g.beginPath();g.moveTo(0,0);g.lineTo(900,-22);g.lineTo(900,22);g.fill();g.restore()
  }
  g.restore();
  for(let i=0;i<68;i++){
   const x=20+(i*481)%1240,y=320+(i*89)%355;
   const at=1.57+i*.014,u=unit((t-at+.34)/.34);
   if(t>at+.12)continue;
   const sx=640+(x+110-640)*bloom,sy=140+(i%6*38-95)*bloom;
   g.save();g.globalAlpha=bloom*unit((at+.12-t)/.12)*.86;
   const px=sx+(x-sx)*u,py=sy+(y-sy)*u*u;
   if(u>0){
    g.strokeStyle='#8aeaffaa';g.lineWidth=2;
    g.beginPath();g.moveTo(px,py);g.lineTo(px+45,py-240);g.stroke()
   }
   blade(g,art,px,py,(60+i%5*16)*bloom,.19);g.restore()
  }
  for(const q of targets)for(const at of hits.slice(0,-1)){
   const dt=t-at;
   if(dt>=-.24&&dt<0)blade(g,art,q.x-dt*460,q.y+dt*2600,166,.18);
   burst(g,q.x,q.y,dt,false)
  }
  if(age<-.31)return;
  const fall=unit(1+age/.31)**3,fade=unit((duration-t)/.43);
  g.save();g.globalAlpha=fade;
  const tip=615*fall;
  const light=g.createLinearGradient(395,0,885,0);
  for(const [pos,col] of [[0,'#ffc35a00'],[.5,'#fff9bede'],[1,'#ffc35a00']])light.addColorStop(pos,col);
  g.fillStyle=light;g.fillRect(395,0,490,tip);
  blade(g,art,640,tip,600,0);
  if(age>=0){
   g.fillStyle='rgba(255,247,203,'+(.78*unit(1-age/.105))+')';g.fillRect(-20,-20,1320,760);
   burst(g,640,605,age,true)
  }
  g.restore()
 }
 return {duration,hits,final,paint,unit}
})();
