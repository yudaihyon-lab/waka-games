const img=new Image(),g=screen1.getContext('2d'),{point:P,joint,at,mount,bone}=PaperBones,pi=Math.PI,S=Math.sin,C=Math.cos
const mainContext=g
const views=new Image()
const shade=document.createElement('canvas')
function cacheShade(){
 shade.width=img.width;shade.height=img.height
 const ctx=shade.getContext('2d')
 ctx.filter='brightness(60%)';ctx.drawImage(img,0,0)
}
let slow=false,mode=17,dir=6,dbg=false,paused=false,phase=0,speed=405,time=0,dist=0,grid=false,armed=false,elapsed=0
// One stride in the left-facing atlas. Plant, push off, tuck, then reach.
// Phase, ankle x, height above the flat sole, toe rotation.
const runStride=[
 [0,-130,0,.09],[.07,-65,0,0],[.14,0,0,0],[.21,65,0,0],
 [.28,130,15,-.18],[.33,177,61,-.82],[.405,211,107,-1.14],
 [.52,158,155,-1.05],[.62,80,152,-.81],[.74,-55,119,-.51],
 [.84,-151,91,-.23],[.915,-182,61,.17],[.96,-164,28,.24],[1,-130,0,.09]
]
// A walking step keeps one foot down throughout. The two shoes share
// the ground for 10% of the cycle as weight rolls from heel to toe.
const walkDistance=300
const walkStride=[
 [0,-80,0,.12],[.085,-54.5,0,0],[.24,-8,0,0],[.42,46,0,0],
 [.50,70,0,-.09],[.60,100,0,-.46],[.66,91,10,-.58],
 [.74,44,17,-.42],[.82,-22,15,-.14],[.90,-74,10,.06],
 [.96,-89,4,.15],[1,-80,0,.12]
]
function ankle(t,stride){
 const i=stride.findIndex(row=>row[0]>t)-1
 const a=stride[i],b=stride[i+1],prev=stride[i-1]||stride.at(-2),next=stride[i+2]||stride[1]
 const dt=b[0]-a[0],v=(t-a[0])/dt
 function sample(k){
  const s=(b[k]-prev[k])*dt/(b[0]-prev[0]+(i===0?1:0))
  const e=(next[k]-a[k])*dt/(next[0]-a[0]+(b[0]===1?1:0))
  return a[k]+v*v*(3-2*v)*(b[k]-a[k])+v*(1-v)*((1-v)*s-v*e)
 }
 return [sample(1),Math.max(0,sample(2)),sample(3)]
}
function walkAnkle(t){
 const [x,lift,roll]=ankle(t,walkStride)
 const angle=t>=.085&&t<=.42?0:roll
 const pivot=angle>0?14:-69
 const dx=pivot*(1-C(angle))+58*S(angle)
 const dy=pivot*S(angle)+58*(C(angle)-1)
 return [(t<=.60?t*walkDistance-80:x)+dx,(t<=.60?0:lift)+dy,angle]
}
// Directions start at the front, then turn towards screen left.
// A single anatomical right hand controls the hilt, even in reflected views.
const names=['待機','歩く','走る','抜刀','構え','袈裟斬り','斬り上げ','突き','三連斬り','受け','回避','跳躍','被弾','ダウン','納刀','走り斬り','滑り斬り連撃','居合・一閃']
const periods=[2,1,1,1.55,2,.86,.86,.76,1.44,1.45,.92,1.13,.89,2.35,1.65,3/2.55,2.35]
const running=id=>id===2||id===15
const dirs=['正面','左前','左','左後','背面','右後','右','右前']
const mix=(a,b,q)=>a+(b-a)*q
const sat=x=>Math.max(0,Math.min(1,x))
function ease(x){x=sat(x);return x*x*(3-2*x)}
// Each blade key contains forward reach, lateral reach (positive right),
// wrist height relative to hip, horizontal bearing and elevation in radians.
const rest=[132,10,-72,.59,.76],high=[149,38,-246,.48,2.06],low=[148,-48,-29,-.86,-.46]
// Start, end and release in local clip time. Hold both wrist and hips
// on contact. Do not ease to a stop at the middle of the blade arc.
const strikes={5:[.32,.405,.62],6:[.31,.395,.61],7:[.32,.395,.6],11:[.495,.56,.61],15:[.442,.502,.625]}
// Cut across the leading leg during flight. Only the arms hold the finish.
const readyRun=[168,17,-79,.36,.41],windup=[189,60,-215,.69,1.8],follow=[177,-69,-48,-.97,-.32]
const cuts={
 15:[[0,readyRun],[.2,readyRun],[.372,windup],[.442,windup],
     [.473,[238,4,-126,.03,.26]],[.502,follow],[.625,follow],[.88,readyRun],[1,readyRun]],
 5:[[0,rest],[.23,high],[.32,high],[.365,[188,12,-128,.08,.28]],[.405,low],[.62,low],[.94,rest],[1,rest]],
 6:[[0,rest],[.21,[113,65,-30,1.1,-.41]],[.31,[113,65,-30,1.1,-.41]],[.346,[166,70,-65,.46,-.22]],[.395,[151,-44,-220,-.72,1.24]],[.61,[151,-44,-220,-.72,1.24]],[.95,rest],[1,rest]],
 7:[[0,rest],[.21,[96,48,-73,.04,.02]],[.32,[96,48,-73,.04,.02]],[.395,[216,10,-129,0,.02]],[.6,[216,10,-129,0,.02]],[.9,rest],[1,rest]],
 9:[[0,rest],[.19,[101,68,-114,-1.25,.9]],[.43,[101,68,-114,-1.25,.9]],[.48,[81,72,-98,-1.32,.82]],[.82,[101,68,-114,-1.25,.9]],[1,rest]],
 // Dodge keeps the blade in its resting grip. Only the body leans.
 11:[[0,rest],[.26,[65,94,-121,2.6,1.05]],[.42,high],[.495,high],[.56,low],[.61,low],[1,rest]],
 12:[[0,rest],[.15,[74,112,0,1.29,-.42]],[.4,[68,112,-9,1.12,-.44]],[1,rest]],
 13:[[0,rest],[.3,[62,91,6,1.14,-.07]],[.63,[62,91,6,1.14,-.07]],[1,rest]]
}
const slideFinish=[185,-94,-102,-.92,.24]
const slideKeys=[[0,readyRun],[.33,readyRun],[.435,[110,122,-98,1.36,-.14]],
 [.473,[226,0,-105,.02,.055]],[.502,slideFinish],[1,slideFinish]]
