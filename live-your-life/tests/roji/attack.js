// Independent attack study. Use the v9 side sockets, in actor coordinates.
const RojiAttack=(()=>{
 const {point:P,at,mount,joint}=PaperBones
 const {sin,cos,PI,hypot,atan2}=Math
 function ease(u){u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
 // Contact times are shared by the tip, flare and preview scrubber.
 const hits=[.95,1.6,2.5]
 function track(t,keys){
  const i=keys.findIndex(k=>k[0]>t)
  if(i<1)return keys[i===0?0:keys.length-1].slice(1)
  const a=keys[i-1],b=keys[i],p=keys[i-2]||a,n=keys[i+1]||b
  const dt=b[0]-a[0],u=(t-a[0])/dt,v=1-u
  return a.slice(1).map((x,j)=>{
   const k=j+1
   return x+(b[k]-x)*u*u*(3-2*u)+dt*u*v*(v*(b[k]-p[k])/(b[0]-p[0])-u*(n[k]-x)/(n[0]-a[0]))
  })
 }
 // Hips change direction first. Chest, upper arm and forearm arrive in sequence.
 // time, pelvis x/y, pitch, chest yaw, arm, forearm, off arm, off forearm, coat
 const poses=[
  [0,0,-365,-.02,0,-.06,.13,.12,.34,.07],
  [.19,0,-365,-.02,0,-.06,.13,.12,.34,.07],
  [.47,36,-335,.10,.86,-1.72,-2.36,1.16,2.29,.2],
  [.56,4,-329,.04,.94,-1.49,-2.3,1.09,2.1,.25],
  [.66,-86,-316,-.23,.28,.51,-.12,-.04,.94,.62],
  [.77,-113,-320,-.32,-.64,1.82,2.16,-.94,-.41,1.05],
  [.91,-118,-320,-.31,-.79,1.39,1.03,-.99,-.27,.92],
  [1.01,-124,-312,-.29,-.85,1.28,.92,-.87,-.16,.69],
  [1.19,-162,-306,-.14,-.49,.12,1.92,-.36,1.13,.32],
  [1.34,-131,-331,.06,.91,-1.05,.36,1.01,2.04,-.21],
  [1.43,-93,-338,.08,1.16,-.63,1.24,.94,2.22,-.31],
  [1.54,-135,-308,-.24,.23,1.03,1.94,-.2,.98,.58],
  [1.61,-192,-296,-.38,-1.02,1.54,1.74,-1.38,-.43,1.19],
  [1.75,-216,-309,-.43,-1.19,1.91,2.26,-1.55,-.68,1.32],
  [1.89,-167,-326,-.18,-.56,.38,1.92,-.22,.52,.68],
  [2.07,-97,-315,.17,1.05,-1.71,-1.99,1.13,1.98,-.18],
  [2.21,-100,-362,.24,1.16,-2.79,-2.05,1.31,2.24,.07],
  [2.32,-174,-330,-.18,.27,-3.29,-3.03,.15,1.07,.66],
  [2.43,-245,-275,-.52,-.89,-4.68,-4.45,-1.17,-.6,1.26],
  [2.51,-268,-255,-.62,-1.12,-5.31,-5.64,-1.34,-.83,1.46],
  [2.63,-263,-262,-.6,-1.04,-5.45,-5.88,-1.25,-.7,1.2],
  [2.89,-203,-300,-.31,-.54,-5.66,-5.16,-.4,.43,.34],
  [3.16,-112,-332,-.09,.21,-6.49,-5.65,.36,1.06,.02],
  [3.44,-29,-360,-.025,.04,-6.44,-6.19,.16,.37,.24],
  [3.64,0,-365,-.02,0,-.06-2*PI,.13-2*PI,.12,.34,.07]
 ]
 function rig(img,pants,jacket,gear){
  const sprite=(sheet,x,y,w,h,u,v)=>({sheet,x,y,w,h,u:u-x,v:v-y})
  // Costume atlas and sockets use the same units as directions-v9.
  const heads=[
   [260,'M130 0H380V183L304 185L266 210L221 193L130 185Z'],
   [641,'M516 0H766V181L670 185L622 211L572 187H516Z'],
   [1021,'M905 0H1141V182L1040 185L988 204H905Z'],
   [1412,'M1286 0H1527V179L1454 192L1388 187L1286 178Z'],
   [1802,'M1680 0H1925V180L1804 193L1680 180Z']
  ].map(([u,path])=>({u,mask:new Path2D(path)}))
  const bodies=[195,507,766,1041,1351].map((u,i)=>
   sprite(jacket,[30,365,651,906,1190][i],87,[325,282,246,270,325][i],303,u,370))
  const sleeve=sprite(jacket,80,550,200,218,179,631)
  const tails=[sprite(jacket,286,450,286,540,500,496),
   sprite(jacket,675,450,324,540,781,495),sprite(jacket,1020,450,490,540,1270,495)]
  const thighs=[322,765,1213].map(u=>sprite(pants,u-140,8,280,450,u,120))
  const calves=[322,765,1213].map(u=>sprite(pants,u-140,490,280,520,u,603))
  const boots=[190,498,811,1088,1349].map((u,i)=>
   sprite(gear,[100,351,631,959,1255][i],17,[181,247,278,219,190][i],318,u,211))
  const cuffs=[322,621,915].map(u=>sprite(gear,u-90,390,180,275,u,443))
  const hands=[175,470,744,1029].map(u=>sprite(gear,u-110,732,222,240,u,784))
  const collar=sprite(gear,1210,765,260,205,1340,847)
  function place(g,o,p,r,sx,sy=sx){
   mount(g,p,r,()=>{g.scale(sx,sy);g.drawImage(o.sheet,o.x,o.y,o.w,o.h,-o.u,-o.v,o.w,o.h)})
  }
  function segment(g,o,a,b,span,width){
   place(g,o,a,atan2(a.x-b.x,b.y-a.y),width,Math.max(.16,hypot(b.x-a.x,b.y-a.y)/span))
  }
  return function draw(g,t,x,y,k,debug=false,dir=6,battle=null,paintBody=null){
   const d=Math.min(dir,8-dir),flip=dir>4?-1:1,rear=d>=3
   const lat=sin(d*PI/4),z=cos(d*PI/4),right=-flip
   // Negative u is forward. The transverse axis always follows his right hand.
   const project=(p,w=0)=>({x:p.x*lat+z*w*right,y:p.y-p.x*z*.32,depth:-p.x*z+lat*w*right})
   const axis=(a,b)=>atan2(a.x-b.x,b.y-a.y)
   const ramp=(a,b)=>ease((t-a)/(b-a))
   const [hx,hy,lean,yaw,a,f,off,free,drag]=track(t,poses)
   const pelvis=track(t+.075,poses)[3]
   const settle=battle?1-ramp(.08,.36)+ramp(3.11,3.64):0
   const hip=P(hx,hy+2*sin(PI*t))
   hip.x+=24*settle
   hip.y-=5*settle
   const frontStep=ramp(.39,.69)-ramp(3.01,3.34)
   const plant=ramp(2.11,2.4)-ramp(2.86,3.11)
   const pivot=ramp(1.16,1.49)-ramp(1.85,2.15)
   const follow=ramp(2.23,2.49)-ramp(3.24,3.59)
   const spine=(u,v)=>at(hip,lean,u,v)
   const root2=project(hip),neck=project(spine(0,-180))
   const roll=lean*lat+.09*yaw*z
   root2.x+=flip*z*51*settle
   neck.x+=flip*z*51*settle
   const chains=[[root2,neck,at(neck,0,0,-122)]]
   g.save();g.translate(x,y);g.scale(k*flip,k)
   const shift=90*frontStep+95*plant+39*follow
   g.fillStyle='#0a071d88';g.beginPath()
   g.ellipse(-shift*lat,shift*z*.32,156+(80*frontStep+55*plant)*lat,21+Math.abs(z)*shift*.25,0,0,7);g.fill()
   function leg(i){
    const near=i===1
    const ankle=near?P(62-88*pivot-92*follow,-55-8*frontStep-6*plant-39*sin(PI*pivot)-32*sin(PI*follow)):
      P(-65-174*frontStep-182*plant,-55-48*sin(PI*frontStep)-112*sin(PI*plant))
    const root=at(hip,0,i*33*pelvis,20)
    const mid=joint(root,ankle,153,157,1)
    const angle=near?-.12*frontStep-.09*plant:.18*sin(PI*frontStep)+.29*sin(PI*plant)
    const hip2=project(root,i*43),ankle2=project(ankle,i*62)
    const knee=project(mid,i*(57+20*plant))
    if(settle){
     const planted=i<0
     ankle2.x+=((planted?32:-62)*lat+z*i*right*(planted?77:93)-ankle2.x)*settle
     ankle2.y+=(-59+(i*right*lat*78-(planted?32:-62)*z)*.125-ankle2.y)*settle
     hip2.x+=flip*z*51*settle
     knee.x+=((hip2.x+ankle2.x)*.5-lat*(planted?9:34)-knee.x)*settle
    }
    chains.push([hip2,knee,ankle2])
    return {depth:ankle2.depth,paint(){
     const view=d===2?1:rear?0:2
     const size=1-(ankle.x-hx)*z*.00034
     place(g,boots[d],ankle2,angle*lat,.56*size,.505*size)
     segment(g,calves[view],knee,at(ankle2,angle*lat,0,-78*size),375,.415*size)
     segment(g,thighs[view],hip2,knee,224,.52*size)
    }}
   }
   function arm(i,upper,lower){
    const main=i===1,shoulder=spine(main?12+74*yaw:-14-74*yaw,-116)
    const elbow=at(shoulder,upper,0,94),wrist=at(elbow,lower,0,66)
    const breadth=83-26*Math.abs(yaw)
    const reach=main?track(t,spread)[0]:0
    const A=project(shoulder,i*breadth)
    const B=project(elbow,i*(breadth+25)+reach*.45)
    const C=project(wrist,i*(breadth+15)+reach)
    for(const pt of [A,B,C])pt.x+=flip*z*51*settle
    const angle=axis(B,C),handAngle=angle+(main?.13*sin(upper-lower)*lat:0)
    chains.push([A,B,C,at(C,handAngle,0,41)])
    const behind=(A.depth+B.depth+C.depth)/3<root2.depth-5
    return {behind,wrist:C,angle,paint(){
     const mirror=d===2?1:(rear?-1:1)*i*right
     segment(g,sleeve,A,B,123,.485*mirror)
     segment(g,cuffs[main?1:d===2?2:0],B,C,182,.365)
     place(g,hands[main&&t>.19&&t<3.19?3:d===2?1:rear?2:0],C,handAngle,mirror*.326,.306)
    }}
   }
   const active=arm(1,a,f),arms=[arm(-1,off,free),active]
   const base=at(active.wrist,active.angle,0,-10)
   const projectLink=(u,v,q)=>{
    // Keep the distant strike clear of the back silhouette.
    const side=trackSpread*q+bow*sin(q*PI)+(d===4?150*q+104*sin(PI*q):0)
    return {x:u*lat+z*side*right,y:v-u*z*(d===4?.55:.39),
     depth:active.wrist.depth-root2.depth-u*z+side*lat*right}
   }
   const [,trackSpread,bow]=track(t,spread)
   const index=t<1.4?0:t<2.2?1:2
   const u=[-1097,-1039,-1111][index],v=[-227,-340,-44][index]
   const contact=project(P(u,v),[84,56,85][index]+(d===4?150:0))
   contact.y+=[760,610,602][index]*z*(d===4?.23:.07)
   // In battle the outer links follow the target. Lock the spark at impact.
   const target=battle?.points[index]
   const offset=P(0,0)
   if(target){
    contact.x=(target.x-x)*flip/k
    contact.y=(target.z-y)/k
    const tip=track(t,keys),end=projectLink(tip[4],tip[5],1)
    const pull=ease(1-Math.abs(t-hits[index])/(t<hits[index]?.087:.19))
    offset.x=(contact.x-base.x-end.x)*pull
    offset.y=(contact.y-base.y-end.y)*pull
   }
   const arc=(u,v,q)=>{
    const point=projectLink(u,v,q)
    point.x+=offset.x*q*q;point.y+=offset.y*q*q
    return point
   }
   if(battle?.links)battle.hand={x:x+base.x*k*flip,y:y+base.y*k}
   const chain=back=>!battle?.links&&whip(g,base,active.angle,t,arc,back,active.behind,z,index,battle&&!target?null:contact)
   chain(true)
   // Keep the whip on the world canvas on both sides of the lit body.
   // Its reach and additive flashes extend outside the character buffer.
   const world=g
   function body(ctx){
    g=ctx
    if(ctx!==world){g.save();g.translate(x,y);g.scale(k*flip,k)}
    for(const arm of arms)if(arm.behind)arm.paint()
    const cloth=(i)=>place(g,tails[0],project(spine(0,-20),i*51),-lat*drag-i*right*(.09+.27*drag),-i*right*.55,.61)
    if(d===0){cloth(-1);cloth(1)}
    if(d===1)cloth(-right)
    place(g,thighs[2],root2,roll,.68,.29)
    for(const limb of [leg(-1),leg(1)].sort((a,b)=>a.depth-b.depth))limb.paint()
    if(rear)place(g,tails[2],project(spine(0,-16)),-lat*drag*.7+.17*yaw*z,.67,.63)
    else if(d)place(g,tails[1],project(spine(6,-15)),-drag*lat,.73,.63)
    const turn=d-(yaw>.52?1:yaw<-.52?-1:0)*right
    const view=turn<0?-turn:turn>4?8-turn:turn
    place(g,bodies[view],root2,roll,[.75,.79,.91,.83,.75][view]*(turn<0||turn>4?-1:1),.71)
    if(view<3)place(g,collar,at(neck,roll,-12*lat,3),roll,.335,.31)
    const drawHead=()=>{
     const h=heads[d]
     g.save();g.translate(neck.x,neck.y);g.rotate(roll*.31)
     g.translate(-h.u,-195);g.clip(h.mask);g.drawImage(img,0,0);g.restore()
    }
    if(!rear)drawHead()
    for(const arm of arms)if(!arm.behind)arm.paint()
    if(rear)drawHead()
    if(ctx!==world)g.restore()
    g=world
   }
   if(paintBody){
    world.restore()
    paintBody(body)
    world.save();world.translate(x,y);world.scale(k*flip,k)
   }else body(world)
   chain(false)
   if(debug)PaperBones.debug(g,chains)
   g.restore()
  }
 }
 // Cubic control points relative to the cuff. A travelling loop unrolls to the tip.
 const keys=[
  [.19,0,20,0,30,0,40],
  [.34,25,110,-110,210,-200,173],
  [.49,170,99,98,337,-231,333],
  [.60,300,-170,480,235,75,337],
  [.65,210,-310,678,12,351,271],
  [.69,120,-370,720,-145,580,238],
  [.76,-122,-440,526,-454,731,-116],
  [.82,-297,-335,-112,-557,390,-475],
  [.87,-503,-66,-472,-409,-328,-472],
  [.905,-410,152,-636,-144,-702,-228],
  [.942,-233,91,-524,39,-756,110],
  [.97,-278,37,-550,92,-751,110],
  [1.06,-241,-101,-455,210,-657,147],
  [1.18,-43,-165,-504,211,-710,93],
  [1.29,382,-142,62,326,-493,147],
  [1.39,410,-93,665,255,22,193],
  [1.46,281,-142,910,36,533,158],
  [1.51,-91,-128,446,-196,717,47],
  [1.55,-433,-190,-446,-100,182,-121],
  [1.60,-162,-12,-410,-4,-610,49],
  [1.64,-177,44,-386,156,-523,84],
  [1.78,-170,151,-494,290,-573,115],
  [1.94,190,343,-659,315,-772,4],
  [2.08,174,302,-204,525,-585,398],
  [2.21,334,137,432,442,-30,481],
  [2.31,282,-170,654,121,533,413],
  [2.37,119,-360,674,-460,850,-57],
  [2.41,-307,-478,75,-713,537,-556],
  [2.45,-373,-322,-367,-645,-128,-704],
  [2.48,-272,60,-570,-218,-584,-256],
  [2.50,-207,124,-492,119,-602,173],
  [2.52,-218,145,-493,144,-605,166],
  [2.57,-218,155,-493,146,-607,161],
  [2.72,-133,-51,-442,261,-605,177],
  [2.92,76,201,-411,244,-548,214],
  [3.11,37,135,-198,237,-328,165],
  [3.28,47,65,-93,97,-122,58],
  [3.4,0,15,-18,27,-14,35]]
 // Lateral wrist offset, tip offset and loop width. The second hit crosses the body.
 const spread=[
  [0,0,0,0],[.47,45,207,100],[.7,18,295,55],[.86,-8,160,110],
  [.95,-12,15,15],[1.1,-5,-178,-65],[1.3,21,-493,-236],
  [1.46,45,38,303],[1.52,35,509,382],[1.6,-31,4,22],
  [1.74,-86,-361,-165],[1.98,35,-186,-284],[2.18,20,292,210],
  [2.37,17,237,83],[2.5,-9,22,34],[2.84,12,245,109],[3.36,0,0,0]]
 function whip(g,base,f,t,arc,back,behind,z,index,contact){
  if(t<.12||t>=3.43)return
  g.save();g.translate(base.x,base.y)
  g.globalCompositeOperation='lighter'
  const glow=g.createRadialGradient(0,0,0,0,0,1)
  glow.addColorStop(0,'#ffdf83');glow.addColorStop(.18,'#ff7315bb');glow.addColorStop(1,'#f5340000')
  function flare(x,y,w,h,r=0){
   g.save();g.translate(x,y);g.rotate(r);g.scale(w,h);g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore()
  }
  const fade=ease((t-.12)/.14)*ease((3.43-t)/.24)
  g.globalAlpha=fade
  function link(x,y,a,h,len=29){
   g.save();g.translate(x,y);g.rotate(a)
   g.beginPath();g.roundRect(-len/2,-h/2,len,h,h/2)
   for(const [color,width] of [['#d5310066',11],['#ee5500',6],['#ffae38',3.2],['#fff6cd',1.4]]){
    g.strokeStyle=color;g.lineWidth=width;g.stroke()
   }
   g.restore()
  }
  if(t>=.19&&t<3.4){
   const [x1,y1,x2,y2,x3,y3]=track(t,keys)
   let last=P(0,0),n=0
   for(let i=1;i<=200;i++){
    const q=i/200,v=1-q
    const {x,y,depth}=arc(q*(3*v*v*x1+3*q*v*x2+q*q*x3),q*(3*v*v*y1+3*q*v*y2+q*q*y3),q)
    const dx=x-last.x,dy=y-last.y,d=hypot(dx,dy)
    if(d<19)continue
    const r=atan2(dy,dx)
    if((depth<0)===back){
     const scale=1+Math.min(.3,Math.max(-.26,depth*Math.abs(z)*.00025))
     link(x-dx/2,y-dy/2,r,(n%2?5:15)*scale,d+10)
     if(n%5===0)flare(x,y,54*scale,44*scale)
    }
    last=P(x,y);n++
   }
   const tip=arc(x3,y3,1)
   if((tip.depth<0)===back)flare(tip.x,tip.y,76,54)
   const age=(t-hits[index])/(index===2?.34:.22)
   if(contact&&age>=0&&age<1&&(z<0)===back){
    const x=contact.x-base.x,y=contact.y-base.y
    g.globalAlpha=1-age
    if(index===2){
     flare(x,y,340,42)
     for(const sign of [-1,1]){
      g.save();g.translate(x+sign*age*165,y)
      g.scale(1,.22)
      g.strokeStyle='#ff9437';g.lineWidth=7
      g.beginPath();g.arc(0,0,age*147,0,2*PI);g.stroke()
      g.restore()
     }
    }
    flare(x,y,235,25,-.3);flare(x,y,20,164,-.3);flare(x,y,134,120)
    for(let i=0;i<21;i++){
     const r=i*2.4,l=(70+i*31%139)*Math.sqrt(age)
     flare(x+l*cos(r),y+l*sin(r)+age*age*73,30,4,r)
    }
   }
  }
  g.globalAlpha=fade
  if(behind!==back){g.restore();return}
  g.rotate(f)
  g.globalAlpha=fade*.43;flare(0,0,83,70)
  g.globalAlpha=fade;g.globalCompositeOperation="source-over"
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const q=-1.45+i*.72
   link(30*sin(q),j*21-16+q*3+4*cos(q),.13-.13*sin(q),i%2?5:11,11+13*cos(q))
  }
  g.restore()
 }
 return {rig,hits}
})()
