import * as T from './three.module.min.js'
const {PI,sin,cos,atan2}=Math
const waterline=-1.28
// Two alpha WebP atlases. Length prefix keeps the existing static server compatible.
async function loadHarbor(){
 const bytes=await fetch(new URL('./harbor.bin',import.meta.url)).then(r=>r.arrayBuffer())
 const split=4+new DataView(bytes).getUint32(0,true)
 return Promise.all([bytes.slice(4,split),bytes.slice(split)].map(async data=>{
  const url=URL.createObjectURL(new Blob([data],{type:'image/webp'}))
  try{
   const map=await new T.TextureLoader().loadAsync(url)
   map.colorSpace=T.SRGBColorSpace
   return map
  }finally{URL.revokeObjectURL(url)}
 }))
}

const bounds=[
 [2,129,761,317],[774,45,1534,317],[2,375,767,631],[776,348,1533,631],
 [2,682,763,954],[773,679,1534,954],
 [24,2,773,335],[804,1,1522,334],[81,345,690,666],[780,422,1517,639],
 [2,677,766,1007],[776,677,1533,1004]
]
export function harbor({kit,square,fixed,node,mesh,cube,plane,bar,drum,ring,iron,brass,bulb,white,red,dark,glow,sky,roadN,tide,batch,depot}){
 const coast=node(square)
 const post=new T.CylinderGeometry(1,1,1,10)
 const timber=(p,color,x,y,z,r,h)=>mesh(p,post,color,x,y,z,r,h,r)
 // Sample the bay panorama with wind-disturbed coordinates, fading to the real
 // horizon. No reflection camera, dynamic lights or per-frame texture uploads.
 const sea=new T.ShaderMaterial({
  uniforms:{bay:{value:sky},wave:{value:roadN},tide},
  vertexShader:`varying vec3 world;
   void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`varying vec3 world;
   uniform sampler2D bay,wave;
   uniform float tide;
   void main(){
    vec3 v=normalize(world-cameraPosition);
    vec2 p=world.xz*.018;
    float swell=sin(world.z*2.65+world.x*.91+tide+sin(world.x*1.61-tide))*.28;
    vec2 n=texture2D(wave,p+vec2(.009,.021)*tide).rg+
           texture2D(wave,p*2.17-vec2(.013,.009)*tide).gr-1.;
    n=.42*n+vec2(swell*.18,swell*.32);
    float u=fract((atan(v.z,-v.x)-3.45)/6.2831853);
    float h=clamp(.478+v.y*.39, .075,.478);
    float sampleU=clamp(u+n.x*.016,0.,1.);
    vec3 skyColor=texture2D(bay,vec2(sampleU,h+.024*n.y)).rgb;
    if(sampleU>.96)skyColor=mix(skyColor,texture2D(bay,vec2(1.-sampleU,h+.024*n.y)).rgb,smoothstep(.96,1.,sampleU));
    float glint=pow(max(0.,dot(normalize(v.xz),vec2(-.857,-.515))),42.);
    vec3 color=mix(skyColor,vec3(.015,.088,.115),smoothstep(.04,.56,-v.y)*.92);
    color*=clamp(.92+n.y*.64,.57,1.48);
    color+=vec3(1.,.58,.23)*glint*(.09+smoothstep(.13,.37,n.y)*1.48);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
 const surface=mesh(coast,plane,sea,0,waterline,0,136,136,1)
 surface.rotation.x=-PI/2
 const islands=node(coast),boats=[],plants=node(coast)
 const art=bounds.map(([l,t,r,b])=>{
  const geom=plane.clone(),uv=geom.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,(l+uv.getX(i)*(r-l))/1536,1-(b-uv.getY(i)*(b-t))/1024)
  return geom
 })
 const cutout=new T.MeshBasicMaterial({alphaTest:.46,side:T.DoubleSide,toneMapped:false,fog:false})
 const coastMat=cutout.clone(),vesselMat=cutout.clone(),flowers=cutout.clone()
 coastMat.color.set(0xffebdb)
 const shadow=new T.MeshBasicMaterial({color:0x160c26,map:glow,transparent:true,opacity:.89,depthWrite:false})
 const reflection=coastMat.clone()
 reflection.transparent=true;reflection.depthWrite=false;reflection.alphaTest=.035
 reflection.onBeforeCompile=shader=>{
  shader.uniforms.tide=tide
  shader.fragmentShader='uniform float tide;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 uv=vMapUv;
   uv.x+=.004*sin(uv.y*1800.+tide*2.)+.006*cos(uv.y*600.-tide);
   vec4 ghost=texture2D(map,uv);
   diffuseColor*=ghost;
   diffuseColor.a*=.34+.105*sin(uv.y*1550.+tide*3.);
  `)
 }
 islands.visible=plants.visible=false
 loadHarbor().then(([rocks,props])=>{
  for(const m of [coastMat,reflection,vesselMat,flowers]){
   m.map=m===coastMat||m===reflection?rocks:props
   m.needsUpdate=true
  }
  islands.visible=plants.visible=true
  for(const b of boats)b.obj.visible=true
 }).catch(err=>console.warn('Harbor scenery unavailable',err))
 function sprite(parent,id,x,y,z,w,material,angle=atan2(-x,-z)){
  const [l,t,r,b]=bounds[id],h=w*(b-t)/(r-l)
  const m=mesh(parent,art[id],material,x,y+h/2,z,w,h,1)
  m.rotation.y=angle
  return m
 }
 function island(id,x,z,w){
  const yaw=atan2(-x,-z)
  sprite(islands,id,x,waterline-.04,z,w,coastMat,yaw)
  const [l,t,r,b]=bounds[id],length=w*(b-t)/(r-l)*1.52
  const group=node(islands,x,waterline+.016,z)
  group.rotation.y=yaw
  const mir=mesh(group,art[id],reflection,0,0,length/2,w,length,1)
  mir.rotation.x=PI/2
 }
 island(0,-10,38,24)
 island(1,20,44,33)
 island(2,-39,14,27)
 island(3,45,-8,32)
 island(4,-50,-7,19)
 island(5,42,21,19)
 island(4,-26,34,11)
 batch(islands)
 for(const o of islands.children)o.castShadow=o.receiveShadow=false
 function vessel(id,x,z,w,drift){
  const obj=sprite(coast,id,x,waterline-.16,z,w,vesselMat)
  obj.visible=false
  const wake=mesh(coast,plane,shadow,x,waterline+.023,z,w*1.48,w*.36,1)
  wake.rotation.order='YXZ';wake.rotation.x=-PI/2
  boats.push({obj,wake,x,z,y:obj.position.y,drift})
 }
 vessel(6,11.2,21.8,8.3,0)
 vessel(7,-25,5,6.8,4)
 vessel(8,2,31,6.7,6)
 vessel(9,25,-1,6,3)
 // Angled pairs of flower beds ensure the planting has volume from both sides.
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const x=8.83*s,z=9.5-j
   kit.planter(fixed,x,z)
   for(let i=0;i<3;i++)sprite(plants,j+10,x,.88,z,1.47,flowers,j*.53+i*1.047)
  }
  for(let j=0;j<5;j++){
   const x=s*(3.6+2.3*j)
   sprite(plants,(j+(s>0?1:0))%2+10,x,.2,12.85,2.59,flowers,.14*sin(j))
  }
 }
 batch(plants)
 for(const m of plants.children)m.castShadow=false
 // Lighthouse on rock shelf. Geometry sits just behind the island cutout.
 const tower=node(fixed,-10.32,.91,38.94)
 tower.rotation.y=-.26
 const stripe=(y,h,top,bottom,c)=>mesh(tower,new T.CylinderGeometry(top,bottom,h,18),c,0,y,0,1,1,1)
 for(let i=0;i<5;i++)stripe(i*1.26+.63,1.26,1.42-.13*(i+1),1.42-.13*i,i%2?red:white)
 drum(tower,iron,0,6.34,0,1.29,.22)
 for(let i=0;i<5;i++)drum(tower,brass,0,.02+i*1.26,0,1.447-.13*i,.065)
 drum(tower,bulb,0,7.15,0,.72,1.4)
 ring(tower,brass,0,6.99,0,1.19,.055)
 for(let i=0;i<10;i++){
  const a=i*PI*.2
  bar(tower,iron,[sin(a)*.76,6.42,cos(a)*.76],[sin(a)*.76,7.93,cos(a)*.76],.064)
  bar(tower,iron,[sin(a)*1.19,6.42,cos(a)*1.19],[sin(a)*1.19,7,cos(a)*1.19],.036)
 }
 stripe(8.24,.96,.14,1.15,red)
 drum(tower,brass,0,9.02,0,.065,.79)
 for(let i=0;i<3;i++){
  const h=1.06+2.43*i,z=-1.34+i*.25
  cube(tower,iron,0,h,z,.53,.84,.16)
  cube(tower,bulb,0,h,z-.095,.32,.58,.04)
  cube(tower,brass,0,h,z-.13,.046,.61,.032)
  cube(tower,brass,0,h,z-.13,.36,.06,.032)
 }
 const beacon=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffbd64,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}))
 coast.add(beacon);beacon.position.set(-10.03,8.16,37.96);beacon.scale.set(9,9,1)

 // Timber decking and lamps on the far side of the player boundary.
 const wood=0x73452f
 const mist=new T.MeshBasicMaterial({map:glow,color:0xffac46,transparent:true,opacity:.61,depthWrite:false,blending:T.AdditiveBlending})
 function pier(x,z,yaw,count){
  const dock=node(fixed,x,waterline+.56,z)
  dock.rotation.y=yaw
  const length=count*2
  cube(dock,iron,0,-.27,length/2,2.46,.41,length)
  for(let j=0;j<count*5;j++)kit.board(dock,j,0,0,j*.4+.2,2.65,.17,.385)
  for(const s of [-1,1])for(let j=0;j<=count;j++){
   const a=1.26*s,k=j*2
   timber(dock,wood,a,-.22,k,.15,1.66)
   timber(dock,iron,a,.5,k,.173,.2)
   if(j%3===0){
    timber(dock,brass,a,.74,k,.12,.35)
    timber(dock,bulb,a,1.07,k,.18,.38)
    timber(dock,iron,a,1.29,k,.235,.1)
    mesh(dock,plane,mist,a,1.07,k-.18,1.56,1.56,1).rotation.y=PI
   }
   if(j<count){
    bar(dock,brass,[a,.35,k],[a,.12,k+1],.027)
    bar(dock,brass,[a,.12,k+1],[a,.35,k+2],.027)
   }
  }
  depot.box(dock,.57,.54,length-.83,.91)
  depot.box(dock,-.39,.43,length-.7,.69)
 }
 pier(5,12.94,0,5)
 pier(-12.8,12.91,-.18,4)
 pier(15.7,-5.4,PI/2,4)
 for(const s of [-1,1]){
  cube(fixed,iron,s*15.7,-.8,0,.5,1.32,25.9)
  for(let i=0;i<3;i++){
   const x=s*(2.16+i*5.95)
   kit.lantern(fixed,x,12.7)
   mesh(fixed,plane,mist,x,1.73,12.51,1.65,1.65,1).rotation.y=PI
  }
  const life=node(fixed,s*3,.94,12.404)
  ring(life,red,0,0,0,.39,.102).rotation.x=0
  ring(life,brass,0,0,0,.521,.018).rotation.x=0
  for(const a of [-1,1])bar(life,iron,[a*.18,.29,0],[a*.18,.06,.244],.047)
  for(let j=0;j<4;j++){
   const a=j*PI/2+.7
   timber(life,white,.39*cos(a),.39*sin(a),0,.11,.182).rotation.z=a
   bar(life,white,[.45*cos(a),.45*sin(a),0],[.53*cos(a),.53*sin(a),0],.029)
  }
 }
 cube(fixed,iron,0,-.8,12.65,31.66,1.32,.55)
 return (t,cam)=>{
  surface.position.set(cam.position.x,waterline,cam.position.z)
  beacon.material.opacity=.22+.78*Math.pow(.5+.5*cos(t*1.55),10)
  for(const {obj,wake,x,y,z,drift} of boats){
   obj.position.y=y+.058*sin(1.8*t+x)
   obj.position.x=x+(z>25?drift*sin(.086*t):0)
   obj.position.z=z+(z<10?drift*sin(.12*t+x):0)
   obj.rotation.order='YXZ'
   obj.rotation.y=atan2(cam.position.x-obj.position.x,cam.position.z-obj.position.z)
   obj.rotation.z=.012*sin(t*1.35+z)
   wake.visible=obj.visible
   wake.position.x=obj.position.x;wake.position.z=obj.position.z
   wake.rotation.y=obj.rotation.y
  }
 }
}
