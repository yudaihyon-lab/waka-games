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
 const pilot=new T.Group()
 body.add(pilot)
 pilot.scale.setScalar(.7)
 pilot.position.y=-.645125*.7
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
 const tail=new T.Group()
 pilot.add(tail)
 part(pilot,0,0,0)
 const face=part(pilot,0,2.525,.025)
 face.position.set(0,2.525,.025)
 tail.position.set(0,.78,.33)
 part(tail,0,.78,.33)
 const rifle=makeRifle()
 rifle.position.set(.29,.55,-.51)
 rifle.scale.setScalar(.85)
 body.add(rifle)
 return {body,rifle,tail,face}
}
