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
 return {point,at,joint,mount,bone,debug}
})();
