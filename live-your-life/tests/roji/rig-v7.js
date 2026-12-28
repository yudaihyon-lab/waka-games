// Source-space joint positions on front-v7.png, floor at y=1772.
const RojiV7=(()=>{
 const {point:P,at,mount}=PaperBones
 const {sin,cos,PI}=Math
 // Ground contact, push, heel recovery, knee drive and extension.
 const stride=[[0,94,1615,1290],[.14,71,1574,1310],[.28,53,1522,1348],
  [.42,69,1402,1289],[.55,87,1348,1245],[.65,112,1303,1190],
  [.78,131,1350,1108],[.85,134,1432,1100],[.94,113,1577,1211],[1,94,1615,1290]]
 function stepPose(q){
  const j=stride.findIndex(k=>k[0]>q)
  const a=stride[j-1],b=stride[j],u=(q-a[0])/(b[0]-a[0])
  return a.slice(1).map((v,n)=>v+(b[n+1]-v)*u)
 }
 function sprint(s){
  const t=s.phase*2*PI,twist=cos(t-2.16),air=cos(t*2-1.26)
  const hip=P(445-22*twist,1014+40*air),roll=.122*twist
  const neck=at(hip,roll,0,-361),head=at(neck,.052*twist,0,-294)
  const chains=[[hip,neck,head]],arms=[],legs=[],tails=[]
  for(const i of [-1,1]){
   const q=(s.phase+(i<0?.5:0))%1,swing=i*twist
   const [offset,footY,kneeY]=stepPose(q)
   const root=at(hip,-roll,i*86,55)
   const ankle=P(445+i*offset*.7-12*twist,footY)
   const knee=P(hip.x+i*(83-17*swing),Math.max(root.y+77,kneeY))
   const shoulder=at(hip,roll,i*161,-275)
   const push=Math.max(0,swing),back=Math.max(0,-swing)
   const elbow=at(shoulder,0,i*(91+55*back),172-191*back-7*push)
   // Forearm rotates through depth, keeping the fist on the wrist axis.
   const dx=-i*(93+65*push-129*back),dy=61-204*push+44*back
   const wrist=at(elbow,0,dx,dy),angle=Math.atan2(-dx,dy)
   const hand=at(wrist,angle,0,46)
   arms.push({i,shoulder,elbow,wrist,hand,angle,swing,grip:.76+.22*swing})
   legs.push({i,root,knee,ankle,depth:-swing,lift:0})
   const base=at(hip,roll,i*147,-80)
   // The lining fans out after impact and streams behind on the next drive.
   const flare=.5+.5*cos(2*t-1.35)
   const tip=at(base,.066*sin(t-1.4),i*(240+168*flare),500-213*flare+24*swing)
   tails.push({i,base,tip})
   chains.push([root,knee,ankle],[shoulder,elbow,wrist,hand],[base,tip])
  }
  return {hip,neck,head,roll,arms,legs,tails,chains}
 }
 function skeleton(s,pocket){
  if(s.run)return sprint(s)
  const w=Math.min(1,s.speed/145),t=s.phase*2*PI,b=sin(s.time*2.45)
  // Transfer weight to the planted leg before the opposite heel leaves the ground.
  const sway=sin(t-.24)*w,hip=P(446+26*sway,1040+10*cos(2*t-.91)*w)
  const roll=-.029*sway+(pocket?.018:0)
  const spine=(x,y)=>at(hip,roll,x-446,y-1040)
  const neck=spine(446,567-4*b),head=at(neck,-roll*.54+.008*b,0,-272)
  const chains=[[hip,neck,head]],arms=[],legs=[],tails=[]
  for(const i of [-1,1]){
   const q=(s.phase+(i<0?.5:0))%1,u=Math.max(0,(q-.59)/.41)
   const lift=sin(u*PI)**2*w,depth=(.295-q+u*u*(3-2*u))*w
   const root=at(hip,0,i*88,64+i*9*sway)
   // Match planted sole displacement to the scrolling floor (176 units per cycle).
   const ankle=P(443+i*(124-39*w-17*lift),1615+(176-157*.10)*depth-62*lift)
   const knee=P((root.x+ankle.x)/2+i*(13+3*lift),root.y+255+50*depth-60*lift)
   legs.push({i,root,knee,ankle,depth,lift})
   const shoulder=spine(445+i*174,717-6*b)
   // The upper arm swings in depth. From the front the trailing hand
   // stays outside the thigh, with the thumb leading and palm inward.
   const swing=-cos(2*PI*q-.19)*w,inside=i===1&&pocket
   const forward=Math.max(0,swing),grip=0
   const elbow=inside?spine(720,879):at(shoulder,0,i*(38+3*b-3*swing),219-10*swing*swing)
   const angle=i*(-.144+.029*swing+.192*forward*forward)
   const extension=151*cos(.125+.20*swing+.23*forward)
   const wrist=inside?spine(604,1009):at(elbow,angle,0,extension)
   const hand=at(wrist,angle,0,83)
   arms.push({i,shoulder,elbow,wrist,hand,inside,swing,angle,grip})
   const base=spine(445+i*147,960)
   // The hem lags the hip and swings clear of the passing boot.
   const flutter=(.5+.5*cos(2*t-2.02))*w
   const tip=at(base,.048*sin(t-1.02)*w-i*.012*b,i*(102+36*flutter+32*lift),636-22*flutter-30*lift)
   tails.push({base,tip,i})
   chains.push([root,knee,ankle],[shoulder,elbow,wrist,...(inside?[]:[hand])],[base,tip])
  }
  return {hip,neck,head,roll,chains,arms,legs,tails}
 }
 // Relaxed edge-on hand opens into the natural curve of the fingers.
 function glove(g,arm){
  const {i,wrist,angle,grip,swing}=arm
  const size=1+swing*.085
  mount(g,wrist,angle,()=>{
   g.scale(-i*size,size)
   const ink='#150e18'
   function pad(x,y,width,h,r,color,edge=0){
    g.beginPath();g.roundRect(x,y,width,h,r)
    if(edge){g.lineWidth=edge;g.strokeStyle=ink;g.stroke()}
    g.fillStyle=color;g.fill()
   }
   const ridge=54-grip*41
   const leather=g.createLinearGradient(-48,0,48,0)
   for(const [at,c] of [[0,'#211624'],[.4,'#493240'],[.8,'#322131'],[1,'#1c121e']])leather.addColorStop(at,c)
   pad(-40,-17,80,41,9,leather,8)
   pad(-43,-8,86,18,7,'#27192a',5)
   pad(-36,-6,64,4,2,'#594052')
   const relaxed=1-grip
   const width=96-25*relaxed
   pad(-width/2,3,width,ridge+29,18,leather,8)
   // Stack the fingers in depth, from the little finger to the index.
   for(let n=0;n<4;n++){
    const x=(n-1.5)*(22-10*relaxed)-6*relaxed
    const y=ridge+[0,5,7,4][n]+relaxed*(2-n)*4
    const h=grip*30+relaxed*[33,48,55,53][n]
    g.save();g.translate(x,y)
    g.rotate(relaxed*(.17-.047*n))
    pad(-11,12,22,h+7,9,'#b5674d',6)
    pad(-9,15,17,h,7,'#f5ad80')
    pad(-7,18,12,h*.53,5,'#ffcea3')
    g.save();g.translate(0,h+10);g.rotate(-relaxed*(1.1-.16*n))
    pad(-9,-6,18,12+relaxed*21,8,'#d68c64',4)
    pad(-6,-5,13,8+relaxed*18,5,'#f7b88d')
    g.restore()
    pad(-11,-4,22,27,7,leather,4)
    pad(-8,-1,14,5,2,'#755564')
    pad(-10,16,20,6,2,'#241523')
    g.restore()
   }
   g.translate(29+14*grip,30);g.rotate(-.21+grip*1.37)
   pad(-13,0,26,53+relaxed*11,11,'#c87556',6)
   pad(-10,14,20,35+relaxed*11,8,'#f7b389')
   pad(-8,20,9,24,4,'#ffcea2')
   pad(-15,-4,30,29,8,leather,4)
  })
 }
 // Cut the costume into overlapping articulated layers once.
 function rig(img){
  function part(points){
   const xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2)
   const x=Math.min(...xs),y=Math.min(...ys),c=document.createElement('canvas')
   c.width=Math.max(...xs)-x;c.height=Math.max(...ys)-y
   const h=c.getContext('2d');h.translate(-x,-y);h.beginPath()
   for(let i=0;i<points.length;i+=2)h.lineTo(points[i],points[i+1])
   h.closePath();h.clip();h.drawImage(img,0,0)
   return {x,y,c}
  }
  const head=part([0,0,877,0,877,492,633,491,618,518,558,537,517,550,466,577,430,575,386,550,322,567,276,529,236,501,0,501])
  const body=part([335,530,573,530,625,502,731,480,788,662,727,725,549,704,568,916,594,1048,549,1114,343,1114,311,1025,331,918,350,697,162,710,87,605,156,472,249,487])
  const trousers=[
   part([326,1032,456,1032,441,1195,415,1392,394,1455,299,1455,307,1290]),
   part([441,1032,566,1032,572,1233,597,1438,481,1438,444,1197])]
  const boots=[
   part([280,1430,401,1430,399,1635,420,1790,185,1790,185,1640,266,1620]),
   part([485,1430,604,1430,611,1631,701,1641,700,1790,470,1790,470,1640,485,1630])]
  const coats=[part([281,1090,317,1090,283,1340,238,1550,212,1670,32,1670,53,1247,164,1210,206,1223,264,1228,284,1190]),
   part([554,1103,599,1103,600,1218,693,1220,719,1204,832,1255,838,1682,676,1682,618,1499,572,1252])]
  const collar=part([92,604,171,471,344,511,380,546,449,582,527,540,628,496,744,531,811,702,737,710,693,677,645,705,614,673,557,738,522,668,482,596,448,649,370,590,372,714,335,698,294,671,251,714,212,674,140,712])
  const trim=part([318,737,349,730,297,918,280,912])
  const sleeves=[part([91,715,156,664,242,683,305,662,316,708,283,887,248,970,112,996,78,850]),
   part([600,665,733,690,813,868,740,969,633,976,594,921,566,807])]
  const cuffs=[part([164,944,260,931,269,1089,162,1096]),part([644,944,701,943,710,1090,616,1096,634,997])]
  const chain=part([513,950,567,950,568,1038,593,1169,519,1169,518,1066])
  return function draw(g,s,x,y,k,pocket,debug){
   const {hip,neck,head:skull,roll,chains,arms,legs:feet,tails}=skeleton(s,pocket)
   function paint(piece,ux,uy,p,angle=0,sy=1,sx=1){
    mount(g,p,angle,()=>{g.scale(sx,sy);g.drawImage(piece.c,piece.x-ux,piece.y-uy)})
   }
   function segment(piece,x,y,dx,dy,a,b,width=1){
    const r=Math.atan2(b.y-a.y,b.x-a.x)-Math.atan2(dy,dx)
    paint(piece,x,y,a,r,Math.hypot(b.x-a.x,b.y-a.y)/Math.hypot(dx,dy),width)
   }
   function oval(p,rx,ry,col){
    g.fillStyle=col;g.beginPath();g.ellipse(p.x,p.y,rx,ry,0,0,PI*2);g.fill()
   }
   g.save();g.translate(x,y);g.scale(k,k);g.translate(-443,-1772)
   oval(P(443,1772),s.run?260:319,39,'#09091388')
   oval(hip,216,199,'#241925')
   oval(at(hip,0,0,187),129,187,'#28152d')
   for(const {i,base,tip} of tails){
    mount(g,base,s.run?Math.atan2(base.x-tip.x,tip.y-base.y)+i*.16:0,()=>{
     g.scale(i,1)
     const fold=g.createLinearGradient(0,0,135,0);fold.addColorStop(0,"#261727");fold.addColorStop(.33,"#422c3e");fold.addColorStop(.68,"#301f30");fold.addColorStop(1,"#201624");g.fillStyle=fold;g.strokeStyle='#170f1b';g.lineWidth=8
     g.beginPath();g.moveTo(-83,-220);g.lineTo(88,-134)
     if(s.run){
      g.quadraticCurveTo(111,68,136,238);g.lineTo(72,320)
      g.quadraticCurveTo(34,250,15,208);g.lineTo(-5,234);g.lineTo(-24,175)
      g.quadraticCurveTo(-81,110,-98,37)
     }else{g.quadraticCurveTo(118,96,167,317);g.lineTo(-67,364)}
     g.closePath();g.fill();g.stroke()
     g.fillStyle='#261927';g.beginPath();g.moveTo(67,-36);g.lineTo(118,247);g.lineTo(18,s.run?204:309);g.fill()
     g.fillStyle="#422d41";g.beginPath();g.moveTo(47,221);g.lineTo(87,74);g.lineTo(71,218);g.fill()
    })
    segment(coats[i<0?0:1],445+i*147,960,i*102,636,base,tip)
   }
   for(const {i,root,knee,ankle,depth} of feet.sort((a,b)=>a.depth-b.depth)){
    const j=i<0?0:1

    if(s.run){
     const axis=Math.atan2(knee.x-ankle.x,Math.max(75,ankle.y-knee.y))
     const scale=1.04+depth*.13
     const height=Math.max(.81,Math.min(1.07,(ankle.y-knee.y)/188))
     const shoe=()=>paint(boots[j],443+i*124,1615,ankle,axis,height,scale)
     const thigh=()=>{
      segment(trousers[j],446+i*88,1104,i*32,255,root,knee,scale)
      const a=at(knee,0,0,-12)
      mount(g,a,0,()=>{g.beginPath();g.ellipse(0,0,76*scale,67,0,0,7);g.clip()
       paint(trousers[j],446+i*115,1340,P(0,0),0,.83,scale)})
     }
     const cuff=at(ankle,axis,0,-140*height)
     if(cuff.y>knee.y){
      segment(trousers[j],446+i*101,1205,0,190,knee,cuff,scale*.98)
     }
     if(depth<0){shoe();thigh()}else{thigh();shoe()}
     continue
    }
    const shin=at(ankle,0,0,-143)
    segment(trousers[j],446+i*101,1205,0,190,knee,shin,.97)
    segment(trousers[j],446+i*88,1104,i*32,255,root,knee,1.08+.13*depth)
    paint(boots[j],443+i*124,1615,ankle,Math.atan2(knee.x-ankle.x,ankle.y-knee.y)*.47,1+.1*depth,1+.16*depth)
   }
   if(s.run)for(const arm of arms)if(arm.swing<-.35)drawArm(arm)
   mount(g,hip,roll,()=>{
    g.fillStyle='#241824';g.beginPath();g.moveTo(-211,-401);g.lineTo(209,-401);g.lineTo(167,-94);g.lineTo(-160,-94);g.fill()
   })
   const mid=at(hip,roll,0,-110)
   oval(neck,63,36,'#ae6851')
   paint(body,446,930,mid,roll,(s.run?.74:1)+.012*sin(s.time*2.45))
   paint(chain,540,950,at(hip,roll,94,-90),.12*sin(2*PI*s.phase-.6)*s.speed/145)
   function drawArm(arm){
    const {i,shoulder,elbow,wrist,inside,swing}=arm
    const j=i<0?0:1
    oval(elbow,61,67,'#241621')
    const sleeve=()=>segment(sleeves[j],445+i*174,717,i*46,216,shoulder,elbow)
    if(s.run&&swing>0){sleeve();paint(collar,446,567,neck,roll)}
    segment(cuffs[j],i<0?210:672,934,0,141,elbow,wrist,1+.08*swing)
    if(!s.run||swing<=0)sleeve()
    if(inside){
     mount(g,wrist,.49,()=>{
      g.fillStyle='#160e19';g.fillRect(-55,-8,111,25)
      g.fillStyle='#513646';g.fillRect(-54,9,108,9)
     })
    }else glove(g,arm)
   }
   for(const arm of arms)if(!s.run)drawArm(arm)
   if(!s.run)paint(trim,318,737,at(hip,roll,-128,-303),roll)
   paint(collar,446,567,neck,roll)
   if(s.run)for(const arm of arms)if(arm.swing>=-.35)drawArm(arm)
   paint(head,446,567,neck,Math.atan2(skull.x-neck.x,neck.y-skull.y),1,s.run?1.09:1)
   if(debug){g.save();g.scale(3,3);PaperBones.debug(g,chains.map(c=>c.map(p=>P(p.x/3,p.y/3))));g.restore()}
   g.restore()
  }
 }
 function relaxedHand(g,wrist,angle,i,k){
  mount(g,wrist,angle,()=>{
   g.scale(k,k)
   glove(g,{i,wrist:P(0,0),angle:0,grip:0,swing:0})
  })
 }
 return {skeleton,rig,relaxedHand,glove}
})()
