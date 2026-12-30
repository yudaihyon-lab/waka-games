import * as T from './three.module.min.js'

// Hunyuan3D meshes with baked UVs. Dimensions and offsets are in joint space.
const fit=[
 [1.43,.79,1.51,.235,.08],[1.37,.95,1.26,.26,0],[1.78,.88,1.69,.18,0],
 [1.58,.88,1.51,.21,0],[1.62,.85,1.54,.19,.04],[1.6,.91,1.59,.20,0],
 [1.57,1.01,1.41,.09,0],[1.62,.91,1.51,.16,0],[1.83,.95,1.38,.22,0],
 [1.79,1.38,1.67,.19,0],[1.32,.98,1.26,.36,0],[1.78,1.12,1.45,.08,0],
 [.68,.35,.61,.61,.08]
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
  const path=['hats','sugar-three'][Math.max(0,i-11)]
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
  part.position.set(0,dy+(avatar===16?-.055:avatar===42?-.015:0),dz)
  if(i===12){
   part.position.set(.068,avatar===42?.51:avatar===16?.59:.64,.09)
   part.rotation.z=-.14
  }
  joint.add(part)
 }
 attach('head','hat3D',id===25?12:id?(id-1)%12:-1,avatar===16?.91:avatar===42?.84:1)
 let candy=root.getObjectByName('candyShell')
 if(!candy&&avatar===42){
  const shell=root.getObjectByName('shell')
  candy=new T.Mesh(shell.geometry,candyFinish())
  candy.name='candyShell'
  candy.scale.set(.76,.69,.80)
  candy.position.set(0,.082,-.024)
  root.getObjectByName('body').add(candy)
 }
 if(candy)candy.visible=avatar===42
}

let candyMat
function candyFinish(){
 if(candyMat)return candyMat
 const c=document.createElement('canvas')
 c.width=1024;c.height=256
 const ctx=c.getContext('2d')
 const fill=ctx.createLinearGradient(0,35,0,242)
 fill.addColorStop(0,'#ffdae4');fill.addColorStop(.55,'#ffaabd');fill.addColorStop(1,'#f37d9c')
 ctx.fillStyle=fill;ctx.fillRect(0,0,1024,256)
 for(let i=0;i<=16;i++){
  ctx.beginPath()
  ctx.moveTo(i*64-32,85)
  ctx.quadraticCurveTo(i*64,125,i*64+32,85)
  ctx.lineCap='round'
  for(const [width,color] of [[15,'#e78498'],[11,'#fff9ef']]){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
 }
 ctx.fillStyle='#ffe19d';ctx.fillRect(0,181,1024,5)
 for(let i=0;i<=12;i++){
  ctx.save();ctx.translate(i*1024/12,140)
  if(i%3===0){
   ctx.scale(.92,1)
   ctx.fillStyle='#ec376a'
   ctx.fill(new Path2D('M0 29C-64 -10 -19 -46 0 -18C19 -46 64 -10 0 29'))
   ctx.fillStyle='#ffefef';ctx.beginPath();ctx.ellipse(-15,-13,7,4,-.6,0,Math.PI*2);ctx.fill()
  }else{
   ctx.rotate(i%2?.36:-.36)
   ctx.fillStyle='#fff5df';ctx.fill(new Path2D('M-30 -13L-10 0L-30 13ZM30 -13L10 0L30 13Z'))
   ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fillStyle='#ff628c';ctx.fill()
   ctx.strokeStyle='#fff4ed';ctx.lineWidth=5;ctx.stroke()
   ctx.beginPath();ctx.moveTo(-5,12);ctx.lineTo(5,-12);ctx.stroke()
  }
  ctx.restore()
 }
 const tex=new T.CanvasTexture(c);tex.wrapS=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
 candyMat=new T.MeshStandardMaterial({map:tex,roughness:.4})
 return candyMat
}
