 // The shadow enters from the right, leaving the same sliver in each window.
 function drawMoonShadow(c,x,y,r,phase){
  c.save();c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.clip();
  c.fillStyle='#03091af9';c.shadowBlur=r*.055;c.shadowColor='#181b35';
  c.beginPath();c.arc(x+2*r*(1-phase),y,r,0,2*Math.PI);c.fill();c.restore()
 }
// Self-contained first reel. The host can drive paint() from its own clock.
function MorningFlight(canvas,base=''){
 const c=canvas.getContext('2d'), W=1280,H=720, {sin,cos,PI}=Math;
 // The spring transition needs two plates, the intertitle needs none.
 const cuts=[
  [0,'fold'],[4.15,'window'],[10.7,'market'],[19.4,'world'],[27,'river'],
  [37,'fire'],[43,'dry','bloom'],[49,'crown'],[54,'family'],[62],
  [68,'rabbit'],[76,'sisters'],[86,'king'],[94,'night']
 ];
 const names=cuts.flatMap(cut=>cut.slice(1)),plates=[],pending=new Map(),decoded=new WeakSet();
 let current=-1;
 function load(name){
  if(!pending.has(name)){
   const img=new Image();img.src=base+name+'.webp';
   plates[names.indexOf(name)]=img;
   // A failed prefetch is reported only if playback reaches that cut.
   pending.set(name,img.decode().then(()=>{decoded.add(img);return null},error=>error))
  }
  return pending.get(name)
 }
 function prepare(t){
  if(current>=0&&t>=cuts[current][0]&&(!cuts[current+1]||t<cuts[current+1][0]))return null;
  let next=0;
  while(cuts[next+1]&&t>=cuts[next+1][0])next++;
  const visible=cuts[next].slice(1),ahead=cuts[next+1]?.slice(1)||[];
  for(const name of pending.keys()){
   if(visible.includes(name)||ahead.includes(name))continue;
   plates[names.indexOf(name)]=null;pending.delete(name)
  }
  if(visible.every(name=>decoded.has(plates[names.indexOf(name)]))){
   current=next;ahead.forEach(load);return null
  }
  const ready=Promise.all(visible.map(load));
  ahead.forEach(load);
  return ready.then(errors=>{
   const error=errors.find(Boolean);
   if(error)throw error;
   current=next
  })
 }
 const unit=n=>Math.max(0,Math.min(n,1)),smooth=n=>unit(n)**2*(3-2*unit(n));
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'#ffb96400');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function plate(i,scale,u,v){
  c.drawImage(plates[i],(1-scale)*W*u,(1-scale)*H*v,W*scale,H*scale)
 }
 // Hinge the two pleats of each wing about the back of the paper body.
 function crane(x,y,size,yaw,bank,flap){
  c.save();c.translate(x,y);c.rotate(bank);c.shadowColor="#5c261c99";c.shadowBlur=size>.45?3:0;c.scale(size,size);
  function project([a,b,d]){
   const z=d*cos(yaw)-a*sin(yaw);
   return [a*cos(yaw)+d*sin(yaw),b+z*.27]
  }
  function face(color,...vs){
   c.beginPath();for(const v of vs)c.lineTo(...project(v));c.closePath();
   c.fillStyle=color;c.fill();c.strokeStyle='#814328aa';c.lineWidth=.65;c.stroke()
  }
  const back=[-33,0,0],chest=[27,0,0],top=[0,-21,0],base=[0,18,0];
  function wing(side){
   const a=flap+.08*side,tip=[-28,-105*sin(a),side*105*cos(a)];
   const ridge=[-7,-55*sin(a)-8,side*55*cos(a)],root=[0,-2,side*14];
   face(side>0?'#ffefca':'#ffd798',back,root,tip);
   face(side>0?'#fffbee':'#ffe7bf',chest,root,ridge,tip);
   face('#e6ac79',root,ridge,tip);
   const mix=(a,b,u)=>a.map((n,i)=>n+(b[i]-n)*u);
   face('#bd4031',mix(tip,chest,.22),mix(tip,back,.22),mix(tip,back,.25),mix(tip,chest,.25))
  }
  wing(-1);
  const tail=[-97,-48,0],head=[65,-69,0],beak=[82,-46,0];
  face('#fff0cd',tail,back,base);face('#e69b70',tail,[-25,0,4],base);
  face('#f7c385',base,head,chest);face('#fff7df',chest,head,[56,-67,0]);
  face('#b73024',head,beak,[56,-58,0]);
  face('#fff8e8',back,top,chest);face('#facb94',back,base,chest);
  face('#e39470',top,base,chest);wing(1);
  c.restore()
 }
 // Stagger releases, with a repeatable flight path for each bird.
 const seed=i=>.5+.5*sin(i*237.723+4.1);
 function release(u){
  const k=1+.62*(1-smooth(u/4.3))+.15*smooth((u-4.6)/2);
  c.save();c.translate(640,275);c.scale(k,k);c.translate(-640,-275);
  plate(1,1,0,0);
  for(const s of [-1,1])glow(640+119*s,260,85+12*sin(u*8),'#fff4aaa6');
  for(let i=0;i<74;i++){
   const side=i%2?1:-1, r=seed(i), q=seed(i*7+31);
   const age=u+.48-5.75*(i/74);
   if(age<=0)continue;
   const p=age*(.65+.32*q), spread=1-Math.exp(-p);
   const x=640+side*(118+spread*(421*r-235)+42*sin(p*2+i)*spread);
   const y=263-(99+62*q)*spread-16*p+spread*(32*sin(p*1.9+i*11)+28*r);
   const size=(.36+.32*r)/(1+p*1.31);
   c.save();c.translate(x,y);c.scale(side,1);
   c.globalAlpha=smooth(age/.22)*smooth((y-18)/41);
   crane(0,0,size,.46+spread*(.87+.5*sin(i+2*p)),-.36+.31*sin(i+2*p),.23+.86*sin(age*8+i));
   c.restore()
  }
  c.restore()
 }
 function city(u){
  plate(2,1.03+.48*u,.56,.49);
  // Distant flights over the roofs, then couriers sweeping past the lens.
  for(let i=0;i<48;i++){
   const z=(i/48)**2,phase=seed(i+4)*6.28;
   const v=(u*(.72+1.3*z)+i*.618034)%1;
   const x=v*1640-180;
   const y=60+seed(i*3)*145+z*214+sin(v*6+phase)*(28+48*z);
   crane(x,y,.105+.51*z,.68+.32*sin(v*5+phase),.27*z*cos(v*6+phase)-.08,.23+.74*sin(u*(59+13*seed(i))+i*4.7))
  }
  for(let i=0;i<3;i++){
   const v=(u-.31*i+.015)/.39;
   if(v<0||v>1)continue;
   const x=-340+1960*v,y=315+130*sin(4.4*v+i*.7);
   glow(x-65,y,105,'#ffe59988');
   crane(x,y,2.24-1.43*v,.76+.21*sin(v*7+i),.25*cos(4.4*v+i*.7),.24+.72*sin(u*66+i*3))
  }
 }
 function river(u){
  // Start at the raised hand, then reveal the scale of the spell.
  const reveal=smooth((u-1.25)/4.15);
  const k=1+1.55*(1-reveal)+.12*(1-smooth(u/9));
  c.save();c.translate(982,362);c.scale(k,k);c.translate(-982,-362);
  plate(4,1,0,0);
  c.globalCompositeOperation='lighter';
  const surge=smooth(u/1.8)*(1-smooth((u-2.3)/2.1));
  glow(950,319,45+130*surge,'#5beaff85');
  for(let i=1;i<=155;i++){
   const p=(u*(.38+.19*seed(i))+seed(i*3))%1;
   const a=11*p+i*2.4;
   const x=949-145*p*p+(12+64*p)*cos(a);
   const y=321-211*p+21*p*sin(a);
   c.globalAlpha=(.25+.7*surge)*sin(PI*p);
   glow(x,y,1.2+seed(i+6)*4,'#9fffff')
  }
  // Gravity accelerates the droplets below the whale's belly.
  for(let i=1;i<=188;i++){
   const p=(u*(.5+.3*seed(71+i))+seed(i))%1;
   const b=seed(4*i);
   const x=100+586*b-35*p;
   const y=114+186*sin(b*2.18)+304*p*p;
   c.globalAlpha=.84*sin(p*PI);
   c.strokeStyle='#c6f7ff';c.lineWidth=.6+seed(i*7)*1.6;
   c.beginPath();c.moveTo(x,y);c.lineTo(x-.65,y+1+10*p);c.stroke()
  }
  for(let i=1;i<=105;i++){
   const p=(u*.93+seed(i))%1;
   c.globalAlpha=.74*sin(p*PI);
   c.fillStyle='#a5edff';
   c.fillRect(1250*seed(7*i)+20*p,626+91*seed(3*i),18*sin(p*PI),1.4)
  }
  c.globalAlpha=1;
  glow(170,314,95+27*sin(u*2),'#ffc04a65');
  c.restore();
  if(u<2.5){
   const x=-140+648*u,y=520-174*u+41*sin(3*u);
   crane(x,y,1.62-.55*u,.81+.3*sin(2*u),-.2+.15*cos(3*u),.25+.72*sin(7.6*(27+u)))
  }
 }
 function fireKing(u){
  plate(5,1+.48*(1-smooth(u/5.9)),.24,.42);
  c.save();c.globalCompositeOperation='lighter';
  for(let j=1;j<=170;j++){
   const p=(seed(j)+u*(.21+.23*seed(8*j)))%1;
   const x=338+920*p+115*sin(j*22+3*p), y=238-258*p+(seed(j*5)-.5)*465;
   c.globalAlpha=sin(PI*p)*.84;
   glow(x,y,2+seed(j*7)*6,'#ff7813');
   c.fillStyle='#ffbf57';c.fillRect(x,y,1+7*seed(j),1.5)
  }
  c.globalAlpha=.45+.08*sin(u*13);
  glow(790,190,280,'#ff7a1c');c.restore()
 }
 function spring(u){
  const k=1+.16*(1-smooth(u/6)), r=1250*smooth((u-.8)/3.6);
  c.save();c.translate(800,350);c.scale(k,k);c.translate(-800,-350);
  if(r<1250)plate(6,1,0,0);
  if(r>0){
   c.save();
   c.beginPath();c.ellipse(787,509,r,.65*r,0,0,2*PI);c.clip();
   plate(7,1,0,0);c.restore();
   for(let j=1;j<=190;j++){
    const a=j*2.4,d=r*(.94+.12*seed(j));
    glow(787+d*cos(a),509+d*.65*sin(a),7+18*seed(4*j),'#fffbb9cb')
   }
  }
  c.restore();
  for(let j=1;j<=112;j++){
   const p=(u-1.1-seed(j)*2.8)*(.3+.17*seed(8*j));
   if(p<0||p>=1)continue;
   c.save();c.translate(1310*seed(j*5)-260*p,649-660*p+46*sin(p*5+j));
   c.rotate(j+p*5);c.globalAlpha=.88*sin(p*PI);
   c.fillStyle=j%3?'#ffb6bf':'#fff6df';
   c.beginPath();c.ellipse(0,0,3+10*seed(j*4),1+4*Math.abs(cos(10*p+j)),0,0,2*PI);c.fill();c.restore()
  }
 }
 function coronation(u){
  const k=1+.65*smooth(u/5);
  plate(8,k,.56,.06);
  const x=712-5*(k-1), y=141+98*(k-1);
  const flash=smooth(1-Math.abs(u-3.35)/.86);
  glow(x,y,35+155*flash,'#fff9caee');
  c.save();c.translate(x,y);c.scale(1,.039);
  glow(0,0,350*flash+1,'#fff9ee');c.restore()
 }
 function portrait(u){
  const p=smooth((u-1.36)/5.8),k=1+2.67*p;
  plate(9,k,.998,.486);
  glow(1195-83*(k-1),390+40*(k-1),45+40*p,'#fff4bb45')
 }
 function moonrise(u){
  c.fillStyle='#04091c';c.fillRect(0,0,W,H);
  const r=122+u*6, x=640,y=313;
  glow(x,y,r*2.7,'#648dff66');
  for(let j=1;j<330;j++){
   c.fillStyle='rgba(192,219,255,'+(.41+.32*sin(u*1.4+j))+')';
   c.fillRect((j*391.7)%W,(j*j*173.3)%H,1.7,1.7)
  }
  c.save();c.beginPath();c.arc(x,y,r,0,2*PI);c.clip();
  const m=plates[10],d=m.width*.128;
  c.filter='saturate(.33)';
  c.drawImage(m,.875*m.width-d/2,.199*m.height-d/2,d,d,x-r,y-r,2*r,2*r);
  c.restore();
  drawMoonShadow(c,x,y,r+.5,.38*smooth((u-3.6)/4.2))
 }
 function vigil(t){
  if(t<76){moonrise(t-68);return}
  if(t<86){
   const u=t-76;
   // Match each sister to the order in which the moon takes their strength.
   const [x,y,k]=u<2.55?[.047,.55,2.82-.09*u]:
    u<4.8?[.36,.08,2.94-.09*(u-2.55)]:
    [.61,.02,1+1.94*(1-smooth((u-5.55)/4.2))];
   c.save();c.translate(W*x,H*y);c.scale(k,k);c.translate(-W*x,-H*y);
   plate(11,1,0,0);drawMoonShadow(c,1194,36,18.5,.4+.34*smooth(u/9));
   c.restore()
  }else if(t<94){
   const u=t-86;
   const k=1+1.68*(1-smooth((u-.6)/2.4))+.59*smooth((u-3)/5);
   const x=u<3?.024:.55,y=u<3?.96:.28;
   c.save();c.translate(W*x,H*y);c.scale(k,k);c.translate(-W*x,-H*y);
   plate(12,1,0,0);drawMoonShadow(c,196,57,34,.84+.1*smooth(u/7));
   c.restore()
  }else{
   const u=t-94;
   plate(13,1+.42*(1-smooth(u/7)),.55,.22);
   if(u>6){
    const p=unit((u-6)/3.9);
    crane(717+146*p+19*sin(p*PI),424-251*p,.57*(1-p)**2+.045,1.14+.31*p,-.47,.22+.73*sin(p*31))
   }
  }
  for(const cut of [76,78.55,80.8,86,94]){
   c.globalAlpha=smooth(1-Math.abs(t-cut)/(cut===94?.58:.18));
   c.fillStyle='#030719';c.fillRect(0,0,W,H)
  }
 }
 const lines=[[1,3.85,'紙を折り、'],[4.35,7.15,'鶴を飛ばす。'],[7.55,10.3,'それが、私の仕事。'],[10.98,14.7,'誰かの言葉を、誰かに届ける。'],[15.65,19.05,'私には、それしかできないから。'],[25.3,28.5,'この世界には、'],[29.1,33.5,'不思議な力を持つ人たちがいる。'],[40,44,'その力で、人々を導き――'],[49.35,53.36,'やがて、一国の王となる。'],[56.7,60.7,'私の一族も、そう。'],
  [68.45,72.32,'私たち月の一族は、月から力を授かる。'],
  [72.58,75.9,'満月のはずの夜、月が欠け始めた。'],
  [76.32,78.49,'最初に倒れたのは、炎の姉さま。'],
  [78.65,80.78,'次は、水の姉さま。'],
  [80.94,83.17,'そして、花の姉さま。'],
  [83.34,85.97,'私の家族は、無敵だと思っていた。'],
  [86.47,88.5,'なのに……'],
  [89.1,91.6,'「お父さま……？」'],
  [91.85,94.9,'どうして、私だけ……？'],
  [95.4,99.45,'月が消えたら、みんなは……。'],
  [100.05,103.68,'「待ってて。私、月へ行ってくる」']];
 function paint(t){
  c.save();c.scale(canvas.width/W,canvas.height/H);
  c.fillStyle='#10090d';c.fillRect(0,0,W,H);
  if(t>=62&&t<68){
   c.fillStyle='#000';c.fillRect(0,0,W,H);
   c.globalAlpha=smooth((t-62.45)/.8)*smooth((68-t)/.7);
   c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
   c.font='42px "Noto Serif CJK JP","Yu Mincho",serif';
   c.fillText('私は、誰かの言葉を伝えるだけ。',W/2,H/2);
   c.restore();return
  }
  if(t<4.15){
   c.globalAlpha=smooth((t-.32)/.84);
   const k=1.38-.09*t;
   plate(0,k,.5,.38);
   const v=smooth((t-1.1)/1.85);
   glow(640,274+(431-400*v-274)*k,84,'#fff4b4d6');
  }else if(t<10.7){
   release(t-4.15)
  }else if(t<19.4){
   city((t-10.7)/8.7)
  }else if(t<27){
   const u=(t-19.4)/7.6;
   plate(3,1+.42*(1-smooth(u)),.46,.38);
   const x=63+971*u,y=468-310*u-45*sin(u*4.7);
   crane(x,y,1.1*(1-u)**2+.27,.83+.47*sin(u*3),-.24+.16*sin(u*6),.27+.72*sin(t*7.6))
  }else if(t<37)river(t-27)
  else if(t<43)fireKing(t-37)
  else if(t<49)spring(t-43)
  else if(t<54)coronation(t-49)
  else if(t<62)portrait(t-54)
  else vigil(t)
  if(t>53.4){
   c.globalAlpha=smooth(1-Math.abs(t-54)/.6);
   c.fillStyle='#170d0c';c.fillRect(0,0,W,H)
  }
  c.globalAlpha=1;
  for(let j=1;j<=(t<68?42:0);j++){
   const x=(j*357+t*(8+j%9))%W,y=(j*157+H-t*(3+j%8)+12*sin(t+j))%H;
   c.globalAlpha=smooth(t-1)*(.38+.3*sin(t*1.6+j*93));
   glow(x,y,3+j%6,'#fff4b0')
  }
  c.globalAlpha=1;
  const shade=c.createLinearGradient(0,530,0,720);
  shade.addColorStop(0,'#0a061200');shade.addColorStop(1,'#100a19ad');
  c.globalAlpha=1-smooth((t-18.7)/1.6)+smooth(t-24.3)*(1-smooth(t-33.3))+smooth(t-39)*(1-smooth(t-60.6))+smooth(t-68)*(1-smooth(t-103.6));c.fillStyle=shade;c.fillRect(0,530,W,190);
  c.globalAlpha=.92*smooth(1-Math.abs(t-27)/.45);
  c.fillStyle='#d2f9ff';c.fillRect(0,0,W,H);
  for(const [a,b,line] of lines)if(t>a&&t<b){
   c.globalAlpha=smooth((t-a)/.42)*smooth((b-t)/.38);
   c.font='bold 39px "Noto Serif CJK JP","Yu Mincho",serif';c.textAlign='center';
   c.fillStyle='#fff8e4';c.shadowColor='#1d0c07';c.shadowBlur=9;c.shadowOffsetY=2;
   c.fillText(line,640,649);c.fillText(line,640,649);c.shadowBlur=0
  }
  c.globalAlpha=.52*smooth(1-Math.abs(t-10.7)/.36)+.78*smooth(1-Math.abs(t-19.4)/.54)+.68*smooth(1-Math.abs(t-43)/.35)+.52*smooth(1-Math.abs(t-49)/.38);
  c.fillStyle='#fff4d2';c.fillRect(0,0,W,H);
  if(t>=68){
   c.globalAlpha=1-smooth((t-68)/.84);
   c.fillStyle='#000';c.fillRect(0,0,W,H)
  }
  c.restore()
 }
 return {prepare,duration:104,paint}
}

