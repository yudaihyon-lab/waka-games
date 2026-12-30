import * as T from './three.module.min.js'

// The same set of panels wraps the curved roof, service towers and shop walls.
export function buildDepot({fixed,square,node,mesh,plane,cube,loader,board,pads,colors,block,bright,haze,flare,bar,drum,iron,brass,paint,bulb,dark,picture}){
 const map=loader.load('hangar.jpg')
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const steel=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.22,roughness:.66,metalness:.21})
 const illuminated=new T.MeshBasicMaterial({map,toneMapped:false})
 const {PI,atan2,hypot}=Math
 const strips=[
  [0,.5,1,1],
  [0,0,.25,.5],[.25,0,.5,.5],[.5,0,.75,.5],[.75,0,1,.5]
 ]
 const panels=strips.map(([l,b,r,t])=>{
  const g=plane.clone(),a=g.attributes.uv
  for(let i=0;i<4;i++)a.setXY(i,l+.004+(r-l-.008)*a.getX(i),b+.008+(t-b-.016)*a.getY(i))
  return g
 })
 function panel(p,n,x,y,z,w,h,angle=0){
  const face=mesh(p,panels[n],n===0?illuminated:steel,x,y,z,w,h,1)
  face.rotation.y=angle
  return face
 }
 function box(p,x,y,z,w){
  cube(p,iron,x,y,z,w,w,w)
  for(let i=0;i<4;i++){
   const a=i*PI/2
   panel(p,3,x+Math.sin(a)*w*.503,y,z+Math.cos(a)*w*.503,w,w,a)
  }
  panel(p,3,x,y+w*.503,z,w,w).rotation.x=-PI/2
 }
 const hall=node(fixed,0,0,-7.48)
 block(0,-10.15,31,6.0,9.8)
 // Continuous roof skin and parapet. Each strip shares endpoints with its neighbours.
 const height=x=>11.36-5.35*(x/15.5)**2
 const gable=plane.clone(),gp=gable.attributes.position
 for(let i=0;i<31;i++){
  const l=i-15.5,r=l+1,x=l+.5,h1=height(l),h2=height(r)
  const a=atan2(h2-h1,1),w=hypot(h2-h1,1)
  const skin=gable.clone(),pos=skin.attributes.position,uv=skin.attributes.uv
  for(let j=0;j<4;j++){
   const y=gp.getY(j)>0?(gp.getX(j)<0?h1:h2):5.28
   pos.setY(j,y)
   uv.setXY(j,.004+((i%5)+uv.getX(j))*.048,.012+.475*(y-5.28)/5.76)
  }
  mesh(hall,skin,steel,x,0,.008,1,1,1)
  const h=(h1+h2)/2
  cube(hall,iron,x,h,-3.2,w+.012,.19,7.31).rotation.z=a
  cube(hall,brass,x,h-.11,.46,w+.008,.068,.1).rotation.z=a
  if(i%2===0){
   cube(hall,iron,x,(h+5.27)/2,.072,.087,h-5.27,.13)
   cube(hall,iron,x,h+.115,-3.2,.065,.09,7.25)
  }
 }
 cube(hall,iron,0,2.65,-6.45,31,5.3,.24)
 cube(hall,iron,0,5.47,-2.97,31,.4,6.4)
 cube(hall,brass,0,5.65,.27,31,.07,.19)
 // Raised enamel sign with a rolled edge, goosenecks and pools of light.
 cube(hall,iron,0,7.88,.23,15.48,3.97,.37)
 panel(hall,0,0,7.88,.43,15.3,3.88)
 for(const s of [-1,1]){
  cube(hall,brass,0,7.88+s*1.96,.44,15.46,.068,.08)
  cube(hall,brass,s*7.69,7.88,.44,.063,3.98,.08)
  const x=s*5.5
  bar(hall,iron,[x,9.43,.41],[x,8.65,.86],.058)
  drum(hall,iron,x,8.53,.86,.42,.14)
  drum(hall,bulb,x,8.44,.86,.317,.058)
  flare(hall,x,8.18,1.12,2.64,1.56)
  // Side maintenance columns and rain pipes.
  const wing=node(hall,s*14.7,0,0)
  cube(wing,iron,0,2.7,-3,1.6,5.4,6.6)
  for(let j=0;j<3;j++){
   panel(wing,4,0,1+j*1.72,.325,1.53,1.66)
   panel(wing,1,.82*s,2.85,-.87-2.04*j,2.05,5.68,s*PI/2)
  }
  for(const x of [-.66,.66])drum(wing,brass,x,2.95,.44,.09,5.91)
  for(let j=0;j<4;j++)cube(wing,iron,0,.48+1.57*j,.56,1.62,.065,.11)
  panel(hall,4,s*10.23,6.88,.11,2.71,2.17)
  for(let j=0;j<2;j++)bar(hall,brass,[s*8.32,5.84+j*.18,.27],[s*14,5.84+j*.18,.27],.05)
 }
 const doors=[]
 for(const [i,x] of pads.entries()){
  const p=node(hall,x,0,0),neon=bright(colors[i]),halo=haze(colors[i])
  picture(p,1,0,2.61,-6.29,6.28,5.22)
  cube(p,dark,0,.003,-3.11,6.25,.017,6.57)
  flare(p,0,.025,-2.62,4.9,6.3).rotation.x=-PI/2
  // Keep moving steel shutters separate from the static batch.
  const shutter=panel(square,2,x,2.66,-7.69,5.68,2.24)
  doors.push(shutter)
  for(const s of [-1,1]){
   cube(p,iron,s*3.18,2.67,-3.02,.54,5.34,6.72)
   panel(p,1,s*2.899,2.57,-3.06,6.18,5.15,-s*PI/2)
   panel(p,4,s*3.18,2.68,.36,.51,5.31)
   cube(p,iron,s*2.94,2.17,.41,.24,4.34,.37)
   cube(p,neon,s*2.85,2.15,.611,.077,4.3,.076)
   cube(p,neon,s*2.85,.014,3.48,.085,.018,5.72)
   cube(p,neon,0,.014,3.48+s*2.85,5.73,.018,.085)
   flare(p,s*2.85,2.2,.67,1,6,halo)
   flare(p,s*2.72,.029,3,1.2,6,halo).rotation.x=-PI/2
   bar(p,iron,[s*2.94,4.22,.4],[s*2.17,5.09,.4],.194)
   bar(p,neon,[s*2.85,4.28,.61],[s*2.17,5,.61],.047)
   for(let j=0;j<3;j++){
    cube(p,neon,s*(1.55+j*.26),.018,5.91,.12,.015,.4).rotation.y=.52
    cube(p,iron,s*2.82,2.65,-1.2-2.28*j,.21,5.29,.17)
   }
   cube(p,paint,s*1.61,.022,-3,.068,.016,6)
   cube(p,iron,s*3.07,.82,.53,.51,1.64,.29)
   for(let j=0;j<6;j++)cube(p,paint,s*3.07,.15+j*.25,.69,.41,.11,.044).rotation.z=s*.42
   box(p,s*2.3,.44,.47,.88)
   block(x+s*2.3,-7.01,.88,.88,.9)
   box(p,s*2.18,.55,-2.34,1.1)
   if((s===1)===(i%2===0))box(p,s*2.24,1.52,-2.34,.84)
  }
  for(const z of [-1.56,-4.14]){
   cube(p,iron,0,4.52,z,5.73,.22,.18)
   cube(p,bulb,0,4.35,z,2.18,.085,.17)
   flare(p,0,4.21,z+.11,4,1.57)
  }
  cube(p,iron,0,4.04,.18,5.67,2.39,.52)
  panel(p,1,0,4.02,.45,5.63,2.38)
  cube(p,neon,0,5,.61,4.41,.086,.09)
  cube(p,iron,0,5.38,.42,1.48,.2,.56)
  cube(p,bulb,0,5.3,.72,1.25,.11,.12)
  flare(p,0,5.3,.75,4,1.65)
  cube(p,iron,0,3.92,.52,4.47,1.69,.17)
  board(x,3.92,-6.867,4.33,1.53)
 }
 return {panel,box,update(dt,occupied){
  const ease=1-Math.exp(-dt*3.8)
  doors.forEach((m,i)=>{m.position.y+=((occupied[i]?4.12:2.66)-m.position.y)*ease})
 }}
}
