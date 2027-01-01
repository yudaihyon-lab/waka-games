import {loadHats,loadShell} from './millinery.js?v=sprinkles2'
import {crater,colossal,shockRing} from './titan.js?v=ready1'
import {lineup,prizes,maxAmmo,hurt,creature} from './survival.js?v=titan1'
import {debrief} from './debrief.js?v=titan1'
import {skillPreview} from './skill-preview.js?v=titan1'
import {garage,support,machines} from './machines.js?v=titan1'
import {buildWorld,worlds} from './worlds.js'
import {navigation,zombieModel,duckModel} from './zombies.js?v=hard1'
import {incinerate,tickFire} from './dragon.js'
import {buildMonkey,poseMonkey} from './monkey.js?v=berrycrown1'
import {airfield} from './airfield.js?v=promenade1'
import {swing,particleKit} from './kits.js?v=kitten2'
import {weapons,dragonId} from './collection.js?v=berrycrown1'
import {atelier} from './atelier.js?v=sprinkles2'
import {connect} from './transport.js?v=hats1'
import {pads,sizes,padAt,containers,dividers} from './rooms.js?v=hats1'
import * as T from './three.module.min.js'
const $=s=>document.getElementById(s),V=T.Vector3,{sin,cos,PI}=Math,rand=(a,b)=>a+Math.random()*(b-a),clamp=T.MathUtils.clamp
const canvas=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene,cam=new T.PerspectiveCamera(60,1,.035,110)
scene.background=new T.Color(0x9be1f8);scene.fog=new T.FogExp2(0xfff5d8,.025)
const hemi=new T.HemisphereLight(0xfffaff,0xffe7d0,2.27),sun=new T.DirectionalLight(0xfff3cd,1.86)
sun.position.set(-6,9,5);scene.add(hemi,sun,cam)
const ball=new T.SphereGeometry(.5,32,22),low=new T.SphereGeometry(.5,12,9),box=new T.BoxGeometry,materials=new Map
function mat(color){
 if(color.isMaterial)return color
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.86}))
 return materials.get(color)
}
function node(parent,x=0,y=0,z=0,obj=new T.Group){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function mesh(parent,geo,color,x,y,z,w,h,d){
 const m=node(parent,x,y,z,new T.Mesh(geo,mat(color)));m.scale.set(w,h,d);return m
}
const egg=(p,c,x,y,z,w,h,d)=>mesh(p,low,c,x,y,z,w,h,d)
const cube=(p,c,x,y,z,w,h,d)=>mesh(p,box,c,x,y,z,w,h,d)
let parts={}
const [rig,data]=await Promise.all([fetch('chick.json').then(x=>x.json()),fetch('chick.bin').then(x=>x.arrayBuffer())])
function unpack(n,parent){
 let obj=new T.Group
 if(n.ball)obj=new T.Mesh(ball,mat('#'+n.color))
 if(n.count){
  const g=new T.BufferGeometry,N=n.count,o=n.offset
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(data,o,N*3),3))
  g.setAttribute('normal',new T.BufferAttribute(new Float32Array(data,o+12*N,N*3),3))
  if(n.color==='fff3f1'||n.color==='ffd5ba'){
   const a=g.attributes.position,uv=[]
   for(let j=0;j<a.count;j++)uv.push(Math.atan2(a.getX(j),a.getZ(j))/(2*Math.PI)+.5,(a.getY(j)-.08)*1.45)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  if(n.fur){
   // Keep the glints and cheek patches free of stray fibres.
   if(n.count===55500){
    const a=g.attributes.position
    for(let i=0;i<N;i+=3){
     let x=Math.abs(a.getX(i)),y=a.getY(i)
     if(a.getZ(i)>.3&&x>.13&&x<.43&&y>-.222&&y<.05)
      for(let j=i;j<i+3;j++)a.setXYZ(j,0,0,0)
    }
   }
   let col=new T.BufferAttribute(new Uint8Array(data,o+24*N,N*4),4,true)
   g.setAttribute('color',col)
  }
  const m=new T.MeshStandardMaterial({color:n.fur?0xffde91:'#'+n.color,vertexColors:!!n.fur,side:T.DoubleSide,roughness:1})
  obj=new T.Mesh(g,m)
  // Three reverses back-facing normals for two-sided triangles. Both
  // sides of a tuft should follow the underlying round surface instead.
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>', '#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif\n#include <normal_fragment_maps>')
  }
 }
 if(n.color==='fff3f1')obj.name='shell'
 if(n.color==='ffd5ba')obj.name='rim'
 parent.add(obj);obj.position.fromArray(n.p);obj.scale.fromArray(n.s);obj.quaternion.fromArray(n.q)
 if(n.tag!='part'){parts[n.tag]=obj;obj.name=n.tag}
 n.children.forEach(c=>unpack(c,obj));return obj
}
const chick=unpack(rig,scene),pos=chick.position
await Promise.all([buildMonkey(parts),loadHats(),loadShell(chick)])
const patch=document.createElement('canvas');patch.width=patch.height=128
let ctx=patch.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'rgba(60,43,49,.52)');grad.addColorStop(.56,'rgba(66,54,57,.22)');grad.addColorStop(1,'rgba(57,39,30,0)')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(patch),transparent:true,depthWrite:false}),plane=new T.PlaneGeometry()
function shadow(x,z,w,d){let s=mesh(scene,plane,shade,x,.016,z,w,d,1);s.rotation.x=-PI/2;return s}
const under=shadow(0,0,2.5,1.65)
const trail=shadow(0,0,2.2,4.5)
const contact=shadow(0,0,1.98,1.16)
trail.rotation.order='YXZ';trail.rotation.y=.93

// Bake rigid details by material. The moving sight, slide and targets stay separate.
function batch(root){
 const groups=new Map
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isMesh)return
  if(!groups.has(o.material))groups.set(o.material,[])
  groups.get(o.material).push(o)
 })
 for(const [material,meshes] of groups){
  const p=[],norm=[],uv=[],idx=[]
  for(const m of meshes){
   const tr=root.matrixWorld.clone().invert().multiply(m.matrixWorld),g=m.geometry.clone().applyMatrix4(tr),a=g.attributes
   const offset=p.length/3
   for(let i=0;i<(g.index?.count||a.position.count);i++)idx.push(offset+(g.index?g.index.array[i]:i))
   p.push(...a.position.array);norm.push(...a.normal.array);uv.push(...a.uv.array);g.dispose()
  }
  const g=new T.BufferGeometry()
  for(const [name,arr,size] of [['position',p,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,size))
  g.setIndex(idx)
  for(const m of meshes)m.removeFromParent()
  let part=node(root,0,0,0,new T.Mesh(g,material))
  part.castShadow=part.receiveShadow=true
 }
}
const loader=new T.TextureLoader
const textures=await Promise.all(['piyosky','asphalt','asphalt_02-nor_gl','wall-Diffuse','wall-nor_gl','rusty_metal_02-Diffuse','rusty_metal_02-nor_gl'].map(async (file,i)=>{
 const tx=await loader.loadAsync(file+'.jpg')
 if(!i){const c=document.createElement('canvas');c.width=2048;c.height=1024;c.getContext('2d').drawImage(tx.image,0,0,2048,1024);tx.image=c}
 if(!i||i%2)tx.colorSpace=T.SRGBColorSpace
 tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;return tx
}))
const [sky,road,roadN,cement,cementN,rust,rustN]=textures
sky.mapping=T.EquirectangularReflectionMapping
scene.background=sky;scene.environment=sky;scene.fog=new T.FogExp2(0xf8ce9d,.021)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
hemi.color.set(0xcde5ff);hemi.groundColor.set(0x896a61);hemi.intensity=.86
sun.position.set(-21,19,-16);sun.intensity=4.2;sun.color.set(0xffc07a);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:85})
sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.027;sun.shadow.bias=-.00012
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
function surface(map,n,color,roughness=.8,metalness=.03){
 return new T.MeshStandardMaterial({map,normalMap:n,color,metalness,roughness,normalScale:new T.Vector2(.62,.62)})
}
const concrete=surface(cement,cementN,0xb5b6b5),metal=surface(rust,rustN,0x8d8278,.67,.38)
const asphalt=surface(road,roadN,0xaaa7a4,.53,.09)
road.repeat.set(9,9);roadN.repeat.set(9,9)
let walls=[]
const yard=node(scene),up=new V(0,1,0)
const colorSteel=0x41494b,orange=0xda832b
function panel(x,y,z,w,h,d,m,solid=false,rot=0){
 const o=cube(yard,m,x,y,z,w,h,d);o.rotation.z=rot
 if(solid)walls.push(new T.Box3().setFromCenterAndSize(o.position,new V(w,h,d)))
 return o
}
function tube(parent,x,y,z,radius,len,m,axis='y',segments=14){
 const o=mesh(parent,new T.CylinderGeometry(radius,radius,len,segments),m,x,y,z,1,1,1)
 if(axis==='z')o.rotation.x=PI/2
 if(axis==='x')o.rotation.z=PI/2
 return o
}
function sign(x,y,z,w,h,str,bg,fg,rot=0){
 let t=document.createElement('canvas');t.width=512;t.height=128
 let g=t.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.fillStyle=fg;g.font='bold 82px Arial';g.textAlign='center';g.fillText(str,256,92,470)
 for(let i=0;i<3500;i++){g.fillStyle='rgba(45,33,19,.18)';g.fillRect(rand(0,512),rand(0,128),rand(1,4),2)}
 const map=new T.CanvasTexture(t);map.colorSpace=T.SRGBColorSpace
 mesh(yard,plane,new T.MeshStandardMaterial({map}),x,y,z,w,h,1).rotation.y=rot
}
panel(0,-.18,0,54,.36,54,asphalt)
for(const s of [-1,1]){
 for(let k=-3;k<=3;k++){
  panel(k*6,1.85,s*20,5.99,3.7,.48,concrete,true)
  panel(s*20,1.85,k*6,.48,3.7,5.99,concrete,true)
  for(const side of [0,1]){
   const x=side?s*20:k*6+3,z=side?k*6+3:s*20
   panel(x,2.3,z,.38,4.65,.38,metal)
   for(let h=4;h<4.6;h+=.25)panel(x-(side?0:3),h,z-(side?3:0),side?.025:6,.025,side?6:.025,colorSteel)
  }
 }
 for(let x of [-12,-2.8,2.8,12]){
  for(let z=-17;z<19;z+=4)panel(x,.008,z,.116,.014,3.35,0xcf9746)
 }
 for(let k=-2;k<=2;k++){
  const h=9+2*sin(k*7+s),x=k*11,z=s*26
  panel(x,h/2,z,10,h,8,metal)
  for(let j=-4;j<5;j++){
   panel(x+j,h-2,z-s*4.02,.91,1.52,.055,j%4?0x334555:0x99784c)
   panel(x+j,h-2,z-s*4.09,.05,1.54,.05,colorSteel)
  }
  panel(x,h,z,10.5,.35,8.4,colorSteel)
 }
}
for(let i=0;i<7;i++){
 const x=-16+i*5,z=-36-i%3*3,h=17+i%3*3
 tube(yard,x,h/2,z,1.16,h,concrete)
 for(let j=0;j<4;j++)tube(yard,x,h-j*1.44,z,1.18,.68,j%2?0xefe5cd:0xb33c28)
}
for(const s of [-1,1]){
 const x=s*14,z=s*15
 for(const k of [-1,1])panel(x+k,6,z,.3,12,.35,metal)
 for(let k=0;k<6;k++)panel(x,k*2+1,z,2.76,.16,.2,orange,false,k%2?.79:-.79)
 panel(x-s*6,12,z,20,.48,1.16,orange)
 for(let i=-3;i<=15;i++)panel(x-s*i,12.8,z,.18,1.3,.15,orange,false,i%2?.76:-.76)
 panel(x-s*6,13.39,z,20,.15,.46,orange)
 panel(x-s*12,9,z,.05,6,.05,colorSteel)
 panel(x-s*12,6,z,.38,.66,.38,orange)
}
function container(x,z,tint,num,y=0){
 const m=surface(rust,rustN,tint,.67,.21)
 panel(x,y+1.55,z,6,3.1,2.84,m,true)
 for(const s of [-1,1]){
  for(let i=-14;i<=14;i++)panel(x+i*.2,y+1.53,z+s*1.44,.09,2.89,.087,m)
  for(let k of [.09,3.01])panel(x,y+k,z+s*1.465,6.05,.16,.14,colorSteel)
  for(let k of [-1.15,-.33,.33,1.15]){
   panel(x+s*3.04,y+1.55,z+k,.066,2.95,.068,0x878176)
   for(let l of [.45,2.6])panel(x+s*3.06,y+l,z+k,.08,.1,.2,metal)
  }
  sign(x+1.7*s,y+2.36,z+s*1.507,1.8,.51,'PX  '+num,'#263333','#e8daba',s<0?PI:0)
  panel(x-2.43*s,y+2.25,z+s*1.51,.36,.41,.018,orange)
 }
}
for(const [x,z,i] of containers){
 const colors=[0x5488a6,0xd15130,0x9eaa85]
 container(x,z,colors[i],100+x)
 if(Math.abs(z)>14||x===-11)container(x,z,colors[(i+1)%3],30-z,3.12)
}
for(const [x,z] of dividers){
 panel(x,.67,z,3,1.34,1,concrete,true)
 for(let j=-4;j<=4;j++)for(const s of [-1,1])panel(x+j*.32,1,z+.506*s,.16,.54,.012,j%2?0xeeb550:0x27292b,false,.32)
}
const lamp=new T.MeshBasicMaterial({color:0xffedc4})
for(const x of [-16,16])for(const z of [-11,11]){
 tube(yard,x,5,z,.11,10,colorSteel)
 panel(x,10,z,2,.95,.25,metal)
 for(let i=-2;i<=2;i++)for(const j of [-1,1])panel(x+i*.36,10+j*.2,z+.13,.29,.3,.05,lamp)
}
sign(0,2,-19.72,6,1.8,'DEPOT  07','#283439','#f2cf89')
// Recessed drains, service covers and tyre scuffs on the concrete apron.
for(const x of [-17.5,17.5])for(let z=-16;z<=16;z+=8){
 panel(x,.012,z,.64,.024,2.25,metal)
 for(let n=-6;n<=6;n++)panel(x,.028,z+n*.16,.48,.01,.08,0x202528)
}
for(const x of [-2,2,12])for(const s of [-1,1])
 panel(x+s*.72,.004,0,.29,.007,33,surface(road,roadN,0x777777,.92))
