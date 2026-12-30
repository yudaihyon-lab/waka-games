import * as T from './three.module.min.js'

// Hunyuan3D meshes with baked UVs. Dimensions and offsets are in joint space.
const fit=[
 [1.43,.79,1.51,.235,.08],[1.37,.95,1.26,.26,0],[1.78,.88,1.69,.18,0],
 [1.58,.88,1.51,.21,0],[1.62,.85,1.54,.19,.04],[1.6,.91,1.59,.20,0],
 [1.57,1.01,1.41,.09,0],[1.62,.91,1.51,.16,0],[1.83,.95,1.38,.22,0],
 [1.79,1.38,1.67,.19,0],[1.32,.98,1.26,.36,0],[1.78,1.12,1.45,.08,0],
 [.74,.38,.665,.61,.08]
]
const pieces=[],styles=new Map()
const loader=new T.TextureLoader()
let textures
function readPiece(buf,start){
  const view=new DataView(buf)
  const n=view.getUint32(start,true),size=view.getUint32(start+4,true)
  start+=8
  const g=new T.BufferGeometry(),verts=new T.InterleavedBuffer(new Float32Array(buf,start,n*5),5)
  g.setAttribute('position',new T.InterleavedBufferAttribute(verts,3,0))
  g.setAttribute('uv',new T.InterleavedBufferAttribute(verts,2,3))
  start+=20*n
  g.setIndex(new T.BufferAttribute(new Uint16Array(buf,start,size),1))
  g.computeVertexNormals()
  return [g,start+2*size]
}
export async function loadShell(chick){
 const res=await fetch('eggbowl.bin')
 if(!res.ok)return
 const [g]=readPiece(await res.arrayBuffer(),0)
 const shell=chick.getObjectByName('shell'),rim=chick.getObjectByName('rim')
 shell.geometry=g
 rim.removeFromParent()
}
export async function loadHats(){
 const res=await fetch('millinery.bin')
 if(!res.ok)throw Error('millinery.bin '+res.status)
 const buf=await res.arrayBuffer()
 let start=0
 for(const _ of fit){
  const [g,end]=readPiece(buf,start)
  pieces.push(g)
  start=end
 }
}
function surface(i,alt){
 const key=i+(alt?14:0)
 if(!styles.has(key)){
  const path=['hats','berry-crown'][Math.max(0,i-11)]
  textures??=new Map()
  if(!textures.has(path)){
   const t=loader.load(path+'.png',()=>window.dispatchEvent(new Event('hatloaded')))
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   textures.set(path,t)
  }
  const m=new T.MeshStandardMaterial({map:textures.get(path),roughness:.75,side:T.DoubleSide})
  if(alt){
   m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=diffuseColor.gbr;')}
   m.customProgramCacheKey=()=> 'mint'
  }
  styles.set(key,m)
 }
 return styles.get(key)
}
export function dress(root,avatar,id){
 if(!pieces.length)return
 function attach(parent,name,i,scale){
  const joint=root.getObjectByName(parent)
  if(!joint)return
  const old=joint.children.find(c=>c.name===name)
  if(old)joint.remove(old)
  if(i<0||!fit[i])return
  const part=new T.Mesh(pieces[i],surface(i,id>12&&id<=24))
  part.name=name
  const [x,y,z,dy,dz]=fit[i]
  part.scale.set(x*scale,y*scale,z*scale)
  part.position.set(0,dy+(avatar===16?-.055:0),dz)
  if(i===12){
   part.position.set(.068,avatar===16?.59:.64,.09)
   part.rotation.z=-.14
  }
  joint.add(part)
 }
 attach('head','hat3D',id===25?12:id?(id-1)%12:-1,avatar===16?.91:1)
}

