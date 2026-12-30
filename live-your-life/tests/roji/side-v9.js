const RojiSideV9=(()=>{
 const {point:P,mount,at,joint}=PaperBones
 const {sin,cos,PI,atan2,hypot}=Math
 // Ankle path in side-v9 pixels, measured from the floor.
 const sprint=[[0,-185,-114,0],[.12,15,-114,0],[.22,182,-147,-.24],[.32,344,-246,-.79],
  [.42,409,-385,-1.15],[.53,321,-514,-1.39],[.63,127,-477,-1.09],[.73,-95,-356,-.65],
  [.84,-320,-256,-.17],[.92,-314,-169,.15],[1,-185,-114,0]]
 const walk=[[0,-215,-114,0],[.24,-23,-114,0],[.47,161,-114,0],[.56,233,-159,-.34],
  [.66,185,-218,-.55],[.78,-14,-200,-.25],[.91,-221,-158,.13],[1,-215,-114,0]]
 function foot(q,keys){
  const j=keys.findIndex(k=>k[0]>q)-1,a=keys[j],b=keys[j+1],u=(q-a[0])/(b[0]-a[0])
  const prev=keys[j?j-1:keys.length-2],next=keys[j+2]||keys[1]
  return [1,2,3].map(k=>a[k]+(b[k]-a[k])*u*u*(3-2*u)+u*(1-u)*((1-u)*(b[k]-prev[k])-u*(next[k]-a[k]))*.5)
 }
 function rig(img){
  // Masks are baked once.
  function cut(points){
   const xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2)
   const x=Math.min(...xs),y=Math.min(...ys),c=document.createElement('canvas')
   c.width=Math.max(...xs)-x;c.height=Math.max(...ys)-y
   const h=c.getContext('2d');h.translate(-x,-y);h.beginPath()
   for(let j=0;j<points.length;j+=2)h.lineTo(points[j],points[j+1])
   h.closePath();h.clip();h.drawImage(img,0,0);return {c,x,y}
  }
  const rect=(x,y,r,b)=>cut([x,y,r,y,r,b,x,b])
  const head=cut([225,80,670,80,670,470,477,470,463,482,399,502,225,498])
  const body=cut([280,533,395,494,477,470,620,470,620,901,280,901])
  const sleeve=rect(35,656,223,849),hand=rect(87,850,195,1085)
  const fur=cut([355,642,351,552,413,495,485,470,620,470,617,645,535,629,529,581,464,567,446,597,409,594])
  const tail=rect(600,765,860,1515),boot=rect(250,1350,520,1670)
  const thigh=rect(310,853,514,1262),shin=rect(312,1080,516,1425)
  // Cover the pendant on the moving trouser panel. It hangs from the belt.
  const panel=thigh.c.getContext('2d')
  panel.drawImage(img,340,1010,152,170,340,853,152,170)
  const charm=rect(370,844,424,1006)
  for(const piece of [thigh,shin,sleeve,hand]){
   const h=piece.c.getContext('2d')
   h.resetTransform();h.globalCompositeOperation='destination-in'
   h.beginPath();h.roundRect(0,0,piece.c.width,piece.c.height,piece===hand?38:85);h.fill()
  }
  const darkHand=hand.c.cloneNode();const ink=darkHand.getContext("2d")
  ink.drawImage(hand.c,0,0);ink.globalCompositeOperation="source-atop";ink.fillStyle="#28192ee0";ink.fillRect(0,0,108,94)
  const cuff={...hand,c:darkHand}
  return (g,s,x,y,k,debug)=>{
   const t=s.phase*2*PI,run=s.run,moving=s.speed>1,b=sin(s.time*2.45)
   const hip=P(0,run?-706+37*cos(2*t-1.48):moving?-752+14*cos(2*t-.55):-765+4*b)
   const lean=run?-.38:moving?-.085:-.022+.009*b
   const spine=(u,v)=>at(hip,lean,u,v),neck=spine(28,-405-6*b)
   const chains=[[hip,neck,at(neck,0,0,-180)]]
   g.save();g.translate(x,y);g.scale(k,k)
   function paint(piece,u,v,p,a,sx=1,sy=1){
    mount(g,p,a,()=>{g.scale(sx,sy);g.drawImage(piece.c,piece.x-u,piece.y-v)})
   }
   function leg(i){
    const [dx,dy,r]=moving?foot((s.phase+(i<0?.5:0))%1,run?sprint:walk):[60*i,-114,0]
    const ankle=P(dx*(s.stride??1),dy),knee=joint(hip,ankle,316,345,1)
    const axis=(a,b)=>atan2(a.x-b.x,b.y-a.y)
    const len=(a,b)=>hypot(a.x-b.x,a.y-b.y)
    chains.push([hip,knee,ankle])
    paint(thigh,415,901,hip,axis(hip,knee),1.16,len(hip,knee)/284)
    paint(shin,418,1190,knee,axis(knee,ankle),1.1,len(knee,ankle)/344)
    paint(boot,424,1536,ankle,r+Math.min(1,(-dy-114)/160)*.52*(axis(knee,ankle)-r),1.09)
   }
   function arm(i){
    const swing=moving?-i*cos(t+(run?.82:1.42)):0
    const shoulder=spine(24-i*6,-289-5*b)
    const a=run?-.59+.98*swing:moving?-.12+.42*swing:-.05+.023*b
    const f=a+(run?1.63+.26*swing:moving?.32+.11*swing:.18)
    const elbow=at(shoulder,a,0,198)
    chains.push([shoulder,elbow,at(elbow,f,0,176)])
    paint(i>0?hand:cuff,141,871,elbow,f,1.14)
    paint(sleeve,142,699,shoulder,a,1.12,1.41)
   }
   g.fillStyle='#130e2566';g.beginPath();g.ellipse(0,0,run?350:258,35,0,0,7);g.fill()
   g.save()
   const drag=run?1.12+.085*sin(2*t-1):moving?.43+.08*sin(t):.15+.03*b
   paint(tail,719,801,spine(92,-75),-drag-.19,1.17,.94)
   leg(-1);arm(-1);g.restore()
   leg(1)
   // The front panel hangs over the thigh and lifts later than the back hem.
   const lift=run?.78+.12*sin(2*t-1.5):moving?.19+.12*sin(t-.5):-.04+.018*b
   paint(tail,719,801,spine(-86,-79),-lift,1.08,.85)
   paint(tail,719,801,spine(46,-81),-drag,1.62,.98)
   paint(body,415,891,hip,lean,1.48)
   paint(charm,398,845,spine(-89,-46),-drag*.67+.12*sin(t))
   paint(head,443,486,neck,run?-.135:0)
   arm(1)
   paint(fur,415,891,hip,lean,1.48)
   if(debug)PaperBones.debug(g,chains)
   g.restore()
  }
 }
 return {rig,ankle:(phase,run)=>foot(phase,run?sprint:walk)}
})()
