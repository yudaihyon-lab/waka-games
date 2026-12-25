// Joint positions in actor space. The skeleton owns movement, the skin owns the images.
const PaperBones=(()=>{
 const point=(x,y)=>({x,y});
 function at(p,a,x,y){
  const c=Math.cos(a),s=Math.sin(a);
  return point(p.x+x*c-y*s,p.y+x*s+y*c)
 }
 // Fold the elbow/knee to the chosen side of the root-to-target axis.
 function joint(a,b,l1,l2,sign){
  const x=b.x-a.x,y=b.y-a.y,d=Math.max(.001,Math.hypot(x,y));
  const along=Math.min(d,Math.max(0,(l1*l1-l2*l2+d*d)/(2*d)));
  const bend=sign*Math.sqrt(Math.max(0,l1*l1-along*along));
  return point(a.x+(x*along-y*bend)/d,a.y+(y*along+x*bend)/d)
 }
 function mount(g,p,a,paint){
  g.save();g.translate(p.x,p.y);g.rotate(a);paint();g.restore()
 }
 // Socket coordinates lie inside the painted ends. Preserve both caps even when folded.
 function bone(g,atlas,part,a,b){
  const [x,y,w,h,width,start,end]=part;
  const length=Math.hypot(b.x-a.x,b.y-a.y),scale=width/w;
  const cap=start*scale,tail=(h-end)*scale;
  mount(g,a,Math.atan2(a.x-b.x,b.y-a.y),()=>{
   const left=-width/2;
   g.drawImage(atlas,x,y,w,start,left,-cap,width,cap+.6);
   g.drawImage(atlas,x,y+start,w,end-start,left,0,width,length+.6);
   g.drawImage(atlas,x,y+end,w,h-end,left,length,width,tail)
  })
 }
 function debug(g,chains){
  g.save();g.lineCap='round';g.lineJoin='round';
  for(const [i,chain] of chains.entries()){
   g.beginPath();for(const p of chain)g.lineTo(p.x,p.y);
   g.lineWidth=8;g.strokeStyle='#18162f';g.stroke();
   g.lineWidth=4;g.strokeStyle=i%2?'#6af3ff':'#ffd05b';g.stroke();
   for(const p of chain){
    g.beginPath();g.arc(p.x,p.y,6,0,Math.PI*2);g.fillStyle='#fff6da';g.fill()
   }
  }
  g.restore()
 }
 // SD proportions are measured from shoulder to fist centre against standing
 // height, not the dimensions of a limb sprite. Grip both ends of one rigid
 // segment. Its midpoint must fit inside both shoulder reach circles.
 function toolGrip(near,far,target,angle,spacing,height){
  const half=at(point(0,0),angle,0,spacing/2);
  const a=point(near.x-half.x,near.y-half.y),b=point(far.x+half.x,far.y+half.y);
  const mid=point((a.x+b.x)/2,(a.y+b.y)/2);
  const dx=target.x-half.x-mid.x,dy=target.y-half.y-mid.y;
  const r=height*.21,dist=Math.hypot(dx,dy);
  const x=a.x-mid.x,y=a.y-mid.y;
  const along=Math.abs(x*dx+y*dy)/(dist||1);
  const limit=Math.sqrt(Math.max(0,r*r-x*x-y*y+along*along))-along;
  const u=Math.max(0,Math.min(1,limit/(dist||1)));
  return point(mid.x+dx*u+half.x,mid.y+dy*u+half.y)
 }
 function arm(root,hand,height){
  const length=height*.106;
  return [root,joint(root,hand,length,length,-1),hand]
 }
 return {point,at,joint,mount,bone,debug,arm,toolGrip}
})();
