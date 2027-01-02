import * as T from '../piyo-ops/three.module.min.js'

export function surfer(scene,body){
 const board=new T.Group()
 scene.add(board)
 function layer(color,w,y,l){
   const m=new T.Mesh(new T.SphereGeometry(1,28,12),new T.MeshStandardMaterial({color}))
   m.scale.set(w,.065,l)
   m.position.y=y
   board.add(m)
 }
 layer(0x004759,.43,0,1.08)
 layer(0xffb837,.42,.035,1.07)
 layer(0xfff1bb,.13,.052,1.04)
 const velocity=new T.Vector3()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const foam=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xbffffa}),32)
 foam.frustumCulled=false
 foam.count=0
 scene.add(foam)
 const trail=[],bubble=new T.Object3D()
 let glide=0,roll=0
 return (move,wet,dt,time,yaw)=>{
   const p=body.position
   const active=wet&&move.lengthSq()>.005
   glide=active?Math.min(1,glide+dt/.6):0
   const speed=5+5.5*glide*glide*(3-2*glide)
   const turn=velocity.clone().cross(move).y/10
   // ピヨカートと同じく、旋回中は進行方向と体の向きに少し差を残す。
   if(active)velocity.lerp(move.multiplyScalar(speed),1-Math.exp(-dt*10))
   else velocity.copy(move).multiplyScalar(5)
   p.addScaledVector(velocity,dt)
   p.x=T.MathUtils.clamp(p.x,-8,8)
   p.z=T.MathUtils.clamp(p.z,-11,11)
   roll=T.MathUtils.lerp(roll,active&&!reduced.matches?turn*.35:0,1-Math.exp(-dt*12))
   body.rotation.set(0,yaw,roll,'YXZ')
   board.visible=active
   document.body.classList.toggle('surfing',active)
   if(!active){
     p.y=Math.abs(Math.sin(time*.012))*.08*move.length()
     if(!wet)trail.length=0
   }else{
     const heading=Math.atan2(-velocity.x,-velocity.z)
     board.rotation.set(.075,heading,roll,'YXZ')
     board.position.copy(p).setY(.115)
     p.y=.21
     for(const side of [-1,1]){
       const pos=new T.Vector3(side*.36,.05,.32).applyQuaternion(board.quaternion).add(board.position)
       trail.push({pos,born:time,dir:new T.Vector3(side,0,0).applyQuaternion(board.quaternion)})
     }
   }
   while(trail.length>32||trail.length&&time-trail[0].born>360)trail.shift()
   foam.count=trail.length
   trail.forEach(({pos,born,dir},i)=>{
     const t=(time-born)/360
     bubble.position.copy(pos).addScaledVector(dir,t*.52)
     bubble.position.y=.05+.32*Math.sin(t*Math.PI)
     bubble.scale.setScalar(.093*(1-t))
     bubble.updateMatrix()
     foam.setMatrixAt(i,bubble.matrix)
   })
   foam.instanceMatrix.needsUpdate=true
 }
}
