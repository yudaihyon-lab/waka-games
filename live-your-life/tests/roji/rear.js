// Back view, in kit.png pixels. Mirror anatomical sides, keep v7's stride clock.
const RojiRear=(()=>{
 const {point:P,at,mount}=PaperBones
 const {cos,sin,PI,max}=Math
 function skeleton(s){
  if(s.run===false)return walk(s)
  const pose=RojiV7.skeleton({...s,run:true}),t=2*PI*s.phase
  const hip=P((445-pose.hip.x)*.44,455+(pose.hip.y-1014)*.44)
  const roll=-pose.roll*.76,neck=at(hip,roll,0,-170)
  const head=at(neck,roll*.35,0,-114+4*sin(t*2-1))
  const chains=[[hip,neck,head]],legs=[],arms=[],tails=[]
  for(const arm of pose.arms){
   const i=-arm.i,b=-arm.swing,pull=max(0,b),reach=max(0,-b)
   const shoulder=at(hip,roll,i*76,-128)
   const elbow=at(shoulder,0,i*(29+25*pull-13*reach),92-40*pull-21*reach)
   const hand=at(elbow,0,-i*(14+58*reach),57+20*pull-92*reach)
   arms.push({i,shoulder,elbow,hand,b})
   const q=(s.phase+(i>0?.5:0))%1
   const kick=q<.28||q>.84?0:sin(PI*(q-.28)/.56)**2
   const root=at(hip,-roll,39*i,-8)
   const knee=P(hip.x*.65+i*(37+8*b),hip.y+137-49*pull-68*kick)
   const floor=q<.28?734+300*q:776+42*cos((q-.28)*PI/.72)
   const heel=P(i*(32+14*kick+6*b)+hip.x*.35,floor-178*kick)
   legs.push({i,root,knee,heel,kick})
   const base=at(hip,-roll,i*52,-32)
   const flare=.5+.5*cos(2*t-1.7)
   const tip=at(base,0,i*(99+56*flare)+20*sin(t-1),240-48*flare+i*18*sin(t-.7))
   tails.push({i,base,tip})
   chains.push([shoulder,elbow,hand],[root,knee,heel],[base,tip])
  }
  return {hip,neck,head,roll,chains,legs,arms,tails}
 }
 function walk(s){
  const pose=RojiV7.skeleton(s,false),roll=-pose.roll
  const hip=P((446-pose.hip.x)*.44,455+(pose.hip.y-1040)*.44)
  const neck=at(hip,roll,0,-170-2*sin(s.time*2.45)),head=at(neck,roll*.35,0,-114)
  const chains=[[hip,neck,head]],legs=[],arms=[],tails=[]
  for(const arm of pose.arms){
   const i=-arm.i,b=-arm.swing
   const shoulder=at(hip,roll,i*76,-128)
   const elbow=at(shoulder,0,i*(31+6*b),95-6*b*b)
   const hand=at(elbow,0,-i*(6-7*b),83+7*b-10*b*b)
   const {depth,lift}=pose.legs.find(l=>l.i===arm.i)
   const root=at(hip,-roll,39*i,-8),knee=P(i*42+hip.x*.5,hip.y+143-25*lift)
   const heel=P(i*(50-10*lift),800-80*depth-46*lift)
   const base=at(hip,-roll,i*52,-32)
   const tip=at(base,0,i*(36+9*lift)+10*sin(2*PI*s.phase-.8)*Math.min(1,s.speed/145),288-12*lift)
   arms.push({i,shoulder,elbow,hand,b})
   legs.push({i,root,knee,heel,kick:.18*lift})
   tails.push({i,base,tip})
   chains.push([shoulder,elbow,hand],[root,knee,heel],[base,tip])
  }
  return {hip,neck,head,roll,chains,legs,arms,tails}
 }
 // Continuous back panel. The vent starts below the seat and follows both hems.
 function coatBack(g,hip,tails){
  const left=tails.find(a=>a.i<0).tip,right=tails.find(a=>a.i>0).tip
  const dx=(left.x+right.x)/2-hip.x,h=(left.y+right.y)/2-hip.y
  const width=(right.x-left.x)/2
  g.save()
  g.translate(hip.x,hip.y)
  g.transform(1,(right.y-left.y)/(2*width),dx/h,1,0,0)
  g.scale(width/185,h/190)
  function fill(path,color){
   const shape=new Path2D(path)
   g.fillStyle=color;g.fill(shape)
  }
  const edge=new Path2D('M-66 -35 L66 -35 Q86 66 168 173 L122 161 125 175 89 163 96 181 62 164 66 178 31 156 0 111 -31 156 -66 178 -62 164 -96 181 -89 163 -125 175 -122 161 -168 173 Q-86 66 -66 -35Z')
  g.fillStyle='#241b2b';g.fill(edge);g.strokeStyle='#100d15';g.lineWidth=5;g.stroke(edge)
  g.clip(edge)
  for(const i of [-1,1]){
   g.save();g.scale(i,1)
   const shade=g.createLinearGradient(0,0,90,-30)
   const colors=['#17131a','#352930','#211b23','#30242a','#18131b']
   colors.forEach((c,n)=>shade.addColorStop(n/4,c))
   fill('M-1 -40H170V195H-1Z',shade)
   fill('M0 89 Q25 135 120 166 L120 190H0Z','#25162f')
   fill('M0 100 Q30 140 91 173 L79 190 30 162Z','#51305e')
   fill('M14 4 Q34 104 107 168 Q58 144 44 119 L57 145 Q15 91 14 4','#151118')
   fill('M4 20 Q15 93 42 134 L13 103Z','#403039')
   fill('M0 35 L4 97 0 118Z','#110e15')
   g.restore()
  }
  g.restore()
 }
 function rig(img){
  return function draw(g,s,x,y,scale,debug){
   const {hip,neck,head,roll,chains,legs,arms,tails}=skeleton(s)
   g.save();g.translate(x,y);g.scale(scale,scale);g.translate(0,-810)
   g.fillStyle='#170e2480';g.beginPath();g.ellipse(0,798,161,22,0,0,7);g.fill()
   function part(rect,p,a,w,h,ax=.5,ay=.5){
    mount(g,p,a,()=>g.drawImage(img,...rect,-w*ax,-h*ay,w,h))
   }
   function limb(rect,p,q,w,extra){
    part(rect,p,Math.atan2(p.x-q.x,q.y-p.y),w,Math.hypot(p.x-q.x,p.y-q.y)+extra*2,.5,extra/(Math.hypot(p.x-q.x,p.y-q.y)+2*extra))
   }
   part([570,650,136,289],hip,roll,144,129,.5,.24)
   for(const {i,root,knee,heel,kick} of legs){
    limb([570,650,136,289],root,knee,95,31)
    const cuff=P(heel.x,heel.y-96+54*kick)
    limb([570,650,136,289],knee,cuff,76,24)
    part([842,662,107,125],cuff,i*.045,73,heel.y-cuff.y+12,.5,.09)
    mount(g,heel,i*.08,()=>{
     const h=34+70*kick
     g.fillStyle='#281f26';g.strokeStyle='#100c12';g.lineWidth=5
     g.beginPath();g.roundRect(-31,-h,62,h,14);g.fill();g.stroke()
     g.fillStyle='#151118';g.fillRect(-29,-13,58,11)
     g.strokeStyle='#493942';g.lineWidth=4
     for(let j=0;j<5;j++){
      const v=-h+9+j*14
      if(v>-16)break
      g.beginPath();g.moveTo(-22,v);g.lineTo(0,v+5);g.lineTo(22,v);g.stroke()
     }
    })
   }
   coatBack(g,hip,tails)
   for(const {i,base,tip} of tails){
    const angle=Math.atan2(base.x-tip.x,tip.y-base.y)
    const length=Math.hypot(base.x-tip.x,tip.y-base.y)
    mount(g,base,angle+i*.13,()=>{
     // Keep the width of the cloth perpendicular to its moving seam.
     for(let row=0;row<360;row+=3){
      const u=row/360,dx=14*u*u*sin(s.phase*2*PI-2*u)
      g.drawImage(img,i<0?999:1273,636+row,201,4,dx-94+i*49, length*u,188,length/120+.9)
     }
    })
   }
   function forearm({i,elbow,hand,b}){
    if(s.run===false){
     const wrist=P(hand.x,hand.y-16)
     limb(i<0?[216,730,117,138]:[388,730,111,138],elbow,wrist,61,6)
     RojiV7.relaxedHand(g,wrist,Math.atan2(elbow.x-wrist.x,wrist.y-elbow.y),i,.43)
     return
    }
    limb(i<0?[216,730,117,230]:[388,730,111,230],elbow,hand,60+7*b,14)
   }
   for(const a of arms)forearm(a)
   part([1245,328,235,249],hip,roll,232,224,.5,.9)
   for(const {shoulder,elbow,b} of arms){
    limb([60,712,108,182],shoulder,elbow,75+7*b,27)
   }
   part([1245,328,235,82],hip,roll,232,224*82/249,.5,.9*249/82)
   part([1245,18,245,257],head,roll*.47,273,269)
   if(debug)PaperBones.debug(g,chains)
   g.restore()
  }
 }
 return {skeleton,rig}
})()