function action(id,u,slide=false){
 if(id===8){
  const t=Math.min(2.9999,u*3)
  id=[5,6,7][Math.floor(t)];u=t%1
 }
 const strike=strikes[id]
 let blade=rest
 if(cuts[id]){
  const keys=slide&&id===15?slideKeys:cuts[id],j=keys.findIndex(([t])=>t>=u)
  if(j>0){
   const [start,A]=keys[j-1],[end,B]=keys[j],v=(u-start)/(end-start)
   const q=strike&&start>=strike[0]&&end<=strike[1]?v:ease(v)
   blade=q===1?B:A.map((v,k)=>mix(v,B[k],q))
  }
 }
 const weight=S(pi*u)**2
 let drive=weight
 if(strike&&id!==11){
  const [begin,end,hold]=strike
  const load=ease(u/(begin-.09))
  drive=(-.22*load+1.22*ease((u-begin+.035)/(end-begin+.035)))*(1-ease((u-hold)/(.95-hold)))
 }
 const air=id===11?sat((u-.2)/.56):0
 const down=id===13?ease(u/.34)*(1-ease((u-.68)/.32)):0
 const draw=id===3||id===14
 const pull=draw?(id===3?u:1-u):1
 const amount=ease((pull-.24)/.43)
 if(draw){
  const grab=[60,-64,-54,0,.33]
  const out=[181,3,-143,.19,.33]
  blade=grab.map((v,k)=>mix(mix(v,out[k],amount),rest[k],ease((pull-.67)/.24)))
 }
 const crouch=id===11?45*(S(pi*sat(u/.2))+S(pi*sat((u-.76)/.24))):0
 return {id,u,blade,amount,draw,pull,down,air,
  shift:drive*({5:50,6:40,7:82,10:42,12:-61}[id]||0),
  drop:crouch-4*air*(1-air)*155+down*135+drive*({5:31,6:24,7:39,9:33,10:98,12:34}[id]||0),
  bend:down*.76+drive*({5:.21,6:.15,7:.33,15:.105,9:.07,10:.61,11:.14,12:-.34}[id]||0)}
}
function line(a,b,color,width,g=mainContext){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()
}
function steel(base,tip,sheathed=false,g=mainContext){
 const len=Math.hypot(tip.x-base.x,tip.y-base.y),d=Math.atan2(tip.y-base.y,tip.x-base.x)
 mount(g,base,d,()=>{
  const w=sheathed?13:9,bow=Math.min(16,len*.052)
  g.lineJoin='round'
  g.beginPath();g.moveTo(0,-w);g.quadraticCurveTo(len*.54,-w+bow,len,-w-bow)
  g.lineTo(len-(sheathed?0:20),w-bow);g.quadraticCurveTo(len*.52,w+bow,0,w);g.closePath()
  g.strokeStyle='#091329';g.lineWidth=6;g.stroke();g.fillStyle=sheathed?'#182139':'#b8eafa';g.fill()
  g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(len*.54,4+bow,len-6,-bow)
  g.lineWidth=sheathed?4:7;g.strokeStyle=sheathed?'#367f8c':'white';g.stroke()
  if(sheathed){g.fillStyle='#dfa967';g.fillRect(0,-12,10,24);g.fillRect(len-12,-12-bow,12,24)}
 })
}
function hilt(grip,d,g=mainContext){
 mount(g,grip,d,()=>{
  g.fillStyle='#101528';g.fillRect(-77,-11,116,22)
  g.fillStyle='#2de5d5';for(let x=-68;x<32;x+=15)g.fillRect(x,-7,7,14)
  g.fillStyle='#261b20';g.fillRect(32,-32,16,64)
  g.fillStyle='#f3be6c';g.fillRect(35,-28,9,56);g.fillRect(-79,-12,10,24)
 })
}
const headRects=[[54,74,294,374],[407,73,320,374],null,[795,75,316,372],[1188,72,296,346]]
const torsos=[[78,579,258,392],[455,579,239,392],null,[820,579,250,392],[1209,578,255,392]]
// Local wrist coordinates. Fingers curl under the knuckle guard, with the
// thumb on the inner edge. Build one small pixel sprite per grip angle.
const handTiles=new Map()
function glove(raised){
 if(handTiles.has(raised))return handTiles.get(raised)
 const tile=document.createElement('canvas')
 tile.width=28;tile.height=31
 const ctx=tile.getContext('2d')
 const ink='#16121d',rim='#10101a',leather='#292933',lit='#484752'
 function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 // Stepped silhouette and the two leather folds at the wrist.
 box(4,6,20,18,ink);box(3,10,22,11,ink);box(6,4,15,22,ink)
 box(5,8,17,14,leather);box(7,6,12,14,lit)
 box(5,10,3,11,'#37333c');box(8,8,4,7,'#5c5962')
 box(12,7,7,10,'#36343e');box(18,9,3,10,'#23202b')
 box(6,15,15,6,'#201d27')
 for(let i=0;i<4;i++){
  const x=5+4*i,y=(raised?11:16)+[0,1,2,1][i]
  box(x-1,y-1,6,8,ink);box(x,y,4,5,'#ad6751')
  box(x,y,3,4,'#edaf8c');box(x,y,3,2,'#ffdab2')
  box(x,y-2,4,2,'#3c3943')
 }
 // Folded thumb and the cyan seam on the back of the glove.
 const y=raised?7:12
 box(19,y,6,9,ink);box(16,y+3,7,6,ink)
 box(20,y+1,4,5,'#c17c60');box(18,y+4,5,3,'#f9c298')
 box(21,y+1,2,4,'#ffdab2')
 box(10,raised?5:8,2,4,'#258495');box(11,raised?5:8,1,3,'#6ce2ee')
 if(raised){box(6,20,15,6,leather);box(7,20,3,5,lit);box(10,20,2,4,'#32a6b6')}
 const cuff=raised?23:1
 box(4,cuff,19,7,rim);box(5,cuff+1,17,4,leather)
 box(6,cuff+1,10,1,'#6d6973');box(7,cuff+2,4,2,lit);box(17,cuff+1,4,4,'#1c1923')
 handTiles.set(raised,tile)
 return tile
}
function fist(g,elbow,hand,sign,raised){
 // Aim the forearm independently; never invert the fist at foreshortening.
 const dx=hand.x-elbow.x,dy=hand.y-elbow.y
 const length=Math.max(1,Math.hypot(dx,dy))
 const wrist=P(hand.x-dx/length*17,hand.y-dy/length*17)
 bone(g,img,[202,777,128,77,72,11,74],elbow,wrist)
 mount(g,hand,Math.atan2(-dx,dy)+(raised?pi:0),()=>{
  g.scale(sign,1)
  g.imageSmoothingEnabled=false
  g.drawImage(glove(raised),-28,-28,56,62)
 })
}
function actor(direction,p,id,u,m,plant=0,slide=0,iai=0,g=mainContext,trail=g===mainContext?g:null,pickup=0){
 const face=direction>4?-1:1,v=Math.min(direction,8-direction)
 const s=[0,.707,1,.707,0][v],c=[1,.707,0,-.707,-1][v],side=v===2
 const r=running(id),combat=id>=3&&!r,F=action(id,u,slide),a=p*2*pi,load=C(2*a-1.76)
 if(plant)F.blade=(slide?slideFinish:follow).map((x,i)=>mix(id===5?readyRun[i]:x,F.blade[i],plant))
 const breath=strikes[F.id]?0:2*S(time*3)*(1-m)
 const h=P(-F.shift*s,-314+m*(r?21+32*load:-13+5*C(2*a-1.24))+breath+F.drop+F.shift*c*.28)
 h.y=mix(h.y,-141,slide)+iai*68
 const lean=mix(iai*.34+m*(r?.46-.095*load:.032+.013*S(2*a-.9))+F.bend+(combat?.11*(1-m):0),.18,slide)*s
 const pos=(x,y)=>at(h,-lean,x,y),chains=[]
 const proj=(f,l,y)=>P(h.x-f*s-l*c*face,h.y+y+.28*(f*c-l*s*face))
 const right=face===1?0:1
 const ground=(f,l,y)=>P(-f*s-l*c*face,y+.28*(f*c-l*s*face))
 const idle=1-m
 function leg(i,atlas=img){
  const t=(p+i*.5)%1,[x,y,angle]=r?ankle(t,runStride):walkAnkle(t)
  const sign=i===right?1:-1,turn=r?0:m*C(2*pi*t-.06)
  const hip=P(h.x+((i?8:-8)-8*turn)*s-sign*face*c*40,h.y+(r?0:2.5*m*S(2*pi*t-.4)))
  const forward=-x*m+(combat?sign*(69+F.down*32+iai*48)*(1-m):-(i?36:-30)*idle)
  const jump=S(pi*F.air),lift=y*m+jump*(sign>0?204:121)
  const foot=ground(forward+F.shift*(F.id===10?1:sign>0?.93:.1),sign*(combat?64:44),-58-lift)
  if(slide){
   const goal=ground(sign>0?251:-209,sign*67,sign>0?-53:-57)
   foot.x=mix(foot.x,goal.x,slide);foot.y=mix(foot.y,goal.y,slide)
  }
  const knee=joint(hip,foot,132,144,1)
  if(!side){
   const bend=jump*42+m*(r?88:45)*Math.max(0,-S(2*pi*t))+(combat?53:20)+F.down*52
   knee.x=mix(hip.x,foot.x,.48)-s*bend+sign*c*face*5
   knee.y=mix(hip.y,foot.y,.49)+c*bend*.24
  }
  chains.push([hip,knee,foot])
  bone(g,atlas,[699,550,140,198,100,36,166],hip,knee)
  bone(g,atlas,[700,681,146,231,100,38,215],knee,foot)
  mount(g,foot,mix(m*angle-jump*.44,sign>0?.51:-.25,slide)*s,()=>{
   if(!s){
    g.scale(sign*face,1)
    // Mirror the heel around the ankle to keep the front-facing toe rounded.
    for(const flip of [-1,1]){
     g.save();g.scale(flip,1);g.drawImage(atlas,790,865,47,137,-1,-27,40,91);g.restore()
    }
    g.drawImage(atlas,712,c>0?944:908,66,44,-28,23,56,29)
   }else{g.scale(.4+.6*s,1);g.drawImage(atlas,660,858,188,145,-93,-27,120,91)}
  })
 }
 const mouth=proj(23,-77,-34)
 const end=proj(-310,-200,122-110*slide-iai*70)
 const sheatheAngle=Math.atan2(end.y-mouth.y,end.x-mouth.x)
 const grip=at(mouth,sheatheAngle,-39,0)
 const swordOut=armed||F.draw||(id>=3&&id!==10)
 function swordPose(f){
  const [reach,lateral,y,bearing,elev]=f.blade
  const hand=proj(reach,lateral,y)
  const dx=-C(elev)*(s*C(bearing)+c*face*S(bearing))
  const dy=-S(elev)+.28*C(elev)*(c*C(bearing)-s*face*S(bearing))
  const theta=Math.atan2(dy,dx)
  return {hand,theta,base:at(hand,theta,39,0),tip:P(hand.x+dx*392,hand.y+dy*392)}
 }
 const blade=swordPose(F)
 // A short afterimage follows the actual edge only during a cut.
 function sweep(g){
  if(!g||!strikes[F.id])return
  const [start,end]=strikes[F.id]
  const fade=sat((F.u-start)/.025)*(1-sat((F.u-end)/.09))
  if(!fade)return
  let B=blade
  g.save()
  g.globalCompositeOperation='lighter'
  // Keep the completed stroke visible through the contact pause at 30 fps.
  const head=Math.min(end,F.u)
  if(F.id===7){
   const {base,tip}=blade
   g.globalAlpha=fade*.27
   line(base,tip,'#32bfff',42,g)
   g.globalAlpha=fade*.68
   line(base,tip,'#83faff',19,g)
   line(at(tip,blade.theta,-54,0),at(tip,blade.theta,18,0),'#ffffff',8,g)
   if(typeof Sen!=='undefined'){
    g.globalAlpha=fade*ease((F.u-start)/.05)
    mount(g,tip,blade.theta,()=>{
     Sen.flare(g,0,0,115,17,'#67eaff')
     Sen.flare(g,0,0,9,60,'#9afaff')
    })
   }
  }
  for(let j=1;j<=10;j++){
   const past=Math.max(start,head-j*.009)
   const A=swordPose(action(F.id,past,slide))
   if(r){
    // Keep the afterimage where the edge passed as the runner moves on.
    const travel=(head-past)*3*260/.28
    for(const q of [A.base,A.tip]){q.x+=s*travel;q.y-=c*travel*.28}
   }
   g.fillStyle='#55fff2';g.globalAlpha=fade*(11-j)*.054
   g.beginPath();g.moveTo(B.tip.x,B.tip.y);g.lineTo(A.tip.x,A.tip.y)
   g.lineTo(mix(A.base.x,A.tip.x,.19),mix(A.base.y,A.tip.y,.19))
   g.lineTo(mix(B.base.x,B.tip.x,.19),mix(B.base.y,B.tip.y,.19));g.fill()
   g.globalAlpha=fade*(11-j)*.021;line(B.tip,A.tip,'#35bcff',32,g)
   g.globalAlpha=fade*(11-j)*.082;line(B.tip,A.tip,'#f3ffff',9,g)
   B=A
  }
  g.restore()
 }
 if(F.draw){
  const lift=ease((F.pull-.58)/.18)
  const out=proj(165,20,-146)
  const drawHand=P(mix(grip.x,out.x,F.amount),mix(grip.y,out.y,F.amount))
  const direction=F.amount<.001?sheatheAngle:Math.atan2(mouth.y-drawHand.y,mouth.x-drawHand.x)
  blade.hand=P(mix(drawHand.x,blade.hand.x,lift),mix(drawHand.y,blade.hand.y,lift))
  blade.theta=direction+Math.atan2(S(blade.theta-direction),C(blade.theta-direction))*lift
  blade.base=at(blade.hand,blade.theta,39,0)
  const length=Math.max(0,Math.hypot(mouth.x-drawHand.x,mouth.y-drawHand.y)-39)
  blade.tip=at(blade.base,blade.theta,mix(length,Math.hypot(blade.tip.x-blade.base.x,blade.tip.y-blade.base.y),lift),0)
 }
 function scabbard(){
  steel(mouth,end,true,g)
  if(!swordOut)hilt(grip,sheatheAngle,g)
 }
 // Two fixed sockets on one rigid hilt. Release the pommel to guide the
 // scabbard during draw / sheathing, and to brace for a dodge or a fall.
 const pommel=at(blade.hand,blade.theta,-54,0)
 let support=pommel
 if(F.draw){
  const q=ease((F.pull-.73)/.18)
  support=P(mix(mouth.x,pommel.x,q),mix(mouth.y,pommel.y,q))
 }else if([10,12,13].includes(F.id)){
  const q=ease(F.u/.16)*ease((1-F.u)/.2),brace=proj(40,-100,-30)
  support=P(mix(pommel.x,brace.x,q),mix(pommel.y,brace.y,q))
 }
 function weapon(){
  sweep(trail)
  if(!F.draw||F.pull>.24)steel(blade.base,blade.tip,false,g)
  hilt(blade.hand,blade.theta,g)
 }
 const free=!swordOut&&(id<=2||id===10)
 function arm(i){
  const main=i===right,sign=main?1:-1,sideSign=i?-1:1
  const swing=sideSign*C(a+(r?.49:-.23))
  const root=pos(((i?12:5)+(r?0:7*m*swing))*s-sign*c*face*61,-132+(r?0:3*m*sideSign*S(a-.32)))
  let elbow,hand
  if(swordOut){
   hand=main?blade.hand:support
   if(F.draw&&F.pull<.24){
    const q=ease(F.pull/.24),start=proj(0,sign*90,11)
    hand=P(mix(start.x,hand.x,q),mix(start.y,hand.y,q))
   }
   const bend=-1
   elbow=joint(root,hand,93,94,bend)
   // Keep an elbow outside the ribcage in foreshortened views.
   if(!side){elbow.x=mix(root.x,hand.x,.46)-sign*face*c*41+s*31;elbow.y=mix(root.y,hand.y,.53)+39}
  }else{
   const ang=r?m*(.30+1.28*swing):.08+m*(.13+.38*swing)
   elbow=at(root,-ang,0,r?94:79)
   hand=at(elbow,-ang+.2+m*(r?1.14+.23*swing:.30-.10*swing+.12*sideSign*S(a-.23)),0,r?90:74)
   if(!side)for(const [point,width] of [[elbow,20],[hand,17]]){
    const offset=point.x-root.x
    point.x=root.x+offset*s-sign*c*face*width;point.y-=offset*c*.31
   }
  }
  // The camera sees the runner's forearm end-on. Project the two
  // endpoints separately so the wrist cannot fold through the shoulder.
  const toward=free&&c>0
  const lead=-swing
  if(free&&v===0){
   const out=-sign*face
   elbow=P(root.x+out*(22+m*(r?11:4)),root.y+(r?58-14*swing*swing:81-9*m))
   hand=P(root.x+out*(r?6-33*lead:22-13*m*lead),
          root.y+(r?69-68*lead:149-m*(13+24*lead)))
  }
  if(free&&v===4&&r){
   elbow=P(root.x+sign*face*18,root.y+53-12*swing*swing)
   hand=P(root.x+sign*face*(14-27*lead),root.y+72-69*lead)
  }
  if(pickup&&side&&i===1){
   hand=P(mix(hand.x,root.x-169,pickup),mix(hand.y,root.y+35,pickup))
   elbow=joint(root,hand,93,94,-1)
  }
  chains.push([root,elbow,hand])
  function upper(sleeveOnly=false){
   if(sleeveOnly){g.save();g.beginPath();g.arc(root.x,root.y,55,0,pi*2);g.clip()}
   bone(g,img,[229,583,120,186,70,53,180],root,elbow)
   if(sleeveOnly)g.restore()
  }
  function lower(){
   g.save();g.beginPath();g.arc(elbow.x,elbow.y,15,0,2*pi)
   g.fillStyle='#f4bc95';g.fill();g.lineWidth=4;g.strokeStyle='#35202a';g.stroke();g.restore()
   if(toward)fist(g,elbow,hand,sign*face,r&&hand.y<elbow.y)
   else bone(g,img,[202,777,128,199,72,11,136],elbow,hand)
  }
  // Keep the near sleeve visible but occlude the forearm with the back.
  const near=side?i===1:swordOut?c>0:s===0?c>0:i===1
  const behind=free&&c<0&&r
  return {upper,lower,near,fore:near&&!behind}
 }
 const upright=r?0:m
 const neck=pos(-3*s,-166),head=P(neck.x+(-10+18*upright)*s,neck.y-1-15*upright+(r?2*S(2*a):1.6*S(2*a-.9))*m)
 const nod=-lean*.25+.052*upright*s
 const tie=at(head,-lean*.25,[0,23,26,33,0][v],side?-142:-165)
 function hair(){
  const wind=-.16-m*(r?.86:.21)+m*(r?.17*S(2*a-1.9):.096*S(2*a-2.45)+.044*S(a-.55))+.045*S(time*3)
  mount(g,tie,s*wind+(1-s)*(.17*S(a)*m-.28)-s*F.bend*.7,()=>{
   g.scale(1,1-.24*(1-s)*m)
   g.drawImage(img,652,10,290,493,-29,-53,167,305)
  })
 }
 g.save();g.scale(face,1)
 if(c>=0)hair()
 const nearSheath=side?face===1:c<0
 if(!nearSheath)scabbard()
 const rear=side?0:(C(a)*c>0?1:0)
 leg(rear,shade)
 leg(1-rear)
 const arms=[arm(0),arm(1)]
 if(swordOut&&c<0)weapon()
 for(const a of arms){if(!a.near||!a.fore)a.upper();if(!a.fore)a.lower()}
 mount(g,h,-lean,()=>{
  if(side)g.drawImage(img,1160,110,238,380,-78,-202,150,235)
  else g.drawImage(views,...torsos[v],-82,-211,164,249)
 })
 const l=pos(39,-20),endCable=pos(40,-117)
 g.beginPath();g.moveTo(l.x,l.y);g.bezierCurveTo(70,h.y+125,(110+m*(r?74:20)+12*S(2*a))*Math.max(.82,s),h.y+39,endCable.x,endCable.y);g.strokeStyle='#15151f';g.lineWidth=7;g.stroke()
 if(nearSheath)scabbard()
 if(swordOut&&c>=0)weapon()
 for(const a of arms){if(a.near)a.upper(!a.fore);if(a.fore)a.lower()}
 mount(g,head,nod,()=>{
  if(side)g.drawImage(img,104,53,363,391,-115,-200,230,248)
  else g.drawImage(views,...headRects[v],-106,-214,212,side?248:v===4?231:251)
 })
 if(c<0)hair()
 if(dbg){chains.push([h,neck,head,tie]);PaperBones.debug(g,chains)}
 g.restore()
}
// Approach in rig units. Start the swing outside reach, brake only after impact.
const runThreshold=.4
let shortRun=false
function entry(t,runTime=.473*periods[15]){
 const speed=260/.28*2.55,stop=440,reach=600,brake=.08
 if(runTime<runThreshold){
  const q=sat((t-runTime)/brake),local=Math.max(0,t-runTime-brake)
  const travel=speed*(Math.min(t,runTime)+brake*(q-q*q/2))
  const target=speed*(runTime+brake/2)+stop
  const hits=[.365,1+.346,2+.39].map(v=>v*.49)
  const count=hits.filter(x=>local>=x).length
  const id=t<runTime?15:local<.49?5:local<.98?6:7
  const u=id===15?0:sat(local/.49-(id-5))
  return {travel,target,id,u,q,count,age:count?local-hits[count-1]:Infinity}
 }
 const hit=.473*periods[15],target=speed*hit+reach
 const start=(target-stop)/speed-brake/2
 const q=sat((t-start)/brake)
 const travel=speed*(Math.min(t,start)+brake*(q-q*q/2))
 const rise=start+brake+.125
 const plant=ease((t-start)/(rise-start))
 const slide=ease((t-.4)/.115)*(1-plant)
 const followTime=t-rise
 const id=t<start?15:followTime<.49?6:followTime<.98?5:7
 const u=id===15?t/periods[15]:id===6?.23+.77*Math.max(0,followTime)/.49:
  id===5?(followTime-.49)/.49:sat((followTime-.98)/.55)
 const hits=[hit,rise+.49*(.346-.23)/.77,rise+.49*(1+.365),rise+.98+.55*.39]
 const count=hits.filter(x=>t>=x).length
 return {travel,target,id,u,q,slide,plant,count,age:count?t-hits[count-1]:Infinity}
}
const canvas=g.canvas,order=[3,4,5,2,6,1,0,7]
const bg=g.createLinearGradient(0,0,0,480)
bg.addColorStop(0,'#0c1930');bg.addColorStop(.66,'#29536a');bg.addColorStop(1,'#182940')
function sequence(d,x,y,k){
 const a=entry(elapsed%periods[16],shortRun?.18:undefined),s=-S(d*pi/4),c=C(d*pi/4)
 const scale=grid?.091:.323
 g.save();g.translate(x,y);g.scale(scale,scale);g.translate(-s*940,-c*265)
 const flash=sat(1-a.age/.16)
 function post(){
  g.save();g.translate(s*a.target,c*a.target*.28)
  g.fillStyle='#091426';g.beginPath();g.ellipse(0,0,133,24,0,0,2*pi);g.fill()
  g.rotate(s*flash*.17)
  g.fillStyle='#644439';g.fillRect(-36,-590,72,590)
  g.fillStyle=flash>.72?'#fff9df':'#ce945f';g.fillRect(-64,-580,128,395)
  g.fillStyle='#633f32';for(let h of [-556,-531,-260,-235])g.fillRect(-64,h,128,12)
  g.fillStyle='#f56649';g.beginPath();g.arc(0,-398,41,0,2*pi);g.fill()
  g.fillStyle='#ffeac5';g.beginPath();g.arc(0,-398,18,0,2*pi);g.fill()
  g.restore()
 }
 if(c<=0)post()
 g.save();g.translate(s*a.travel,c*a.travel*.28)
 const plant=a.plant??ease(a.q)
 if(a.slide){
  g.save();g.globalAlpha=a.slide
  for(let i=0;i<14;i++){
   const f=(a.travel/550+i*.371)%1
   const x=-s*(85+f*370)+C(i*3)*37,y=-c*.28*(85+f*370)-f*(1-f)*(50+i*9)-6
   line(P(x,y),P(x-s*78,y-c*21-9),i%3?'#a6dfed88':'#ffd18c',6*(1-f))
  }
  g.restore()
 }
 actor(d,a.travel*.28/260%1,a.id,a.u,1-plant,plant<1?plant:0,a.slide)
 g.restore()
 if(c>0)post()
 if(flash){
  const low=a.count===1&&a.slide!==undefined
  g.translate(s*a.target,c*a.target*.28-(low?267:398))
  g.globalAlpha=flash
  const dx=(s<0?-1:1)*(a.count===1?345:214),dy=low?-32:a.count===2?-185:a.count===4?0:202
  line(P(-dx,-dy),P(dx,dy),'#63fffaaa',45)
  line(P(-dx,-dy),P(dx,dy),'#ffffff',12)
  for(let i=0;i<14;i++){
   const r=60+(1-flash)*(135+i*11)
   line(P(C(i*7)*r,S(i*7)*r),P(C(i*7)*r*1.37,S(i*7)*r*1.37),'#ffe197',7)
  }
 }
 g.restore()
}
const fighter={x:180,z:0}
let path=SkillMotion.begin(fighter,6)
function cast(d){
 const next=SkillMotion.begin(fighter,d)
 if(next.reach<1){path=next;dir=d;elapsed=Sen.duration;return}
 path=next;dir=d;elapsed=0
}
// Bake a few poses per direction. The streaks keep moving after the body stops.
const echoes=new Map()
function echo(d,i){
 const key=d*3+i
 if(echoes.has(key))return echoes.get(key)
 const sprite=document.createElement('canvas')
 sprite.width=422;sprite.height=256
 const ctx=sprite.getContext('2d')
 ctx.save();ctx.translate(211,222);ctx.scale(.31,.31)
 actor(d,.31+i*.065,15,.473+i*.017,1,0,0,0,ctx)
 ctx.restore()
 ctx.globalCompositeOperation='source-atop'
 const dye=ctx.createLinearGradient(0,25,0,222)
 dye.addColorStop(0,'#70edffca');dye.addColorStop(.48,'#168cffbc');dye.addColorStop(1,'#253bffdf')
 ctx.fillStyle=dye;ctx.fillRect(0,0,422,256)
 echoes.set(key,sprite)
 return sprite
}
function blueTrail(d,t,x,y,vx,vy){
 const dt=t-SkillMotion.launch
 if(dt<=0||t>=Sen.stop+.23)return
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<6;i++){
  const q=[0,.105,.27,.48,.685,.83][i],life=(dt-q*SkillMotion.burst)/.21
  if(life<0||life>=1)continue
  const sprite=echo(d,Math.floor(i/2))
  const power=(1-life)**2
  for(let j=6;j>=0;j--){
   const at=q-j*.013
   g.globalAlpha=power*(j===0?.76:.12*(1-j/8))
   g.drawImage(sprite,x+vx*at-211,y+vy*at-222)
  }
 }
 g.restore()
}
// Draw in path space. Only the damage front is bounded by the route.
// Each ray and particle fades independently, even beyond the landing point.
function lightSweep(x,y,vx,vy,age){
 const length=Math.hypot(vx,vy),front=length*Sen.unit(age/Sen.sweep)
 const tail=Sen.unit((age-Sen.sweep)/.43),power=(1-tail)**2
 if(!power)return
 g.save();g.translate(x,y);g.rotate(Math.atan2(vy,vx));g.globalCompositeOperation='lighter'
 const bloom=Sen.unit(length/240)*.55+.45
 g.globalAlpha=power
 for(let i=0;i<58;i++){
  const a=i*2.39996,dx=C(a),dy=S(a)*.81
  const r=15+(i*67+age*530)%188
  const extent=170+i*97%510,w=.45+i%6*.33
  const opacity=power*(1-ease((r-85)/118))
  g.globalAlpha=opacity
  g.fillStyle=i%4?'#8963ff70':'#ffdfffbd'
  g.beginPath()
  g.moveTo(front+dx*r,dy*r)
  g.lineTo(front+dx*(r+extent*.38)-dy*w,dy*(r+extent*.38)+dx*w)
  g.lineTo(front+dx*(r+extent),dy*(r+extent))
  g.lineTo(front+dx*(r+extent*.38)+dy*w,dy*(r+extent*.38)-dx*w)
  g.fill()
 }
 // A rounded halo and a taper on both sides of the hot core.
 g.globalAlpha=power
 Sen.flare(g,front*.53,0,front*.54+115,116*bloom,'#6532f6')
 Sen.flare(g,front*.51,0,front*.56+67,46*bloom,'#ac28ff')
 for(const [width,color] of [[33,'#611bff99'],[17,'#ea43ffb0'],[6,'#fffaff']]){
  g.fillStyle=color;g.beginPath()
  for(const side of [1,-1])for(let j=0;j<=72;j++){
   const u=side===1?j/72:1-j/72
   const noise=1+.18*S(j*7+age*82)+.11*C(j*33+side*age*112)
   const taper=S(pi*u)**.72
   g.lineTo(front*u-72*(1-u),side*width*noise*taper*power*bloom)
  }
  g.closePath();g.fill()
 }
 Sen.flare(g,front,0,198*bloom,164*bloom,'#8536ff')
 Sen.flare(g,front,0,39,212*bloom,'#fe84fc')
 Sen.flare(g,front,0,238*bloom,31,'#ff9cff')
 for(let i=0;i<96;i++){
  const u=(i*503%1280)/1280,dt=age-Sen.sweep*u
  if(dt<0||dt>.44)continue
  const dx=dt*(52+i*47%410),dy=(i%2?1:-1)*dt*(85+i*151%485)
  const at=length*u
  g.globalAlpha=(1-dt/.44)*(1-tail)
  g.fillStyle=i%3?'#ff98fc':'#fffaff'
  g.beginPath();g.moveTo(at+dx,dy)
  g.lineTo(at+dx*.73-1.5,dy*.73+2);g.lineTo(at+dx*.73+1.5,dy*.73-2);g.fill()
 }
 g.restore()
}
function streaks(t,w){
 const decay=1-ease((t-Sen.stop)/.235)
 const glow=g.createLinearGradient(-104,0,w+108,0)
 glow.addColorStop(0,'#004cff00');glow.addColorStop(.22,'#177aff');glow.addColorStop(.78,'#abfaff');glow.addColorStop(1,'#53caff00')
 g.fillStyle=glow
 for(let i=0;i<30;i++){
  const offset=S(i*43)*(.3+i%6*.15)*86*decay
  const tail=-90+((i*37)%100)*.01*w*.78
  g.globalAlpha=(.24+.15*(i%4))*decay
  g.beginPath();g.moveTo(tail,offset);g.lineTo(w+65*C(i),offset*.72)
  g.lineTo(w*.69,offset*.82+1+i%3);g.fill()
 }
 g.globalAlpha=1
 g.fillRect(-104,-1,w+212,2)
 Sen.flare(g,w,0,155,4+67*decay,'#168bff')
 Sen.flare(g,w,0,84,3+17*decay,'#80ffff')
}

