const sailPortrait=new Image();
sailPortrait.src=new URL('../art/sail-face-fast.webp',document.currentScript.src).href;
// Two rows of three heads, registered to the same neck as the original pair.
const SailFaces=(()=>{
 const cells={shock:0,worry:1,angry:2,kind:3,think:4,grin:5};
 const url=new URL('../art/sail-expressions.webp',document.currentScript.src);
 const sheet=new Image();
 return {
  prepare(){if(!sheet.src)sheet.src=url.href},
  draw(g,face){
   const cell=cells[face];
   if(!Number.isInteger(cell)||!sheet.naturalWidth)return false;
   const size=sheet.naturalWidth/3;
   g.drawImage(sheet,cell%3*size,Math.floor(cell/3)*size,size,size,-126,-191,231,231);
   return true
  }
 }
})();
// Sheet art faces left. The boot trajectory is evaluated in Ash's right-facing coordinates.
const sailTownScale=.49;
const SailMotion=(()=>{
 const rig={config:PaperGirlsRig.makeConfig({id:'adventurer',walkStride:42,walkLift:18,bootW:81,bootPivot:[.37,.16]}),
  images:{boot:{img:{width:247,height:230}}}};
 const impact=.46,uppercut=.94,period=1.7;
 // seconds, lower grip x/y, haft angle, hip shift, compression, torso lean
 const beats=[
  [0,-4,-94,-1.21,5,7,.06],
  [.14,-33,-156,-.94,15,15,-.04],
  [.30,-112,-305,-.32,19,-6,-.20],
  [.35,-122,-316,-.17,7,-7,-.13],
  [.395,-166,-281,-.41,-15,5,.12],
  [.435,-197,-201,-.78,-32,17,.32],
  [impact,-185,-135,-1.68,-41,27,.46],
  [.50,-185,-135,-1.68,-45,36,.56],
  [.56,-185,-135,-1.68,-45,36,.56],
  [.64,-178,-136,-1.67,-40,30,.49],
  [.77,-144,-135,-1.68,-27,33,.39],
  [.84,-143,-135,-1.68,-27,35,.37],
  [.89,-159,-144,-1.65,-34,17,.20],
  [uppercut,-199,-222,-1.06,-31,-1,.04],
  [.998,-153,-310,-.42,-6,-10,-.16],
  [1.07,-117,-315,-.17,12,-7,-.22],
  [1.16,-113,-302,-.21,15,-3,-.18],
  [1.29,-80,-208,-.28,8,4,-.03],
  [1.41,1,-94,-1.27,1,13,.10],
  [1.5,-4,-94,-1.21,5,7,.06]
 ];
 function pose(t){
  let j=1;while(j<beats.length-1&&beats[j][0]<t)j++;
  const a=beats[j-1],b=beats[j],d=b[0]-a[0],u=Math.min(1,Math.max(0,(t-a[0])/d));
  return a.slice(1).map((n,i)=>{
   const k=i+1,v=b[k]-n;
   function slope(p){
    if(!p||p>=beats.length-1)return 0;
    const l=beats[p-1],m=beats[p],r=beats[p+1];
    const x=(m[k]-l[k])/(m[0]-l[0]),y=(r[k]-m[k])/(r[0]-m[0]);
    return x*y>0?2*x*y/(x+y):0
   }
   return n+v*u*u*(3-2*u)+d*u*(1-u)*((1-u)*slope(j-1)-u*slope(j))
  })
 }
 // A loaded stride holds the weight longer on the supporting boot.
 const runHz=1.89;
 // Normal walking reaches 255 px/s. Blend into a run only above that pace.
 function gaitMix(speed){
  const blend=PaperGirlsRig.ashGaitMix(rig.config,{speed});
  const u=Math.max(0,Math.min(1,(speed-255)/100));
  blend.run=u*u*(3-2*u);
  blend.walk=1-blend.idle-blend.run;
  return blend
 }
 function advance(dt,speed,phase,v){
  const next=AshWalk.advance(dt,speed,phase,{v,run:v>300},v>10);
  const run=gaitMix(next.speed).run;
  next.phase=phase+dt*(1.9+(runHz-1.9)*run)*Math.min(1,next.speed/210);
  return next
 }
 // Leave the same space on either side of a stationary leader, including at doors.
 function behind(x,dir,gap,left,right){
  const target=x-dir*gap;
  return target<left||target>right?x+dir*gap:target
 }
 function move(b,dt,x,z,limit,scale=1){
  const dx=x-b.x,dz=z-b.z,d=Math.hypot(dx,dz);
  const step=Math.min(d,limit*dt,d*dt*12);
  if(d>.01){b.x+=dx*step/d;b.z+=dz*step/d}
  if(Math.abs(dx)>4)b.dir=Math.sign(dx);
  const v=Math.min(405,step*scale/Math.max(.001,dt));
  Object.assign(b,advance(dt,b.speed,b.phase,v));
  return d
 }
 function escort(b,dt,x,dir,gap,left,right){
  return AshWalk.followLane(b,dt,x,dir,gap,left,right,advance)
 }
 return {rig,gaitMix,period,impact,uppercut,pose,runHz,advance,behind,move,escort}
})();
// Sheet coordinates, rendered width and sockets. Both sides share the same full limb art.
const SailSkin={
 thigh:[180,43,263,549,68,117,445],shin:[825,40,226,552,46,115,484],
 upper:[178,664,267,535,74,120,447],fore:[822,663,221,534,43,102,464],
 height:442,leg:[54,53],grip:84,extension:54,
 // Source rectangle and socket-relative destination. Optional sheets override individual slots.
 slots:{
  axe:[942,428,221,369,-30,-211,158,264],
  boot:[486,907,247,230,-51,-12,81,75.43],
  glove:[518,517,188,245,-26,-35,52,67],
  coat:[864,44,347,247,-92,-135,177,126],
  belt:[864,265,347,144,-92,-54,177,74],
  cape:[852,816,346,433,-53,-23,161,210]
 }
};
// Shared by the character and the axe trail. Neither shoulder may stretch
// to compensate for an out-of-reach keyframe.
function sailReach(chest,lean,elapsed,hx,hy,angle,skin,bob=0,cycle=0,move=0,run=0){
 const {at,point}=PaperBones,beat=cycle*2;
 const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
 // Let the guiding hand slide toward the rear hand on the downstroke.
 const lift=smooth((elapsed-.09)/.19)*(1-smooth((elapsed-1.17)/.24));
 const slide=smooth((elapsed-.34)/.13)*(1-smooth((elapsed-.90)/.27));
 const spacing=skin.grip-26*slide;
 const target=at(point(hx+Math.sin(cycle)*3*move-run*38,hy+bob-run*(14+6*Math.cos(beat-2.7))),angle,0,lift*skin.extension);
 const near=at(chest,lean,14-32*lift,-78),farRoot=at(chest,lean,-51,-78);
 const grip=PaperBones.toolGrip(near,farRoot,target,angle,spacing,skin.height);
 return {near,farRoot,grip,spacing}
}
function sailSkeleton(time,phase,armed,laugh,elapsed,speed,skin=SailSkin,seated=false,pose=SailMotion.pose){
 const {at,joint,point}=PaperBones,{rig}=SailMotion;
 const blend=SailMotion.gaitMix(speed),move=1-blend.idle;
 const cycle=phase*Math.PI*2,breath=Math.sin(time*2.1);
 const [hx,hy,angle,shift,sink,tilt]=pose(elapsed);
 // Each foot takes the load just after contact. The pack settles after the torso.
 const run=blend.run,beat=cycle*2;
 const load=Math.cos(beat-1.29),roll=Math.sin(cycle-.4)*run;
 const bounce=4+11*load+2*Math.cos(2*beat-2.58);
 const breathing=Math.min(1,Math.max(0,(.36-elapsed)/.18,(elapsed-1.14)/.2));
 const bob=2*breath*blend.idle*breathing+3*Math.cos(beat-.4)*blend.walk+bounce*run;
 const lean=-tilt-.13*blend.walk-run*(.39+.067*Math.cos(beat-1.89)+.025*Math.sin(cycle));
 const waist=lean*.32;
 const hip=point(shift+roll*4,-111+sink+bob),chest=at(hip,waist,0,-32),neck=at(chest,lean,-6,-108);
 const head=lean*.55+.2*(tilt-pose(Math.max(0,elapsed-.054))[5])+(laugh?.12+.08*Math.sin(time*19):.025*Math.sin(time*3))+.04*run*Math.cos(beat-2.6);
 const pack=run*(.11*Math.cos(beat-2.92)-.07);
 const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
 const step=smooth((elapsed-.24)/.19),back=smooth((elapsed-1.10)/.30);
 function leg(far){
  if(seated){
   const root=at(hip,0,far?-17:14,-8),knee=at(root,0,-63,7),ankle=at(knee,0,-8,35);
   return {root,knee,ankle,socket:at(ankle,0,0,21),r:0,cuff:0,flex:0}
  }
  let x=0,y=0,r=0;
  for(const mode of ['idle','walk','run']){
   const w=blend[mode];if(!w)continue;
   const t=(phase+(far?.5:0))%1;
   const age=mode==='run'?(t<.38?t*.31/.38:.31+(t-.38)*.69/.62):t;
   const a=PaperGirlsRig.gait(rig,age,0,0,mode,far);
   // Keep clearance between the rear ankle and the loaded hip throughout recovery.
   const recovery=Math.max(0,(age-.31)/.69);
   const drop=mode==='run'?21*Math.sin(Math.PI*recovery)**2:0;
   x-=a.x*w;y+=(a.y+drop)*w;r-=a.a*w
  }
  x+=(far?-1:1)*(armed?49:21)*blend.idle;
  if(far){x-=23*(step-back);y-=18*Math.abs(Math.sin(Math.PI*(step+back)))}
  // Keep the support point from Ash's gait. Roll the heel around the
  // ball of the foot instead of pitching the whole boot through the floor.
  const drive=far?0:blend.idle*(.27*smooth((elapsed-.33)/.16)*(1-smooth((elapsed-.58)/.35))
   +.31*smooth((elapsed-.79)/.19)*(1-smooth((elapsed-1.07)/.21)));
  const sole=61.64,ballX=-26,tipX=-46;
  const toeOff=Math.min(.26,Math.max(0,-r));
  const flex=toeOff+drive;
  const oldBall=at(point(x,y),r,ballX,sole);
  const tip=at(oldBall,r,tipX-ballX,0);
  const ball=at(tip,r+toeOff,ballX-tipX,0);
  r-=drive;
  const ankle=at(ball,r,-ballX,-sole),root=at(hip,waist,far?-19:19,-10);
  // Solve the knee against a socket inside the heel, in boot coordinates.
  // Even in a deep lunge the lower leg must enter through the top of the boot.
  const pivot=at(ankle,r,0,11),socket=at(ankle,r,0,21);
  const span=Math.hypot(root.x-pivot.x,root.y-pivot.y);
  const depth=.68+.32*smooth((span-31)/76);
  const raw=joint(root,pivot,skin.leg[0]*depth,skin.leg[1]*depth,1);
  const local=at(point(0,0),-r,raw.x-socket.x,raw.y-socket.y);
  const rise=Math.max(32,-local.y);
  const slope=Math.max(-.82,Math.min(.82,local.x/rise));
  const knee=at(socket,r,slope*rise,-rise);
  const cuff=Math.atan(slope)*.76;
  const collar=at(socket,r+cuff,0,-28);
  return {root,knee,socket,ankle,r,ball,tip,flex,cuff,collar,heel:at(ankle,r,24,sole)}
 }
 const {near,farRoot,grip,spacing}=sailReach(chest,lean,elapsed,hx,hy,angle,skin,bob,cycle,move,run);
 function arm(far){
  const root=far?farRoot:near;
  if(armed){
   const hand=at(grip,angle,0,far?-spacing:0);
   const [,elbow]=PaperBones.arm(root,hand,skin.height);
   const wrist=at(hand,Math.atan2(elbow.x-hand.x,hand.y-elbow.y),0,-17);
   return {root,elbow,hand,wrist,r:angle+Math.PI/2}
  }
  const a=cycle+(far?Math.PI:0);
  const swing=seated?.12:-.68*Math.cos(a-.08)*blend.walk+run*(-.48-.87*Math.cos(a-.32));
  const elbow=at(root,swing,0,skin.height*.092);
  const r=seated?1.68:swing+.36+.12*Math.sin(a)*move+run*(1.05+.12*Math.sin(a-.64));
  return {root,elbow,wrist:at(elbow,r,0,25),hand:at(elbow,r,0,skin.height*.094),r}
 }
 const lag=d=>pose(Math.max(0,elapsed-d))[5];
 const cape=[0,.06,.13].map((d,i)=>-.06-.17*move+.055*Math.sin(time*3-i*.55)+1.25*(lag(d)-tilt)-.18*lag(d)+run*(.14+.095*Math.cos(beat-2.35-i*.62)));
 return {hip,chest,neck,head,lean,waist,grip,angle,cape,pack,legs:[leg(true),leg(false)],arms:[arm(true),arm(false)]}
}
// Feather the inside contour of the elbow into the forearm, retaining the outer ink line.
const sailElbows=new WeakMap();
function sailElbow(atlas){
 if(sailElbows.has(atlas))return sailElbows.get(atlas);
 const patch=document.createElement('canvas');patch.width=96;patch.height=150;
 const ctx=patch.getContext('2d');
 ctx.drawImage(atlas,873,772,120,190,0,0,96,150);
 ctx.globalCompositeOperation='destination-in';
 ctx.translate(48,75);ctx.scale(48,75);
 const fade=ctx.createRadialGradient(0,0,.19,0,0,1);
 fade.addColorStop(0,'#fff');fade.addColorStop(.58,'#ffffffdc');fade.addColorStop(1,'#ffffff00');
 ctx.fillStyle=fade;ctx.fillRect(-1,-1,2,2);
 sailElbows.set(atlas,patch);return patch
}
// Lowest point of the curved blade in the 221 x 249 head sprite at impact.
// The mirrored haft and the grip extension cancel in the planted pose.
function sailEdge(elapsed){
 const [x,y,a,shift,sink,tilt]=SailMotion.pose(elapsed);
 const chest=PaperBones.at({x:shift,y:-111+sink},-tilt*.32,0,-32);
 const {grip}=sailReach(chest,-tilt,elapsed,x,y,a,SailSkin);
 return PaperBones.at(grip,a,30-201*158/221,-211-SailSkin.extension+107*179/249)
}
function sailLanding(actor,scale){
 const edge=sailEdge(SailMotion.impact);
 return {x:actor.x-actor.dir*scale*edge.x,offsetY:scale*edge.y}
}
// Trace the axe edge through its actual poses, keeping the rising cut readable.
function sailStroke(g,t){
 const {impact,uppercut}=SailMotion;
 const age=t-impact;
 if(age>=0&&age<.32){
  const edge=sailEdge(impact);
  g.save();g.translate(edge.x,edge.y);
  const u=age/.32;
  g.globalAlpha*=1-u;
  g.fillStyle='#ffe7a5';g.beginPath();g.ellipse(0,-2,29+80*u,5*(1-u),0,0,Math.PI*2);g.fill();
  for(let i=0;i<16;i++){
   const vx=(i%2?-1:1)*(38+i*6),h=30+((i*31)%56);
   g.save();g.translate(vx*u,-h*4*u*(1-u));g.rotate(i+u*5);
   g.fillStyle=i%3?'#ffd987':'#fff6cf';g.fillRect(-2,-4,4,8);g.restore()
  }
  g.restore()
 }
 const rising=t>=uppercut-.054&&t<uppercut+.19;
 if(!rising&&(age<-.084||age>.074))return;
 const start=rising?uppercut-.054:impact-.084,end=rising?uppercut+.095:impact;
 const tail=Math.max(start,t-(rising?.095:.074)),tip=Math.min(end,t);
 if(tail>=tip)return;
 const p=[];
 for(let i=0;i<=18;i++){
  p.push(sailEdge(tail+(tip-tail)*i/18))
 }
 g.save();g.lineCap='round';
 g.globalAlpha*=Math.min(1,(tip-tail)/.048);
 for(let k=0;k<2;k++){
  g.strokeStyle=k?'#fff8cd':'#ffba537a';
  for(let i=1;i<p.length;i++){
   g.lineWidth=(k?4:19)*Math.sin(Math.PI*(i-.5)/18);
   g.beginPath();g.moveTo(p[i-1].x,p[i-1].y);g.lineTo(p[i].x,p[i].y);g.stroke()
  }
 }
 g.restore()
}
// Axe head coordinates are relative to the hand, including the extended combat grip.
function sailBlade(g,id){
 if(!id)return;
 const green=id===2;
 const steel=g.createLinearGradient(23,-200,113,-89);
 [green?'#164436':'#21334a',green?'#96edbe':'#daeff6',green?'#347458':'#71899f',green?'#15392d':'#26394d'].forEach((v,i)=>steel.addColorStop(i/3,v));
 function shape(d,fill,stroke='#382a20',w=3){
  const path=new Path2D(d);g.fillStyle=fill;g.fill(path);g.strokeStyle=stroke;g.lineWidth=w;g.stroke(path)
 }
 g.save();g.lineJoin='round';
 shape('M-22 -183H19L24 -151Q61 -154 33 -209Q100 -202 118 -133L126 -90L109 -97Q87 -50 27 -39Q78 -118 15 -114L-24 -109Z',steel);
 shape('M33 -209Q100 -202 118 -133L126 -90L109 -97Q87 -50 27 -39Q115 -99 87 -155Q79 -180 33 -209Z','#e1faff','#577580',2);
 shape('M-24 -183H22V-111H-24Z',green?'#734825':'#493634');
 for(const y of [-182,-122]){g.fillStyle=green?'#e4bd66':'#acbbc7';g.fillRect(-25,y,49,9)}
 shape('M0 -163L12 -148L0 -132L-12 -148Z',green?'#82f0b2':'#c7d4df');
 if(green)shape('M39 -142Q75 -162 69 -181Q96 -134 49 -116L72 -147Z','#edc66d');
 g.restore()
}
function sailLeather(g){
 g.save();g.lineJoin='round';
 const panel=new Path2D('M-63 -91L-28 -111L4 -78L46 -110L74 -78L49 -19L-46 -19Z');
 g.fillStyle='#69412d';g.fill(panel);g.strokeStyle='#382721';g.lineWidth=5;g.stroke(panel);
 g.strokeStyle='#bb8652';g.lineWidth=9;g.stroke(new Path2D('M-51 -91L30 -23M50 -93L-31 -22'));
 g.fillStyle='#e2b465';g.fillRect(-9,-64,18,17);g.restore()
}
function drawSail(g,img,limbs,hands,x,y,s,dir,time,phase=0,armed=false,face=false,elapsed=0,speed=0,debug=false,skin=SailSkin,seated=false,gear={},pose=SailMotion.pose){
 const {mount,at,bone}=PaperBones;
 const laugh=face===true||face==='laugh';
 const {hip,chest,neck,head,lean,waist,grip,angle,cape,pack,legs,arms}=sailSkeleton(time,phase,armed,laugh,elapsed,speed,skin,seated,pose);
 g.save();g.translate(x,y);g.scale(-dir*s,s);
 if(armed&&!debug&&pose===SailMotion.pose)sailStroke(g,elapsed);
 const slot=id=>g.drawImage(skin.sheets?.[id]||img,...skin.slots[id]);
 function axe(){slot('axe');sailBlade(g,gear.sailAxe)}
 function boot({ankle,r,flex,cuff}){
  const [u,v,w,h,left,top,width,height]=skin.slots.boot;
  const image=skin.sheets?.boot||img;
  const right=left+width,bottom=top+height;
  function section(x,y,x2,y2){
   g.drawImage(image,u+(x-left)*w/width,v+(y-top)*h/height,
    (x2-x)*w/width,(y2-y)*h/height,x,y,x2-x,y2-y)
  }
  mount(g,ankle,r,()=>{
   // Piecewise affine joints keep both sides of each seam coincident.
   const bend=-26,instep=21;
   g.save();g.translate(0,instep);g.transform(1,0,-Math.sin(cuff),Math.cos(cuff),0,0);
   g.translate(0,-instep);section(left,top,right,instep+.65);g.restore();
   section(bend,instep,right,bottom);
   g.translate(bend,0);g.transform(Math.cos(flex),Math.sin(flex),0,1,0,0);
   g.translate(-bend,0);section(left,instep,bend+.65,bottom)
  })
 }
 function leg(l){
  const {root,knee,socket}=l;
  bone(g,limbs,skin.shin,knee,socket);
  bone(g,limbs,skin.thigh,root,knee);
  boot(l)
 }
 function arm({root,elbow,wrist}){
  bone(g,limbs,skin.fore,elbow,wrist);
  bone(g,limbs,skin.upper,root,elbow);
  mount(g,elbow,Math.atan2(elbow.x-wrist.x,wrist.y-elbow.y),()=>{
   g.drawImage(sailElbow(limbs),-16,-6,32,44)
  })
 }
 function cuff({hand,elbow}){
  mount(g,hand,Math.atan2(elbow.x-hand.x,hand.y-elbow.y),()=>{
   g.drawImage(hands,272,218,447,200,-24,-42,48,24)
  })
 }
 function glove({hand,r},far=false){
  mount(g,hand,r,()=>{
   if(!armed){
    // Mirror the off-hand thumb around the wrist, keeping the wrist socket fixed.
    if(far){g.scale(-.91,.94);g.filter='brightness(.78)'}
    slot('glove');return
   }
   const u=far?1013:218;
   // Show the wrapping thumb and fingers over the shaft, leaving its upper rim visible.
   if(far){
    // The sleeve and cuff are behind the shaft. Keep the complete knuckle silhouette.
    g.drawImage(hands,u,374,550,409,-32,-23,64,48);return
   }
   g.beginPath();
   g.roundRect(-32,-22,64,48,17);
   g.clip();
   g.drawImage(hands,u,374,550,409,-32,-23,64,48)
  })
 }
 function haft(lower){
  mount(g,grip,angle,()=>{
   g.scale(-1,1);
   // Keep the head, pommel and their proportions. Extend only the wooden shaft.
   const ext=skin.extension;
   if(!lower){g.drawImage(img,942,428,221,249,-30,-211-ext,158,179);g.save();g.translate(0,-ext);sailBlade(g,gear.sailAxe);g.restore()}
   g.drawImage(img,942,676,221,59,-30,-34-ext,158,43+ext);
   g.drawImage(img,942,734,221,63,-30,8,158,45)
  })
 }
 // The far fist stays behind the head, chest, legs and near sleeve even on the upswing.
 arm(arms[0]);
 if(armed){cuff(arms[0]);haft(false)}
 glove(arms[0],true);
 // A continuous bend keeps the trim intact as the cloak follows the chest.
 mount(g,at(chest,lean,45,-104),lean,()=>{
  const [u,v,w,h,left,top,width,height]=skin.slots.cape;
  for(let i=0;i<3;i++){
   g.transform(1,0,-Math.tan(cape[i])+ (i?Math.tan(cape[i-1]):0),1,0,0);
   g.drawImage(skin.sheets?.cape||img,u,v+h*i/3,w,h/3,left,i?0:top,width,height/3+.5);
   g.translate(0,height/3+(i?0:top))
  }
 });
 if(!armed&&!seated)mount(g,at(chest,lean,111,24),lean-.22+pack,axe);
 g.save();g.filter='brightness(.80)';leg(legs[0]);g.restore();leg(legs[1]);

 g.save();if(debug)g.globalAlpha*=.23;
 mount(g,chest,lean,()=>{slot('coat');if(gear.sailArmor)sailLeather(g)});
 mount(g,hip,waist,()=>slot('belt'));
 mount(g,neck,head,()=>{
  if(face&&skin===SailSkin&&SailFaces.draw(g,face))return;
  if(sailPortrait.naturalWidth&&skin===SailSkin){
   g.drawImage(sailPortrait,laugh?887:0,0,887,887,-126,-191,231,231);
   return
  }
  // Keep the face intact. Only the upper tuft trails the head.
  const u=laugh?430:21,scale=240/410;
  const lag=pose(Math.max(0,elapsed-.09))[5]+lean;
  const sway=.025*Math.sin(time*3)+.36*lag;
  g.drawImage(img,u,90,405,320,-123,-200+90*scale,237,320*scale);
  g.translate(0,-200+90*scale);g.transform(1,0,sway,1,0,0);
  g.drawImage(img,u,0,405,91,-123,-90*scale,237,91*scale)
 });
 g.restore();
 // Only the butt of the handle crosses the belt. The far grip remains behind the body.
 if(armed){
  g.save();g.translate(grip.x,grip.y);g.rotate(angle);
  g.beginPath();g.rect(-30,-Math.hypot(arms[0].hand.x-grip.x,arms[0].hand.y-grip.y)+24,60,200);g.clip();
  g.rotate(-angle);g.translate(-grip.x,-grip.y);haft(true);g.restore()
 }
 arm(arms[1]);

 if(armed)cuff(arms[1]);
 glove(arms[1]);
 if(debug)PaperBones.debug(g,[
  [hip,chest,neck,at(neck,head,0,-96)],
  ...legs.map(l=>[hip,l.root,l.knee,l.collar,l.socket,l.heel,l.ball,l.tip]),
  ...arms.map(a=>[chest,a.root,a.elbow,a.wrist,a.hand]),
  ...(armed?[[grip,arms[0].hand,at(grip,angle,0,-158-skin.extension)]]:[])
 ]);
 g.restore()
}

