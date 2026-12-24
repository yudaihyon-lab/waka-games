const sailPortrait=new Image();
sailPortrait.src=new URL('../art/sail-face-fast.webp',document.currentScript.src).href;
// Sheet art faces left. The boot trajectory is evaluated in Ash's right-facing coordinates.
const SailMotion=(()=>{
 const rig={config:PaperGirlsRig.makeConfig({id:'adventurer',walkStride:42,walkLift:18,bootW:81,bootPivot:[.37,.16]}),
  images:{boot:{img:{width:247,height:230}}}};
 const impact=.46,uppercut=.94,period=1.7;
 // seconds, lower grip x/y, haft angle, hip shift, compression, torso lean
 const beats=[
  [0,-4,-94,-1.21,5,7,.06],
  [.14,-33,-156,-.94,15,15,-.04],
  [.30,-112,-305,.51,19,-6,-.20],
  [.35,-122,-316,.71,7,-7,-.13],
  [.395,-166,-281,.30,-15,5,.12],
  [.435,-197,-201,-.78,-32,17,.32],
  [impact,-185,-135,-1.68,-41,27,.46],
  [.50,-185,-135,-1.68,-45,36,.56],
  [.56,-185,-135,-1.68,-45,36,.56],
  [.64,-178,-136,-1.67,-40,30,.49],
  [.77,-144,-135,-1.68,-27,33,.39],
  [.84,-143,-135,-1.68,-27,35,.37],
  [.89,-159,-144,-1.65,-34,17,.20],
  [uppercut,-199,-222,-1.06,-31,-1,.04],
  [.998,-153,-310,.19,-6,-10,-.16],
  [1.07,-117,-315,.63,12,-7,-.22],
  [1.16,-113,-302,.58,15,-3,-.18],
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
 arm:[83,86],leg:[54,53],grip:119,extension:54,
 // Source rectangle and socket-relative destination. Optional sheets override individual slots.
 slots:{
  axe:[942,428,221,369,-30,-211,158,264],
  boot:[486,907,247,230,-51,-12,81,75.43],
  glove:[518,517,188,245,-30,-41,60,78],
  coat:[864,44,347,247,-92,-135,177,126],
  belt:[864,265,347,144,-92,-54,177,74],
  cape:[852,816,346,433,-53,-23,161,210]
 }
};
function sailSkeleton(time,phase,armed,laugh,elapsed,speed,skin=SailSkin,seated=false){
 const {at,joint,point}=PaperBones,{rig,pose}=SailMotion;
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
 // Let the guiding hand slide toward the rear hand on the downstroke.
 const lift=smooth((elapsed-.09)/.19)*(1-smooth((elapsed-1.17)/.24));
 const slide=smooth((elapsed-.34)/.13)*(1-smooth((elapsed-.90)/.27));
 const spacing=skin.grip-38*slide;
 const grip=at(point(hx+Math.sin(cycle)*3*move-run*38,hy+bob-run*(14+6*Math.cos(beat-2.7))),angle,0,lift*skin.extension);
 function arm(far){
  const root=at(chest,lean,far?-51:14,-78);
  if(armed){
   const hand=at(grip,angle,0,far?-spacing:0);
   // Grip axis follows the haft; the wrist socket is behind the cuff.
   const r=angle+Math.PI/2;
   const dx=hand.x-root.x,dy=hand.y-root.y,d=Math.max(1,Math.hypot(dx,dy));
   const palm=22,reach=skin.arm[0]+skin.arm[1]+palm-2;
   const extra=Math.max(0,d-reach);
   root.x+=extra*dx/d;root.y+=extra*dy/d;
   const scale=.60+.40*smooth((d-64)/118);
   const elbow=joint(root,hand,skin.arm[0]*scale,skin.arm[1]*scale+palm,-1);
   const wrist=at(hand,Math.atan2(elbow.x-hand.x,hand.y-elbow.y),0,-palm);
   return {root,elbow,hand,wrist,r}

  }
  if(seated){
   const elbow=at(root,0,-9,60),r=1.68;
   return {root,elbow,r,wrist:at(elbow,r,0,46),hand:at(elbow,r,0,62)}
  }
  const a=cycle+(far?Math.PI:0);
  const swing=-.68*Math.cos(a-.08)*blend.walk+run*(-.48-.87*Math.cos(a-.32));
  const elbow=at(root,swing,0,59+run*9);
  const r=swing+.32+.12*Math.sin(a)*move+run*(1.05+.12*Math.sin(a-.64));
  return {root,elbow,wrist:at(elbow,r,0,39+run*10),hand:at(elbow,r,0,55+run*10),r}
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
// Trace the axe edge through its actual poses, keeping the rising cut readable.
function sailStroke(g,t){
 const {pose,impact,uppercut}=SailMotion;
 const age=t-impact;
 if(age>=0&&age<.32){
  g.save();g.translate(-300,-3);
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
  const [x,y,a]=pose(tail+(tip-tail)*i/18);
  p.push(PaperBones.at({x,y},a,-111,-117))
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
function drawSail(g,img,limbs,hands,x,y,s,dir,time,phase=0,armed=false,laugh=false,elapsed=0,speed=0,debug=false,skin=SailSkin,seated=false){
 const {mount,at,bone}=PaperBones;
 const {hip,chest,neck,head,lean,waist,grip,angle,cape,pack,legs,arms}=sailSkeleton(time,phase,armed,laugh,elapsed,speed,skin,seated);
 g.save();g.translate(x,y);g.scale(-dir*s,s);
 if(armed&&!debug)sailStroke(g,elapsed);
 const slot=id=>g.drawImage(skin.sheets?.[id]||img,...skin.slots[id]);
 function axe(){slot('axe')}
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
   if(!lower)g.drawImage(img,942,428,221,249,-30,-211-ext,158,179);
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
 mount(g,chest,lean,()=>slot('coat'));
 mount(g,hip,waist,()=>slot('belt'));
 mount(g,neck,head,()=>{
  if(sailPortrait.naturalWidth&&skin===SailSkin){
   g.drawImage(sailPortrait,laugh?887:0,0,887,887,-126,-191,231,231);
   return
  }
  // Keep the face intact. Only the upper tuft trails the head.
  const u=laugh?430:21,scale=240/410;
  const lag=SailMotion.pose(Math.max(0,elapsed-.09))[5]+lean;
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
function guildInterior({profile,road,story,leave,board,seat}){
 const gates=[
  {x:112,kind:'door',name:'村へ戻る',use:leave},
  {x:360,kind:'board',name:'掲示板',use:board},
  {x:758,kind:'seat',name:profile.sail?'出会いを回想':'隣に座る',use:()=>seat(profile.sawMoon?road.guild:road.rest)}
 ];
 const oval=(g,x,y,w,h,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()};
 function stool(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);
  oval(g,0,0,54,10,'#24111288');
  for(const i of [-1,1]){
   g.fillStyle='#482020';g.fillRect(i*24-6,-92,12,92);
   g.fillStyle='#c18141';g.fillRect(i*24-5,-14,10,7)
  }
  g.fillStyle='#a86a37';g.fillRect(-25,-39,50,5);
  for(const [dy,color] of [[-84,'#471821'],[-90,'#df9e4f'],[-94,'#83322b'],[-99,'#bb5540']])oval(g,0,dy,47,12,color);
  g.restore()
 }
 let backdrop;
 function counter(g,t){
  const poly=(color,...pts)=>{g.fillStyle=color;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
  poly('#2613188c',455,534,823,660,1280,660,1280,502);
  const wood=g.createLinearGradient(0,453,0,655);
  wood.addColorStop(0,'#52211b');wood.addColorStop(.5,'#8b4225');wood.addColorStop(1,'#31141a');
  poly(wood,460,390,846,478,1280,478,1280,650,846,650,460,525);
  for(let i=0;i<16;i++){
   const x=460+24*i;
   poly('#351119aa',x,395+i*5.5,x+3,395+i*5.5,x+3,525+i*7.8,x,525+i*7.8)
  }
  for(let i=0;i<3;i++){
   const x=862+i*143;g.fillStyle='#492020';g.fillRect(x,512,127,119);
   g.strokeStyle='#c08342';g.lineWidth=2;g.strokeRect(x+6,518,115,106);
   poly('#bb8042',x+64,538,x+81,571,x+64,603,x+47,571);
   poly('#763b26',x+64,547,x+73,571,x+64,594,x+55,571)
  }
  poly('#f0b768',460,379,846,465,1280,465,1280,486,846,486,460,398);
  poly('#693021',460,377,846,463,1280,463,1280,479,846,479,460,393);
  const surface=g.createLinearGradient(0,377,0,464);
  surface.addColorStop(0,'#aa5527');surface.addColorStop(.37,'#e39c51');surface.addColorStop(1,'#944721');
  poly(surface,460,377,1280,377,1280,464,846,464);
  g.fillStyle='#53250965';
  for(let i=0;i<155;i++){
   const y=378+(i*31)%84,x=470+4.5*(y-377)+i*127%700;
   g.fillRect(x,y,8+i*41%100,.65)
  }
  for(let i=1;i<6;i++)g.fillRect(460+i*64,377+i*14,820,1);
  for(const [x,y] of [[658,404],[865,443]]){
   oval(g,x,y,27,6,'#62301f88');
   g.strokeStyle='#a9572a';g.lineWidth=6;g.beginPath();g.arc(x+16,y-17,10,0,7);g.stroke();
   g.fillStyle='#82412b';g.fillRect(x-15,y-33,31,33);
   for(let j=-12;j<16;j+=6){g.fillStyle='#542216';g.fillRect(x+j,y-31,1,29)}
   g.fillStyle='#ffc678';g.fillRect(x-15,y-7,31,4);oval(g,x,y-33,16,5,'#fff0c1')
  }
  poly('#fff0b7',945,396,1082,396,1156,446,996,446);
  for(let j=0;j<3;j++)poly(j===1?'#c5a477':'#dfbd85',995+j*35,396,999+j*35,396,1055+j*40,446,1049+j*40,446);
  g.strokeStyle='#93623b';g.lineWidth=2;g.setLineDash([4,4]);g.beginPath();g.moveTo(981,408);g.bezierCurveTo(1001,442,1060,393,1110,433);g.stroke();g.setLineDash([]);
  const glow=g.createRadialGradient(1190,350,2,1190,350,97+3*Math.sin(t*5));
  glow.addColorStop(0,'#fffed0');glow.addColorStop(.3,'#ffd45390');glow.addColorStop(1,'#ffad2800');
  g.fillStyle='#572315';g.fillRect(1168,312,44,85);g.fillStyle='#ffdd75';g.fillRect(1174,319,32,63);g.fillStyle=glow;g.fillRect(1080,240,220,220);
 }
 return {name:'リーフ村・冒険者ギルド',width:1280,gates,start:216,seated:false,
  draw(g,A,R,rig,p,buddy,t){
   // Reuse the room and woodwork while the actors keep moving.
   if(!backdrop){
    backdrop=Object.assign(document.createElement('canvas'),{width:1280,height:720});
    const bg=backdrop.getContext('2d');
    bg.drawImage(A.guildRoom,0,0,1280,720);counter(bg,0);stool(bg,558,540,.93)
   }
   g.save();g.drawImage(backdrop,0,0);
   const sitting=this.seated,pose=story.dataset.pose;

   if(!profile.sail||sitting)drawSail(g,A.sailRig,A.sailLimbs,A.sailHands,558,495,.445,1,t,0,false,sitting&&pose==='laugh',0,0,false,SailSkin,true);
   stool(g,758,579,1.04);
   if(!sitting&&profile.sail&&buddy)drawSail(g,A.sailRig,A.sailLimbs,A.sailHands,buddy.x,632,.42,buddy.dir,t,buddy.phase,false,false,0,buddy.speed);
   if(!sitting)oval(g,p.x,651,37,8,'#25121477');
   R.draw(g,rig,{x:sitting?758:p.x,y:sitting?536:650,scale:sitting?.47:.42,dir:sitting?1:p.dir,phase:sitting?0:p.phase,mode:sitting?'idle':AshWalk.mode(p.speed),speed:sitting?0:p.speed,idleTime:t,weapon:null,seat:sitting?1:0});
   g.restore()
  }}
}
