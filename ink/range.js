import * as T from '../piyo-ops/three.module.min.js'
import { makePlayer } from './player.js?v=ermine1'

const scene = new T.Scene()
const camera = new T.PerspectiveCamera(62,1,.04,100)
const renderer = new T.WebGLRenderer({antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
const canvas = renderer.domElement
document.body.prepend(canvas)
function resize(){
  camera.aspect = innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth,innerHeight)
}
onresize=resize
resize()
scene.background=new T.Color(0x8ee1ff)
scene.add(new T.HemisphereLight(0xfffaff,0xc4dafa,1.9))
const sun=new T.DirectionalLight(0xffeed3,2)
sun.position.set(6,10,4)
scene.add(sun)

function mesh(geometry,material,x,y,z){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z)
  scene.add(m)
  return m
}
const surfaces=[]
function panel(w,h,x,y,z,angle,floor=false){
  const sheet=document.createElement('canvas')
  sheet.width=w*48
  sheet.height=h*48
  const c=sheet.getContext('2d')
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const plane=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
  plane.rotation.set(floor?-Math.PI/2:0,angle,0)
  surfaces.push(plane)
  plane.reset=()=>{
    c.fillStyle=floor?'#bacbd4':'#eef3ec'
    c.fillRect(0,0,sheet.width,sheet.height)
    c.strokeStyle='#859dab'
    for(let i=0;i<w;i+=2)for(let j=0;j<h;j+=2)c.strokeRect(i*48,j*48,96,96)
    if(floor){
      c.strokeStyle='white'
      c.lineWidth=4
      c.strokeRect(40,40,sheet.width-80,sheet.height-80)
      c.beginPath()
      c.arc(sheet.width/2,sheet.height/2,150,0,Math.PI*2)
      c.stroke()
      c.lineWidth=1
    }else{
      c.fillStyle='#203653'
      c.fillRect(0,0,sheet.width,48)
      c.fillRect(0,sheet.height-30,sheet.width,30)
      c.fillStyle='#ffe352'
      c.font='italic 900 28px sans-serif'
      for(let i=0;i<w;i+=6){
        c.fillText('///  INK  LAB',i*48+30,34)
        for(let r=4;r>0;r--){
          c.fillStyle=r%2?'white':'#ff5954'
          c.beginPath()
          c.arc(i*48+144,158,16*r,0,Math.PI*2)
          c.fill()
        }
        c.fillStyle='#ffe352'
      }
    }
    map.needsUpdate=true
  }
  plane.paint=uv=>{
    const x=uv.x*sheet.width,y=(1-uv.y)*sheet.height
    for(let i=0;i<28;i++){
      const a=i*2.4,d=i===0?0:i<14?23:35+Math.random()*24
      c.fillStyle='#00b9b4'
      c.beginPath()
      c.arc(x+d*Math.cos(a),y+d*Math.sin(a),i===0?30:i<14?9+Math.random()*10:2+Math.random()*5,0,Math.PI*2)
      c.fill()
    }
    map.needsUpdate=true
  }
  plane.reset()
}
panel(18,24,0,0,0,0,true)
for(const s of [-1,1]){
  panel(18,6,0,3,s*12,s>0?Math.PI:0)
  panel(24,6,s*9,3,0,-s*Math.PI/2)
}
document.querySelector('#clearInk').onclick=()=>{
  for(const {drop} of drops) scene.remove(drop)
  drops.length=0
  surfaces.forEach(p=>p.reset())
}

