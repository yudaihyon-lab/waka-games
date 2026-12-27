// Feet and painted boundaries share the 1024 x 512 Woodland floor.
const flags=[342,666], foot=430;
const rows=[
 [35,478,554],[52,461,577],[99,410,610],[121,403,621],[149,394,630],
 [154,332,683],[166,190,816],[192,117,902],[236,55,959],
 [276,22,986],[320,57,948],[361,106,900],[396,178,822],
 [421,301,729],[437,393,629],[475,374,643],[482,359,649]
];
export function pass(x,z){
 if(z<35||z>482)return false;
 for(let i=1;i<rows.length;i++){
  const [end,l,r]=rows[i];
  if(z>end)continue;
  const [start,a,b]=rows[i-1],f=(z-start)/(end-start);
  return x>=a+(l-a)*f&&x<=b+(r-b)*f&&!flags.some(u=>Math.hypot((x-u)/14,(z-foot)/9)<1)
 }
 return false
}
// A tread is half as deep as its projection including the riser.
// Snap the feet gently onto each tread, leaving combat distances unchanged.
export function stepOffset(z){
 if(z<=102||z>=152)return 0;
 const f=((152-z)/12.5)%1;
 return (f-Math.min(1,f*2))*8
}
export function setup(area){
 area.props=[];
 area.zoom=1.58;
 area.cameraAnchor=.5;
 area.sheet='entry';
 area.walkable=pass;
 area.landing=from=>({x:512,z:from===2?113:403});
 area.crossing=({z},dx,dz)=>area.gates.find(g=>g.dir==='N'?z<52&&dz<-.2:z>458&&dz>.2);
 return area
}
export function create(mk){
 // Cut the pole and each ribbon from the approved painted pennant once.
 function cut(src,w,h,path,blur=0){
  const cv=mk(w,h),g=cv.getContext('2d');
  if(path)g.clip(new Path2D(path),"evenodd");
  if(blur)g.filter='blur('+blur+'px)';
  g.drawImage(src,0,0,w,h);
  return cv
 }
 let pole,cloth,leaves,edge,far;
 function prepare(A){
  pole=cut(A.pennant,200,220,'M65 33 A9 9 0 1 1 74 33 L80 36 80 80 76 86 78 143 81 148 77 153 78 189 65 196 63 151 26 165 22 190 15 191 57 90 56 82 63 77 63 40 59 36Z M62 103 L39 156 62 146Z');
  cloth=cut(A.pennant,200,220,'M79 40 C99 42 99 55 120 51 S147 57 158 63 Q181 65 182 73 C167 65 160 79 145 66 S115 70 104 67 Q93 66 81 59Z M81 60 Q104 75 118 70 C152 59 144 87 161 89 Q170 94 170 101 C155 91 150 107 137 91 Q125 83 109 89 Q98 90 80 79Z');
  leaves=cut(A.entryLeaves,584,309,null,7);
  edge=mk(640,360);
  const g=edge.getContext('2d'),v=g.createRadialGradient(320,174,130,320,174,390);
  v.addColorStop(0,'#091b2200');v.addColorStop(1,'#09122499');g.fillStyle=v;g.fillRect(0,0,640,360);
  far=mk(1024,110);
  const b=far.getContext('2d');
  b.filter='blur(2px)';b.drawImage(A.entry,-10,-5,1044,522);
  b.globalCompositeOperation='destination-in';
  const mask=b.createLinearGradient(0,30,0,107);
  mask.addColorStop(0,'black');mask.addColorStop(1,'transparent');
  b.fillStyle=mask;b.fillRect(0,0,1024,110)
 }
 function flag(c,x,t){
  c.save();c.translate(x,foot);
  c.fillStyle='#36250f52';c.beginPath();c.ellipse(8,-1,22,4,-.08,0,Math.PI*2);c.fill();
  c.scale(.64,.58);c.translate(-69,-192);
  c.drawImage(pole,0,0);
  for(let i=79;i<183;i+=4){
   const u=(i-79)/104,wind=t*5-u*6+x*.022;
   c.drawImage(cloth,i,37,4,68,i,37+u*(6*Math.sin(wind)+3*Math.sin(t*2)),4.55,68)
  }
  c.restore()
 }
 function ground(c,A,layers,view,t,sky){
  if(!pole)prepare(A);
  c.drawImage(A.entry,0,0,1024,512);
  c.drawImage(far,(view.left-107)*.052,0);
  for(const x of flags)layers.push({z:foot,render:()=>flag(c,x,t)});
  if(sky.day>.03){
   c.save();c.globalCompositeOperation='screen';
   c.transform(1,0,.63,1,Math.sin(t*.38)*15,0);
   for(const [x,w] of [[10,105],[99,35],[365,110],[677,55]]){
    const g=c.createLinearGradient(x-w,0,x+w,0);
    g.addColorStop(0,'#ffe68200');g.addColorStop(.5,'#ffe298');g.addColorStop(1,'#fff2bc00');
    c.fillStyle=g;c.globalAlpha=(.13+.055*Math.sin(t*.7+x))*sky.day;c.fillRect(x-w,0,2*w,512)
   }
   c.restore()
  }
 }
 function front(c,A,{left,top},t,sky,lite){
  const dx=left-107;
  c.save();
  for(let i=0;i<(lite?8:20);i++){
   const a=(t*.103+i*.317)%1;
   c.save();c.translate((i*337+1200+85*a+20*Math.sin(t+i)-left*1.71)%1480-90,a*812-top*.4);
   c.globalAlpha=Math.sin(a*Math.PI)*.9;c.rotate(a*15+i);c.scale(1,Math.sin(t*3+i)*.72);
   c.beginPath();c.ellipse(0,0,8,4,0,0,Math.PI*2);c.clip();
   c.drawImage(A.entryLeaves,103,28,31,19,-8,-4,16,8);
   c.restore()
  }
  for(const s of [-1,1]){
   c.save();c.translate(640+s*682-dx*.57,720+(50-top)*.75);c.scale(-s,1);
   c.drawImage(leaves,-251,-113,510,270);
   c.restore()
  }
  c.restore()
 }
 return {ground,front,stepOffset,edge:c=>c.drawImage(edge,0,0,1280,720)}
}
