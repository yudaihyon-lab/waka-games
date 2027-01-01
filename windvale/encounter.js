import * as T from '../piyo-ops/three.module.min.js'
// Field markers share a single buffer and material. Only the tips sway.
let grassGeo,grassMat
export function rustle(scene,u,y,v){
 if(!grassGeo){
  const pos=[],col=[]
  for(let i=0;i<42;i++){
   const a=i*2.39996,r=.72*Math.sqrt(i/42),x=r*Math.cos(a),z=r*Math.sin(a)
   const w=.09+.04*Math.cos(i*7),h=.43+.45*(1-r)+.14*Math.sin(i*4)
   const tip=[1.6*x+.13*Math.sin(i),h,1.56*z],dx=w*Math.sin(a+.6),dz=-w*Math.cos(a+.6)
   const mid=[x*1.12,h*.58,z*1.12],l=[x-dx,-.04,z-dz],b=[x+dx,-.04,z+dz]
   const base=[.018,.108,.037],lit=i%3?[.39,.72,.076]:[.84,.91,.146]
   pos.push(...l,...mid,...tip,...b,...mid,...tip,...l,...b,...mid)
   col.push(...base,.055,.34,.048,...lit,...base,.16,.53,.062,...lit,...base,...base,.083,.35,.034)
  }
  grassGeo=new T.BufferGeometry()
  grassGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  grassGeo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  grassMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 }
 const tuft=new T.Mesh(grassGeo,grassMat)
 tuft.name='rustle';tuft.matrixAutoUpdate=false;tuft.visible=false;scene.add(tuft)
 const phase=u*.9+v*.46
 return (visible,t=0)=>{
  tuft.visible=visible
  if(!visible)return
  const s=t+phase,burst=Math.pow(Math.max(0,Math.cos(s*2.9)),2)
  tuft.matrix.set(1,(.09+.46*burst)*Math.sin(s*23),0,u,0,1+.14*burst,0,y,0,.13*Math.cos(s*15),1,v,0,0,0,1)
  tuft.matrixWorldNeedsUpdate=true
 }
}
// Prepaint a four-pose run cycle. No image requests or per-chick DOM elements.
let runners
function chickFrame(n){
 const c=document.createElement('canvas');c.width=160;c.height=144
 const g=c.getContext('2d'),stride=Math.sin(n*Math.PI/2),brown='#773b22'
 function oval(x,y,w,h,color,a=0){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()
 }
 function path(color,...p){
  g.fillStyle=color;g.beginPath();g.moveTo(...p.shift());for(const q of p)g.lineTo(...q);g.closePath();g.fill()
 }
 oval(73,134,52,6,'#72301444')
 for(const d of [-1,1]){
  const x=74+d*stride*30,y=124-10*Math.max(0,-d*Math.cos(n*Math.PI/2))
  path('#de6926',[62,100],[81,100],[x+4,y],[x-4,y]);oval(x+5,y,16,6,'#ed8129',-d*stride*.27)
 }
 g.translate(0,-6*Math.abs(stride))
 path('#ffbf33',[43,75],[4,55],[18,82],[8,82],[39,101])
 const gold=g.createRadialGradient(94,37,9,73,58,68)
 gold.addColorStop(0,'#fff8a0');gold.addColorStop(.65,'#ffda42');gold.addColorStop(1,'#f69a1b')
 oval(79,68,57,51,gold,-.16)
 oval(96,94,31,19,'#fff0a1',-.39)
 oval(78,24,7,19,'#ffda3c',-.94);oval(93,21,6,13,'#ffe861',.26)
 oval(49,80,29,15,'#e89d27',.24+stride*.42);oval(48,76,28,14,'#ffea6c',.24+stride*.42)
 path('#d94f21',[124,57],[156,64],[128,77])
 path('#ff9327',[124,57],[139,53],[156,64],[125,66])
 oval(109,53,7.3,10,brown);oval(111,49,2.8,3,'white')
 oval(99,73,11,5.4,'#ff9460',-.13)
 return c
}
export function flockScreen(){
 runners??=Array.from({length:4},(_,i)=>chickFrame(i))
 const panel=document.createElement('dialog'),canvas=document.createElement('canvas')
 panel.id='piyoRun'
 panel.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden;pointer-events:auto'
 canvas.style.cssText='display:block;position:static;width:100%;height:100%;transform:none'
 panel.innerHTML='<style>#piyoRun::backdrop{background:transparent}</style>'
 panel.append(canvas);document.body.append(panel);panel.oncancel=e=>e.preventDefault();panel.showModal()
 const w=canvas.width=Math.min(1080,innerWidth),h=canvas.height=Math.round(w*innerHeight/innerWidth)
 const g=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const backdrop=g.createLinearGradient(0,0,0,h)
 backdrop.addColorStop(0,'#235c52');backdrop.addColorStop(.54,'#368875');backdrop.addColorStop(1,'#99bf68')
 let signal,done
 const covered=new Promise(resolve=>signal=resolve),finished=new Promise(resolve=>done=resolve)
 const start=performance.now()
 let leave=0,raf,prev=-100
 function draw(now){
  const t=now-start,duration=reduced?110:510
  const end=leave?(now-leave)/duration:0
  if(end>=1){panel.remove();done();return}
  raf=requestAnimationFrame(draw)
  if(now-prev<30 && t>0)return
  prev=now
  g.clearRect(0,0,w,h)
  const rise=Math.min(1,t/duration)
  if(reduced)g.globalAlpha=rise*(1-Math.max(0,end))
  const lo=reduced?0:Math.max(0,(end*1.42-.31)*w),hi=reduced?w:Math.max(0,Math.min(w,(rise*1.42-.11)*w))
  g.save();g.beginPath();g.rect(lo,0,hi-lo,h);g.clip()
  g.fillStyle=backdrop;g.fillRect(0,0,w,h)
  for(let i=0;i<42;i++){
   g.fillStyle=i%2?'#fffbd141':'#13524545'
   g.fillRect(((i*.618%1)*w+t*.28)%(w+180)-180,i*71%h,w*(.04+.024*(i%5)),2+i%3)
  }
  g.restore()
  for(let row=0;row<5;row++){
   const size=h*(.213+row*.045),y=h*[.01,.126,.271,.443,.646][row]
   const gap=size*.92,shift=(row*37)%59
   for(let i=-1;i<Math.ceil(w/gap)+1;i++){
    const x=(i*gap+((reduced?0:t)*(.00057*w+.00017*w*row)+shift)%gap)
    if(x+size<lo-size*.6||x>hi+size*.55||(!reduced&&(x>rise*(w+size)-size||leave&&x+size<end*(w+size))))continue
    const phase=(Math.floor(t/64)+row+i+4)%4
    g.drawImage(runners[reduced?0:phase],x,y+size*.037*Math.sin(i*17+row),size,size*.9)
   }
  }

  if(rise===1 && signal){
   // Only acknowledge coverage after a full, opaque canvas was submitted.
   requestAnimationFrame(signal)
   signal=null
  }
 }
 draw(start)
 function front(){
  // Reorder synchronously if battle UI opened another modal in this frame.
  if(!panel.matches(':modal') || [...document.querySelectorAll('dialog:modal')].some(d=>d!==panel)){
   panel.close()
   panel.showModal()
  }
 }
 return {covered,front,leave(){leave=performance.now();return finished},
  stop(){cancelAnimationFrame(raf);panel.remove();done()}}
}

