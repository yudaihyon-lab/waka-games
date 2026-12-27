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
 // Endpoints measured on the painted rock ledges (1024 x 512).
 // Interpolate the north and south edges between samples along the path.
 const shelves={
  11:[[106,299,326],[237,181,371],[342,146,420],[483,111,430],[571,111,426],[644,143,438],[745,158,430],[840,204,330],[900,248,291]],
  12:[[154,208,323],[205,147,348],[301,98,409],[408,92,414],[604,92,414],[749,96,407],[820,140,375],[863,201,327]],
  14:[[115,230,255],[180,169,322],[289,123,376],[390,102,423],[500,142,403],[642,204,352],[789,216,293],[878,198,239],[935,175,191],[980,136,164],[1000,120,153]]
 };
 function onShelf(points,x,z){
  if(x<points[0][0])return false;
  for(let i=1;i<points.length;i++){
   const [end,north,south]=points[i];
   if(x>end)continue;
   const [start,a,b]=points[i-1],t=(x-start)/(end-start);
   return z>=a+(north-a)*t&&z<=b+(south-b)*t
  }
  return false
 }
 const trail={
  11:{name:'鈴竹の小径',links:{S:0,N:12},props:[[3,419,307,145],[4,685,238,92],[1,332,388,105]],
      pack:[['bellFox',374,271],['moonMoth',589,193],['bellFox',273,211],['moonMoth',792,323]],
      reinforcements:[
       [['bellFox',199,275],['moonMoth',627,356],['bellFox',726,197]],
       [['reedCrab',478,161],['moonMoth',334,209]]
      ]},
  12:{name:'霧笛の辻',links:{S:11,N:13,W:14,E:15},props:[[4,264,341,84],[4,760,165,74]],
      pack:[['reedCrab',338,295],['reedCrab',693,289],['moonMoth',740,210],['fogLion',512,141]],
      reinforcements:[
       [['bellFox',215,239],['bellFox',822,228],['moonMoth',423,332]],
       [['reedCrab',615,322],['moonMoth',331,166],['bellFox',693,178]]
      ]},
  13:{name:'月紋の祭壇',links:{S:12,N:17},pack:[['baku',512,191]]},
  14:{name:'月晶の隠れ棚',links:{E:12},props:[[4,525,332,88]],
      pack:[['bellFox',443,286],['moonMoth',353,169]],
      reinforcements:[[['bellFox',215,267],['moonMoth',541,226]]]},
  15:{name:'霞の大橋',links:{W:12,E:16}},
  16:{name:'滝裏の月鏡',links:{W:15}}
 };
 // Heartwood uses the same 1024 x 512 floor coordinates as the forest.
 // Walkable floor at each bend, in [z, left x, right x] order.
 // Use foot positions, with a narrow margin along the painted roots.
 const floorEdges={
  18:[[0,472,554],[75,467,557],[84,450,580],[91,220,826],[105,151,878],
      [136,111,909],[178,91,929],[200,80,937],[205,0,938],[264,0,944],
      [273,78,943],[348,96,929],[389,126,888],[424,176,839],[437,240,760],
      [445,450,573],[455,471,554],[512,472,554]],
  19:[[0,481,537],[20,492,560],[35,478,555],[52,415,531],[66,350,493],
      [80,307,435],[95,272,385],[111,248,358],[127,240,355],[140,247,369],
      [153,269,405],[166,306,466],[180,358,537],[193,404,611],[206,454,678],
      [221,521,729],[237,580,773],[258,618,802],[278,640,822],[300,644,823],
      [318,617,806],[332,565,787],[351,503,743],[375,467,668],[401,441,622],
      [427,425,603],[460,410,595],[484,405,601],[512,398,611]],
  20:[[172,0,1024],[187,0,1024]],
  21:[[115,334,699],[125,258,795],[150,178,864],[184,111,916],
      [222,79,940],[270,67,948],[326,88,935],[369,132,895],[403,178,851],
      [433,254,782],[445,454,562],[454,472,548],[512,471,550]],
  22:[[51,454,589],[66,386,676],[91,293,793],[115,240,846],[161,193,886],
      [197,155,910],[222,139,941],[231,131,1024],[277,124,1024],[285,127,923],
      [312,133,885],[351,155,831],[390,199,761],[434,255,663],[461,359,575],[471,445,523]]
 };
 const heartwood={
  18:{name:'古樹の奥地・琥珀の辻',links:{S:0,N:19,W:22},sheet:'heartwood',panel:0,
      pack:[['mapleHog',409,301],['needleBird',647,260],['bambooCannon',511,165]]},
  19:{name:'花かずらの坂',links:{S:18,N:20},sheet:'cloudBough',panel:1,
      pack:[['mapleHog',573,372],['needleBird',729,283],['violetBell',478,194],['mapleHog',298,120]]},
  20:{name:'雲渡りの枝',links:{W:19,E:21},sheet:'cloudBough',panel:0,
      pack:[['needleBird',326,180],['mapleHog',555,177],['bambooCannon',731,179]]},
  21:{name:'千年の年輪',links:{S:20},sheet:'heartwood',panel:1,pack:[['amberKing',512,214]]},
  22:{name:'琥珀の隠し蔵',links:{E:18},sheet:'heartwood',panel:2,
      pack:[['violetBell',661,218],['amberHorn',475,309]]}
 };
 const isHeartwood=id=>Object.hasOwn(heartwood,id);
 // Stable keys match the old area-object save slots, independent of draw order.
 const supplies={wood:3,heal:2};
 const chests={
  3:[{key:'3-0',x:368,z:247,reward:supplies}],
  4:[{key:'4-0',x:769,z:247,reward:{weapon:3,name:'森守の剣',duplicate:45}}],
  14:[{key:'14-0',x:296,z:205,reward:supplies}],
  22:[{key:'22-0',x:274,z:245,reward:supplies}]
 };
 function openChest(chest,used,blocked,profile,actor,grantMaterial){
  if(chest.type!=='chest'||chest.used||used[chest.key]||blocked)return;
  const r=chest.reward;
  chest.used=used[chest.key]=true;
  if(r.weapon!=null){
   if(profile.ownedWeapons.includes(r.weapon)){
    profile.lint+=r.duplicate;return '◆ '+r.duplicate+' リント'
   }
   profile.ownedWeapons.push(r.weapon);return r.name+'を手に入れた！'
  }
  const n=grantMaterial('forest',r.wood);
  actor.heal+=r.heal;
  return (n?'古木 ×'+n:'古木 満杯')+'　回復薬 ×'+r.heal
 }
 function area(id){
  const branch=heartwood[id],route=branch||trail[id],bridge=id===15||id===20;

  const gates=Object.entries(route?.links??links[id]).map(([dir,to])=>{
   const [x,z]=({N:[id===7?530:512,43],S:[512,475],W:[38,256],E:[982,id===5?225:250]})[dir];
   return {x,z:id===20?179:id===18&&dir==='W'?237:bridge?201:id===14?148:id===16?254:id===12&&['W','E'].includes(dir)?228:z,dir,to,gate:true}
  });
  const props=(route?.props??scenery[id]??[]).map(([key,x,z,w])=>({key,x,z,w:key===1?Math.round(w*.54):w}));
  const objects=(chests[id]||[]).map(data=>({...data,name:'宝箱を開く',type:'chest'}));
  if(id===5)for(const {x,z} of props.slice(0,2))objects.push({x,z,name:'石碑に触れる',type:'stone'});
  if(id===16)objects.push({x:762,z:223,name:'月鏡に触れる',type:'mirror'});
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
   // The full width of the bough leads out, even at its flared lower end.
   if(id===19)return gates.find(g=>g.dir==='S'?p.z>=438:p.z<=52);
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
   // Oblique shelf, lower landing, steps, and the upper terrace.
   if(id===16){
    if(x<=417&&Math.abs(z-(244+.30*x))<21)return true;
    if(x>=308&&x<=665&&z>=342-Math.max(0,x-432)*.08&&z<=424-Math.abs(x-480)*.31)return true;
    if(z>=270&&z<=359&&Math.abs(x-(620-(z-310)*.47))<43)return true;
    return x>=490&&x<949&&z>=218+Math.max(0,Math.abs(x-750)-120)*.29&&z<=297-Math.abs(x-755)*.14
   }
   if(branch)return onShelf(floorEdges[id],z,x);
   if(bridge)return z>=197&&z<=205;
   const axial=Math.abs(x-512)<51;
   if(id===11)return axial||onShelf(shelves[11],x,z);
   if(id===12)return axial||Math.abs(z-228)<18||onShelf(shelves[12],x,z);
   if(id===13)return axial||((x-512)/330)**2+((z-237)/157)**2<1;
   if(id===14)return onShelf(shelves[14],x,z);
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
   if(id===14)return {x:846,z:226};
   if(id===16)return {x:100,z:272};
   const {x,z,dir}=gates.find(g=>g.to===from);
   if(id===19&&dir==='N')return {x:504,z:56};
   return {x:x+(dir==='W'?103:dir==='E'?-103:0),z:z+(dir==='N'?99:dir==='S'?-94:0)}
  }
  // Encounter progress belongs to the location, including on a return visit.
  const waves=!branch&&route?.pack?[route.pack,...route.reinforcements||[]]:[];
  // Stable identities survive flank changes, retreats and visits from either end.
  const groups=waves.map((wave,i)=>wave.map(([kind,x,z],j)=>[kind,x,z,'mist-'+id+'-'+i+'-'+j]));
  const guardian=groups.flat().find(([kind])=>kind==='fogLion'||kind==='baku');
  function refresh(day,defeated,cleared,foes){
   if(this.day!==undefined&&this.day!==day){next=0;ready=0}
   this.day=day;
   this.soul=null;
   if(!guardian)return;
   const [kind,x,z,key]=guardian;
   const date=defeated[key];
   // Older bookmarks only stored the completion flag.
   if((date===undefined?cleared:date<day)&&!foes.some(e=>e.boss&&e.hp>0))
    this.soul={kind,x,z,key}
  }
  let next=0,ready=0;
  function encounter(p,foes,defeated={},cleared=false){
   if(next===groups.length||this.time<ready)return [];
   if(!next&&id===14&&p.x>602)return [];
   if(next){
    const deeper=id===11?p.z<204:id===12?p.z<192:p.x<360;
    const alive=foes.filter(e=>e.hp>0).length;
    if(alive>(deeper?3:2))return []
   }
   const missing=([kind,,,key])=>{
    if(foes.some(e=>e.hp>0&&e.forestId===key))return false;
    if(kind==='fogLion'||kind==='baku')return !cleared&&defeated[key]===undefined;
    return defeated[key]!==this.day||this.day===undefined
   };
   let group=[];
   while(next<groups.length&&!group.length)group=groups[next++].filter(missing);
   if(!group.length)return [];
   ready=this.time+3;
   // Prefer the intended flank, but leave space around the player's feet.
   const occupied=foes.filter(e=>e.hp>0).map(e=>RootVault.onFloor(e));
   return group.map(([kind,x,z,key])=>{
    const clear=([,u,v])=>Math.hypot(u-p.x,v-p.z)>105&&occupied.every(o=>Math.hypot(u-o.x,v-o.z)>57);
    if(!clear([kind,x,z])){
     const alternate=groups.flat().find(clear);
     if(alternate)[,x,z]=alternate
    }
    occupied.push({x,z});
    return [kind,x,z,key]
   })
  }
  return {id,bridge,encounter,refresh,get groupIndex(){return next},resumeGroups(n){next=n;ready=3},get pending(){return next<groups.length},peaceful:branch?!!branch.peaceful:!!route&&!route.pack,name:route?.name??names[id],gates,props,objects,near,crossing,walkable,landing,sealed,pack:branch?branch.pack||[]:route?groups.flat():packs[id],
   sheet:branch?branch.sheet:id===16?'mistMirror':bridge?'mistBridge':id>=13?'mistAltar':route?'mistTrail':Math.floor((id-1)/3),monsters:null,drops:[],time:0}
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
  const density=(id===13 ? .33 : id>=11 ? .21 : id===7 ? .29 : (id===8||id===6) ? .18 : .115)+morning*.12;
  for(let i=0;i<(lite?4:6);i++){
   const w=810+(i%3)*90;
   const x=((i*583+id*257+t*(14+i*3)-left*.48+2400)%2400)-w;
   const y=(i%2?517:13)+(i%3)*27+38*Math.sin(.25*t+i*4)-top*.28;
   if(x>1280||x+w<0)continue;
   c.globalAlpha=density*(.83+.17*Math.sin(i+t*.34));
   c.drawImage(mist,x,y,w,172+42*(i%2))
  }
 }
 // The only flowing water on the mist road. Keep each cascade inside its
 // painted lip, leaving the rock shelf and crystals completely still.
 let falls;
 function moonFalls(c,image,time,left,top,lite){
  if(left>245)return;
  if(!falls){
   const mask=new Path2D('M80 2 L128 6 Q149 16 158 106 L138 99 L126 77 L93 65 Z M71 74 Q125 77 156 114 L190 125 L199 231 L175 268 L153 260 L115 236 L93 205 L84 108 Z M208 128 Q228 127 224 195 L217 203 Z M112 368 L128 357 L155 365 L158 400 L113 401 Z');
   const pool=new Path2D('M65 432 L113 420 L113 404 L156 404 L159 447 L234 460 L249 494 L119 502 L100 470 L63 467 Z');
   falls={mask,pool}
  }
  c.save();c.clip(falls.mask);
  c.lineCap='round';c.strokeStyle='#ecffff';
  for(const [x,y,w,h] of [[93,4,43,89],[87,81,58,150],[156,120,34,134],[213,128,10,75],[113,355,42,47]]){
   if(x+w+23<left||y+h<top)continue;
   for(let i=0;i<(lite?16:32);i++){
    const u=(i*.618+time*(1.15+i%5*.19))%1;
    const dx=x+(i*.381%1)*w+Math.min(17,h*.14)*(1-(1-u)**4);
    const dy=y+h*u;
    c.globalAlpha=.46*Math.sin(u*Math.PI);
    c.lineWidth=.6+i%3*.6;
    c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+2*(1-u)**4,dy+4+u*15);c.stroke()
   }
  }
  c.restore();
  if(top<67)return;
  c.save();c.clip(falls.pool);
  const sx=image.width/1024,sy=image.height/512;
  for(let z=404;z<504;z+=3){
   const offset=Math.sin(z*.23-time*4)*2+Math.sin(z*.43+time*2);
   c.drawImage(image,(60+offset)*sx,z*sy,196*sx,3*sy,60,z,196,3)
  }
  c.strokeStyle='#afffff';
  for(let i=0;i<3;i++){
   const u=(time*.55+i/3)%1;
   c.globalAlpha=.75*(1-u);
   c.beginPath();c.ellipse(135,406,9+74*u,2+16*u,0,0,Math.PI*2);c.stroke()
  }
  c.restore()
 }
 function draw(c,A,area,view,p,actors,paint,t,sky,landLight,lite){
  const {id,props,objects,time,zoom=RootVault.zoom}=area,{left,top}=view;
  c.save();c.scale(zoom,zoom);c.translate(-left,-top);
  const scene=area.study?A.entryScene:null;
  const layers=[...actors];
  if(scene)scene.ground(c,A,layers,view,t,sky,area.study,lite,area);
  else if(isHeartwood(id)){
   const image=A[area.sheet],h=image.height/(area.sheet==='heartwood'?3:2);
   c.drawImage(image,0,heartwood[id].panel*h+2,image.width,h-4,0,0,1024,area.bridge?342:512)
  }else if(id===16){
   c.drawImage(A.mistMirror,0,0,1024,512);
   moonFalls(c,A.mistMirror,time,left,top,lite)
  }
  else if(area.bridge)c.drawImage(A.mistBridge,0,0,1024,342);
  else if(id>=11){
   const background=A[area.sheet],h=background.height/2;
   c.drawImage(background,0,(id-11)%2*h+2,background.width,h-4,0,0,1024,512)
  }
  else c.drawImage(A['woodland'+area.sheet],0,(id-1)%3*512+3,1024,506,0,0,1024,512);
  const glow=(x,z,r,color)=>{
   const g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
   c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
  };
  if(area.id===8&&!scene&&left<264)spring(c,A.woodland2,time,lite);
  if(id===6&&!scene)river(c,A.woodland1,time,left,top);
  function layer(x,z,w,h,image,sx,sy,sw,sh,inset=5){
   if(x+w/2<left||x-w/2>left+1280/zoom||z<top||z-h>top+720/zoom)return;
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
  if(area.sealed()&&!area.study?.portal)layer(512,97,114,108,A.rootTraps,0,0,512,512);
  for(const o of objects){
   if(o.type==='chest'){
    // The closed and open sprites have different transparent bottom margins.
    const bottom=o.used?419:400,w=o.width||67;
    layer(o.x,o.z,w,w*bottom/512,A.rootTraps,o.used?512:0,512,512,bottom,2)
   }
   if(o.type==='spring'||o.type==='stone'&&o.used&&!o.mask)glow(o.x,o.z-7,58,'#72ffedcc')
  }
  for(const o of layers.sort((a,b)=>a.z-b.z)){
   if(o.render)o.render();
   else if(area.study?.stepOffset){
    c.save();c.translate(0,area.study.stepOffset(o.z));paint(o);c.restore()
   }else paint(o)
  }
  c.restore();
  scene?.front(c,A,view,t,sky,lite,area.study);
  landLight(0);
  c.save();c.globalCompositeOperation='screen';
  const night=1-sky.day;
  if(night>.02&&area.study?.lights){
   c.save();c.globalAlpha=night;
   for(const [x,z,r] of area.study.lights)glow((x-left)*zoom,(z-top)*zoom,r*zoom,'#42ffedaa');
   c.restore()
  }
  if(area.soul){
   const x=(area.soul.x-left)*zoom,y=(area.soul.z-top)*zoom-54+9*Math.sin(t*3);
   const color=id===21?'#ffaa18':id===13?'#aa71ff':'#39e8ff';
   glow(x,y,76+7*Math.sin(t*5),color);
   for(let i=0;i<12;i++){
    const a=t*3+i*2.4,u=(t*.55+i/12)%1;
    glow(x+Math.cos(a)*(1-u)*42,y+22-u*86,7*(1-u),'#f0ffef')
   }
   c.save();c.translate(x,y);
   c.beginPath();c.moveTo(0,-48);c.bezierCurveTo(-7,-18,-38,8,0,19);
   c.bezierCurveTo(32,12,11,-15,0,-48);
   c.fillStyle=color;c.fill();glow(0,2,21,'#ffffff');c.restore()
  }
  if(id===21){
   glow((512-left)*zoom,(54-top)*zoom,196+12*Math.sin(time*1.5),'#ffab315e')
  }
  if(id===16){
   c.save();c.scale(zoom,zoom);c.translate(-left,-top);
   glow(767,138,114+9*Math.sin(time*2),objects[0].used?'#ffd67388':'#ffd67344');
   for(let i=0;i<20;i++){
    const u=(time*.23+i*.618)%1;
    c.globalAlpha=Math.sin(u*Math.PI);glow(766+84*Math.sin(i*4+u),221-u*127,4,'#ffefa7')
   }
   c.restore()
  }
  if(night>.01){
   c.globalAlpha=night;
   c.save();c.scale(zoom,zoom);c.translate(-left,-top);
   if(area.study)c.globalAlpha*=.45;
   glow(p.x,p.z-25,103,'#ffd38b59');
   glow(p.x,p.z-7,54,'#ffcf7730');
   for(const o of props)if(o.key===2)glow(o.x,o.z-o.w*.6,o.w*.55,'#ff894577');
   c.restore()
  }
  // Sunlit dust fades at dusk. Night wildlife belongs to individual scenes.
  const height=area.bridge?342:512;
  if(sky.day>.6)for(let i=0;i<(lite?30:48);i++){
   const seed=i*2.4+id*7;
   const wx=18+(i*379+id*137)%988+10*Math.sin(seed+t*(.35+i%5*.06));
   const wz=16+(i*157+id*83)%(height-32)+8*Math.cos(seed+t*(.45+i%7*.04));
   const x=(wx-left)*zoom,y=(wz-top)*zoom;
   if(x< -9||x>1289||y< -9||y>729)continue;
   c.globalAlpha=(.55+.41*Math.sin(seed+t*1.6))*1.2*(sky.day-.6);
   glow(x,y,3,id===8?'#87ffff':'#fff79b')
  }
  if(area.sheet!=='heartwood')haze(c,id,t,sky,left,top,lite);
  c.restore();
  scene?.edge(c);
 }
 return {area,draw,openChest,isHeartwood,ringEdges:floorEdges[21].slice(0,-3)}
})();