const keys=new Set()
let lastX,lastY
let yaw=0,pitch=.23,dx=0,dz=0,aimId,stickId
let queued=false
const shots=new Set()
const stick=document.querySelector('#stick'), knob=stick.firstElementChild
onkeydown=e=>keys.add(e.code)
onkeyup=e=>keys.delete(e.code)
for(const el of [stick,canvas,document.querySelector('#fire')]){
  el.onpointerdown=e=>{
    el.setPointerCapture(e.pointerId)
    if(el===stick) stickId=e.pointerId
    else{
      if(el===canvas){aimId=e.pointerId;lastX=e.clientX;lastY=e.clientY}
      if(el!==canvas||e.pointerType==='mouse'){shots.add(e.pointerId);queued=true}
    }
  }
}
onpointermove=e=>{
  if(e.pointerId===stickId){
    const r=stick.getBoundingClientRect()
    const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
    const scale=Math.max(32,Math.hypot(x,z))
    dx=x/scale
    dz=z/scale
    knob.style.transform='translate('+dx*32+'px,'+dz*32+'px)'
  }
  if(e.pointerId===aimId){
    yaw-=(e.clientX-lastX)*.006
    pitch=T.MathUtils.clamp(pitch+(e.clientY-lastY)*.005,-.45,1.1)
    lastX=e.clientX
    lastY=e.clientY
  }
}
function release(id){
  shots.delete(id)
  if(id===aimId)aimId=null
  if(id===stickId){
    stickId=null
    dx=dz=0
    knob.style.transform=''
  }
}
onpointerup=onpointercancel=e=>release(e.pointerId)
onblur=()=>{queued=false;keys.clear();shots.clear();release(stickId);aimId=null}

const {body,rifle,tail,face}=makePlayer()
scene.add(body)
body.position.z=6
const shadow=mesh(new T.CircleGeometry(.49,32),new T.MeshBasicMaterial({color:0x20304a,transparent:true,opacity:.24}),0,.01,0)
shadow.rotation.x=-Math.PI/2
const ray=new T.Raycaster()
const drops=[]
const ink=new T.MeshStandardMaterial({color:0x00ddd2,roughness:.15})
const sphere=new T.SphereGeometry(.105,12,8)
let last=0,next=0
function loop(time){
 const dt=Math.min(.05,(time-last)/1000)
 last=time
 const x=dx+keys.has('KeyD')-keys.has('KeyA')
 const z=dz+keys.has('KeyS')-keys.has('KeyW')
 const move=new T.Vector3(x,0,z).clampLength(0,1)
 body.rotation.y=yaw
 tail.rotation.z=Math.sin(time*.004)*(.04+.09*move.length())
 face.rotation.x=-pitch*.32
 body.position.addScaledVector(move.applyQuaternion(body.quaternion),dt*5)
 const p=body.position
 p.x=T.MathUtils.clamp(p.x,-8,8)
 p.z=T.MathUtils.clamp(p.z,-11,11)
 p.y=Math.abs(Math.sin(time*.012))*.08*move.length()
 shadow.position.set(p.x,.01,p.z)
 camera.rotation.set(-pitch,yaw,0,'YXZ')
 camera.position.copy(p).setY(1.48)
 camera.position.add(new T.Vector3(1.08,0,3.2).applyQuaternion(camera.quaternion))
 camera.updateMatrixWorld()
 rifle.rotation.x=-pitch
 rifle.position.z=-.51+Math.max(0,next-time)*.0007
 if((queued||shots.size||keys.has('Space'))&&time>=next){
   queued=false
   next=time+95
   ray.setFromCamera({x:0,y:0},camera)
   const hit=ray.intersectObjects(surfaces,false)[0]
   const end=hit?.point||ray.ray.at(28,new T.Vector3())
   const start=rifle.localToWorld(new T.Vector3(0,0,-1.1))
   const drop=mesh(sphere,ink,0,0,0)
   drops.push({drop,start,end,hit,born:time,duration:Math.max(30,start.distanceTo(end)*25)})
 }
 for(let i=drops.length-1;i>=0;i--){
   const {drop,start,end,hit,born,duration}=drops[i]
   const t=(time-born)/duration
   drop.position.lerpVectors(start,end,t)
   if(t>=1){
     if(hit)hit.object.paint(hit.uv)
     scene.remove(drop)
     drops.splice(i,1)
   }
 }
 renderer.render(scene,camera)
}
scene.updateMatrixWorld()
renderer.setAnimationLoop(loop)