export let crossing=false
const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve))

// load must stage off-scene. enter commits synchronously under the opaque flock.
// drawBoth resolves only after a render of the full camera, UI and both actors.
export async function encounter({load,enter,drawBoth,recover,release,timeout=15000}){
 if(crossing)return false
 crossing=true
 const abort=new AbortController()
 let wipe,assets,timer,active=true
 try{
  window.dispatchEvent(new Event('blur'))
  wipe=flockScreen()
  const stage=Promise.resolve().then(()=>load(abort.signal)).then(value=>{
   if(!active)return release?.(value)
   assets=value
  })
  const limit=new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('Encounter timeout')),timeout))
  await Promise.race([Promise.all([wipe.covered,stage]),limit])
  enter(assets)
  wipe.front()
  await Promise.race([drawBoth(abort.signal),limit])
  clearTimeout(timer)
  await nextPaint()
  await nextPaint()
  await wipe.leave()
  return true
 }catch(error){
  active=false
  abort.abort()
  try{await recover(error,assets)}finally{wipe?.stop()}
  return false
 }finally{
  clearTimeout(timer)
  crossing=false
 }
}

// Position packets keep the original seven entries. Only a fighting peer has
// index 7 set. The cloud belongs to the observer, never to the local avatar.
function cloudFrame(frame){
 const c=document.createElement('canvas')
 c.width=c.height=256
 const g=c.getContext('2d'),t=frame*Math.PI/4
 g.lineJoin=g.lineCap='round'
 const ink='#3b3444'
 function circle(x,y,r){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2)
 }
 const puffs=[]
 for(let i=0;i<11;i++){
  const a=i*2*Math.PI/11+t*.12
  puffs.push([128+62*Math.cos(a),134+48*Math.sin(a),30+6*Math.cos(i*5+t*2)])
 }
 for(const border of [true,false]){
  for(const [x,y,r] of puffs){
   circle(x,y,r+(border?4:0))
   g.fillStyle=border?ink:y>163?'#d5e2ee':'#fffdf6'
   g.fill()
  }
 }
 g.fillStyle='#fffdf6'
 g.beginPath();g.ellipse(128,132,73,58,0,0,Math.PI*2);g.fill()
 g.lineWidth=4;g.strokeStyle=ink
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3+t*.2
  g.beginPath()
  g.arc(128+45*Math.cos(a),132+34*Math.sin(a),13+4*Math.cos(t+i),a-1.2,a+.84)
  g.stroke()
 }
 for(let i=0;i<4;i++){
  g.save();g.translate(128,128);g.rotate(i*Math.PI/2+.76+.14*Math.sin(t+i))
  g.scale(.91+.045*Math.sin(t*2+i),1)
  g.beginPath();g.moveTo(61,9);g.lineTo(99,-21);g.lineTo(97,-6)
  g.lineTo(132,-20);g.lineTo(94,17);g.lineTo(94,1);g.closePath()
  g.fillStyle='#ffda38';g.fill();g.stroke()
  g.restore()
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 return new T.SpriteMaterial({map,depthWrite:false,transparent:true})
}