batch(yard)
const square=node(scene),boards=[]
const colors=[0x19dab6,0xffb336,0xff7860,0x769bff]
function board(x,y,z,w,h){
 const c=document.createElement('canvas');c.width=512;c.height=176
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4
 const obj=mesh(square,plane,new T.MeshBasicMaterial({map:tex,toneMapped:false}),x,y,z,w,h,1)
 let last=''
 return (top,bottom,color)=>{
 if(last===top+bottom)return
 last=top+bottom
 const g=c.getContext('2d')
 const bevel=g.createLinearGradient(0,0,0,176)
 bevel.addColorStop(0,'#43525a');bevel.addColorStop(.45,'#172430');bevel.addColorStop(1,'#091318')
 g.fillStyle=bevel;g.fillRect(0,0,512,176)
 g.fillStyle=color;g.fillRect(8,5,496,6)
 for(const x of [18,494]){
  g.fillRect(x-4,44,8,88)
  for(const y of [23,154]){
   g.beginPath();g.arc(x,y,5,0,2*PI);g.fill()
  }
 }
 g.textAlign='center';g.font='900 59px sans-serif';g.fillText(top,256,69)
 g.fillStyle='white';g.font='900 62px sans-serif';g.fillText(bottom,256,143);tex.needsUpdate=true
 }
}

const plaza=airfield({square,node,mesh,cube,egg,plane,batch,loader,road,roadN,rust,rustN,surface,board:(...args)=>boards.push(board(...args)),pads,colors})
square.visible=false


const motes=new T.BufferGeometry()
motes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:540},(_,i)=>i%3===1?rand(.3,6):rand(-20,20)),3))
const dust=node(scene,0,0,0,new T.Points(motes,new T.PointsMaterial({color:0xffd49a,size:.037,transparent:true,opacity:.7,depthWrite:false})))

