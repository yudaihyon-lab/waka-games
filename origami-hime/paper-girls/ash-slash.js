'use strict';
// The same illustrated frames, grip sockets and attack timing in every scene.
function createAshSlash({actor,armor,mk,equipped,style}){
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const ashKeys=[
 // source cell, hip anchor, sole baseline, fist socket, glove clipping polygon, sword direction
 {cell:[0,0],hip:320,sole:465,grip:[311,346],hand:[[281,328],[306,312],[331,327],[344,351],[331,366],[307,367],[282,351]],angle:-55,dx:0},
 {cell:[512,0],hip:807,sole:465,grip:[701,239],hand:[[678,215],[704,208],[725,222],[730,249],[713,273],[687,268],[675,244]],angle:-143,dx:-10},
 {cell:[1024,0],hip:1284,sole:464,grip:[1365,165],hand:[[1328,161],[1352,137],[1378,135],[1397,151],[1394,171],[1375,193],[1353,193]],angle:-105,dx:3},
 {cell:[0,512],hip:320,sole:983,grip:[430,828],hand:[[399,804],[424,801],[449,815],[458,833],[450,850],[433,856],[413,843],[393,828]],angle:14,dx:32},
 {cell:[512,512],hip:779,sole:984,grip:[848,903],hand:[[811,880],[833,863],[855,868],[875,889],[876,909],[860,927],[834,922],[816,908]],angle:27,dx:24},
 {cell:[1024,512],hip:1275,sole:986,grip:[1269,868],hand:[[1232,850],[1258,832],[1283,841],[1298,860],[1289,879],[1274,891],[1251,881],[1235,866]],angle:-52,dx:0}
];
const ashHeads=[
 {pivot:[318,227],angle:5,poly:[[155,0],[418,0],[418,219],[402,225],[365,232],[330,225],[305,225],[268,235],[223,235],[185,229],[155,208]]},
 {pivot:[776,218],angle:9,poly:[[610,0],[875,0],[875,205],[859,211],[827,218],[789,214],[757,220],[727,223],[722,214],[708,208],[688,212],[678,228],[650,228],[620,210],[610,190]]},
 {pivot:[1237,211],angle:7,poly:[[1088,0],[1334,0],[1334,123],[1327,126],[1327,161],[1317,177],[1298,198],[1274,208],[1237,213],[1200,230],[1164,239],[1130,235],[1106,217],[1090,196]]},
 {pivot:[333,746],angle:4,poly:[[185,512],[449,512],[449,753],[433,765],[399,765],[367,753],[330,742],[290,739],[242,732],[218,717],[202,702],[185,660]]},
 {pivot:[807,770],angle:0,poly:[]},
 {pivot:[1252,751],angle:5,poly:[[1100,512],[1370,512],[1370,747],[1350,753],[1306,752],[1265,746],[1230,754],[1191,755],[1150,747],[1114,723],[1100,688]]}
];
function ashHeadDraw(ctx,sheet,k,adjust){
 const [cx,cy]=k.cell,head=ashHeads[ashKeys.indexOf(k)];
 const draw=()=>ctx.drawImage(sheet,cx,cy,512,512,0,0,512,512);
 if(!adjust||!head.angle){draw();return;}
 function path(){head.poly.forEach(([x,y],i)=>i?ctx.lineTo(x-cx,y-cy):ctx.moveTo(x-cx,y-cy));ctx.closePath();}
 ctx.save();ctx.beginPath();ctx.rect(0,0,512,512);path();ctx.clip('evenodd');draw();ctx.restore();
 // Keep a narrow existing hair/scarf overlap under the turning head.
 ctx.save();ctx.beginPath();path();ctx.clip();const seam=[211,193,211,716,0,733][ashKeys.indexOf(k)]-cy;
 ctx.beginPath();ctx.rect(0,seam,512,512-seam);ctx.clip();draw();ctx.restore();
 ctx.save();ctx.translate(head.pivot[0]-cx,head.pivot[1]-cy);ctx.rotate(head.angle*Math.PI/180);ctx.translate(cx-head.pivot[0],cy-head.pivot[1]);ctx.beginPath();path();ctx.clip();draw();ctx.restore();
}

// Reuse the approved hand-drawn poses, but change their order and timing so
// the return strike rises and the finisher has a deliberate overhead wind-up.
const ashCombos=[
 null,
 {duration:.30,hit:.11,frames:[[0,0],[.025,1],[.075,2],[.105,3],[.145,4],[.235,5]],trail:[2,3,4]},
 {duration:.30,hit:.10,frames:[[0,4],[.055,3],[.10,2],[.235,5]],trail:[4,3,2]},
 {duration:.38,hit:.17,frames:[[0,2],[.163,3],[.208,4],[.305,5]],trail:[2,3,4]}
];
function ashComboPose(p){
 const combo=Math.max(1,Math.min(3,p.combo||1)),seq=ashCombos[combo],elapsed=clamp(seq.duration-p.melee,0,seq.duration);
 let idx=seq.frames[0][1];for(const f of seq.frames)if(elapsed+1e-8>=f[0])idx=f[1];
 if(p.comboQueued&&idx===5)idx=combo===1?4:combo===2?2:5;
 const power=combo===3?Math.max(0,1-Math.abs(elapsed-.20)/.14):0;
 return {combo,seq,elapsed,idx,power};
}
function drawAshTrail(c,pose,weapon,s){
 const {seq,elapsed,combo}=pose,age=elapsed-seq.hit;
 if(age<-.018||age>.12)return;
 const opacity=clamp(1-Math.max(0,age)/.12,0,1)*.65;
 const n=weapon?130*equipped().range:26,inner=weapon?86*equipped().range:16,angles=seq.trail.map(i=>ashKeys[i]);
 // Interpolate the actual tip arc between the drawn hand positions.
 const points=[];for(let j=0;j<angles.length-1;j++){const a=angles[j],b=angles[j+1];for(let k=0;k<=6;k++){
  const t=k/6,q=a.angle+(b.angle-a.angle)*t,rad=q*Math.PI/180;
  const x=(a.grip[0]-a.hip)*s+(b.grip[0]-b.hip-a.grip[0]+a.hip)*s*t+(a.dx+(b.dx-a.dx)*t)*.58;
  const y=(a.grip[1]-a.sole)*s+(b.grip[1]-b.sole-a.grip[1]+a.sole)*s*t;
  points.push({x,y,rad});
 }}
 const count=Math.max(3,Math.ceil(points.length*clamp((age+.04)/.075,.18,1))),part=points.slice(0,count);
 c.save();c.globalAlpha*=opacity*(weapon?1:.48);c.fillStyle=weapon?style().light:'#f7e4d2';c.beginPath();
 for(let i=0;i<part.length;i++){const q=part[i],r=n*(combo===3?1.16:1);const x=q.x+Math.cos(q.rad)*r,y=q.y+Math.sin(q.rad)*r;i?c.lineTo(x,y):c.moveTo(x,y);}
 for(let i=part.length-1;i>=0;i--){const q=part[i],r=n-(n-inner)*Math.sin(Math.PI*i/Math.max(1,part.length-1));c.lineTo(q.x+Math.cos(q.rad)*r,q.y+Math.sin(q.rad)*r);}
 c.closePath();c.fill();c.strokeStyle=style().color;c.lineWidth=3;c.stroke();c.restore();
}
function drawAshSlash(c,sheet,weapon,p,x,y,rigScale){
 const pose=ashComboPose(p),{idx,combo,power}=pose;
 // The illustrated attack frames have a larger native body than the walk rig.
 // Calibrate to the standing rig's proportions, anchored at the soles.
 const k=ashKeys[idx],cx=k.cell[0],cy=k.cell[1],s=rigScale*(.40/.46);
 c.save();c.translate(x,y);c.scale(p.meleeDir||p.dir,1);
 drawAshTrail(c,pose,weapon,s);
 c.translate(k.dx*.58+power*11-(k.hip-cx)*s,-(k.sole-cy)*s);c.scale(s,s);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 ashHeadDraw(c,sheet,k,true);
 if(weapon){
  const h=220*.44/.46*rigScale/s,w=h*(weapon.naturalWidth||weapon.width)/(weapon.naturalHeight||weapon.height);
  c.save();c.translate(k.grip[0]-cx,k.grip[1]-cy);c.rotate((k.angle+48)*Math.PI/180);
  c.drawImage(weapon,-w*.235,-h*.79,w,h);c.restore();
  c.save();c.beginPath();k.hand.forEach(([hx,hy],i)=>i?c.lineTo(hx-cx,hy-cy):c.moveTo(hx-cx,hy-cy));c.closePath();c.clip();
  c.drawImage(sheet,cx,cy,512,512,0,0,512,512);c.restore();
 }
 c.restore();
}


const joints=[
 [297,279,281,311,'M270 274Q295 242 320 267L313 297 301 311 340 334 342 370 304 376 261 337 254 305Z',302,309,0],
 [258,258,207,268,'M269 239L277 265 253 284 212 294 172 285 162 252 158 222 188 204 217 224 220 249Z',279,297,-4],
 [257,244,298,213,'M236 242L270 207 340 130 382 132 382 180 295 252 255 266 238 257Z',257,299,0],
 [331,267,375,289,'M311 253Q328 233 356 253L474 307 464 356 416 352 325 296 305 273Z',292,311,17],
 [282,299,301,337,'M256 293Q266 266 296 282L376 398 350 430 295 393 253 311Z',241,326,22],
 [223,289,207,322,'M203 278Q229 248 247 279L234 315 283 351 253 388 183 344 182 313Z',240,319,0]
];
function prepare(i,sheet){
 const k=ashKeys[i],[sx,sy,ex,ey,path,tx,ty,tilt]=joints[i],hx=k.grip[0]-k.cell[0],hy=k.grip[1]-k.cell[1];
 const frame=mk(512,512),ctx=frame.getContext('2d');ashHeadDraw(ctx,sheet,k,true);
 const arm=new Path2D(path),upper=new Path2D();upper.arc(sx,sy,Math.hypot(ex-sx,ey-sy)+6,0,Math.PI*2);
 const cut=mk(512,512),b=cut.getContext('2d');b.clip(arm);b.drawImage(frame,0,0);
 const body=mk(512,512),g=body.getContext('2d');g.drawImage(frame,0,0);g.globalCompositeOperation='destination-out';g.fill(arm);
 // Local-space art is bound to the same shoulder/elbow sockets as the equipment.
 const a=Math.atan2(sy-ey,ex-sx),d=Math.atan2(hy-ey,hx-ex);
 return {frame,body,cut,upper,sx,sy,ex,ey,hx,hy,tx,ty,tilt,angle:-a,fore:d}
}
function joint(c,x,y,angle){
 c.translate(x,y);c.rotate(angle)
}
function link(c,im,x,y,r,len,w,start,end){
 c.save();joint(c,x,y,r-Math.PI/2);
 const h=len/(end-start);c.drawImage(im,-w/2,-h*start,w,h);c.restore()
}
const poses=[];
function drawArmoredSlash(c,sheet,blade,p,x,y,scale){
 if(!armor()||!blade)return drawAshSlash(c,sheet,blade,p,x,y,scale);

 const pose=ashComboPose(p),i=pose.idx,k=ashKeys[i],q=poses[i]||(poses[i]=prepare(i,sheet)),s=scale*.4/.46;
 const {sx,sy,ex,ey,hx,hy,tx,ty,tilt,angle,fore}=q;
 c.save();c.translate(x,y);c.scale(p.meleeDir||p.dir,1);drawAshTrail(c,pose,blade,s);
 c.translate(k.dx*.58+pose.power*11-(k.hip-k.cell[0])*s,-(k.sole-k.cell[1])*s);c.scale(s,s);
 const id=armor(),parts=AshArmor.wear(actor(),id).images;
 c.drawImage(q.body,0,0);
 if(id){
  c.save();joint(c,tx,ty,tilt*Math.PI/180);c.scale(.59,.59);c.translate(-364,-517);
  c.clip(new Path2D('M298 437Q340 390 425 446L452 517L411 537L300 532Z M295 562L454 557L473 601Q389 632 267 603Z'));
  c.drawImage(parts.body.img,0,0,514,680);c.restore()
 }
 const l1=Math.hypot(ex-sx,ey-sy),l2=Math.hypot(hx-ex,hy-ey);

 function skin(upper){
  c.save();c.rotate(upper?-angle:-fore);
  c.translate(upper?-sx:-ex,upper?-sy:-ey);
  if(upper)c.clip(q.upper);
  else{const all=new Path2D();all.rect(0,0,512,512);all.addPath(q.upper);c.clip(all,'evenodd')}
  c.drawImage(q.cut,0,0);c.restore()
 }
 c.save();joint(c,sx,sy,angle);
 skin(true);
 c.save();joint(c,l1,0,fore-angle);
 skin(false);
 link(c,parts.foreArm.img,0,0,0,l2,55,.05,.74);
 c.restore();
 link(c,parts.upperArm.img,0,0,0,l1,i===1?54:61,.28,.88);
 c.restore();
 c.save();joint(c,hx,hy,(k.angle+48)*Math.PI/180);
 const h=242,w=h*blade.width/blade.height;c.drawImage(blade,-w*.235,-h*.79,w,h);c.restore();
 c.save();c.beginPath();k.hand.forEach(([u,v],j)=>j?c.lineTo(u-k.cell[0],v-k.cell[1]):c.moveTo(u-k.cell[0],v-k.cell[1]));c.closePath();c.clip();c.drawImage(sheet,...k.cell,512,512,0,0,512,512);c.restore();
 c.restore()
}

return {ashCombos,drawAshSlash,drawArmoredSlash}
}
