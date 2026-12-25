const TreeKingdom=(()=>{
 const paths=[
[[510,1480,99],[513,1390,98],[516,1330,70],[490,1250,45],[472,1190,43],[423,1123,48],[440,1056,46],[477,1016,43],[572,966,36],[622,919,48],[605,881,44],[543,836,47],[553,772,58],[574,702,48],[567,664,43],[467,596,41],[455,544,39],[500,505,32],[571,464,33],[584,426,35],[552,397,31],[452,366,32],[436,339,32],[464,318,27],[573,286,29],[594,260,30],[565,238,28],[497,201,33],[512,163,34]],
[[509,1330,53],[610,1325,31],[688,1283,29],[799,1229,30]],
[[423,1123,42],[290,1112,47],[154,1102,35]],
[[260,752,35],[395,751,56],[538,757,62],[688,751,54],[806,745,33]],
[[350,164,23],[505,166,34],[680,165,21]]].map(path=>path.map(([x,z,r])=>({x,z,r})));
 // The left suspension bridge is part of the original painting. Use the
 // same local coordinates for its illustrated layers and the walking lane.
 const bridges=[
  {left:175,right:415,start:585,end:585,scale:1},
  {left:478,right:675,start:535,end:516,scale:.95},
  {left:263,right:431,start:406,end:342,scale:.86}
 ];
 function deck(span,u){
  return {x:span.left+(span.right-span.left)*u,
   z:span.start+(span.end-span.start)*u+span.scale*82*u*(1-u),r:8*span.scale}
 }
 const links=[
  [[[91,565,28],[133,573,17]],[[460,584,24]]],
  [[[455,544,22]],[[719,493,20],[839,458,24],[871,415,34],[919,401,29]]],
  [[[110,331,22],[192,350,20],[224,379,15]],[[435,345,24]]]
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
   const slope=(s.end-s.start+s.scale*82*(1-2*u))/width;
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
   const y=span.start+(span.end-span.start)*u+span.scale*82*u*(1-u);
   const d=Math.abs(z-y);
   if(x>span.left+30&&x<span.right-30&&d<39)return d<=8*span.scale+.1
  }
  return true
 }
 const gates=[
  {x:514,z:1474,kind:'forestExit',icon:1,name:'こもれびの森',sub:'根元から森に戻る'},
  {x:234,z:1114,kind:'paperTown',icon:0,name:'ミツマタ',sub:'紙すきの町'},
  {x:794,z:1238,kind:'mission1',icon:2,name:'古樹の奥地',sub:'討伐'},
  {x:705,z:751,kind:'bigTop',icon:6,name:'木の実大サーカス',sub:'入場する'},
  {x:898,z:414,kind:'canopyTown',icon:0,name:'コノハ',sub:'樹上の都'},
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
   stroke(7,line);
   g.save();g.translate(0,11);stroke(10,line);g.restore();
   for(const [u,v] of lights){
    g.fillRect(u-9,v,18,22);g.fillRect(u-8,v+22,16,23)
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
 function posts(g){
  for(const [x,y] of [[173,549],[416,545]]){
   g.fillRect(x-8,y+20,16,34);g.fillRect(x-9,y+14,18,6);
   g.fillRect(x-6,y+4,12,12);g.fillRect(x-2,y,4,5)
  }
 }
 function front(g,stroke){
  stroke(3.5,'M176 570 Q294 618 415 570');
  stroke(2,'M179 572 Q291 610 411 571');
  for(const x of [197,218,236,254,274,295,315,337,359,382,404]){
   const u=(x-176)/239,y=570+96*u*(1-u);
   g.fillRect(x-1.4,y-2,2.8,24)
  }
  posts(g)
 }
 function spanArt(img){
  const make=mask=>cut(img,161,516,267,115,mask);
  const rail=make(front);
  const body=make((g,stroke)=>{
   g.fill(new Path2D('M174 568 Q290 616 416 568 L416 603 Q292 657 174 602Z'));
   stroke(3,'M180 546 Q289 604 402 546');
   stroke(1.5,'M181 546 Q290 619 404 546');
   for(const x of [195,218,236,255,275,295,314,338,361,384,400]){
    const u=(x-180)/222,y=546+116*u*(1-u);
    g.fillRect(x-1.7,y-3,3.4,31)
   }
   for(const x of [181,401]){
    g.fillRect(x-5,539,10,38);g.fillRect(x-6,527,12,13);g.fillRect(x-2,520,4,9)
   }
   front(g,stroke)
  });
  return {rail,body}
 }
 function place(c,s,sprite){
  c.save();
  c.transform((s.right-s.left)/240,(s.end-s.start)/240,0,s.scale,s.left,s.start);
  c.drawImage(sprite.cv,sprite.x-175,sprite.y-585);c.restore()
 }
 // Foreground fences use the original artwork. Bounds limit both the
 // one-time mask size and the number of draws per character.
 const fences=[
  [285,157,207,84,'M295 172 Q364 199 478 207',[[379,172],[479,204]]],
  [560,152,177,81,'M572 211 Q681 188 727 168',[[638,173]]],
  [6,324,157,54,'M17 341 Q61 370 151 352',[]],
  [382,345,162,93,'M389 351 C404 397 517 383 536 426',[]],
  [482,332,127,82,'M490 345 Q492 357 543 366 L596 391',[[595,363]]],
  [776,404,214,96,'M787 483 Q895 467 983 419',[]],
  [7,552,165,62,'M14 578 Q69 612 168 581',[]],
  [418,594,109,88,'M426 601 Q454 627 509 651',[]],
  [497,545,152,145,'M505 554 C509 610 626 606 642 673',[]],
  [190,740,379,166,'M199 754 C239 825 524 833 554 887',[[239,743],[398,796]]],
  [620,696,259,175,'M631 835 C711 812 866 816 866 738',[[760,776],[861,688]]],
  [541,937,162,98,'M549 1007 Q675 973 692 945',[]],
  [66,1098,374,145,'M77 1109 C96 1160 241 1187 355 1162 Q420 1178 429 1220',[[156,1126]]],
  [476,1060,127,248,'M488 1127 C488 1171 532 1171 548 1224 Q555 1259 594 1282',[[496,1072],[594,1246]]],
  [311,1245,125,174,'M322 1386 Q346 1340 419 1309',[[322,1328],[419,1249]]]
 ];
 let bridgeArt;
 function backdrop(c,img,p){
  bridgeArt??=spanArt(img);
  const scale=1.6;
  c.scale(scale,scale);
  c.translate(-Math.max(0,Math.min(224,p.x-400)),-Math.max(0,Math.min(1086,p.z-225)));
  c.drawImage(img,0,0);
  for(const s of bridges)if(s!==bridges[0]&&Math.abs(p.z-s.start)<320)place(c,s,bridgeArt.body)
 }
 function foreground(c,img,actor){
  const {x,z}=actor;
  c.save();c.beginPath();c.rect(x-28,z-54,56,64);c.clip();
  for(const s of bridges){
   if(x<s.left-26||x>s.right+26)continue;
   const center=deck(s,Math.max(0,Math.min(1,(x-s.left)/(s.right-s.left))));
   if(z>=center.z-34&&z<center.z+14)place(c,s,bridgeArt.rail)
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
