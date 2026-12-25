// Left and right folds open first. Their shared ridge becomes the final peak.
const Yama=(()=>{
 const unit=v=>Math.min(1,Math.max(0,v)),duration=2.84,slam=.87;
 function peaks(cx,dir){
  return [-dir,dir,0].map((side,i)=>({
   x:cx+side*265,at:1.08+i*.24,height:side?189:288,width:side?326:398
  }))
 }
 function target(peaks,x,dz,r){
  if(Math.abs(dz)>155+r)return null;
  const nearest=peaks.reduce((a,b)=>Math.abs(x-a.x)<Math.abs(x-b.x)?a:b);
  return Math.abs(x-nearest.x)<=nearest.width/2+r?nearest:null
 }
 function lift(age,height){
  const u=unit(age/1.12);
  return 4*u*(1-u)*height
 }
 function paint(g,t,peaks,y,art){
  if(t<slam)return;
  g.save();g.translate(0,y);
  const fade=unit((duration-t)/.48);
  const center=peaks[2].x;
  g.save();g.translate(center,0);
  g.globalAlpha=fade;
  const span=unit((t-slam)/.23)*435;
  for(const side of [-1,1]){
   g.scale(side,1);
   g.beginPath();g.moveTo(0,0);
   for(let i=1;i<=16;i++)g.lineTo(i*span/16,Math.sin(i*8)*7);
   for(const [w,col] of [[22,'#38ffd633'],[8,'#e2bb52'],[3,'#fffbd1']]){
    g.lineWidth=w;g.strokeStyle=col;g.stroke()
   }
   g.scale(side,1)
  }
  g.restore();
  for(const peak of peaks){
   const age=t-peak.at;
   if(age<0)continue;
   const h=peak.height,w=peak.width;
   g.save();g.translate(peak.x,0);
   const rise=1-(1-unit(age/.29))**3,burst=unit((t-1.98)/.62);
   g.globalAlpha=(1-burst)*.65;g.fillStyle='#0b1b23';
   g.beginPath();g.ellipse(0,0,w*.52,21,0,0,Math.PI*2);g.fill();
   // Hinged vertical strips fold up from the crease. Release them as paper tiles.
   const cols=8,rows=burst?6:1;
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=(i+j*cols)*2.4;
    const dx=(i+.5)/cols-.5,dy=(j+.5)/rows-1;
    g.save();
    g.translate(dx*w*(1+.26*(1-rise))+burst*(dx*330+68*Math.sin(a)),
     dy*h*rise+Math.abs(dx)*24*(1-rise)+burst*(330*burst-245+105*Math.cos(a)));
    g.rotate(burst*4*Math.sin(a));
    g.scale(1-.84*burst,(1-.76*burst)*Math.cos(burst*7*Math.sin(a)));
    g.globalAlpha=1-burst**2;
    const sw=art.width/cols,sh=art.height/rows,dw=w/cols+1,dh=h*rise/rows+1;
    g.drawImage(art,i*sw,j*sh,sw,sh,-dw/2,-dh/2,dw,dh);
    g.restore()
   }
   for(let i=0;i<32;i++){
    const a=i*2.4,u=age%1;
    g.save();g.globalAlpha=fade*(1-u);
    g.translate(Math.cos(a)*w*(.23+.48*u),u*(415*u-260-i%7*49));
    g.rotate(a+age*7);g.fillStyle=i%3?'#ffde84':'#edfff8';
    g.fillRect(-2,-6,4,12);g.restore()
   }
   g.restore()
  }
  g.restore()
 }
 return {peaks,target,lift,paint,slam,duration,unit}
})();