function flashScene(d){
 const t=Math.min(elapsed,Sen.duration),dash=SkillMotion.dash(t)
 const body=grid?{x:480+290*S(d*pi/4),z:-290*C(d*pi/4)}:fighter
 const route=grid?SkillMotion.begin(body,d,580):path
 if(grid)SkillMotion.advance(body,route,dash)
 const y=z=>320+z*.28
 const x0=route.x,y0=y(route.z),vx=route.dx*route.reach,vy=route.dz*route.reach*.28
 const length=Math.hypot(vx,vy),age=t-Sen.impact
 const dark=ease((t-.23)/.43)*ease((Sen.duration-t)/.46)
 g.save()
 g.fillStyle='#0c2338';g.fillRect(0,225,960,198)
 for(let j=0;j<8;j++){
  g.fillStyle='#326075';g.fillRect(0,230+j*27,960,1)
  for(let i=0;i<11;i++)g.fillRect(i*100+(j%2)*50,230+j*27,1,27)
 }
 g.fillStyle='rgba(9,1,27,'+dark*.81+')';g.fillRect(0,0,960,480)
 const height=76
 for(const x of [344,523,684]){
  const dt=t-SkillMotion.hit(route,{x,z:0})
  const kick=dt>=0?Math.exp(-dt*7):0
  g.save();g.translate(x+route.dx*24*kick,320-height-9*S(time*3+x)-kick*22)
  Sen.flare(g,0,0,52,70,'#da467e')
  for(const side of [-1,1]){
   g.fillStyle=kick>.43?'white':side>0?'#9b345b':'#ffb59f'
   g.beginPath();g.moveTo(0,-32);g.lineTo(14*side,0);g.lineTo(0,27);g.fill()
  }
  g.restore()
 }
 g.save();g.translate(x0,y0-height);g.rotate(Math.atan2(vy,vx))
 g.globalCompositeOperation='lighter'
 if(t<SkillMotion.launch){
  const power=ease(t/SkillMotion.launch)
  Sen.flare(g,34,0,120*power+1,9+power*12,'#64faff')
  for(let i=0;i<30;i++){
   const r=140*((i*.618+1-t)%1)
   g.fillStyle='#c9ffff';g.fillRect(34+C(i*4)*r,S(i*4)*r*.56,2,2)
  }
 }else if(age<0){
  streaks(t,dash*length)
 }
 g.restore()
 if(age>=0&&length>0)lightSweep(x0,y0-height,vx,vy,age)
 blueTrail(d,t,x0,y0,vx,vy)
 function pose(x,z,alpha){
  g.save();g.globalAlpha=alpha;g.translate(x,y(z))
  g.fillStyle='#030a14aa';g.beginPath();g.ellipse(0,0,48,6,0,0,pi*2);g.fill()
  g.scale(.31,.31)
  const pull=ease((t-SkillMotion.launch)/SkillMotion.burst)*(1-ease((t-.93)/.24))
  actor(d,0,3,pull,0,0,0,ease(t/.48)*(1-ease((t-1.17)/.48)))
  g.restore()
 }
 if(dash===0||dash===1)pose(body.x,body.z,1)
 if(t>=Sen.stop&&age<0)Sen.flare(g,body.x,y(body.z)-height,92,3+26*ease((t-.97)/.20),'#48baff')
 g.restore()
}

