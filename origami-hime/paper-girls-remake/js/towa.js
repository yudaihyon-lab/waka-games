// Paper mill artisan. Local origin is between planted feet, facing left.
// All sockets and source rectangles refer to the original 1254px sheet.
const Towa=(()=>{
 const {at,point,joint,mount,bone}=PaperBones;
 const height=192,spacing=19;
 const sleeve=[124,472,184,272,23,76,234];
 const forearm=[523,482,153,183,18,42,154];
 const strike=.57;
 const clamp=u=>Math.max(0,Math.min(1,u));
 function smooth(u){u=clamp(u);return u*u*(3-2*u)}
 function pose(t,action='idle',age=0,rest=0){
  const hit=action==='strike',talk=action==='talk';
  const raise=hit?smooth(age/.4)*(1-smooth((age-.4)/.17)):0;
  const follow=hit?smooth((age-.4)/.17)*(1-smooth((age-.67)/.51)):0;
  const breath=1.35*Math.sin(3*t);
  const sway=talk?Math.sin(6*t):0;
  const hip=point(3*raise-4*follow+6*rest,-47+4*follow+19*rest);
  const lean=.025+.14*raise-.16*follow+.022*sway-.24*rest;
  const neck=at(hip,lean,0,-53+breath);
  const angle=-1.04+.35*raise-.64*follow+.035*Math.sin(t*3);
  const near=at(neck,lean,15-10*follow-12*raise,16);
  const far=at(neck,lean,-16-6*follow-7*raise,16);
  const target=at(hip,0,-19-16*raise-25*follow,-16-33*raise-11*follow+breath-3*sway);
  const grip=PaperBones.toolGrip(near,far,target,angle,spacing,height);
  const arms=[PaperBones.arm(far,at(grip,angle,0,-spacing),height),PaperBones.arm(near,grip,height)];
  const legs=[-1,1].map(side=>{
   const thigh=at(hip,0,side*15,0),ankle=point(side*21,-11);
   return [thigh,joint(thigh,ankle,21,20,1),ankle]
  });
  return {hip,neck,lean,arms,legs,grip,angle,head:lean*.55+.04*sway,shout:hit&&age>.25&&age<.73}
 }
 function draw(g,img,x,y,dir,t,action='idle',age=0,debug=false,rest=0){
  const {hip,neck,lean,arms,legs,grip,angle,head,shout}=pose(t,action,age,rest);
  g.save();g.translate(x,y);g.scale(-dir,1);
  const arm=([a,b,h],reverse=false)=>{
   const wrist=reverse?at(h,angle,-5,3):at(h,Math.atan2(b.x-h.x,h.y-b.y),0,-7);
   bone(g,img,forearm,b,wrist);bone(g,img,sleeve,a,b)
  };
  const fist=(hand,far)=>mount(g,hand,angle+Math.PI/2,()=>{
   if(far)g.rotate(Math.PI+.14);
   g.drawImage(img,522,659,150,124,-10,-8.5,20,17)
  });
  // Right arm passes behind the apron. The thumb points down the haft.
  arm(arms[0],true);
  for(const [a,b,f] of legs){
   bone(g,img,[49,899,165,245,28,45,196],a,b);
   mount(g,f,0,()=>g.drawImage(img,464,878,268,326,-22,-31,35,42))
  }

  mount(g,at(hip,lean,32,-18),-.48+.1*Math.sin(t*4),()=>g.drawImage(img,860,872,380,360,-13,-13,51,47));
  // Mask the two printed cuffs so only the articulated sleeves show.
  mount(g,neck,lean,()=>{
   g.beginPath();g.moveTo(-17,-10);g.lineTo(17,-10);g.lineTo(21,29);
   g.lineTo(40,53);g.lineTo(40,77);g.lineTo(-40,77);g.lineTo(-40,51);
   g.lineTo(-21,30);g.closePath();g.clip();
   g.drawImage(img,858,38,342,372,-40,-10,80,87)
  });
  mount(g,neck,head,()=>g.drawImage(img,shout?418:0,0,418,404,-61,-96,112,108));
  mount(g,grip,angle,()=>{
   // The centre of the haft is at source x=1008, not the head centre.
   g.drawImage(img,885,421,268,156,-24,-77,52,30);
   g.drawImage(img,969,576,78,244,-7.6,-48,15.2,63)
  });
  fist(arms[0][2],true);
  arm(arms[1]);
  mount(g,grip,angle,()=>g.drawImage(img,969,770,78,50,-7.6,7,15.2,12));
  fist(grip,false);
  if(debug)PaperBones.debug(g,[[hip,neck],...legs,...arms,[grip,at(grip,angle,0,-60)]]);
  g.restore()
 }
 return {pose,draw,strike}
})();
