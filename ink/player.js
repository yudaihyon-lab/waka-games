import * as T from '../piyo-ops/three.module.min.js'

// PIYO OPS game.js のライフルを手持ち用に縮小
function makeRifle(){
 const rifle=new T.Group()
 const metal=color=>new T.MeshStandardMaterial({color,metalness:.25})
 const black=metal(0x414549),steel=metal(0x626565),sand=metal(0xb69471),rubber=metal(0x151616)
 function part(parent,geo,material,x,y,z){
   const obj=new T.Mesh(geo,material)
   obj.position.set(x,y,z)
   parent.add(obj)
   return obj
 }
 function cube(parent,c,x,y,z,w,h,d){
   return part(parent,new T.BoxGeometry(w,h,d),c,x,y,z)
 }
 function tube(parent,x,y,z,r,h,c,axis,n=12){
   const obj=part(parent,new T.CylinderGeometry(r,r,h,n),c,x,y,z)
   obj.rotation[axis==='z'?'x':'z']=Math.PI/2
 }
function gunPart(c,x,y,z,w,h,d,angle=0){const a=cube(rifle,c,x,y,z,w,h,d);a.rotation.x=angle;return a}
gunPart(sand,0,0,0,.147,.14,.5)
gunPart(black,0,-.075,.015,.134,.074,.43)
gunPart(rubber,0,-.195,.11,.086,.23,.106,-.33)
gunPart(black,0,-.22,-.115,.102,.29,.159,.16)
gunPart(black,0,-.365,-.14,.112,.023,.17,.16)
gunPart(black,0,-.17,.008,.035,.017,.11)
tube(rifle,0,0,.33,.06,.19,black,'z')
gunPart(rubber,0,0,.432,.132,.15,.17)
gunPart(black,0,.002,-.46,.128,.123,.43)
tube(rifle,0,0,-.74,.034,.17,steel,'z')
tube(rifle,0,0,-.94,.054,.32,black,'z',24)
for(let j=0;j<7;j++)tube(rifle,0,0,-.81-j*.009,.057,.004,steel,'z')
for(let s of [-1,1]){
 gunPart(steel,s*.056,.051,0,.037,.049,.49)
 gunPart(rubber,s*.074,.006,-.078,.006,.06,.212)
 gunPart(steel,s*.077,.008,-.09,.006,.037,.149)
 tube(rifle,s*.091,.008,-.037,.011,.04,black,'x')
 for(let j=0;j<9;j++)gunPart(sand,s*.066,0,-.28-j*.043,.017,.088,.024)
 for(let j=0;j<4;j++)gunPart(steel,s*.052,-.226,-.06-j*.034,.007,.205,.009,.16)
 for(let j=0;j<3;j++)tube(rifle,s*.074,-.039,.04+j*.07,.012,.01,black,'x')
 gunPart(black,s*.064,.185,-.026,.016,.125,.077)
 gunPart(black,s*.053,.25,-.026,.017,.039,.077).rotation.z=s*.67
}
for(let j=0;j<33;j++)gunPart(black,0,.082,.215-j*.027,.091,.021,.018)
gunPart(black,0,.113,-.026,.155,.042,.15)
gunPart(black,0,.264,-.026,.095,.016,.077)
tube(rifle,.084,.146,-.026,.026,.027,steel,'x')
tube(rifle,0,.001,.247,.049,.034,steel,'z')
for(let j=0;j<6;j++)tube(rifle,0,0,.27+j*.01,.065,.006,rubber,'z')
gunPart(steel,0,.064,.255,.19,.019,.033)
for(let s of [-1,1])gunPart(black,s*.087,.065,.26,.03,.029,.054)
gunPart(new T.MeshBasicMaterial({color:0x67d9ff,transparent:true,opacity:.13,depthWrite:false}),0,.195,-.025,.11,.12,.002)
 return rifle
}

// ピヨカートのオコジョ。車体を除いた胴、顔、尾の順。
const response=await fetch(new URL('./ermine.bin',import.meta.url))
if(!response.ok) throw Error('オコジョを読み込めませんでした')
const model=await response.arrayBuffer()

