// Front skin. Keep v7's gait timing and depth, retarget to v9's shorter limbs.
const RojiV9=(()=>{
 const {point:P,at,mount}=PaperBones
 const {sin,cos,PI}=Math
 function pose(s,shoulderInset=0){
  const old=RojiV7.skeleton(s,false),run=s.run,w=Math.min(1,s.speed/145)
  const t=s.phase*2*PI,breath=sin(s.time*2.45),roll=old.roll*.82
  const hip=P(447+(old.hip.x-446)*.86,878+(old.hip.y-1040)*.83)
  // Follow the hips vertically. Stabilize only lateral sway and head roll.
  const stretch=run?.82:1+.012*breath
  const neck=at(hip,roll,0,-426*stretch)
  if(run)neck.x=447+(neck.x-447)*.22
  const head=at(neck,run?-.055*roll:-.38*roll+.008*breath,0,-196)
  const chains=[[hip,neck,head]],legs=[],arms=[],tails=[]
  for(const {i,ankle:a,knee:k,depth,lift} of old.legs){
   const root=at(hip,-roll,i*91,38)
   // A sprint lands just in front of the centre line. Stay grounded
   // through the push-off before shortening the leg on the recovery.
   const phase=(s.phase+(i<0?.5:0))%1
   const contact=Math.max(0,Math.min(1,(.40-phase)/.12,1))
   const ankle=P(447+(a.x-443)*(run?1.01:.84),1450+(a.y-1615)*(run?.94:1)+(run?contact*(23+phase*35)+23*Math.max(0,(phase-.94)/.06):0))
   const knee=P(447+(k.x-446)*.85,Math.max(root.y+95,1175+(k.y-1359)*.94))
   // Front walk only. Extend the projected step without changing footfall timing.
   if(!run){
    ankle.y+=(42+202*((s.stride??1)-1))*depth
    knee.y+=13*(s.stride??1)*depth
   }
   legs.push({i,root,knee,ankle,depth,lift})
   chains.push([root,knee,ankle])
  }
  for(const arm of old.arms){
   const {i,swing}=arm,front=Math.max(0,swing),back=Math.max(0,-swing)
   const open=run?1:w
   const shoulder=at(hip,roll,i*(161-shoulderInset+14*open),-267*stretch+6*open)
   const elbow=at(shoulder,0,i*(run?72+53*back:24+7*open+3*breath-8*swing),
    run?148-139*back:123-13*swing*swing)
   const angle=run?arm.angle:i*(-.065+.13*swing+.28*front)
   const wrist=at(elbow,angle,0,run?128+22*front:121-55*front-19*back)
   const hand=at(wrist,angle,0,run?46:81)
   arms.push({i,swing,shoulder,elbow,wrist,angle,hand})
   const base=at(hip,roll,i*106,-111)
   const pulse=.5+.5*cos(2*t-1.7)
   const fan=run?89+95*pulse:35*w*pulse
   const tip=at(base,.046*sin(t-1.12)*w-i*.009*breath,i*(90+fan),532-(run?98+107*pulse:20*w*pulse))
   tails.push({i,base,tip})
   chains.push([shoulder,elbow,wrist,hand],[base,tip])
  }
  return {hip,neck,head,roll,stretch,chains,arms,legs,tails}
 }
 function rig(image,skin=null){
  // Precut once; every attachment has its own local pivot.
  function piece(d,x,y,w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h
   const ctx=c.getContext('2d');ctx.translate(-x,-y);ctx.clip(new Path2D(d));ctx.drawImage(image,0,0)
   return {c,x,y}
  }
  const head=piece('M190 55H681V421H549L528 436L483 452L448 456L411 447L366 431L348 427H190Z',190,55,491,404)
  const body=piece('M321 485L411 450H486L563 485L568 640L556 703L585 794L542 808L499 854L460 918L447 933L359 882L318 806L341 739Z',310,449,280,490)
  const fur=piece('M203 432L356 431L415 453L407 471L394 483L417 514L418 576L390 555L374 546L340 573L339 556L275 579L207 594Z M485 451L553 432H690V599L563 557L563 574L523 546L481 578L480 516L505 479L486 466Z',200,430,490,170)
  const chain=piece('M498 814H540L554 977H490Z',490,814,65,166)
  const sleeves=[piece('M176 578L318 548L334 561L326 724L297 756L287 747L216 750L180 720Z',175,547,162,212),
   piece('M563 552L650 574L709 585V750L678 754L650 740L604 752L570 718Z',560,550,151,210)]
  const cuffs=[piece('M210 737H299L295 875H206Z',206,737,94,140),piece('M594 743H681L684 876H594Z',594,743,91,135)]
  const hands=[piece('M210 847H291L296 864L305 885L305 931L298 942H287L279 967H244L215 951L198 928L198 872Z',185,847,124,124),piece('M603 847H682L690 884L684 931L661 953L642 967H609L603 942H590L586 915L590 877Z',585,847,115,124)]
  const legs=[piece('M366 819H445L444 957L420 1289L287 1290L315 1110Z',285,819,162,475),
   piece('M448 818H496V987H552L597 1289H469L450 975Z',446,818,155,475)]
  const boots=[piece('M288 1254L330 1281L400 1274L419 1254L435 1335L404 1442L429 1610H232L255 1452Z',230,1253,205,360),
   piece('M472 1254L496 1281L568 1278L599 1251L614 1334L694 1609H460L472 1400L455 1322Z',454,1250,242,361)]
  const tails=[piece('M363 766L311 801L300 863L307 939L285 974L231 975L136 1066V1387H265L276 1160Z',136,764,230,626),
   piece('M528 765L592 835L583 940L609 973L665 974L746 1079V1383H622L595 1140Z',528,764,220,626)]
  return function draw(g,s,x,y,k,debug=false){
   const {hip,neck,head:skull,roll,stretch,arms,legs:feet,tails:coat,chains}=pose(s,skin?.shoulderInset)
   function paint(o,u,v,p,r=0,sx=1,sy=1){
    mount(g,p,r,()=>{g.scale(sx,sy);g.drawImage(o.c,o.x-u,o.y-v)})
   }
   function link(o,u,v,dx,dy,a,b,width=1){
    paint(o,u,v,a,Math.atan2(b.y-a.y,b.x-a.x)-Math.atan2(dy,dx),width,Math.hypot(b.x-a.x,b.y-a.y)/Math.hypot(dx,dy))
   }
   function oval(p,w,h,c){
    g.fillStyle=c;g.beginPath();g.ellipse(p.x,p.y,w,h,0,0,2*PI);g.fill()
   }
   g.save();g.translate(x,y);g.scale(k,k);g.translate(-447,-1598)
   oval(P(447,1598),245,31,'#11112255')
   if(!skin)for(const {i,base,tip} of coat){
    const j=+(i>0)
    mount(g,base,Math.atan2(base.x-tip.x,tip.y-base.y),()=>{
     g.scale(i,Math.hypot(tip.x-base.x,tip.y-base.y)/540)
     const lining=g.createLinearGradient(-80,0,68,0)
     lining.addColorStop(0,'#130f18');lining.addColorStop(.52,'#412a40');lining.addColorStop(1,'#1f1721')
     g.fillStyle=lining;g.beginPath()
     g.moveTo(-94,-52);g.lineTo(47,-85);g.quadraticCurveTo(83,118,58,298)
     g.lineTo(-12,421);g.quadraticCurveTo(-42,247,-114,143);g.closePath();g.fill()
     g.strokeStyle='#1d1320';g.lineWidth=5;g.stroke()
    })
    link(tails[j],447+i*106,767,i*90,532,base,tip)
   }
   oval(hip,128,112,'#251b29')
   if(!skin)oval(at(hip,0,0,103),98,147,'#29172d')
   if(skin)skin.waist(g,hip,roll)
   for(const {i,root,knee,ankle,depth} of feet.sort((a,b)=>a.depth-b.depth)){
    const j=+(i>0),size=1+.12*depth,axis=Math.atan2(knee.x-ankle.x,Math.max(90,ankle.y-knee.y))*.44
    const h=s.run?Math.max(.76,Math.min(1,(ankle.y-knee.y)/205)):1+.1*depth
    if(skin){skin.leg(g,i,root,knee,ankle,size,axis,h,s.run&&depth<0);continue}
    const shoe=()=>paint(boots[j],447+i*102,1450,ankle,axis,size,h)
    const thigh=()=>link(legs[j],447+i*73,916,i*25,259,root,knee,size)
    const end=at(ankle,axis,0,-156*h)
    if(end.y>knee.y){
     const length=end.y-knee.y
     // Restrict the shin texture to the trouser fold below the knee.
     g.save();g.beginPath();g.rect(0,knee.y-9,900,length+24);g.clip()
     link(legs[j],447+i*104,1100,0,174,knee,end,size)
     g.restore()
    }
    if(s.run&&depth<0){shoe();thigh()}else{thigh();shoe()}
   }
   // Open front panels cover the thighs, below the belt and hands.
   if(skin)for(const {i,base,tip} of coat)skin.tail(g,i,base,tip)
   function arm({i,shoulder,elbow,wrist,swing,angle}){
    const j=+(i>0),size=1+.08*swing
    oval(elbow,43,38,'#251823')
    const upper=()=>skin?skin.sleeve(g,i,shoulder,elbow):link(sleeves[j],447+i*161,611,i*24,123,shoulder,elbow)
    if(s.run)upper()
    if(skin)skin.cuff(g,i,elbow,wrist,size)
    else link(cuffs[j],447+i*191,745,0,110,elbow,wrist,size)
    if(!s.run)upper()
    if(s.run)RojiV7.glove(g,{i,wrist,angle,swing,grip:1})
    else paint(hands[j],447+i*193,855,wrist,angle,size,size)
   }
   for(const a of arms)if(s.run&&a.swing<-.25)arm(a)
   oval(at(hip,roll,0,-207*stretch),137,212*stretch,'#2b1c2b')
   // Shear only the upper torso toward the stabilized collar. The belt
   // stays at the hip, and the collar stays connected on landing.
   if(s.run){
    const top=at(hip,roll,0,-426*stretch)
    const shear=(neck.x-top.x)/(neck.y-hip.y)
    g.save();g.transform(1,0,shear,1,-shear*hip.y,0)
   }
   if(skin)skin.body(g,hip,roll,stretch)
   else paint(body,447,878,hip,roll,1,stretch)
   if(s.run)g.restore()
   if(!skin)paint(chain,523,814,at(hip,roll,76,-64*stretch),.14*sin(2*PI*s.phase-.6)*Math.min(1,s.speed/145))
   for(const a of arms)if(!s.run||a.swing>=-.25)arm(a)
   paint(fur,447,452,neck,roll,skin?.collarWidth??1)
   paint(head,447,452,neck,Math.atan2(skull.x-neck.x,neck.y-skull.y))
   if(debug){g.save();g.scale(3,3);PaperBones.debug(g,chains.map(row=>row.map(p=>P(p.x/3,p.y/3))));g.restore()}
   g.restore()
  }
 }
 return {pose,rig}
})()
