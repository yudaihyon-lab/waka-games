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
 return {input,advance,radius:width=>width*.056,mode:v=>v>300?'run':v>12?'walk':'idle'}
})();