// All six berries, caps, seeds and cream swirls share one draw call per outfit.
let sweets
function makeSweets(){
 const pos=[],colors=[],idx=[],tau=2*Math.PI
 const {sin,cos,sqrt}=Math
 for(let i=0;i<12;i++){
  const angle=i*tau/12,sa=sin(angle),ca=cos(angle)
  const radius=.638+.064*sa*sa
  // Revolve from bottom to top in the tangent frame of the bowl.
  function shape(tint,steps,rows,point){
   const color=new T.Color(tint)
   const first=pos.length/3
   for(let j=0;j<=rows;j++)for(let k=0;k<steps;k++){
    const [x,y,z,light=1]=point(j/rows,k*tau/steps)
    const r=radius+z+.36*y
    pos.push(sa*r+ca*x,.394+y,ca*r-sa*x)
    colors.push(color.r*light,color.g*light,color.b*light)
    if(j===rows)continue
    const a=first+j*steps+k,b=first+j*steps+(k+1)%steps
    idx.push(a,b,a+steps,b,b+steps,a+steps)
   }
  }
  if(i%2){
   shape(0xfff4df,20,8,(t,p)=>{
    const fold=cos(5*p-8*t)
    const r=.12*Math.pow(sin(Math.PI*t),.56)*(1.34-t)*(1+.19*fold)
    return [r*sin(p)+.044*t**4,.18*t-.074,r*cos(p)*.88,.8+.19*fold]
   })
   continue
  }
  shape(0xe74466,12,8,(t,p)=>{
   const h=-cos(Math.PI*t),r=.096*sin(Math.PI*t)*(1+.27*h)
   return [r*sin(p),h*.112,r*cos(p)*.87]
  })
  shape(0xffeddf,6,2,(t,p)=>[-.034+.014*sin(Math.PI*t)*sin(p),.057+.017*(2*t-1),.076+.007*sin(Math.PI*t)*cos(p)])
  for(let l=0;l<5;l++){
   const a=tau*l/5
   shape(0x83b946,6,4,(t,p)=>{
    const r=.097*t,w=.036*sin(Math.PI*t)
    return [r*sin(a)+w*cos(p)*cos(a),.119-.061*t*t+.018*sin(p)*sin(Math.PI*t),r*cos(a)-w*cos(p)*sin(a)]
   })
  }
  for(const [x,y] of [[0,.035],[-.053,.024],[.053,.024],[-.03,-.019],[.03,-.019],[0,-.062]]){
   const h=y/.112,r=.096*sqrt(1-h*h)*(1+.27*h)
   const z=.87*sqrt(r*r-x*x)
   shape(0xffdf88,5,2,(t,p)=>[x+.011*sin(Math.PI*t)*sin(p),y+.014*(2*t-1),z+.01*sin(Math.PI*t)*cos(p)])
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx)
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.33}))
 mesh.name='milkSweets'
 return mesh
}
export function dressMilk(root,enabled){
 const shell=root.getObjectByName('shell')
 if(!shell)return
 const old=shell.getObjectByName('milkSweets')
 if(old)old.visible=enabled
 else if(enabled){
  sweets??=makeSweets()
  shell.add(sweets.clone())
 }
}

const milk=[]
export function milkPattern(icon=false){
 const key=Number(icon)
 if(milk[key])return milk[key]
 const c=document.createElement('canvas')
 c.width=1024;c.height=256
 const ctx=c.getContext('2d')
 const fill=ctx.createLinearGradient(0,70,0,235)
 fill.addColorStop(0,'#fa89a9');fill.addColorStop(.52,'#ffb6c9');fill.addColorStop(1,'#ffe2df')
 ctx.fillStyle=fill;ctx.fillRect(0,0,1024,256)
 // Repeat the icing across the UV seam.
 for(const [dy,color] of [[6,'#ed7896'],[3,'#ffdec9'],[0,'#fff9ee']]){
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,80+dy)
  for(let x=0;x<1024;x+=128){
   ctx.bezierCurveTo(x+27,80+dy,x+12,112+dy,x+33,112+dy)
   ctx.bezierCurveTo(x+51,112+dy,x+38,87+dy,x+64,87+dy)
   ctx.bezierCurveTo(x+79,87+dy,x+81,99+dy,x+96,99+dy)
   ctx.bezierCurveTo(x+114,99+dy,x+108,80+dy,x+128,80+dy)
  }
  ctx.lineTo(1024,0);ctx.fillStyle=color;ctx.fill()
 }
 ctx.fillStyle='#fff8ea';ctx.fillRect(0,181,1024,6)
 // Ground each raised decoration with soft contact shading.
 for(let i=0;i<=12;i++){
  const x=i*1024/12
  const shadow=ctx.createRadialGradient(x,147,5,x,147,39)
  shadow.addColorStop(0,'#ac325d9c');shadow.addColorStop(1,'#ac325d00')
  ctx.fillStyle=shadow;ctx.fillRect(x-39,108,78,78)
 }
 function paint(color,path){ctx.fillStyle=color;ctx.fill(new Path2D(path))}
 if(icon)for(let i=0;i<=12;i++){
  ctx.save();ctx.translate(i*1024/12,140)
  if(i%2===0){
   ctx.rotate(i%4?.2:-.2)
   paint('#e74466','M-24 -8 Q-24 -28 0 -24 Q24 -28 24 -8 C24 6 10 31 0 31 S-24 6 -24 -8')
   paint('#84af62','M0 -24 Q-11 -37 -22 -26 L-9 -22 L-17 -14 L-4 -17 L1 -10 L6 -18 L19 -14 L10 -23 L21 -29 Q10 -34 0 -24')
   ctx.fillStyle='#ffe8bb'
   for(const [x,y] of [[-13,-6],[0,-3],[13,-6],[-7,8],[7,8],[0,20]]){
    ctx.beginPath();ctx.ellipse(x,y,2.4,3.7,0,0,Math.PI*2);ctx.fill()
   }
  }else{
   paint('#fff9ed','M-24 9 Q-32 23 0 23 T24 7 Q27 0 14 -9 Q12 -20 -9 -27 Q-4 -20 -13 -12 Q-23 -7 -19 0Z')
   paint('#ffdeca','M-22 13 Q11 12 13 -9 Q23 10 -22 13 M-17 0 Q2 -5 3 -19 Q10 -5 -17 0')
  }
  ctx.restore()
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 milk[key]=tex
 return tex
}
