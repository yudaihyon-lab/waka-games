// Light positions and actor feet share world coordinates.
const SceneLight=(()=>{
 let layer,beam,edge;
 function actor(ctx,x,y,{moon,warm,shade,side},paint){
  layer??=mk(520,368);
  const g=layer.getContext('2d');
  g.clearRect(0,0,520,368);
  g.save();g.translate(260-x,320-y);paint(g);g.restore();
  g.save();g.globalCompositeOperation='source-atop';
  g.fillStyle='rgba(20,23,65,'+(.24-.14*moon-.1*warm+.28*shade)+')';
  g.fillRect(0,0,520,368);
  const grad=g.createLinearGradient(260+side*95,66,260-side*42,294);
  const rgb=warm>moon?'255,184,95':'156,208,255';
  const power=(.07+.28*moon+.20*warm)*(1-shade*.8);
  grad.addColorStop(0,'rgba('+rgb+','+power+')');
  grad.addColorStop(.56,'rgba('+rgb+','+power*.28+')');
  grad.addColorStop(1,'rgba(62,50,105,.12)');
  g.fillStyle=grad;g.fillRect(0,0,520,368);
  g.restore();
  if(power>.12){
   edge??=mk(520,368);
   const e=edge.getContext('2d');
   e.save();e.clearRect(0,0,520,368);e.drawImage(layer,0,0);
   e.globalCompositeOperation='destination-out';e.drawImage(layer,-side*4,3);
   e.globalCompositeOperation='source-in';e.fillStyle='rgb('+rgb+')';e.fillRect(0,0,520,368);e.restore();
   g.save();g.globalAlpha=power*1.5;g.globalCompositeOperation='source-atop';g.drawImage(edge,0,0);g.restore()
  }
  ctx.drawImage(layer,x-260,y-320);
  // Reuse the alpha silhouette for the cast shadow.
  g.save();g.globalCompositeOperation='source-in';g.fillStyle='#0a082b';g.fillRect(0,0,520,368);g.restore();
  ctx.save();ctx.translate(x,y);ctx.transform(1,0,side*.32,-.19,0,0);
  ctx.globalAlpha=.12+.19*moon+.09*warm;
  ctx.drawImage(layer,-260,-320);ctx.restore();
  glow(ctx,x,y,76,13,'10,8,35',.78)
 }
 function shafts(){
  if(beam)return beam;
  beam=mk(420,396);
  const g=beam.getContext('2d');
  for(const [x,w,s,a] of [[0,166,-.12,.13],[-65,55,-.24,.18],[5,47,-.07,.16],[70,43,.1,.12]]){
   g.save();g.translate(210+x,42);g.transform(1,0,s,1,0,0);
   let f=g.createLinearGradient(-w,0,w,0);
   for(const [u,k] of [[0,0],[.32,.86],[.54,1],[.81,.28],[1,0]])f.addColorStop(u,'rgba(146,204,255,'+a*k+')');
   g.fillStyle=f;g.fillRect(-w,0,w*2,354);g.restore()
  }
  const fade=g.createLinearGradient(0,40,0,396);
  for(const [u,a] of [[0,0],[.24,.85],[.86,1],[1,0]])fade.addColorStop(u,'rgba(0,0,0,'+a+')');
  g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,420,396);
  return beam
 }
 function hall(ctx,cam,width,t,columns){
  const lamps=[],windows=[],shadows=columns.map(p=>p-.27*cam);
  for(let base=0;base<=3968;base+=1984){
   const m=base+992;
   windows.push(m);
   if(m>cam-420&&m<cam+width+420){
    ctx.drawImage(shafts(),m-420,0,840,792);
    glow(ctx,m,102,161,156,'166,210,255',.32);
    glow(ctx,m-45,665,396,74,'116,193,255',.23);
    for(let i=0;i<39;i++){
     const u=(i*.618+t*.041)%1;
     ctx.fillStyle='rgba(227,241,255,'+.7*Math.sin(Math.PI*u)**2*Math.abs(Math.sin(i+t*.8))+')';
     ctx.beginPath();ctx.arc(m-232+i*173%433+18*Math.sin(t*.56+i),666-498*u,1+i%3*.66,0,7);ctx.fill()
    }
   }
   for(const x of [base+89,base+1895]){
    const flicker=.92+.05*Math.sin(t*5+x)+.03*Math.sin(t*13+x);
    lamps.push({x,flicker});
    if(x<cam-290||x>cam+width+290)continue;
    glow(ctx,x,231,168,215,'255,151,45',.36*flicker);
    glow(ctx,x,642,254,86,'255,155,66',.16*flicker)
   }
  }
  return x=>{
   const fall=(d,r)=>Math.exp(-(d*d)/(r*r));
   let moon=0,warm=0,shade=0,side=0,total=0;
   for(const m of windows){
    const v=fall(x-m+48,275);moon=Math.max(moon,v);
    total+=v;side+=v*Math.tanh((m-x)/145)
   }
   for(const l of lamps){
    const v=l.flicker*fall(x-l.x,229);warm=Math.max(warm,v);
    total+=v;side+=v*Math.tanh((l.x-x)/140)
   }
   for(const p of shadows)shade=Math.max(shade,fall(x-p,108));
   return {moon,warm,shade,side:side/(total+.03)}
  }
 }
 return {actor,hall}
})();
