// Five view skins. Pose in sagittal space first, then project into the eight headings.
const RojiDirectionsV9=(()=>{
 const {point:P,at,mount,joint}=PaperBones
 const {sin,cos,PI,hypot,atan2}=Math
 function rig(img,pants,jacket,gear,frontImage){
  function part(x,y,w,h,path){
   const c=document.createElement('canvas');c.width=w;c.height=h
   const g=c.getContext('2d')
   g.translate(-x,-y)
   if(path)g.clip(new Path2D(path))
   g.drawImage(img,0,0)
   return {c,x,y}
  }
  const centers=[260,641,1021,1412,1802]
  const heads=[
   part(130,0,250,219,'M130 0H380V183L304 185L266 210L221 193L130 185Z'),
   part(516,0,250,218,'M516 0H766V181L670 185L622 211L572 187H516Z'),
   part(905,0,236,206,'M905 0H1141V182L1040 185L988 204H905Z'),
   part(1286,0,241,200,'M1286 0H1527V179L1454 192L1388 187L1286 178Z'),
   part(1680,0,245,200,'M1680 0H1925V180L1804 193L1680 180Z')]
  // Keep the cheek unmarked in profile, as in the front portrait.
  heads[2].c.getContext('2d').drawImage(img,968,171,17,5,62,176,17,7)
  // Full silhouettes. Anchor coordinates are inside each piece, not on the cut edge.
  function sprite(sheet,x,y,w,h,u,v){
   return {sheet,x,y,w,h,u:u-x,v:v-y}
  }
  // Shoulder badges travel with the sleeve. Continue plain cloth underneath.
  const vest=document.createElement('canvas')
  vest.width=jacket.width;vest.height=403
  const cloth=vest.getContext('2d')
  cloth.drawImage(jacket,0,0)
  cloth.globalCompositeOperation='source-atop'
  for(const [x,y,w,h] of [[98,224,57,53],[294,224,56,54],[402,223,32,54],
   [558,220,66,59],[767,211,60,57],[1253,220,56,53],[1447,217,59,55]]){
   cloth.save();cloth.beginPath();cloth.roundRect(x-w/2,y-h/2,w,h,16);cloth.clip()
   cloth.drawImage(jacket,963,193,38,72,x-w/2,y-h/2,w,h);cloth.restore()
  }
  const bodies=[195,507,766,1041,1351].map((u,i)=>
   sprite(vest,[30,365,651,906,1190][i],87,[325,282,246,270,325][i],303,u,370))
  const sleeve=sprite(jacket,80,550,200,218,179,631)
  const tails=[sprite(jacket,286,450,286,540,500,496),
   sprite(jacket,675,450,324,540,781,495),sprite(jacket,1020,450,490,540,1270,495)]
  const thigh=[322,765,1213].map(u=>sprite(pants,u-140,8,280,450,u,120))
  const calf=[322,765,1213].map(u=>sprite(pants,u-140,490,280,520,u,603))
  const boots=[190,498,811,1088,1349].map((u,i)=>
   sprite(gear,[100,351,631,959,1255][i],17,[181,247,278,219,190][i],318,u,211))
  const cuffs=[322,621,915,1206].map(u=>sprite(gear,u-90,390,180,275,u,443))
  const hands=[175,470,744,1029].map(u=>sprite(gear,u-110,732,222,240,u,784))
  // Rear walk: look along the little-finger edge. Layer the bent fingers
  // from index to pinky, using the glove leather and fingertips from the atlas.
  const edge=document.createElement('canvas')
  edge.width=180;edge.height=230
  const palm=edge.getContext('2d')
  for(const [x,y,tilt,len] of [[86,98,.24,.82],[98,104,.18,1],[112,105,.12,.93],[123,102,.06,.80]]){
   palm.save()
   palm.translate(x,y)
   palm.rotate(tilt)
   palm.scale(.95,len)
   palm.beginPath()
   palm.roundRect(-21,-5,42,115,18)
   palm.clip()
   palm.drawImage(gear,733,844,41,83,-21,-5,42,83)
   palm.restore()
   palm.save()
   palm.translate(x-71*Math.sin(tilt)*len,y+71*Math.cos(tilt)*len)
   palm.rotate(tilt+.92)
   palm.beginPath();palm.roundRect(-19,-18,38,67,17);palm.clip()
   palm.drawImage(gear,733,899,41,61,-19,-18,38,67)
   palm.restore()
  }
  palm.save()
  palm.clip(new Path2D('M25 0H171V65L145 72L143 107Q110 125 62 103L61 67H25Z'))
  palm.drawImage(gear,640,740,190,120,34,0,137,120)
  palm.restore()
  const rearHand=sprite(edge,0,0,180,230,103,44)
  const collar=sprite(gear,1210,765,260,205,1340,847)
   // Collar tips overlap the sleeve caps, including during the arm swing.
   const fringe=[
    'M43 89H344V193L280 185L243 193L210 166L180 166L149 189L112 179L43 201Z',
    'M366 89H648V190L577 172L530 174L488 196L467 169L389 202Z',
    'M680 87H887V199L812 164L770 171L701 199Z',
    'M904 90H1177V199L1100 176L1052 196L983 177L904 202Z',
    'M1190 87H1510V201L1430 178L1383 191L1350 174L1291 193L1230 182L1190 207Z'].map(path=>new Path2D(path))
   function place(g,o,p,r,sx,sy=sx){
    mount(g,p,r,()=>{
     g.scale(sx,sy)
     g.drawImage(o.sheet,o.x,o.y,o.w,o.h,-o.u,-o.v,o.w,o.h)
    })
   }
   // The painted caps extend beyond both joints even on a foreshortened limb.
   function segment(g,o,a,b,span,width,minScale){
    place(g,o,a,atan2(a.x-b.x,b.y-a.y),width,Math.max(minScale,hypot(b.x-a.x,b.y-a.y)/span))
   }
  // Keep the authored front renderer in charge of every joint and draw order.
  // Only attach the complete costume pieces in its 1598px floor coordinates.
  const frontScale=.486
  const front=RojiV9.rig(frontImage,{
   // Match the shoulder line to the diagonal skin without scaling the face or stride.
   shoulderInset:14, collarWidth:.934,
   waist(g,hip,roll){place(g,thigh[2],hip,roll,1.15,.31)},
   leg(g,i,root,knee,ankle,size,axis,h,behind){
    const shoe=()=>place(g,boots[0],at(ankle,axis,0,36*h),axis,i*size*1.13,1.04*h)
    const hemOverBoot=behind||ankle.y-knee.y>145*h
    if(hemOverBoot)shoe()
    const end=at(ankle,axis,0,-110*h)
    if(end.y>knee.y)segment(g,calf[2],knee,end,375,.69*size,.24)
    segment(g,thigh[2],root,knee,226,.76*size,.52)
    if(!hemOverBoot)shoe()
   },
   tail(g,i,base,tip){
    const sweep=atan2(base.x-tip.x,tip.y-base.y)
    const angle=.55*sweep-i*.015
    place(g,tails[0],base,angle,-i*.82,hypot(tip.x-base.x,tip.y-base.y)/422)
   },
   sleeve(g,i,a,b){segment(g,sleeve,a,b,123,i*.918,.77)},
   cuff(g,i,a,b,size){segment(g,cuffs[i>0?0:1],a,b,182,.75*size,.38)},
   body(g,hip,roll,stretch){
    place(g,bodies[0],at(hip,roll,0,-35*stretch),roll,1.32,1.50*stretch)
    place(g,collar,at(hip,roll,0,-426*stretch),roll,.66,.57*stretch)
   }
  })
  // Two toe lifts with a quicker landing, then rest for the next breath.
  function toeTap(time){
   const t=time%(2*PI/2.45)-.56
   if(t<0||t>=.68)return 0
   const beat=t<.36?t:t-.36
   if(beat>=.32)return 0
   const phase=beat<.2?beat/.2:(.32-beat)/.12
   return (t<.36?1:.83)*phase*phase*(3-2*phase)
  }
  return function draw(g,s,x,y,k,debug=false){
   if(s.dir===0&&(s.speed>1||s.run))return front(g,s,x,y,k*frontScale,debug)
   const d=Math.min(s.dir,8-s.dir),flip=s.dir>4?-1:1
   const lat=sin(d*PI/4),z=cos(d*PI/4),rear=d>=3,side=d===2
   const run=s.run,move=s.speed>1,t=s.phase*2*PI,b=sin(s.time*2.45)
   // Project a single planted stance. i*flip is positive on Roji's left.
   const idle=!move&&!run
   const wave=move?cos(t-(run?2.16:1.85)):0
   const hip=P(-z*wave*(run?9:5),run?-350+16*cos(2*t-1.26):move?-368+7*cos(2*t-.55):-370+2*b)
   if(idle)hip.x=flip*z*51+lat*24
   const rail=s.railLean||0
   hip.y+=rail*37
   const lean=-rail*.4+(idle?-.06*lat-.067*flip*z:-lat*(run?.37:move?.084:.02)+z*wave*(run?.072:.028))
   const stretch=run?1-.17*z*z:1+.01*b
   const spine=(u,v)=>at(hip,lean,u,v*stretch)
   const neck=spine(0,-180)
   const head=P(-lat*(run?68:move?15:4)+hip.x*.3,neck.y)
   if(idle){head.x=neck.x-lat*8;head.y+=3}
   const chains=[[hip,neck,at(head,0,0,-95)]]
   g.save();g.translate(x,y);g.scale(k*flip,k)
   function paint(piece,u,v,p,a=0,sx=1,sy=1){
    mount(g,p,a,()=>{g.scale(sx,sy);g.drawImage(piece.c,piece.x-u,piece.y-v)})
   }
   function leg(i){
    const phase=(s.phase+(i*flip<0?.5:0))%1
    const [reach,dy,r]=move?RojiSideV9.ankle(phase,run):[i*54,-114,0]
    const root=at(hip,-lean*.2,i*z*44,20)
    const dx=reach*(s.stride??1)
    const toe=P(dx*.48,dy*.48),knee=joint(P(0,root.y),toe,151,155,1)
    const planted=i*flip>0
    const stride=planted?32:-62
    const depth=idle?i*lat*78-stride*z:-dx*z*.48+i*lat*42
    const ankle=P(dx*lat*.48+i*z*(run?36:49),toe.y+(move?depth-i*lat*42:0)*.14)
    if(idle){
     ankle.x=i*z*(planted?77:93)+lat*stride
     ankle.y=-59+depth*.125
    }
    const mid=P(root.x*.5+ankle.x*.5+lat*(knee.x-toe.x*.5),
      knee.y*lat*lat+z*z*(root.y+(ankle.y-root.y)*.47-30*Math.max(0,-dx/320)))
    if(idle){
     mid.x=(root.x+ankle.x)*.5-lat*(planted?9:34)+i*z*9
     mid.y=root.y+(ankle.y-root.y)*.49
    }
    const size=1+depth*.0008
    const lift=idle&&!planted?toeTap(s.time):0
    // Rotate around the heel contact, not the ankle. The rear view is foreshortened.
    const pitch=lift*[.23,.23,.20,.16,-.055][d]
    if(lift){
     const heel=at(ankle,0,[27,27,29,17,-12][d]*size,[45,45,47,50,54][d]*size)
     Object.assign(ankle,at(heel,pitch,ankle.x-heel.x,ankle.y-heel.y))
    }
    chains.push([root,mid,ankle])
    return {depth,paint(){

     const axis=atan2(mid.x-ankle.x,ankle.y-mid.y)
     const angle=pitch+lat*(r+.48*Math.min(1,(-dy-114)/160)*(axis-r))
     const shoe=()=>place(g,boots[idle&&d===0&&!planted?1:d],ankle,angle,size*(side?.56:.57),.505*size)
     const view=side?1:rear?0:2
     // On a folded leg, the shoe comes forward over the fabric. On extension
     // the gathered hem sits above the lip of the boot instead.
     const overBoot=(depth<0&&run&&d===4)||hypot(ankle.x-mid.x,ankle.y-mid.y)>110
     if(overBoot)shoe()
     const cuff=at(ankle,angle,0,(overBoot?-78:-62)*size)
     segment(g,calf[view],mid,cuff,overBoot?375:302,.415*size,.14)
     segment(g,thigh[view],root,mid,224,(side?.52:.478)*size,.32)
     if(!overBoot)shoe()
    }}
   }
   function arm(i){
    const swing=i*wave*flip,near=lat>0.1&&i>0
    const shoulder=spine(i*z*82+lat*14,-116)
    const a=run?-.62+1.03*swing:move?-.12+.44*swing:-.05+.023*b
    const f=a+(run?1.64+.24*swing:move?.32+.11*swing:.18)
    const elbow=P(shoulder.x-lat*94*sin(a)+z*i*(run?33:10),
     shoulder.y+94*cos(a)*(lat*lat)+z*z*(run?70-53*Math.max(0,-swing):76))
    const front=Math.max(0,swing),back=Math.max(0,-swing)
    const wrist=P(elbow.x-lat*65*sin(f)-i*z*(run?(rear?8:34+38*front-37*back):3),
      elbow.y+lat*lat*65*cos(f)+z*z*(run?(rear?49-28*front:34-83*front):57-28*front-11*back))
    const left=i*flip>0,mirror=side?1:rear?-i:i
    if(idle){
     shoulder.y+=5+2*b
     if(left){
      Object.assign(elbow,spine(i*z*105+lat*41,-28))
      Object.assign(wrist,spine(i*z*76-lat*13,39))
     }else{
      Object.assign(elbow,spine(i*z*132+lat*7,-37))
      Object.assign(wrist,spine(i*z*174-lat*13,26))
     }
    }
    if(run&&d===1&&!near){
     // Project the far forearm separately so the fist clears the coat
     // through the forward swing without flipping over the elbow.
     const reach=(swing+1)*.5
     wrist.x=elbow.x-9-18*reach+35*back
     wrist.y=elbow.y+46-94*reach
    }
    const rearRun=d===4&&run
    if(rearRun){
     elbow.x+=i*z*(8-3*swing)
     wrist.x=elbow.x+i*z*(-5-10*swing)
    }
    const rearWalk=d===4&&move&&!run
    if(rearWalk){
     // Let the trailing hand clear the coat and the forward one pass behind it.
     elbow.x+=i*z*(15-5*swing)
     wrist.x+=i*z*(31-19*swing)
    }
    if(near&&(s.catchBag||s.tow)){
     const a=s.catchBag||s.tow
     const goal=s.catchBag?P(-126,-436):P(103,-223)
     wrist.x+=(goal.x-wrist.x)*a;wrist.y+=(goal.y-wrist.y)*a
     const bend=joint(shoulder,wrist,108,103,-1)
     elbow.x+=(bend.x-elbow.x)*a;elbow.y+=(bend.y-elbow.y)*a
    }
    const angle=atan2(elbow.x-wrist.x,wrist.y-elbow.y)
    chains.push([shoulder,elbow,wrist,at(wrist,angle,0,42)])
    if(idle&&!left)return {behind:d===4||((side||d%2)&&!near),paint(){
     segment(g,cuffs[1],elbow,wrist,182,.365,.22)
     segment(g,sleeve,shoulder,elbow,123,.485*mirror,.41)
     // Use the original thumb-side glove. Its painted wrist already bends outward.
     if(d===0){
      place(g,hands[1],wrist,angle*.44,.295,.302)
      return
     }
     mount(g,wrist,angle*.43,()=>{
      g.scale((rear?-flip:flip)*.46,.46)
      RojiV7.glove(g,{i:-1,wrist:P(0,0),angle:0,swing:0,grip:.76})
     })
    }}
    if(idle&&left)return {behind:d===4||((side||d%2)&&!near),paint(){
     // Sink the cuff into a welt at the waist. The fingers stay inside the coat.
     segment(g,cuffs[side?2:0],elbow,wrist,200,side?.45:.365,.22)
     segment(g,sleeve,shoulder,elbow,123,.485*mirror,.41)
     mount(g,wrist,angle,()=>{
      for(const [y,w,h,color] of [[-3,58,16,'#1a101f'],[1,52,9,'#54253f'],[1,44,3,'#904866']]){
       g.fillStyle=color;g.fillRect(-w/2,y,w,h)
      }
     })
    }}
    if(rearWalk||rearRun)return {behind:true,paint(){
     segment(g,cuffs[left?0:1],elbow,wrist,182,.365,.20)
     place(g,rearHand,wrist,angle,mirror*.375,.38125)
    },sleeve(){segment(g,sleeve,shoulder,elbow,123,.485*mirror,.41)}}
    return {behind:side||d%2?!near:run&&swing*z<-.32,paint(){
     const upper=()=>segment(g,sleeve,shoulder,elbow,123,.485*mirror,.41)
     const bent=run&&swing>0
     if(bent)upper()
     segment(g,cuffs[left?(side?2:0):1],elbow,wrist,182,.365,.20)
     if(!bent)upper()
     place(g,hands[run?3:side?1:rear?2:0],wrist,angle,mirror*.326,.306)
    }}
   }
   function coat(i){
    const fan=idle?.045+.01*b:run?.23+.08*sin(2*t-1.2):move?.05+.046*sin(t):.012*b
    const drag=lat*(run?.94+.09*sin(2*t-1):move?.31+.07*sin(t):.02*b)
    if(rear){
     place(g,tails[2],spine(0,-16),-drag*.67,.67-.06*lat+fan*.19,run?.53:.63)
    }else if(d===1&&i===1){
     place(g,tails[1],spine(18,-20),-drag*.77-.06,.66,run?.56:.63)
    }else if(side){
     place(g,tails[1],spine(6,-15),-drag,.73,run?.57:.63)
    }else{
     place(g,tails[0],spine(i*51,-20),-drag-i*fan,-i*.55,run?.53:.61)
    }
   }
   g.fillStyle='#110e2059';g.beginPath();g.ellipse(0,0,idle?144:143,19,0,0,7);g.fill()
   const arms=[arm(-1),arm(1)]
   for(const a of arms)if(a.behind)a.paint()
   place(g,thigh[2],hip,lean,.68,.29)
   // Only the far panel sits behind the legs in three-quarter view.
   if(d===1)coat(-1)
   for(const l of [leg(-1),leg(1)].sort((a,b)=>a.depth-b.depth))l.paint()
   if(d===0)coat(-1)
   coat(1)
   place(g,bodies[d],hip,lean,[.75,.79,.91,.83,.75][d],.71*stretch)
   if(!rear)place(g,collar,at(neck,lean,-lat*12,3),lean,.335,.31)
   for(const a of arms)if(!a.behind)a.paint();else a.sleeve?.()
   mount(g,hip,lean,()=>{
    g.scale([.75,.79,.91,.83,.75][d],.71*stretch)
    g.translate(-[195,507,766,1041,1351][d],-370)
    g.clip(fringe[d]);g.drawImage(vest,0,0)
   })
   paint(heads[d],centers[d],195,head,idle?lean*.55+.005*b:run?-.11*lat:.005*b)
   if(debug)PaperBones.debug(g,chains)
   g.restore()
  }
 }
 return {rig}
})()
