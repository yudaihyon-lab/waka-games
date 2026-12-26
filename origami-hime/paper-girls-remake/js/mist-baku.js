const MistBaku=(()=>{
 const spec={name:'霧喰いの大獏',height:263,hp:880,edge:174};
 const arena={width:3520,depth:704};
 const times={entry:1.45,walk:1.5,inhale:1.35,horn:.74,bound:.77,rear:.87,slam:.76,vanish:.95,aim:.84,charge:.84,rest:1.05};
 // Use the same dimensions for warnings and damage on the altar.
 function attackZone(e){
  const altar=e.room===0;
  return {radius:altar?(e.enraged?420:365):200,halfLane:altar?108:67,
   windup:times.rear,recovery:altar?1.22:times.slam,damage:altar?39:18}
 }
 function enter(e,phase){
  e.phase=phase;e.clock=0;
 }
 function update(e,q,dt,fx,bounds=arena){
  if(!e.phase){enter(e,'entry');e.turn=0;fx.horn()}
  e.clock+=dt;
  const dx=q.x-e.x,dz=q.z-e.z,d=Math.hypot(dx,dz)||1;
  const angry=e.hp<=e.max/2,end=e.clock>=(e.phase==='slam'?attackZone(e).recovery:times[e.phase]);
  if(angry&&!e.enraged){e.enraged=true;enter(e,'vanish');return}
  if(!['aim','charge','vanish'].includes(e.phase))e.dir=dx<0?-1:1;
  function approach(speed){
   const step=Math.min(d,speed*dt*(e.slow>0?.48:1));
   e.x+=dx/d*step;e.z+=dz/d*step
  }
  switch(e.phase){
   case 'entry':
    if(d>330)approach(180);
    if(end)enter(e,'walk');
    break;
   case 'walk':
    if(d>125)approach(angry?295:230);
    if(end||d<136){
     e.turn++;
     enter(e,angry&&e.turn%3===0?'vanish':e.turn%2&&d<(e.room===0?320:195)?'rear':'inhale')
    }
    break;
   case 'inhale':
    fx.pull(e,dt);
    if(end){fx.horn();fx.blast(e,Math.atan2(dz,dx));enter(e,'horn')}
    break;
   case 'rear':
    if(end){fx.slam(e);enter(e,'slam')}
    break;
   case 'vanish':
    if(end){
     e.dir=q.x<bounds.width/2?-1:1;
     e.x=q.x-470*e.dir;e.z=q.z;
     enter(e,'aim');fx.horn()
    }
    break;
   case 'aim':
    if(end){enter(e,'charge');e.contacts=0}
    break;
   case 'charge':
    e.x+=e.dir*980*dt;fx.charge(e);
    if(end||e.x<=spec.edge||e.x>=bounds.width-spec.edge)enter(e,'rest');
    break;
   case 'horn':
    if(end){
     e.side=e.z>bounds.depth/2?-1:1;
     e.away=e.x<410?1:e.x>bounds.width-410?-1:-e.dir;
     enter(e,'bound')
    }
    break;
   case 'bound':
    e.x+=e.away*dt*350;e.z+=e.side*dt*240;
    if(end)enter(e,'walk');
    break;
   case 'rest':case 'slam':
    if(end)enter(e,'walk');
    break
  }
 }
 // Remove only the neutral paper backing and registration lines once at load.
 function prepare(sheet){
  const canvas=document.createElement('canvas');
  canvas.width=sheet.width;canvas.height=sheet.height;
  const ctx=canvas.getContext('2d');ctx.drawImage(sheet,0,0);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),data=pixels.data;
  for(let i=0;i<data.length;i+=4){
   const lo=Math.min(data[i],data[i+1],data[i+2]),hi=Math.max(data[i],data[i+1],data[i+2]);
   if(lo>207&&hi-lo<13)data[i+3]=0
  }
  ctx.putImageData(pixels,0,0);return canvas
 }
 const feet=[305,297,294,300,299,299,299,305,301,299,275,315];
 function pose(e){
  if(e.hit>0)return 11;
  const u=e.clock||0;
  switch(e.phase){
   case 'entry':case 'walk':return Math.floor(u*8)%4;
   case 'inhale':return u<.25?4:5;
   case 'horn':return 6;
   case 'rear':return u<.18?6:7;
   case 'slam':case 'aim':return 8;
   case 'bound':case 'charge':return 9+Math.floor(u*12)%2;
   case 'vanish':return 6;
   default:return 4
  }
 }
 function draw(c,e,sheet,height,t){
  const i=pose(e),s=height/270,u=e.clock||0;
  if(e.phase==='vanish')c.globalAlpha*=Math.max(0,1-u*3);
  if(e.phase==='aim')c.globalAlpha*=Math.min(1,.25+u);
  const lift=i===10?26:i<4?Math.abs(Math.sin(u*8*Math.PI/2))*7:0;
  c.scale(-(e.phase==='bound'?e.away:e.dir)*s,s);c.translate(0,-lift);
  c.drawImage(sheet,i%4*362+6,Math.floor(i/4)*362+6,350,344,-175,6-feet[i],350,344);
  if(e.phase==='inhale'){
   c.strokeStyle='#dbffff';c.lineWidth=3;
   for(let j=0;j<14;j++){
    const v=(u*1.6+j/14)%1,y=Math.sin(j*12+t*4)*110*(1-v);
    c.beginPath();c.moveTo(-160-290*(1-v),y-130);c.lineTo(-145-270*(1-v),y*.88-130);c.stroke()
   }
  }
 }
 return {spec,arena,attackZone,update,prepare,pose,draw}
})();
