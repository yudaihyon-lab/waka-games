// B1. World units are pixels of the 1536 × 1024 stone floor. Rectangles
// describe where the centre of a character's feet can go (inset from edges).
function vaultMap(level){
 const second=level===2,entry=second?2:3;
 const art=second?'vaultFloor2':'vaultFloor';
 const rooms=second?[
  [120,213,1035,435],[1196,101,1397,534],
  [108,727,307,891],[475,727,1023,891],[1198,727,1404,891]
 ]:[
  [108,130,428,386],[594,130,940,386],[1106,130,1431,386],
  [109,636,433,910],[596,636,948,910],[1106,636,1434,910]
 ];
 const bridges=second?[
  [1027,294,1205,323],[297,784,481,815],[1015,784,1205,815],
  [187,425,226,731],[715,425,752,731],[1278,526,1316,731]
 ]:[
  [421,224,605,256],[932,224,1110,256],
  [423,733,606,768],[942,733,1114,768],
  [237,377,295,646],[1242,377,1299,646]
 ];
 const stairs=second?[{x:208,z:806,name:'上り階段'},{x:1296,z:302,name:'下り階段'}]:[{x:209,z:810,name:'上り階段'},{x:1375,z:234,name:'下り階段'}];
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
 const layout=second?[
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
 function step(x,z,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/3));
  for(let i=0;i<n;i++){
   if(walkable(x+dx/n,z))x+=dx/n;
   if(walkable(x,z+dz/n))z+=dz/n
  }
  return {x,z}
 }
 function near(p){return stairs.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<42)}
 const lights=[];
 for(const [z,xs] of second?[[177,[298,580,880]],[68,[1297]],[698,[207,595,918,1297]]]:[[94,[188,373,670,876,1172,1358]],[599,[193,389,671,889,1170,1353]]]){
  for(const x of xs)lights.push({x,z})
 }
 const zoom=2.18,viewW=1280/zoom,viewH=720/zoom;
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
 const packs=second?[
  [['frog',263,367],['slime',495,278],['acorn',680,363],['golem',869,300]],
  [['slime',1256,213],['frog',1334,370],['golem',1286,465]],
  [],
  [['slime',608,813],['acorn',760,771],['frog',892,830]],
  [['slime',1250,775],['acorn',1343,853]]
 ]:[
  [['slime',188,239],['frog',337,249]],
  [['acorn',714,209],['mushroom',820,260],['slime',723,337]],
  [['golem',1304,275],['frog',1193,237],['slime',1339,170],['mushroom',1320,354]],
  [],
  [['slime',753,702],['acorn',791,781]],
  [['frog',1210,735],['mushroom',1350,728],['slime',1310,863]]
 ];
 function move(a,dx,dz){
  const {x,z}=onFloor(a);
  const next=step(x,z,dx*scale,dz*scale);
  if(a.room!=null){
   const [l,t,r,b]=rooms[a.room];
   next.x=clamp(next.x,l,r);next.z=clamp(next.z,t,b)
  }
  Object.assign(a,inBattle(next))
 }
 function create(){
  const start=second?286:292,startZ=second?806:810;
  let cx=start,cz=startZ,shade;
  const trail=[{x:start-40,z:startZ},{x:start,z:startZ}];
  const visited=new Set([entry]);
  function update(dt,p,buddy,m){
   const k=1-Math.exp(-dt*9);
   cx+=(p.x-cx)*k;cz+=(p.z-cz)*k;
   const i=rooms.findIndex(r=>inside(r,p.x,p.z));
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
  function explore(dt,hero,m,spawn){
   const pos=onFloor(hero);
   const i=rooms.findIndex(r=>inside(r,pos.x,pos.z));
   if(i!==room){
    room=i;
    if(i>=0&&!visited.has(i))packs[i].forEach(([kind,x,z],j)=>{
     spawn({kind,room:i,...inBattle({x,z}),born:.58+j*.095})
    })
   }
   update(dt,pos,escort,m)
  }
  function arrive(pos){
   cx=pos.x;cz=pos.z;room=-1;
   Object.assign(escort,{x:cx-40,z:cz});
   trail.splice(0,trail.length,{x:escort.x,z:cz},{x:cx,z:cz})
  }
  function view(){
   return {left:clamp(cx-viewW*.43,0,1536-viewW),top:clamp(cz-viewH*.51,0,1024-viewH)}
  }
  function draw(c,A,p,actors,paint,t){
   const {left,top}=view();
   c.save();c.scale(zoom,zoom);c.translate(-left,-top);
   const base=A[art];
   c.drawImage(base,0,0);
   // Continue the bridge paving through both wall thresholds.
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
   // Shadows are below all feet. The alpha silhouettes are drawn as separate
   // sprites, interleaved with BOTH party members by the depth of each base.
   for(const o of visible)if(o.rx){
    c.fillStyle='#140f1e70';c.beginPath();c.ellipse(o.x,o.z,o.rx*1.15,o.rz*.9,0,0,Math.PI*2);c.fill()
   }
   for(const o of [...visible,...actors].sort((a,b)=>a.z-b.z)){
    if(actors.includes(o)){paint(o);continue}
    c.save();const y=o.z+o.base-o.h;
    const hidden=actors.some(a=>!a.effect&&a.z<o.z&&a.z>y&&Math.abs(a.x-o.x)<o.w*.47);
    if(hidden)c.globalAlpha=o.type==='arch'?.68:.72;
    c.drawImage(A.vaultProps,o.sx,o.sy,o.sw,o.sh,o.x-o.w/2,y,o.w,o.h);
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
   c.fillStyle='#45ffef';c.strokeStyle='#123632';c.lineWidth=20;
   c.beginPath();c.arc(p.x,p.z,42,0,2*Math.PI);c.fill();c.stroke();c.restore()
  }
  return {level,rooms,stairs,art,move,walkable,arrive,explore,view,get room(){return room},get escort(){return inBattle(escort)},name:'大樹の地下迷宮',start,startZ,step,update,draw,near,visited}
 }
 return {zoom,scale,onFloor,inBattle,move,create,step,walkable,stairs,rooms,bridges,props,near}
}
const RootVault=vaultMap(1);
RootVault.second=vaultMap(2);
