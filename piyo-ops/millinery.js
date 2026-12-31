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

let milk
export function milkPattern(){
 if(milk)return milk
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
 // Bake the sugar, shade and glint into the shared texture once.
 function sprinkle(x,y,a,length,width,color){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(a);ctx.lineCap='round'
  for(const [h,w,c] of [[1,width+1,'#ba36554a'],[0,width,color],[-width*.2,width*.24,'#fff2f0ba']]){
   ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath()
   ctx.moveTo(-length/2,h);ctx.lineTo(length/2,h);ctx.stroke()
  }
  ctx.restore()
 }
 // Printed pink sprinkles on the icing, repeated around the shell.
 ctx.save()
 for(let x=0;x<1024;x+=128){
  for(const [dx,y,tilt,color] of [[15,68,5,'#f56b97'],[34,92,-5,'#ff82aa'],[68,60,-4,'#fc91b2'],[94,80,5,'#ef588b'],[116,50,-4,'#ff81a1']]){
   sprinkle(x+dx,y,Math.atan(tilt/5),13,7,color)
  }
 }
 ctx.restore()
 ctx.fillStyle='#fff8ea';ctx.fillRect(0,181,1024,6)
 function paint(color,path){ctx.fillStyle=color;ctx.fill(new Path2D(path))}
 for(let i=0;i<=12;i++){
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
   const cream=new Path2D('M-24 9 Q-32 23 0 23 T24 7 Q27 0 14 -9 Q12 -20 -9 -27 Q-4 -20 -13 -12 Q-23 -7 -19 0Z')
   ctx.fillStyle='#fff9ed';ctx.fill(cream)
   paint('#ffdeca','M-22 13 Q11 12 13 -9 Q23 10 -22 13 M-17 0 Q2 -5 3 -19 Q10 -5 -17 0')
   ctx.clip(cream)
   if(i%4===1)ctx.scale(-1,1)
   sprinkle(-5,-8,-.72,8,5.8,'#f45b89')
   sprinkle(12,3,.93,8,5.6,'#ff83a5')
   sprinkle(-12,10,.53,8,6,'#ef527d')
   sprinkle(3,16,-.54,6,5,'#ff8baa')
  }
  ctx.restore()
 }
 milk=new T.CanvasTexture(c)
 milk.wrapS=T.RepeatWrapping
 milk.colorSpace=T.SRGBColorSpace
 return milk
}
