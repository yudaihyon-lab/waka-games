// Feet and painted boundaries share the 1024 x 512 Woodland floor.
const flags=[342,666], foot=430;
const rows=[
 [35,478,554],[52,461,577],[99,410,610],[121,403,621],[149,394,630],
 [154,332,683],[166,190,816],[192,117,902],[236,55,959],
 [276,22,986],[320,57,948],[361,106,900],[396,178,822],
 [421,301,729],[437,393,629],[475,374,643],[482,359,649]
];
function inside(rows,x,z,project=false){
 if(z<rows[0][0])return false;
 for(let i=1;i<rows.length;i++){
  const [end,l,r]=rows[i];
  if(z>end)continue;
  const [start,a,b]=rows[i-1],f=(z-start)/(end-start);
  const left=a+(l-a)*f,right=b+(r-b)*f;
  return project?Math.max(left,Math.min(right,x)):x>=left&&x<=right
 }
 return false
}
// Each row follows the painted banks. The west spur joins at the mushroom patch.
const gladeRows=[
 [80,412,465],[97,390,450],[116,409,488],[132,369,616],[152,299,563],
 [180,234,493],[204,183,468],[220,152,511],[242,133,600],[262,157,659],
 [290,128,650],[315,111,706],[351,124,781],[374,149,848],[396,178,787],
 [425,245,743],[452,350,679],[476,450,584],[494,452,581]
];
const spur=[[202,12,15],[217,12,85],[230,12,205],[248,68,228],[269,137,205]];
const springLeaves=[
 [780,165,735,296,2.8,1.2,'#ffdd66','#bf7316'],
 [916,200,816,320,3.1,8.5,'#e0ea64','#a78919']
];
// A tread is half as deep as its projection including the riser.
// Snap the feet gently onto each tread, leaving combat distances unchanged.
export function stepOffset(z){
 if(z<=102||z>=152)return 0;
 const f=((152-z)/12.5)%1;
 return (f-Math.min(1,f*2))*8
}

