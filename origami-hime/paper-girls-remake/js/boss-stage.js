// Cinematic pass is in screen space. Combat effects use the floor's own projection.
const BossStage=(()=>{
 const tau=Math.PI*2,unit=CrownSlime.unit,duration=2.85;
 function arrival(g,e,sheet){
  const t=e.intro,baku=e.kind==='baku',ink=baku?'#ffbd6a':'#89fff6';
  const k=unit(t*3)*unit((duration-t)*3.5);
  g.save();g.globalAlpha=k;
  g.fillStyle='#09081c';g.fillRect(0,0,1280,67*k);g.fillRect(0,720-67*k,1280,67*k);
  const open=unit((t-.68)*5)*unit((2.56-t)*4);
  if(open>0){
   g.fillStyle='#0b082990';g.fillRect(0,0,1280,720);
   g.save();g.beginPath();
   for(const i of [-1,1])g.lineTo(640+670*i,360-207*open-i*15);
   for(const i of [1,-1])g.lineTo(640+670*i,360+207*open-i*15);
   g.closePath();g.strokeStyle=ink;g.lineWidth=8;g.stroke();g.clip();
   const offset=112*(1-open)+25*(1.6-t);
   g.drawImage(sheet,0,baku?428:0,1280,423,-56+offset,130,1392,460);
   g.globalCompositeOperation='lighter';
   for(let i=0;i<39;i++){
    const x=1360-(i*631+t*(i%4+1)*118)%1460,y=140+(i*113)%440;
    g.globalAlpha=.38+.3*Math.sin(i+t*5);g.fillStyle=ink;
    g.fillRect(x,y,i%3?5:88,2+i%3)
   }
   g.restore();
   const u=unit((t-.87)*5);
   g.globalAlpha=u*k;g.translate(75-100*(1-u)**3,0);
   g.shadowColor='#10092c';g.shadowBlur=9;g.fillStyle=ink;
   g.font='bold 30px serif';g.fillText(baku?'月 紋 の 祭 壇':'王 冠 の 主',5,298);
   g.fillRect(4,319,430,2);
   g.font='900 82px "Yu Mincho",serif';g.fillStyle='#fff8db';
   g.fillText(baku?MistBaku.spec.name:'デカスライム',0,420,510);
   if(t<.95){g.globalAlpha=unit((.95-t)*5);g.fillStyle='#fffce9';g.fillRect(-150,0,1500,720)}
  }
  g.restore()
 }
 function glob(g,x,y,r,poison){
  const fill=g.createRadialGradient(x-r*.28,y-r*.32,1,x,y,r);
  fill.addColorStop(0,'white');fill.addColorStop(.24,poison?'#efafff':'#aeffff');
  fill.addColorStop(.78,poison?'#8c2ebc':'#008ac2');fill.addColorStop(1,poison?'#ffb9ee':'#79ffdf');
  g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
 function ring(g,r,h,color,w){
  g.beginPath();g.ellipse(0,0,r,r*h,0,0,tau);g.strokeStyle=color;g.lineWidth=w;g.stroke()
 }
 function floor(g,e,view){
  const {sx,sy,ratio}=view;
  for(const b of e.zones||[]){
   if(b.type==='drop'&&b.age< -1.18)continue;
   const t=b.age,x=sx(b.x),y=sy(b.z),poison=b.type==='poison';
   g.save();g.translate(x,y);
   if(b.type==='wave'){
    const r=b.r*t;
    g.globalCompositeOperation='lighter';g.globalAlpha=unit((b.life-t)*4);
    for(const [w,color] of [[56,'#044b9d66'],[32,'#167df794'],[14,'#2bffff'],[4,'#fff']])ring(g,r,ratio,color,w);
    for(let i=0;i<60;i++){
     const a=i*tau/60+t*.21,px=r*Math.cos(a),py=r*ratio*Math.sin(a);
     g.beginPath();g.moveTo(px,py);g.lineTo(px*.93,py*.93-10-27*Math.abs(Math.sin(i*5+t*8)));
     g.lineWidth=2+i%3;g.strokeStyle=i%3?'#69faff':'#fff';g.stroke()
    }
    CombatLight.nova(g,0,0,t,false,false)
   }else if(t<0||poison){
    const u=unit(1+t/Math.min(b.delay,1.18));
    g.globalAlpha=unit((b.life-t)*3);
    ring(g,b.r,ratio,poison?'#ff82ee':'#ff8051',4);
    g.fillStyle=poison?'#68149bbf':'#190d32ad';g.fill();
    ring(g,b.r*u,ratio,poison?'#edafff':'#ffef99',4);
    if(t>=0)for(let i=0;i<6;i++){
     const f=(t+i*.39)%1;
     glob(g,Math.sin(i*45)*35,Math.cos(i*45)*36-22*f,3+6*f,true)
    }
   }else CombatLight.burst(g,0,0,t,b.r/64,false);
   g.restore()
  }
 }
 function above(g,e,{sx,sy,ratio}){
  const x=sx(e.x),y=sy(e.z);
  if(e.intro!=null){
   const baku=e.kind==='baku',t=e.intro-.5;
   CombatLight.burst(g,x,y,t,1.65,baku);
   if(t>=0&&t<.45)for(let i=0;i<12;i++)CombatLight.burst(g,x+Math.cos(i*2.4)*t*350,y-t*160,t,.37,baku)
  }
  if(e.state==='charge'){
   const u=unit(1-e.timer/CrownSlime.windup[e.action]);
   g.save();g.translate(x,y-80);
   if(e.action==='rush'){
    g.beginPath();g.moveTo(0,80);g.lineTo(340*Math.cos(e.heading),80+ratio*340*Math.sin(e.heading));
    g.strokeStyle='#ffcc67af';g.lineWidth=20;g.stroke()
   }
   if(e.action==='wave'||e.action==='rain'){
    g.globalCompositeOperation='lighter';
    for(let i=0;i<32;i++){
     const a=i*2.4+u*3,r=30+175*((2+i*.37-u)%1);
     g.fillStyle=i%4?'#43dcfe':'#fff';g.fillRect(r*Math.cos(a),r*Math.sin(a),5,5)
    }
    for(let i=0;i<3;i++){
     g.rotate(u*3+i);ring(g,105-58*u,.48,'#54ebff',2+u*2)
    }
    glob(g,0,0,9+u*35,false)
   }
   g.restore()
  }
  for(const b of e.zones||[]){
   if(b.age>=0||b.type==='press')continue;
   const u=unit(1+b.age/b.delay),poison=b.type==='poison';
   const h=poison?195:Math.min(1200,360*b.delay);
   const f=unit(u*1.6),px=sx(b.ox+(b.x-b.ox)*f),py=sy(b.oz+(b.z-b.oz)*f)-95*(1-u)-4*h*u*(1-u);
   g.save();g.globalAlpha=.55;g.fillStyle=poison?'#c858df':'#85ffff';
   if(u>.65)g.fillRect(px-6,py-94,12,92);
   g.globalAlpha=1;glob(g,px,py,b.r*.37,poison);g.restore()
  }
 }
 return {arrival,duration,above,floor,glob}
})();
