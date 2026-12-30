import * as T from './three.module.min.js'

// A frozen pose burns from the feet up. Shared geometry stays owned by the rig.
const bursts=[]
const sparks=new T.BufferGeometry()
const count=172
sparks.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:count},(_,i)=>[i*2.4,Math.random(),i%6]).flat(),3))
const ring=new T.RingGeometry(.92,1,64)
export function incinerate(scene,target){
  const root=new T.Group(), age={value:0}
  root.position.copy(target.position)
  scene.add(root)
  const skin=new T.ShaderMaterial({
    uniforms:{age},side:T.DoubleSide,
    vertexShader:`
      varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float age,floorY; varying vec3 p;
      void main(){
        float v=.19*sin(17.*p.x+age*17.)+.11*cos(p.z*23.+p.y*12.);
        float d=p.y-floorY+v-age*4.4;
        if(d<0.)discard;
        vec3 heat=mix(vec3(1.,.12,.006),vec3(1.,.82,.24),1.-smoothstep(0.,.75,d));
        gl_FragColor=vec4(heat*(.7+.3*sin(v*12.)),1.);
      }`
  })
  skin.uniforms.floorY={value:target.position.y-1.1}
  const ghost=target.clone()
  ghost.position.set(0,0,0)
  ghost.traverse(o=>{
    if(o.isMesh)o.material=skin
    if(o.isPoints||o.isSprite||o.name==='weaponRoot')o.visible=false
  })
  root.add(ghost)
  const fire=new T.ShaderMaterial({
    uniforms:{age},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float age;
      varying float life,kind;
      void main(){
        float a=position.x, r=position.y;
        kind=position.z;
        float t=max(0.,age-r*.28);
        life=(1.-smoothstep(.12,.72+r*.54,t))*smoothstep(0.,.09,t);
        float radius=.21+(kind<2.? .58:2.32)*(1.-exp(-t*4.))*(fract(r*7.)+.28);
        float angle=a+2.2*t;
        vec3 p=vec3(radius*cos(angle),-.85+1.3*r+t*(2.2+sin(a)*3.4)+t*t*.8,radius*sin(angle));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(5./gl_Position.w,.24,2.)*(kind<2.?72.:21.)*life;
      }`,
    fragmentShader:`
      varying float life,kind;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        p.x+=kind<2.?.17*sin(p.y*5.+life*7.):.35*p.y;
        p.x*=kind<2.?2.2:3.;
        float f=max(0.,1.-length(p));
        vec3 c=mix(vec3(1.,.05,.003),vec3(1.,.97,.32),f*f);
        gl_FragColor=vec4(c,f*life*(kind<2.?.46:1.));
      }`
  })
  const points=new T.Points(sparks,fire)
  points.frustumCulled=false
  root.add(points)
  const wave=new T.Mesh(ring,new T.MeshBasicMaterial({color:0xff8426,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
  wave.rotation.x=-Math.PI/2;wave.position.y=-.86
  root.add(wave)
  bursts.push({root,ghost,age,skin,fire,wave})
}
export function tickFire(dt){
  for(let j=bursts.length-1;j>=0;j--){
    const {root,ghost,age,skin,fire,wave}=bursts[j]
    const t=age.value+=dt
    ghost.visible=t<.68
    wave.scale.setScalar(.2+t*5)
    wave.material.opacity=Math.max(0,1-t*2.3)
    if(t>1.56){
      root.removeFromParent()
      skin.dispose();fire.dispose();wave.material.dispose()
      bursts.splice(j,1)
    }
  }
}
