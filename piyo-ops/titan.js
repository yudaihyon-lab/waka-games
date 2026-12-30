// The final encounter uses an open, bounded landing pad so every ripple is readable.
export function crater({T,node,cube,egg,glow,batch,scene,asphalt,metal,concrete}){
 const group=node(scene),walls=[]
 const floor=cube(group,asphalt,0,-.15,0,48,.3,48)
 floor.receiveShadow=true
 const trim=new T.MeshBasicMaterial({color:0xff7636})
 const structure=node(group)
 for(let i=0;i<4;i++){
  const side=node(structure)
  side.rotation.y=i*Math.PI/2
  cube(side,concrete,0,.58,-20.4,42,1.16,.8)
  cube(side,metal,0,1.2,-20.4,42,.16,.95)
  for(let j=-4;j<=4;j++){
   cube(side,trim,j*4.6,.83,-19.98,2.1,.085,.05)
   const tower=node(side,j*5,0,-29-Math.abs(j%3)*3)
   const h=6+Math.sin(j*27+i)*3
   cube(tower,metal,0,h/2,0,4.3,h,5)
   cube(tower,concrete,0,h+.25,0,4.6,.5,5.3)
   for(let k=0;k<3;k++)cube(tower,trim,k-1,h-.8,2.52,.65,.24,.08)
  }
  for(const sign of [-1,1]){
   const mast=node(side,sign*16,0,-22)
   cube(mast,metal,0,5,0,.47,10,.47)
   cube(mast,0x263043,0,10,0,3.1,1.5,.48)
   for(let j=-1;j<=1;j++)egg(mast,trim,j*.95,10,.25,.8,.8,.24)
   glow(group,Math.sin(-side.rotation.y)*22+Math.cos(side.rotation.y)*sign*16,10,-22*Math.cos(side.rotation.y)-Math.sin(side.rotation.y)*sign*16,0xff8742,7,5)
  }
  const b=new T.Box3().setFromCenterAndSize(new T.Vector3(0,1,-20.4),new T.Vector3(42,3,.8))
  walls.push(b.applyMatrix4(new T.Matrix4().makeRotationY(side.rotation.y)))
 }
 batch(structure)
 for(const radius of [7,7.4,15,18]){
  const ring=node(group,0,.012,0,new T.Mesh(new T.RingGeometry(radius-.09,radius,96),new T.MeshStandardMaterial({color:0xe0a752})))
  ring.rotation.x=-Math.PI/2
 }
 return {group,walls}
}
export function colossal(base,{T,egg,cube,node,batch,glow}){
 const root=base.clone(),body=root.children[0],armor=node(body)
 const lava=new T.MeshBasicMaterial({color:0xff450a})
 const gold=0xffb127,iron=0x262039
 for(const s of [-1,1]){
  egg(armor,iron,s*.94,-.24,0,.94,.98,1.57)
  for(let k=0;k<3;k++){
   const spike=node(armor,s*(.96+.14*k),.14-k*.06,.4-k*.36,new T.Mesh(new T.ConeGeometry(.18,.75,6),new T.MeshStandardMaterial({color:gold})))
   spike.rotation.z=-s*(.36+k*.19)
   cube(armor,lava,s*(.83+.16*k),-.32,.73,.077,.4,.085).rotation.z=-s*.36
  }
  cube(armor,iron,s*.49,1.07,1,.82,.2,.16).rotation.z=s*.39
  glow(body,s*.42,.8,1.075,0xff3300,.96,.84)
 }
 for(const [size,c,z] of [[.55,iron,1],[.44,gold,1.07],[.32,lava,1.14]]){
  cube(armor,c,0,-.54,z,size,size,.15).rotation.z=Math.PI/4
 }
 batch(armor)
 glow(body,0,-.54,1.29,0xff3900,1.68,1.68)
 root.scale.setScalar(5.6)
 return root
}
export function shockRing(T){
 const ring=new T.Group()
 for(const [inside,color,opacity,height] of [[.88,0xff4011,.44,.06],[.975,0xffed85,1,.13],[.994,0xff6420,.9,.23]]){
  const m=new T.Mesh(new T.RingGeometry(inside,1,112),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
  m.rotation.x=-Math.PI/2;m.position.y=height;ring.add(m)
 }
 const wall=new T.Mesh(new T.CylinderGeometry(1,.985,.42,112,1,true),new T.MeshBasicMaterial({color:0xff611b,transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide}))
 wall.position.y=.21;ring.add(wall)
 return ring
}
