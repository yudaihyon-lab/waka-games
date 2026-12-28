// 居合：爽. Each pass has a separate approach, point of contact and follow-through.
const Sou=(()=>{
 const interval=.30,travel=.205,end=.77,reach=440
 const art=new Map()
 function preload(rank){
  if(!sockets[rank])return
  if(!art.has(rank)){
   const image=new Image()
   image.src=sharedPath+'art/weapons/weapon-'+rank+'.webp'
   art.set(rank,image)
  }
  return art.get(rank)
 }
 // The rig owns the wrist. Register each inventory sprite by grip and point,
 // in 80px-high reference coordinates, so equipment never changes the pose.
 const sockets=[null,null,[13,64,77,2],[17,62,77,2],[16,63,77,2],
  [16,63,77,2],[15,65,77,2],[15,64,77,1],[14,65,75,1],[14,65,77,1],
  [15,64,77,1],[16,64,76,1],[16,64,76,1]]
 function weapon(g,b){
  const image=preload(profile.rank)
  if(!image?.naturalWidth)return false
  const [x,y,tx,ty]=sockets[profile.rank]
  const scale=392/Math.hypot(tx-x,ty-y)
  g.save();g.translate(b.hand.x,b.hand.y)
  g.rotate(b.theta-Math.atan2(ty-y,tx-x));g.scale(scale,scale)
  g.drawImage(image,-x,-y,image.naturalWidth*80/image.naturalHeight,80)
  g.restore()
  return true
 }
 function route(aim){
  const dx=enemy.x-p.x,dz=(enemy.z-p.z)/.55,d=Math.hypot(dx,dz)
  if(d>reach)return null
  if(aim&&(dx*aim.x+dz*aim.z<0||Math.abs(dx*aim.z-dz*aim.x)>105))return null
  const x=d>1?dx/d:p.dir,z=d>1?dz/d:0
  let length=0
  for(let i=1;i<=d+104;i+=3){
   if(!valid(p.x+x*i,p.z+z*i*.55))break
   length=i
  }
  if(length<d-3)return null
  return {x,z,length,contact:d,fromX:p.x,fromZ:p.z,sign:Math.abs(x)>.1?Math.sign(x):p.dir}
 }
 function pass(m,path,i){
  m.run={...path,i,done:0,hit:false,echoes:[],next:0}
  m.sign=path.sign
  p.dir=m.sign;faceDir=p.dir>0?6:2
  sample('swing',0,0,.29,i?1.27:1.09,.65)
 }
 function hit(m,r){
  r.hit=true
  if(!enemy.hp||Math.hypot(enemy.x-p.x,(enemy.z-p.z)/.55)>105)return
  damage(enemy,Math.round(m.power*(r.i?.78:.65)),!!r.i,true)
  if(enemy.hp&&!enemy.broken){
   enemy.wind=0;enemy.hit=enemy.hitDuration=r.i?.32:.45
   enemy.vx=enemy.vz=0;enemy.cd=.3
  }
  m.impact={x:enemy.x,z:enemy.z,time:t,dir:r.sign,last:r.i===1}
  ctrl.contact(enemy)
  Object.assign(contacts.at(-1),{sou:true,dir:r.sign,combo:r.i?2:1,h:58})
  sample('hit',0,0,.3,r.i?.89:1.18,.66);tone(r.i?190:270,48,.11,.078)
  hitstop=Math.max(hitstop,r.i?.055:.035);shake=r.i?7:4;flash=.08
 }
 function update(m,a){
  if(!m.run)pass(m,m.route,0)
  if(a>=interval&&!m.run.i&&!m.stopped){
   const back=enemy.hp&&route()
   if(back)pass(m,back,1)
   else m.stopped=true
  }
  const r=m.run,u=sat((a-r.i*interval)/travel)
  const distance=r.length*ease(u)
  // Substep the common collider, including the frame that crosses the enemy.
  while(r.done<distance){
   const d=Math.min(6,distance-r.done)
   interior.vault.move(p,d*r.x,d*r.z)
   r.done+=d
   if(!r.hit&&r.done>=r.contact-6)hit(m,r)
   if(r.done>=r.next){
    r.echoes.push({x:p.x,z:p.z,born:t})
    r.next+=Math.max(20,r.length/8)
   }
  }
  if(!r.hit&&u===1)hit(m,r)
  p.inv=Math.max(p.inv,a<interval+travel?.07:0)
  p.slashPose=Math.max(0,end-a)
  return a>=end
 }
 function pose(ctx,sign,i,u,recover=0){
  const slash=ease((u-.16)/.58),tuck=1-ease((u-.08)/.56)
  const wind=[90,-46,-50,0,i?-.52:.61],out=[188,-36,i?-117:-15,0,i?.62:-.42]
  const blade=wind.map((v,j)=>mix(mix(v,out[j],slash),middleGuard[j],recover))
  const crouch=(.38+.62*tuck)*(1-recover)
  actor(sign>0?6:2,0,16,0,0,0,0,crouch,ctx,null,0,0,null,null,
   {blade,weapon,draw:!i&&u<.48,pull:u*1.65,amount:ease(u/.34),
    shift:(35+44*S(pi*u))*(1-recover),drop:10*crouch,bend:.16*crouch})
 }
 function draw(ctx,m,a){
  const r=m.run,i=r?.i||0
  pose(ctx,m.sign,i,sat((a-i*interval)/travel),ease((a-.59)/.18))
 }
 // Tint a single rig silhouette per pass and stamp it at actual traversed points.
 function echo(r){
  if(r.tile)return r.tile
  const tile=document.createElement('canvas')
  tile.width=480;tile.height=256
  const c=tile.getContext('2d')
  c.save();c.translate(240,237);c.scale(.36,.36);pose(c,r.sign,r.i,.28);c.restore()
  c.globalCompositeOperation='source-atop';c.fillStyle='#007affba';c.fillRect(0,0,480,256)
  r.tile=tile
  return tile
 }
 function trail(m){
  const r=m.run
  if(!r||!r.echoes.length||t-r.echoes.at(-1).born>.19)return
  g.save()
  const tile=echo(r),scale=k/.36
  g.globalCompositeOperation='lighter'
  for(const v of r.echoes){
   const fade=1-(t-v.born)/.19
   if(fade<=0)continue
   g.globalAlpha=.68*fade
   g.drawImage(tile,v.x-240*scale,v.z-237*scale,480*scale,256*scale)
  }
  g.translate(r.fromX,r.fromZ-77);g.rotate(Math.atan2(r.z*.55,r.x))
  g.globalAlpha=.7*(1-(t-r.echoes.at(-1).born)/.19)
  const len=r.done*Math.hypot(r.x,r.z*.55)
  Sen.flare(g,len/2,0,len*.88,29,'#167bff')
  Sen.flare(g,len/2,0,len*.66,2,'#80faff')
  g.restore()
 }
 function paint(m,a){
  if(a>.11)return
  const b=(1-ease(a/.11))*(1+.4*S(m.wait*8))
  g.save();g.globalCompositeOperation='lighter'
  Sen.flare(g,p.x+m.sign*63*k,p.z-270*k,128*b,6*b,'#70ceff')
  Sen.flare(g,p.x+m.sign*63*k,p.z-270*k,5*b,70*b,'#aeffff')
  g.restore()
 }
 return {weapon,preload,route,update,draw,trail,paint}
})()