export function observers(scene){
 const byId=new Map()
 let frames
 function drop(id){
  const effect=byId.get(id)
  if(!effect)return
  effect.sprite.removeFromParent()
  byId.delete(id)
 }
 return {
  sync(people){
   for(const id of byId.keys())if(!people.some(p=>p[0]===id&&p[7]===true))drop(id)
   for(const [id,x,z,,,,,fighting] of people){
    if(fighting!==true)continue
    if(!byId.has(id)){
     frames??=Array.from({length:8},(_,i)=>cloudFrame(i))
     const sprite=new T.Sprite(frames[0])
     sprite.name='battle-cloud'
     scene.add(sprite)
     byId.set(id,{sprite,phase:byId.size*2.4})
    }
    const {sprite}=byId.get(id)
    sprite.position.x=x;sprite.position.z=z
   }
  },
  // Caller skips ordinary clone rendering while this returns true.
  show(id,ground,time){
   const effect=byId.get(id)
   if(!effect)return false
   const {sprite,phase}=effect,t=time+phase
   sprite.position.y=ground+1.13+.09*Math.sin(t*11)
   sprite.scale.setScalar(2.75+.15*Math.cos(t*14))
   sprite.material=frames[Math.floor(t*12)%8]
   return true
  },
  clear(){for(const id of byId.keys())drop(id)},
  dispose(){
   this.clear()
   for(const m of frames||[]){m.map.dispose();m.dispose()}
   frames=null
  }
 }
}