function render(d,x,y,k){
 if(mode===17){
  g.save()
  if(grid){g.translate(x-119,y-161);g.scale(.248,.248);g.beginPath();g.rect(0,-100,960,530);g.clip()}
  flashScene(d);g.restore();return
 }
 if(mode===16)return sequence(d,x,grid?y-17:y-92*Math.abs(C(d*pi/4)),k)
 g.save();g.translate(x,y)
 g.fillStyle='#04122599';g.beginPath();g.ellipse(0,1,126*k,17*k,0,0,pi*2);g.fill()
 g.scale(k,k)
 actor(d,phase%1,mode,elapsed/periods[mode]%1,mode===1||running(mode)?Math.min(1,speed/245):0)
 g.restore()
}
function label(txt,x,y,color='#b8e5e4',size=16){
 g.fillStyle=color;g.textAlign='center';g.font='bold '+size+'px system-ui';g.fillText(txt,x,y)
}
function draw(){
 g.imageSmoothingEnabled=true;g.fillStyle=bg;g.fillRect(0,0,960,480)
 if(grid){
  for(let i=0;i<8;i++){
   const x=i%4*240,y=Math.floor(i/4)*240
   g.fillStyle='#08162266';g.fillRect(x+2,y+2,236,236)
   g.fillStyle='#bad0df24';g.fillRect(x+15,y+201,210,1)
   label(dirs[order[i]],x+120,y+226)
   render(order[i],x+120,y+196,mode<3?.253:mode===11?.166:.187)
  }
 }else{
  g.fillStyle='#c4deeb';for(let i=0;i<120;i++)g.fillRect((i*137+time*2)%960,i*i%210,1.7,1.7)
  g.fillStyle='#ffedc6';g.beginPath();g.arc(790,88,43,0,pi*2);g.fill()
  for(let i=0;i<3;i++){
   g.fillStyle=['#28445c','#153044','#112537'][i]
   for(let x=0;x<960;x+=2){
    const n=x+(mode>=16?0:dist)*S(dir*pi/4)*(-.1-i*.18)
    g.fillRect(x,261+45*i+32*S(.012*n+i)+16*C(.043*n)+4*S(.15*n),2,240)
   }
  }
  g.fillStyle='#0c1c2b';g.fillRect(0,401,960,80)
  const dx=mode===16?0:-dist*S(dir*pi/4)*(mode===15?.401/.224:2)
  for(let x=dx%80-80;x<960;x+=80){
   g.fillStyle='#3d586a';g.fillRect(x,401,78,12);g.fillStyle='#8db6b9';g.fillRect(x,401,78,2)
  }
  render(dir,480,404,mode<3?.51:mode===11?.345:.401)
  label(dirs[dir]+'　/　'+names[mode],480,455,'#e5faff',23)
 }
}
function step(dt){
 const run=running(mode)
 const v=AshWalk.advance(dt,speed,phase,{run,v:run?405:255},mode===1||run)
 const delta=(v.phase-phase)*(run?1:.59)
 speed=v.speed;phase+=delta
 dist+=delta*.224*(run?260/.28:walkDistance)
 time+=dt;elapsed+=dt
 if(mode===17&&!grid)SkillMotion.advance(fighter,path,SkillMotion.dash(elapsed))
 draw()
}
const controls=[]
function button(target,text,fn,active){
 const el=document.createElement('button');el.textContent=text
 el.onclick=()=>{fn(el);sync();draw()}
 document.querySelector(target).append(el);controls.push([el,active])
}
function sync(){
 for(const [el,active] of controls){
  el.classList.toggle('active',active());el.setAttribute('aria-pressed',active())
 }
}
function choose(d){
 if(mode===17){
  if(grid){fighter.x=480+290*S(d*pi/4);fighter.z=-290*C(d*pi/4)}
  else if(elapsed<Sen.duration)return
  cast(d)
 }else dir=d
 grid=false
}
button('#directions','全方向',()=>{grid=true;if(mode===17)elapsed=0},()=>grid)
dirs.forEach((n,d)=>button('#directions',n,()=>choose(d),()=>!grid&&dir===d))
names.forEach((n,id)=>button('#actions',n,()=>{if(!running(mode)||!running(id)){phase=0;speed=running(id)?405:id===1?255:0}
 if(id===17){
  if(mode===17&&!grid){
   if(elapsed<Sen.duration)return
   cast(dir)
  }else if(!grid)cast(dir)
  else elapsed=0
  mode=id;return
 }
 mode=id;elapsed=0},()=>mode===id))
