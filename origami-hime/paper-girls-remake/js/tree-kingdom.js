const TreeKingdom=(()=>{
 const paths=[
[[510,1480,99],[513,1390,98],[516,1330,70],[490,1250,45],[472,1190,43],[423,1123,48],[440,1056,46],[477,1016,43],[572,966,36],[622,919,48],[605,881,44],[543,836,47],[553,772,58],[574,702,48],[567,664,43],[467,596,41],[455,544,39],[500,505,32],[571,464,33],[584,426,35],[552,397,31],[452,366,32],[436,339,32],[464,318,27],[573,286,29],[594,260,30],[565,238,28],[497,201,33],[512,163,34]],
[[509,1330,53],[610,1325,31],[688,1283,29],[799,1229,30]],
[[423,1123,42],[290,1112,47],[154,1102,35]],
[[260,752,35],[395,751,56],[538,757,62],[688,751,54],[806,745,33]],
[[465,584,29],[395,587,16],[292,606,15],[184,589,15],[91,565,28]],
[[455,544,28],[560,547,19],[673,522,22],[719,493,26],[839,458,24],[871,415,34],[919,401,29]],
[[435,345,28],[347,393,19],[267,408,19],[192,350,20],[110,331,22]],
[[350,164,23],[505,166,34],[680,165,21]]].map(path=>path.map(([x,z,r])=>({x,z,r})));
 const gates=[
  {x:514,z:1474,kind:'forestExit',icon:1,name:'こもれびの森',sub:'根元から森に戻る'},
  {x:234,z:1114,kind:'paperTown',icon:0,name:'ミツマタ',sub:'紙すきの町'},
  {x:794,z:1238,kind:'mission1',icon:2,name:'古樹の奥地',sub:'討伐'},
  {x:705,z:751,kind:'bigTop',icon:6,name:'木の実大サーカス',sub:'入場する'},
  {x:898,z:414,kind:'canopyTown',icon:0,name:'コノハ',sub:'樹上の都'},
  {x:513,z:169,kind:'springGate',icon:8,name:'水鏡の泉',sub:'リネに会う'}
 ];
 function backdrop(c,img,p){
  const scale=1.6;
  c.scale(scale,scale);
  c.translate(-Math.max(0,Math.min(224,p.x-400)),-Math.max(0,Math.min(1086,p.z-225)));
  c.drawImage(img,0,0);
  bridge(475,533,669,512);bridge(261,405,427,337);
 function bridge(x,y,u,v){
 const n=Math.ceil(Math.hypot(x-u,y-v)/11);c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));let w=Math.hypot(x-u,y-v);
 for(let i=0;i<n;i++){let a=i/n,h=10*Math.sin(a*Math.PI);c.fillStyle=i%2?'#c88841':'#edb765';c.strokeStyle='#74401d';c.lineWidth=1.6;c.fillRect(a*w,h-21,w/n+1,42);c.strokeRect(a*w,h-21,w/n,42)}
 for(let side of [-1,1]){c.beginPath();for(let i=0;i<=n;i++)c.lineTo(i/n*w,side*19+10*Math.sin(i/n*Math.PI));c.strokeStyle='#6a351a';c.lineWidth=5;c.stroke();c.strokeStyle='#ffcf74';c.lineWidth=2;c.stroke()}
 c.restore()
}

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
 return {paths,gates,backdrop,arrival}
})();
