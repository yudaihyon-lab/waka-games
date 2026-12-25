// Shared timeline for the light front and the hit checks, in seconds.
const Sen=(()=>{
 const start=.66,stop=.87,impact=stop+.30,sweep=.36,duration=impact+sweep+.52;
 const unit=x=>Math.max(0,Math.min(1,x));
 const hitAt=(x,dir)=>impact+sweep*(dir>0?x:1280-x)/1280;
 function paint(g,t,dir,y,pose){
  const dash=unit((t-start)/(stop-start)),age=t-impact;
  const front=1280*unit(age/sweep),fade=unit((duration-t)/.45);
  g.save();
  if(dir<0){g.translate(1280,0);g.scale(-1,1)}
  g.translate(0,y);
  const x=85+dash*1070;
  function streak(left,right,width,color){
   g.beginPath();g.moveTo(left,0);g.lineTo(right-width*.65,-width*.52);
   g.lineTo(right,0);g.lineTo(right-width*.65,width*.52);g.closePath();
   g.fillStyle=color;g.fill()
  }
  g.save();g.translate(0,-62);
  g.globalCompositeOperation='lighter';
  g.globalAlpha=fade;
  if(dash>0){
   streak(0,x,7,'#ff5d3070');streak(0,x,2,'#ffedbb');
   if(dash<1){
    for(let i=0;i<10;i++) {
     g.save();g.translate(0,Math.sin(i*8)*29);streak(x-610+i*38,x,5,'#ff432770');g.restore()
    }
   }
  }
  if(age>=0){
   const tail=unit((age-sweep)/.36);
   g.rotate(-.035);
   const tip=front+tail*340;
   for(const [w,col] of [[330,'#ff3c202e'],[196,'#ff80194a'],[96,'#ffaf28'],[48,'#fffce2']]){
    streak(-220,tip,w*(1-tail),col)
   }
   for(let i=0;i<18;i++){
    g.save();g.translate(front,0);g.rotate(i*2.4+age);
    g.globalAlpha=(1-tail)*.75;
    streak(0,90+145*Math.sin(i*47)**2,3+i%8,'#ffdf72');g.restore()
   }
   g.globalAlpha=fade;g.fillStyle='#ffdc76';g.fillRect(0,-2,front,4);
   g.globalAlpha=.48*unit(1-age/.095);g.fillStyle='#fffbe8';g.fillRect(-50,-720,1400,1440)
  }
  g.restore();
  for(let i=0;i<78;i++){
   const at=(i*503)%1280,dt=t-(age<0?start+.21*at/1280:impact+sweep*at/1280);
   if(dt<0||dt>.62)continue;
   g.save();g.globalAlpha=fade*(1-dt/.62);
   g.translate(at+dt*(i%6)*41,(age<0?0:-60)-dt*(120+(i*139)%560)+500*dt*dt);
   g.rotate(i+dt*12);g.fillStyle=['#ffe096','#ff543c','#fff9de'][i%3];
   g.beginPath();g.moveTo(-10,0);g.lineTo(7,-5);g.lineTo(3,5);g.fill();g.restore()
  }
  if(dash<1)for(let i=3;i;i--){
   g.save();g.globalAlpha=.38/i;pose(x-i*90,false);g.restore()
  }
  pose(x,dash>=1);
  g.restore()
 }
 return {start,stop,impact,sweep,duration,hitAt,paint,unit}
})();