// Room data and painting only. Input, walking, gates, updates and camera belong to the street.
function guildInterior({profile,road,fieldStep,leave,board,seat,view}){
 const gates=[
  {x:78,z:362,kind:'door',name:'村へ戻る',use:leave},
  {x:318,z:414,bubbleY:256,kind:'board',name:'掲示板',use:board},
  {x:960,z:555,bubbleY:347,kind:'seat',get name(){return profile.sail?'出会いを回想':'隣に座る'},use:()=>seat(profile.sawMoon?road.guild:road.rest)}
 ];
 // Overlapping walkable strips cover the open floor, leaving the hearth,
 // stools, foreground table and plants outside the walking boundary.
 const paths=[
  [[78,362,30],[105,431,49],[180,490,78]],
  [[115,441,45],[320,467,79],[562,461,96],[620,470,59]],
  [[135,480,44],[288,524,91],[476,526,148],[583,526,113]],
  [[484,565,107],[640,564,105],[789,565,81],[968,588,64],[1134,566,42],[1236,553,28]]
 ].map(row=>row.map(([x,z,r])=>({x,z,r})));
 // One small cached view of the village for both openings. All outdoor
 // imagery is behind the alpha cutouts, including the diamond glazing.
 let outside,stamp=-Infinity,previousHour,previousShadow;
 function exterior(c,A,t,day,plaza){
  if(!outside){
   outside=document.createElement('canvas');outside.width=512;outside.height=288
  }
  if(t-stamp>=.16||t<stamp||Math.abs(day.hour-previousHour)>.1||previousShadow!==day.shadow){
   stamp=t;previousHour=day.hour;previousShadow=day.shadow;
   const g=outside.getContext('2d');
   g.save();g.scale(.4,.4);
   if(plaza)plaza.drawBackground(g,t,day,-348,140);
   else WorldTime.sky(g,day,{left:230,right:1040,horizon:460,peak:130,radius:80,width:1280,art:A.guildSky},t);
   g.restore();
   const fade=g.createLinearGradient(0,0,0,76);
   fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
   g.save();g.globalCompositeOperation='destination-out';g.fillStyle=fade;g.fillRect(0,0,512,76);g.restore()
  }
  c.save();c.fillStyle='#301b13';c.fillRect(0,0,1280,720);
  c.beginPath();c.rect(29,113,121,252);c.rect(875,12,169,245);c.clip();
  WorldTime.sky(c,day,{left:899,right:1019,horizon:145,peak:119,radius:25,width:1280,art:A.guildSky},t);
  c.drawImage(outside,-154,128,510,287);
  c.drawImage(outside,854,149,273,154);
  c.restore()
 }
 function paint(g,A,R,rig,p,buddy,t){
  const {plaza,daylight,angleViews}=view(),sitting=this.seated;
  exterior(g,A,t,daylight,plaza);
  g.drawImage(A.guildRoom,0,0,1280,720);
  const flame=.85+.08*Math.sin(7*t)+.045*Math.sin(13*t);
  g.save();g.globalCompositeOperation='screen';
  for(const [x,y,r,color,a] of [[575,285,165,'#ff892d',.33*flame],[570,379,130,'#ffab4a',.16*flame],
   [88,365,222,'#fff2ae',.22*daylight.day],[960,225,206,'#ffecd2',.18*daylight.day]]){
   const light=g.createRadialGradient(x,y,0,x,y,r);
   light.addColorStop(0,color);light.addColorStop(1,color+'00');
   g.globalAlpha=a;g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)
  }
  g.restore();
  const seatedX=793,ashX=958;
  if(!profile.sail||sitting){
   g.save();if(sitting)road.actor(g,'sail',seatedX,417,171);
   drawSail(g,A.sailRig,A.sailLimbs,A.sailHands,seatedX,417,.38,1,t,0,false,sitting&&road.sailFace,0,0,false,SailSkin,true,profile);
   g.restore()
  }
  if(sitting){
   g.save();
   const acting=road.actor(g,'ash',ashX,453,177);
   R.draw(g,rig,{x:ashX,y:453,scale:.398,dir:-1,phase:0,mode:'idle',speed:0,idleTime:t,weapon:null,...acting,seat:1});
   g.restore();return
  }
  const actors=profile.sail&&buddy?[p,buddy].sort((a,b)=>a.z-b.z):[p];
  for(const actor of actors){
   const {x,z,dir,phase,speed}=actor;
   const scale=.30+(z-360)*.00028;
   const light=SceneLight.sample(x,daylight,[305,575,960],184);
   light.dark*=.67;
   SceneLight.actor(g,x,z,light,ctx=>{
    if(actor!==p)return drawSail(ctx,A.sailRig,A.sailLimbs,A.sailHands,x,z,scale*sailTownScale/.41,dir,t,phase,false,false,0,speed,false,SailSkin,false,profile);
    const pose={x,y:z,scale,dir,phase,speed,mode:AshWalk.mode(speed),idleTime:t,weapon:null};
    if(angleViews)AshAngles.draw(ctx,angleViews,{...pose,depth:p.depth||0,clock:t});
    else R.draw(ctx,rig,pose)
   })
  }
 }
 return {name:'リーフ村・冒険者ギルド',width:1280,gates,paths,start:195,startZ:545,
  seated:false,draw:paint,escortPoint(p){
   for(const dx of [-100,100]){
    const spot=fieldStep(p.x+dx,p.z,0,0,paths);
    if(spot)return spot
   }
   return {x:p.x,z:p.z}
  }}
}
