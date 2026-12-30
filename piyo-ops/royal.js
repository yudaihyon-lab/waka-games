import * as T from './three.module.min.js'

// The finial and radial measurements are baked from the Hunyuan3D mesh.
// Work in reference pixels to keep the enamel, crests and handle registered.
import shape from './royal-data.js'
const {PI,sin,cos,hypot}=Math
export function royalDispenser({parent,node,mesh,loader,bulb,egg,flare}){
 const root=node(parent,6.28,0,6.34)
 root.rotation.y=-.73
 root.scale.setScalar(.00245)
 const map=loader.load('royal.jpg')
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const finish=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.51,roughness:.31,metalness:.46})
 const gold=new T.MeshStandardMaterial({color:0xf8a641,metalness:.65,roughness:.27})
 const make=(g,m=finish)=>mesh(root,g,m,0,0,0,1,1,1)
 const uv=(u,v)=>[u/898,1-v/1752]
 // Wrap clean strips of enamel around the back, with the controls only on the front.
 function turn(rows,body=false){
  const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),80,-PI)
  const {position,uv:tex}=g.attributes
  for(let i=0;i<position.count;i++){
   const [r,y,v,span,bow=0]=rows[i%rows.length]
   const x=position.getX(i),z=position.getZ(i),k=z/r
   let s=x/r
   if(k<.42)s=.785+.118*cos(5*(Math.acos(Math.max(-1,k))-1.13))
   const u=433+span*Math.abs(s)
   const py=v+bow*(1-Math.max(0,k))
   tex.setXY(i,...uv(u,py))
   if(body&&k>.48){
    const dx=span*x/r,dy=py-1047,d=hypot(dx,dy)
    const arch=Math.max(hypot(dx,Math.min(py-1450,0))-154,py-1583)
    let relief=T.MathUtils.clamp((153-d)*.6,0,29)+T.MathUtils.clamp((142-Math.abs(dx))*.75,0,36)*Math.max(0,1-(dy/39)**2)
    if(arch<17)relief+=Math.max(0,1-Math.abs(arch)/17)*18-Math.min(85,Math.max(0,-arch)*2.2)
    position.setZ(i,z+relief)
   }
  }
  g.computeVertexNormals()
  make(g)
 }
 const shell=[
  [421,0,1734,402,-50],[428,8,1729,412,-50],[428,59,1677,416,-53],
  [422,68,1668,414,-50],[409,72,1662,396,-50],[399,85,1651,390,-49],
  [396,122,1613,385,-49],[403,132,1601,391,-52],[402,144,1590,391,-55]
 ]
 const samples=shape.profile
 for(let i=0;i<=52;i++){
  const t=i/52,q=t*(samples.length-1),j=Math.min(samples.length-2,Math.floor(q))
  const r=231+(T.MathUtils.lerp(samples[j][1],samples[j+1][1],q-j)-304)*.993
  shell.push([r,149+686*t,1586-686*t,r*.98,-52*(1-t)])
 }
 turn(shell.concat([[238,840,895,229],[243,846,888,232],[242,877,860,234],[232,883,853,228]]),true)
 turn([[239,1348,368,235,13],[254,1352,355,245,19],[254,1396,312,243,21],
  [239,1401,307,230,20],[224,1410,301,219,16],[201,1436,278,198,10],[166,1460,254,163,8],
  [120,1476,237,118,8],[74,1487,225,73,6],[2,1490,224,1]])
 for(const y of [881,1349]){
  mesh(root,new T.CylinderGeometry(236,236,6,48),gold,0,y,0,1,1,1)
 }
 const crown=new T.BufferGeometry(),v=[],st=[]
 for(let i=0;i<shape.xyz.length;i+=3){
  const x=shape.xyz[i]*.082+3,h=shape.xyz[i+1]*.0001,z=shape.xyz[i+2]*.082
  const y=1481+(h-.744)*1000
  const tilt=.29*T.MathUtils.smoothstep(h,.86,.91)
  v.push(x,1598+(y-1598)*cos(tilt)-z*sin(tilt),z*cos(tilt)+(y-1598)*sin(tilt))
  st.push(...uv(435+x*.89,Math.max(19,1737-y)))
 }
 crown.setAttribute('position',new T.Float32BufferAttribute(v,3))
 crown.setAttribute('uv',new T.Float32BufferAttribute(st,2))
 crown.setIndex(shape.tri)
 crown.computeVertexNormals()
 make(crown)
 for(let i=0;i<14;i++){
  const a=i*PI/7
  egg(root,bulb,255*sin(a),1374,255*cos(a),31,31,31)
  flare(root,273*sin(a),1374,273*cos(a),124,124).rotation.y=a
 }
 // Two close-packed tiers and a loose top row, with a two-tone crack around each egg.
 const palette=[0xffb527,0xef7091,0x68ccd2,0xa985e9,0x80ce97]
 const eggGeo=new T.SphereGeometry(1,16,12),p=eggGeo.attributes.position
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),s=1-.12*y
  p.setXYZ(i,p.getX(i)*s,y,p.getZ(i)*s)
 }
 eggGeo.computeVertexNormals()
 const capsules=new T.MeshStandardMaterial({roughness:.19,metalness:.12})
 capsules.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 shellUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shellUV=uv;')
  shader.fragmentShader='varying vec2 shellUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float crack=.42+.24*abs(fract(shellUV.x*12.)-.5);
   diffuseColor.rgb=mix(vec3(1.,.77,.49),diffuseColor.rgb,smoothstep(crack-.012,crack+.012,shellUV.y));
   diffuseColor.rgb*=.65+.35*smoothstep(.0,.65,shellUV.y);
   `)
 }
 const paints=palette.map(color=>{
  const mat=capsules.clone()
  mat.color.set(color)
  mat.onBeforeCompile=capsules.onBeforeCompile
  return mat
 })
 let id=0
 for(const [n,r,y] of [[11,213,947],[5,95,963],[13,260,1054],[6,130,1075],[8,175,1160],[1,0,1156]]){
  for(let i=0;i<n;i++,id++){
   const a=i*2*PI/n+y*.24
   const o=mesh(root,eggGeo,paints[(id*3+Math.floor(y/100))%5],r*sin(a),y+14*sin(id*42),r*cos(a),63,76,63)
   o.rotation.set(1.12*cos(id*4.9),a+.38*sin(id),sin(2.2*id)*1.47)
  }
 }
 // Rim reflections only, no screen copy or refraction pass.
 const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`varying vec3 N,V;
   void main(){vec4 v=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-v.xyz;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec3 N,V;
   void main(){
    vec3 n=normalize(N),v=normalize(V);
    float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
    vec2 q=reflect(-v,n).xy;
    float gleam=smoothstep(.85,1.,abs(q.x)*.78+q.y*.58);
    vec2 w=mat2(.94,.34,-.34,.94)*(q-vec2(-.68,.49));
    float window=(1.-smoothstep(.15,.18,max(abs(w.x),abs(w.y))))*smoothstep(.009,.023,min(abs(w.x),abs(w.y)));
    gl_FragColor=vec4(.97,.96,.94,.14+.52*rim+.29*gleam+.62*window);
   }`})
 mesh(root,new T.SphereGeometry(1,48,26,0,2*PI,.81,1.52),glass,0,1116,0,355,333,355)
}
