import {keys,input,shots,bind,cancel} from './controls.js'
import {coating,clock,island} from './lagoon.js'
import {surfer} from './surf.js'
import * as T from '../piyo-ops/three.module.min.js'
import { makePlayer } from './player.js?v=ermine1'

const scene = new T.Scene()
const camera = new T.PerspectiveCamera(62,1,.04,100)
const renderer = new T.WebGLRenderer({antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
const canvas = renderer.domElement
document.body.prepend(canvas)
function resize(){
  cancel()
  const w=Math.max(innerWidth,innerHeight),h=Math.min(innerWidth,innerHeight)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  renderer.setSize(w,h)
}
onresize=resize
resize()
island(scene)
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
  const c=sheet.getContext('2d',{willReadFrequently:floor})
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const plane=mesh(new T.PlaneGeometry(w,h),coating(map,w,h),x,y,z)
  plane.rotation.set(floor?-Math.PI/2:0,angle,0)
  surfaces.push(plane)
  plane.reset=()=>{
    c.fillStyle=floor?'#ecd6ad':'#fff2cc'
    c.fillRect(0,0,sheet.width,sheet.height)
    c.strokeStyle='#b79e74'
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
      c.fillRect(0,sheet.height-24,sheet.width,30)
      c.fillStyle='#ffe352'
      c.font='italic 900 28px sans-serif'
      for(let i=0;i<w;i+=6){
        c.fillText('///  TIDE  BAY',i*48+30,34)
        for(let r=4;r>0;r--){
          c.fillStyle=r%2?'white':'#ff5954'
          c.beginPath()
          c.arc(i*48+144,105,11*r,0,Math.PI*2)
          c.fill()
        }
        c.fillStyle='#ffe352'
      }
    }
    map.needsUpdate=true
  }
  if(floor)plane.wet=p=>c.getImageData(Math.floor((p.x+w/2)*48),Math.floor((p.z+h/2)*48),1,1).data[3]<128
  plane.paint=uv=>{
    c.save()
    c.globalCompositeOperation='destination-out'
    const x=uv.x*sheet.width,y=(1-uv.y)*sheet.height
    for(let i=0;i<28;i++){
      const a=i*2.4,d=i===0?0:i<14?36:47+Math.random()*24
      c.fillStyle='black'
      c.beginPath()
      c.arc(x+d*Math.cos(a),y+d*Math.sin(a),i===0?43:i<14?9+Math.random()*10:2+Math.random()*5,0,Math.PI*2)
      c.fill()
    }
    c.restore()
    map.needsUpdate=true
  }
  plane.reset()
}
panel(18,24,0,0,0,0,true)
for(const s of [-1,1]){
  panel(18,4,0,2,s*12,s>0?Math.PI:0)
  panel(24,4,s*9,2,0,-s*Math.PI/2)
}
document.querySelector('#clearInk').onclick=()=>{
  for(const {drop} of drops) scene.remove(drop)
  drops.length=0
  spray.length=0
  input.queued=false
  surfaces.forEach(p=>p.reset())
}

bind(canvas)
const {body,rifle,tail,face}=makePlayer()
scene.add(body)
const ride=surfer(scene,body)
body.position.z=6
const shade=document.createElement('canvas')
shade.width=shade.height=64
const brush=shade.getContext('2d')
const shadeGradient=brush.createRadialGradient(32,32,0,32,32,32)
shadeGradient.addColorStop(0,'#1b284a99')
shadeGradient.addColorStop(1,'#1b284a00')
brush.fillStyle=shadeGradient
brush.fillRect(0,0,64,64)
const shadow=mesh(new T.PlaneGeometry(1.7,1.7),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}),0,.01,0)
shadow.rotation.x=-Math.PI/2
const ray=new T.Raycaster()
const drops=[]
const ink=new T.MeshStandardMaterial({color:0x00ddd2,roughness:.15})
const sphere=new T.SphereGeometry(.105,12,8)
const spray=[]
const splashes=new T.InstancedMesh(sphere,ink,80)
splashes.frustumCulled=false
scene.add(splashes)
const bead=new T.Object3D()
function splash(hit,time){
 const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
 for(let i=0;i<10;i++){
   const speed=new T.Vector3(Math.sin(i*2.4),Math.random(),Math.cos(i*2.4))
   speed.multiplyScalar(1+Math.random()*2).addScaledVector(normal,1.7)
   spray.push({origin:hit.point,speed,born:time})
 }
}
function renderSpray(time){
 while(spray.length>80||(spray.length&&time-spray[0].born>330))spray.shift()
 splashes.count=spray.length
 spray.forEach(({origin,speed,born},i)=>{
   const age=(time-born)*.001
   bead.position.copy(origin).addScaledVector(speed,age)
   bead.position.y-=7*age*age
   bead.scale.setScalar(.76*(1-age/.33))
   bead.scale.y*=1.5
   bead.updateMatrix()
   splashes.setMatrixAt(i,bead.matrix)
 })
 splashes.instanceMatrix.needsUpdate=true
}
const up=new T.Vector3(0,1,0)
let last=0,next=0
function loop(time){
 const dt=Math.min(.05,(time-last)/1000)
 last=time
 clock.value=time*.001
 const {dx,dz,pitch,yaw}=input
 const x=dx+keys.has('KeyD')-keys.has('KeyA')
 const z=dz+keys.has('KeyS')-keys.has('KeyW')
 const move=new T.Vector3(x,0,z).clampLength(0,1)
 move.applyAxisAngle(up,yaw)
 tail.rotation.z=Math.sin(time*.004)*(.04+.09*move.length())
 face.rotation.x=-pitch*.32
 const p=body.position
 ride(move,surfaces[0].wet(p),dt,time,yaw)
 shadow.position.set(p.x,.01,p.z)
 camera.rotation.set(-pitch,yaw,0,'YXZ')
 camera.position.copy(p).setY(1.48)
 camera.position.add(new T.Vector3(.73,0,3.25+Math.max(0,pitch)*.95).applyQuaternion(camera.quaternion))
 camera.updateMatrixWorld()
 rifle.rotation.x=-pitch
 rifle.position.z=-.51+Math.max(0,next-time)*.0007
 if((input.queued||shots.size||keys.has('Space'))&&time>=next){
   input.queued=false
   document.querySelector('#hint').hidden=true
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
   drop.scale.set(.93,.93,2.1)
   drop.lookAt(end)
   if(t>=1){
     if(hit){hit.object.paint(hit.uv);splash(hit,time)}
     scene.remove(drop)
     drops.splice(i,1)
   }
 }
 renderSpray(time)
 renderer.render(scene,camera)
}
scene.updateMatrixWorld()
renderer.setAnimationLoop(loop)