// Both the title screen and the standalone preview use the same clock.
function playMorningFlight(canvas,base,offset,onReady,onEnd,onError){
 const film=MorningFlight(canvas,base);
 const music=new Audio(base+'morning.mp3');
 let stopped=false,ready=false,frameId,elapsed=offset,last=0,stalled=0,silent=false;
 const stop=()=>{
  if(stopped)return;
  stopped=true;cancelAnimationFrame(frameId);
  document.removeEventListener('visibilitychange',visibility);
  music.pause();music.removeAttribute('src');music.load()
 };
 function frame(now){
  if(stopped||document.hidden)return;
  if(music.ended||elapsed>=film.duration){stop();onEnd();return}
  const dt=(now-last)/1000;
  // A stalled media stream can stay paused without raising an error.
  if(!silent){
   stalled=music.currentTime>elapsed?0:stalled+dt;
   if(music.error||stalled>2){silent=true;music.pause()}
  }
  elapsed=silent?elapsed+dt:Math.max(elapsed,music.currentTime);
  const waiting=film.prepare(elapsed);
  if(waiting){
   ready=false;music.pause();
   waiting.then(()=>{
    if(stopped)return;
    film.paint(elapsed);ready=true;visibility()
   }).catch(fail);
   return
  }
  last=now;film.paint(elapsed);
  frameId=requestAnimationFrame(frame)
 }
 function visibility(){
  cancelAnimationFrame(frameId);
  if(document.hidden){music.pause();return}
  if(!ready||stopped)return;
  if(!silent)music.play().catch(()=>{if(!document.hidden)silent=true});
  stalled=0;last=performance.now();frameId=requestAnimationFrame(frame)
 }
 // Unlock mobile audio on the start gesture, before the illustrations decode.
 music.play().catch(()=>{});music.pause();
 document.addEventListener('visibilitychange',visibility);
 function fail(err){if(!stopped){stop();onError(err)}}
 Promise.resolve(film.prepare(offset)).then(()=>{
  if(stopped)return;
  ready=true;music.currentTime=offset;onReady();visibility()
 }).catch(fail);
 return stop
}