const alloy=(color,metalness=.72,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness})
const black=alloy(0x414549),steel=alloy(0x626565),sand=alloy(0xb69471,.48,.55),rubber=alloy(0x151616,.04,.82),brass=alloy(0xe7ae52)
const wear=document.createElement('canvas');wear.width=wear.height=256
const wc=wear.getContext('2d')
wc.fillStyle='#d7d4cf';wc.fillRect(0,0,256,256)
for(let i=0;i<46000;i++){
 wc.fillStyle=Math.random()<.5?'#50423632':'#ffffff80'
 wc.fillRect(rand(0,256),rand(0,256),i%90===0?rand(2,23):1,1)
}
const grain=new T.CanvasTexture(wear)
for(let m of [sand,black,steel,rubber]){m.map=grain;m.roughnessMap=grain;m.envMapIntensity=1.62}
const rifle=node(cam),red=new T.MeshBasicMaterial({color:0xff3405,toneMapped:false})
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
egg(rifle,red,0,.195,.012,.005,.005,.005)
const carried=rifle.clone();batch(carried);carried.traverse(o=>o.castShadow=false)
// padded shooting gloves and cuffs
for(const [s,x,z] of [[-1,-.079,-.49],[1,.07,.123]]){
 egg(rifle,rubber,x,-.125,z,.174,.175,.213)
 for(let j=0;j<4;j++)egg(rifle,black,x*.74,-.079,z+.078-j*.05,.113,.126,.059)
 const sleeve=tube(rifle,x+s*.087,-.26,z+.102,.106,.34,sand)
 sleeve.rotation.z=.72*s;sleeve.rotation.x=-.64
}
batch(rifle);rifle.traverse(o=>o.castShadow=false)
chick.add(carried);carried.position.set(-.53,.8,.57);carried.rotation.y=PI;carried.scale.setScalar(1.45)
const flash=node(scene,0,0,0,new T.PointLight(0xffa63b,0,4))
const fireMat=new T.MeshBasicMaterial({color:0xffd681,toneMapped:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
const plume=node(scene)
for(let i=0;i<6;i++)egg(plume,fireMat,0,0,0,.022,.18,.26).rotation.z=i*PI/3
const halo=document.createElement('canvas');halo.width=halo.height=256
const gc=halo.getContext('2d'),gl=gc.createRadialGradient(128,128,0,128,128,128)
for(const [k,a] of [[0,1],[.046,.87],[.1,.44],[.26,.17],[.6,.05],[1,0]])gl.addColorStop(k,'rgba(255,255,255,'+a+')')
gc.fillStyle=gl;gc.fillRect(0,0,256,256)
const glare=new T.CanvasTexture(halo)
function glow(p,x,y,z,c,w,h){
 const obj=node(p,x,y,z,new T.Sprite(new T.SpriteMaterial({map:glare,color:c,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false})))
 obj.scale.set(w,h,1)
}
glow(yard,-15,13,-21,0xffb054,39,39)
glow(yard,-15,13,-21,0xffeed4,9,9)
glow(plume,0,0,0,0xffaa44,1.4,1.4)
const drone=new T.Group
cube(drone,black,0,0,0,.79,.41,.56)
cube(drone,sand,0,.18,0,.84,.16,.64)
tube(drone,0,0,.31,.176,.18,steel,'z')
tube(drone,0,0,.406,.123,.024,red,'z')
for(let s of [-1,1]){
 cube(drone,red,s*.291,.02,.285,.146,.045,.028)
 for(let k of [-1,1]){
  cube(drone,black,s*.53,.1,k*.23,.55,.082,.092).rotation.y=-s*k*.4
  tube(drone,s*.78,.135,k*.32,.124,.204,steel)
  tube(drone,s*.78,.248,k*.32,.324,.015,new T.MeshBasicMaterial({color:0x333333,transparent:true,opacity:.34}))
 }
}
batch(drone);glow(drone,0,0,.43,0xff3609,1.84,.82);drone.traverse(o=>o.castShadow=false)
const shell=tube(new T.Group,0,0,0,.012,.054,brass)
const beam=egg(new T.Group,fireMat,0,0,0,.024,.024,1)
const hostile=new T.MeshBasicMaterial({color:0xff4a12,toneMapped:false})
const ray=new T.Ray,point=new V,sphere=new T.Sphere
function barrier(p,d,max){
 ray.set(p,d)
 for(const b of walls)if(ray.intersectBox(b,point))max=Math.min(max,p.distanceTo(point))
 return max
}
function blocked(p,radius=.53){return walls.some(b=>b.distanceToPoint(p)<radius)}

const pointer=document.createElement("div")
pointer.style.cssText='position:fixed;color:#fff9e2;text-shadow:0 2px 5px #8d342d;font-size:36px;transform:translate(-50%,-50%);pointer-events:none'
pointer.textContent='➤';$('play').append(pointer)
function bearing(){
 let angle=4,visible=false
 for(const e of enemies){
  const p=e.position.clone().project(cam)
  if(p.z<1&&p.z>-1&&Math.abs(p.x)<.92&&Math.abs(p.y)<.9)visible=true
  const a=Math.atan2(e.position.x-pos.x,pos.z-e.position.z)+yaw
  const delta=Math.atan2(sin(a),cos(a))
  if(Math.abs(delta)<Math.abs(angle))angle=delta
 }
 pointer.hidden=visible||!enemies.length
 pointer.style.left=angle>0?'90%':'10%';pointer.style.top='44%'
 pointer.style.transform='translate(-50%,-50%) scaleX('+(angle>0?1:-1)+')'
}
const enemies=[],shots=[],fx=[],keys=new Set,look=new Map
let state='intro',fps=true,score=0,hp=5,yaw=0,pitch=-.09,vy=0,time=0,phase=0,last=0,cool=0,immune=0,fire=false,stick=null,mx=0,my=0,portrait=false,elapsed=0,ac
function resize(){
 portrait=innerWidth<innerHeight;cam.aspect=innerWidth/innerHeight
 r.setPixelRatio(Math.min(devicePixelRatio,1.6,1600/Math.max(innerWidth,innerHeight)))
 r.setSize(innerWidth,innerHeight,false)
 cam.fov=state==='intro'?37:portrait?78:63;cam.updateProjectionMatrix()

}
window.onresize=resize;resize()

let ammo=30,reloadTime=0,recoil=0,zoom=0,aiming=false,blast=0,hit=0,noise
// Decode once. A separate source per trigger lets consecutive shots overlap.
const buffers=new Map()
const shotsFX=Array.from('abcdef',c=>'shot-'+c+'.wav')
const decoder=new OfflineAudioContext(1,1,48000)
for(const name of [...shotsFX,'waraji-steps.mp3','physical-impacts.mp3','reload.mp3']){
 fetch('./audio/sfx/'+name).then(r=>r.arrayBuffer()).then(bytes=>decoder.decodeAudioData(bytes))
 .then(b=>buffers.set(name,b)).catch(e=>console.warn(name,e))
}
function enableAudio(){
 if(!ac&&window.AudioContext)ac=new AudioContext()
 if(ac&&ac.state!=='running')ac.resume().catch(()=>{})
}
for(const event of ['pointerdown','pointerup','keydown'])window.addEventListener(event,enableAudio,true)
function playSample(name,volume,offset=0,length=Infinity,pan=0){
 const b=buffers.get(name)
 if(!ac||!b||volume<.001)return
 const src=ac.createBufferSource(),gain=ac.createGain(),now=ac.currentTime
 const duration=Math.min(b.duration-offset,length)
 if(duration<=0)return
 src.buffer=b
 gain.gain.setValueAtTime(volume,now)
 gain.gain.setValueAtTime(volume,now+Math.max(0,duration-.022))
 gain.gain.linearRampToValueAtTime(0,now+duration)
 src.connect(gain)
 if(pan&&ac.createStereoPanner){
  const stereo=ac.createStereoPanner();stereo.pan.value=pan;gain.connect(stereo).connect(ac.destination)
 }else gain.connect(ac.destination)
 src.start(now,offset,duration)
}
function gunSound(volume,pan=0){
 const name=shotsFX[Math.floor(Math.random()*shotsFX.length)]
 if(buffers.has(name))playSample(name,volume,0,Infinity,pan)
 else sound(volume*.7,6400,.28)
}
function spatial(source,range){
 const delta=source.clone().sub(cam.position)
 const distance=delta.length()
 if(distance>=range||!distance)return [0,0]
 delta.normalize()
 const muffled=!inSquare()&&barrier(cam.position,delta,distance)<distance-.05
 const right=new V(1,0,0).applyQuaternion(cam.quaternion)
 return [(1-distance/range)**1.5*(muffled?.34:1),clamp(delta.dot(right),-1,1)]
}
const steps=[0,.294,.565,.847,1.127,1.418]
function footstep(actor,from,to,pose,grounded){
 const distance=Math.hypot(to.x-from.x,to.z-from.z)
 if(!grounded||pose===.5||distance>1){actor.travel=0;return}
 actor.travel=(actor.travel||0)+distance
 if(actor.travel<1.27)return
 actor.travel%=1.27
 const [level,pan]=actor===chick?[.56,0]:spatial(actor.position,19)
 const index=actor.stepIndex||0
 actor.stepIndex=(index+1)%steps.length
 playSample('waraji-steps.mp3',level*(pose<1?.23:.72),steps[index],.225,pan)
}
const quill=new T.Shape()
quill.moveTo(-.012,-.22)
quill.lineTo(.01,-.14)
quill.bezierCurveTo(-.12,-.04,-.06,.14,.095,.23)
quill.quadraticCurveTo(.14,.09,.079,.03)
quill.lineTo(.034,.02)
quill.lineTo(.075,.009)
quill.quadraticCurveTo(.065,-.104,.025,-.14)
quill.lineTo(.003,-.22)
const featherGeo=new T.ShapeGeometry(quill,6)
const featherMats=[0xfffaf2,0xffca33,0xffec96].map(color=>new T.MeshBasicMaterial({color,side:T.DoubleSide,toneMapped:false}))
function featherBurst(target,id=shop.wear[1]){
 if(id===dragonId)return incinerate(scene,target)
 const center=target.position
 const {geo,mats}=particleKit(id)
 for(let i=0;i<28;i++){
  const a=i*2.4,s=rand(2.8,8)
  const f=i<5?new T.Mesh(featherGeo,featherMats[i%3]):new T.Mesh(geo,mats[i%3])
  f.position.copy(center)
  f.v=new V(sin(a)*s,rand(1.6,7),cos(a)*s)
  if([5,12,15].includes(id))f.v.set(7*sin(a),2,7*cos(a))
  if([9,10,11].includes(id))f.v.set(sin(a)*3,rand(4,11),cos(a)*3)
  f.life=rand(.92,1.42);f.twist=rand(2,7);f.size=rand(.6,1.25)
  f.rotation.set(a,a*.3,a*.6)
  scene.add(f);fx.push(f)
 }
}
function celebrate(){
 const tag=$('koBanner')
 const [,base,accent,symbol]=weapons[shop.wear[1]]
 tag.style.color='#'+accent
 Array.from(tag.children).forEach((el,j)=>{
  el.textContent=j%3===0&&symbol?symbol:'✦'
  el.style.color='#'+(j%2?base:accent)
 })
 tag.getAnimations({subtree:true}).forEach(a=>a.cancel())
 tag.animate([
  {opacity:0,transform:'scale(.4) rotate(-12deg)'},
  {opacity:1,transform:'scale(1.15) rotate(-4deg)',offset:.13},
  {opacity:1,transform:'scale(1) rotate(-4deg)',offset:.28},
  {opacity:1,transform:'translateY(-6px) rotate(-4deg)',offset:.76},
  {opacity:0,transform:'translateY(-25px) rotate(-4deg)'}
 ],{duration:1100})
 for(let i=0;i<12;i++){
  const star=tag.children[i],a=i*PI/6
  const x=cos(a)*63,y=sin(a)*104
  star.animate([{opacity:0,transform:'scale(0)'},{opacity:1,offset:.24},{opacity:0,transform:'translate('+x+'px,'+y*.56+'px) rotate(150deg) scale(1.4)'}],{duration:650,delay:i%4*64})
 }
}
for(let i=0;i<12;i++){
 const star=document.createElement('span')
 star.textContent='✦'
 star.style.left=50+cos(i*PI/6)*50+'%'
 star.style.top=30+sin(i*PI/6)*48+'%'
 $('koBanner').append(star)
}
function confirmHit(ko){
 if(ko){celebrate();const coins=shop.ko(online);if(zombies)earned+=coins}
 hit=ko?.43:.22
 const marker=$('hit')
 marker.hidden=false
 marker.textContent=ko?'KO':'HIT'
 marker.classList.toggle('ko',ko)
 marker.getAnimations().forEach(a=>a.cancel())
 marker.animate([{scale:1.38},{scale:1}],{duration:110})
 playSample('physical-impacts.mp3',.88,ko?.432:0,ko?.36:.23)
}

function sound(vol,f,life){
 if(!ac)return
 if(!noise){
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
  const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand(-1,1)
 }
 const t=ac.currentTime
 for(const delay of [0,.115]){
  const n=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
  n.buffer=noise;filter.frequency.setValueAtTime(f,t+delay);filter.frequency.exponentialRampToValueAtTime(170,t+delay+life*.65)
  gain.gain.setValueAtTime(vol*(delay?.15:1),t+delay);gain.gain.exponentialRampToValueAtTime(.0001,t+delay+life)
  n.connect(filter).connect(gain).connect(ac.destination);n.start(t+delay);n.stop(t+delay+life)
 }
}

let watch=0,clock='',myId=0
let online=false,stage='',connection,life=0,lastSent=0,playerCount=0
let running=false,crouch=false,slide=0,slideDelay=0,lowPose=1
const momentum=new V(),others=new Map()

const counter=$('counter')
counter.onclick=()=>{
 $('openShop').click()
 $(plaza.shopAt(pos)==='gun'?'gunTab':'eggTab').click()
}
const inSquare=()=>online&&stage==='lobby'
function send(m){connection?.send({...m,life})}
function removePlayer(id){
 const o=others.get(id)
 o.tag.remove();remove(o,enemies);others.delete(id)
}
function spectate(id){
 watch=id;controlsOff();$('net').className=id===-1?'results':id?'live':''
 $('play').classList.toggle('watch',!!id)
 $('view').hidden=!!id;under.visible=!id
 $('hurt').style.opacity=0;pointer.hidden=true
}
const shop=atelier({chick,rifle,carried,sand,steel,black,scene,stop:controlsOff,pop:()=>{
 if(!ac)return
 sound(.39,4700,.18)
 const osc=ac.createOscillator(),level=ac.createGain(),t=ac.currentTime
 osc.frequency.setValueAtTime(170,t);osc.frequency.exponentialRampToValueAtTime(940,t+.097)
 level.gain.setValueAtTime(.17,t);level.gain.exponentialRampToValueAtTime(.0001,t+.16)
 osc.connect(level).connect(ac.destination);osc.start();osc.stop(t+.18)
 }})
function layout(){
 $('openShop').hidden=!inSquare()
 if(!inSquare())shop.close()
 spectate(0)
 square.visible=inSquare();setWorld(zombies?arenaMap():0)
 if(!square.visible)plaza.occupied.fill(false)
 document.body.classList.toggle('bay',square.visible)
 sun.position.set(-21,square.visible?12:19,-16)
 hemi.groundColor.set(square.visible?0xd38e6d:0x896a61)
 hemi.intensity=square.visible?1.12:.86
 sun.shadow.needsUpdate=true
 carried.visible=!inSquare()
 for(const id of ['knife','fire','hp','ammo','ads','aim'])$(id).hidden=inSquare()
 $('roomActions').hidden=true
 $('pause').textContent=online?'退出':'Ⅱ'
 $('zombie').hidden=!inSquare()
 $('net').hidden=!online
 $('view').textContent=fps?'一人称 ⇄':'三人称 ⇄'
}
function leave(){
 connection?.close();connection=null
 for(const id of others.keys())removePlayer(id)
 online=false;stage='';life=0
 layout();menu('intro');pointer.hidden=true
}
function waiting(attempt=0){
 hangar.sync(null)
 if(team){abandonTeam();return}
 if(attempt && inSquare() && !life){
  $('netmsg').textContent='広場に再接続中（'+attempt+'回目）　移動・着せ替えはできます'
  return
 }
 life=0;stage='lobby'
 for(const id of others.keys())removePlayer(id)
 reset();fps=false;layout();pos.set(0,0,8);pitch=-.093
 $('netmsg').textContent=attempt?'広場に再接続中…':'広場に接続中…'
 $('score').textContent='PIYO OPS'
}
function createPlayer(id){
 const o=node(scene);o.sh=shadow(0,0,2.5,1.65);o.goal=new V()
 o.avatar=chick.clone();o.rig={};o.avatar.traverse(n=>{if(n.name)o.rig[n.name]=n});o.weapon=o.avatar.children[chick.children.indexOf(carried)];o.burst=0;o.avatar.visible=true;o.avatar.position.set(0,0,0);o.avatar.rotation.set(0,0,0)
 o.add(o.avatar);others.set(id,o)
 o.tag=document.createElement('b');o.tag.className='name';o.tag.textContent='PIYO '+id;document.body.append(o.tag)
 return o
}
// Two players meet on a plaza pad. The leader runs the wave simulation.
// Relay events: pose, hit, snapshot, KO, enemy shot, finish, acid, heal, equipment, gravity well.
let team=null,lastTeam=false,finishMap=0
const guest=()=>team&&!team.host
const arenaMap=()=>team?.map??hangar.data.map
const transmit=(...packet)=>send({type:'duo',packet})
function beginTeam(m){
 hangar.sync(null)
 for(const id of others.keys())removePlayer(id)
 online=false;stage='';zombies=true;fps=false
 team={...m,last:0,seq:0,finished:false}
 launch()
 const o=createPlayer(m.mate)
 shop.apply(o.avatar,m.wear)
 o.tag.textContent='✚ PIYO '+m.mate
 o.alive=true;o.pitch=o.load=0
 team.friend=o
 if(!team.host)transmit(8,equipment)
 pos.x=m.host?-.78:.78
 o.goal.set(-pos.x,1.06,pos.z)
 o.position.copy(o.goal)
 $('pause').textContent='退出'
}
function endTeam(){
 if(!team)return
 const o=team.friend
 o.tag.remove();o.removeFromParent();o.sh.removeFromParent()
 others.delete(team.mate)
 connection?.close();connection=null;team=null;life=0
}
function abandonTeam(){
 endTeam();prep('協力戦を終了しました')
}
function teamTick(dt){
 const now=performance.now()
 if(now-team.last>=65){
  team.last=now
  transmit(0,...pos.toArray(),yaw,pitch,lowPose,blast>0||team.shot?1:0,slice)
  team.shot=false
  if(team.host){
   const rows=[]
   for(const e of enemies){
    if(!e.syncId)e.syncId=++team.seq
    const type=e.giant?10:e.king?9:e.duck?8:e.typeId??(e.gunner?6:5)
    const p=e.position
    rows.push(e.syncId,type,Math.round(p.x*100),Math.round(p.y*100),Math.round(p.z*100),
      Math.round(e.rotation.y*100),e.hp,e.maxHp||0,e.giant?Math.round((e.charge||0)*100):+e.children[3].visible,Math.round((e.giant?e.phase:e.children[0].position.y)*100))
   }
   transmit(2,hp,wave,Math.round(rest*100),...rows)
  }
 }
 if(guest())for(const e of enemies){
  e.position.lerp(e.goal,1-Math.exp(-22*dt))
  e.sh.position.set(e.position.x,.018,e.position.z)
  if(!e.giant)for(let j=1;j<3;j++)e.children[j].position.z=.09+.15*sin(time*10+j*PI)
 }
}
function snapshot(a){
 if(a[0]<hp){immune=.45;sound(.3,420,.25)}
 hp=a[0]
 if(wave!==a[1]){
  wave=a[1];ammo=magazine();reloadTime=0
  wipeAcid()
  if(limit===5&&wave===5)openCrater()
  banner('WAVE '+wave)
 }
 rest=a[2]/100
 const seen=new Set()
 for(let j=3;j<a.length;j+=10){
  const [id,type,x,y,z,angle,life,maxHp,warn,bob]=a.slice(j,j+10)
  if(!Number.isInteger(type)||type<0||type>10||type===7)continue
  seen.add(id)
  let e=enemies.find(o=>o.syncId===id)
  if(!e){
   if(type===10)e=spawnGiant()
   else if(type<=4)e=spawnAnimal(type,x/100,z/100)
   else{
    if(type>=8)bigDuck??=duckModel({T,node,egg,cube,batch,glow})
    e=(type>=8?bigDuck:zombieTypes[type-5]).clone()
    e.king=type===9;e.duck=type>=8
    if(e.king)e.scale.setScalar(1.28)
    e.sh=shadow(x/100,z/100,e.duck?2.8:1.5,e.duck?2.2:1)
    scene.add(e);enemies.push(e)
   }
   e.position.set(x/100,y/100,z/100);e.syncId=id;e.goal=new V()
  }
  e.goal.set(x/100,y/100,z/100);e.rotation.y=angle/100
  e.hp=life;e.maxHp=maxHp;if(e.giant){poseGiant(e,bob/100,warn/100);continue}e.children[3].visible=!!warn;e.children[0].position.y=bob/100
 }
 for(const e of [...enemies])if(!seen.has(e.syncId))remove(e,enemies)
 hud()
}
function teamReceive([event,...a]){
 const o=team.friend
 if(event===10&&guest())rumble(.043)
 else if(event===11&&guest()&&shocks.length<3)burstGround(...a)
 else if(event===12&&team.host&&a[0]>lastShock&&a[0]<=impactId){
  lastShock=a[0]
  const giant=enemies.find(e=>e.giant)
  if(giant)wound(hard?28:19,giant.position)
 }
 else if(event===0){
  o.goal.set(a[0],a[1]+1.06*a[5],a[2]);o.rotation.y=a[3]+PI;o.pitch=a[4]
  o.avatar.scale.y=a[5];o.avatar.position.y=-1.06*a[5];o.slice=a[7]
  if(a[6]){o.burst=.12;const [level,pan]=spatial(o.position,42);gunSound(level*.43,pan)}
 }else if(event===1&&team.host){
  const e=enemies.find(e=>e.syncId===a[0])
  if(e){
   if(a[4])e.chill=a[4]
   if(a[3]){if(!e.poison)e.nextPoison=.65;e.poison=2}
   damageEnemy(e,a[1],!!a[2],true)
  }
 }else if(event===2&&guest())snapshot(a)
 else if(event===3&&guest()){
  const e=enemies.find(e=>e.syncId===a[0])
  if(e){featherBurst(e);remove(e,enemies)}
  score++;topCombo=Math.max(topCombo,a[3]);earned+=shop.ko(false)
  grantLoot(a[1],a[2]===4)
  if(a[2]===4){for(const o of [...shots])if(o.enemy)remove(o,shots);wipeAcid();banner('WAVE '+wave+' 突破')}
  hud()
 }else if(event===4&&guest())shoot(new V(...a.slice(0,3)),new V(...a.slice(3,6)),true,a[6])
 else if(event===5&&guest()){hp=a[0];team.elapsed=a[1];team.finished=true}
 else if(event===6&&guest())puddle(new V(a[0],0,a[1]))
 else if(event===7&&team.host&&hp)hp=Math.min(100,hp+a[0])
 else if(event===8&&team.host&&team.gear===undefined)team.gear=a[0]
 else if(event===9&&team.host)team.well={at:new V(...a),life:1.35}
}

function receive(m){
 if(team){
  if(m.type==='duo'&&state==='play')teamReceive(m.packet)
  if(m.type==='duoEnd'&&!team.finished)abandonTeam()
  return
 }
 if(m.type==='duoStart'&&inSquare()){beginTeam(m);return}
 if(!online)return
 if(m.type==='slash'){const o=others.get(m.by);if(o)o.slice=.4;return}
 if(m.type==='beam'&&stage==='fight'){shoot(new V(...m.from),new V(...m.dir),true)
 const o=others.get(m.by);if(o)o.burst=.12
 const [level,pan]=spatial(new V(...m.from),42)
 gunSound(level*.48,pan)
 return}
 if(m.type==='hit'){if(stage==='fight'&&!watch)confirmHit(m.ko);return}
 if(m.type!=='world')return
 const me=m.players.find(p=>p.id===m.me)
 if(!me)return
 playerCount=m.players.length;myId=m.me
 clock=Math.floor(m.left/60)+':'+String(m.left%60).padStart(2,'0')
 if(life!==me.life){
 const next=m.match?'fight':'lobby'
 if(next!==stage||!life){
 for(const id of others.keys())removePlayer(id)
 stage=next;controlsOff();reset()
 if(inSquare())fps=false
 layout()
  }else{slice=slashDelay=0;ammo=30;reloadTime=vy=slide=zoom=hit=blast=0;lowPose=chick.scale.y=1;crouch=aiming=false;controlsOff()}
 chick.rotation.y=me.yaw+PI
 life=me.life;pos.fromArray(me.xyz);yaw=me.yaw;pitch=inSquare()?-.093:-.035
 }
 if(hp>me.hp){immune=.35;sound(.5,650,.3)}
 hp=me.hp;score=me.kills
 if(m.result&&stage!=='result'){if(m.left===0)shop.complete();stage='result'}
 const target=m.result?-1:me.killer
 if(watch!==target)spectate(target)
 for(const id of others.keys())if(!m.players.some(p=>p.id===id))removePlayer(id)
 for(const p of m.players){
 if(p.id===me.id)continue
 let o=others.get(p.id)
 if(!o){
 o=createPlayer(p.id);enemies.push(o)
 }
 if(o.alive&&p.hp===0&&o.life===p.life)featherBurst(o,p.knockoutKit||0)
 const wear=p.wear||[0,0]
 if(o.styleId!==wear.join('-')){shop.apply(o.avatar,wear);o.styleId=wear.join('-')}
 o.alive=p.hp>0;o.visible=o.sh.visible=o.alive
 if(p.load>0&&!o.load&&o.life===p.life){
 const [level,pan]=spatial(o.position,14)
 playSample('reload.mp3',level*.5,0,Infinity,pan)
 }
 o.pitch=p.pitch;o.load=p.load
 o.goal.fromArray(p.xyz);o.goal.y+=1.06*p.low;if(o.life!==p.life)o.position.copy(o.goal)
 o.avatar.position.y=-1.06*p.low;o.avatar.scale.y=p.low
 o.rotation.y=p.yaw+PI
 o.life=p.life
 }
 hud()
 if(!inSquare()){
 $('netmsg').textContent=m.result?('RESULT　/　YOU  '+myId+'\n'+m.result):watch?('PIYO '+watch+'　'+(others.get(watch)?.alive?'LIVE':'観戦終了')+'　復活まで '+me.wait+' 秒'):''
 return
 }
 pairButton.disabled=m.coopVersion!==2
 pairButton.textContent=pairButton.disabled?'協力サーバー更新待ち':'ゾンビ協力'
 const staging=m.rooms.find(room=>room.prep&&room.ids.includes(me.id))
 if(staging&&!$('garage').open){controlsOff();slide=0;shop.close()}
 hangar.sync(staging,myId,send,()=>{hangar.sync(null);leave();enter()})
 let text='光る枠でゾンビ協力・対戦を選択  •  PIYO '+me.id
 $('roomActions').hidden=true
 m.rooms.forEach((room,i)=>{
 const count=room.ids.length
 plaza.occupied[i]=count>0
 const label=room.seconds?room.seconds+' 秒':room.limit?count+' / '+room.limit+' 人':count?'設定中':'空き'
 boards[i](room.coop?'CO-OP  0'+(i+1):'ROOM  0'+(i+1),room.coop?count+' / 2':label,'#'+colors[i].toString(16))
 if(room.ids.includes(me.id)){
 const choose=!room.limit&&room.ids[0]===me.id
 $('roomActions').hidden=!choose
 text=choose?'協力モードまたは対戦人数を選択':room.coop?'ゾンビ協力　'+worlds[room.coop.map][0]+'　'+(room.coop.hard?'HARD':'NORMAL')+' '+(room.coop.limit||'∞')+'波　'+(room.seconds?room.seconds+'秒':count+'/2'):room.seconds?'転送まで '+room.seconds+' 秒':label+'　エリアを出ると退出'
 }else if(i===padAt(me.xyz))text=room.limit?'満員です':'定員を設定中'
 })
 $('netmsg').textContent=text
}
function networkTick(dt){
 const now=performance.now()
 if(!team&&life&&now-lastSent>=45){send({type:'move',duoReady:2,wear:shop.wear.slice(0,2),hat:shop.wear[2],xyz:pos.toArray(),yaw:inSquare()?chick.rotation.y-PI:yaw,pitch,load:reloadTime,low:lowPose});lastSent=now}
 for(const o of others.values()){
 o.slice=Math.max(0,(o.slice||0)-dt);swing(o.weapon,o.slice)
 o.burst=Math.max(0,o.burst-dt)
 o.weapon.rotation.x=o.pitch-.95*o.burst+.5*sin(PI*o.load/1.48)
 const stride=Math.min(1,o.position.distanceTo(o.goal)*5)
 const cycle=time*14
 for(let i=0;i<2;i++){
 const step=sin(cycle+PI*i)
 const foot=o.rig['foot'+i]
 foot.position.y=.069+Math.max(0,step)*stride*.15
 foot.position.z=.103+cos(cycle+PI*i)*stride*.15
 foot.rotation.x=-step*.44*stride
 o.rig['eye'+i].scale.y=clamp(Math.abs(time%3.27-2.8)*12,.055,1)
 o.rig['wing'+i].rotation.z=(2*i-1)*(-.36+.14*sin(time*4)+stride*.27)
 }
 o.rig.body.position.y=.023*sin(time*3)+stride*.075*Math.abs(sin(cycle))
 o.rig.body.rotation.x=o.avatar.scale.y===.5?-.43:.14*stride
 o.rig.head.rotation.x=-.28*o.pitch
 poseMonkey(o.rig,time,stride)
 const before=o.position.clone()
 o.position.lerp(o.goal,1-Math.exp(-25*dt))
 footstep(o,before,o.position,o.avatar.scale.y,o.alive&&o.goal.y-1.06*o.avatar.scale.y<.02)
 o.sh.position.set(o.position.x,.018,o.position.z)
 const p=o.position.clone();p.y+=1.4
 const dir=p.clone().sub(cam.position),len=dir.length()
 const hidden=!inSquare()&&barrier(cam.position,dir.normalize(),len)<len
 p.project(cam)
 o.tag.hidden=!!watch||!o.alive||hidden||p.z>1||p.z< -1||Math.abs(p.x)>1||Math.abs(p.y)>1
 o.tag.style.left=(50+p.x*50)+'%';o.tag.style.top=(50-p.y*50)+'%'
 }
}
function enter(){
 zombies=false;online=true;waiting();menu('play')
 connection=connect(receive,waiting)
}
$('lobby').onclick=enter
$('coopLobby').onclick=e=>{e.stopPropagation();$('garage').close();enter()}
const pairButton=document.createElement('button')
pairButton.textContent='ゾンビ協力'
pairButton.style.color='#caff70'
pairButton.onclick=()=>send({type:'coop',version:2,map:hangar.data.map,limit:hangar.data.limit,hard:hangar.data.hard})
$('roomActions').append(pairButton)
for(const size of sizes){
 const button=document.createElement('button');button.textContent=size+'人'
 button.onclick=()=>send({type:'size',size})
 $('roomActions').append(button)
}
function duck(){
 if(watch||state!=='play'||slide>0)return
 if(crouch){crouch=false;return}
 if(pos.y===0&&slideDelay<=0&&running&&!aiming){
 slide=.68;slideDelay=1.12;crouch=true;momentum.normalize()
 }else crouch=!crouch
}
$('duck').onpointerdown=duck
let zombies=false,wave=0,earned=0,rest=0,route,zombieTypes
let scrap=0,hard=false,drops=[],bigDuck,finalTime=0
function resultLine(title){
 return (hard?'HARD　':'')+title+'　'+score+' KO　⚙ +'+scrap+'　◈ +'+earned+
  (drops.length?'　獲得：'+drops.map(i=>machines[i][0]).join('・'):'')
}
const maps=[{group:yard,walls}]
const hangar=garage($,()=>{zombies=true;fps=false;launch()},(id,boost)=>results.item(id,boost))
const preview=skillPreview({T,node,cube,egg,tube,batch,glow,chick},hangar.data)
$('inspect').onclick=()=>preview.open()
const buddy=support({T,scene,node,cube,egg,tube,barrier,blocked,damageEnemy,enemies,sound,
 pull:q=>{if(guest())transmit(9,...q.toArray())},
 heal:n=>{if(guest()){transmit(7,n);return}hp=Math.min(100,hp+n);hud()}})
const results=debrief({renderer:r,chick,hangar,buddy,audio:()=>ac,
 back:()=>prep(resultLine(hp?'全ウェーブ突破！':'再挑戦しよう！')),
 retry:()=>{if(lastTeam){zombies=false;enter()}else{fps=false;launch()}}})
function setWorld(id){
 if(id===5)maps[id]??=crater({T,node,cube,egg,glow,batch,scene,asphalt,metal,concrete})
 if(!maps[id])maps[id]=buildWorld(id,{T,node,cube,mesh,plane,batch,scene,asphalt,metal,concrete})
 maps.forEach(({group},i)=>group.visible=!inSquare()&&i===id)
 if(walls!==maps[id].walls){walls=maps[id].walls;route=null}
 sun.shadow.needsUpdate=true
}
function prep(result=''){
 if(online)leave()
 wipeAcid();$('hurtDir').hidden=true
 zombies=false;setWorld(0);menu('intro')
 hard=false;hangar.open(result)
}

let slowKO=0,limit=10,equipment=-1,revived=false,found=[],combo=0,topCombo=0,lastKO=-10,heads=0
const species=new Map(),pools=[]
const acidRing=new T.RingGeometry(.91,1,32),acidFill=new T.CircleGeometry(1,32)
const acidEdge=new T.MeshBasicMaterial({color:0xbfff34,transparent:true,opacity:.87,depthWrite:false})
const acidMat=new T.MeshBasicMaterial({color:0x74d22c,transparent:true,opacity:.46,depthWrite:false})
function magazine(){return zombies?maxAmmo(equipment):30}
function puddle(p){
 if(team?.host)transmit(6,p.x,p.z)
 if(pools.length>=5)pools.shift().removeFromParent()
 const pool=node(scene,p.x,.028,p.z,new T.Mesh(acidFill,acidMat))
 pool.rotation.x=-PI/2;pool.add(new T.Mesh(acidRing,acidEdge))
 pool.life=4.5;pools.push(pool)
}
function wipeAcid(){
 quake=impactId=lastShock=0
 $('shockCue').hidden=true
 for(const s of shocks){s.ring.removeFromParent();ringPool.push(s.ring)}
 shocks.length=0
 for(const pool of pools)pool.removeFromParent()
 pools.length=0
}
function wound(amount,source){
 if(guest()||immune>0||!hp)return
 const vest=equipment===1||team?.gear===1
 const feather=equipment===4||team?.gear===4
 const hit=hurt(hp,vest?Math.round(amount*.75):amount,feather?4:-1,revived)
 hp=hit.hp;immune=hit.revived?2.5:.52
 if(hit.revived){revived=true;banner('復活の羽　HP +50')}
 const dir=source.clone().sub(pos).applyAxisAngle(up,-yaw)
 const el=$('hurtDir')
 el.hidden=false
 el.style.transform='translate(-50%,-50%) rotate('+Math.atan2(dir.x,-dir.z)+'rad)'
 el.getAnimations().forEach(a=>a.cancel())
 el.animate([{opacity:1},{opacity:0}],{duration:650,fill:'forwards'})
 sound(.38,420,.25);hud()
}
function banner(text){
 const el=$('streak')
 el.textContent=text
 el.getAnimations().forEach(a=>a.cancel())
 el.animate([{opacity:0,scale:1.3},{opacity:1,scale:1,offset:.14},{opacity:1,offset:.63},{opacity:0}],{duration:970})
}
function spawnAnimal(type,x,z){
 if(!species.has(type))species.set(type,creature({T,node,cube,egg,batch,glow},type))
 const e=species.get(type).clone()
 e.position.set(x,1.15,z)
 Object.assign(e,{typeId:type,gunner:type===2,hp:[3,6,3,2,4][type]+(hard?1:0)+Math.min(4,Math.floor(wave/7)),wait:1.7+Math.random(),phase:0,sh:shadow(x,z,1.5,1)})
 scene.add(e);enemies.push(e)
 return e
}
function specialMove(e,dt,clear,dist,dir,center){
 const type=e.typeId,p=e.position
 if(type===4&&!e.called&&e.wait<=0){
  e.wait=5.4
  if(enemies.length<11){
   for(let i=0;i<8;i++){
    const q=new V(p.x+1.5*cos(i*.785),.5,p.z+1.5*sin(i*.785))
    if(blocked(q,.55)||Math.abs(q.x)>18||Math.abs(q.z)>18)continue
    const h=zombieTypes[0].clone()
    h.position.set(q.x,1.15,q.z)
    Object.assign(h,{hp:2,wait:1,phase:0,sh:shadow(q.x,q.z,1.5,1)})
    scene.add(h);enemies.push(h);e.called=true;break
   }
  }
 }
 if(type!==0&&type!==1)return false
 const jump=type===0
 if(!e.rush&&clear&&dist>1.6&&dist<(jump?5.3:8)&&e.wait<=0){
  e.rush=dir.clone();e.wind=jump?.38:.75;e.dash=jump?.54:.81
 }
 if(!e.rush)return false
 const [body,left,right,warn]=e.children
 e.rotation.y=Math.atan2(e.rush.x,e.rush.z)
 e.wind-=dt;warn.visible=e.wind>0
 if(warn.visible){body.rotation.x=.5;body.position.y=-.16;return true}
 e.dash-=dt
 const q=p.clone().addScaledVector(e.rush,dt*(jump?9:10));q.y=.5
 if(!blocked(q,.49)&&Math.abs(q.x)<19&&Math.abs(q.z)<19){p.x=q.x;p.z=q.z}
 else e.dash=0
 p.y=1.15+(jump?1.15*Math.sin(PI*Math.max(0,e.dash)/.54):0)
 body.position.y=0;body.rotation.x=jump?-.24:.4
 left.position.z=.23;right.position.z=-.18
 e.sh.position.set(p.x,.018,p.z)
 if(clear&&p.distanceTo(center)<1.48)wound(jump?17:23,p)
 if(e.dash<=0){e.rush=null;e.wait=2.6;p.y=1.15}
 return true
}

let giantModel,quake=0,impactId=0,lastShock=0
const shocks=[],ringPool=[]
function openCrater(){
 $('waveInfo').classList.add('finalBoss')
 setWorld(5)
 for(const s of [...shots])remove(s,shots)
 pos.set(team?(team.host?-2:2):0,0,16)
 yaw=0;pitch=.30;vy=0;hp=100;ammo=magazine();reloadTime=0
 controlsOff();crouch=false;slide=0;aiming=false
 buddy.reset(hangar.data)
 $('waveInfo').textContent='最終波　／　震天王 ガイアダック'
 $('waveInfo').animate([{opacity:1},{opacity:1,offset:.68},{opacity:0}],{duration:2700})
 sound(.55,110,1.5)
}
function spawnGiant(){
 bigDuck??=duckModel({T,node,egg,cube,batch,glow})
 giantModel??=colossal(bigDuck,{T,egg,cube,node,batch,glow})
 const e=giantModel.clone(),maxHp=(hard?290:180)*(team?1.6:1)
 e.position.set(0,9.12,-10)
 Object.assign(e,{giant:true,king:true,duck:true,hp:maxHp,maxHp,wait:4.6,phase:0,sh:shadow(0,-10,16,12)})
 scene.add(e);enemies.push(e)
 return e
}
function rumble(power){
 quake=Math.max(quake,power)
 sound(power>.1?.55:.22,power>.1?125:85,power>.1?.62:.22)
}
function burstGround(x,z,id){
 const ring=ringPool.pop()||shockRing(T)
 ring.position.set(x,0,z);ring.scale.set(1,1,1)
 scene.add(ring);shocks.push({ring,id,radius:1,crossed:false})
 rumble(.165)
}
function tickGround(dt){
 let closest=Infinity
 for(const s of [...shocks]){
  const p=s.ring.position
  const range=Math.hypot(pos.x-p.x,pos.z-p.z)
  s.radius+=dt*(hard?11:9)
  s.ring.scale.set(s.radius,1,s.radius)
  if(!s.crossed){
   if(range<=s.radius){
    s.crossed=true
    if(pos.y<.44){
     if(guest())transmit(12,s.id)
     else wound(hard?28:19,p)
    }else banner('JUMP !')
   }else closest=Math.min(closest,range-s.radius)
  }
  if(s.radius>49){s.ring.removeFromParent();ringPool.push(s.ring);shocks.splice(shocks.indexOf(s),1)}
 }
 $('shockCue').hidden=closest>6
}
function poseGiant(e,phase,charge){
 const [body,left,right,warning]=e.children
 const step=sin(phase)
 left.position.y=-1.46+.17*Math.max(0,step)
 right.position.y=-1.46+.17*Math.max(0,-step)
 left.position.z=.22-.19*cos(phase);right.position.z=.22+.19*cos(phase)
 body.rotation.z=.055*step
 body.rotation.x=.09-.47*charge
 body.position.y=.052*Math.abs(step)+.17*charge
 warning.visible=charge>.04
}
function giantStep(e,dt,center){
 const p=e.position
 const dx=center.x-p.x,dz=center.z-p.z,dist=Math.hypot(dx,dz)
 e.rotation.y=Math.atan2(dx,dz)
 e.wait-=dt
 if(e.wait>1.55){
  const old=e.phase
  e.phase+=dt*3.35
  if(Math.floor(old/PI)!==Math.floor(e.phase/PI)){
   rumble(.043)
   if(team)transmit(10)
  }
  if(dist>10){
   const stride=.65+Math.abs(sin(e.phase))*.68
   p.x=clamp(p.x+dx/dist*stride*dt,-12,12)
   p.z=clamp(p.z+dz/dist*stride*dt,-12,12)
   e.sh.position.set(p.x,.018,p.z)
  }
 }
 e.charge=clamp((1.55-e.wait)/1.28,0,1)*clamp(e.wait/.22,0,1)
 if(e.wait<=0){
  burstGround(p.x,p.z,++impactId)
  if(team)transmit(11,p.x,p.z,impactId)
  e.wait=e.hp<e.maxHp*.45?3.25:4.8
 }
 poseGiant(e,e.phase,e.charge)
}

function startWave(){
 wave++
 $('waveInfo').classList.toggle('finalBoss',limit===5&&wave===5)
 if(limit===5&&wave===5){openCrater();spawnGiant();hud();return}
 if(!route){
  route=navigation(blocked)
  zombieTypes??=[false,true].map(g=>zombieModel({T,node,egg,cube,batch,glow},g))
 }
 const sites=[[0,-4],[4,-6],[-4,-10],[-8,0],[10,0],[-5,10],[0,13],[12,16],[-15,10],[6,-16],[-16,-9],[1,1]]
 const available=sites.filter(([x,z])=>Math.hypot(x-pos.x,z-pos.z)>7&&!blocked(new V(x,.5,z),.72))
 for(let z=-17;z<=17&&available.length<10;z+=4)for(let x=-17;x<=17;x+=4){
  if(!blocked(new V(x,.5,z),.72)&&Math.hypot(x-pos.x,z-pos.z)>8&&available.every(([a,b])=>Math.hypot(a-x,b-z)>3))available.push([x,z])
 }
 if(team?.friend)available.sort(([x,z],[u,v])=>{
  const f=team.friend.goal
  return Number(Math.hypot(x-f.x,z-f.z)<6)-Number(Math.hypot(u-f.x,v-f.z)<6)
 })
 if(wave>1&&!team)available.sort((a,b)=>Math.hypot(a[0]-pos.x,a[1]-pos.z)-Math.hypot(b[0]-pos.x,b[1]-pos.z))
 const roster=lineup(wave,hard,limit)
 if(hard||wave%5===0){
  bigDuck??=duckModel({T,node,egg,cube,batch,glow})
  const front=available.findIndex(([x,z])=>!blocked(new V(x,.5,z),1.18))
  if(front>0)available.unshift(...available.splice(front,1))
 }
 available.slice(0,roster.length).forEach(([x,z],i)=>{
  const type=roster[i],king=type==='king'
  if(Number.isInteger(type)){spawnAnimal(type,x,z);return}
  if(king||type==='duck'){
   const e=bigDuck.clone(),maxHp=(king?24:8)+Math.min(60,4*wave)
   e.king=king
   if(king){e.scale.setScalar(1.28);e.children[0].rotation.z=.09}
   e.position.set(x,king?2.1:1.64,z)
   Object.assign(e,{duck:true,gunner:true,hp:maxHp,maxHp,wait:2.25,phase:0,sh:shadow(x,z,2.8,2.2)})
   scene.add(e);enemies.push(e);return
  }
  const gunner=type==="gun"
  const e=zombieTypes[+gunner].clone()
  e.position.set(x,1.15,z)
  Object.assign(e,{gunner,hp:limit===5?1:(gunner?3:2)+(hard?1:0)+Math.min(4,Math.floor(wave/7)),wait:2+i*.36,phase:i*2,sh:shadow(x,z,1.5,1)})
  scene.add(e);enemies.push(e)
 })
 $('waveInfo').textContent=(wave%5===0?'♛ KING DUCK　':'WAVE ')+String(wave).padStart(2,'0')+'   /   '+enemies.length+' 体　'+worlds[arenaMap()][0]
 $('waveInfo').animate([{opacity:1},{opacity:1,offset:.68},{opacity:0}],{duration:2100})
 hud()
}
function zombieStep(e,center,dt){
 if(team&&e.position.distanceToSquared(team.friend.goal)<e.position.distanceToSquared(center))center=team.friend.goal
 if(e.giant){giantStep(e,dt,center);return}
 const p=e.position, aim=center.clone().sub(p), dist=aim.length()
 const clear=barrier(p,aim.normalize(),dist)>=dist
 const walking=!clear||dist>(e.duck?5:e.gunner?10:1.15)
 const goal=clear?center:route(p,center)
 const dir=new V(goal.x-p.x,0,goal.z-p.z).normalize()
 e.rotation.y=Math.atan2(dir.x,dir.z)
 const [body,left,right,warning]=e.children
 if(specialMove(e,dt,clear,dist,dir,center))return
 if(walking){
  const delta=dir.multiplyScalar(dt*(e.duck?1.8:e.gunner?1.6:e.typeId===3?4.2:e.typeId===1?1.6:1.65+Math.min(wave,7)*.29)*(hard?1.18:1))
  for(const other of enemies){
   if(e===other)continue
   const gap=p.clone().sub(other.position),l=gap.length()
   const space=e.duck||other.duck?1.7:1.18
   if(l<space)delta.addScaledVector(gap.normalize(),dt*(space-l)*3)
  }
  for(const axis of ['x','z']){
   const next=p.clone();next[axis]+=delta[axis]
   next.y=.5
   if(!blocked(next,e.duck?.83:.44))p[axis]=next[axis]
  }
  e.phase+=dt*9
 }
 e.sh.position.set(p.x,.018,p.z)
 const step=walking?sin(e.phase):0
 left.position.z=.09+.16*step;right.position.z=.09-.16*step
 body.position.y=.06*Math.abs(step)+.024*sin(time*4)
 body.rotation.z=.12*step;body.rotation.x=.13-(e.flinch||0)*2.1
 if(e.typeId===3)body.position.y+=.23*Math.abs(step)
 e.wait-=dt
 if(e.gunner){
  if(!clear||dist>23){e.wait=Math.max(.82,e.wait);e.lock=null}
  if(e.wait<=.8&&!e.lock)e.lock=center.clone()
  warning.visible=!!e.lock
  if(e.wait<=0){
   const muzzle=warning.getWorldPosition(new V())
   e.lockPoint=e.lock.clone()
   const direction=e.lock.sub(muzzle).normalize()
   for(const angle of e.king?[-.34,-.17,0,.17,.34]:e.duck?[-.19,0,.19]:[0]){
    shoot(muzzle,direction.clone().applyAxisAngle(up,angle),true,e.duck?22:12)
    if(e.typeId===2){puddle(e.lockPoint);break}
   }
   sound(e.duck?.33:.14,e.duck?460:1900,.24)
   e.wait=Math.max(1.65,(e.duck?2.9:3.5)-wave*.24);e.lock=null;warning.visible=false
  }
 }else if(clear&&dist<1.48&&e.wait<=0&&immune<=0){
  wound(14,p);e.wait=1.35
 }
}
function hud(){
 const boss=zombies&&enemies.find(e=>e.duck)
 $('bossHP').hidden=!boss
 if(boss){
  $('bossHP').textContent=(boss.giant?'♛ ガイアダック　':boss.king?'♛ キングダック　':'♛ デカアヒル　')+boss.hp+' / '+boss.maxHp
  $('bossHP').style.setProperty('--life',100*boss.hp/boss.maxHp+'%')
 }
 $('ammo').textContent=reloadTime?'装填中':'↻ '+String(ammo).padStart(2,'0')+' / '+magazine()
 $('hp').textContent='✚  '+hp
 if(online){$('score').textContent=inSquare()?'PLAZA  /  '+playerCount+' 人':clock+'　'+score+' KO';return}
 if(zombies){$('hp').textContent=(team?'共有 ':'')+'✚ '+hp;$('score').textContent='W'+wave+'/'+(limit||'∞')+'　'+score+' KO　⚙ '+scrap;return}
 $('score').textContent='撃墜   '+score+' / 10'
}
function spawn(x,z){
 const e=drone.clone();scene.add(e);enemies.push(e)
 e.position.set(x,1.45,z);e.hp=3;e.wait=rand(1.6,3.2);e.phase=rand(0,6);e.sh=shadow(x,z,2,1.2)
}
function remove(o,a){o.removeFromParent();o.sh?.removeFromParent();a.splice(a.indexOf(o),1)}
function reset(){
 $('waveInfo').classList.remove('finalBoss')
 slowKO=0;wipeAcid();tickFire(2);$('hurtDir').hidden=true
 slice=slashDelay=0;swing(rifle,0);swing(carried,0)
 $('koBanner').getAnimations({subtree:true}).forEach(a=>a.cancel())
 running=false;chick.travel=0;slide=slideDelay=0;crouch=false;lowPose=chick.scale.y=1;momentum.set(0,0,0)
 for(let a of [shots,enemies,fx])while(a.length)remove(a[0],a)
 pos.set(0,0,6);hp=100;ammo=30;aiming=false
 yaw=pitch=score=vy=elapsed=cool=immune=reloadTime=recoil=zoom=blast=hit=0
 if(online)return
 lastTeam=!!team
 if(zombies){hard=team?.hard??hangar.data.hard;limit=team?.limit??hangar.data.limit;equipment=hangar.data.equipped;revived=false;found=[];combo=topCombo=heads=0;lastKO=-10;ammo=magazine();drops=[];setWorld(arenaMap());buddy.reset(hangar.data);scrap=wave=earned=rest=0;if(guest()){zombieTypes??=[false,true].map(g=>zombieModel({T,node,egg,cube,batch,glow},g));hud()}else startWave();return}
 for(const [x,z] of [[0,-3],[-3,-8],[5,-5]])spawn(x,z)
 hud()
}
function reload(){
 if(!watch&&!slice&&!inSquare()&&!reloadTime&&state==='play'){reloadTime=1.48;playSample('reload.mp3',.74);hud()}
}
// Secondary touches do not always dispatch click when the joystick is held.
function bindPress(id,fn){
 $(id).onpointerdown=e=>{if(e.button===0)fn()}
 $(id).onclick=e=>{if(e.detail===0&&!e.pointerType)fn()}
}
function toggleAim(){
 if(state==='play'&&!watch&&!inSquare())aiming=!aiming
}
bindPress('ammo',reload)
bindPress('ads',toggleAim)
function particle(p,v,isCase=false){
 const o=(isCase?shell:beam).clone()
 o.position.copy(p);o.v=v;o.life=isCase?1:.26;o.spin=isCase
 if(!isCase){o.scale.set(.019,.019,.119);o.lookAt(p.clone().add(v))}
 fx.push(o);scene.add(o)
}
function shoot(p,d,enemy,damage=12){
 if(team?.host&&enemy)transmit(4,...p.toArray(),...d.toArray(),damage)
 if(team&&!enemy)team.shot=true
 if(online&&!enemy)send({type:'fire',dir:d.toArray()})
 const o=beam.clone();scene.add(o);shots.push(o)
 o.p=p.clone();o.offset=enemy?new V():flash.position.clone().sub(p);o.v=d.multiplyScalar(enemy&&!online?14:94);o.enemy=enemy;o.life=2.5
 if(enemy){o.damage=damage;o.material=hostile;o.scale.set(.074,.074,.56);if(damage>12)o.scale.multiplyScalar(1.8)}
}
function grantLoot(type,clear){
 if(hangar.gear(type)){
  found.push(type)
  $('reward').textContent='★ 装備獲得　'+prizes[type][1]
 }
 if(type===8){
  const prize=hangar.drop(hard)
  if(prize!==null){
   if(prize<0)scrap+=5
   else drops.push(prize)
   $('reward').textContent=prize<0?'♛ デカアヒル撃破　⚙ +5':'★ 限定機獲得！　'+machines[prize][0]
  }
 }
 const gears=clear?4:1
 scrap+=gears;hangar.add(gears)
}
function damageEnemy(victim,amount,head=false,remote=false){
    if(guest()){
     transmit(1,victim.syncId,amount,+head,+(victim.poison>0),victim.chill||0)
     victim.chill=victim.poison=0
     if(head){heads++;banner('HEADSHOT')}
     confirmHit(false);return
    }
    if(victim.hp<=0)return
    if(zombies){
     victim.flinch=.18
     if(head&&!remote){heads++;sound(.11,3600,.084)}
     if(victim.hp<=amount){
      combo=elapsed-lastKO<=2.8?combo+1:1
      lastKO=elapsed;topCombo=Math.max(topCombo,combo)
     }
     if(head||combo>1&&victim.hp<=amount)banner((head?'HEADSHOT  ':'')+(combo>1&&victim.hp<=amount?combo+' COMBO':''))
    }
    confirmHit(victim.hp<=amount)
    if((victim.hp-=amount)<=0){
     if(zombies&&(victim.duck||combo>=3)){
      if(victim.duck){slowKO=.43;sound(.36,230,.4)}
      for(let i=0;i<(victim.duck?26:9);i++){
       const a=i*2.4
       particle(victim.position,new V(Math.cos(a)*5,rand(2,7),Math.sin(a)*5))
      }
     }
     featherBurst(victim);remove(victim,enemies);score++
     if(zombies){
      const type=victim.duck?8:victim.typeId??-1
      if(team)transmit(3,victim.syncId||0,type,enemies.length?1:4,combo)
      grantLoot(type,!enemies.length)
     }
     if(zombies&&!enemies.length){
      $('waveInfo').textContent='WAVE '+wave+' 突破　⚙ ＋3'
      $('waveInfo').animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:2000})
      for(const o of [...shots])if(o.enemy)remove(o,shots)
      wipeAcid()
      if(wave!==limit){rest=2.5;hp=Math.min(100,hp+20);ammo=magazine();reloadTime=0}
     }
     if(!zombies&&score<8){
      const sites=[[0,-16],[9,0],[-8,0],[3,-5],[-3,10],[8,12],[-6,-12],[0,1]]
      const options=sites.filter(([x,z])=>Math.hypot(x-pos.x,z-pos.z)>6)
      spawn(...options[Math.floor(Math.random()*options.length)])
     }
    }
 hud()
}
let slice=0,slashDelay=0
function slash(){
 if(watch||shop.open||state!=='play'||inSquare()||reloadTime>0||slashDelay>0||cool>0||online&&stage!=='fight')return
 slice=.4;slashDelay=.5;cool=.43;aiming=false
 sound(.19,1350,.16)
 if(online){
  send({type:'move',xyz:pos.toArray(),yaw,pitch,low:lowPose,wear:shop.wear.slice(0,2),hat:shop.wear[2]})
  send({type:'slash'})
  return
 }
 const start=pos.clone();start.y+=1.1*lowPose
 const forward=new V(-sin(yaw),0,-cos(yaw))
 let target,nearest=2.35
 for(const e of enemies){
  const d=e.position.clone().sub(start),distance=d.length()
  if(distance<=nearest&&d.dot(forward)>=.52*distance&&barrier(start,d.normalize(),distance)>=distance){
   nearest=distance;target=e
  }
 }
 if(target)damageEnemy(target,2)
}
bindPress('knife',slash)
function scoped(){return !inSquare()&&!watch&&zoom>.76}
function fireGun(){
 const d=cam.getWorldDirection(new V),eye=cam.position
 let dist=barrier(eye,d,60)
 for(let e of enemies){
  if(!e.visible)continue
  const v=e.position.clone().sub(eye),l=v.dot(d)
  if(l>0&&l<dist&&v.addScaledVector(d,-l).length()<(e.giant?6.7:e.duck?1.15:.75))dist=l
 }
 const target=eye.clone().addScaledVector(d,dist)
 const origin=fps||scoped()?eye.clone():pos.clone().add(new V(0,1.4*lowPose,0))
 const dir=target.sub(origin).normalize(),spread=.006-.005*zoom
 dir.x+=rand(-spread,spread);dir.y+=rand(-spread,spread)

 const model=fps||scoped()?rifle:carried
 flash.position.copy(model.localToWorld(new V(0,0,-1.14)))
 shoot(origin,dir.normalize(),false);plume.position.copy(flash.position);plume.quaternion.copy(cam.quaternion)
 particle(model.localToWorld(new V(.08,0,-.06)),new V(1.9,1.45,.22).applyQuaternion(cam.quaternion),true)
 gunSound(.74)
 ammo--;cool+=.107;recoil=Math.min(1,recoil+.64);blast=.054
 hud();if(!ammo)reload()
}
function combat(dt){
 const center=pos.clone().add(new V(0,1.32*lowPose,0))
 if(zombies&&!guest()&&rest>0&&(rest-=dt)<=0)startWave()
 if(zombies){
  for(const o of [...pools]){
   o.life-=dt
   if(o.life<=0){o.removeFromParent();pools.splice(pools.indexOf(o),1);continue}
   o.scale.setScalar(Math.min(1,(4.5-o.life)*2,o.life*2)*1.62)
   const mate=team?.friend.goal
   if(pos.y<.36&&Math.hypot(o.position.x-pos.x,o.position.z-pos.z)<o.scale.x||mate&&mate.y-1.06*team.friend.avatar.scale.y<.36&&Math.hypot(o.position.x-mate.x,o.position.z-mate.z)<o.scale.x)wound(6,o.position)
  }
  if(!guest())for(const e of [...enemies]){
   e.flinch=Math.max(0,(e.flinch||0)-dt)
   if(e.poison>0&&(e.nextPoison-=dt)<=0){e.poison--;e.nextPoison=.65;damageEnemy(e,1)}
  }
  if(team?.well){
   const w=team.well
   for(const e of enemies)if(e.position.distanceTo(w.at)<5){
    const step=e.position.clone().lerp(w.at,1-Math.exp(-dt*2.6))
    if(!e.giant&&!blocked(step,.45))e.position.copy(step)
   }
   if((w.life-=dt)<=0)team.well=null
  }
  if(shocks.length)tickGround(dt)
  buddy.tick(dt,center,yaw,time,hp)
 }
 if(!online&&!guest())for(let e of enemies){
  if(zombies){
   if(e.chill>0)e.chill-=dt
   zombieStep(e,center,!e.giant&&e.chill>0?dt*.3:dt);continue
  }
  const p=e.position,v=center.clone().sub(p),l=v.length(),d=v.normalize()
  e.lookAt(center);e.rotation.z=.09*sin(time*3+e.phase)
  const side=sin(time*1.54+e.phase)*.81,step=l>6?1.65:l<3?-1:0
  const next=p.clone().addScaledVector(d,step*dt).addScaledVector(new V(d.z,0,-d.x),side*dt)
  next.y=1.62+.29*sin(time*2+e.phase)
  if(!blocked(next,.69))p.copy(next)
  e.sh.position.set(p.x,.018,p.z)
  if((e.wait-=dt)<0&&barrier(p,d,l)>=l){
   shoot(p,d,true);sound(.14,1900,.27);e.wait=rand(1.85,3.3)
  }
 }
 for(const o of [...shots]){
  if(!o.parent)continue
  const d=o.v.clone().normalize(),len=o.v.length()*dt
  let distance=barrier(o.p,d,len),victim=null
  for(let e of online?[]:o.enemy?(team?.host?[chick,team.friend]:[chick]):enemies){
   if(e.giant){
    for(const y of [2.8,6.4,12.7]){
     sphere.center.set(e.position.x,y,e.position.z)
     sphere.radius=y<4?4.65:5.6
     if(ray.intersectSphere(sphere,point)&&o.p.distanceTo(point)<=distance){distance=o.p.distanceTo(point);victim=e}
    }
    continue
   }
   sphere.set(o.enemy?(e===chick?center:e.goal):e.position,o.enemy?.61:e.king?1.51:e.duck?1.15:.69)
   if(ray.intersectSphere(sphere,point)&&o.p.distanceTo(point)<=distance){distance=o.p.distanceTo(point);victim=e}
  }
  o.p.addScaledVector(d,distance);o.v.y-=dt*(o.enemy?.3:3)
  o.position.copy(o.p).addScaledVector(o.offset,Math.max(0,1-(2.5-o.life)*17));o.lookAt(o.p.clone().add(d))
  if(victim||distance<len||o.p.y<=0){
   for(let j=0;j<8;j++)particle(o.p,new V(rand(-3,3),rand(0,4),rand(-3,3)))
   if(victim===chick||team&&victim===team.friend){
    if(zombies)wound(o.damage,o.p.clone().sub(o.v))
    else if(immune<=0){hp=Math.max(0,hp-o.damage);immune=.42;sound(.6,650,.36)}
   }else if(victim){
    const head=zombies&&o.p.y>victim.position.y+(victim.giant?1.3:victim.duck?.38:.115)
    if(zombies&&equipment===2){if(!victim.poison)victim.nextPoison=.65;victim.poison=2}
    damageEnemy(victim,head?2:1,head)
   }
   hud();remove(o,shots)
  }else if((o.life-=dt)<0)remove(o,shots)
 }
 tickDebris(dt)
 if(zombies&&(guest()?team.finished:!hp||wave===limit&&!enemies.length)){
  if(team?.host)transmit(5,hp,elapsed)
  if(guest())elapsed=team.elapsed
  finishMap=arenaMap();endTeam()
  controlsOff()
  state='finishing';finalTime=0
  if(!lastTeam)hangar.best(wave,score)
  wipeAcid()
  $('play').hidden=$('pause').hidden=$('reward').hidden=true
  document.querySelector('.side').hidden=true
  for(const o of shots)o.visible=false
  sound(.22,hp?950:240,.38)
 }else if(!online&&!zombies&&(!hp||score===10))menu(hp?'win':'lose')
}
let lastClink=-1
function casingSound(){
 if(!ac||ac.currentTime-lastClink<.13)return
 lastClink=ac.currentTime
 for(const freq of [2100,3460]){
  const tone=ac.createOscillator(),level=ac.createGain()
  tone.frequency.value=freq*rand(.97,1.03)
  level.gain.setValueAtTime(.021,lastClink)
  level.gain.exponentialRampToValueAtTime(.0001,lastClink+.092)
  tone.connect(level).connect(ac.destination);tone.start(lastClink);tone.stop(lastClink+.1)
 }
}
function tickDebris(dt){
 for(const o of [...fx]){
  if(o.twist){
   o.v.multiplyScalar(Math.exp(-3.3*dt))
   o.v.y-=dt*6
   o.v.x+=sin(time*10+o.twist)*dt*2
   o.rotation.y+=o.twist*dt;o.rotation.z+=sin(o.life*8)*dt*6
   o.scale.setScalar(o.size*Math.min(1,o.life*4))
  }else o.v.y-=dt*10
  o.position.addScaledVector(o.v,dt)
  if(o.spin){o.rotation.z+=dt*19;o.rotation.x+=dt*12}
  if(o.spin&&zombies&&o.position.y<0)casingSound()
  if((o.life-=dt)<0||o.position.y<0)remove(o,fx)
 }

}
function follow(dt){
 networkTick(dt);combat(dt)
 rifle.visible=chick.visible=false
 const o=others.get(watch)
 if(o?.alive){
 const focus=o.position.clone()
 const forward=new V(sin(o.rotation.y),0,cos(o.rotation.y))
 const distance=barrier(focus,forward,portrait?4.6:3.85)
 cam.position.copy(focus).addScaledVector(forward,Math.max(.22,distance-.17))
 if(distance<1.5)cam.position.y+=1.6-distance*.55
 cam.position.y+=.35
 cam.lookAt(focus);cam.fov=distance<2?85:54;cam.updateProjectionMatrix()
 if(o.burst>.055){
 flash.position.copy(o.weapon.localToWorld(new V(0,0,-1.14)))
 plume.position.copy(flash.position);blast=.04
 }
 }
 blast-=dt
 return 0
}
function update(dt){
 if(watch)return follow(dt)

 slice=Math.max(0,slice-dt);slashDelay-=dt;swing(rifle,slice);swing(carried,slice)
 elapsed+=dt;immune-=dt;hit-=dt;blast-=dt;cool=Math.max(-.012,cool-dt)
 if(reloadTime>0&&(reloadTime-=dt)<=0){ammo=magazine();reloadTime=0;hud()}
 zoom+=((aiming&&!reloadTime?1:0)-zoom)*(1-Math.exp(-15*dt))
 const x=mx+key('KeyD')-key('KeyA'),z=my+key('KeyS')-key('KeyW'),speed=Math.min(1,Math.hypot(x,z))
 slide=Math.max(0,slide-dt);slideDelay-=dt
 if(!slide)momentum.set(x,0,z).applyAxisAngle(up,yaw).normalize().multiplyScalar(speed)
 lowPose=slide?.5:crouch?.67:1
 chick.scale.y+=(lowPose-chick.scale.y)*(1-Math.exp(-18*dt))
 $('duck').classList.toggle('on',lowPose<1)
 const before=pos.clone()
 const move=momentum.clone().multiplyScalar(dt*(zombies&&equipment===3?1.15:1)*(slide?5+slide*9:crouch?2.45:5.8-3*zoom))
 for(let axis of ['x','z']){
  const candidate=pos.clone();candidate.y=.25;candidate[axis]+=move[axis]
  if(inSquare()?plaza.clear(candidate):!blocked(candidate))pos[axis]=candidate[axis]
 }
 if(zombies&&limit===5&&wave===5&&enemies[0]?.giant){
  const p=enemies[0].position,dx=pos.x-p.x,dz=pos.z-p.z,len=Math.hypot(dx,dz)||1
  if(len<7){pos.x=p.x+7*dx/len;pos.z=p.z+7*dz/len}
 }
 running=!slide&&!crouch&&Math.hypot(pos.x-before.x,pos.z-before.z)>4.3*dt
 footstep(chick,before,pos,lowPose,!pos.y&&!vy)
 vy-=dt*18;pos.y=Math.max(0,pos.y+vy*dt);if(!pos.y)vy=0
 if(!inSquare())chick.rotation.y=yaw+PI
 else if(speed>.01)chick.rotation.y=Math.atan2(move.x,move.z)
 recoil*=Math.exp(-14*dt)
 cam.rotation.set(pitch+recoil*.037,yaw,0,'YXZ')
 cam.fov=inSquare()?(portrait?78:59):(portrait?78:63)-zoom*24;cam.updateProjectionMatrix()
 cam.position.copy(pos);cam.position.y+=1.45*chick.scale.y+.036*speed*sin(phase)
 if(scoped())cam.position.y=pos.y+1.4*lowPose
 if(!fps&&!scoped()){
  const off=(inSquare()?new V(0,.54,portrait?5.15:5.62):new V(portrait?.65:.98,.65,3.94-zoom*1.3)).applyQuaternion(cam.quaternion)
  const len=off.length();off.normalize()
  const dist=inSquare()?plaza.distance(cam.position,off,len):Math.max(0,barrier(cam.position,off,len+.18)-.18)
  cam.position.addScaledVector(off,dist);cam.position.y=Math.max(.32,cam.position.y);chick.visible=dist>1.2
 }
 if(quake>.001){
  cam.position.y+=quake*sin(time*65)
  cam.position.x+=quake*.46*cos(time*47)
  quake*=Math.exp(-10*dt)
 }
 const load=sin(PI*reloadTime/1.48)
 rifle.position.set((portrait?.12:.215)*(1-zoom),-.272+.077*zoom-.19*load+.012*speed*cos(phase)*(1-zoom),-.60+recoil*.073)
 rifle.rotation.set(.127*recoil-.43*load,.24*load,.99*load)
 carried.rotation.x=-.12*recoil+.54*load
 cam.updateMatrixWorld()
 if((!online||stage==="fight")&&(fire||key('KeyF'))&&!reloadTime&&cool<=0)fireGun()
 if(team)teamTick(dt);if(online||team)networkTick(dt);combat(dt);if(!online&&state==='play')bearing();else pointer.hidden=true
 $('hurt').style.opacity=Math.max(0,immune*2)
 $('aim').style.opacity=scoped()?0:1
 $('hit').hidden=hit<=0
 $('ads').classList.toggle('on',aiming)
 return slide?0:speed
}
function controlsOff(){
 keys.clear();look.clear();fire=false;stick=null;mx=my=0
 $('knob').style.transform='none';$('stick').style.cssText=''
}
function menu(s){
 document.querySelector('.side').hidden=false
 buddy.root.visible=zombies&&s==='play'
 if(s==='intro')setWorld(0)
 if(!zombies)$('bossHP').hidden=true
 if(s!=='play')$('shockCue').hidden=true
 $('openShop').hidden=s==='pause'||s==='play'&&!inSquare()
 if(s==='win'&&!zombies)shop.complete()
 controlsOff();state=s;resize();$('lobby').hidden=s==='pause'||online
 const play=s==='play';$('play').hidden=!play;$('menu').hidden=play;$('pause').hidden=!play
 $('go').textContent=s==='pause'?'つづける':s==='intro'?'ドローン戦':'もういちど  ▶'
 $('label').textContent=s==='win'?'MISSION COMPLETE':s==='lose'?'MISSION FAILED':s==='pause'?'PAUSED':'HOME   /   DEPOT 07'
 $('msg').textContent=s==='win'?'全機撃墜　'+elapsed.toFixed(1)+' 秒':s==='lose'?score+' 機撃墜':s==='intro'?'遊びたいモードを選ぼう':'貨物ヤードの敵ドローンを10機撃墜せよ'
 $('zMenu').hidden=s==='pause'
 $('returnHome').hidden=s!=='pause'
 if(zombies&&s==='pause'){
  $('msg').textContent='WAVE '+wave+' / '+(limit||'∞')+'　'+score+' KO　獲得 ＋'+earned+' ◈'
  $('msg').textContent+='　⚙ +'+scrap
  $('returnHome').textContent='準備に戻る'
 }else $('returnHome').textContent='メニューへ'
 for(const pool of pools)pool.visible=play
 if(!play){for(const o of [...enemies,...shots,...fx]){o.visible=false;if(o.sh)o.sh.visible=false}}
 else for(const o of [...enemies,...shots,...fx]){o.visible=true;if(o.sh)o.sh.visible=true}
}
$('zMenu').disabled=false;$('lobby').disabled=false;$('go').disabled=false;menu('intro')
$('zombie').onclick=()=>prep()
$('zMenu').onclick=()=>prep()
$('returnHome').onclick=()=>{if(zombies)prep(resultLine('中断'));else menu('intro')}
$('go').onclick=()=>{if(state!=='pause')zombies=false;launch()}
function launch(){
 enableAudio()
 if(state!=='pause'){reset();layout()}
 menu('play')
}
$('view').onclick=()=>{fps=!fps;$('view').textContent=fps?'一人称 ⇄':'三人称 ⇄'}
$('pause').onclick=()=>team?abandonTeam():online?leave():menu('pause')
const displayDoc=window.frameElement?.id==='opsViewport'?parent.document:document
$('full').onclick=async()=>{
 try{
  if(displayDoc.fullscreenElement)await displayDoc.exitFullscreen()
  else await displayDoc.documentElement.requestFullscreen({navigationUI:'hide'})
 }catch{}
}
if(!displayDoc.fullscreenEnabled)$('full').hidden=true
window.addEventListener('contextmenu',e=>e.preventDefault())
function jump(){if(!watch&&state==='play'&&pos.y===0){vy=7;crouch=false;if(slide)slide=.24}}
$('hop').onpointerdown=jump
$('fire').onpointerdown=e=>{fire=true;look.set(e.pointerId,[e.clientX,e.clientY,true]);e.currentTarget.setPointerCapture(e.pointerId)}
window.addEventListener('pointerdown',e=>{

 if($('garage').open||shop.open||watch||state!=='play'||e.target.closest('button'))return
 const x=e.clientX,y=e.clientY
 if(e.pointerType!=='mouse'&&x<innerWidth*.42&&stick===null){
  stick={x,y,id:e.pointerId}
  $('stick').style.cssText='left:'+x+'px;top:'+y+'px;transform:translate(-50%,-50%)'
 }else{look.set(e.pointerId,[x,y,e.pointerType==='mouse']);if(e.pointerType==='mouse')fire=true}
})
window.onpointermove=e=>{
 const x=e.clientX,y=e.clientY
 if(stick?.id===e.pointerId){
  const dx=x-stick.x,dy=y-stick.y,n=Math.max(39,Math.hypot(dx,dy))
  mx=dx/n;my=dy/n;$('knob').style.transform='translate('+mx*27+'px,'+my*27+'px)'
 }
 const a=look.get(e.pointerId)
 if(a){yaw-=(x-a[0])*.005*(1-zoom*.5);pitch=clamp(pitch-(y-a[1])*.004*(1-zoom*.5),-.83,.68);a[0]=x;a[1]=y}
}
window.onpointerup=window.onpointercancel=e=>{
 if(e.pointerId===stick?.id){stick=null;mx=my=0;$('knob').style.transform='none';$('stick').style.cssText=''}
 look.delete(e.pointerId);fire=[...look.values()].some(a=>a[2])
}
window.onkeydown=e=>{
 if(shop.open||$('gearNews').open||$('garage').open||$('debrief').open||state==='finishing')return
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyE')slash()
 if(e.code==='KeyC'||e.code==='ControlLeft')duck()
 if(e.code==='KeyR'&&!inSquare())reload()
 if(e.code==='KeyQ'&&!watch&&!inSquare())toggleAim()
 if(e.code==='Space'){e.preventDefault();jump()}
 if(e.code==='KeyV'&&!watch)$('view').click()
 if(e.code==='Escape'&&state==='play')team?abandonTeam():online?leave():menu('pause')
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{if(online||team)controlsOff();else if(state==='play')menu('pause')}
const key=k=>+keys.has(k)
let slowFrames=0
function frame(ms){
 if(ms-last>36)slowFrames++
 else slowFrames=Math.max(0,slowFrames-1)
 if(slowFrames>=35&&r.getPixelRatio()>.84){
  r.setPixelRatio(Math.max(.84,r.getPixelRatio()*.82));slowFrames=0
 }
 const dt=Math.min(.05,(ms-last)/1000);last=ms;time+=dt
 if(results.tick(dt)){requestAnimationFrame(frame);return}
 if(state==='finishing'){
  finalTime+=dt
  tickDebris(dt*.32);tickFire(dt*.32)
  cam.fov=Math.max(30,cam.fov-6*dt);cam.updateProjectionMatrix()
  r.render(scene,cam)
  if(finalTime>.82){
   state='result'
   results.finish({coop:lastTeam,map:finishMap,win:hp>0,wave,limit,score,hard,scrap,earned,elapsed,heads,topCombo,found:found.slice(),loot:drops.slice()})
  }
  requestAnimationFrame(frame);return
 }
 if(preview.tick(dt)){if(online)networkTick(dt);requestAnimationFrame(frame);return}
 const oldPos=pos.clone(),oldYaw=chick.rotation.y;const playing=state==='play'
 rifle.visible=playing&&fps&&!inSquare();chick.visible=!(playing&&fps)
 let speed=0
 if(playing){
  const slow=zombies&&slowKO>0
  slowKO=Math.max(0,slowKO-dt)
  speed=update(slow?dt*.33:dt)
 }
 else{
  pos.set(0,0,6);const offset=portrait?0:Math.min(1.28,.49*cam.aspect*1.35)
  cam.position.set(-offset,1.61,6+(portrait?8.1:4.66))
  cam.lookAt(-offset,portrait?1.54:1.06,6)
  chick.rotation.y=-.49+.14*sin(time*.83)
 }
 under.position.set(pos.x,.015,pos.z)
 contact.visible=trail.visible=square.visible
 if(contact.visible)contact.position.set(pos.x,.023,pos.z)
 if(trail.visible)trail.position.set(pos.x+1,.02,pos.z+.75)
 phase+=dt*speed*14
 parts.body.position.y=.023*sin(time*3)+speed*.075*Math.abs(sin(phase))
 parts.body.rotation.z=.087*sin(phase)*speed
 parts.body.rotation.x=slide?-.43:.14*speed
 parts.head.rotation.z=(playing?.036:.096)*sin(time*1.7)
 parts.head.rotation.x=-.07*speed+.032*cos(time*2.5)
 for(let i=0;i<2;i++){
  const s=i*2-1
  parts['wing'+i].rotation.z=s*(-.36+.14*sin(time*4)+speed*.27+(pos.y>.03?.58+.44*sin(time*23):0)+(playing?0:.46+.45*sin(time*4)))
  parts['eye'+i].scale.y=clamp(Math.abs(time%3.27-2.8)*12,.055,1)
  const step=sin(phase+i*PI)
  const foot=parts['foot'+i]
  foot.position.y=.069+Math.max(0,step)*speed*.15
  foot.position.z=.103+cos(phase+i*PI)*speed*.15
  foot.rotation.x=-step*.44*speed
 }
 poseMonkey(parts,time,speed)
 dust.position.x=sin(time*.34)
 plume.visible=state==='play'&&blast>0;flash.intensity=plume.visible?4:0
 const nearby=square.visible&&playing&&!shop.open&&plaza.shopAt(pos)
 if(counter.hidden===Boolean(nearby))counter.hidden=!nearby
 if(nearby){
  const label=nearby==='gun'?'武器セット ›':'たまごガチャ ›'
  if(counter.textContent!==label)counter.textContent=label
 }
 shop.tick(time)
 tickFire(dt)
 const lens=playing&&scoped()
 $('optic').hidden=!lens
 if(lens){rifle.visible=chick.visible=plume.visible=false}
 if(square.visible)plaza.animate(time,cam,dt)
 r.render(scene,cam);if(!playing){pos.copy(oldPos);chick.rotation.y=oldYaw}requestAnimationFrame(frame)
}
requestAnimationFrame(frame)


