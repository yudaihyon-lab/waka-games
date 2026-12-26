// One swept hit for the entire fan. All distances are in arena pixels.
const RineLeaf=(()=>{
 const release=.32,travel=.31,contact=release+travel;
 const clamp=x=>Math.max(0,Math.min(1,x));
 function ease(x){x=clamp(x);return x*x*(3-2*x)}
 function start(dir,target){
  return {dir,target,time:0,hit:false,trail:[],burst:null}
 }
 function tick(a,dt,onHit){
  a.time+=dt;
  if(a.time>=contact&&!a.hit){
   a.hit=true;
   a.burst={x:a.target.x,y:a.target.y};
   onHit(a.target,a.dir)
  }
  return a.time<contact+.68
 }
 function pose(a,p,rig){
  const t=a.time,wind=ease(t/.22),snap=ease((t-.22)/.12),relax=ease((t-.36)/.38);
  const k=1-relax;
  p.bow=(-4*wind+17*snap)*k;
  p.gust=wind*k;
  p.farArm=[-.8,0,snap*k];
  const angle=1.03+(-.57*wind+1.22*snap)*k;
  const arm=[.81+(.19*wind+.71*snap)*k,1.83+(.85*wind-1.28*snap)*k,1];
  Rine.equip(p,rig,0,{angle,arm});
  // Sample the tip from the actual animated hand in actor coordinates.
  if(t<=release||!a.origin){
   p.traceArm=(far,s,e,h)=>{
    if(far)return;
    const pt={x:p.x+p.dir*p.scale*(h.x+114*Math.sin(angle)),y:p.y+p.scale*(h.y-114*Math.cos(angle)),t};
    a.origin=pt;
    if(!a.trail.length||t>a.trail[a.trail.length-1].t)a.trail.push(pt)
   }
  }
 }
 function leaf(c,x,y,angle,size,i){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
  c.beginPath();c.moveTo(-26,0);c.quadraticCurveTo(-8,-21,29,-3);
  c.quadraticCurveTo(4,16,-26,0);c.fillStyle=i%2?'#86d825':'#29bc68';c.fill();
  c.lineWidth=1.6;c.strokeStyle='#eaff95';c.stroke();
  c.beginPath();c.moveTo(-25,0);c.quadraticCurveTo(-3,-4,26,-3);
  c.lineTo(-5,8);c.fillStyle='#146e42';c.fill();
  c.beginPath();c.moveTo(-29,1);c.lineTo(24,-3);c.stroke();c.restore()
 }
 function glow(c,x,y,r){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#ffffd7');g.addColorStop(.22,'#deff68cd');g.addColorStop(1,'#4eff9a00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function draw(c,a){
  const o=a.origin;if(!o)return;
  const t=a.time,u=(t-release)/travel,b=a.burst||a.target;
  const dx=b.x-o.x,dy=b.y-o.y;
  c.save();c.lineCap='round';
  if(t<.5){
   for(let i=1;i<a.trail.length;i++){
    const p=a.trail[i],q=a.trail[i-1],f=clamp(1-(t-p.t)/.19);
    if(!f)continue;
    c.globalAlpha=f;c.strokeStyle='#eaff9c';c.lineWidth=7*f;
    c.beginPath();c.moveTo(q.x,q.y);c.lineTo(p.x,p.y);c.stroke()
   }
   c.globalAlpha=clamp((.5-t)/.18);glow(c,o.x,o.y,12+45*ease(t/release))
  }
  if(u>0&&u<1.7){
   for(let i=-2;i<=2;i++){
    const v=u-.038*Math.abs(i),bend=i*55-22;
    if(v<=0||v>1.55)continue;
    const sy=w=>o.y+dy*w+bend*Math.sin(Math.PI*w);
    const x=o.x+dx*v,y=sy(v);
    const alpha=clamp((1.55-v)*2.6);
    c.globalAlpha=alpha*.73;c.beginPath();c.moveTo(x,y);
    for(let j=1;j<=12;j++){
     const w=Math.max(0,v-j*.039);
     c.lineTo(o.x+dx*w,sy(w)+i*2*Math.sin(j*.26)+j*.5)
    }
    for(let j=12;j>=0;j--){
     const w=Math.max(0,v-j*.039);
     c.lineTo(o.x+dx*w,sy(w)-12*Math.sin(j*.26))
    }
    c.fillStyle=i%2?'#8affa6':'#faffc1';c.fill();
    c.globalAlpha=alpha;leaf(c,x,y,Math.atan2(dy+Math.PI*bend*Math.cos(v*Math.PI),dx),1.23-.12*Math.abs(i),i)
   }
  }
  if(a.burst){
   const f=clamp((t-contact)/.64);
   c.globalAlpha=clamp(1-4*f);glow(c,b.x,b.y,130);
   for(let i=0;i<14;i++){
    const angle=i*2.4,r=(1-(1-f)**3)*(56+i*8);
    c.globalAlpha=1-f;
    leaf(c,b.x+Math.cos(angle)*r,b.y+Math.sin(angle)*r+115*f*f,angle+f*6,.28+i%4*.09,i)
   }
  }
  c.restore()
 }
 return {start,tick,pose,draw,contact}
})();
