export const keys=new Set()
export const input={yaw:0,pitch:.32,dx:0,dz:0,queued:false}
export const shots=new Set()
const fingers=new Map()
const stick=document.querySelector('#stick'), fire=document.querySelector('#fire')
const point=e=>innerHeight>innerWidth ? [e.clientY,innerWidth-e.clientX] : [e.clientX,e.clientY]
let stickId=null
export function cancel(){
  fingers.clear()
  shots.clear()
  keys.clear()
  stickId=null
  input.dx=input.dz=0
  input.queued=false
  stick.hidden=true
  fire.classList.remove('held')
}
function release(e){
  const id=e.pointerId
  fingers.delete(id)
  shots.delete(id)
  if(!shots.size)fire.classList.remove('held')
  if(stickId===id){
    input.dx=input.dz=0
    stickId=null
    stick.hidden=true
  }
}
addEventListener('keydown',e=>keys.add(e.code))
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',cancel)
document.addEventListener('visibilitychange',cancel)
export function bind(canvas){
  for(const el of [canvas,fire]){
    el.oncontextmenu=e=>e.preventDefault()
    el.onpointerdown=e=>{
      e.preventDefault()
      const [x,y]=point(e), id=e.pointerId
      const left=el===canvas && e.pointerType!=='mouse' && x<Math.max(innerWidth,innerHeight)/2
      if(left && stickId!==null)return
      el.setPointerCapture(id)
      fingers.set(id,{x,y})
      if(left){
        stickId=id
        stick.hidden=false
        stick.style.left=x+'px'
        stick.style.top=y+'px'
        stick.firstElementChild.style.transform=''
      }else if(el===fire||e.pointerType==='mouse'){
        shots.add(id)
        fire.classList.add('held')
        input.queued=true
      }
    }
    el.onpointermove=e=>{
      const origin=fingers.get(e.pointerId)
      if(!origin)return
      const [x,y]=point(e), a=x-origin.x,b=y-origin.y
      if(e.pointerId===stickId){
        const scale=Math.max(34,Math.hypot(a,b))
        input.dx=a/scale
        input.dz=b/scale
        stick.firstElementChild.style.transform='translate('+input.dx*34+'px,'+input.dz*34+'px)'
      }else{
        input.yaw-=a*.006
        input.pitch=Math.max(-.45,Math.min(1.1,input.pitch+b*.005))
        fingers.set(e.pointerId,{x,y})
      }
    }
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=release
  }
}
