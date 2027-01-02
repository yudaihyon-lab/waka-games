import {run,coast,push} from "./motion.js"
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

export function makePlayer(armed=true){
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
 const torso=new T.Group(),tail=new T.Group(),head=new T.Group()
 body.add(torso)
 torso.add(tail,head)
 const face=part(head,0,2.525,.025)
 face.scale.setScalar(.75)
 head.position.set(0,1.315,-.025)
 tail.position.set(0,.06,.168)
 tail.scale.setScalar(.73)
 part(tail,0,.78,.33)
 const rifle=makeRifle()
 rifle.scale.setScalar(.69)
 rifle.visible=armed
 torso.add(rifle)

 const material=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const red=material(0xce142d),light=material(0xf43440),trim=material(0x94122a)
 const pants=material(0x2a2035),leather=material(0x201b2a,.38),black=material(0x100f19)
 const snow=material(0xfff0db),white=material(0xffeee1),silver=material(0xe3e1e6,.28,.55)
 const ball=new T.SphereGeometry(1,20,14)
 function add(parent,geometry,mat,x=0,y=0,z=0){
   const m=new T.Mesh(geometry,mat)
   m.position.set(x,y,z)
   parent.add(m)
   return m
 }
 function oval(parent,mat,x,y,z,w,h,d){
   const m=add(parent,ball,mat,x,y,z)
   m.scale.set(w,h,d)
   return m
 }
 function shell(parent,mat,rings,depth=1){
   const geo=new T.LatheGeometry(rings.map(([r,y])=>new T.Vector2(r,y)),32)
   const m=add(parent,geo,mat)
   m.scale.z=depth
   return m
 }
 function seam(parent,mat,r,...coords){
   const path=new T.CatmullRomCurve3(coords.map(c=>new V(...c)))
   return add(parent,new T.TubeGeometry(path,16,r,7,false),mat)
 }
 // Continuous flared ermine neck, tucked into the head and the open collar.
 shell(torso,snow,[[.14,.43],[.123,.54],[.103,.64],[.099,.76],[.104,.85],[.126,.94],[.17,1.005]])
 oval(torso,pants,0,.015,0,.224,.123,.165)
 shell(torso,red,[[0,.006],[.22,.009],[.244,.047],[.261,.083],[.262,.115],[.237,.195],[.219,.29],[.218,.369],[.227,.414],[.208,.46],[.154,.497],[0,.5]],.78)
 shell(torso,trim,[[.236,.009],[.248,.018],[.25,.047],[.247,.058]],.8)
 shell(torso,light,[[.246,.047],[.251,.054],[.247,.061]],.8)
 shell(torso,trim,[[.145,.456],[.17,.49],[.193,.58],[.189,.597],[.159,.587],[.141,.49]],.93)
 shell(torso,light,[[.191,.572],[.196,.588],[.184,.598],[.159,.59]],.93)
 const zip=[[0,.014,-.2],[0,.102,-.208],[0,.26,-.178],[0,.41,-.18],[0,.48,-.153],[0,.585,-.182]]
 seam(torso,trim,.018,...zip)
 seam(torso,silver,.007,...zip.map(([x,y,z])=>[x,y,z-.014]))
 add(torso,new T.BoxGeometry(.04,.053,.025),silver,0,.458,-.19)
 add(torso,new T.BoxGeometry(.026,.063,.015),silver,0,.414,-.207).rotation.x=.15
 for(const s of [-1,1])seam(torso,trim,.006,[s*.12,.11,-.182],[s*.16,.161,-.149],[s*.19,.21,-.112])
 if(armed){
   const tank=new T.Group()
   torso.add(tank)
   tank.position.set(0,.08,.26)
   shell(tank,material(0x0bcbc1,.16),[[.102,0],[.109,.05],[.109,.318],[.097,.35]])
   for(const y of [.035,.312]){
     shell(tank,leather,[[.1,y-.038],[.125,y-.02],[.125,y+.025],[.09,y+.044],[0,y+.045]])
     shell(tank,silver,[[.126,y],[.126,y+.012]])
   }
   for(let i=0;i<4;i++)add(tank,new T.BoxGeometry(i===3?.054:.034,.008,.012),white,0,.105+i*.044,.108)
 }
 const up=new V(0,1,0)
 function segment(parent,mat,r,stripe=0){
   const g=new T.Group()
   parent.add(g)
   if(stripe){
     // Sew the racing stripe into the sleeve surface, including the rounded ends.
     const geometry=new T.SphereGeometry(1,40,16)
     const colors=[]
     const position=geometry.attributes.position
     for(let i=0;i<position.count;i++){
       const a=Math.atan2(position.getX(i)*stripe,position.getZ(i))
       const c=Math.abs(a-.79)<.222?white.color:mat.color
       colors.push(c.r,c.g,c.b)
     }
     geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     const sleeve=add(g,geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.66}))
     sleeve.scale.set(r,.75,r)
   }else oval(g,mat,0,0,0,r,.77,r)
   return (a,b)=>{
     const axis=b.clone().sub(a)
     g.position.lerpVectors(a,b,.5)
     g.scale.y=Math.max(.05,axis.length())
     axis.normalize()
     if(stripe){
       const across=new V().crossVectors(axis,new V(0,0,-1))
       if(across.lengthSq()<.001)across.set(1,0,0)
       across.normalize()
       g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across,axis,new V().crossVectors(across,axis)))
     }else g.quaternion.setFromUnitVectors(up,axis)
   }
 }
 function joint(a,b,pole,len){
   const dir=b.clone().sub(a)
   const bend=Math.sqrt(Math.max(.0003,len*len-dir.lengthSq()*.25))
   dir.normalize()
   pole.addScaledVector(dir,-pole.dot(dir)).normalize()
   return a.clone().lerp(b,.5).addScaledVector(pole,bend)
 }
 const limbs=[-1,1].map(side=>{
   const boot=new T.Group(),glove=new T.Group()
   body.add(boot)
   torso.add(glove)
   oval(boot,black,0,.036,-.037,.118,.039,.183)
   oval(boot,trim,0,.049,-.04,.116,.029,.182)
   oval(boot,leather,0,.081,-.048,.112,.065,.172)
   shell(boot,leather,[[.09,.075],[.093,.153],[.104,.217],[.08,.219]])
   shell(boot,red,[[.096,.154],[.105,.16],[.109,.209],[.102,.222],[.08,.218]])
   shell(boot,light,[[.11,.205],[.111,.215],[.102,.221]])
   for(const y of [.117,.141])seam(boot,pants,.009,[-.059,y,-.115],[0,y+.012,-.129],[.059,y,-.115])
   seam(boot,white,.014,[side*.085,.173,-.053],[side*.108,.099,-.064],[side*.091,.081,-.131])
   const thigh=segment(body,pants,.094),calf=segment(body,pants,.078)
   const knee=oval(body,pants,0,0,0,.087,.09,.084)
   const upper=segment(torso,red,.095,side),lower=segment(torso,red,.083,side)
   const elbow=oval(torso,red,0,0,0,.085,.085,.086)
   const shoulder=new V(side*.194,.393,0)
   const wrist=oval(torso,trim,0,0,0,.09,.054,.089)
   oval(glove,leather,0,0,0,.081,.091,.078)
   for(let i=0;i<3;i++)oval(glove,leather,side*.025,-.038,(i-1)*.04,.056,.059,.032)
   oval(glove,leather,-side*.057,.008,-.042,.037,.056,.034)
   return (frame,walk,board,strideX,strideZ,boardAngle)=>{
     const i=side===1?3:8
     const reach=frame[i+1]*walk*.59
     const footHeight=Math.max(0,frame[i+2]-(board>.5?.217:.095))*.53*(walk+board)
     const stance=new V(side*.098+frame[i]*.17,0,frame[i+1]*1.14).applyAxisAngle(up,boardAngle)
     boot.position.set(side*.134*(1-board)+stance.x*board-strideX*reach,footHeight,stance.z*board-strideZ*reach)
     boot.rotation.set(-footHeight*1.3,boardAngle*board-side*.095-board*.8-strideX*walk*.4,0)
     const hip=new V(side*.112,0,0).add(torso.position)
     const ankle=boot.position.clone().add(new V(0,.136,0))
     const pole=new V(side*.19-board*.8,0,-1+frame[i+3]*walk)
     knee.position.copy(joint(hip,ankle,pole,.208))
     thigh(hip,knee.position)
     calf(knee.position,ankle)
     const hand=glove.position
     if(armed){
       hand.set(side===1?0:-.055,-.16,side===1?.11:-.36).applyMatrix4(rifle.matrix)
     }else{
       const akimbo=side===1?Math.max(0,1-walk-board):0
       hand.set(side*(.333+.235*board-.056*akimbo),-.018+.163*akimbo+.235*walk+.246*board,-.055-.087*akimbo+frame[i+4]*(walk+board)*.62)
     }
     elbow.position.copy(joint(shoulder,hand,new V(side*(1+board),armed?-1:-.32,.35+frame[i+4]*walk),armed?.264:.242))
     upper(shoulder,elbow.position)
     lower(elbow.position,hand)
     wrist.position.lerpVectors(elbow.position,hand,.69)
     wrist.quaternion.setFromUnitVectors(up,hand.clone().sub(elbow.position).normalize())
   }
 })
 const mix=T.MathUtils.lerp
 const frame=new Float32Array(13)
 function sample(clip,seconds,i){
   const t=(seconds*30)%(clip.length-1),k=Math.floor(t)
   return mix(clip[k][i],clip[k+1][i],t-k)*.001
 }
 function animate(t,walk,board,kick,x,z,angle,pitch,recoil,seconds){
   for(let i=0;i<frame.length;i++){
     const skate=mix(sample(coast,seconds,i),sample(push,seconds,i),kick)
     frame[i]=mix(sample(run,seconds,i),skate,board)
   }
   const moving=walk+board
   const dip=(frame[0]-.93)*.52*moving
   torso.position.set(-frame[1]*moving*.21,.527+dip-.026*board+.005*Math.sin(t*3),0)
   torso.rotation.set(frame[2]*moving*.51,board*.29,-frame[1]*moving*.45)
   head.rotation.set(-pitch*.32-torso.rotation.x*.73,-torso.rotation.y+.035*Math.sin(t*2),.023*Math.sin(t*2.5))
   tail.rotation.set(-.21+.08*Math.sin(t*4),.15*Math.sin(t*3)+.07*Math.sin(seconds*8)*walk,.19+.09*Math.cos(t*5)+.18*board)
   rifle.position.set(.216,.359,-.345+recoil)
   rifle.rotation.set(-pitch-torso.rotation.x,-torso.rotation.y,0,'YXZ')
   rifle.updateMatrix()
   for(const limb of limbs)limb(frame,walk,board,x,z,angle)
 }
 let stride=0,boarding=0,seconds=0,previous=false,angle=0
 function pose(dt,time,dx,dz,onBoard,pitch,recoil,heading=0){
   const length=Math.hypot(dx,dz)
   if(previous!==onBoard)seconds=0
   previous=onBoard
   seconds+=dt*(onBoard?1:1.66*Math.min(1,length))
   boarding=T.MathUtils.damp(boarding,onBoard?1:0,17,dt)
   stride=T.MathUtils.damp(stride,onBoard?0:Math.min(1,length),20,dt)
   angle+=Math.atan2(Math.sin(heading-angle),Math.cos(heading-angle))*(1-Math.exp(-20*dt))
   if(!onBoard&&boarding<.01)angle=0
   const kick=1-T.MathUtils.smoothstep(seconds,1.92,2.16)
   animate(time*.001,stride,boarding,kick,dx/(length||1),dz/(length||1),angle,pitch,recoil,seconds)
 }
 function preview(name,t){
   const walk=name==='run'?1:0
   const board=name==='coast'||name==='push'?1:0
   animate(t,walk,board,name==='push'?1:0,0,-1,0,0,0,t)
 }
 preview('idle',0)
 return {body,rifle,pose,preview}
}
