/* Shared Paper Girls motion engine. Adapted from WAKA's Paper Adventurer V5/V6.
   Stance & swing ankle trajectories, heel/toe roll, short seamless legs,
   counter-phase arms, far-limb layers, straight trailing running arms. */
(function(root){
'use strict';
const TAU=Math.PI*2, clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), mix=(a,b,u)=>a+(b-a)*u, smooth=u=>u*u*(3-2*u);
const parts=['body','upperArm','foreArm','thigh','shin','boot'];
const imageWidth=i=>i.naturalWidth||i.width, imageHeight=i=>i.naturalHeight||i.height;
const defaults={bodyH:350,hip:[.70,.92],shoulder:[.66,.65],farShoulder:[.78,.64],arm:[28,31],armWidths:[35,29],legs:[26,29],legWidths:[38,29],bootW:68,bootPivot:[.33,.17],walkStride:34,runStride:58,walkTilt:15,runTilt:21,walkHz:1.45,runHz:2.5,armSwing:.70,bootAngles:[-.15,.26,-.25,.35]};
const usesAshMotion=c=>(c.motionProfile||c.id)==='adventurer';
function makeConfig(o){return Object.assign({},defaults,o);}
function getPart(rig,n,far){let a=rig.images[n];return far?(a.dark||a.img):a.img;}
function drawPiece(ctx,img,p,q,from,to,width){
 let w=imageWidth(img),h=imageHeight(img);
 // Affine mapping: align textured piece's own skeleton endpoints to bone endpoints.
 let px=from[0]*w,py=from[1]*h,ex=to[0]*w,ey=to[1]*h;
 let dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy),sy=len/Math.max(1,ey-py),sx=width/w;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(-dx,dy));ctx.transform(sx,0,-sx*(ex-px)/Math.max(1,ey-py),sy,0,0);
 ctx.translate(-px,-py);ctx.drawImage(img,0,0);ctx.restore();
}
function bootGeometry(rig){let c=rig.config,img=rig.images.boot.img,w=c.bootW,h=w*imageHeight(img)/imageWidth(img),px=c.bootPivot[0]*w,py=c.bootPivot[1]*h;
 // Bottom corners model a planted sole instead of revolving about the ankle.
 return {w,h,px,py,left:(c.soleLeft??.055)*w,right:(c.soleRight??.975)*w,base:.977*h};}
