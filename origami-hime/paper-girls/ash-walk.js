'use strict';
// Opening-room controls. Read in screen units, apply map projection separately.
const AshWalk=(()=>{
 function input(keys,drag,lane=false){
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  const x=drag?drag.a:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
  const z=lane?0:drag?drag.b:down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  const n=Math.hypot(x,z),run=drag?n>1.22:!!down('ShiftLeft','ShiftRight');
  const scale=n>.12?1/Math.max(1,n):0;
  return {x:x*scale,z:z*scale,run,v:run?405:255}
 }
 function advance(dt,speed,phase,motion,moving){
  speed+=((moving?motion.v:0)-speed)*Math.min(1,dt*13);
  phase+=dt*(motion.run?2.55:1.9)*Math.min(1,speed/210);
  return {speed,phase}
 }
 // A lane follower moves only along X. The renderer owns its foot height.
 function followLane(b,dt,x,dir,gap,left,right,stride){
  const behind=x-dir*gap;
  const goal=Math.max(left,Math.min(right,behind<left||behind>right?x+dir*gap:behind));
  if(!b||Math.abs(b.x-x)>gap*5)return {x:goal,z:0,speed:0,phase:0,dir};
  if(dt<=0)return b;
  const dx=goal-b.x,d=Math.abs(dx);
  const step=d<.5?d:Math.min(d,Math.max(505,gap*4)*dt,d*dt*12);
  b.x+=Math.sign(dx)*step;
  b.dir=d<6?dir:Math.sign(dx);
  const velocity=d<.5?0:Math.min(405,step/dt);
  if(!velocity&&b.speed<12)b.speed=0;
  else Object.assign(b,stride(dt,b.speed,b.phase,velocity));
  return b
 }
 return {input,advance,followLane,radius:width=>width*.056,mode:v=>v>300?'run':v>12?'walk':'idle'}
})();
