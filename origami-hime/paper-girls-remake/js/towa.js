// Paper mill artisan. Local origin is between planted feet, facing left.
// All sockets and source rectangles refer to the original 1254px sheet.
const Towa=(()=>{
 const {at,point,joint,mount,bone}=PaperBones;
 const sleeve=[124,472,184,307,25,76,263];
 const forearm=[523,482,153,304,21,39,239];
 const strike=.57;
 const clamp=u=>Math.max(0,Math.min(1,u));
 function smooth(u){u=clamp(u);return u*u*(3-2*u)}
 function pose(t,action='idle',age=0){
  const hit=action==='strike',talk=action==='talk';
  const raise=hit?smooth(age/.4)*(1-smooth((age-.4)/.17)):0;
  const follow=hit?smooth((age-.4)/.17)*(1-smooth((age-.67)/.51)):0;
  const breath=1.35*Math.sin(3*t);
  const sway=talk?Math.sin(6*t):0;
  const hip=point(3*raise-4*follow,-47+4*follow);
  const lean=.025-.19*raise+.29*follow+.022*sway;
  const neck=at(hip,lean,0,-53+breath);
  const grip=at(hip,0,-20-6*raise-32*follow,-8-67*raise-21*follow+breath-4*sway);
  const angle=-2.15+1.92*raise+.50*follow+.05*Math.sin(t*3);
  const arms=[-1,1].map(side=>{
   const shoulder=at(neck,lean,side*17-(side===1?13*follow:0),16);
   const hand=side===1?grip:at(neck,lean,-34-9*raise,66-11*follow);
   return [shoulder,joint(shoulder,hand,34,35,side===1?-1:1),hand]
  });
  const legs=[-1,1].map(side=>{
   const thigh=at(hip,0,side*15,0),ankle=point(side*21,-11);
   return [thigh,joint(thigh,ankle,21,20,1),ankle]
  });
  return {hip,neck,lean,arms,legs,grip,angle,head:lean*.55+.04*sway,shout:hit&&age>.25&&age<.73}
 }
 function draw(g,img,x,y,dir,t,action='idle',age=0,debug=false){
  const {hip,neck,lean,arms,legs,grip,angle,head,shout}=pose(t,action,age);
  g.save();g.translate(x,y);g.scale(-dir,1);
  const arm=([a,b,h])=>{bone(g,img,sleeve,a,b);bone(g,img,forearm,b,h)};
  for(const [a,b,f] of legs){
   bone(g,img,[49,899,165,245,28,45,196],a,b);
   mount(g,f,0,()=>g.drawImage(img,464,878,268,326,-22,-31,35,42))
  }
  arm(arms[0]);
  mount(g,at(hip,lean,32,-18),-.48+.1*Math.sin(t*4),()=>g.drawImage(img,860,872,380,360,-13,-13,51,47));
  mount(g,neck,lean,()=>g.drawImage(img,858,38,342,372,-40,-10,80,87));
  mount(g,neck,head,()=>g.drawImage(img,shout?418:0,0,418,404,-61,-96,112,108));
  mount(g,grip,angle,()=>g.drawImage(img,885,421,268,407,-25,-66,57,86));
  arm(arms[1]);
  if(debug)PaperBones.debug(g,[[hip,neck],...legs,...arms,[grip,at(grip,angle,0,-46)]]);
  g.restore()
 }
 return {pose,draw,strike}
})();