// The caller supplies the last valid grounded location, not the battle camera.
// A lost exit packet cannot leave a cloud behind indefinitely.
export function battlePresence(send){
 let current=false,timer
 function notify(){
  try{send({encounter:current})}catch{ /* next heartbeat or position will repair */ }
 }
 function set(value){
  value=!!value
  if(current===value)return
  current=value
  clearInterval(timer)
  notify()
  if(current)timer=setInterval(notify,4000)
 }
 return {set,get active(){return current}}
}

export function grassField(scene,spots,height,allowed){
 const bushes=spots.map(spot=>{
  const [x,z]=spot.path[0]
  const y=height(x,z),draw=rustle(scene,x,y,z)
  if(!allowed)return {spot,x,z,draw,blocked:false}
  // One draw call for the quiet outer leaves. Only the central tuft triggers a duel.
  const ring=new T.InstancedMesh(grassGeo,grassMat,24)
  ring.name='grassPatch';ring.visible=false;ring.count=0
  const matrix=new T.Matrix4()
  for(let i=0;i<24;i++){
   const a=i*2.39996,r=1.15+1.34*i/23,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
   if(!allowed(u,v))continue
   const h=height(u,v)
   if(!Number.isFinite(h)||Math.abs(h-y)>.55)continue
   matrix.makeScale(.77,.42+.12*Math.sin(i),.77).setPosition(u,h,v)
   ring.setMatrixAt(ring.count++,matrix)
  }
  scene.add(ring)
  return {spot,x,z,blocked:false,draw(visible,time){ring.visible=visible;draw(visible,time)}}
 })
 function hide(){
  for(const bush of bushes)bush.draw(false)
 }
 function update(x,z,time,canEnter){
  let touched
  for(const bush of bushes){
   const distance=(x-bush.x)**2+(z-bush.z)**2
   if(distance>2.2**2)bush.blocked=false
   bush.draw(distance<32**2,distance<16**2?time:0)
   if(distance<1.18**2&&canEnter&&!bush.blocked&&!touched)touched=bush
  }
  if(touched){
   touched.blocked=true
   hide()
   return touched.spot
  }
 }
 return {hide,update}
}

// Wait for both characters to participate in the SAME visible scene pass.
// Count mesh draw calls, not loader callbacks or elapsed wall time.
export function paintedPair(scene,camera,actors,signal){
 return new Promise((resolve,reject)=>{
  const hooks=[]
  let mask=0
  function wrap(obj,key,handler){
   const original=obj[key]
   function wrapped(...args){
    original?.apply(this,args)
    handler(...args)
   }
   obj[key]=wrapped
   hooks.push(()=>{if(obj[key]===wrapped)obj[key]=original})
  }
  function clear(){
   signal.removeEventListener('abort',cancel)
   for(const remove of hooks)remove()
  }
  function cancel(){clear();reject(Error('Canceled'))}
  if(signal.aborted)return cancel()
  signal.addEventListener('abort',cancel,{once:true})
  wrap(scene,'onBeforeRender',(r,s,c)=>{if(c===camera)mask=0})
  actors.forEach((root,i)=>root.traverse(o=>{
   if(o.isMesh||o.isSprite)wrap(o,'onAfterRender',(r,s,c)=>{
    if(s===scene&&c===camera&&r.getRenderTarget()===null)mask|=1<<i
   })
  }))
  wrap(scene,'onAfterRender',(r,s,c)=>{
   if(c===camera&&mask===3&&r.getRenderTarget()===null){clear();resolve()}
  })
 })
}
