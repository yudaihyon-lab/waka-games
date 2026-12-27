// Vault. World units are pixels of the 1536 × 1024 stone floor. Rectangles
// describe where the centre of a character's feet can go (inset from edges).
function vaultMap(level){
 const fourth=level===4,third=level===3,second=level===2,entry=fourth?4:third?4:second?2:3;
 const art=fourth?'vaultFloor4':third?'vaultFloor3':second?'vaultFloor2':'vaultFloor';
 const rooms=fourth?[[570,78,966,169],[126,338,394,590],[578,330,958,606],[1142,338,1410,590],[570,794,966,906],
  [335,782,457,930],[76,782,211,930],[146,61,384,190],
  [1079,782,1201,930],[1325,782,1460,930],[1152,61,1390,190]]:third?[
  [100,189,276,425],[401,189,705,425],[832,189,1137,425],[1264,189,1440,425],
  [100,608,276,843],[401,608,705,843],[832,608,1137,843],[1264,608,1440,843]
 ]:second?[
  [120,213,1035,435],[1196,101,1397,534],
  [108,727,307,891],[475,727,1023,891],[1198,727,1404,891]
 ]:[
  [108,130,428,386],[594,130,940,386],[1106,130,1431,386],
  [109,636,433,910],[596,636,948,910],[1106,636,1434,910]
 ];
 const bridges=fourth?[[741,165,795,336],[390,449,586,486],[951,449,1149,486],[741,598,795,799],
  [450,840,578,878],[204,840,342,878],[132,582,177,790],[242,183,288,345],
  [958,840,1086,878],[1194,840,1332,878],[1359,582,1404,790],[1248,183,1294,345]]:third?[
  ...[300,717].flatMap(z=>[[268,z-17,410,z+17],[698,z-17,840,z+17],[1129,z-17,1272,z+17]]),
  ...[190,553,984,1347].map(x=>[x-17,415,x+17,617])
 ]:second?[
  [1027,294,1205,323],[297,784,481,815],[1015,784,1205,815],
  [187,425,226,731],[715,425,752,731],[1278,526,1316,731]
 ]:[
  [421,224,605,256],[932,224,1110,256],
  [423,733,606,768],[942,733,1114,768],
  [237,377,295,646],[1242,377,1299,646]
 ];
 const stairs=fourth?[{x:602,z:888,name:'上り階段'},{x:934,z:102,name:'下り階段'}]:third?[{x:140,z:811,name:'上り階段'},{x:1400,z:222,name:'下り階段'}]:second?[{x:208,z:806,name:'上り階段'},{x:1296,z:302,name:'下り階段'}]:[{x:209,z:810,name:'上り階段'},{x:1375,z:234,name:'下り階段'}];
 const inside=([l,t,r,b],x,z)=>x>=l&&x<=r&&z>=t&&z<=b;
 // Sprite atlas rectangle, displayed width, footprint radii and base inset.
 const sprites={
  arch:[67,43,472,439,145,0,0,0],
  pillar:[679,43,185,445,42,21,14,6],
  root:[1094,39,327,451,78,31,17,8],
  crates:[59,578,423,382,56,28,19,7],
  flame:[610,514,313,451,40,23,13,4],
  wall:[1017,607,482,315,81,44,14,6]
 };
 const layout=fourth?[
  ...[610,924].flatMap(x=>[['pillar',x,360],['pillar',x,580]]),
  ...[175,355,1180,1370].map(x=>['flame',x,365])
 ]:third?[
  ['flame',129,238],['flame',248,238],['crates',134,654],
  ...[447,662,874,1094].flatMap(x=>[['pillar',x,397],['flame',x,656]]),
  ['root',1287,237],['root',1414,400],['crates',1299,809],['flame',1405,657]
 ]:second?[
  ['root',152,261],['flame',306,248],['pillar',396,402],['pillar',858,402],
  ['flame',885,248],['root',986,402],['crates',991,240],
  ['flame',1230,160],['flame',1362,160],['pillar',1237,430],['pillar',1362,430],
  ['crates',136,860],['flame',143,757],
  ['pillar',564,752],['pillar',933,752],['crates',502,865],['root',980,863],
  ['flame',1375,761],['crates',1239,865]
 ]:[
  ['arch',266,606],['arch',1270,606],
  ['root',158,188],['root',360,337],['crates',397,167],['wall',192,311],
  ['pillar',670,193],['pillar',862,193],['pillar',670,330],['pillar',862,330],
  ['flame',767,166],['wall',766,282],
  ['root',1155,187],['pillar',1262,205],['pillar',1215,332],
  ['flame',1376,322],['crates',1405,144],
  ['root',155,721],['pillar',359,713],['crates',132,883],['wall',334,859],
  ['flame',640,685],['flame',895,685],['flame',640,878],['flame',895,878],
  ['pillar',1170,709],['wall',1250,796],['root',1383,834],['crates',1146,877],['crates',1410,685]
 ];
 const props=layout.map(([type,x,z])=>{
  const [sx,sy,sw,sh,w,rx,rz,base]=sprites[type];
  return {type,x,z,sx,sy,sw,sh,w,h:w*sh/sw,rx,rz,base}
 });
 const solids=props.filter(o=>o.rx);
 function walkable(x,z){
  if(!bridges.some(b=>inside(b,x,z))&&!rooms.some(r=>inside(r,x,z)&&
   Math.min(x-r[0],r[2]-x)+Math.min(z-r[1],r[3]-z)>=27))return false;
  return !solids.some(o=>((x-o.x)/o.rx)**2+((z-o.z)/o.rz)**2<1)
 }
 // Resolve axes separately along walls. Substeps also keep narrow obstacles
 // solid if the caller supplies a long stride.
 function step(x,z,dx,dz,canWalk=walkable,slideX){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/3));
  for(let i=0;i<n;i++){
   if(canWalk(x+dx/n,z))x+=dx/n;
   const nextZ=z+dz/n;
   if(canWalk(x,nextZ))z=nextZ;
   else if(slideX&&dz){
    // Follow a tapering edge only on contact. Never jump a gap or center the player.
    const edge=slideX(x,nextZ);
    if(Number.isFinite(edge)&&Math.abs(edge-x)<=3&&canWalk(edge,nextZ)){x=edge;z=nextZ}
   }
  }
  return {x,z}
 }
 function near(p){return stairs.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<42)}
 const lights=[];
 for(const [z,xs] of fourth?[[47,[649,879]],[300,[178,355,661,876,1178,1360]],[762,[644,882]]]:third?[157,576].map(z=>[z,[125,249,471,631,903,1064,1288,1412]]):second?[[177,[298,580,880]],[68,[1297]],[698,[207,595,918,1297]]]:[[94,[188,373,670,876,1172,1358]],[599,[193,389,671,889,1170,1353]]]){
  for(const x of xs)lights.push({x,z})
 }
 const zoom=2.42,viewW=1280/zoom,viewH=720/zoom;
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 function glow(c,x,z,r,color){
  const g=c.createRadialGradient(x,z,0,x,z,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
 }
 // Keep the usual combat distances, converting only at the floor boundary.
 const scale=.35;
 const onFloor=({x,z})=>({x:x*scale,z:z*scale});
 const inBattle=({x,z})=>({x:x/scale,z:z/scale});
 const packs=fourth?[
  [['golem',801,113],['acorn',650,128],['frog',901,143]],
  [['golem',212,488],['slime',265,391],['acorn',333,534],['frog',170,542]],
  [['acorn',682,404],['frog',826,387],['slime',855,515],['mushroom',708,502]],
  [['golem',1334,490],['mushroom',1280,391],['frog',1200,525],['slime',1362,551]],[],
  [['slime',380,821],['acorn',407,900]],[['frog',120,830],['slime',163,894]],[['golem',313,131]],
  [['acorn',1144,812],['frog',1116,893]],[['mushroom',1370,832],['slime',1424,895]],[['golem',1216,140]]
 ]:third?[
  [['slime',134,341],['frog',246,336],['acorn',189,235]],
  [['acorn',472,267],['frog',591,363],['slime',493,353],['mushroom',550,225],['slime',641,270],['frog',622,314]],
  [['golem',974,247],['slime',904,337],['acorn',1078,250],['frog',1033,369],['slime',1009,311],['mushroom',893,239]],
  [['golem',1350,294],['frog',1415,335],['slime',1300,360]],[],
  [['slime',483,691],['acorn',577,781],['frog',617,699],['slime',493,794],['acorn',545,662]],
  [['frog',925,675],['slime',1067,763],['golem',986,719],['slime',897,771],['mushroom',1028,820],['acorn',1031,654]],[]
 ]:second?[
  [
   ['frog',263,367],['slime',495,278],['acorn',680,363],['golem',869,300],
   ['slime',222,267],['frog',610,265],['slime',812,362],['acorn',386,278],
   ['mushroom',944,343],['slime',535,385],['acorn',754,254],['frog',346,352]
  ],
  [['slime',1256,213],['frog',1334,370],['golem',1286,465],['acorn',1360,242],['slime',1235,355],['frog',1292,155]],
  [],
  [['slime',608,813],['acorn',760,771],['frog',892,830],['slime',663,862],['acorn',831,765]],
  [['slime',1250,775],['acorn',1343,853]]
 ]:[
  [['slime',188,239],['frog',337,249]],
  [['acorn',714,209],['mushroom',820,260],['slime',723,337]],
  [['golem',1304,275],['frog',1193,237],['slime',1339,170],['mushroom',1320,354]],
  [],
  [['slime',753,702],['acorn',791,781]],
  [['frog',1210,735],['mushroom',1350,728],['slime',1310,863]]
 ];
 function move(a,dx,dz,canWalk,confine=true,slideX){
  const {x,z}=onFloor(a);
  const next=step(x,z,dx*scale,dz*scale,canWalk,slideX);
  if(confine&&a.room!=null){
   const [l,t,r,b]=rooms[a.room];
   next.x=clamp(next.x,l,r);next.z=clamp(next.z,t,b)
  }
  Object.assign(a,inBattle(next))
 }
 function moonShrine(){
  const stars=[{x:265,z:460,room:1,name:'西の星を灯す'},{x:1272,z:460,room:3,name:'東の星を灯す'}];
  const chests=[{x:201,z:128,room:7,name:'月の宝箱を開ける'},{x:1335,z:128,room:10,name:'月の宝箱を開ける'}];
  const tides=[{x:154,side:0},{x:1382,side:1}];
  let clock=0;
  function tick(dt,p,ally){
   clock=(clock+dt)%7;
   for(const b of tides){
    const crossing=a=>Math.abs(a.x-b.x)<32&&a.z>628&&a.z<740;
    b.active=stars[b.side].lit||clock<3.5||(b.active!==false&&(crossing(p)||crossing(ally)))
   }
  }
  function blocked(x,z){
   if(!open()&&Math.abs(x-768)<45&&Math.abs(z-265)<18)return true;
   if(stars.some((s,i)=>!s.lit&&Math.abs(x-(i?1051:483))<23&&Math.abs(z-467)<36))return true;
   return tides.some(b=>b.active===false&&Math.abs(x-b.x)<36&&z>632&&z<736)
  }
  // Assemble the side chapels from the unmarked paving and matching wall ends.
  function paving(c,base){
   for(const y of [244,716])c.drawImage(base,730,190,76,52,730,y,76,70);
   function chapel(x,y,w,h){
    c.save();c.translate(x,y);
    for(let side=0;side<2;side++){
     c.drawImage(base,528,13,155,196,0,0,w/2,h);
     c.translate(w,0);c.scale(-1,1)
    }
    c.restore()
   }
   function span(x,z,h){
    for(let i=0;i<h;i+=52){
     const n=Math.min(52,h-i);
     c.drawImage(base,730,190,76,n,x,z+i,76,n)
    }
   }
   for(const b of tides){
    const right=b.side===1;
    chapel(right?1115:109,11,312,213);
    chapel(right?1288:39,730,209,234);
    chapel(right?1042:298,730,196,234);
    for(const [x,w] of right?[[969,118],[1172,176]]:[[180,176],[428,133]])c.drawImage(base,430,434,120,76,x,821,w,76);
    span(right?1233:227,171,181);
    if(b.active!==false)span(b.x-38,589,203);
    else{
     c.drawImage(base,730,190,76,52,b.x-38,589,76,44);
     c.drawImage(base,730,190,76,52,b.x-38,735,76,57)
    }
    c.save();c.globalCompositeOperation='lighter';
    glow(c,b.x,685,86,b.active===false?'#765aff66':clock>2.5&&!stars[b.side].lit?'#ff9138aa':'#57eaff80');
    c.restore();
    if(!stars[b.side].lit){
     // A waxing moon counts down to the next crossing. The red rim warns of ebb.
     const phase=clock/7;
     c.save();c.translate(b.x+(right?-1:1)*76,685);
     c.fillStyle='#151334';c.strokeStyle=clock>2.5&&clock<3.5?'#ff9463':'#efce85';c.lineWidth=2;
     c.beginPath();c.arc(0,0,23,0,Math.PI*2);c.fill();c.stroke();
     c.beginPath();c.arc(0,0,17,0,Math.PI*2);c.clip();
     c.fillStyle='#fff2ae';c.fillRect(-18,-18,36,36);
     c.fillStyle='#151334';c.beginPath();c.arc(-34*Math.abs(2*phase-1),0,17,0,Math.PI*2);c.fill();c.restore()
    }
   }
  }
  const open=()=>stars.every(s=>s.lit);
  const near=p=>[...stars,...chests].find(s=>!s.lit&&Math.hypot(p.x-s.x,p.z-s.z)<68);
  function ignite(p,enemies){
   const star=near(p);
   if(!star||enemies.some(e=>e.room===star.room&&e.hp>0))return false;
   star.lit=true;return chests.includes(star)?'chest':'star'
  }
  function layers(c,img,visible,t){
   c.save();c.globalCompositeOperation='lighter';
   for(const s of stars){
    glow(c,s.x,s.z,91+6*Math.sin(3*t),s.lit?'#48faffbc':'#ffb02870');
    if(s.lit)for(let i=0;i<10;i++){
     const u=(i*.1+t*.45)%1;
     glow(c,s.x+33*Math.sin(i*45+t),s.z-u*64,5*(1-u),'#abfffaff')
    }
   }
   for(const chest of chests)visible.push({z:chest.z,paint:()=>c.drawImage(img,chest.lit?512:0,512,512,512,chest.x-34,chest.z-53,68,68)});
   stars.forEach((s,i)=>{
    if(!s.lit)visible.push({z:488,paint:()=>c.drawImage(img,0,0,512,512,(i?1051:483)-43,375,86,128)})
   });
   if(open())glow(c,744,461,135,'#68dbff99');
   else visible.push({z:286,paint:()=>c.drawImage(img,0,0,512,512,714,180,108,128)});
   c.restore()
  }
  function mark(c){
   for(const s of stars){
    c.fillStyle=s.lit?'#0c918e':'#ffcf3f';c.font='bold 164px serif';c.textAlign='center';c.fillText('★',s.x,s.z+55)
   }
   for(const b of tides){
    if(!stars[b.side].lit){c.fillStyle='#ec7044';c.fillRect((b.side?1051:483)-26,419,52,96)}
    c.fillStyle=b.active===false?'#263253':'#62e8ff';c.fillRect(b.x-26,632,52,104)
   }
   for(const b of chests)if(!b.lit){c.fillStyle='#ffb324';c.fillRect(b.x-32,b.z-32,64,64)}
   if(!open()){c.fillStyle='#ec7044';c.fillRect(693,236,150,52)}
  }
  return {record:()=>[...stars,...chests].map(o=>!!o.lit),restore(bits){[...stars,...chests].forEach((o,i)=>o.lit=!!bits[i])},near,ignite,layers,mark,tick,paving,blocked,get open(){return open()}}
 }
 function create(area=null){
  const shrine=fourth?moonShrine():null;
  const roots=third?rootDevices():null;
  const canWalk=area?area.walkable:(x,z)=>walkable(x,z)&&!roots?.blocked(x,z)&&!shrine?.blocked(x,z);
  const start=fourth?698:third?224:second?286:292,startZ=fourth?866:second?806:810;
  let cx=start,cz=startZ,shade;
  const trail=[{x:start-40,z:startZ},{x:start,z:startZ}];
  const visited=new Set([entry]),spawned=new Set();
  // Centre on the entrance, then keep the hero inside the lower safe margin.
  function frame(dt,p,boss,reveal=0){
   const focus=boss&&onFloor(boss);
   const x=focus?clamp(focus.x-viewW*.07,p.x-115,p.x+115):p.x;
   // Keep the crown inside the frame without pushing Ash below the screen.
   const z=boss?.kind==='amberKing'
    ?clamp(focus.z-65,p.z-720/(area.zoom||zoom)*.41,p.z+64)
    :focus?clamp(focus.z-54,p.z-132,p.z+60):p.z;
   const k=1-Math.exp(-dt*(reveal?14:9));
   cx+=((reveal?focus.x-viewW*.07:x)-cx)*k;
   cz+=((reveal?focus.z-54:z)-cz)*k
  }
  function update(dt,p,buddy,m,boss){
   frame(dt,p,boss);
   const i=area?0:rooms.findIndex(r=>inside(r,p.x,p.z));
   if(i!==-1)visited.add(i);
   if(!buddy)return;
   // Follow the actual walk, including its corners, instead of cutting across water.
   const last=trail[trail.length-1];
   if(Math.hypot(p.x-last.x,p.z-last.z)>1)trail.push({x:p.x,z:p.z});
   let d=0;
   for(let j=trail.length-1;j>0;j--){
    const a=trail[j],b=trail[j-1],len=Math.hypot(b.x-a.x,b.z-a.z);
    if(d+len>=40){
     const u=(40-d)/len,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
     const moved=Math.hypot(x-buddy.x,z-buddy.z);
     if(Math.abs(x-buddy.x)>.12)buddy.dir=Math.sign(x-buddy.x);
     buddy.x=x;buddy.z=z;
     Object.assign(buddy,AshWalk.advance(dt,buddy.speed,buddy.phase,m,moved>.01));
     trail.splice(0,j-1);break
    }
    d+=len
   }
  }
  let room=entry;
  const escort={x:start-40,z:startZ,phase:0,speed:0};
  function explore(dt,hero,m,spawn,boss){
   const pos=onFloor(hero);
   if(area){room=0;update(dt,pos,escort,m,boss);return}
   shrine?.tick(dt,pos,escort);
   const i=rooms.findIndex(r=>inside(r,pos.x,pos.z));
   if(i!==room){
    room=i;
    if(i>=0&&!spawned.has(i)){
     spawned.add(i);
     packs[i].forEach(([kind,x,z],j)=>{
      spawn({kind,room:i,...inBattle({x,z}),born:.58+j*.095})
     })
    }
   }
   update(dt,pos,escort,m)
  }
  function arrive(pos){
   roots?.resetTrap();spawned.clear(); // A stair crossing resets encounters, not the map.
   cx=pos.x;cz=pos.z;room=area?0:-1;
   Object.assign(escort,{x:cx-40,z:cz});
   trail.splice(0,trail.length,{x:escort.x,z:cz},{x:cx,z:cz})
  }
  function view(){
   if(area?.zoom){
    const w=1280/area.zoom,h=720/area.zoom;
    return {left:clamp(cx-w*(area.cameraAnchor??.43),0,1024-w),top:clamp(cz-h*.51,0,512-h)}
   }
   return {left:clamp(cx-viewW*.43,0,(area?1024:1536)-viewW),top:area?.bridge?0:clamp(cz-viewH*(area?.id===16?.70:.51),0,(area?512:1024)-viewH)}
  }
  function draw(c,A,p,actors,paint,t){
   const {left,top}=view();
   c.save();c.scale(zoom,zoom);c.translate(-left,-top);
   const base=A[art];
   c.drawImage(base,0,0);
   // Continue the bridge paving through both wall thresholds.
   shrine?.paving(c,base);
   if(second){
    for(const [l,,r] of bridges.slice(0,3)){
     const y=l===1027?287:778;
     for(const x of [l,r-54])c.drawImage(base,1077,289,47,40,x,y,54,42)
    }
    for(const [x,y] of [[181,435],[181,652],[708,435],[708,652],[1271,531],[1271,652]]){
     c.drawImage(base,182,499,50,60,x,y,51,77)
    }
   }
   c.fillStyle='#0d10262e';c.fillRect(left,top,viewW,viewH);
   c.save();c.globalCompositeOperation='lighter';
   for(const {x,z} of lights){
    if(Math.abs(x-cx)>viewW*.7||Math.abs(z-cz)>viewH*.9)continue;
    glow(c,x,z+3,48+3*Math.sin(5*t+x)+2*Math.sin(t*10),'#ff971648')
   }
   glow(c,p.x,p.z-12,112,'#ffc46336');
   c.restore();
   const visible=props.filter(o=>o.x+o.w/2>left&&o.x-o.w/2<left+viewW&&o.z+o.base>top&&o.z-o.h<top+viewH);
   if(roots)roots.layers(c,A.rootTraps,visible,t);
   shrine?.layers(c,A.rootTraps,visible,t);
   // Shadows are below all feet. The alpha silhouettes are drawn as separate
   // sprites, interleaved with BOTH party members by the depth of each base.
   for(const o of visible)if(o.rx){
    c.fillStyle='#140f1e70';c.beginPath();c.ellipse(o.x,o.z,o.rx*1.15,o.rz*.9,0,0,Math.PI*2);c.fill()
   }
   for(const o of [...visible,...actors].sort((a,b)=>a.z-b.z)){
    if(actors.includes(o)){paint(o);continue}
    c.save();const y=o.z+o.base-o.h;
    if(o.paint)o.paint();else c.drawImage(A.vaultProps,o.sx,o.sy,o.sw,o.sh,o.x-o.w/2,y,o.w,o.h);
    if(o.type==='flame'){
     c.globalCompositeOperation='lighter';glow(c,o.x,y+15,32+3*Math.sin(t*4+o.x),'#18fbea50')
    }
    c.restore()
   }
   for(let i=0;i<86;i++){
    const x=i*83%1536+5*Math.sin(i+t),z=i*181%1024+8*Math.cos(t*.8+i);
    if(x<left||x>left+viewW||z<top||z>top+viewH)continue;
    c.fillStyle='#ffe89c';c.globalAlpha=.45+.4*Math.sin(i+2*t);
    c.beginPath();c.arc(x,z,.8,0,Math.PI*2);c.fill()
   }
   c.restore();
   if(!shade){
    shade=c.createRadialGradient(640,360,200,640,360,758);
    shade.addColorStop(0,'transparent');shade.addColorStop(1,'#050b19a8')
   }
   c.save();c.fillStyle=shade;c.fillRect(0,0,1280,720);
   // Small survey map, kept away from the lower-right interaction button.
   c.translate(1086,112);c.scale(.11,.11);
   c.fillStyle='#10141bd9';c.strokeStyle='#d8bb7e';c.lineWidth=10;
   c.beginPath();c.roundRect(0,0,1536,1024,80);c.fill();c.stroke();
   c.fillStyle='#89755b';for(const [x,z,r,b] of bridges)c.fillRect(x,z,r-x,b-z);
   rooms.forEach(([x,z,r,b],i)=>{
    c.fillStyle=visited.has(i)?'#f9d898':'#665e54';c.fillRect(x,z,r-x,b-z)
   });
   roots?.mark(c);shrine?.mark(c);
   c.fillStyle='#45ffef';c.strokeStyle='#123632';c.lineWidth=20;
   c.beginPath();c.arc(p.x,p.z,42,0,2*Math.PI);c.fill();c.stroke();c.restore()
  }
  return {encounters:()=>[...spawned],resumeEncounters(ids){for(const id of ids)spawned.add(id)},level,rooms,stairs,art,roots,shrine,area,move:(a,x,z)=>move(a,x,z,canWalk,!area,area?.slideX),walkable:canWalk,arrive,explore,frame,view,get room(){return room},get escort(){return inBattle(escort)},name:fourth?'月映えの祭殿':third?'絡み根の間':'大樹の地下迷宮',start,startZ,step,update,draw,near,visited}
 }
 return {zoom,scale,onFloor,inBattle,move,create,step,walkable,stairs,rooms,bridges,props,near}
}
const RootVault=vaultMap(1);
RootVault.second=vaultMap(2);

