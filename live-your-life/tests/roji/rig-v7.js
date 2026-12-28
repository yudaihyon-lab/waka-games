// Source-space joint positions on front-v7.png, floor at y=1772.
const RojiV7=(()=>{
 const {point:P,at,mount}=PaperBones
 const {sin,cos,PI}=Math
 function skeleton(s,pocket){
  const w=Math.min(1,s.speed/145),t=s.phase*2*PI,b=sin(s.time*2.45)
  const sway=sin(t-.45)*w,hip=P(446+23*sway,1040+15*cos(2*t-.75)*w)
  const roll=.027*sway+(pocket?.018:0)
  const spine=(x,y)=>at(hip,roll,x-446,y-1040)
  const neck=spine(446,567-6*b),head=at(neck,-roll*.56+.012*b,0,-272)
  const chains=[[hip,neck,head]],arms=[],legs=[],tails=[]
  for(const i of [-1,1]){
   const q=(s.phase+(i<0?.5:0))%1,u=Math.max(0,(q-.59)/.41)
   const lift=sin(u*PI)**2*w,depth=(.295-q+u*u*(3-2*u))*w
   const root=at(hip,0,i*88,64+i*10*sway)
   const ankle=P(443+i*(124-14*lift),1615+176*depth-80*lift)
   const knee=P((root.x+ankle.x)/2+i*(15+12*lift),root.y+255+42*depth-78*lift)
   legs.push({i,root,knee,ankle,depth,lift})
   const shoulder=spine(445+i*174,717-6*b)
   const swing=depth*3,inside=i===1&&pocket
   const elbow=inside?spine(720,879):at(shoulder,0,i*(46+16*swing+4*b),216-14*swing)
   const wrist=inside?spine(604,1009):at(elbow,0,-i*(5+17*swing),139-17*swing-12*swing*swing)
   const hand=at(wrist,0,-i*6,88)
   arms.push({i,shoulder,elbow,wrist,hand,inside,swing})
   const base=spine(445+i*147,960)
   const tip=at(base,.055*sin(t-1.25)*w-i*(.017*b+.033*lift),i*102,636)
   tails.push({base,tip,i})
   chains.push([root,knee,ankle],[shoulder,elbow,wrist,...(inside?[]:[hand])],[base,tip])
  }
  return {hip,neck,head,roll,chains,arms,legs,tails}
 }
 // Cut the costume into overlapping articulated layers once, retaining the source alpha.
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
  const legs=[
   part([323,1025,462,1025,445,1180,430,1325,416,1480,401,1560,214,1560,237,1450,296,1194]),
   part([438,1025,568,1025,588,1171,657,1477,666,1560,480,1560,463,1450,446,1190])]
  const boots=[part([204,1427,415,1427,418,1792,202,1792]),part([471,1427,659,1427,678,1792,467,1792])]
  const coats=[part([281,1090,317,1090,283,1340,238,1550,212,1670,32,1670,53,1247,164,1210,206,1223,264,1228,284,1190]),
   part([554,1103,599,1103,600,1218,693,1220,719,1204,832,1255,838,1682,676,1682,618,1499,572,1252])]
  const collar=part([92,604,171,471,344,511,380,546,449,582,527,540,628,496,744,531,811,702,737,710,693,677,645,705,614,673,557,738,522,668,482,596,448,649,370,590,372,714,335,698,294,671,251,714,212,674,140,712])
  const trim=part([318,737,349,730,297,918,280,912])
  const sleeves=[part([91,715,156,664,242,683,305,662,316,708,283,887,248,970,112,996,78,850]),
   part([600,665,733,690,813,868,740,969,633,976,594,921,566,807])]
  const cuffs=[part([164,944,260,931,269,1089,162,1096]),part([644,944,701,943,710,1090,616,1096,634,997])]
  const hands=[part([167,1053,257,1053,279,1154,258,1220,181,1212,141,1150]),
   part([625,1063,705,1065,722,1147,690,1219,615,1212,607,1141])]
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
   oval(P(443,1772),319,39,'#09091388')
   oval(hip,216,199,'#241925')
   oval(at(hip,0,0,187),129,187,'#28152d')
   for(const {i,base,tip} of tails){
    mount(g,base,0,()=>{
     g.scale(i,1)
     const fold=g.createLinearGradient(0,0,135,0);fold.addColorStop(0,"#261727");fold.addColorStop(.33,"#422c3e");fold.addColorStop(.68,"#301f30");fold.addColorStop(1,"#201624");g.fillStyle=fold;g.strokeStyle='#170f1b';g.lineWidth=8
     g.beginPath();g.moveTo(-83,-220);g.lineTo(88,-134)
     g.quadraticCurveTo(118,96,167,317);g.lineTo(-67,364);g.closePath();g.fill();g.stroke()
     g.fillStyle='#261927';g.beginPath();g.moveTo(67,-36);g.lineTo(118,247);g.lineTo(18,309);g.fill()
     g.fillStyle="#422d41";g.beginPath();g.moveTo(47,221);g.lineTo(87,74);g.lineTo(71,218);g.fill()
    })
    segment(coats[i<0?0:1],445+i*147,960,i*102,636,base,tip)
   }
   for(const {i,root,knee,ankle,lift,depth} of feet){
    const j=i<0?0:1

    const shin=at(knee,0,0,100)
    oval(shin,66,93,'#291928')
    segment(legs[j],446+i*88,1104,i*32,255,root,knee,1+.13*depth)
    paint(boots[j],443+i*124,1615,ankle,Math.atan2(knee.x-ankle.x,ankle.y-knee.y),1+.1*depth,1+.16*depth)
   }
   mount(g,hip,roll,()=>{
    g.fillStyle='#241824';g.beginPath();g.moveTo(-211,-401);g.lineTo(209,-401);g.lineTo(167,-94);g.lineTo(-160,-94);g.fill()
   })
   const mid=at(hip,roll,0,-110)
   oval(neck,63,36,'#ae6851')
   paint(body,446,930,mid,roll,1+.012*sin(s.time*2.45))
   paint(chain,540,950,at(hip,roll,94,-90),.12*sin(2*PI*s.phase-.6)*s.speed/145)
   for(const {i,shoulder,elbow,wrist,hand,inside,swing} of arms){
    const j=i<0?0:1

    oval(elbow,61,67,'#241621')
    segment(cuffs[j],i<0?210:672,934,0,141,elbow,wrist)
    if(inside){
     mount(g,wrist,.49,()=>{
      g.fillStyle='#160e19';g.fillRect(-55,-8,111,25)
      g.fillStyle='#513646';g.fillRect(-54,9,108,9)
     })
    }else paint(hands[j],i<0?210:667,1074,wrist,-i*.06*swing,1-.04*swing,1-.09*swing)
    segment(sleeves[j],445+i*174,717,i*46,216,shoulder,elbow)
   }
   paint(trim,318,737,at(hip,roll,-128,-303),roll)
   paint(collar,446,567,neck,roll)
   paint(head,446,567,neck,Math.atan2(skull.x-neck.x,neck.y-skull.y))
   if(debug){g.save();g.scale(3,3);PaperBones.debug(g,chains.map(c=>c.map(p=>P(p.x/3,p.y/3))));g.restore()}
   g.restore()
  }
 }
 return {skeleton,rig}
})()