export function makePlayer(){
 const body=new T.Group()
 const data=new DataView(model)
 let at=0
 function word(){const n=data.getUint16(at,true);at+=2;return n}
 function part(parent,x,y,z){
  const n=word(),count=word(),xyz=[],normals=[],colors=[],ids=[],color=new T.Color()
  const fuzz=[],tint=[]
  const coord=()=>{const v=data.getInt16(at,true)/8000;at+=2;return v}
  for(let i=0;i<n;i++){
   const a=coord()-x,b=coord()-y,c=coord()-z
   const nx=data.getInt8(at++)/127,ny=data.getInt8(at++)/127,nz=data.getInt8(at++)/127
   const r=data.getUint8(at++),g=data.getUint8(at++),blue=data.getUint8(at++)
   xyz.push(a,b,c);normals.push(nx,ny,nz)
   color.setRGB(r/255,g/255,blue/255,T.SRGBColorSpace)
   colors.push(color.r,color.g,color.b)
   if(r===255&&g>225||r===35&&g===31){
    const h=(parent===tail ? .026 : .016)*(.86+.3*Math.sin(i*19))
    fuzz.push(a,b,c,a+nx*h,b+(ny-.35)*h,c+nz*h)
    if(r===255)tint.push(.72,.62,.52,1,.92,.80)
    else tint.push(.035,.018,.053,.12,.079,.16)
   }
  }
  for(let i=0;i<count;i++)ids.push(word())
  const geom=new T.BufferGeometry()
  const attr=(g,name,values)=>g.setAttribute(name,new T.Float32BufferAttribute(values,3))
  attr(geom,'position',xyz);attr(geom,'normal',normals);attr(geom,'color',colors);geom.setIndex(ids)
  const node=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}))
  node.castShadow=node.receiveShadow=true;parent.add(node)
  if(fuzz.length){
   const fg=new T.BufferGeometry()
   attr(fg,'position',fuzz);attr(fg,'color',tint)
   node.add(new T.LineSegments(fg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.21,depthWrite:false})))
  }
  return node
 }
 // Skip the seated driver mesh, keeping the original face and tail.
 const vertices=word(),indices=word()
 at+=vertices*12+indices*2
 const V=T.Vector3
 const torso=new T.Group(),tail=new T.Group()
 body.add(torso)
 torso.add(tail)
 const face=part(torso,0,2.525,.025)
 face.scale.setScalar(.62)
 face.position.set(0,.94,-.025)
 tail.position.set(0,.02,.17)
 tail.scale.setScalar(.55)
 part(tail,0,.78,.33)
 const rifle=makeRifle()
 rifle.scale.setScalar(.71)
 torso.add(rifle)

 const fabric=color=>new T.MeshStandardMaterial({color,roughness:.66})
 const red=fabric(0xc21d33),scarlet=fabric(0xee3642),navy=fabric(0x202136)
 const cream=fabric(0xffefda),gold=fabric(0xffb635),sole=fabric(0x111423)
 const aqua=new T.MeshStandardMaterial({color:0x10daca,roughness:.18,metalness:.2})
 const sphere=new T.SphereGeometry(1,18,12)
 function add(parent,geometry,material,x,y,z){
   const m=new T.Mesh(geometry,material)
   parent.add(m)
   m.position.set(x,y,z)
   return m
 }
 function oval(parent,mat,x,y,z,w,h,d){
   const m=add(parent,sphere,mat,x,y,z)
   m.scale.set(w,h,d)
   return m
 }
 function band(parent,mat,y,r,h,z=0){
   return add(parent,new T.CylinderGeometry(r,r,h,24),mat,0,y,z)
 }
 const profile=[[0,-.06],[.16,-.055],[.238,.01],[.214,.19],[.236,.36],[.21,.435],[.14,.47],[0,.47]]
 const jacket=add(torso,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),32),red,0,0,0)
 jacket.scale.z=.84
 oval(torso,cream,0,.51,0,.16,.25,.15)
 oval(torso,navy,0,0,0,.228,.128,.18)
 band(torso,navy,.03,.241,.072).scale.z=.86
 band(torso,gold,.074,.23,.014).scale.z=.86
 oval(torso,scarlet,0,.452,0,.257,.081,.226)
 add(torso,new T.BoxGeometry(.02,.33,.025),gold,0,.243,-.19)
 // Enamel tank with retaining straps and a level stripe.
 for(const side of [-1,1]){
   oval(torso,navy,side*.149,.282,0,.035,.193,.193)
 }
 band(torso,aqua,.265,.115,.32,.26)
 for(const y of [.097,.433]){
   band(torso,navy,y,.13,.073,.26)
   band(torso,gold,y,.133,.015,.26)
 }
 oval(torso,navy,0,.464,.26,.105,.05,.105)
 add(torso,new T.BoxGeometry(.022,.228,.012),cream,-.04,.265,.37)

 const up=new V(0,1,0)
 function link(parent,mat,r){
   const m=oval(parent,mat,0,0,0,r,r,r)
   return (a,b)=>{
     const axis=b.clone().sub(a)
     m.position.lerpVectors(a,b,.5)
     m.scale.y=axis.length()/2+r*.55
     m.quaternion.setFromUnitVectors(up,axis.normalize())
   }
 }
 // Two equal segments with a pole vector to keep the joint bending forward.
 function joint(a,b,pole,len){
   const direction=b.clone().sub(a)
   const bend=Math.sqrt(Math.max(0,len*len-direction.lengthSq()*.25))
   direction.normalize()
   pole.addScaledVector(direction,-pole.dot(direction)).normalize()
   return a.clone().lerp(b,.5).addScaledVector(pole,bend)
 }
 const limbs=[-1,1].map(side=>{
   const boot=new T.Group()
   body.add(boot)
   oval(boot,sole,0,-.066,-.045,.115,.054,.191)
   oval(boot,navy,0,-.022,-.047,.112,.087,.18)
   band(boot,red,.042,.098,.105)
   band(boot,cream,.079,.101,.023)
   oval(boot,gold,side*.101,.015,0,.016,.035,.039)
   const thigh=link(body,navy,.102),calf=link(body,navy,.085)
   const kneePad=oval(body,red,0,0,0,.092,.094,.096)
   const sleeve=link(torso,scarlet,.101),forearm=link(torso,red,.082)
   const glove=oval(torso,navy,0,0,0,.078,.085,.077)
   const cuff=oval(torso,cream,0,0,0,.083,.076,.083)
   const shoulder=new V(side*.212,.373,0)
   return (phase,stride,lateral,forward,boarding)=>{
     const contact=(phase+(side<0?.5:0))%1
     const swing=Math.max(0,(contact-.5)*2)
     const arc=Math.sin(Math.PI*swing)
     const offset=(contact<.5?.5-2*contact:-.5+swing)*.55*stride
     boot.position.set(side*.133+lateral*offset,.12+.16*arc*stride,forward*offset+side*boarding*.24)
     boot.rotation.x=-arc*stride*.32
     boot.rotation.y=-lateral*.45-side*.1
     const hip=new V(side*.122,0,0).add(torso.position)
     const knee=joint(hip,boot.position,new V(side*.16,0,-1),.288)
     thigh(hip,knee)
     calf(knee,boot.position)
     kneePad.position.copy(knee)
     const hand=glove.position.set(side===1?0:-.055,-.16,side===1?.11:-.36)
     hand.applyMatrix4(rifle.matrix)
     const elbow=joint(shoulder,hand,new V(side,-1,.18),.264)
     sleeve(shoulder,elbow)
     forearm(elbow,hand)
     cuff.position.lerpVectors(elbow,hand,.73)
   }
 })
 let phase=0,stride=0,boarding=0
 function pose(dt,time,dx,dz,onBoard,pitch,recoil){
   const amount=Math.min(1,Math.hypot(dx,dz))
   const walk=onBoard?0:amount
   phase=(phase+dt*walk*5/1.1)%1
   stride=T.MathUtils.damp(stride,walk,20,dt)
   boarding=T.MathUtils.damp(boarding,onBoard?1:0,17,dt)
   const beat=phase*Math.PI*2
   torso.position.set(.034*Math.sin(beat)*stride,.674-.16*boarding+.025*Math.cos(beat*2)*stride+.007*Math.sin(time*.003),0)
   torso.rotation.x=-.09*stride-.13*boarding
   face.rotation.x=-pitch*.32-torso.rotation.x
   face.rotation.y=.043*Math.sin(beat)*stride
   tail.rotation.set(-.2+.08*Math.sin(time*.004),.17*Math.sin(time*.003)+.18*stride*Math.cos(beat),.46+.08*Math.cos(time*.005))
   rifle.position.set(.212,.345,-.34+recoil)
   rifle.rotation.x=-pitch-torso.rotation.x
   rifle.updateMatrix()
   const length=Math.hypot(dx,dz)||1
   for(const limb of limbs)limb(phase,stride,dx/length,dz/length,boarding)
 }
 pose(0,0,0,0,false,0,0)
 return {body,rifle,pose}
}
