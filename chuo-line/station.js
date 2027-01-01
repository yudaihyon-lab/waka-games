import * as T from './three.module.min.js'
const scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.045,350)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
scene.background=new T.Color(0xaddcff)
scene.fog=new T.FogExp2(0xdce8ef,.013)
scene.add(new T.HemisphereLight(0xf0f6ff,0xffe9d6,1.94))
const sun=new T.DirectionalLight(0xfff2d9,2.1)
sun.position.set(-9,10,5)
scene.add(sun)
function texture(map,x=1,y=1){
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(x,y)
 map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 return map
}
let dirty=true
const load=(name,...r)=>texture(new T.TextureLoader().load(name+'.webp',()=>dirty=true),...r)
const flat=map=>new T.MeshBasicMaterial({map,side:T.DoubleSide})
function paint(w,h,draw,...repeat){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'))
 return texture(new T.CanvasTexture(c),...repeat)
}
const batches=new Map(), cube=new T.BoxGeometry(), plane=new T.PlaneGeometry()
function box(x,y,z,w,h,d,m,angle=0){
 if(!batches.has(m))batches.set(m,[])
 const o=new T.Object3D()
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=angle;o.updateMatrix()
 batches.get(m).push(o.matrix)
}
function panel(x,y,z,w,h,m,rot=0,ground=false){
 const p=new T.Mesh(plane,m)
 p.scale.set(w,h,1);p.rotation.y=rot
 if(ground)p.rotation.x=-Math.PI/2
 p.position.set(x,y,z);scene.add(p)
}
const steel=0x69747c, black=0x283039, silver=0xb9c1c4, orange=0xff5810
const white=new T.MeshBasicMaterial({color:0xfffff2})
const city=flat(load('city',4,1))
city.fog=false;city.map.wrapS=T.MirroredRepeatWrapping
for(const s of [-1,1]){
 panel(s*39,7,0,480,40,city,Math.PI/2)
 panel(0,7,s*148,480,40,city)
}
box(0,-1.6,0,80,.3,300,0x504f4d)
box(0,-.56,0,9,1.1,246,steel)
panel(0,0,0,9,246,new T.MeshLambertMaterial({map:load('floor',3,82),color:0xbcbfc4}),0,true)
box(0,5,0,11,.22,246,0x9fa5aa)
for(let i=-30;i<=30;i++)box(i*.18,4.86,0,.055,.075,246,0x747880)
const bumps=paint(256,256,c=>{
 c.fillStyle='#efb72a';c.fillRect(1,1,254,254)
 for(let x=28;x<256;x+=50)for(let y=28;y<256;y+=50){
 c.shadowColor='#905109';c.shadowBlur=6;c.shadowOffsetY=4
 c.fillStyle='#ffce40';c.beginPath();c.arc(x,y,12,0,7);c.fill()
 }
},1,820)
const shade=paint(256,256,c=>{
 const g=c.createRadialGradient(128,128,14,128,128,128)
 g.addColorStop(0,'#11101aaf');g.addColorStop(1,'#11101a00')
 c.fillStyle=g;c.fillRect(0,0,256,256)
})
const ao=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
for(const s of [-1,1]){
 const x=6*s
 panel(3.68*s,.012,0,.3,246,flat(bumps),0,true)
 box(4*s,.001,0,.11,.01,246,0xf6f4df)
 box(4.32*s,.004,0,.36,.01,246,0x858585)
 for(let z=-122;z<=122;z+=.5)box(4.32*s,.011,z,.36,.004,.013,black)
 for(let z=-145;z<145;z+=.64)box(x,-1.34,z,2.45,.18,.24,0x736960)
 for(const r of [-.534,.534]){
 box(x+r,-1.17,0,.095,.16,292,0x62453b)
 box(x+r,-1.08,0,.085,.04,292,silver)
 }
 box(x,4.55,0,.02,.02,292,black)
 box(s*8,-.84,0,.2,1.4,292,silver)
 for(let y=0;y<1.25;y+=.32)box(s*8,y,0,.055,.05,292,steel)
 for(let z=-144;z<145;z+=2)box(s*8,.45,z,.06,1.6,.06,steel)
 for(const a of [1.6,4.8]){
 box(a*s,4.48,0,.16,.45,246,steel)
 for(const y of [4.25,4.7])box(a*s,y,0,.31,.045,246,silver)
 }
 for(let i=0;i<5;i++)box(s*(2.36+i*.09),4.39,0,.065,.08,246,black)
 for(let z=-120;z<=120;z+=4){
 box(3.3*s,4.04,z,.31,.12,3.45,steel)
 box(3.3*s,3.97,z,.24,.04,3.38,white)
 for(const dz of [-1,1])box(3.3*s,4.47,z+dz,.022,.76,.022,steel)
 }
}
function sign(){
 return flat(paint(1200,330,c=>{
 c.fillStyle='#f7f8f5';c.fillRect(0,0,1200,330)
 function label(t,x,y,size,color='#14202a'){
 c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.textAlign='center';c.fillText(t,x,y)
 }
 label('東　京',600,114,109);label('とうきょう',600,171,44)
 c.fillStyle='#34a348';c.fillRect(0,190,1200,57)
 c.fillStyle='#ff5a0a';c.fillRect(534,190,132,57)
 label('Tokyo',600,311,58);label('神田   Kanda',982,308,43)
 label('➜',1100,239,65,'white')
 c.strokeStyle='#ff6215';c.lineWidth=11;c.strokeRect(59,35,117,117)
 label('JC',118,88,49);label('01',118,139,49)
 }))
}
const tokyo=sign()
const posts=[]
for(let z=-120;z<=120;z+=8){
 posts.push(z)
 box(0,2.17,z,.52,4.34,.58,0xd2d5d3)
 box(0,.26,z,.64,.52,.68,steel)
 box(0,1.6,z,.54,.21,.6,orange)
 box(0,4.24,z,11,.38,.18,steel)
 for(const y of [4.03,4.45])box(0,y,z,11,.05,.32,silver)
 for(const s of [-1,1]){
 box(s*1.02,3.62,z,2.2,.17,.2,silver,s*.49)
 box(s*.29,2.2,z+.18,.045,4.3,.06,steel)
 }
 panel(0,.016,z,2.7,2.7,ao,0,true)
 if(z%24===0){
 box(1.35,3.12,z+4,2.94,.86,.16,black)
 for(const s of [-1,1]){
 box(1.35+s*1.18,4.2,z+4,.045,1.4,.045,steel)
 panel(1.35,3.12,z+4+s*.082,2.86,.785,tokyo,s<0?Math.PI:0)
 }
 }
}
const models=await (await fetch('./models.json')).json()
function model(name,x,z,angle){
 const group=new T.Group()
 for(const [color,[vertices,indices]] of Object.entries(models[name])){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 group.add(new T.Mesh(geo,new T.MeshPhongMaterial({color:'#'+color,shininess:48})))
 }
 group.position.set(x,0,z);group.rotation.y=angle;scene.add(group)
}
const obstacles=posts.map(z=>[0,z,.6,.62])
for(let z=-108;z<108;z+=24){
 model('bench',0,z,Math.PI/2)
 panel(0,.015,z,1.9,4,ao,0,true)
 obstacles.push([0,z,.65,1.44])
}
const side=flat(load('train',4,1))
for(let i=0;i<12;i++){
 const z=99-i*20
 box(6,1.38,z,2.91,2.79,19.68,silver)
 box(6,1.3,z,2.55,2.45,20,black)
 box(6,2.82,z,2.54,.15,19.65,steel)
 box(6,3,z,1.95,.3,4,steel)
 box(6,-.47,z,2.42,.85,18.5,black)
 panel(4.54,1.38,z,19.68,2.79,side,-Math.PI/2)
}
const reflection=load('city')
reflection.repeat.set(.38,.36)
reflection.offset.set(.15,.4)
const glass=new T.MeshBasicMaterial({map:reflection,color:0x7090a4,transparent:true,opacity:.47,side:T.DoubleSide})
for(const s of [-1,1]){
 const z=s===1?109.45:-131.45
 model('cab',6,z,s===1?0:Math.PI)
 for(const r of [-1,1]){
 panel(6+r*.647,1.86,z+s*.563,1.25,1.155,glass)
 box(6+r*.45,1.43,z+s*.59,.032,.47,.024,black,r*.88)
 }
 box(6,-.7,z-s*.45,2.25,.62,1.8,black)
 panel(6,2.64,z+s*.56,1.5,.24,flat(paint(640,100,c=>{
 c.fillStyle='#111820';c.fillRect(0,0,640,100)
 c.fillStyle='#ff7722';c.font='bold 78px sans-serif';c.fillText('快速',30,81)
 c.fillStyle='white';c.fillText('高　尾',293,81)
 })),s===1?0:Math.PI)
 const route=flat(paint(880,240,c=>{
 c.fillStyle='#15202b';c.fillRect(0,0,880,240)
 c.fillStyle='#ff6016';c.fillRect(0,214,880,26)
 c.fillStyle='white';c.font='bold 186px Arial';c.fillText(s===1?'2':'1',45,176)
 c.font='bold 68px sans-serif';c.fillText('中央線快速',210,85)
 c.font='42px sans-serif';c.fillText('新宿・立川・高尾方面',210,151)
 c.font='29px sans-serif';c.fillText('for Shinjuku, Tachikawa & Takao',210,194)
 }))
 for(let z=-106;z<=114;z+=24){
 box(3*s,3.23,z,2.28,.65,.14,black)
 for(const a of [-1,1]){
 box(3*s+a*.8,4.12,z,.04,1.16,.04,steel)
 panel(3*s,3.23,z+a*.074,2.25,.62,route,a<0?Math.PI:0)
 }
 }
}
// Low morning sun across the open track
const light=paint(512,512,c=>{
 const g=c.createLinearGradient(0,0,512,0)
 g.addColorStop(0,'#fff0c67a');g.addColorStop(.76,'#fff0c647');g.addColorStop(1,'#fff0c600')
 c.fillStyle=g;c.fillRect(0,0,512,512)
 c.globalCompositeOperation='destination-out'
 c.filter='blur(5px)'
 for(let y=-512;y<1024;y+=128){c.beginPath();c.moveTo(0,y);c.lineTo(512,y+200);c.lineWidth=10;c.stroke()}
},1,15)
panel(-2.77,.021,0,3.46,246,new T.MeshBasicMaterial({map:light,transparent:true,depthWrite:false}),0,true)
for(const [m,list] of batches){
 const mesh=new T.InstancedMesh(cube,m.isMaterial?m:new T.MeshLambertMaterial({color:m}),list.length)
 list.forEach((v,i)=>mesh.setMatrixAt(i,v));scene.add(mesh)
}
const pad=document.querySelector('#pad'),stick=pad.firstElementChild,hint=document.querySelector('#hint')
let yaw,pitch,moveId,lookId,x,y,dx=0,dy=0,keys={},walk=0
function reset(){
 camera.position.set(2,1.61,116.7)
 yaw=innerWidth<innerHeight?-.31:-.13;pitch=.035;dirty=true
}
reset()
document.querySelector('button').onclick=reset
function resize(){
 if(!hint.hidden) reset()
 dirty=true
 camera.aspect=innerWidth/innerHeight
 camera.fov=camera.aspect<1?86:62
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2200000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight)
}
resize();window.onresize=resize
const clamp=T.MathUtils.clamp
function steer(e){
 const r=pad.getBoundingClientRect()
 dx=e.clientX-r.x-r.width/2;dy=e.clientY-r.y-r.height/2
 const n=Math.max(34,Math.hypot(dx,dy))
 dx/=n;dy/=n
 stick.style.transform='translate('+dx*30+'px,'+dy*30+'px)'
}
pad.onpointerdown=e=>{
 if(moveId!=null)return
 moveId=e.pointerId;pad.setPointerCapture(moveId);steer(e)
}
renderer.domElement.onpointerdown=e=>{
 if(lookId!=null)return
 lookId=e.pointerId;x=e.clientX;y=e.clientY;e.target.setPointerCapture(lookId)
}
window.onpointermove=e=>{
 if(moveId===e.pointerId)steer(e)
 if(lookId===e.pointerId){
 dirty=true; yaw-=(e.clientX-x)*.005;pitch=clamp(pitch-(e.clientY-y)*.005,-1.42,1.42)
 x=e.clientX;y=e.clientY;hint.hidden=true
 }
}
window.onpointerup=window.onpointercancel=window.onlostpointercapture=e=>{
 if(moveId===e.pointerId){dx=dy=0;moveId=null;stick.style.transform=''}
 if(lookId===e.pointerId)lookId=null
}
window.onkeydown=e=>keys[e.code]=1
window.onkeyup=e=>keys[e.code]=0
window.onblur=()=>{keys={};dx=dy=0;lookId=moveId=null;stick.style.transform=''}
const clock=new T.Clock()
function free(x,z){
 return Math.abs(x)<4.18&&Math.abs(z)<122.6&&!obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
renderer.setAnimationLoop(()=>{
 const dt=Math.min(.08,clock.getDelta())
 const a=dx+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
 const b=dy+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)
 const step=dt*2.8/Math.max(1,Math.hypot(a,b)),p=camera.position
 const nx=p.x+step*(a*Math.cos(yaw)+b*Math.sin(yaw)),nz=p.z+step*(b*Math.cos(yaw)-a*Math.sin(yaw))
 const prev=p.clone()
 if(free(nx,p.z))p.x=nx
 if(free(p.x,nz))p.z=nz
 const delta=p.distanceTo(prev)
 if(delta>.001)hint.hidden=true
 walk+=delta*4.6
 p.y=T.MathUtils.lerp(p.y,1.61+(delta ? .023*Math.sin(walk):0),Math.min(1,dt*14))
 camera.rotation.set(pitch,yaw,0,'YXZ')
 updateSound()
 if(dirty||delta||Math.abs(prev.y-p.y)>.00001){renderer.render(scene,camera);dirty=false}
})

