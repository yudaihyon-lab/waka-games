import * as T from '../../piyo-ops/three.module.min.js'
import {GLTFLoader} from '../GLTFLoader.js'

const find = selector => document.querySelector(selector)
const panel = find('figure'), status = find('output'), nav = find('nav')
const [views, motions] = document.querySelectorAll('section')
if (parent !== window) {
  find('#close').hidden = false
  find('#close').onclick = () => parent.postMessage('close-orimon', location.origin)
}
const items = await (await fetch('./catalog.json',{cache:'no-cache'})).json()
const scene = new T.Scene()
const keyLight=new T.DirectionalLight(0xfff2de,2)
keyLight.position.set(-3,6,4)
scene.add(keyLight,new T.HemisphereLight(0xfffbed,0xe1d2ba,1.9))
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
// Scale, front offset and optional side offset for each four-direction rig.
const rigs = new Map([
  ['01',[.52,.24]], ['02',[.481,-.045]], ['03',[.59,0,.17]], ['04',[.51,0]], ['05',[.53,0]],
  ['06',[.52,0]], ['07',[.56,0]], ['08',[.535,-.04]], ['09',[.66,0]], ['10',[.455,0]],
  ['11',[.56,.22]], ['12',[.54,0]], ['13',[.49,0,.17]], ['14',[.54,0,-.19]],
  ['15',[.51,0]], ['16',[.52,0,.07]], ['17',[.59,0]], ['18',[.49,0,.06]],
  ['19',[.49,0,-.06]], ['20',[.58,.24]], ['21',[.477,0]], ['34',[.49,0,-.08]], ['35',[.48,.21]],
  ['36',[.52,.38]], ['43',[.49,0]], ['44',[.54,0]], ['45',[.44,.09]],
  ['48',[.49,0]], ['49',[.57,0,.26]], ['50',[.426,0]], ['51',[.49,-.1]], ['54',[.42,0]], ['55',[.443,0,.26]], ['56',[.476,0,.04]], ['57',[.465,.136,.065]], ['58',[.468,0,.11]], ['59',[.485,-.161,-.046]], ['60',[.46,0,-.065]]
])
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
    obj.material.normalMap?.dispose()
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
    const full=rigs.has(id)
    const model=await loader.loadAsync(full?'./'+id+'-washi.glb'+(id==='21'?'?v=2':''):'./'+id+['','-side','-back','-side'][facing]+'.glb')
    if(token!==ticket){dispose(model);return}
    active=model
    const jump=id==='04'
    motions.children[2].textContent=jump?'ジャンプ':full?'攻撃':'よろこび'
    if(full){
      model.scene.rotation.y=-facing*Math.PI/2
      // The rig is rooted at the paws. Keep a fixed scale through turns.
      const [scale,offset,sideOffset=0]=rigs.get(id)
      model.scene.scale.setScalar(scale)
      model.scene.position.set(-offset*Math.cos(facing*Math.PI/2)+sideOffset*Math.sin(facing*Math.PI/2),-1.10,0)
      model.animations=['Idle','Walk',jump?'Jump':'Attack'].map(name=>model.animations.find(a=>a.name===name))
    }else{
      model.scene.scale.x=facing===3?-1:1
      model.scene.position.y=-.14
    }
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
