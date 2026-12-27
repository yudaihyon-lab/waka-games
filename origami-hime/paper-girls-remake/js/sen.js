// Shared timeline for the light front and the hit checks, in seconds.
const Sen=(()=>{
 const start=.66,stop=.87,impact=stop+.30,sweep=.36,duration=impact+sweep+.52;
 const unit=x=>Math.max(0,Math.min(1,x));
 const hitAt=(x,dir)=>impact+sweep*(dir>0?x:1280-x)/1280;
 function flare(g,x,y,w,h,color){
  g.save();g.translate(x,y);g.scale(w,h);
  const light=g.createRadialGradient(0,0,0,0,0,1);
  light.addColorStop(0,'#fffaff');light.addColorStop(.15,color);light.addColorStop(1,'#34028300');
  g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore()
 }
 // Tapered lines converge on the blade during the dash, then fan back out.
 function rays(g,x,t,amount){
  g.save();g.translate(x,0);g.globalCompositeOperation='lighter';
  g.globalAlpha=amount;
  for(let i=0;i<65;i++){
   const a=i*2.4,r=35+(i*91+t*1450)%395;
   const dx=Math.cos(a)*1.85,dy=Math.sin(a),width=1+i%7;
   g.fillStyle=i%4?'#9563ff65':'#ffeaffc0';
   g.beginPath();g.moveTo(dx*r,dy*r);
   g.lineTo(dx*880-dy*width,dy*880+dx*width);
   g.lineTo(dx*880+dy*width,dy*880-dx*width);g.fill()
  }
  g.restore()
 }
 function beam(g,age){
  const front=1280*unit(age/sweep),tail=unit((age-sweep)/.43);
  const end=front+tail*460,power=(1-tail)**2;
  g.save();g.globalCompositeOperation='lighter';
  rays(g,front,age,power*.84);
  // The white core stops at the damage front. The ragged outer edges lag behind it.
  if(power>0){
   const radius=330*power;
   const glow=g.createLinearGradient(0,-radius,0,radius);
   for(const [v,col] of [[0,'#2815ff00'],[.26,'#4214ff60'],[.41,'#9824ffc0'],[.48,'#ff55de'],[.5,'white']]){
    glow.addColorStop(v,col);
    if(v<.5)glow.addColorStop(1-v,col)
   }
   g.fillStyle=glow;g.globalAlpha=1-tail;
   g.beginPath();g.moveTo(-60,-radius);g.lineTo(end-210,-radius);g.lineTo(end,0);
   g.lineTo(end-210,radius);g.lineTo(-60,radius);g.fill()
  }
  for(const [width,color] of [[152,'#5421ff39'],[76,'#ff49d956'],[38,'#fff9ff']]){
   g.fillStyle=color;g.globalAlpha=1-tail;g.beginPath();
   for(const side of [-1,1])for(let i=0;i<=64;i++){
    const v=side===1?i/64:1-i/64;
    const x=-90+(end+90)*v;
    const noise=.88+.18*Math.sin(i*7+age*82)+.11*Math.cos(i*33+side*age*112);
    g.lineTo(x,side*width*noise*(.53+.47*v)*unit((end-x)/105)*power)
   }
   g.closePath();g.fill()
  }
  g.globalAlpha=power;
  flare(g,front,0,480,410,'#9244ff');
  flare(g,front,0,98,510,'#ff8bf9');
  flare(g,front,0,590,88,'#ff89fb');
  for(let i=0;i<144;i++){
   const at=(i*503)%1280,dt=age-sweep*at/1280;
   if(dt<0||dt>.44)continue;
   const side=i%2?1:-1,v=dt/.44;
   const dx=dt*(90+i*47%950),dy=side*v*(70+i*151%510);
   g.globalAlpha=(1-v)*(1-tail);
   g.fillStyle=i%3?'#ffa4fc':'#f8eeff';
   g.beginPath();g.moveTo(at+dx,dy);
   g.lineTo(at+dx*.72-3,dy*.72+4);g.lineTo(at+dx*.72+3,dy*.72-4);g.fill()
  }
  g.restore()
 }
 function paint(g,t,dir,y,pose){
  const dash=unit((t-start)/(stop-start)),age=t-impact;
  const hold=unit((t-stop)/.3),fade=unit((duration-t)/.45);
  g.save();
  if(dir<0){g.translate(1280,0);g.scale(-1,1)}
  g.translate(0,Math.max(155,Math.min(674,y))-62);
  const x=85+dash*1070;
  g.fillStyle='rgba(8,0,24,'+(.89*unit((t-start+.04)/.12)*fade)+')';
  g.fillRect(-50,-800,1380,1600);
  if(age<0){
   if(dash<1){
    rays(g,x,t,dash);
    flare(g,x,0,510,255,'#be0a94');
   }else{
    // A red afterimage contracts to a hairline before the strike opens.
    const red=(1-hold)**1.5;
    g.save();g.globalAlpha=red;
    g.fillStyle='#790019';g.fillRect(-50,-800,1380,1600);
    flare(g,x,0,1360,730,'#ff324c');g.restore()
   }
   g.save();g.globalCompositeOperation='lighter';
   for(let i=0;i<14;i++){
    const h=Math.sin(i*8)*110*(1-hold)**3;
    g.fillStyle=i%3?'#f6237350':'#ff96d588';
    g.beginPath();g.moveTo(x,0);g.lineTo(-40,h);g.lineTo(-40,h+7*(1-hold));g.fill()
   }
   g.fillStyle='#fff6e9';g.fillRect(-40,-1,x+40,2);
   flare(g,x,0,148,4+115*(1-hold),'#ff3376');
   g.restore()
  }else beam(g,age);
  g.translate(0,62);
  if(dash<1)for(let i=3;i;i--){
   g.save();g.globalAlpha=.38/i;pose(x-i*90);g.restore()
  }
  g.save();
  if(dash===1&&age<0)g.globalCompositeOperation='multiply';
  pose(x);
  g.restore();
  if(age<0&&dash===1){
   g.globalCompositeOperation='lighter';
   flare(g,x-56,-62,130,3+65*hold**6,'#ff3965')
  }
  g.restore()
 }
 return {start,stop,impact,sweep,duration,hitAt,paint,unit,flare,beam}
})();
