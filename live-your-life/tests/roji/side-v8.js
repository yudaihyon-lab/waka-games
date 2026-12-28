// Roji, left profile. Ankle path relative to the ground, in v8 source pixels.
const RojiSide=(()=>{
 const {point:P,mount,at,joint}=PaperBones
 const {sin,cos,PI,atan2,hypot}=Math
 const keys=[[0,-93,-55,0],[.13,18,-55,0],[.23,103,-69,-.22],[.31,170,-110,-.68],
  [.41,205,-176,-1.1],[.53,158,-246,-1.34],[.63,65,-226,-1.06],[.73,-52,-167,-.69],
  [.84,-164,-117,-.2],[.91,-158,-84,.16],[1,-93,-55,0]]
 function foot(q){
  const j=keys.findIndex(k=>k[0]>q)-1,a=keys[j],b=keys[j+1],u=(q-a[0])/(b[0]-a[0])
  const prev=keys[j?j-1:keys.length-2],next=keys[j+2]||keys[1]
  return [1,2,3].map(k=>a[k]+(b[k]-a[k])*u*u*(3-2*u)+u*(1-u)*((1-u)*(b[k]-prev[k])-u*(next[k]-a[k]))*.5)
 }
 function rig(img){
  // Masks are baked once. Use the same sheet for the hidden trouser fabric.
  function cut(points,ox=850,oy=0){
   const xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2)
   const x=Math.min(...xs),y=Math.min(...ys),c=document.createElement('canvas')
   c.width=Math.max(...xs)-x;c.height=Math.max(...ys)-y
   const h=c.getContext('2d');h.translate(-x,-y);h.beginPath()
   for(let j=0;j<points.length;j+=2)h.lineTo(points[j],points[j+1])
   h.closePath();h.clip();h.drawImage(img,-ox,-oy);return {c,x,y}
  }
  const hair=cut([40,0,270,0,270,175,208,184,156,196,130,209,66,200])
  const torso=cut([65,246,135,202,224,182,260,235,209,258,210,338,206,389,169,395,120,398,70,377])
  // Rebuild the coat hidden by the resting arm from the rear cloth.
  const body=torso.c.getContext('2d')
  body.save()
  const panel=new Path2D('M136 234 L204 219 Q222 311 206 359 L224 396 L151 391 L132 324Z')
  body.clip(panel);body.drawImage(img,1762,401,46,131,128,210,98,190)
  body.restore()
  const fur=cut([102,256,121,207,192,181,230,185,264,226,235,264,187,237,148,241,127,255])
  const sleeve=cut([141,247,169,232,200,239,210,286,215,321,200,359,189,361,155,361,136,320,131,270])
  const wrap=cut([155,360,191,362,178,417,145,417])
  const cuff=cut([172,358,206,358,207,414,169,414],0)
  const fist=cut([145,410,178,413,185,463,172,481,138,480,131,447])
  const thigh=cut([231,379,278,378,274,486,264,549,213,550,219,465],0)
  const shin=cut([216,481,273,482,268,589,254,636,200,635,208,551],0)
  function soften(piece,r){
   const ctx=piece.c.getContext('2d')
   ctx.resetTransform()
   ctx.globalCompositeOperation='destination-in'
   ctx.beginPath();ctx.roundRect(0,0,piece.c.width,piece.c.height,r);ctx.fill()
  }
  soften(shin,28);soften(thigh,30);soften(sleeve,31)
  const boot=cut([103,633,164,631,172,648,159,664,185,768,46,768,48,717,98,710])
  const hem=cut([98,31,169,21,178,175,148,276,125,253,90,264,92,326,25,338,13,262,91,126],1570,340)
  const belt=cut([78,335,119,339,121,458,98,461,98,367,78,365])
  return function draw(g,phase,x,y,k,debug=false){
   const t=phase*2*PI,hip=P(0,-340+18*cos(2*t-1.45)),lean=-.43+.045*sin(2*t)
   const spine=(dx,dy)=>at(hip,lean,dx,dy),neck=spine(-9,-181)
   const chains=[[hip,neck]]
   g.save();g.translate(x,y);g.scale(k,k)
   function paint(piece,u,v,p,a,sx=1,sy=1){
    mount(g,p,a,()=>{g.scale(sx,sy);g.drawImage(piece.c,piece.x-u,piece.y-v)})
   }
   function leg(near){
    const [dx,dy,r]=foot((phase+(near?0:.5))%1)
    const ankle=P(dx,dy),knee=joint(hip,ankle,157,157,1)
    const axis=(a,b)=>atan2(a.x-b.x,b.y-a.y)
    const len=(a,b)=>hypot(a.x-b.x,a.y-b.y)
    chains.push([hip,knee,ankle])
    paint(thigh,249,404,hip,axis(hip,knee)-.085,1.32,len(hip,knee)/122)
    paint(shin,244,506,knee,axis(knee,ankle)-.12,1.13,len(knee,ankle)/184)
    paint(boot,134,704,ankle,r*.75+axis(knee,ankle)*.25,.93,1)
   }
   function arm(near){
    const swing=(near?1:-1)*cos(t-1.87)
    const shoulder=spine(near?10:-16,-115)
    const angle=-.45+1.05*swing
    const elbow=at(shoulder,angle,0,102)
    const bend=angle+1.65+.34*swing,wrist=at(elbow,bend,0,72)
    chains.push([shoulder,elbow,wrist])
    g.fillStyle="#231925";g.beginPath();g.arc(elbow.x,elbow.y,23,0,2*PI);g.fill()
    paint(near?wrap:cuff,near?172:189,365,elbow,bend-(near?.19:0),1.05,1.58)
    paint(fist,159,416,wrist,bend-.08,1.05,.72)
    paint(sleeve,171,265,shoulder,angle,1.05,1.02)
   }
   function tail(far){
    const p=spine(far?-5:27,-33),a=-1.36+.12*sin(2*t-1.2)+(far?.17:0)
    mount(g,p,a,()=>{
     for(let j=0;j<hem.c.height;j+=3){
      const f=j/hem.c.height,shift=f*f*(17*sin(2*t-3*f)+10)
      g.drawImage(hem.c,0,j,hem.c.width,4,-110+shift,j-16,hem.c.width,4)
     }
    })
   }
   g.fillStyle='#120d2080';g.beginPath();g.ellipse(0,1,185,17,0,0,7);g.fill()
   arm(false);tail(true);leg(false)
   g.fillStyle='#271e27';g.beginPath();g.ellipse(0,-339+18*cos(2*t-1.45),52,51,0,0,7);g.fill()
   leg(true);tail(false)
   g.fillStyle="#281d25";g.beginPath();g.arc(neck.x,neck.y,33,0,2*PI);g.fill()
   paint(torso,147,382,hip,lean)
   paint(belt,109,346,spine(-38,-36),lean-.45+.15*sin(t*2))
   arm(true)
   paint(fur,138,201,neck,lean)
   paint(hair,157,195,neck,-.10+.028*sin(2*t-.8))
   if(debug)PaperBones.debug(g,chains)
   g.restore()
  }
 }
 return {rig}
})()
