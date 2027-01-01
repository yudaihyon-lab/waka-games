import * as T from '../../piyo-ops/three.module.min.js'
import {GLTFLoader} from '../GLTFLoader.js'

const find = selector => document.querySelector(selector)
const panel = find('figure'), status = find('output'), nav = find('nav')
const [views, motions] = document.querySelectorAll('section')
if (parent !== window) {
  find('#close').hidden = false
  find('#close').onclick = () => parent.postMessage('close-orimon', location.origin)
}
const items = await (await fetch('./catalog.json')).json()
const scene = new T.Scene()
const camera = new T.OrthographicCamera(-1,1,1,-1,.1,10)
camera.position.z = 4
const renderer = new T.WebGLRenderer({alpha:true, antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
panel.prepend(renderer.domElement)
new ResizeObserver(() => {
  const w=panel.clientWidth,h=panel.clientHeight
  if (!w || !h) return
  renderer.setSize(w,h,false)
  const y=1.32*Math.max(1,h/w)
  Object.assign(camera,{left:-y*w/h,right:y*w/h,top:y,bottom:-y})
  camera.updateProjectionMatrix()
}).observe(panel)

let index=0, facing=0, motion=0, active, mixer, ticket=0
const loader = new GLTFLoader()
const mark = (group,n) => Array.from(group.children).forEach((button,i) =>
  button.setAttribute('aria-pressed', String(i===n)))
function play(n) {
  motion=n
  mark(motions,n)
  if (!active) return
  mixer.stopAllAction()
  mixer.clipAction(active.animations[n]).reset().play()
}
function dispose(model) {
  model.scene.traverse(obj=>{
    if(!obj.isMesh)return
    obj.geometry.dispose()
    obj.material.map?.source.data?.close?.()
    obj.material.map?.dispose()
    obj.material.dispose()
    obj.skeleton?.dispose()
  })
}
async function display(i,d) {
  const token=++ticket
  index=i
  facing=(d+4)%4
  mark(nav,index)
  mark(views,facing)
  const [id,name,type]=items[i]
  find('h2').textContent=name+'　'+type
  status.textContent='読み込み中…'
  if(active){
    scene.remove(active.scene)
    mixer.stopAllAction()
    dispose(active)
    active=mixer=null
  }
  try {
    const model=await loader.loadAsync('./'+id+['','-side','-back','-side'][facing]+'.glb')
    if(token!==ticket){dispose(model);return}
    active=model
    model.scene.scale.x=facing===3?-1:1
    model.scene.position.y=-.14
    scene.add(model.scene)
    mixer=new T.AnimationMixer(model.scene)
    play(motion)
    status.textContent=''
  } catch {
    if(token===ticket)status.textContent='読み込み失敗。もう一度選んでください'
  }
}
items.forEach(([id,name,type],i)=>{
  const button=document.createElement('button')
  button.innerHTML='<span>'+id+'</span>'+name+'<b>'+type+'</b>'
  button.onclick=()=>display(i,facing)
  nav.append(button)
})
Array.from(views.children).forEach((button,i)=>button.onclick=()=>display(index,i))
Array.from(motions.children).forEach((button,i)=>button.onclick=()=>play(i))
let start
panel.onpointerdown=e=>{start=e.clientX;panel.setPointerCapture(e.pointerId)}
panel.onpointerup=e=>{
  const dx=e.clientX-start
  if(Math.abs(dx)>30)display(index,facing-Math.sign(dx))
  else play(2)
}
const clock=new T.Clock()
renderer.setAnimationLoop(()=>{
  const delta=Math.min(.06,clock.getDelta())
  mixer?.update(delta)
  renderer.render(scene,camera)
})
display(0,0)