function soleOffset(b,a){return Math.max(...[b.left,b.right].map(x=>Math.sin(a)*(x-b.px)+Math.cos(a)*(b.base-b.py)));}
function rollCorrection(b,a){let px=(a<0?b.left:b.right)-b.px,py=b.base-b.py;return px-(Math.cos(a)*px-Math.sin(a)*py);}
// Ash: short contact, fast toe-off, airborne recovery, heel strike.
function cycleValue(keys,t){
 let i=1;while(i<keys.length-1&&t>keys[i][0])i++;
 let l=keys[i-1],r=keys[i],d=r[0]-l[0],u=clamp((t-l[0])/d,0,1),u2=u*u,u3=u2*u;
 return (2*u3-3*u2+1)*l[1]+(u3-2*u2+u)*d*l[2]+(-2*u3+3*u2)*r[1]+(u3-u2)*d*r[2];
}
const runX=[[.31,-61,-390],[.43,-73,0],[.64,-4,430],[.86,68,75],[1,59,-390]];
const runLift=[[.31,0,0],[.43,20,160],[.64,34,0],[.86,16,-150],[1,0,0]];
const runAngle=[[.31,.63,0],[.43,1.02,0],[.64,.49,-3],[.86,-.30,0],[1,-.25,0]];
function ashRunFoot(rig,t,hx,ground){
 const b=bootGeometry(rig);let x,lift=0,a;
 if(t<.31){let u=t/.31;x=mix(59,-61,u);a=u<.22?mix(-.25,0,smooth(u/.22)):u>.60?mix(0,.63,smooth((u-.60)/.40)):0;}
 else{x=cycleValue(runX,t);lift=Math.max(0,cycleValue(runLift,t));a=cycleValue(runAngle,t);}
 return {x:hx+x+rollCorrection(b,a),y:ground-soleOffset(b,a)-lift,a};
}
function gait(rig,t,hx,ground,mode,far=false,newRun=true){
 const c=rig.config,b=bootGeometry(rig);t=((t%1)+1)%1;
 if(newRun&&mode==='run'&&usesAshMotion(c))return ashRunFoot(rig,t,hx,ground);
 if(mode==='idle')return{x:hx+(far?3:0),y:ground-soleOffset(b,0),a:0};
 const run=mode==='run',stance=run?.39:.58,stride=run?c.runStride:c.walkStride,heel=c.bootAngles[run?2:0],toe=c.bootAngles[run?3:1];let x,y,a;
 if(t<stance){let u=t/stance;
  x=stride*(1-2*u);
  a=u<.2?mix(heel,0,smooth(u/.2)):u>.74?mix(0,toe,smooth((u-.74)/.26)):0;
  x+=rollCorrection(b,a);y=ground-soleOffset(b,a);
 } else {
  // Hermite swing: same velocity at toe-off and heel strike, no sudden snap-back.
  let u=(t-stance)/(1-stance),s=smooth(u),m=-2*stride/stance*(1-stance),u2=u*u,u3=u2*u;
  let x0=-stride+rollCorrection(b,toe),x1=stride+rollCorrection(b,heel);
  x=(2*u3-3*u2+1)*x0+(u3-2*u2+u)*m+(-2*u3+3*u2)*x1+(u3-u2)*m;
  let lift=(run?(c.runLift??26):(c.walkLift??10))*Math.sin(Math.PI*(run?Math.pow(u,.78):u))**2;
  y=mix(ground-soleOffset(b,toe),ground-soleOffset(b,heel),s)-lift;
  a=u<.52?mix(toe,0,smooth(u/.52)):mix(0,heel,smooth((u-.52)/.48));
  // Prevent rolled swing feet dipping through the surface at contact.
  y=Math.min(y,ground-soleOffset(b,a));
 }
 return{x:hx+x,y,a};
}
function knee(hip,ankle,L1,L2){
 let dx=ankle.x-hip.x,dy=ankle.y-hip.y,r=Math.atan2(dy,dx),ux=Math.cos(r),uy=Math.sin(r),d=clamp(Math.hypot(dx,dy),Math.abs(L1-L2)+.1,L1+L2-.1);
 let a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a));
 return{x:hip.x+ux*a+uy*h,y:hip.y+uy*a-ux*h};
}
// Shared, non-cycling jump rig: velocity determines the airborne pose;
 // land is a short planted-foot compression followed by a return to gait.