RootVault.third=vaultMap(3);
RootVault.fourth=vaultMap(4);
RootVault.lastLevel=4;
RootVault.floor=level=>[null,RootVault,RootVault.second,RootVault.third,RootVault.fourth][level].create();

// All trap positions are in floor pixels. Only a new run restores the core and chest.
function rootDevices(){
 const core={x:189,z:299},chest={x:1350,z:739,name:'宝箱を開ける'};
 const gates=[300,717];
 let hp=3,opened=false,retract=0,pulse=0,trap=null,delay=2;
 const close=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<=r;
 function blocked(x,z){
  if(hp&&Math.abs(x-1200)<24&&gates.some(y=>Math.abs(y-z)<36))return true;
  return (hp>0&&close(core,{x,z},18))||close(chest,{x,z},16)
 }
 function hit(){
  if(!hp)return;
  pulse=.22;
  if(!--hp)retract=.7;
  return hp
 }
 function near(pos){return !opened&&!hp&&close(pos,chest,48)?chest:null}
 function open(pos){if(!near(pos))return false;opened=true;return true}
 function resetTrap(){trap=null;delay=2}
 function tick(dt,pos,active,impact){
  retract=Math.max(0,retract-dt);pulse=Math.max(0,pulse-dt);
  if(trap){
   const before=trap.age;trap.age+=dt;
   if(before<1&&trap.age>=1)impact(trap,a=>close(trap,a,48));
   if(trap.age>=1.6)resetTrap()
  }else if(active&&(delay-=dt)<=0)trap={x:pos.x,z:pos.z,age:0}
 }
 function layers(c,img,list,t){
  function sprite(index,x,z,w,h,base=5){
   list.push({z,paint:()=>c.drawImage(img,index%3*512,Math.floor(index/3)*512,512,512,x-w/2,z-h+base,w,h)})
  }
  if(hp||retract){
   for(const z of gates)sprite(0,1200,z+26,86,128*(hp?1:retract/.7),18);
   if(hp)sprite(1,core.x,core.z,69+pulse*60,74+3*Math.sin(4*t)+pulse*40,12)
  }
  sprite(opened?4:3,chest.x,chest.z,68,68,15);
  if(!trap)return;
  const {x,z,age}=trap;
  if(age<1){
   c.save();c.globalAlpha=.78+.21*Math.sin(age*26);
   c.drawImage(img,1024,512,512,512,x-56,z-57,112,114);c.restore()
  }else{
   const k=Math.min(1,(age-1)*12,(1.6-age)*4);
   sprite(2,x,z+9,106,k*111,9)
  }
 }
 function mark(c){
  if(hp){
   c.fillStyle='#ff554e';
   for(const z of gates)c.fillRect(1169,z-42,62,84);
   c.beginPath();c.arc(core.x,core.z,55,0,Math.PI*2);c.fill()
  }else if(!opened){c.fillStyle='#ffcf43';c.fillRect(chest.x-40,chest.z-40,80,80)}
 }
 return {record:()=>({hp,opened}),restore(s){hp=s.hp;opened=s.opened;retract=hp?0:1},core,get hp(){return hp},hit,near,open,resetTrap,tick,mark,blocked,layers}
}
