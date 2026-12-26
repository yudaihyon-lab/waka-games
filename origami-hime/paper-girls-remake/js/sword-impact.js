// Ash's basic sword attacks. Distances are in combat units before floor projection.
const SwordImpact=(()=>{
 function reach(combo,weaponRange){
  const finisher=combo===3;
  return {
   forward:(finisher?208:164)*weaponRange,
   depth:(finisher?146:112)*Math.sqrt(weaponRange),
  }
 }
 function touches(p,e,reach){
  const ahead=(e.x-p.x)*p.meleeDir;
  return ahead>=-30-e.r && ahead<=reach.forward+e.r*.55 &&
   Math.abs(e.z-p.z)<reach.depth+e.r*.3
 }
 // A single pulse per swing, even when it cuts through a crowd.
 function pulse(combo,count){
  const heavy=combo===3;
  return {
   stop:heavy?.080:.044,
   shake:Math.min(9,(heavy?6:3)+count),
   pitch:[1,1.09,1.18,.89][combo],
   bass:heavy?148:210
  }
 }
 // A short, tapered cut at the point of contact. Keep it visible on lethal hits.
 function draw(c,x,y,impact,age,style){
  const heavy=impact.combo===3;
  const u=Math.min(1,age/(heavy?.22:.16));
  if(u>=1)return;
  c.save();
  c.translate(x,y);
  c.scale(impact.dir,1);
  c.rotate(impact.combo===2?-.66:heavy?-.27:.68);
  c.globalCompositeOperation='lighter';
  c.globalAlpha*=(1-u)**1.5;
  function ray(length,width,color){
   c.fillStyle=color;
   c.beginPath();c.moveTo(-length*.74,0);c.lineTo(0,-width);
   c.lineTo(length,0);c.lineTo(0,width);c.closePath();c.fill()
  }
  const length=(heavy?89:59)*(1+.38*u),w=(heavy?10:7)*(1-u);
  ray(length,w,style.color);ray(length*.93,w*.39,'#fffbe0');
  c.rotate(Math.PI/2);ray(length*.46,w*.51,style.light);
  for(let i=0;i<7;i++){
   c.rotate(Math.PI*2/7);
   const r=(heavy?23:16)+u*(i%2?60:39);
   c.translate(r,0);ray((1-u)*(i%2?16:10),2,style.light);c.translate(-r,0)
  }
  c.restore()
 }
 return {reach,touches,pulse,draw}
})();
