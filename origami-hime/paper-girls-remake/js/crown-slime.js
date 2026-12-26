// All distances are on the battle floor. Shadows and hits use the same centre and radius.
const CrownSlime=(()=>{
 const patterns=[
  ['wave','press','fan'],
  ['poison','fan','wave','split','press','drain','rush'],
  ['rain','fan','rush','poison','wave','press']
 ];
 const windup={wave:1.15,press:.83,fan:.65,poison:.8,split:.6,drain:1.1,rush:.85,rain:1.25};
 const names={wave:'王冠波動',rain:'スライム豪雨',poison:'毒だまり',drain:'吸収',rush:'バウンド突進'};
 const unit=n=>Math.max(0,Math.min(1,n));
 function zone(e,type,x,z,r,delay,life,damage){
  e.zones.push({type,x,z,r,delay,age:-delay,life,damage,ox:e.x,oz:e.z,contacts:0})
 }
 function hazards(e,dt,fx){
  for(const b of e.zones){
   const before=b.age;b.age+=dt;
   if(b.age<0)continue;
   const wave=b.type==='wave',poison=b.type==='poison';
   if(before<0&&!wave)fx.impact(b);
   if(!wave&&!poison&&before>=0)continue;
   fx.targets((q,id)=>{
    const d=Math.hypot(q.x-b.x,q.z-b.z);
    if(wave){
     if(b.contacts&id||d<before*b.r-22||d>b.age*b.r+22)return;
     b.contacts|=id;
     if(q.h>34)return
    }else if(d>b.r||q.h>=(poison?15:75))return;
    if(poison){
     if(b[id]>b.age)return;
     b[id]=b.age+.95
    }
    fx.hit(b,q,id,b.damage)
   })
  }
  for(let i=e.zones.length-1;i>=0;i--)if(e.zones[i].age>=e.zones[i].life)e.zones.splice(i,1)
 }
 function update(e,q,dt,fx){
  e.zones??=[];hazards(e,dt,fx);
  // Once airborne the landing and its shadow must keep the same clock.
  if(e.born>0||e.stun>0&&!(e.state==='charge'&&e.action==='press'))return;
  const dx=q.x-e.x,dz=q.z-e.z,d=Math.hypot(dx,dz)||1;
  const move=amount=>{e.x+=dx/d*amount;e.z+=dz/d*amount};
  function rest(seconds){e.state='rest';e.timer=seconds;e.wind=0;e.lift=0}
  if(!e.state){e.turn=0;e.tier=0;rest(.75)}
  e.timer-=dt;
  if(e.state==='rest'){
   if(e.timer>0)return;
   const tier=e.hp<=e.max*.4?2:e.hp<=e.max*.7?1:0;
   if(tier>e.tier){e.turn=0;e.tier=tier}
   if(d>515){move(dt*(e.slow>0?90:180));return}
   e.action=patterns[e.tier][e.turn++%patterns[e.tier].length];
   if(e.action==='drain'&&!fx.children(e).length)e.action='rush';
   e.state='charge';e.timer=e.wind=windup[e.action];
   e.tx=q.x;e.tz=q.z;e.heading=Math.atan2(dz,dx);fx.cue(e.action);
   if(e.action==='press')zone(e,'press',q.x,q.z,112,e.timer,.45,16);
   return
  }
  if(e.state==='rush'){
   const step=dt*680*(e.timer>.5?1:-1);
   e.x+=Math.cos(e.heading)*step;e.z+=Math.sin(e.heading)*step;
   fx.targets((v,id)=>{
    if(!(e.contacts&id)&&Math.hypot(v.x-e.x,v.z-e.z)<88&&!(v.h>80)){
     fx.hit(e,v,id,13);e.contacts|=id
    }
   });
   if(e.timer<=0)rest(1.25);
   return
  }
  const u=unit(1-e.timer/windup[e.action]);
  e.wind=Math.max(0,e.timer);
  if(e.action==='press'){
   e.lift=310*4*u*(1-u);
   const f=Math.min(1,dt/Math.max(dt,e.timer+dt));
   e.x+=(e.tx-e.x)*f;e.z+=(e.tz-e.z)*f
  }
  if(e.timer>0)return;
  const hard=e.tier===2;
  switch(e.action){
   case 'wave':zone(e,'wave',e.x,e.z,345,0,1.92,14);fx.impact(e);break;
   case 'press':rest(1.55);return;
   case 'poison':
    for(const i of [0,-1,1])zone(e,'poison',e.tx+145*i,e.tz+65*i,66,.82+Math.abs(i)*.2,4,7);
    break;
   case 'fan':
    for(let i=hard?-3:-2;i<=(hard?3:2);i++)fx.fire(e,e.heading+i*.33);
    break;
   case 'rush':e.state='rush';e.contacts=0;e.timer=1;return;
   case 'split':if(!fx.children(e).length)fx.split(e);break;
   case 'drain':fx.drain(e);break;
   case 'rain':
    for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
     const x=e.tx+148*i+(j===1?74:0),z=e.tz+(j-1)*119;
     zone(e,'drop',x,z,54,.93+j*.34+Math.abs(i)*.11,.42,12)
    }
    zone(e,'drop',e.tx,e.tz,124,2.62,.54,21);rest(4.25);return
  }
  rest(1.14)
 }
 return {update,windup,names,unit}
})();