// Portal tuple: crossing threshold, landing x,z and gate marker x,z.
// Destination ids stay in Woodland's map graph.
export const layouts={
 1:{sheet:'entry',image:'clearing',paths:[rows],flags,stepOffset,
    exits:{N:[52,512,113,512,43],S:[458,512,403,512,475]}},
 2:{sheet:'glade',image:'glade',paths:[gladeRows,spur],
    exits:{N:[98,438,144,433,89],W:[32,110,234,23,221],S:[478,515,418,515,483]},
    spawns:[[353,220],[617,287],[484,310]],
    water:{outline:'M669 282 Q741 245 839 276 L956 312 Q957 348 833 362 Q789 360 758 327 Q665 309 669 282Z',
     bounds:[654,258,324,108],foliage:springLeaves,
     falls:[[910,187,14,17],[864,216,31,20],[822,247,38,21]]}},
 3:{sheet:'mushroomGrove',image:'mushroom',shared:['rootTraps'],
    paths:[[[203,484,638],[219,385,740],[240,390,856],[254,307,895],
     [274,239,830],[307,148,785],[345,65,757],[373,72,784],
     [410,163,716],[445,216,590],[478,306,492]],
     [[211,985,1012],[228,790,1012],[241,759,1012],[253,736,914],[277,773,811]]],
    exits:{E:[990,886,238,1001,230]},
    spawns:[[397,321],[645,287],[513,396]],
    objects:[{x:333,z:242,width:112}],
    lights:[[95,269,43],[513,171,35],[910,338,52],[984,186,38]]},
 4:{sheet:'beastDen',image:'den',shared:['rootTraps'],
    paths:[[[219,206,390],[230,117,449],[243,102,513],[258,82,681],
     [272,104,778],[292,152,829],[321,182,878],[349,281,943],
     [378,391,972],[411,501,893],[442,666,830],[455,737,795]],
     [[215,12,65],[225,12,183],[241,12,198],[256,60,164],[267,96,143]]],
    exits:{W:[34,134,239,23,232]},
    spawns:[[419,289],[674,321],[509,367]],
    objects:[{x:783,z:267,width:96}]},
 5:{sheet:'ruins',image:'ruins',portal:{image:'bridgeVista',dir:'N',stop:154,
      path:'M524 132 L530 72 Q531 31 575 21 Q618 20 641 63 L649 132Z',bounds:[470,18,231,116]},
    paths:[[[95,551,616],[134,536,639],[150,486,682],[170,458,708],
      [178,252,744],[195,200,804],[216,143,880],[245,103,954],
      [270,94,963],[298,143,922],[327,232,882],[352,290,811],
      [392,369,725],[430,419,635],[458,419,596],[496,404,617]],
      [[163,969,1012],[180,925,1012],[208,875,944],[234,834,918],[243,843,904]]],
    exits:{S:[477,510,415,510,486],E:[990,914,197,1000,177],N:[127,584,184,584,111]},
    objects:[
     {x:313,z:278,mask:'M259 280 L282 237 Q288 205 324 206 L345 220 L348 266 L370 280Z'},
     {x:716,z:278,mask:'M665 280 L690 258 L697 217 Q720 193 746 224 L759 265 L776 280Z'}],
    waves:[['slime','frog','acorn','mushroom','slime','frog','acorn','mushroom'],
           ['acorn','slime','mushroom','frog','golem','acorn','frog','slime','mushroom','golem']],
    positions:[[457,210],[623,350],[779,220],[213,320],[610,202],[477,387],
               [843,288],[207,218],[515,296],[371,365]]},
 6:{sheet:'forestBridge',image:'forestBridge',rails:true,canopy:true,
    water:{
     // The river bends around two islands. Only this channel uses the fishing ripples.
     outline:'M815 205 L847 202 Q835 220 783 225 Q794 237 826 237 L785 252 Q823 268 778 288 Q722 299 783 325 L755 324 Q724 313 715 293 Q683 269 735 255 L769 242 Q721 216 815 205Z M725 276 Q747 251 783 273 Q763 282 725 276Z',
     bounds:[684,200,176,132],
     // Keep both suspension ropes, foliage, rainbow ledge and rocks outside the flow.
     mask:'M169 1 Q245 20 239 132 L208 110 L163 110 L159 83 L134 83 L146 112 Q252 106 269 236 L230 210 L209 208 Q265 269 247 333 L215 360 L208 389 L257 331 L292 334 L300 359 Q410 301 439 235 L449 137 L399 112 L367 32 L334 14 L295 7 L340 69 L255 0Z M4 258 Q125 267 136 419 L162 399 L208 397 Q188 267 34 234Z M700 202 L889 143 L902 171 L819 189 L838 207 L860 211 L828 245 L788 255 L809 282 L763 304 L800 332 L751 337 L710 302 L685 273 L725 243Z M735 94 L762 93 L758 166 L739 179Z M965 237 L999 222 L960 309 L944 309Z',
     currents:[
      ['M180 4 Q269 25 291 152 T316 346',55,215,24],
      ['M246 8 Q339 56 365 322',57,251,26],
      ['M317 10 Q392 45 411 264',34,202,14],
      ['M158 115 Q271 118 292 343',48,195,20],
      ['M47 249 Q122 268 153 402',64,178,22],
      ['M749 93 Q755 110 746 167',12,65,6],
      ['M991 231 Q971 247 953 304',12,79,6],
      ['M880 156 Q785 168 832 191 T778 221 Q738 226 784 238 Q820 243 738 260 Q686 271 731 298 Q752 314 778 327',13,69,10],
      ['M753 259 Q822 274 760 284 T763 319',7,64,5]],
     spray:[[315,329,138,97],[149,389,99,67],[254,158,61,40]]},
    perspective:[60,460,.48,1.18],
    paths:[[[43,503,528],[89,502,529],[145,497,534],[198,488,544],
     [241,478,555],[286,463,570],[331,443,590],[378,416,616],
     [427,381,648],[475,344,686],[501,322,709]]],
    exits:{S:[477,514,422,514,488],N:[70,515,116,515,55]}},
 7:{sheet:'lostWoods',image:'lostWoods',canopy:true,
    // North arch, open floor and the bridge deck. The second strip bends west between the flowers.
    paths:[[[86,505,550],[99,505,553],[115,502,581],[130,473,568],
     [145,391,611],[159,295,705],[183,235,760],[205,198,784],
     [225,168,779],[246,146,784],[272,176,828],[295,187,808],
     [325,151,785],[349,204,818],[372,260,821],[392,331,752],
     [404,443,568],[424,453,560],[462,438,575],[503,412,595]],
     [[192,12,38],[204,12,79],[219,12,109],[229,15,212],
      [244,69,233],[259,139,223],[269,180,217]]],
    exits:{S:[480,509,435,509,492],W:[32,114,239,20,210],N:[96,538,131,535,89]},
    spawns:[[320,247],[612,310],[692,204],[418,179]]},
 8:{sheet:'fairySpring',image:'fairySpring',canopy:true,
    paths:[[[119,498,685],[138,300,769],[164,295,823],[196,355,844],
     [220,391,909],[249,414,876],[264,344,856],[280,343,893],
     [297,409,867],[339,367,851],[376,346,788],[413,320,728],[454,508,635]],
     [[199,1000,1024],[221,846,1024],[245,833,1024],[264,835,933],[280,843,881]]],
    exits:{E:[992,924,232,1003,230]},objects:[{x:368,z:272}],
    water:{outline:'M92 271 L146 220 Q236 207 330 253 Q314 278 336 302 L301 329 L239 361 L162 370 L114 345 L78 339 L103 311Z M238 266 L257 282 L278 261 L259 268 L253 256Z',
     bounds:[73,209,266,166],falls:[[151,164,8,61]]}},
 9:{sheet:'ancientTree',image:'ancientTree',canopy:true,
    paths:[[[95,492,540],[126,475,553],[141,327,720],[158,220,804],
     [194,116,907],[232,73,953],[280,58,979],[324,99,940],
     [374,163,888],[414,276,773],[440,423,617],[459,465,586],[502,432,613]]],
    exits:{S:[480,512,415,512,490],N:[111,512,160,512,102]}}
};
function walkable(layout,x,z){
 return layout.paths.some(path=>inside(path,x,z))&&
  !layout.flags?.some(u=>Math.hypot((x-u)/14,(z-foot)/9)<1)
}
export const pass=(x,z)=>walkable(layouts[1],x,z);
const outward={N:(p,x,z,n)=>z<-.2&&p.z<n,S:(p,x,z,n)=>z>.2&&p.z>n,
 W:(p,x,z,n)=>x<-.2&&p.x<n,E:(p,x,z,n)=>x>.2&&p.x>n};
