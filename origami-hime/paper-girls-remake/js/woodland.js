// One expedition owns the whole graph. 0 and 10 are its only outside links.
const Woodland=(()=>{
 const names=[null,'森の入口','木漏れ日の広場','キノコの森','獣の巣','苔むす遺跡','滝の吊り橋','迷いの森','妖精の泉','古樹の奥地'];
 const links=[null,{S:0,N:2},{S:1,W:3,N:5},{E:2},{W:5},{S:2,E:4,N:6},{S:5,N:7},{S:6,W:8,N:9},{E:7},{S:7,N:10}];
 const packs=[null,
  [['slime',390,238],['slime',655,175]],
  [['acorn',353,220],['frog',633,189],['slime',484,310]],
  [['mushroom',435,205],['mushroom',625,316],['slime',546,150]],
  [['golem',540,272],['golem',699,185],['frog',369,337]],
  [['acorn',387,228],['slime',580,174],['frog',706,328]],
  [],[['crane',321,226],['frog',603,313],['acorn',635,167],['mushroom',470,148]],
  [],[['boss',512,202]]
 ];
 // Sprite indices 0..5 use forest-props. 6 is the overgrown stone stele.
 const scenery=[null,
  [[0,302,278,156],[3,683,311,109],[1,366,390,85],[5,735,199,62]],
  [[0,593,296,174],[3,332,314,110],[2,267,158,68],[1,695,370,112]],
  [[2,303,287,135],[2,667,190,98],[3,486,381,119],[1,749,343,88]],
  [[3,309,183,129],[0,629,393,168],[1,787,314,96]],
  [[6,306,242,52],[6,731,243,52],[1,361,385,93],[5,681,146,66]],
  [],[[0,388,299,176],[0,710,328,164],[3,581,232,100],[2,242,364,87],[1,656,390,124]],
  [[5,366,340,106],[0,646,216,157],[1,764,371,126],[5,456,153,73]],
  [[1,283,343,99],[1,727,334,114],[5,620,398,65]]
 ];
 function area(id){
  const gates=Object.entries(links[id]).map(([dir,to])=>{
   const [x,z]=({N:[id===7?530:512,43],S:[512,475],W:[38,256],E:[982,id===5?225:250]})[dir];
   return {x,z,dir,to,gate:true}
  });
  const props=scenery[id].map(([key,x,z,w])=>({key,x,z,w:key===1?Math.round(w*.54):w}));
  const objects=[];
  if(id===3||id===4)objects.push({x:id===3?368:769,z:247,name:'宝箱を開く',type:'chest'});
  if(id===5)for(const {x,z} of props.slice(0,2))objects.push({x,z,name:'石碑に触れる',type:'stone'});
  if(id===8)objects.push({x:314,z:242,name:'泉に触れる',type:'spring'});
  // A flat base plus rounded ends keeps feet off wide logs and narrow posts
  // while leaving room to pass behind the canopy.
  const bases=props.map(({key,x,z,w})=>({
   x,z:z-4,half:w*[.39,.34,.32,.45,.4,.33,.37][key],depth:key===3?18:14
  }));
  for(const o of objects)if(o.type==='chest')bases.push({x:o.x,z:o.z-4,half:24,depth:17});
  const sealed=()=>id===5&&objects.some(o=>!o.used);
  function near(p){
   const close=(s,r)=>Math.hypot(s.x-p.x,s.z-p.z)<r;
   return objects.find(o=>!o.used&&close(o,72))||gates.find(g=>close(g,56))
  }
  function walkable(x,z){
   if(x<24||x>1000||z<35||z>482)return false;
   if(id===6)return x>=452&&x<=572;
   if(sealed()&&z<98&&Math.abs(x-512)<80)return false;
   // The two pennants are baked into the entrance art. Narrow the path
   // before their tops so nobody appears to stand on the flags.
   if(id===1&&z>348&&Math.abs(x-512)>45+Math.max(0,373-z)*10)return false;
   for(const b of bases){
    const dx=Math.max(0,Math.abs(x-b.x)-b.half);
    if((dx/13)**2+((z-b.z)/b.depth)**2<1)return false
   }
   if(id===8&&x<287||id===2&&x>760||id===4&&x>819)return false;
   return ((x-512)/399)**2+((z-257)/175)**2<=1||gates.some(g=>
    g.dir==='N'||g.dir==='S'?Math.abs(x-g.x)<46&&((z<256)===(g.dir==='N')):
    Math.abs(z-g.z)<32&&((x<512)===(g.dir==='W')))
  }
  function crossing(p,dx,dz){
   const g=near(p);
   if(!g?.gate||g.dir==='N'&&sealed())return;
   if(g.dir==='N'&&p.z<52&&dz<-.2||g.dir==='S'&&p.z>458&&dz>.2||
      g.dir==='E'&&p.x>972&&dx>.2||g.dir==='W'&&p.x<51&&dx<-.2)return g
  }
  function landing(from){
   const {x,z,dir}=gates.find(g=>g.to===from);
   return {x:x+(dir==='W'?103:dir==='E'?-103:0),z:z+(dir==='N'?99:dir==='S'?-94:0)}
  }
  return {id,name:names[id],gates,props,objects,near,crossing,walkable,landing,sealed,pack:packs[id],
   sheet:Math.floor((id-1)/3),monsters:null,drops:[],time:0}
 }
 // Coordinates follow the 768 x 384 reference for the third panel of woodland1.
 // The two banks, rock islands, ropes and deck stay in the stationary layer.
 let channels,islands;
 function waterMask(){
  if(channels)return channels;
  channels=new Path2D();
  for(const points of [
   [[134,91],[157,42],[191,56],[229,42],[271,45],[302,33],[302,196],[293,343],[263,365],[218,320],[150,342],[121,282],[91,266],[128,211],[104,164]],
   [[468,40],[521,20],[549,61],[618,96],[666,72],[667,100],[721,140],[768,146],[768,235],[709,269],[672,267],[619,310],[580,319],[528,356],[479,345],[469,222]]
  ]){
   points.forEach(([x,z],i)=>i?channels.lineTo(x,z):channels.moveTo(x,z));channels.closePath()
  }
  islands=new Path2D();islands.rect(0,0,768,384);
  for(const [x,z,r,h] of [[158,84,20,14],[218,128,22,20],[222,238,28,21],[196,335,27,18],[517,122,24,17],[525,202,29,24],[576,309,29,17],[685,276,43,26],[756,171,35,23]]){
   islands.moveTo(x+r,z);islands.ellipse(x,z,r,h,0,0,Math.PI*2);islands.closePath()
  }
  return channels
 }
 function river(c,image,time,left,top){
  const start=Math.max(4,Math.floor(top/3)*3),end=Math.min(506,top+335);
  c.save();c.scale(4/3,4/3);c.clip(waterMask());c.clip(islands,'evenodd');c.scale(.75,.75);
  for(const [lo,hi] of [[115,406],[617,1024]]){
   const x=Math.max(lo,Math.floor(left)),w=Math.min(hi,left+590)-x;
   if(w>0)RiverFishing.bands(c,image,time,x,w,start,end,1027,506/512)
  }
  c.lineCap='round';c.lineWidth=1.3;c.strokeStyle='#e4ffff';
  for(let i=0;i<165;i++){
   const x=(i*317+time*29)%1024,z=i*139%512;
   if(x<left||x>left+590||z<top||z>top+335)continue;
   const k=Math.max(0,Math.sin(i*13+time*2.6));
   if(!k)continue;
   c.globalAlpha=.7*k;c.beginPath();c.moveTo(x,z);c.lineTo(x+8*k,z+1.8*k);c.stroke()
  }
  c.restore();
 }
 // Small transparent overlay in world coordinates, refreshed only near the spring.
 function canvas(w,h){
  const image=document.createElement('canvas');
  image.width=w;image.height=h;return image
 }
 let springFrame,waterfall,pool,springTick=-1;
 function spring(c,image,time,lite){
  if(!springFrame){
   springFrame=canvas(264,360);
   waterfall=new Path2D('M29 49 Q65 66 83 78 Q96 97 101 197 L96 207 L61 211 Q57 128 50 91 Z');
   pool=new Path2D('M21 250 L52 221 L79 203 L132 185 L182 187 L224 202 Q263 227 255 270 L211 319 L151 346 L74 333 L32 302 Z');
   // Keep the painted butterfly still above the moving water.
   pool.moveTo(78,271);pool.ellipse(58,271,20,18,0,0,Math.PI*2);pool.closePath()
  }
  const fps=lite?18:30,tick=Math.floor(time*fps);
  if(tick!==springTick){
   springTick=tick;
   const g=springFrame.getContext('2d'),t=tick/fps;
   g.clearRect(0,0,264,360);
   g.save();g.clip(pool,'evenodd');
   RiverFishing.bands(g,image,t,16,248,182,348,515,506/512);
   g.strokeStyle='#edffff';
   for(let i=0;i<4;i++){
    const u=(t*.37+i*.25)%1;
    g.globalAlpha=.65*(1-u);
    g.lineWidth=1.8-u;
    g.beginPath();g.ellipse(88,206,17+u*137,6+u*64,-.16,.02,Math.PI+.42);g.stroke()
   }
   g.restore();
   g.save();g.clip(waterfall);
   g.lineCap='round';g.strokeStyle='#e2ffff';
   for(let i=0;i<22;i++){
    const u=(i*.619+t*(.83+.06*(i%5)))%1;
    const v=Math.min(1,u+.08+.021*(i%4)),offset=(i*17%43)-21;
    g.lineWidth=1+i%3;g.globalAlpha=.28+.22*Math.sin(i+u*7);
    g.beginPath();g.moveTo(44+offset+39*Math.sqrt(u),53+156*u*u);
    g.lineTo(44+offset+39*Math.sqrt(v),53+156*v*v);g.stroke()
   }
   g.restore();
   g.fillStyle='#eaffffe6';g.beginPath();
   for(let i=0;i<26;i++){
    const u=(i*.38+t*1.6)%1,x=82+(i*29%59-29)*(.6+u),z=203+i%8-(57+i%5*12)*u*(1-u);
    const r=2.2*(1-u);
    g.moveTo(x+r,z);g.arc(x,z,r,0,Math.PI*2)
   }
   g.fill()
  }
  c.drawImage(springFrame,0,0)
 }
 // Reuse one feathered texture. Drift is independent of the camera and game clock.
 let mist;
 function haze(c,id,t,sky,left,top,lite){
  if(!mist){
   mist=canvas(256,72);
   const g=mist.getContext('2d');
   for(let i=0;i<19;i++){
    const x=42+i*9.5,y=36+7*Math.sin(i*1.43),r=19+8*Math.sin(i*2.3);
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'#e0f6ff84');grad.addColorStop(1,'#c3e9ff00');
    g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
   }
  }
  const morning=Math.max(0,1-Math.abs(sky.hour-6.5)/2.5);
  const density=(id===7 ? .29 : (id===8||id===6) ? .18 : .115)+morning*.12;
  for(let i=0;i<(lite?4:6);i++){
   const w=810+(i%3)*90;
   const x=((i*583+id*257+t*(14+i*3)-left*.48+2400)%2400)-w;
   const y=(i%2?517:13)+(i%3)*27+38*Math.sin(.25*t+i*4)-top*.28;
   if(x>1280||x+w<0)continue;
   c.globalAlpha=density*(.83+.17*Math.sin(i+t*.34));
   c.drawImage(mist,x,y,w,172+42*(i%2))
  }
 }
 function draw(c,A,area,view,p,actors,paint,t,sky,landLight,lite){
  const {id,props,objects,time}=area,{left,top}=view;
  c.save();c.scale(RootVault.zoom,RootVault.zoom);c.translate(-left,-top);
  c.drawImage(A['woodland'+area.sheet],0,(id-1)%3*512+3,1024,506,0,0,1024,512);
  const glow=(x,z,r,color)=>{
   const g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
   c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
  };
  if(id===8&&left<264)spring(c,A.woodland2,time,lite);
  if(id===6)river(c,A.woodland1,time,left,top);
  const layers=[...actors];
  function layer(x,z,w,h,image,sx,sy,sw,sh,inset=5){
   if(x+w/2<left||x-w/2>left+590||z<top||z-h>top+335)return;
   c.save();c.fillStyle='#36230f44';c.beginPath();c.ellipse(x,z,w*.38,w*.085,0,0,Math.PI*2);c.fill();c.restore();
   layers.push({z,render(){
    c.drawImage(image,sx,sy,sw,sh,x-w/2,z-h+inset,w,h)
   }})
  }
  for(const {key,x,z,w} of props){
   if(key===6)layer(x,z,w,117,A.vaultProps,679,43,185,445);
   else{
    const h=[379,371,369,310,350,350][key];
    layer(x,z,w,w*h/384,A.props,key%3*384,Math.floor(key/3)*384,384,h)
   }
  }
  if(area.sealed())layer(512,97,114,108,A.rootTraps,0,0,512,512);
  for(const o of objects){
   if(o.type==='chest'){
    // The closed and open sprites have different transparent bottom margins.
    const bottom=o.used?419:400;
    layer(o.x,o.z,67,67*bottom/512,A.rootTraps,o.used?512:0,512,512,bottom,2)
   }
   if(o.type==='spring'||o.type==='stone'&&o.used)glow(o.x,o.z-7,58,'#72ffedcc')
  }
  for(const o of layers.sort((a,b)=>a.z-b.z))o.render?o.render():paint(o);
  c.restore();
  landLight(0);
  c.save();c.globalCompositeOperation='screen';
  const night=1-sky.day;
  if(night>.01){
   c.globalAlpha=night;
   c.save();c.scale(RootVault.zoom,RootVault.zoom);c.translate(-left,-top);
   glow(p.x,p.z-25,103,'#ffd38b59');
   glow(p.x,p.z-7,54,'#ffcf7730');
   for(const o of props)if(o.key===2)glow(o.x,o.z-o.w*.6,o.w*.55,'#ff894577');
   c.restore()
  }
  for(let i=0;i<(lite?14:24);i++){
   const x=((i*173+22*Math.sin(i+t*.55)-left*.55+1280)%1280),y=(i*73+19*Math.cos(i+t*.8)-top*.6+720)%720;
   c.globalAlpha=(.55+.41*Math.sin(i+t*1.6))*(1-.52*sky.day);
   glow(x,y,sky.day>.6?3:9,id===8?'#87ffff':'#fff79b')
  }
  haze(c,id,t,sky,left,top,lite);
  c.restore();
 }
 return {area,draw}
})();
