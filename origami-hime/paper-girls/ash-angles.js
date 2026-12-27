// Three views mirrored to six facings. Preserve the last horizontal sign on vertical input.
const AshAngles=(()=>{
 function face(state,x,z){
  const n=Math.hypot(x,z);
  if(n<.12)return state;
  state.aimX=x/n;state.aimZ=z/n;
  if(Math.abs(x)>.14)state.dir=Math.sign(x);
  state.depth=Math.abs(z)>Math.abs(x)*(state.depth ? .34 : .52)?Math.sign(z):0;
  return state
 }
 // Atlas pivots in the original 1330 x 1182 design space.
 const front={torso:[20,618,605,510,435,1054],head:[55,26,575,538,359,486],near:[-31,-104],far:[50,-107]};
 const rear={torso:[677,618,610,510,1077,1054],head:[696,26,586,538,982,498],near:[42,-103],far:[-65,-106]};
 function create(base,atlas,boots){
  const sx=atlas.width/1330,sy=atlas.height/1182;
  function piece(c,[x,y,w,h,px,py],k){
   c.drawImage(atlas,x*sx,y*sy,w*sx,h*sy,(x-px)*k,(y-py)*k,w*k,h*k)
  }
  function view(data,depth){
   const img=boots[depth];
   const bootW=54*img.width/img.height;
   const config={...base.config,depth,armSwing:.48,bootW,bootPivot:[depth>0?.39:.43,.17]};
   const boot={img,dark:PaperGirlsRig.createDark(img,(width,height)=>Object.assign(document.createElement('canvas'),{width,height}))};
   return {...base,config,images:{...base.images,boot},angleView:data,paintBody(c,o,t,ang){
    piece(c,data.torso,.365);
    c.save();c.translate(0,-142);
    const nod=o.mode==='idle'?Math.sin((o.idleTime||0)*2.1)*.012:Math.sin(t*4*Math.PI)*.022;
    c.rotate(-ang*.44+nod);
    piece(c,data.head,depth>0 ? .421 : .406);
    c.restore()
   }}
  }
  return {0:base,1:view(front,1),[-1]:view(rear,-1)}
 }
// Raised guard, step onto the lead foot, cut through the depth plane, recover.
function cutPose(t,dir,depth,sword,clock,onTip){
 const front=depth>0;
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const wind=ease((t-.16)/.32),swing=ease((t-.48)/.24),back=ease((t-.86)/.42);
 const lift=wind-swing,reach=swing-back,step=ease((t-.39)/.23)-back;
 // Both front cuts descend. Open the near wrist to clear the cheek.
 const nearFront=front&&dir>0;
 const arc=Math.sin(Math.PI*swing);
 const a=depth===0 ? -.38-1.23*lift+.84*reach-.17*arc : nearFront ? .14-1.10*lift+.56*reach-.14*arc :
  front ? .18-1.47*lift+.58*reach-.16*arc :
  dir>0 ? -.72-1.02*lift+.43*reach-.48*Math.sin(Math.PI*swing) : -.34-1.12*lift+.16*reach-.29*Math.sin(Math.PI*swing);
 const grip={paintGrip(g){
  const length=depth===0 ? 1 : front ? (nearFront ? .88-.08*lift+.08*reach : .86+.05*reach-.09*lift) : 1-(dir>0 ? .32 : .03)*reach-.12*lift;
  if(onTip)onTip(g,t,length,a);
  const h=210,w=h*sword.width/sword.height;
  g.save();g.rotate(a);g.scale(length,1);g.rotate(.846);
  g.drawImage(sword,-w*.235,-h*.79,w,h);g.restore();

 }};
 return {mode:'idle',idleTime:clock,weapon:grip,facing:dir,weaponHand:'right',shoulderReach:front ? (nearFront?15*step+9*lift:4*step) : dir<0 ? 13+19*step : 0,
  rightArm:nearFront ? [-.08+1.56*lift+1.45*reach,.22+2.15*lift+1.49*reach,1] :
   front ? [.12+1.2*lift+1.24*reach,.42+2.3*lift+.91*reach,1] :[-.08+.98*lift+1.96*reach,.24+2.86*lift+1.52*reach,1],
  leftArm:[-.08+.44*lift-1.09*reach,.13+.71*lift-.8*reach,1],
  bow:-13*lift+23*step,stance:(depth?43:0)*step,sink:6*lift+5*step,step}
}
 // Remap the approved slash to the contact frame of each attack in ash-slash.js.
 function comboTime(combo,seq,elapsed,depth){
  const hit=depth>0?.68:.66;
  const start=combo===2?.81:combo===3?.45:.12;
  const end=combo===2?.43:1.28;
  const contact=combo===2?.57:hit;
  if(elapsed<seq.hit)return start+(contact-start)*elapsed/seq.hit;
  return contact+(end-contact)*Math.min(1,(elapsed-seq.hit)/(seq.duration-seq.hit))
 }
 function pose(o){
  const {dir,depth,weapon,clock}=o;
  const result={mode:AshWalk.mode(o.speed),phase:o.phase,speed:o.speed,idleTime:clock,
   weapon,weaponHand:'right',facing:dir,sheathed:o.sheathed,
   bladeAngle:depth>0 ? -19 : dir<0&&depth<0 ? 15 : null,jump:o.jump,motion:o.motion};
  if(o.cut!=null&&weapon){
   const q=cutPose(o.cut,dir,depth,weapon,clock,o.onTip);
   const power=o.combo===3?1.14:1;
   q.bow*=power;
   return {...result,...q,speed:0,sheathed:0,dx:43*q.step*power,dz:depth*24*q.step}
  }
  if(o.hurt>0){
   const w=Math.sin(Math.PI*Math.min(1,o.hurt/.32))**.6;
   return {...result,bow:-23*w,sink:12*w,rightArm:[-1,.34,w],leftArm:[.75,1.6,w],dx:-17*w}
  }
  if(o.dodge>0){
   const w=Math.sin(Math.PI*Math.min(1,o.dodge/.22));
   return {...result,mode:'run',speed:320,bladeAngle:-13-depth*24,bow:16*w,sink:13*w,rightArm:[-1.1,-1.3,w],leftArm:[-.87,-1.2,w]}
  }

  return result
 }
 function draw(c,views,o,trace){
  const q=pose(o);
  c.save();c.translate(o.x,o.y);c.scale(o.scale*o.dir,o.scale);
  c.translate(q.dx||0,q.dz||0);
  PaperGirlsRig.draw(c,views[o.depth],{...q,...trace});
  trace?.flush?.();
  c.restore()
 }
 // Rotate the existing forward/lateral sword test into the locked input direction.
 function relative(actor,target){
  const dx=target.x-actor.x,dz=target.z-actor.z;
  const x=actor.cutX,z=actor.cutZ;
  return {...target,x:actor.x+(dx*x+dz*z)*actor.meleeDir,z:actor.z+dz*x-dx*z}
 }
 return {face,create,cutPose,comboTime,pose,draw,relative}
})();
if(typeof window!=='undefined')window.AshAngles=AshAngles;
