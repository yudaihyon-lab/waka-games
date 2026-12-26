const TreeKingdom=(()=>{
 // World coordinates are pixels of the 1024 × 1536 painting.
 const paths=[
  [[514,1474,105],[513,1390,99],[510,1335,80],[451,1270,55],[472,1220,34],[536,1171,30],[531,1134,29],[490,1086,28],[490,1046,28],[574,979,32],[583,945,35],[544,912,30],[491,872,35],[493,771,79],[500,687,35],[480,612,29],[449,577,29],[466,538,25],[541,488,27],[547,458,24],[470,399,25],[475,375,24],[578,326,22],[572,289,24],[519,235,26],[513,182,39]],
  [[510,1335,60],[618,1334,39],[664,1295,29],[724,1264,21],[794,1238,26]],
  [[278,770,30],[363,767,61],[493,771,75],[616,766,63],[698,766,32],[733,782,13]],
  [[297,174,20],[413,177,38],[513,182,39],[633,174,34],[717,178,18]]
 ].map(path=>path.map(([x,z,r])=>({x,z,r})));
 // Each reusable bridge needs only its endpoints and sag.
 const bridges=[
  {left:173,right:470,start:1090,end:1086,sag:15},
  {left:524,right:846,start:612,end:608,sag:14},
  {left:178,right:462,start:399,end:400,sag:17}
 ];
 function deck(span,u){
  return {x:span.left+(span.right-span.left)*u,
   z:span.start+(span.end-span.start)*u+span.sag*4*u*(1-u),r:7}
 }
 const links=[
  [[[76,1086,27],[133,1090,18]],[[504,1086,22]]],
  [[[480,612,25]],[[901,595,29],[946,581,28]]],
  [[[78,386,25],[132,395,20]],[[470,399,20]]]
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
 const icons={tree:1,paperTown:0,canopyTown:1,mission1:2,bigTop:3,springGate:4,forestExit:5};
 function landmark(c,img,a,t,near){
  const circus=a.kind==='bigTop',side=img.width/3,id=icons[a.kind];
  const size=circus?176:near?136:121;
  const x=a.x+(circus?62:0),y=a.z+(circus?52:-5);
  c.save();c.translate(x,y);
  c.shadowColor=near||circus?'#ffb23b':'#3e210fc0';c.shadowBlur=near?17:7;c.shadowOffsetY=4;
  c.drawImage(img,id%3*side+1,Math.floor(id/3)*side+1,side-2,side-2,-size/2,-size,size,size);
  if(circus){
   c.shadowOffsetY=0;c.shadowBlur=8;c.shadowColor='#ffe049';
   // Chase lights follow the scalloped eaves, with sparks at the door.
   for(let i=0;i<=16;i++){
    const u=i/16;
    c.fillStyle=(i+Math.floor(t*6))%4===0?'#ff913f':'#fff9ab';
    c.beginPath();c.arc(-71+142*u,-86+7*Math.sin(u*4*Math.PI)**2,2.5,0,Math.PI*2);c.fill()
   }
   for(let i=0;i<9;i++){
    const f=(t*.48+i*.381)%1;
    c.globalAlpha=Math.sin(f*Math.PI);
    c.fillStyle='#fff4a0';c.font='bold 14px serif';c.fillText('✦',-63+i*7,-24-f*60)
   }
   c.globalAlpha=1;
   for(const d of [-1,1]){
    c.save();c.translate(d*61,-120);c.scale(d,1);c.rotate(.13*Math.sin(4*t+d));
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(13,-6,31,3);c.lineTo(6,11);c.lineTo(0,11);c.closePath();
    c.fillStyle='#c93225';c.fill();c.strokeStyle='#ffce69';c.lineWidth=1.6;c.stroke();c.restore()
   }
  }
  c.restore()
 }
 const gates=[
  {x:514,z:1474,kind:'forestExit',icon:1,name:'こもれびの森',sub:'根元から森に戻る'},
  {x:88,z:1087,kind:'paperTown',icon:0,name:'ミツマタ',sub:'紙すきの町'},
  {x:794,z:1238,kind:'mission1',icon:2,name:'古樹の奥地',sub:'討伐'},
  {x:733,z:782,radius:29,kind:'bigTop',icon:6,name:'木の実大サーカス',sub:'入場する'},
  {x:923,z:587,kind:'canopyTown',icon:0,name:'モクレン',sub:'木上の都'},
  {x:513,z:169,kind:'springGate',icon:8,name:'水鏡の泉',sub:'リネに会う'}
 ];
 // Each span owns a pair of transparent sprites baked once at 2x.
 // Use the same deck curve for the planks, rope knots and walking surface.
 function buildSpan(s){
  const len=s.right-s.left,n=Math.round(len/13),top=Math.min(s.start,s.end)-66;
  const height=Math.abs(s.end-s.start)+s.sag+110;
  const y=x=>deck(s,x/len).z-top;
  function layer(front){
   const cv=document.createElement('canvas');
   cv.width=(len+40)*2;cv.height=height*2;
   const g=cv.getContext('2d');g.scale(2,2);g.translate(20,0);
   const stroke=(color,w)=>{g.strokeStyle=color;g.lineWidth=w;g.stroke()};
   function cord(d,w){
    g.beginPath();
    for(let i=0;i<=n*3;i++){
     const x=i*len/(n*3);
     g.lineTo(x,y(x)+d)
    }
    stroke('#492318',w+1.6);stroke('#ba7335',w);
    g.save();g.translate(0,-1);g.strokeStyle='#ffdb8a';
    for(let i=0;i<n*3;i++){
     const x=i*len/(n*3);
     g.beginPath();g.moveTo(x,y(x)+d-1);g.lineTo(x+3,y(x+3)+d);stroke('#ffe0a1',.85)
    }
    g.restore()
   }
   const offset=front?18:-17;
   if(!front){
    cord(24,7);
    for(let i=0;i<n;i++){
     const a=len*i/n,b=len*(i+1)/n;
     g.save();g.translate(a,y(a));g.transform(1,(y(b)-y(a))/(b-a),0,1,0,0);
     const w=b-a;
     g.fillStyle='#572d21';g.fillRect(-.2,-18,w+.5,44);
     const grad=g.createLinearGradient(0,-18,0,20);
     ['#93502a','#e8a456','#ffda91','#cd8244'].forEach((v,k)=>grad.addColorStop(k/3,v));
     g.fillStyle=grad;g.fillRect(.4,-18,w-1,38);
     g.fillStyle='#ffe1a0';g.fillRect(.6,-17,1,37);g.fillRect(1,18,w-2,1);
     g.fillStyle='#7036198c';g.fillRect(1,21,w-2,3);
     for(let j=0;j<4;j++){
      const u=2+(i*7+j*3)%(w-3),v=-16+(j*17+i*3)%24;
      g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+1,v+3,u,v+10);stroke('#77341455',.65)
     }
     g.restore()
    }
   }
   for(let i=1;i<n;i+=2){
    const x=i*len/n,v=y(x)+offset;
    g.beginPath();g.moveTo(x,v);g.lineTo(x,v-32);
    stroke('#512e1c',3.6);stroke('#e8b261',1.6)
   }
   cord(offset-32,3.8);cord(offset-13,2.3);
   for(const x of [0,len]){
    const v=y(x)+offset;
    g.save();g.translate(x,v);
    const post=g.createLinearGradient(-7,0,7,0);
    ['#412216','#d18a42','#96532a','#4c2617'].forEach((col,i)=>post.addColorStop(i/3,col));
    g.fillStyle=post;g.fillRect(-7,-37,14,40);
    for(const d of [-36,-31,-5,0]){
     g.fillStyle='#522b17';g.fillRect(-8,d,16,5);
     g.fillStyle='#e2a149';g.fillRect(-7,d,14,3);
     g.fillStyle='#ffe595';g.fillRect(-6,d,9,1)
    }
    g.beginPath();g.moveTo(-6,-37);g.lineTo(-8,-49);g.lineTo(0,-55);g.lineTo(8,-49);g.lineTo(6,-37);g.closePath();
    g.fillStyle='#ffbe43';g.fill();stroke('#693318',2);
    g.fillStyle='#fff6ac';g.fillRect(-4,-48,8,9);
    g.fillStyle='#aa521d';g.fillRect(-.6,-49,1.2,12);g.fillRect(-7,-43,14,1);
    const halo=g.createRadialGradient(0,-43,1,0,-43,20);
    halo.addColorStop(0,'#fff786a0');halo.addColorStop(1,'#ffad1400');
    g.fillStyle=halo;g.fillRect(-20,-63,40,40);
    g.beginPath();g.moveTo(-9,-49);g.lineTo(9,-49);stroke('#7a4219',2);
    g.restore()
   }
   return cv
  }
  return {back:layer(false),front:layer(true),x:s.left-20,y:top}
 }
 function spans(c,front){
  for(const s of bridges){
   const pair=s.art??=buildSpan(s),img=front?pair.front:pair.back;
   c.drawImage(img,pair.x,pair.y,img.width/2,img.height/2)
  }
 }
 // Painted falls: animate only narrow glints along the two cascades.
 const falls=[[30,994,47,1010,49,1043],[68,994,83,1003,85,1038],
  [112,987,138,1003,143,1041],[151,985,169,999,176,1052],
  [30,1164,13,1187,8,1231],[64,1160,43,1186,35,1251],
  [112,1169,86,1190,74,1264],[158,1175,137,1196,124,1282],
  [198,1175,176,1195,159,1283]];
 function water(c,time){
  c.save();c.lineCap='round';c.strokeStyle='#ecffff';
  for(const [x,y,u,v,a,b] of falls){
   const length=Math.hypot(a-x,b-y);
   for(let i=0;i<4;i++){
    const f=(time*(1.25+i*.12)+x*.27+i*.31)%1;
    c.globalAlpha=.55*Math.sin(Math.PI*f);
    c.lineWidth=1+i*.32;c.setLineDash([5+i*2,180]);c.lineDashOffset=-length*f*f;
    c.beginPath();c.moveTo(x+i*3,y);c.quadraticCurveTo(u+i*3,v,a+i*3,b);c.stroke()
   }
  }
  c.restore()
 }
 function backdrop(c,img,p,t=0){
  c.scale(1.6,1.6);
  c.translate(-Math.max(0,Math.min(224,p.x-400)),-Math.max(0,Math.min(1086,p.z-225)));
  c.drawImage(img,0,0,1024,1536);
  if(p.z>755)water(c,t);
  spans(c,false)
 }
 function foreground(c){spans(c,true)}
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
 return {paths,gates,landmark,backdrop,foreground,bridgeStep,onDeck,arrival}
})();