// One spatial source at a time. Release long recordings after playback.
const sound=document.querySelector('#sound')
const events=[
 ['bell',3,0,0,.8,1],['depart1',-10,4,-60,.85,4],
 ['pass',-15,-39,39,.85,5],['stop',-11,-65,0,.7,.2],
 ['brake',-11,0,0,.52,.4],['door',4.55,0,0,.95,6],
 ['run1',-22,50,-90,.65,3],['horn',-13,-8,-8,.48,1],
 ['depart2',-12,0,-65,1,5],['run2',-21,-70,70,.62,5]
]
let listener,source,enabled=false,eventIndex=0,startZ,startTime,waiting=false
const clipURL=name=>'audio/'+name+'.mp3'
function status(){
 sound.textContent=enabled?'消音':'音を出す'
 sound.setAttribute('aria-pressed',String(enabled))
}
function soundError(error){
 console.warn(error)
 enabled=false;status();sound.textContent='再試行'
 listener?.context.suspend()
}
async function nextSound(){
 waiting=true
 try{
 const [name,x,from,,gain]=events[eventIndex]
 const response=await fetch(clipURL(name))
 if(!response.ok)throw Error(name)
 const buffer=await listener.context.decodeAudioData(await response.arrayBuffer())
 source.setBuffer(buffer)
 source.setVolume(gain)
 startZ=Math.round(camera.position.z/8)*8
 if(name==='door')startZ=clamp(startZ,-128,106)
 source.position.set(x,name==='bell'?3:1.5,startZ+from)
 source.updateMatrixWorld(true)
 startTime=listener.context.currentTime
 source.play()
 }catch(e){soundError(e)}
 finally{waiting=false}
}
function updateSound(){
 if(!enabled||waiting||!source?.buffer)return
 const elapsed=listener.context.currentTime-startTime
 const [,,from,to,,pause]=events[eventIndex]
 const duration=source.buffer.duration
 source.position.z=startZ+T.MathUtils.lerp(from,to,Math.min(1,elapsed/duration))
 source.updateMatrixWorld(true)
 if(elapsed>duration+pause){
 eventIndex=(eventIndex+1)%events.length
 nextSound()
 }
}
sound.disabled=false
sound.onclick=async()=>{
 try{
 if(!listener){
 listener=new T.AudioListener()
 camera.add(listener)
 camera.updateMatrixWorld(true)
 source=new T.PositionalAudio(listener)
 source.setRefDistance(8)
 source.setRolloffFactor(.85)
 }
 enabled=!enabled;status()
 if(!enabled||document.hidden)return await listener.context.suspend()
 await listener.context.resume()
 if(enabled&&!source.buffer&&!waiting)nextSound()
 }catch(e){soundError(e)}
}
document.addEventListener('visibilitychange',()=>{
 if(!enabled)return
 const ctx=listener.context
 ;(document.hidden?ctx.suspend():ctx.resume()).catch(soundError)
})
