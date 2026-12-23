'use strict';
// Sprite-space joints, normalized to the original 1254 px artwork.
// A replacement portrait draws into the same local area, independently of the helmet.
const Watch=(()=>{
 const faceClip=new Path2D('M464 434 L559 363 622 307 713 277 776 345 771 507 651 522 616 482 537 473 468 480 Z');
 const body=new Path2D('M0 0H1254V595H865V933L755 970 692 979 582 971 475 955 399 965 342 952 0 929Z');
 const lamp=new Path2D('M853 616 L947 606 996 604 1090 620 1090 840 860 840Z');
 const portraits=new Map();
 function portrait(id,image){portraits.set(id,image)}
 function make(im,id){
  const torso=mk(1254,1000),b=torso.getContext('2d');
  b.save();b.clip(body);b.drawImage(im,0,0);
  b.globalCompositeOperation='destination-out';b.fill(faceClip);b.restore();
  const head=mk(1254,550),h=head.getContext('2d');h.clip(faceClip);
  h.drawImage(portraits.get(id)||portraits.get('captain'),0,0);
  return {torso,head}
 }
 function paint(c,im,unit,time,alert){
  const u=unit,step=u.phase,m=u.walk,bob=4*m*Math.abs(Math.cos(step))+1.25*Math.sin(time*3+u.left);
  c.save();c.translate(u.x,662);c.scale(u.dir,1);
  glow(c,0,0,90,12,'16,9,29',.72);
  c.save();c.scale(.218,.218);c.translate(-554,-1234);
  // Legs pivot at the hip. The shins counter-rotate to plant the soles.
  for(let j of [1,-1]){
   const hip=550+46*j,s=j*Math.sin(step),lift=Math.max(0,j*Math.cos(step))*m;
   c.save();c.translate(hip,924);c.rotate(.12*-j-.43*s*m);
   c.fillStyle='#483139';c.fillRect(-60,-22,120,165);
   c.translate(0,145-lift*39);c.rotate(.43*s*m+.12*j+.21*lift);
   let x0=j===1?566:315;
   c.drawImage(im,x0,989,253,260,-106,-80,253,260);c.restore()
  }
  c.translate(0,-bob*4.58-(alert?28:0));
  c.drawImage(u.skin.torso,0,0);
  c.save();c.translate(589,471);c.rotate(.012*Math.sin(time*3));c.translate(-589,-471);c.drawImage(u.skin.head,0,0);c.restore();
  c.translate(968,588);c.rotate(.135*Math.sin(step-.5)*m+.028*Math.sin(time*2));c.translate(-968,-588);
  c.save();c.clip(lamp);c.drawImage(im,0,0);c.restore();
  c.globalCompositeOperation='lighter';glow(c,967,732,420,400,'255,140,30',.34+.04*Math.sin(time*11));c.restore();
  if(alert||u.notice>.03){
   c.save();c.scale(u.dir,1);c.textAlign='center';c.font='bold 49px serif';c.lineWidth=7;c.strokeStyle='#531d20';c.fillStyle=alert?'#ff6a4a':'#ffdc72';
   c.strokeText(alert?'!':'?',0,-286);c.fillText(alert?'!':'?',0,-286);c.restore()
  }
  c.restore()
 }
 return {make,paint,portrait}
})();
