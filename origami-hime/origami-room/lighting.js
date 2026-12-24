// Light positions and actor feet share world coordinates.
const SceneLight=(()=>{
 let low=false;
 let full,small,beam,edge;
 function mk(width,height){
  return Object.assign(document.createElement('canvas'),{width,height})
 }
 // All sources use the same coordinate system as the supplied sample position.
 function sample(x,{hour,day,warm},lamps=[],radius=170,shade=0){
  const angle=(hour-6)*Math.PI/12;
  const elevation=Math.abs(Math.sin(angle));
  const sky=-Math.cos(angle)*(day*2-1);
  let lamp=0,dir=0;
  for(const pos of lamps){
   const d=(pos-x)/radius,k=Math.exp(-d*d);
   if(k>lamp){lamp=k;dir=Math.tanh(d*1.8)}
  }
  lamp*=1-.78*day;
  const dusk=warm*(1-lamp);
  return {moon:(1-day)*(1-lamp),warm:lamp+dusk,shade,day,
   side:sky*(1-lamp)+dir*lamp,stretch:.12+.36*(1-elevation)*(1-lamp),
   dark:(.46-.40*day)*(1-.65*lamp)+.18*shade}
 }
 function indoor(x,window,lamps){
  const beam=Math.exp(-(((x-window)/225)**2));
  const light=sample(x,{hour:0,day:0,warm:0},lamps,205);
  light.moon*=beam;
  light.dark-=.13*light.moon;
  light.side+=light.moon*Math.tanh((window-x)/170);
  return light
 }
 function actor(ctx,x,y,{moon,warm,shade,side,day=0,dark,stretch=.19,compact=false},paint,ground=y){
  compact=compact||low;
  const layer=compact?(small??=mk(390,276)):(full??=mk(520,368));
  const ratio=layer.width/520;
  const g=layer.getContext('2d');
  g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,520,368);
  g.save();g.translate(260-x,320-y);paint(g);g.restore();
  g.save();g.globalCompositeOperation='source-atop';
  g.fillStyle='rgba(20,23,65,'+(dark??(.24-.14*moon-.1*warm+.28*shade))+')';
  g.fillRect(0,0,520,368);
  const grad=g.createLinearGradient(260+side*95,66,260-side*42,294);
  const mix=(a,b,d)=>Math.round((a*(1-day)+b*day)*(1-warm)+d*warm);
  const rgb=[mix(156,255,255),mix(208,245,184),mix(255,209,95)].join(',');
  const power=(.07+(dark==null ? .28 : .14)*moon+.20*warm+.1*day)*(1-shade*.8);
  grad.addColorStop(0,'rgba('+rgb+','+power+')');
  grad.addColorStop(.56,'rgba('+rgb+','+power*.28+')');
  grad.addColorStop(1,'rgba(62,50,105,.12)');
  g.fillStyle=grad;g.fillRect(0,0,520,368);
  g.restore();
  const rimPower=power+(dark==null ? 0 : .095*moon);
  if(rimPower>.12&&!compact){
   edge??=mk(520,368);
   const e=edge.getContext('2d');
   e.save();e.clearRect(0,0,520,368);e.drawImage(layer,0,0);
   e.globalCompositeOperation='destination-out';e.drawImage(layer,-side*4,3);
   e.globalCompositeOperation='source-in';e.fillStyle='rgb('+rgb+')';e.fillRect(0,0,520,368);e.restore();
   g.save();g.globalAlpha=rimPower*1.5;g.globalCompositeOperation='source-atop';g.drawImage(edge,0,0);g.restore()
  }
  ctx.drawImage(layer,x-260,y-320,520,368);
  // Reuse the alpha silhouette for the cast shadow.
  g.save();g.globalCompositeOperation='source-in';g.fillStyle='#0a082b';g.fillRect(0,0,520,368);g.restore();
  ctx.save();ctx.translate(x,ground);ctx.transform(1,0,side*stretch*1.68,-stretch,0,0);
  ctx.globalAlpha*=(.12+.19*moon+.09*warm+.16*day)*(1-shade*.5);
  ctx.drawImage(layer,-260,-320,520,368);ctx.restore();
  if(dark==null)glow(ctx,x,y,76,13,'10,8,35',.78)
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
 return {actor,hall,sample,indoor,setCompact:value=>{low=value}}
})();
