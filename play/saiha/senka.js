// 旋華 — sweep the ground plane, with the back and front halves on either side of the rig.
const Senka=(()=>{
 const radius=276,period=.36,end=.82
 function update(m,a){
  if(!m.swung){m.swung=true;sample('swing',0,0,.45,.88,.64);tone(420,1060,.23,.026)}
  p.inv=Math.max(p.inv,a<period?.06:0)
  p.slashPose=Math.max(0,end-a)
  if(!m.hit&&a>=.16){
   m.hit=true
   for(const e of monsters){
    const x=e.x-m.x,z=(e.z-m.z)/.55,d=Math.hypot(x,z)
    if(!e.hp||d>radius)continue
    damage(e,Math.round(m.power*1.2),true,true)
    if(e.hp){
     e.wind=0;e.cd=.38
     if(!e.broken)e.hit=e.hitDuration=.62
     e.vx=1350*(d?x/d:m.dx);e.vz=1350*.55*(d?z/d:m.dz)
    }
    ctrl.contact(e)
    Object.assign(contacts.at(-1),{senka:true,dir:Math.sign(x)||m.sign,h:58})
    play('hit');hitstop=Math.max(hitstop,.05);shake=6;flash=.09
   }
  }
  return a>=end
 }
 function draw(ctx,m,a){
  const u=sat(a/period),recover=ease((a-period)/.34),wind=1-ease(u/.35)
  const dir=(faceDir+Math.round(u*8))%8
  const blade=[181-94*wind,-62,-44,-1.35*wind,.03].map((v,i)=>mix(v,middleGuard[i],recover))
  actor(dir,0,16,0,0,0,0,.48*wind,ctx,null,0,0,null,null,
   {blade,weapon:Sou.weapon,bend:.12*(1-recover),drop:35*(1-recover),shift:14*S(pi*u)})
 }
 function paint(m,a,front){
  const u=sat(a/period),fade=1-ease((a-.32)/.43)
  g.save();g.translate(m.x,m.z-78)
  if(a<.09&&front){
   const b=1-ease(a/.09)
   Sen.flare(g,m.sign*34,0,150*b,8*b,'#ff5aa5')
   Sen.flare(g,m.sign*34,0,6*b,80*b,'#ffeaff')
  }
  if(a<=0){g.restore();return}
  const r=radius*ease(a/.19)
  g.save()
  g.globalCompositeOperation='lighter'
  const angle=front?0:pi
  for(let i=0;i<3;i++){
   const span=r*(1+i*.14+u*.12)
   g.globalAlpha=fade*(1-i*.26)
   g.beginPath();g.ellipse(0,0,span,span*.29,0,angle,angle+pi)
   g.lineWidth=i?4:29;g.strokeStyle=i?'#ff8cbe':'#c32a79';g.stroke()
   if(!i){g.lineWidth=7;g.strokeStyle='#ffe0bf';g.stroke()}
  }
  const head=pi/2+faceDir*pi/4+2*pi*u
  if((S(head)>0)===front){
   Sen.flare(g,r*C(head),r*.29*S(head),85,25,'#ff71aa')
  }
  g.restore()
  for(let i=0;i<64;i++){
   const q=sat((a-(i%7)*.026)/.65)
   if(!q||q===1)continue
   const theta=i*2.4+4.5*(1-(1-q)**2)
   if((S(theta)>0)!==front)continue
   const dist=(120+i*47%310)*(1-(1-q)**3)
   g.save();g.translate(C(theta)*dist,S(theta)*dist*.32-4*q*(1-q)*(30+i*37%170)+q*65)
   g.rotate(theta+q*(7+i%5));g.scale(.5+Math.abs(C(i+q*9)),front?1.2:.84)
   g.globalAlpha=1-ease((q-.52)/.48)
   g.fillStyle=['#ff81b4','#fff3e2','#ffabc8','#ec508f'][i%4]
   g.beginPath();g.moveTo(0,10);g.bezierCurveTo(-11,1,-6,-11,0,-6)
   g.bezierCurveTo(6,-11,11,1,0,10);g.fill();g.restore()
  }
  g.restore()
 }
 return {update,draw,paint}
})()
