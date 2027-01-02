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

export function makePlayer(){
 const body=new T.Group()
 const white=0xfff9ee,dark=0x222139
 function oval(color,x,y,z,a,b,c){
   const m=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color}))
   m.position.set(x,y,z)
   m.scale.set(a,b,c)
   body.add(m)
   return m
 }
 oval(white,0,.72,0,.34,.64,.31)
 oval(white,0,1.39,0,.52,.46,.46)
 for(const s of [-1,1]){
   oval(white,s*.38,1.69,0,.16,.17,.1)
   oval(0xf59890,s*.38,1.69,-.06,.1,.11,.06)
   oval(dark,s*.21,1.43,-.416,.052,.072,.038)
   oval(white,s*.19,.11,0,.15,.12,.22)
 }
 oval(dark,0,1.33,-.46,.07,.05,.06)
 oval(0xff5529,0,1.02,0,.414,.128,.39)
 oval(0xff5529,-.28,.86,.29,.12,.33,.06).rotation.z=-.5
 oval(white,0,.38,.48,.115,.13,.45).rotation.x=.28
 oval(dark,0,.275,.87,.12,.12,.19).rotation.x=.2
 oval(white,.46,.85,-.22,.13,.14,.31)
 oval(white,-.18,.86,-.31,.12,.13,.26).rotation.y=-.6
 const rifle=makeRifle()
 rifle.position.set(.54,.94,-.51)
 rifle.scale.setScalar(.85)
 body.add(rifle)
 return {body,rifle}
}
