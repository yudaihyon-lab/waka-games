// 地走り. Sweep the distance travelled since the last tick, even at low FPS.
const GroundCut=(()=>{
 const strike=.19,speed=1340,reach=664
 function range(x,z,dx,dz){
  let d=0
  while(d<reach&&valid(x+dx*(d+4),z+.55*dz*(d+4)))d+=4
  return d
 }
 function update(m,a){
  const end=Math.max(.72,strike+m.range/speed+.23)
  p.slashPose=Math.max(0,end-a)
  if(a<strike)p.inv=Math.max(p.inv,.07)
  if(!m.swung&&a>=.07){
   m.swung=true
   sample('swing',0,0,.37,.78,.71)
  }
  if(a<strike)return false
  if(!m.targets){
   m.targets=new Set()
   m.distance=0
   shake=5
   tone(154,38,.24,.115)
   sample('hit',0,0,.22,.72,.35)
  }
  const from=m.distance
  // The first sweep reaches the blade tip. Only the wave travels beyond it.
  const tip=Math.min(150,m.range)
  m.distance=mix(tip,m.range,sat((a-strike)*speed/m.range))
  if(from<m.range)for(const e of monsters){
   if(!e.hp||m.targets.has(e))continue
   const x=e.x-m.x,z=(e.z-m.z)/.55
   const along=x*m.dx+z*m.dz
   if(along<from-22||along>m.distance||Math.abs(x*m.dz-z*m.dx)>82)continue
   m.targets.add(e)
   damage(e,Math.round(m.power*1.3),true,true)
   if(e.hp&&!e.broken){
    e.wind=0;e.cd=.38;e.hit=e.hitDuration=.36
   }
   ctrl.contact(e)
   Object.assign(contacts.at(-1),{dir:m.sign,h:58,combo:3})
   m.impact={x:e.x,z:e.z,time:t,dir:m.sign}
   play('hit');hitstop=.048;shake=7;flash=.07
  }
  return a>=end
 }
 function pose(a){
  const cut=ease((a-.045)/.145),recover=ease((a-.4)/.32)
  const low=[167,0,38,0,-.56]
  const blade=overhead.map((v,i)=>mix(mix(v,low[i],cut),middleGuard[i],recover))
  blade[0]+=55*S(pi*cut)
  const load=cut*(1-recover)
  return {blade,bend:.24*load,drop:49*load,shift:38*load}
 }
 const sweep={interval:[.045,strike],pose}
 function draw(ctx,m,a){
  actor(faceDir,0,16,0,0,0,0,0,ctx,reflect?null:ctx,0,0,null,null,
   {...pose(a),u:a,weapon:Sou.weapon,sweep})
 }
 function paint(m,a){
  const d=m.distance||0,fade=1-ease((a-strike-m.range/speed)/.2)
  const angle=Math.atan2(.55*m.dz,m.dx)
  g.save()
  g.translate(m.x,m.z)
  g.globalCompositeOperation='lighter'
  if(a<.12){
   const b=1-ease(a/.12)
   Sen.flare(g,m.dx*36,-207,100*b,6*b,'#68eaff')
   Sen.flare(g,m.dx*36,-207,7*b,76*b,'#e2ffff')
  }
  if(a>=strike){
   const x=m.dx*d,z=m.dz*d*.55
   g.save();g.rotate(angle)
   const dist=Math.hypot(x,z),tail=Math.min(dist,324)
   for(const [width,col] of [[22,'#092a78'],[7,'#098acd'],[2,'#eaffff']]){
    const grad=g.createLinearGradient(dist-tail-1,0,dist,0)
    grad.addColorStop(0,col+'00');grad.addColorStop(1,col)
    g.fillStyle=grad;g.globalAlpha=fade
    g.beginPath();g.moveTo(dist-tail,0);g.lineTo(dist,-width);g.lineTo(dist,width);g.fill()
   }
   g.restore()
   g.save();g.translate(x,z)
   g.globalAlpha=fade
   Sen.flare(g,0,0,86,20,'#168eff')
   Sen.flare(g,0,0,56,5,'#fff6ab')
   g.scale(m.sign*(.46+.54*Math.abs(m.dx)),.84+.16*S(pi*d/m.range))
   for(const [scale,col] of [[1.18,'#0c3383'],[1,'#006acf'],[.91,'#52e0ff'],[.84,'#faffff']]){
    g.save();g.scale(scale,scale);g.fillStyle=col
    g.beginPath();g.moveTo(0,0)
    g.bezierCurveTo(30,-84,-10,-174,-153,-210)
    g.bezierCurveTo(-58,-162,-19,-88,-37,-17)
    g.lineTo(-100,0);g.closePath();g.fill();g.restore()
   }
   g.restore()
   for(let i=0;i<48;i++){
    const at=m.range*i/48,u=(a-strike-at/speed)/.25
    if(u<0||u>=1)continue
    const h=4*u*(1-u)*(12+i*37%81)
    g.globalAlpha=(1-u)*fade
    g.strokeStyle=i%3?'#68cdff':'#ffb74c'
    g.lineWidth=1+i%3;g.beginPath()
    g.moveTo(m.dx*at,m.dz*at*.55-h)
    g.lineTo(m.dx*at-m.sign*(6+i%11),m.dz*at*.55-h-9)
    g.stroke()
   }
  }
  g.restore()
 }
 return {range,update,draw,paint}
})()