// Only the last defeat commits a stone. Retreats keep the active group in the visited area.
function attachWaves(area,layout){
 area.pack=[];
 area.activeStone=null;
 const near=area.near;
 area.near=p=>area.activeStone?undefined:near(p);
 area.startWave=stone=>{
  if(area.activeStone||stone.used||!area.objects.includes(stone))return [];
  area.activeStone=stone;
  const wave=area.objects.filter(o=>o.used).length;
  return layout.waves[wave].map((kind,i)=>{
   const [x,z]=layout.positions[i];
   return {kind,x:stone===area.objects[0]?x:1024-x,z,forestId:area.id+'-wave'+wave+'-'+i}
  })
 };
 area.finishWave=enemies=>{
  if(!area.activeStone||enemies.some(e=>e.hp>0))return;
  const stone=area.activeStone;
  area.activeStone=null;
  stone.used=true;
  return stone
 }
}
export function setup(area){
 const layout=layouts[area.id];
 if(!layout||area.study)return area;
 const {exits,spawns}=layout;
 Object.assign(area,{study:layout,sheet:layout.sheet,props:[],zoom:1.76,cameraAnchor:.5});
 layout.objects?.forEach((item,i)=>Object.assign(area.objects[i],item));
 if(layout.rails)area.slideX=(x,z)=>inside(layout.paths[0],x,z,true);
 if(layout.waves)attachWaves(area,layout);
 if(spawns)area.pack=area.pack.map(([kind],i)=>[kind,...spawns[i]]);
 for(const g of area.gates){
  const [,,,x,z]=exits[g.dir];Object.assign(g,{x,z})
 }
 const portal=layout.portal;
 area.walkable=(x,z)=>walkable(layout,x,z)&&
  !(portal&&area.sealed()&&z<portal.stop)&&
  !area.objects?.some(o=>o.type==='chest'&&Math.abs(x-o.x)<(o.width||67)*.36&&Math.abs(z-o.z+4)<17)&&
  !layout.objects?.some(o=>o.mask&&Math.hypot((x-o.x)/47,(z-o.z)/17)<1);
 area.landing=from=>{
  const gate=area.gates.find(g=>g.to===from);
  const [,x,z]=exits[gate.dir];return {x,z}
 };
 area.crossing=(p,dx,dz)=>area.gates.find(g=>!(portal?.dir===g.dir&&area.sealed())&&outward[g.dir](p,dx,dz,exits[g.dir][0]));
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
 const pools=new Map();
 let pole,cloth,leaves,edge,far;
 function prepare(A){
  if(A.pennant&&!pole){
  pole=cut(A.pennant,200,220,'M65 33 A9 9 0 1 1 74 33 L80 36 80 80 76 86 78 143 81 148 77 153 78 189 65 196 63 151 26 165 22 190 15 191 57 90 56 82 63 77 63 40 59 36Z M62 103 L39 156 62 146Z');
  cloth=cut(A.pennant,200,220,'M79 40 C99 42 99 55 120 51 S147 57 158 63 Q181 65 182 73 C167 65 160 79 145 66 S115 70 104 67 Q93 66 81 59Z M81 60 Q104 75 118 70 C152 59 144 87 161 89 Q170 94 170 101 C155 91 150 107 137 91 Q125 83 109 89 Q98 90 80 79Z');
  }
  if(leaves)return;
  leaves=cut(A.entryLeaves,584,309,null,7);
  edge=mk(640,360);
  const g=edge.getContext('2d'),v=g.createRadialGradient(320,174,130,320,174,390);
  v.addColorStop(0,'#091b2200');v.addColorStop(1,'#09122499');g.fillStyle=v;g.fillRect(0,0,640,360);
 }
 function distance(img){
  far=mk(1024,110);
  const b=far.getContext('2d');
  b.filter='blur(2px)';b.drawImage(img,-10,-5,1044,522);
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
 let last;
 function ground(c,A,layers,view,t,sky,layout,lite,area){
  const {sheet,water}=layout;
  const img=A[sheet];
  if(last!==sheet){prepare(A);distance(img);last=sheet}
  c.drawImage(img,0,0,1024,512);
  c.drawImage(far,(view.left-107)*.052,0);
  const portal=layout.portal;
  if(portal&&!area.sealed()){
   c.save();
   c.clip(portal.clip??=new Path2D(portal.path));
   c.drawImage(A[portal.image],...portal.bounds);
   c.restore()
  }
  for(const o of area.objects)if(o.mask)layers.push({z:o.z,render(){
   c.save();c.clip(o.clip??=new Path2D(o.mask));
   c.drawImage(img,0,0,1024,512);
   if(o.used||area.activeStone===o){
    const z=o.z-46,g=c.createRadialGradient(o.x,z,1,o.x,z,35);
    g.addColorStop(0,o.used?'#77fffadd':'#ffad32dd');g.addColorStop(1,'transparent');
    c.globalCompositeOperation='screen';c.globalAlpha=.82+.18*Math.sin(t*5);
    c.fillStyle=g;c.fillRect(o.x-35,z-35,70,70)
   }
   c.restore()
  }});
  if(water){
   if(!pools.has(sheet))pools.set(sheet,RiverFishing.preparePool(water));
   RiverFishing.pool(c,img,t,pools.get(sheet),lite)
  }
  if(layout.flags)for(const x of layout.flags)layers.push({z:foot,render:()=>flag(c,x,t)});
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
 function front(c,A,{left,top},t,sky,lite,layout){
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
  if(layout.canopy){
   for(const side of [-1,1]){
    c.save();c.translate(640+side*612-dx*.68,-73-top*.6);
    c.scale(-side,-1);c.rotate(.14+.014*Math.sin(t*.8+side));
    c.drawImage(leaves,-246,-227,529,273);
    c.restore()
   }
  }
  for(const s of [-1,1]){
   c.save();c.translate(640+s*682-dx*.57,720+(50-top)*.75);c.scale(-s,1);
   c.drawImage(leaves,-251,-113,510,270);
   c.restore()
  }
  c.restore()
 }
 return {ground,front,edge:c=>c.drawImage(edge,0,0,1280,720)}
}
