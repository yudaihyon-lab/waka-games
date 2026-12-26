// 大波斬り — one clock for the axe, advancing crest and journal replay.
const SailBreaker=(()=>{
 const name='大波斬り',cooldown=9,release=.57,duration=1.52;
 const unit=x=>Math.min(1,Math.max(0,x)),tau=Math.PI*2;
 const front=t=>45+455*unit((t-release)/.72);
 const end=release+.72;
 function cast(b,power){
  return {x:b.x,z:b.z,dir:b.dir,time:0,power:Math.round(power*2.2),hit:new Set()}
 }
 function advance(s,dt,enemies,eligible,hit){
  const prev=s.time;
  s.time+=dt;
  if(s.time<release||prev>=end)return;
  // Sweep between frames so small targets cannot slip through on slower phones.
  for(const e of enemies.slice()){
   const r=e.r||0,d=(e.x-s.x)*s.dir;
   if(s.hit.has(e)||d+r<(prev<release?0:front(prev)-52)||d-r>front(s.time)||
      Math.abs(e.z-s.z)>84+r||!eligible(e))continue;
   s.hit.add(e);hit(e,s)
  }
 }
 // Grip, shaft rotation, hip shift, knee bend and lean in the shared Sail rig.
 const keys=[
  [0,-4,-94,-1.21,5,7,.06],
  [.29,-66,-310,.12,29,2,-.2],
  [.46,-88,-334,.23,32,4,-.28],
  [.54,-105,-198,-.67,-10,22,.16],
  [.61,-195,-188,-1.46,-44,26,.46],
  [.81,-177,-212,-1.12,-39,22,.33],
  [1.12,-89,-195,-.66,-8,14,.02],
  [1.45,-4,-94,-1.21,5,7,.06]
 ];
 function pose(t){
  let j=1;while(j<keys.length-1&&t>keys[j][0])j++;
  const a=keys[j-1],b=keys[j],u=unit((t-a[0])/(b[0]-a[0]));
  return a.slice(1).map((v,i)=>v+(b[i+1]-v)*u*u*(3-2*u))
 }
 function glow(g,x,y,w,h){
  g.save();g.translate(x,y);g.scale(w,h);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,'#eaffff');grad.addColorStop(.32,'#53eeff99');grad.addColorStop(1,'#0797ff00');
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
 }
 function surge(g,t){
  const u=unit(t/release),fade=unit(1-(t-release)/.36);
  if(!fade)return;
  g.save();g.globalAlpha=u*fade;
  glow(g,0,-18,184,61);
  for(let i=0;i<7;i++){
   const r=50+((i/7+1-u)%1)*140,a=i*2.4+t*9;
   g.lineWidth=i%3?3:7;g.strokeStyle=i%2?'#c8ffff':'#22b9ff';
   g.beginPath();g.ellipse(0,-4,r,r*.21,-.06,a,a+2.9);g.stroke()
  }
  glow(g,-74,-110,101,122);
  for(let i=0;i<25;i++){
   const q=(i*.618+t*1.8)%1;
   g.fillStyle=i%2?'#faffff':'#69edff';
   g.beginPath();g.ellipse(-70+Math.sin(i*8)*125*(1-q),-q*(136+i%6*14),2,3+i%5,.45,0,tau);g.fill()
  }
  if(t>.48){
   const k=unit((t-.48)/.16);
   g.translate(-60+175*k,-75);g.scale(.28+k,.6+k*.4);
   glow(g,0,0,244,96);
   for(let i=0;i<4;i++){
    g.fillStyle=['#1569ed','#17e2ff','#e5ffff','#ffffff'][i];
    g.beginPath();g.moveTo(-200,-48+i*10);
    g.quadraticCurveTo(-85,88,182,-12+i*6);
    g.quadraticCurveTo(-85,130-i*9,-200,-48+i*10);g.fill()
   }
  }
  g.restore()
 }
 // Draw a curling lip over a hollow barrel. Foam follows the crest as it breaks.
 function breaker(g,t){
  const age=t-release;
  if(age<=0||t>=duration)return;
  const rise=1-(1-unit(age/.33))**3,fade=unit((duration-t)/.3);
  const x=front(t),breakage=unit((age-.59)/.36);
  g.save();g.globalAlpha=fade;
  glow(g,x-73,-9,255,61);
  g.translate(x,0);g.scale(.4+.6*rise,(.12+.88*rise)*(1-.83*breakage));
  const sea=g.createLinearGradient(0,-270,0,19);
  for(const [p,c] of [[0,'#fcffff'],[.15,'#5cfaff'],[.45,'#00b6eb'],[.79,'#0950bce8'],[1,'#04188900']])sea.addColorStop(p,c);
  g.fillStyle=sea;g.beginPath();g.moveTo(-430,1);
  g.bezierCurveTo(-248,-16,-222,-77,-163,-193);
  g.bezierCurveTo(-106,-304,43,-305,75,-167);
  g.bezierCurveTo(33,-228,-90,-191,-62,-104);
  g.bezierCurveTo(-38,-38,53,-35,107,4);g.closePath();g.fill();
  for(let i=0;i<16;i++){
   const v=(i/16+age*.65)%1;
   g.strokeStyle=['#b7ffffbd','#1273ded9','#58edffaf','#faffff94'][i%4];
   g.lineWidth=i%4?2:6;
   g.beginPath();g.moveTo(-400+v*365,1);
   g.bezierCurveTo(-161+v*125,-49,-200+v*106,-300+v*95,-9,-259+v*56);g.stroke()
  }
  // Scalloped whitewater spills over in several offset fingers.
  for(let j=0;j<3;j++){
   g.save();g.translate(j*6,j*9);
   g.fillStyle=['#b4faff','#ffffff','#d4ffff'][j];
   g.beginPath();g.moveTo(-195,-120);
   g.bezierCurveTo(-126,-336,64,-312,74,-166);
   g.bezierCurveTo(43,-232,6,-210,-21,-231);
   g.bezierCurveTo(-53,-251,-132,-238,-195,-120);g.fill();g.restore()
  }
  for(let i=0;i<84;i++){
   const v=(i*.618+age*.87)%1,a=-2.91+v*2.69;
   const spray=i%4===0?42*Math.sin(v*3.14):0;
   const r=108+15*Math.sin(i*37+t*13)+spray;
   g.fillStyle=i%4?'#fff':'#99faff';
   g.beginPath();g.arc(-22+Math.cos(a)*r,-155+Math.sin(a)*r+v**6*(35+55*breakage),2+i%9,0,tau);g.fill()
  }
  // Thin plumes peel off the crest and break into spray.
  for(let i=0;i<19;i++){
   const q=(age*1.8+i*.618)%1,px=48+i%5*22,py=-204-i%7*15;
   g.fillStyle=i%3?'#c3ffff':'#fff';
   g.beginPath();g.moveTo(-75,-247);
   g.quadraticCurveTo(6,-275-q*107,px*q,py+q*q*64);
   g.quadraticCurveTo(6,-270-q*100,-75,-247);g.fill()
  }
  for(let i=0;i<55;i++){
   const u=(i*.38197+age*1.72)%1;
   const px=35+u*(i%3?112:-340),py=14*Math.sin(i)-4*u*(1-u)*(24+i%7*13);
   g.fillStyle=i%3?'#fff':'#50eaff';
   g.beginPath();g.ellipse(px,py,3+i%4,4+i%6,1.5-u*3,0,tau);g.fill()
  }
  g.restore()
 }
 function paint(g,t,x,y,dir){
  g.save();g.translate(x,y);g.scale(dir,1);
  surge(g,t);breaker(g,t);g.restore()
 }
 return {name,cooldown,cast,release,duration,pose,advance,paint}
})();