button('footer','移動中も抜刀',()=>armed=!armed,()=>armed)
button('footer','ボーン',()=>dbg=!dbg,()=>dbg)
button('footer','スロー',()=>slow=!slow,()=>slow)
button('footer','一時停止',el=>{paused=!paused;el.textContent=paused?'再生':'一時停止'},()=>paused)
button('footer','コマ送り',()=>{paused=true;document.querySelectorAll('footer button')[3].textContent='再生';step(1/30)},()=>false)
button('footer','短い助走',()=>{shortRun=!shortRun;mode=16;elapsed=0},()=>shortRun&&mode===16)
canvas.onclick=e=>{
 const rect=canvas.getBoundingClientRect()
 if(grid)choose(order[Math.floor((e.clientX-rect.left)*4/rect.width)+4*Math.floor((e.clientY-rect.top)*2/rect.height)])
 else {grid=true;if(mode===17)elapsed=0}
 sync();draw()
}
let last=0
function loop(t){
 if(!paused)step(Math.min(.05,(t-last)/1000)*(slow?.25:1))
 last=t;requestAnimationFrame(loop)
}
img.src='kit.png';views.src='views.png'
Promise.all([img.decode(),views.decode()]).then(()=>{cacheShade();sync();draw();window.loaded=true;if(!window.recording)requestAnimationFrame(loop)})
