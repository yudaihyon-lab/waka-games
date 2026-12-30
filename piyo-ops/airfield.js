import * as T from './three.module.min.js'
const {PI,sin,cos,hypot}=Math
const tau=PI*2
export function airfield({square,node,mesh,cube,egg,plane,batch,loader,road,roadN,rust,rustN,surface,board,pads,colors}){
 const fixed=node(square), obstacles=[], V=T.Vector3
 const block=(x,z,w,d,h)=>obstacles.push(new T.Box3(new V(x-w/2,0,z-d/2),new V(x+w/2,h,z+d/2)))
 const pool={x:-6.14,z:5.76,r:2.03}
 const spheres=[new T.Sphere(new V(pool.x,2.42,pool.z),1.68),new T.Sphere(new V(pool.x,-1.65,pool.z),2.97)]
 const ray=new T.Ray,hit=new V
 function distance(origin,dir,len){
  ray.set(origin,dir)
  for(const b of spheres)if(ray.intersectSphere(b,hit))len=Math.min(len,origin.distanceTo(hit)-.16)
  for(const b of obstacles)if(ray.intersectBox(b,hit))len=Math.min(len,origin.distanceTo(hit)-.21)
  return Math.max(0,len)
 }
 function clear({x,z}){
  return Math.abs(x)<15&&Math.abs(z)<12&&hypot(x-pool.x,z-pool.z)>pool.r+.38&&
   !obstacles.some(b=>x>b.min.x-.38&&x<b.max.x+.38&&z>b.min.z-.38&&z<b.max.z+.38)
 }
 const bright=color=>new T.MeshBasicMaterial({color,toneMapped:false})
 const iron=surface(rust,rustN,0x514d49,.6,.35),brass=surface(rust,rustN,0xeab467,.38,.48)
 const bronze=surface(rust,rustN,0xd9ae78,.41,.46),white=0xebe2c9,dark=0x252733,red=0xb62921
 const bulb=bright(0xffe5aa),paint=0xe59b2c
 const atlas=loader.load('depot.jpg');atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
 const panel=new T.MeshStandardMaterial({map:atlas,roughness:.67,metalness:.26})
 const inside=new T.MeshBasicMaterial({map:atlas,toneMapped:false})
 function picture(p,n,x,y,z,w,h){
  const g=plane.clone(),uv=g.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,.004+.5*(n%2)+.492*uv.getX(i),.004+(n<2?.5:0)+.492*uv.getY(i))
  return mesh(p,g,n?inside:panel,x,y,z,w,h,1)
 }
 function sign(p,text,x,y,z,w,h,color='#fff0cd'){
  const c=document.createElement('canvas');c.width=768;c.height=160
  const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.textAlign='center';ctx.font='1000 132px Arial'
  ctx.fillText(text,384,128,745)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  return mesh(p,plane,new T.MeshBasicMaterial({map,alphaTest:.42,toneMapped:false}),x,y,z,w,h,1)
 }
 const tube=new T.CylinderGeometry(1,1,1,24),rod=new T.CylinderGeometry(1,1,1,8)
 const drum=(p,c,x,y,z,r,h)=>mesh(p,tube,c,x,y,z,r,h,r)
 function bar(p,c,a,b,r){
  const v=new V(...a),d=new V(...b).sub(v),m=mesh(p,rod,c,...v.addScaledVector(d,.5).toArray(),r,d.length(),r)
  m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return m
 }
 function ring(p,c,x,y,z,r,t){
  const m=mesh(p,new T.TorusGeometry(r,t,7,40),c,x,y,z,1,1,1)
  m.rotation.x=PI/2;return m
 }
 function crate(p,x,y,z,s){
  cube(p,0x915833,x,y,z,s,s,s)
  for(const a of [-1,1]){
   cube(p,iron,x+s*.37*a,y,z,.07,s*1.04,s*1.05)
   cube(p,brass,x,y+s*.4*a,z,s*1.02,.065,s*1.02)
  }
  cube(p,0xcd9455,x,y,z+s*.51,s*1.16,.09,.06).rotation.z=.74
 }
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 for(const [t,a] of [[0,1],[.24,.48],[.65,.12],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 const glow=new T.CanvasTexture(c)
 const haze=color=>new T.MeshBasicMaterial({map:glow,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.54})
 const amber=haze(0xff9a3a)
 const flare=(p,x,y,z,w,h,m=amber)=>mesh(p,plane,m,x,y,z,w,h,1)
 const wet=surface(road,roadN,0x96929a,.31,.18)

 // Pools of reflected light broken up by the asphalt normal map.
 wet.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 plazaPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n plazaPoint=position;')
  shader.fragmentShader='varying vec3 plazaPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 uvRoad = plazaPoint.xz;
    vec2 rough = texture2D(normalMap,uvRoad*.065).rg-.5;
    float puddle = smoothstep(.026,.105,texture2D(map,uvRoad*.075+rough*.125).r);
    vec2 lane = uvRoad + rough*2.;
    float streak = exp(-abs(lane.x+5.6+.18*lane.y)*.88);
    float lamp = exp(-abs(mod(lane.x,7.)-3.5)*1.7)*exp(-abs(lane.y+5.)*.24);
    outgoingLight *= vec3(.97,.76,.70)*(1.-.32*puddle);
    outgoingLight += vec3(1.,.48,.15)*(.15+1.1*puddle)*(streak+lamp);
    #include <opaque_fragment>
  `)
 }
 cube(fixed,wet,0,-.24,0,32,.48,26)
 for(const s of [-1,1]){
  cube(fixed,iron,15.65*s,.22,0,.6,.44,26)
  cube(fixed,iron,0,.22,12.65*s,31,.44,.6)
  for(let i=-12;i<=12;i+=2){
   bar(fixed,iron,[15.65*s,0,i],[15.65*s,1.1,i],.055)
   bar(fixed,iron,[i,0,12.65*s],[i,1.1,12.65*s],.055)
  }
  bar(fixed,brass,[15.65*s,1,-13],[15.65*s,1,13],.045)
  bar(fixed,brass,[-15,1,12.65*s],[15,1,12.65*s],.045)
  for(let i=0;i<9;i++)cube(fixed,white,2.1*s,.006,2+i*1.26,.52,.009,.65)
 }
 for(let i=0;i<60;i++){
  const t=i/59,x=-1.35+1.45*sin(t*PI),z=12-13*t
  cube(fixed,paint,x,.007,z,.14,.01,.27).rotation.y=-Math.atan(1.45*PI*cos(t)/13)
 }
 // Barrel roof and radial steel ribs
 for(const s of [-1,1]){
  const x=s*3.76
  cube(fixed,iron,x,.011,8.65,2.02,.017,.62)
  for(let i=-8;i<=8;i++)cube(fixed,dark,x+i*.11,.023,8.65,.063,.014,.48)
  for(let j=0;j<3;j++)cube(fixed,paint,s*(3.1+j*.4),.014,7.95,.19,.012,.35).rotation.y=.62
 }
 const hall=node(fixed,0,0,-7.48)
 block(0,-10.15,31,6.0,8)
 for(let i=-15;i<=15;i++){
  const h=5.55+3.95*(1-(i/16)**2),a=Math.atan(-7.9*i/256)
  cube(hall,iron,i,h/2,-3,.999,h,6)
  picture(hall,0,i,h*.5,.012,1,h)
  cube(hall,iron,i,h,-3,1.15,.23,6.55).rotation.z=a
  if(i%2===0)cube(hall,iron,i,h*.5,.047,.075,h,.09)
 }
 sign(hall,'PIYO OPS',0,7.92,.14,10.4,1.97)
 egg(hall,brass,0,6.31,.27,1.06,1.25,.4)
 for(const s of [-1,1])for(let i=0;i<3;i++)cube(hall,white,s*(1.55-i*.23),6.64-i*.28,.24,2.1-i*.44,.19,.13).rotation.z=s*.09
 for(const [i,x] of pads.entries()){
  const p=node(hall,x,0,0),neon=bright(colors[i]),halo=haze(colors[i])
  picture(p,1,0,2.39,.11,5.95,4.78)
  for(const s of [-1,1]){
   cube(p,iron,s*3.04,2.46,.3,.38,4.93,.64)
   cube(p,neon,s*2.89,2.15,.63,.086,4.3,.09)
   cube(p,neon,s*2.85,.014,3.48,.085,.018,5.72)
   cube(p,neon,0,.014,3.48+s*2.85,5.73,.018,.085)
   flare(p,s*2.89,2.2,.7,1.05,6,halo)
   flare(p,s*2.72,.029,3,1.2,6,halo).rotation.x=-PI/2
   bar(p,neon,[s*2.89,4.26,.63],[s*2.2,5,.63],.055)
   crate(p,s*2.27,.43,.48,.86)
   block(x+s*2.27,-7,.88,.88,.96)
  }
  cube(p,neon,0,5,.63,4.45,.086,.09)
  for(let j=0;j<7;j++)cube(p,iron,0,4.84-j*.285,.27,5.76,.274,.18)
  cube(p,iron,0,5.38,.42,1.48,.2,.56)
  cube(p,bulb,0,5.3,.72,1.25,.11,.12)
  for(const s of [-1,1]){
   for(let j=0;j<6;j++)cube(p,paint,s*3.04,.23+j*.268,.64,.27,.106,.045).rotation.z=s*.42
   for(let j=0;j<3;j++)cube(p,neon,s*(1.55+j*.26),.018,5.91,.12,.015,.4).rotation.y=.52
  }
  flare(p,0,5.3,.75,4,1.65)
  board(x,3.93,-7.06,4.78,1.66)
 }

 // Cast aviator with scarf, goggles and a cracked shell
 const f=node(fixed,pool.x,0,pool.z)
 drum(f,iron,0,.26,0,2,.52)
 drum(f,0x329695,0,.56,0,1.9,.12)
 for(let i=0;i<32;i++){
  const a=i*tau/32,x=sin(a),z=cos(a)
  cube(f,0xb9a595,x*1.93,.62,z*1.93,.384,.18,.24).rotation.y=a
  if(i%4===0){
   cube(f,bulb,x*2.01,.32,z*2.01,.4,.1,.05).rotation.y=a
   flare(f,x*2.06,.33,z*2.06,1.5,.75).rotation.y=a
  }
 }
 ring(f,brass,0,.11,0,2,.06)
 drum(f,bronze,0,.85,0,.74,.65)
 egg(f,bronze,0,1.23,0,1.65,1.69,1.65)
 for(let i=0;i<18;i++){
  const a=i*tau/18,b=a+tau/18
  bar(f,dark,[sin(a)*.815,1.2+(i%2)*.23,cos(a)*.815],[sin(b)*.815,1.43-(i%2)*.23,cos(b)*.815],.024)
 }
 bronze.emissive.set(0x241507)
 const bird=node(f,0,1.86,0);bird.rotation.y=.53;bird.scale.setScalar(.86)
 egg(bird,bronze,0,.62,0,1.57,1.48,1.42)
 egg(bird,bronze,0,1.57,0,1.98,1.72,1.85)
 egg(bird,brass,0,1.44,.91,.49,.23,.38)
 egg(bird,brass,0,2.4,0,.29,.42,.32).rotation.z=-.4
 ring(bird,0x9e4326,0,1,0,.78,.132)
 for(const s of [-1,1]){
  egg(bird,brass,s*.43,.182,.42,.56,.26,.62)
  egg(bird,dark,s*.43,1.62,.81,.19,.24,.13)
  const lens=node(bird,s*.44,2.07,.57);lens.rotation.set(-.6,s*.34,0)
  ring(lens,brass,0,0,0,.302,.068).rotation.x=PI/2
  egg(lens,0x384049,0,0,0,.6,.6,.17)
  for(let j=0;j<3;j++)egg(bird,bronze,s*(1.03-j*.09),1-j*.165,0,1.34,.35,.48).rotation.z=s*(.71-j*.19)
 }
 for(let i=0;i<2;i++)egg(bird,0x9e4326,-1.03,.74-i*.15,-.55,1.49,.22,.29).rotation.z=.27+i*.17
 // One point buffer for the eight streams
 const water=bright(0xace8f3),drops=new Float32Array(8*24*3)
 function stream(i,t){
  const a=i*tau/8,r=.65+1.06*t
  return [r*sin(a),1.21+2.68*t-3.27*t*t,r*cos(a)]
 }
 for(let i=0;i<8;i++){
  const a=tau*i/8
  ring(f,water,1.7*sin(a),.632,1.7*cos(a),.158,.009)
 }
 for(let i=0;i<8;i++)for(let j=0;j<12;j++)bar(f,water,stream(i,j/12),stream(i,(j+1)/12),.018)
 const spray=new T.BufferGeometry(),points=new T.BufferAttribute(drops,3)
 spray.setAttribute('position',points)
 const jets=node(square,pool.x,0,pool.z,new T.Points(spray,new T.PointsMaterial({size:.054,color:0xfff8dd})))
 jets.frustumCulled=false
 // Container shops, range, capsule dispenser
 for(const s of [-1,1]){
  const p=node(fixed,s*11.55,0,5.7);p.rotation.y=-s*PI/2
  block(s*11.55,5.7,3.22,6.4,4.16)
  cube(p,s<0?0x45523b:iron,0,2,0,6.35,4,2.2)
  for(let i=-15;i<=15;i++)cube(p,iron,i*.2,2,-1.12,.062,4,.1)
  picture(p,s<0?2:3,0,1.97,1.13,6.1,3.88)
  for(const a of [-1,1]){
   cube(p,iron,a*3.1,2,1.21,.19,4,.21)
   picture(p,0,a*3.184,2,0,2.19,4).rotation.y=a*PI/2
   flare(p,a*1.58,3.23,1.24,1.92,1.32)
  }
  cube(p,iron,0,4.06,0,6.52,.18,2.61)
  cube(p,0x805733,0,1.25,1.43,6.2,.19,.66)
  cube(p,dark,0,4.57,0,5.4,1,.18)
  sign(p,s<0?'ARMORY':'EGG CLUB',0,4.58,.11,4.63,.92)
  for(let i=0;i<14;i++){
   const col=s<0?0x526148:i%2?white:red,x=(i-6.5)*.45
   cube(p,col,x,3.88,1.65,.45,.11,1.23).rotation.x=.27
   cube(p,col,x,3.57,2.21,.45,.34,.08)
   egg(p,col,x,3.42,2.21,.45,.24,.09)
  }
  for(let i=-2;i<=2;i++){
   drum(p,iron,i,3.55,1.8,.15,.17)
   drum(p,bulb,i,3.45,1.8,.12,.05)
  }
  if(s<0){
   {
    const a=-1
    drum(p,iron,a*1.63,.51,1.98,.079,1)
    drum(p,0xa56739,a*1.63,.93,1.98,.41,.13)
    ring(p,brass,a*1.63,.31,1.98,.25,.042)
    block(-9.57,5.7-a*1.63,.78,.78,1)
   }
  }
 }
 for(let i=0;i<3;i++){
  const p=node(fixed,-14.36,0,1.2+1.7*i);p.rotation.y=PI/2
  cube(p,iron,0,1,0,.12,2,.15)
  for(let j=0;j<5;j++)drum(p,j%2?white:red,0,1.79,j*.025,.63-j*.13,.038).rotation.x=PI/2
 }
 block(-14.36,2.9,.34,4.9,2.45)
 const machine=node(fixed,6.28,0,6.34);machine.rotation.y=-.73
 block(6.28,6.34,1.77,1.77,3.91)
 const enamel=new T.MeshStandardMaterial({color:0xc72115,metalness:.32,roughness:.22})
 drum(machine,enamel,0,.88,0,.81,1.7)
 for(const y of [.1,.22,1.62,1.73,3.42])drum(machine,brass,0,y,0,y>3?.71:.855,.08)
 drum(machine,iron,0,1.12,.805,.32,.16).rotation.x=PI/2
 cube(machine,brass,0,1.12,.93,.49,.1,.13)
 cube(machine,dark,0,.54,.794,.54,.34,.09)
 cube(machine,bulb,0,.42,.85,.42,.05,.03)
 flare(machine,0,.48,.88,1.05,.76)
 flare(machine,0,3.78,.25,1.18,1.15)
 for(let i=0;i<16;i++){
  const a=i*tau/16
  egg(machine,brass,.81*sin(a),1.49,.81*cos(a),.067,.067,.067)
  egg(machine,bulb,.693*sin(a),3.42,.693*cos(a),.067,.067,.067)
 }
 egg(machine,enamel,0,3.43,0,1.48,.65,1.48)
 egg(machine,bulb,0,3.77,0,.38,.35,.38)
 for(let i=0;i<29;i++){
  const a=i*2.4,y=1.98+i*.04,r=.54+.25*sin(i*.116)
  egg(machine,colors[i%4],r*sin(a),y,r*cos(a),.39,.46,.39)
  egg(machine,white,r*sin(a),y-.093,r*cos(a),.4,.29,.4)
 }
 const glass=new T.MeshStandardMaterial({color:0xbfeaff,roughness:.12,metalness:.65,transparent:true,opacity:.37,depthWrite:false})
 mesh(machine,new T.SphereGeometry(.5,32,20),glass,0,2.56,0,2.14,2.12,2.14)
 for(const s of [-1,1]){
  egg(machine,bulb,s*.87,2.9,.49,.064,.47,.05).rotation.z=s*.45
  egg(machine,bulb,s*.94,2.55,.47,.058,.12,.045)
 }
 for(const s of [-1,1]){
  const bench=node(fixed,s*6.7,0,10.2)
  block(s*6.7,10.2,3,.85,1.46)
  for(const a of [-1,1])cube(bench,iron,a, .38,0,.2,.76,.79)
  for(let i=0;i<4;i++)cube(bench,0xa16438,0,.79,i*.21-.31,3,.15,.194)
  for(let i=0;i<2;i++)cube(bench,0xa16438,0,1+i*.27,.39,3,.245,.14)
 }

 const tower=node(fixed,14,0,-13)
 drum(tower,0x968577,0,5,0,1.62,10)
 drum(tower,0x25435a,0,11,0,2.35,2)
 for(const y of [10,12])drum(tower,iron,0,y,0,2.75,.29)
 for(let i=0;i<14;i++)drum(tower,iron,2.35*sin(i*tau/14),11,2.35*cos(i*tau/14),.085,2)
 drum(tower,iron,0,14,0,.084,5)
 egg(tower,bright(0xff5741),0,16.5,0,.32,.32,.32)
 const wind=node(square,12,7.35,-7.55)
 drum(fixed,iron,12,5.9,-7.55,.047,3)
 for(let i=0;i<7;i++)drum(wind,i%2?white:red,.18+i*.34,-i*i*.011,0,.32-i*.022,.36).rotation.z=PI/2-.06*i
 const aircraft=node(square)
 egg(aircraft,white,0,0,0,4,.55,.56)
 cube(aircraft,dark,0,0,0,.74,.11,5.8)
 cube(aircraft,red,-1.64,.38,0,.54,.81,.1)
 for(const s of [-1,1]){
  const a=[s*10,6.6,8],b=[s*14,4.6,-5]
  for(const v of [a,b])drum(fixed,iron,v[0],v[1]/2,v[2],.057,v[1])
  bar(fixed,iron,a,b,.021)
  for(let i=1;i<17;i++){
   const t=i/17,x=s*(10+4*t),y=6.6-2*t,z=8-13*t
   mesh(fixed,new T.ConeGeometry(.31,.74,4),i%2?red:paint,x,y-.35,z,.17,1,1).rotation.x=PI
  }
 }

 const leaf=0x486238
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const p=node(fixed,8.83*s,0,9.45-j*.37)
   drum(p,iron,0,.44,0,.41,.87)
   for(let i=0;i<12;i++){
    const a=i*2.4
    bar(p,i%2?leaf:0xa5a244,[0,.69,0],[.48*sin(a),1.2+.51*cos(i),.48*cos(a)],.04)
   }
  }
  block(8.83*s,9,.9,1.61,1.32)
  for(let j=0;j<4;j++)crate(fixed,s*(12.4+j%2*1.26),.61+1.2*Math.floor(j/2),10.8,1.21)
  block(s*13,10.8,2.54,1.24,2.45)
 }
 batch(fixed)
 for(const m of fixed.children)if(m.material?.isMeshBasicMaterial||m.material?.transparent)m.castShadow=false
 const sky=loader.load('bay.jpg');sky.colorSpace=T.SRGBColorSpace
 const dome=mesh(square,new T.SphereGeometry(78,48,24),new T.MeshBasicMaterial({map:sky,side:T.BackSide,toneMapped:false,fog:false}),0,0,0,1,1,1)
 const tide={value:0}
 dome.material.onBeforeCompile=shader=>{
  shader.uniforms.tide=tide
  shader.fragmentShader='uniform float tide;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 st=vMapUv;
   float sea=1.-smoothstep(.35,.48,st.y);
   st.y+=sea*.0017*sin(st.y*612.+tide*1.65+sin(st.x*73.));
   vec4 skySample=texture2D(map,st);
   if(st.x>.966)skySample=mix(skySample,texture2D(map,vec2(1.-st.x,st.y)),smoothstep(.966,1.,st.x));
   diffuseColor*=skySample;
  `)
 }
 dome.rotation.y=3.45
 function shopAt({x,z}){
  if(hypot(x-6.28,z-6.34)<2.95||Math.abs(x-11.55)<4.6&&Math.abs(z-5.7)<3.4)return 'egg'
  if(Math.abs(x+11.55)<4.6&&Math.abs(z-5.7)<3.4)return 'gun'
  return ''
 }
 return {clear,distance,shopAt,animate(t,cam){
  tide.value=t
  dome.position.copy(cam.position);dome.position.y+=11
  aircraft.position.set(t*3%100-50,12+sin(t*.3),-32)
  wind.rotation.y=.32*sin(t*.75);wind.rotation.z=.08*sin(t*4)
  for(let i=0;i<192;i++){
   const a=Math.floor(i/24)*tau/8,u=(i/24+t*1.52)%1,r=.65+1.06*u+.05*sin(i)
   points.setXYZ(i,sin(a)*r,1.21+2.68*u-3.27*u*u+.04*cos(i),cos(a)*r)
  }
  points.needsUpdate=true
 }}
}