const jumpProfiles={
 adventurer:{spread:1,arm:1,compression:1},
 water:{spread:.88,arm:.91,compression:.72},
 fox:{spread:1.10,arm:.95,compression:.92},
 witch:{spread:.88,arm:.88,compression:.65},
 forest:{spread:1,arm:.95,compression:1},
 chef:{spread:.90,arm:.96,compression:.84}
};
// [tilt, hipShift, frontX, frontLift, frontAngle, rearX, rearLift, rearAngle,
//  front upper/forearm angles, rear upper/forearm angles]
const jumpKeys=[
 [-1,[17,-7,47,4,-.37,-42,15,.55,-.65,-.48,.48,.68]],
 [-.45,[10,0,44,14,-.26,-35,35,.62,.12,.48,-.62,-.34]],
 [0,[3,2,39,26,-.10,-35,38,.45,.45,.85,-.44,-.62]],
 [.45,[5,0,39,12,-.14,-33,21,.24,1.45,2.12,1.52,2.22]],
 [1,[5,0,32,0,-.07,-29,0,.05,1.78,2.35,1.96,2.50]]
];
function airborneKeys(vy){
 const v=clamp(vy/595,-1,1);let i=1;while(i<jumpKeys.length-1&&v>jumpKeys[i][0])i++;
 const l=jumpKeys[i-1],r=jumpKeys[i],u=smooth(clamp((v-l[0])/(r[0]-l[0]),0,1));
 return l[1].map((x,k)=>mix(x,r[1][k],u));
}
// Ash-specific jump: real thigh and shin articulation rather than a straight
// leg stretched to an ankle target. Angles are measured from vertical down.
const ashJumpKeys=[
 [-1,[3,-5,1.45,-.33,-.17,-.83,-1.86,.84,1.43,1.83,-1.46,-1.33]],
 [-.45,[1,-3,1.37,-.39,-.09,-.66,-1.78,.79,1.43,1.95,-1.45,-1.43]],
 [0,[0,0,.98,-.45,.03,-.27,-1.27,.55,1.62,2.12,-1.65,-1.91]],
 [.45,[2,0,.45,-.22,.03,-.12,-.52,.19,1.93,2.35,-1.98,-2.32]],
 [1,[1,0,.05,.02,0,-.05,-.04,0,2.17,2.52,-2.12,-2.46]]
];
function ashAir(vy){
 const v=clamp(vy/595,-1,1);let i=1;while(i<ashJumpKeys.length-1&&v>ashJumpKeys[i][0])i++;
 const l=ashJumpKeys[i-1],r=ashJumpKeys[i],u=smooth(clamp((v-l[0])/(r[0]-l[0]),0,1));
 return l[1].map((x,k)=>mix(x,r[1][k],u));
}
function ashJumpPose(j){
 let a,weight=1,air=j.airborne,fall=clamp((air?j.vy:j.landSpeed??595)/595,0,1),compress=0;
 if(air)a=ashAir(j.vy);
 else if(j.land>0){
  const u=clamp(1-j.land/.18,0,1),impact=ashAir(j.landSpeed??595);
  // Fast compression in ~35ms, slower spring-back. Scale by impact speed.
  compress=(u<.20?smooth(u/.20):1-smooth((u-.20)/.80))*(.58+.42*fall);
  weight=1-smooth(u);const release=smooth(clamp(u/.55,0,1));
  a=[mix(impact[0],6,release)+34*compress,30*compress,0,0,0,0,0,0,
   mix(impact[8],.46,release),mix(impact[9],.8,release),
   mix(impact[10],-.72,release),mix(impact[11],-.54,release)];
 }else return null;
 return {weight,fall:air?fall:fall*weight,tilt:a[0],hip:a[1],articulated:true,airborne:air,compress,
 near:{thigh:a[2],shin:a[3],angle:a[4],arm:[a[8],a[9]]},
 far:{thigh:a[5],shin:a[6],angle:a[7],arm:[a[10],a[11]]}};
}
function jumpPose(c,opts){
 const profile=jumpProfiles[c.id]||jumpProfiles.adventurer;
 if(opts.cast||opts.attack!=null||!opts.jump)return null;
 const j=opts.jump;if(usesAshMotion(c))return ashJumpPose(j);let a,weight=1;
 if(j.airborne){
  a=airborneKeys(j.vy);
 }else if(j.land>0){
  const u=clamp(1-j.land/.18,0,1),compress=u<.22?smooth(u/.22):1-smooth((u-.22)/.78);
  weight=1-smooth(u);
  const impact=airborneKeys(j.landSpeed??595),release=smooth(clamp(u/.52,0,1));
  a=[mix(impact[0],9,release)+12*compress,21*compress,32,0,-.07,-29,0,.05,
   mix(impact[8],.20,release),mix(impact[9],.48,release),
   mix(impact[10],-.28,release),mix(impact[11],.20,release)];
 }else return null;
 const armAngle=v=>mix(v*profile.arm,v,smooth(clamp((v-.8)/.7,0,1)));
 return {weight,fall:j.airborne?clamp(j.vy/595,0,1):clamp((j.landSpeed??595)/595,0,1)*weight,tilt:a[0],hip:a[1]*profile.compression,
  near:{x:a[2]*profile.spread,lift:a[3]*profile.spread,angle:a[4],arm:[armAngle(a[8]),armAngle(a[9])]},
  far:{x:a[5]*profile.spread,lift:a[6]*profile.spread,angle:a[7],arm:[armAngle(a[10]),armAngle(a[11])]}};
}
// Locomotion blend derived from actual speed; no switch at the run threshold.
function ashGaitMix(c,opts){
 if(!usesAshMotion(c)||opts.airborne||opts.attack!=null||opts.cast||!Number.isFinite(opts.speed))return null;
 const v=Math.abs(opts.speed),move=smooth(clamp((v-8)/95,0,1)),run=smooth(clamp((v-140)/155,0,1));
 return {idle:1-move,walk:move*(1-run),run:move*run};
}
function locomotionPose(c,opts){
 if(!usesAshMotion(c)||opts.airborne||opts.cast||opts.attack!=null||!opts.motion)return null;
 const m=opts.motion,u=clamp(1-m.left/m.duration,0,1),w=(1-smooth(u))*(m.strength??1);
 if(w<.001)return null;
 if(m.kind==='launch')return {weight:w,tilt:32,hip:10,fall:0,motion:true,
  near:{x:-34,lift:0,angle:.38,arm:[-.85,-.85]},far:{x:24,lift:8,angle:-.25,arm:[.56,1.12]}};
 const tilt=m.kind==='turn'?-12:-17;
 return {weight:w,tilt,hip:m.kind==='turn'?18:12,fall:0,motion:true,
  near:{x:48,lift:0,angle:-.28,arm:[.55,.82]},far:{x:-24,lift:0,angle:.10,arm:[-.52,-.30]}};
}
function leg(ctx,rig,far,h,t,ground,mode,newRun=true,jump=null,blend=null,seat=0,stance=0,traceLeg=null){
 const c=rig.config,ankle=gait(rig,t,h.x,ground,mode,far,newRun),b=bootGeometry(rig),A=c.anchors||{};
 if(blend){
  const a=['idle','walk','run'].map(m=>gait(rig,t,h.x,ground,m,far,true)),w=[blend.idle,blend.walk,blend.run];
  ankle.x=a.reduce((n,k,i)=>n+k.x*w[i],0);ankle.a=a.reduce((n,k,i)=>n+k.a*w[i],0);
  ankle.y=a.reduce((n,k,i)=>n+(k.y+soleOffset(b,k.a))*w[i],0)-soleOffset(b,ankle.a);
 }
 // Chibi bodies already contain their skirt/shorts. Instead of stacking
 // a second pair of shorts and forcing a long two-joint knee into a tiny
 // space, render one continuous narrow lower leg, concealed by the hem.
 // Its ankle is tucked INTO the boot collar, never hovering over it.
 if(jump?.articulated){
  const q=far?jump.far:jump.near,w=jump.weight;
  const upper={x:h.x+(far?-5:6)*w,y:h.y-(jump.airborne?mix(6,31,jump.fall):mix(7,24,w))},L1=c.legs[0]+8,L2=c.legs[1]+5;
  let mid,inside;
  if(jump.airborne){
   mid={x:upper.x+Math.sin(q.thigh)*L1,y:upper.y+Math.cos(q.thigh)*L1};
   inside={x:mid.x+Math.sin(q.shin)*L2,y:mid.y+Math.cos(q.shin)*L2};
   ankle.a=q.angle;
   const depth=Math.min(8,b.h*.15);
   ankle.x=inside.x+Math.sin(ankle.a)*depth;ankle.y=inside.y-Math.cos(ankle.a)*depth;
   // Match the physical sole position as legs extend near the ground.
   ankle.y=Math.min(ankle.y,ground-soleOffset(b,ankle.a));
   inside={x:ankle.x-Math.sin(ankle.a)*depth,y:ankle.y+Math.cos(ankle.a)*depth};
  }else{
   const angle=mix(ankle.a,0,w);
   const soleY=mix(ankle.y+soleOffset(b,ankle.a),ground,w);
   ankle.x=mix(ankle.x,h.x+(far?-10:12),w);ankle.y=soleY-soleOffset(b,angle);ankle.a=angle;
   const depth=Math.min(8,b.h*.15);
   inside={x:ankle.x-Math.sin(ankle.a)*depth,y:ankle.y+Math.cos(ankle.a)*depth};
   const k=knee(upper,inside,L1,L2);
   mid={x:mix(upper.x,k.x,w),y:mix(upper.y,k.y,w)};
  }
  if(traceLeg)traceLeg(far,upper,mid,inside);
  // Short trouser section follows the knee; the hem remains above this layer.
  ctx.save();ctx.globalAlpha*=jump.airborne?1:w;
  drawPiece(ctx,getPart(rig,'thigh',far),upper,mid,[.50,.13],[.50,.82],c.legWidths[0]*(far?.92:1));
  ctx.restore();
  drawPiece(ctx,getPart(rig,'shin',far),mid,inside,A.shinStart||[.50,.10],A.shinEnd||[.50,.86],(c.legWidths[1]+1)*(far?.92:1));
  ctx.save();ctx.translate(ankle.x,ankle.y);ctx.rotate(ankle.a);ctx.drawImage(getPart(rig,'boot',far),-b.px,-b.py,b.w,b.h);ctx.restore();
  return;
 }
 if(jump){
  const q=far?jump.far:jump.near,w=jump.weight;
  const angle=mix(ankle.a,q.angle,w);
  const soleY=mix(ankle.y+soleOffset(b,ankle.a),ground-q.lift,w);
  ankle.x=mix(ankle.x,h.x+q.x+rollCorrection(b,q.angle),w);
  ankle.y=soleY-soleOffset(b,angle);ankle.a=angle;
 }
 if(stance&&!c.depth)ankle.x+=far?stance:-stance;
 if(seat){
  ankle.x=mix(ankle.x,h.x+(far?63:48),seat);
  ankle.a=mix(ankle.a,-.52,seat);
  ankle.y=ground-soleOffset(b,ankle.a)
 }
 // Project the same foot cycle onto the diagonal, including the contact point.
 if(c.depth){
  const stride=ankle.x-h.x,sole=ankle.y+soleOffset(b,ankle.a);
  ankle.x=h.x+stride*.37;ankle.a*=.51;
  ankle.y=sole+c.depth*stride*.15-soleOffset(b,ankle.a);
  if(stance){
   // Keep the trailing foot anchored as the hips advance.
   const lead=far===(c.depth>0);
   ankle.x+=lead?stance*.45:-stance;
   ankle.y+=c.depth*(lead?stance*.22:-stance*.44)-(lead?12:0)*Math.sin(stance*Math.PI/43)
  }
 }
 const upper={x:h.x,y:h.y-7};
 const depth=Math.min(8,b.h*.15);
 const inside={x:ankle.x-Math.sin(ankle.a)*depth,y:ankle.y+Math.cos(ankle.a)*depth};
 if(traceLeg)traceLeg(far,upper,inside);
 drawPiece(ctx,getPart(rig,'shin',far),upper,inside,A.shinStart||[.50,.10],A.shinEnd||[.50,.86],(c.legWidths[1]+1)*(far?.92:1));
 ctx.save();ctx.translate(ankle.x,ankle.y);ctx.rotate(ankle.a);ctx.drawImage(getPart(rig,'boot',far),-b.px,-b.py,b.w,b.h);ctx.restore();
}
function arm(ctx,rig,far,s,t,mode,casting=false,weapon=null,attack=null,newRun=true,jump=null,blend=null,belt=0,gesture=null,bladeAngle=null,trace=null){
 let c=rig.config,A=c.anchors||{},a,b;
 if(attack!=null){const q=attack<.4?attack/.4:Math.min(1,(attack-.4)/.6);a=far?-.35:attack<.4?-1.25+q*3.1:1.85-q*1.92;b=a+(far?.35:.18);}
 else if(casting){a=far?.95:1.17;b=far?1.15:1.55;}
 else if(c.holdWhisk&&far&&mode!=='run'){a=.32+(mode==='walk'?.12*Math.sin(TAU*t):0);b=2.02+(mode==='walk'?.11*Math.cos(TAU*t):0);}
 else if(mode==='run'){a=newRun&&usesAshMotion(c)?(far?-.45:-.88)+.25*Math.cos(TAU*t-.45):(far?-.37:-.70)+.08*Math.cos(TAU*t);b=a; /* straight rear elbow */}
 else if(mode==='walk'){a=-c.armSwing*Math.cos(TAU*t-.08);b=a+.38+.14*Math.sin(TAU*t);}
 else {a=-.07;b=.12;}
 if(blend){
  const wa=-c.armSwing*Math.cos(TAU*t-.08),wb=wa+.38+.14*Math.sin(TAU*t),ra=(far?-.45:-.88)+.25*Math.cos(TAU*t-.45);
  a=-.07*blend.idle+wa*blend.walk+ra*blend.run;b=.12*blend.idle+wb*blend.walk+ra*blend.run;
 }
 if(jump){const q=far?jump.far.arm:jump.near.arm;a=mix(a,q[0],jump.weight);b=mix(b,q[1],jump.weight);}
 if(gesture){a=mix(a,gesture[0],gesture[2]);b=mix(b,gesture[1],gesture[2])}
 if(c.depth){a*=.72;b*=.72}
 const e={x:s.x+c.arm[0]*Math.sin(a),y:s.y+c.arm[0]*Math.cos(a)};
 const h={x:e.x+c.arm[1]*Math.sin(b),y:e.y+c.arm[1]*Math.cos(b)};
 if(trace)trace(far,s,e,h);
 // Far arm is behind the torso; near arm covers the near shoulder.
 // Forearm first, so cuff hides the joint at the elbow.
 if(weapon?.paintGrip){
  ctx.save();ctx.translate(h.x,h.y);weapon.paintGrip(ctx,b);ctx.restore();
 }else if(weapon){
  const iw=imageWidth(weapon),ih=imageHeight(weapon);
  if(c.id==='adventurer'){
   // Match the attack sheet's wooden sword scale and its true handle socket.
   // Keep the blade behind the fist and carry it trailing while sprinting.
   const hh=220*.44/.46,ww=hh*iw/ih;
   const blade=bladeAngle!=null?bladeAngle:attack!=null?48-b*180/Math.PI:casting?-25:jump?mix(mode==='run'?12:-17,jump.motion?(-10-8*b):mix(-12-7*b,-4,jump.fall),jump.weight):blend?(-17*blend.idle+(-18+b*8)*blend.walk+12*blend.run):mode==='run'?12:mode==='walk'?-18+b*8:-17;
   ctx.save();ctx.globalAlpha*=1-belt;ctx.translate(h.x-3*Math.sin(b),h.y-3*Math.cos(b));ctx.rotate((blade+48+(c.depth||0)*24)*Math.PI/180);
   if(c.depth)ctx.scale(.79,.79);
   ctx.drawImage(weapon,-ww*.235,-hh*.79,ww,hh);ctx.restore();
  }else{
   const sz=96/Math.max(iw,ih),ww=iw*sz,hh=ih*sz;
   ctx.save();ctx.translate(h.x,h.y);ctx.rotate(attack!=null?-b:-b*.22);ctx.drawImage(weapon,-ww*.20,-hh*.81,ww,hh);ctx.restore();
  }
 }
 const plain=rig.images.plainForeArm && (!far||c.unarmedChef);
 drawPiece(ctx,getPart(rig,plain?'plainForeArm':'foreArm',far),e,h,plain?[.48,.12]:(A.foreStart||[.48,.12]),plain?[.52,.82]:(A.foreEnd||[.50,.80]),(plain?31:c.armWidths[1])*(far?.92:1));
 drawPiece(ctx,getPart(rig,'upperArm',far),s,e,A.upperStart||[.50,.12],A.upperEnd||[.50,.85],c.armWidths[0]*(far?.92:1));
}
// Advance in game time, so pauses do not count toward sheathing.
function swordCarry(delay=2.5,duration=.2){
 let rest=Infinity;
 return {
  ready(){rest=0},
  reset(){rest=Infinity},
  tick(dt,busy){rest=busy?0:rest+dt},
  amount(){const a=Math.max(0,Math.min(1,(rest-delay)/duration));return a*a*(3-2*a)}
 }
}
function beltSword(ctx,weapon,hip,angle,phase,mode,alpha){
 const h=220*.44/.46,w=h*imageWidth(weapon)/imageHeight(weapon);
 ctx.save();ctx.globalAlpha*=alpha;
 ctx.translate(hip.x-4,hip.y-53);
 const sway=mode==='idle'?0:Math.sin(phase*TAU*2)*(mode==='run'?.04:.021);
 ctx.rotate((210+4*(1-alpha))*Math.PI/180+angle*.12+sway);
 ctx.drawImage(weapon,-w*.235,-h*.79,w,h);
 ctx.rotate(-48*Math.PI/180);
 ctx.fillStyle='#5c3022';ctx.fillRect(31,-24,19,48);
 ctx.fillStyle='#b7783c';ctx.fillRect(34,-24,4,48);
 ctx.restore()
}
function draw(ctx,rig,opts={}){
 const c=rig.config,t=((opts.phase||0)%1+1)%1,mode=opts.mode||'walk',run=mode==='run',idle=mode==='idle',sz=opts.scale??1,dir=opts.dir??1,
 img=rig.images.body.img,bw=c.bodyH*imageWidth(img)/imageHeight(img),bh=c.bodyH,
 bodyPivot={x:c.hip[0]*bw,y:c.hip[1]*bh},b=bootGeometry(rig),
 ground=0,jump=jumpPose(c,opts)||locomotionPose(c,opts),blend=ashGaitMix(c,opts),
 // Keep the standing foot grounded; torso is free to bob and lean.
 legVertical=(c.legs[0]+c.legs[1])*(blend?mix(.50,.43,blend.run):run?.43:.50),
 breath=idle&&!opts.cast&&Number.isFinite(opts.idleTime)?Math.sin(opts.idleTime*2.1):0,
 ashRun=(blend?blend.run>0:run)&&usesAshMotion(c)&&!opts.airborne&&!opts.cast&&opts.attack==null,
 runBob=cycleValue([[0,3,20],[.12,6,0],[.31,-4,-75],[.405,-12,0],[.5,3,20]],t% .5),bob=blend?breath*2.6*blend.idle+1.8*Math.cos(TAU*2*t-.4)*blend.walk+runBob*blend.run:ashRun?runBob:idle?breath*2.6:(run?3.5:1.8)*Math.cos(TAU*2*t-(run?2.6:.4)),
 hip={x:idle?breath*1.8:0,y:(opts.sink||0)-b.h*(1-c.bootPivot[1])-legVertical+(jump?mix(bob,jump.hip,jump.weight):bob)},
 baseTilt=blend?breath*.65*blend.idle+(c.walkTilt+1.2*Math.cos(TAU*2*t))*blend.walk+(26+3*Math.cos(TAU*2*t))*blend.run:(opts.attack!=null?Math.sin(opts.attack*Math.PI)*9:idle?breath*.65:run?(ashRun?26:c.runTilt):c.walkTilt)+(idle?0:run?(ashRun?3:1.7):1.2)*Math.cos(TAU*2*t),tilt=jump?mix(baseTilt,jump.tilt,jump.weight):baseTilt,ang=(tilt*(rig.angleView ? .52 : 1)+(opts.bow||0))*Math.PI/180;
 const socket=([x,y])=>({x:hip.x+x*Math.cos(ang)-y*Math.sin(ang),y:hip.y+x*Math.sin(ang)+y*Math.cos(ang)});
 const get=(uv)=>{let dx=uv[0]*bw-bodyPivot.x,dy=uv[1]*bh-bodyPivot.y;return {x:hip.x+Math.cos(ang)*dx-Math.sin(ang)*dy,y:hip.y+Math.sin(ang)*dx+Math.cos(ang)*dy}};
 ctx.save();ctx.translate(opts.x??0,opts.y??0);ctx.scale(sz*dir,sz);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const fh=rig.angleView?socket([c.depth*29,-2]):{x:hip.x+(ashRun?4:9),y:hip.y-2};
 const nh=rig.angleView?socket([-c.depth*29,0]):hip;
 opts.traceBody?.(hip,socket([0,-142]),socket([0,-291]));
 leg(ctx,rig,true,fh,t+.5,ground-2,mode,ashRun,jump,blend,opts.seat,opts.stance,opts.traceLeg);if(!jump?.articulated||!jump.airborne)leg(ctx,rig,false,nh,t,ground,mode,ashRun,jump,blend,opts.seat,opts.stance,opts.traceLeg);
 // Anatomical hands are independent of the sprite's near/far draw order.
 const rightIsFar=(opts.facing??dir)<0;
 const weaponFar=opts.weaponHand==='right'?rightIsFar:opts.weaponHand==='left'?!rightIsFar:false;
 const belt=c.id==='adventurer'&&opts.weapon&&opts.attack==null&&!opts.cast?opts.sheathed||0:0;
 function drawArm(far){
  const right=far===rightIsFar,holds=far===weaponFar;
  const anchor=far?'far':'near';
  const shoulder=rig.angleView?socket(rig.angleView[anchor]):get(far?c.farShoulder:c.shoulder);
  if(right&&opts.shoulderReach)shoulder.x+=opts.shoulderReach;
  const gesture=(right?opts.rightArm:opts.leftArm)??(far?opts.farArm:opts.nearArm);
  arm(ctx,rig,far,shoulder,far?t+.5:t,mode,opts.cast,holds&&belt!==1?opts.weapon:null,opts.attack,ashRun,jump,blend,holds?belt:0,gesture,holds?opts.bladeAngle:null,opts.traceArm)
 }
 drawArm(true);
 ctx.save();ctx.translate(hip.x,hip.y);ctx.rotate(ang);
 if(rig.paintBody)rig.paintBody(ctx,opts,t,ang);
 else{
 ctx.translate(-bodyPivot.x,-bodyPivot.y);
 if(ashRun||(jump?.motion||opts.headAngle)&&c.id==='adventurer'){
  // The head already exists in the body texture. Split along the scarf seam
  // in the renderer, preserving the pixels and turning it around the neck.
  const hw=bw/514,hh=bh/680,head=[[0,0],[514,0],[514,349],[485,355],[445,358],[401,353],[353,349],[310,355],[257,365],[202,374],[0,374]];
  const path=()=>{head.forEach(([x,y],i)=>i?ctx.lineTo(x*hw,y*hh):ctx.moveTo(x*hw,y*hh));ctx.closePath();};
  ctx.save();ctx.beginPath();ctx.rect(0,0,bw,bh);path();ctx.clip('evenodd');ctx.drawImage(img,0,0,bw,bh);ctx.restore();
  ctx.save();ctx.translate(418*hw,352*hh);ctx.rotate(opts.headAngle||((jump?.motion?mix(-11*(blend?blend.run:1),-jump.tilt*.48,jump.weight):-11*(blend?blend.run:1))*Math.PI/180-(ashRun&&!jump?.motion?0.12:0)));ctx.translate(-418*hw,-352*hh);ctx.beginPath();path();ctx.clip();ctx.drawImage(img,0,0,bw,bh);opts.facePaint?.(ctx,bw,bh);ctx.restore();
 }else {ctx.drawImage(img,0,0,bw,bh);opts.facePaint?.(ctx,bw,bh)}
 }
 ctx.restore();
 if(jump?.articulated&&jump.airborne)leg(ctx,rig,false,nh,t,ground,mode,ashRun,jump,blend,opts.seat,opts.stance,opts.traceLeg);
 if(belt>0)beltSword(ctx,opts.weapon,hip,ang,t,mode,belt);
 drawArm(false);
 ctx.restore();
}
function travelPerSecond(rig,mode){let c=rig.config;return mode==='run'?2*c.runStride/.39*c.runHz:mode==='walk'?2*c.walkStride/.58*c.walkHz:0;}
function createDark(img,makeCanvas){
 let c=makeCanvas(imageWidth(img),imageHeight(img)),ctx=c.getContext('2d');ctx.drawImage(img,0,0);ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(43,31,55,.20)';ctx.fillRect(0,0,c.width,c.height);ctx.globalCompositeOperation='source-over';return c;
}
async function load(configs,loadImg,makeCanvas,base='assets'){
 const out=[];
 for(let c of configs){const imgs=await Promise.all((c.plainForeArm?[...parts,'plainForeArm']:parts).map(async n=>{let img=await loadImg(base+'/'+c.id+'/'+n+'.webp'+(typeof module==='undefined'?(n==='body'&&['adventurer','water'].includes(c.id)?'?v=armfix1':c.portrait?'?v=2':''):''));return [n,{img,dark:n==='body'?img:createDark(img,makeCanvas)}]}));out.push({config:makeConfig(c),images:Object.fromEntries(imgs)});}
 return out;
}
const api={createDark,swordCarry,draw,gait,knee,makeConfig,load,parts,travelPerSecond,jumpPose,locomotionPose,ashGaitMix};
if(typeof module!=='undefined')module.exports=api;else root.PaperGirlsRig=api;
})(typeof globalThis!=='undefined'?globalThis:this);
