const TreeKingdom=(()=>{
 // World coordinates are pixels of the 1024 × 1536 painting.
 const paths=[
  [[514,1474,105],[513,1390,99],[510,1335,80],[464,1270,55],[473,1220,39],[523,1171,31],[536,1134,29],[504,1086,28],[511,1046,28],[579,979,32],[583,945,35],[551,912,34],[491,872,39],[493,771,79],[500,687,35],[480,612,29],[449,577,29],[466,538,25],[541,488,27],[547,458,24],[493,399,21],[500,375,21],[578,326,22],[583,289,24],[538,235,26],[513,182,39]],
  [[510,1335,60],[618,1334,39],[664,1295,29],[724,1264,21],[794,1238,26]],
  [[278,770,30],[363,767,61],[493,771,75],[616,766,63],[698,766,32]],
  [[297,174,20],[413,177,38],[513,182,39],[633,174,34],[717,178,18]]
 ].map(path=>path.map(([x,z,r])=>({x,z,r})));
 // The rope, lamp posts and deck are part of the painting on every span.
 const bridges=[
  {left:173,right:470,start:1090,end:1086,sag:15,ropes:[194,214,234,254,276,299,321,343,364,385,407,428,448]},
  {left:524,right:846,start:612,end:608,sag:14,ropes:[552,574,596,620,643,665,688,709,729,749,770,790,812,832]},
  {left:178,right:462,start:399,end:400,sag:17,ropes:[199,221,242,264,286,308,331,354,375,387,406,426,446]}
 ];
 function deck(span,u){
  return {x:span.left+(span.right-span.left)*u,
   z:span.start+(span.end-span.start)*u+span.sag*4*u*(1-u),r:7}
 }
 const links=[
  [[[76,1086,27],[133,1090,18]],[[504,1086,22]]],
  [[[480,612,25]],[[901,595,29],[946,581,28]]],
  [[[78,386,25],[132,395,20]],[[493,399,20]]]
 ];
 bridges.forEach((span,i)=>{
  const lane=Array.from({length:13},(_,j)=>deck(span,j/12));
  const [a,b]=links[i].map(points=>points.map(([x,z,r])=>({x,z,r})));
  paths.push([...a,...lane,...b])
 });
 // On a narrow span, left/right follows the slope. Vertical input still
 // moves across the boards. Projection preserves the walking speed cap.
 function bridgeStep(x,z,dx,dz){
  for(const s of bridges){
   // Taper into the narrower deck from either landing.
   const lead=dx>0?s.left-x:x-s.right;
   if(lead>0&&lead<=18&&Math.abs(dx)>Math.abs(dz)){
    const diff=(dx>0?s.start:s.end)-z;
    if(Math.abs(diff)<=16){
     const heading=Math.atan2(diff,lead),stride=Math.min(Math.abs(dx),Math.hypot(diff,lead));
     return {x:x+Math.sign(dx)*stride*Math.cos(heading),z:z+stride*Math.sin(heading)}
    }
   }
   if(x<s.left||x>s.right||dx<0&&x===s.left||dx>0&&x===s.right)continue;
   const width=s.right-s.left,u=(x-s.left)/width;
   const center=deck(s,u),offset=z-center.z;
   const entering=(dx>0?x-s.left:s.right-x)<26&&Math.abs(dx)>Math.abs(dz);
   if(Math.abs(offset)>(entering?16:center.r+.1))continue;
   if(!dx&&(x===s.left||x===s.right))continue;
   const slope=(s.end-s.start+4*s.sag*(1-2*u))/width;
   const travel=dx/Math.hypot(1,slope);
   const nx=Math.min(s.right,Math.max(s.left,x+travel));
   const next=deck(s,(nx-s.left)/width);
   const nz=next.z+Math.min(next.r,Math.max(-next.r,offset+dz));
   const k=Math.min(1,Math.hypot(dx,dz)/(Math.hypot(nx-x,nz-z)||1));
   return {x:x+(nx-x)*k,z:z+(nz-z)*k}
  }
  return null
 }
 // Restrict the overlap with the wider plaza paths at either end.
 function onDeck(x,z){
  for(const span of bridges){
   if(x<=span.left||x>=span.right)continue;
   const u=(x-span.left)/(span.right-span.left);
   const y=span.start+(span.end-span.start)*u+4*span.sag*u*(1-u);
   const d=Math.abs(z-y);
   if(x>span.left+30&&x<span.right-30&&d<39)return d<=7.1
  }
  return true
 }
 const gates=[
  {x:514,z:1474,kind:'forestExit',icon:1,name:'こもれびの森',sub:'根元から森に戻る'},
  {x:88,z:1087,kind:'paperTown',icon:0,name:'ミツマタ',sub:'紙すきの町'},
  {x:794,z:1238,kind:'mission1',icon:2,name:'古樹の奥地',sub:'討伐'},
  {x:657,z:766,kind:'bigTop',icon:6,name:'木の実大サーカス',sub:'入場する'},
  {x:923,z:587,kind:'canopyTown',icon:0,name:'コノハ',sub:'樹上の都'},
  {x:513,z:169,kind:'springGate',icon:8,name:'水鏡の泉',sub:'リネに会う'}
 ];
 // Trace the painted ropes once on entry. Alpha between the ropes lets
 // boots and planks show through. No procedural boards in the frame loop.
 function cut(img,x,y,w,h,mask){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d');g.translate(-x,-y);g.lineCap=g.lineJoin='round';
  const stroke=(width,path)=>{g.lineWidth=width;g.stroke(new Path2D(path))};
  mask(g,stroke);
  g.globalCompositeOperation='source-in';g.drawImage(img,0,0);
  return {cv,x,y}
 }
 function fenceArt(img,fence){
  const [l,t,w,h,line,lights]=fence;
  const sprite=cut(img,l,t,w,h,(g,stroke)=>{
   // Trace the two narrow rails and the lamp silhouette without the
   // surrounding pavement, which would otherwise be painted over actors.
   stroke(4,line);
   g.save();g.translate(0,12);stroke(4,line);g.restore();
   for(const [u,v] of lights){
    g.save();g.translate(u,v);
    g.fill(new Path2D('M-1 0H1L2 4Q10 6 8 11L6 22L9 24V27H7V47H-7V27H-9V24L-6 22L-8 11Q-9 6 -2 4Z'));
    g.restore()
   }
  });
  // Record where each column meets the floor once. The rail then goes
  // behind a character as soon as their feet pass its base.
  const pixels=sprite.cv.getContext('2d').getImageData(0,0,w,h).data;
  sprite.depth=new Uint16Array(w);
  for(let x=0;x<w;x++)for(let y=h-1;y>=0;y--){
   if(pixels[4*(y*w+x)+3]>127){sprite.depth[x]=t+y;break}
  }
  return sprite
 }
 // Trace each front post and the thin rope over the boards. Leave the
 // gaps transparent so feet remain visible through the rail.
 function bridgeRail(img,s){
  const top=Math.min(s.start,s.end)-57;
  return cut(img,s.left-14,top,s.right-s.left+28,100,(g,stroke)=>{
   const y=s.start-39,mid=(s.left+s.right)/2;
   const control=y+(s.end-s.start)/2+2*s.sag+15;
   stroke(4,`M${s.left} ${y} Q${mid} ${control} ${s.right} ${s.end-39}`);
   stroke(3,`M${s.left} ${y+20} Q${mid} ${control+11} ${s.right} ${s.end-19}`);
   for(const x of s.ropes){
    const {z}=deck(s,(x-s.left)/(s.right-s.left));
    g.fillRect(x-1.6,z-35,3.2,46)
   }
   for(const [x,z] of [[s.left,s.start],[s.right,s.end]]){
    g.fillRect(x-9,z-36,18,50);
    g.fillRect(x-7,z-48,14,13);
    g.fillRect(x-2,z-53,4,6)
   }
  })
 }
 const fences=[
  [251,166,237,91,'M258 174 Q275 217 478 231',[[317,180],[477,204]]],
  [566,167,199,90,'M574 236 Q746 209 754 179',[[620,201],[697,183]]],
  [5,375,151,66,'M14 387 Q31 422 147 412',[[67,394]]],
  [868,568,151,77,'M883 625 Q991 620 1006 581',[[968,591]]],
  [235,750,202,128,'M245 768 C248 822 346 841 427 849',[[293,789],[427,817]]],
  [555,745,205,130,'M566 852 C658 842 745 822 748 765',[[566,819],[700,790]]],
  [9,1074,149,71,'M18 1088 Q48 1123 150 1117',[[67,1097]]],
  [563,1216,151,99,'M569 1291 Q620 1241 699 1231',[[569,1250],[699,1219]]],
  [311,1246,92,153,'M321 1367 Q387 1326 386 1278',[[321,1325],[385,1250]]]
 ];
 // Control points are in the painting's coordinates, relative to y=930.
 // Each pair of cubic curves follows the two edges of ONE ribbon of water.
 const streams=[
  [[52,58,59,62,56,82,57,91],[84,60,94,66,93,84,94,93]],
  [[116,56,123,61,120,83,121,102],[125,58,140,72,140,85,143,104]],
  [[153,68,159,72,157,88,159,104],[159,68,168,75,166,86,168,97]],
  [[37,230,19,235,13,270,7,317],[52,228,39,237,43,281,42,322]],
  [[78,241,60,250,55,281,50,326],[97,234,88,246,87,290,84,333]],
  [[145,239,127,245,117,295,110,350],[217,249,209,259,208,297,205,335]]
 ];
 // Short currents between rocks, from the upstream pool to the foreground.
 const currents=[
  [115,26,91,33,77,45],[107,40,84,46,61,52],
  [275,203,245,199,215,209],[274,212,250,224,206,228],[240,227,216,230,185,242],
  [141,375,158,382,147,397],[45,379,52,380,58,379],[82,401,104,398,126,402],
  [93,413,133,415,160,419],[141,399,151,418,192,418],[94,426,118,427,131,434],
  [205,445,218,446,234,445],[135,460,164,465,204,462],[166,468,178,469,206,472],
  [1022,476,966,472,910,478],[1018,487,976,487,930,493],[930,508,946,514,960,515]
 ];
 // Cache the curves once. Advancing a short dash keeps each highlight
 // tangent to its own stream, even where the water curls over the lip.
 let highlights;
 function waterPaths(){
  const paths=[];
  for(const [a,b] of streams){
   const count=Math.ceil(Math.abs(a[6]-b[6])/3);
   for(let i=0;i<count;i++){
    const u=(i+.5)/count,points=a.map((v,j)=>v+(b[j]-v)*u);
    const line=new Path2D();
    line.moveTo(points[0],points[1]);line.bezierCurveTo(...points.slice(2));
    const length=Math.hypot(points[6]-points[0],points[7]-points[1]);
    paths.push({line,length,speed:(125+i*37%84)/length,width:1+i%3,dash:length*(.09+.04*(i%4))})
   }
  }
  for(const [x,y,cx,cy,endX,endY] of currents){
   const line=new Path2D();
   line.moveTo(x,y);line.quadraticCurveTo(cx,cy,endX,endY);
   paths.push({line,length:Math.hypot(endX-x,endY-y),speed:.65+x%7*.08,width:1.6,dash:9})
  }
  return paths
 }
 function water(c,t){
  highlights??=waterPaths();
  c.save();c.translate(0,930);c.lineCap='round';c.strokeStyle='#efffff';
  for(let i=0;i<highlights.length;i++){
   const {line,length,speed,width,dash}=highlights[i];
   const phase=(t*speed+i*.618034)%1;
   c.globalAlpha=.58*Math.sin(Math.PI*phase);
   c.lineWidth=width;c.setLineDash([dash,200]);
   c.lineDashOffset=-(length-dash)*phase*(.48+.52*phase);
   c.stroke(line)
  }
  c.fillStyle='#ebffff';
  // Foam pockets end before the boulders in the plunge pool.
  for(const [x,y,w] of [[8,338,40],[52,337,23],[112,357,56],[168,342,28]]){
   for(let i=0;i<w/3;i++){
    const u=(i*.75488+x+t*(1.5+i%4*.32))%1;
    c.globalAlpha=.68*(1-u);
    c.beginPath();c.arc(x+(i*17%w)+u*(i%2?4:-4),y-4*u*(1-u)*(6+i%13),1+i%4*.55,0,2*Math.PI);c.fill()
   }
  }
  c.restore()
 }
 function backdrop(c,img,p,t=0){
  const scale=1.6;
  c.scale(scale,scale);
  c.translate(-Math.max(0,Math.min(224,p.x-400)),-Math.max(0,Math.min(1086,p.z-225)));
  c.drawImage(img,0,0);
  if(p.z>746)water(c,t)
 }
 function foreground(c,img,actor){
  const {x,z}=actor;
  c.save();c.beginPath();c.rect(x-28,z-54,56,64);c.clip();
  for(const s of bridges){
   if(x<s.left-26||x>s.right+26)continue;
   const center=deck(s,Math.max(0,Math.min(1,(x-s.left)/(s.right-s.left))));
   if(z>=center.z-34&&z<center.z+14){
    const rail=s.rail??=bridgeRail(img,s);
    c.drawImage(rail.cv,rail.x,rail.y)
   }
  }
  for(const fence of fences){
   const [l,t,w,h]=fence;
   if(x<l-26||x>l+w+26||z<t||z>t+h)continue;
   const sprite=fence.sprite??=fenceArt(img,fence);
   const column=Math.min(w-1,Math.max(0,Math.round(x-l)));
   if(z>sprite.depth[column]+2)continue;
   c.drawImage(sprite.cv,l,t)
  }
  c.restore()
 }
 // Render only during the first arrival. The two illustrations remain still;
 // each foreground bough pivots independently around its stem.
 async function arrival([look,spire,branch]){
  await Promise.all([look,spire,branch].map(img=>img.decode()));
  const dialog=document.createElement('dialog');
  dialog.className='treeArrival';
  dialog.innerHTML=`<button type="button" aria-label="次へ">
   <span class="arrivalFrame">
    <span class="arrivalShot"><span class="ashBubble">うわぁ、、、</span><span class="sailBubble">近くで見るとまた、、、</span></span>
    <span class="arrivalShot" hidden><span class="kingdomTitle"><small>大樹の王国</small>ミツマタ</span></span>
    <span class="arrivalNext" aria-hidden="true">◆</span>
   </span>
  </button>`;
  const shots=dialog.querySelectorAll('.arrivalShot'),button=dialog.firstElementChild;
  for(const [i,img] of [look,spire].entries()){
   const shot=shots[i];
   img.alt=i?'幹の側面に連なる家々と空まで続くはしご':'大樹を見上げるアッシュとセイル';
   shot.prepend(img);
   for(const side of ['west','east']){
    const limb=branch.cloneNode();limb.alt='';limb.className=side;
    shot.append(limb)
   }
  }
  dialog.oncancel=e=>e.preventDefault();
  document.body.append(dialog);
  try{
   dialog.showModal();
   await new Promise(resolve=>{
    let last=-Infinity;
    function next(){
     const now=performance.now();
     if(now-last<350)return;
     last=now;
     if(shots[0].hidden)return resolve();
     shots[0].hidden=true;shots[1].hidden=false;
     button.setAttribute('aria-label','ミツマタへ進む')
    }
    button.onclick=next;
    dialog.onkeydown=e=>{
     e.stopPropagation();
     if(['Space','Enter','KeyE','ArrowRight'].includes(e.code)){
      e.preventDefault();if(!e.repeat)next()
     }
    }
   });
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    await dialog.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'}).finished
  }finally{dialog.close();dialog.remove()}
 }
 return {paths,gates,backdrop,foreground,bridgeStep,onDeck,arrival}
})();
