import * as T from './three.module.min.js'
import {sets} from './collection.js?v=dragon1'

// All patterns tile horizontally. The final two tiers drift and breathe.
export function festival(g,id){
  const [,bg,ink]=sets[id], c='#'+ink
  let seed=id*17
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function line(x,y,w,h,a=0){
    g.save();g.translate(x,y);g.rotate(a);g.fillRect(-w/2,-h/2,w,h);g.restore()
  }
  g.fillStyle=c
  if(id<24){
    if(id===18) return
    if(id===19) for(let j=0;j<512;j+=8) line(j,128,1,256)
    if(id===20) for(let j=0;j<35;j++) line(rand()*512,rand()*256,5,3)
    if(id===21) for(let j=0;j<512;j+=64) for(let k=0;k<252;k+=11) line(j+30,k,38+rand()*20,k%44?3:7)
    if(id===22) for(let j=0;j<512;j+=128){line(j+52,127,101,24,.38);line(j+52,127,101,24,-.38)}
    if(id===23) line(256,140,512,7)
    return
  }
  if(id<30){
    for(let j=0;j<7;j++){
      g.beginPath()
      for(let x=0;x<=512;x+=2){
        const a=x*Math.PI/256
        g.lineTo(x,j*46+[18*Math.abs(Math.cos(4*a)),0,36*Math.sin(7*a),16*Math.sin(a*5+j),26*Math.cos(4*a),8*Math.sin(2*a)][id-24])
      }
      g.strokeStyle=c;g.lineWidth=[5,23,13,9,25,6+j*3][id-24];g.stroke()
    }
    if(id===26)for(let x=0;x<512;x+=48)line(x,128,8,256)
    if(id===28)for(let j=0;j<60;j++){g.fillStyle='#fff0be';line(rand()*512,rand()*256,10,4,rand()*6)}
    return
  }
  g.shadowColor=c;g.shadowBlur=9
  const count=[0,0,10,8,6,5,3,3,11,6,4,2][id-30]
  for(let k=0;k<count;k++){
    g.beginPath()
    for(let x=0;x<=512;x+=4){
      const a=x*Math.PI/256
      let y=128+Math.sin(a*(id%4+1)+k*1.2)*64+Math.cos(5*a+k)*21
      if([32,34,37].includes(id)) y=Math.round(y/18)*18+rand()*8
      if(id===38) y=205-125*Math.abs(Math.sin(a*3+k*.15))**6+Math.sin(a*6)*38
      g.lineTo(x,y)
    }
    g.strokeStyle=k%3?c:'#fffad7';g.lineWidth=1+rand()*5;g.stroke()
  }
  for(let k=0;k<130;k++){
    const x=rand()*512,y=rand()*256,r=k%8?rand()*3:7+rand()*6
    g.fillStyle=k%3?c:'#fff'
    line(x,y,r*2,r*.38);line(x,y,r*.38,r*2)
  }
  if(id===41)for(let x=0;x<=512;x+=128){
    for(const [w,h,col] of [[52,31,c],[36,25,'#ffe2ff'],[10,26,'#22062c']]){
      g.fillStyle=col;g.beginPath();g.ellipse(x,127,w,h,0,0,7);g.fill()
    }
  }
}
const clock={value:0}
const field=new T.BufferGeometry()
field.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:36},(_,i)=>[i*2.4,i/36,i%4]).flat(),3))
const materials=new Map()
export function dressAura(root,id){
  let aura=root.getObjectByName('aura')
  if(id<30){if(aura)aura.visible=false;return}
  if(!materials.has(id)){
    materials.set(id,new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{time:clock,tint:{value:new T.Color('#'+sets[id][2])},mode:{value:id-30}},
      vertexShader:`
        uniform float time,mode;
        varying float fade,kind;
        void main(){
          float t=time*(0.3+mod(mode,4.)*.08),f=fract(position.y+t*.65);
          float a=position.x+t*1.6+sin(f*6.+mode)*.24;
          kind=position.z;
          float radius=.58+.23*f+.075*sin(a*3.);
          vec4 mv=modelViewMatrix*vec4(radius*cos(a),.12+f*(.82+mod(mode,3.)*.28),radius*sin(a),1.);
          fade=sin(f*3.14159)*(.68+.32*sin(time*5.+position.x));
          gl_Position=projectionMatrix*mv;
          gl_PointSize=(kind<.5?94.:21.)*fade*clamp(4./gl_Position.w,.45,2.);
        }`,
      fragmentShader:`
        varying float fade,kind;
        uniform vec3 tint;
        void main(){
          vec2 p=abs(gl_PointCoord*2.-1.);
          float d=length(p);
          float glow=pow(max(0.,1.-d),2.);
          float rays=max(0.,1.-min(p.x,p.y)*11.-d);
          gl_FragColor=vec4(tint+vec3(.55)*glow,fade*(kind<.5?.52*glow:glow+rays));
        }`
    }))
  }
  if(!aura){aura=new T.Points(field,materials.get(id));aura.name='aura';aura.frustumCulled=false;root.add(aura)}
  aura.visible=true;aura.material=materials.get(id)
}
export function animateEggs(t,cache){
  clock.value=t
  for(const [key,m] of cache){
    if(!key.startsWith('shell')) continue
    const id=Number(key.slice(5))
    if(id<30)continue
    m.map.offset.x=t*(id%2?-.043:.064)
    m.map.offset.y=.041*Math.sin(t*2.7+id)
    m.emissiveIntensity=.43+.33*Math.sin(t*3.2+id)
  }
}
