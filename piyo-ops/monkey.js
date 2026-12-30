import * as T from './three.module.min.js'

import {monkeyId,catId} from './collection.js?v=kitten2'
const { PI, cos, sin, sqrt, abs, hypot } = Math
const color = c => new T.Color(c)
const chestnut = color(0xa45b34), cream = color(0xffdea7), blush = color(0xff897d)
const smooth = T.MathUtils.smoothstep

function shortsFabric() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#121115'
  g.fillRect(0, 0, c.width, c.height)
  function oval(x, y, a, b, fill) {
    g.fillStyle = fill
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, PI * 2)
    g.fill()
  }
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i <= 10; i++) {
      g.save()
      g.translate((i + row * .5) * 102.4, 74 + row * 104)
      g.scale(.72,1.22)
      const brown = '#ac6236', ivory = '#ffdfaf'
      for (const s of [-1, 1]) {
        oval(32*s, 0, 11, 16, brown)
        oval(32*s, 0, 7, 11, '#ffa38a')
      }
      oval(0,-30,8,9,brown)
      oval(0,0,31,32,brown)
      oval(0,12,24,17,ivory)
      for (const s of [-1,1]) {
        oval(s*10,3,13,16,ivory)
        oval(s*11,4,3.6,6,'#201316')
        oval(s*16,12,4,3,'#ff8f79')
      }
      oval(0,11,3,2.6,'#522818')
      g.restore()
    }
  }
  const tex = new T.CanvasTexture(c)
  tex.anisotropy=4
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = T.RepeatWrapping
  return new T.MeshStandardMaterial({map:tex, roughness:.95})
}

// Colour the roots and tips together, so the pattern follows the fur on turns.
function face(x,y,z) {
  if (z < 0) return chestnut
  const cheeks = hypot(x/.847,(y+.41)/.489)
  const brow = hypot((abs(x)-.345)/.427,(y+.074)/.571)
  const mask = 1-smooth(Math.min(cheeks,brow),.969,1.03)
  const pink = 1-smooth(hypot((abs(x)-.525)/.17,(y+.365)/.16),0,1)
  return chestnut.clone().lerp(cream,mask).lerp(blush,pink)
}

export async function buildMonkey(rig) {
  const sphere = new T.SphereGeometry(1,16,12)
  const paint = c => new T.MeshStandardMaterial({color:c,roughness:.88})
  const skin = paint(0xffb07a), brown = paint(0x98461f), cocoa = paint(0x542210)
  const jet = new T.MeshStandardMaterial({color:0x170e0d,roughness:.23})
  const shine = new T.MeshBasicMaterial({color:0xffffff})
  const plush = new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})
  plush.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>',
      'normal *= faceDirection;\n#include <normal_fragment_maps>')
  }
  function part(parent, geo, mat, x=0,y=0,z=0) {
    const m = new T.Mesh(geo,mat)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  function oval(p,mat,x,y,z,a,b,c) {
    const o=part(p,sphere,mat,x,y,z)
    o.scale.set(a,b,c)
    return o
  }
  // Each variant shares the existing animated joints, including the blink pivots.
  function variant(joint,id=monkeyId) {
    for (const o of joint.children) if (o.isMesh) o.userData.avatarId=0
    const group=new T.Group()
    group.userData.avatarId=id
    group.visible=false
    joint.add(group)
    return group
  }
  let seed=713
  function random() { return (seed=seed*16807%2147483647)/2147483647 }
  function fuzz(parent,x,y,z,w,h,d,count,tint=()=>chestnut) {
    const g=new T.SphereGeometry(1,count>9000?72:count>2000?48:26,count>9000?48:count>2000?36:16)
    const {position:a,normal:n}=g.attributes
    const pos=Array.from(a.array),norm=Array.from(n.array),rgb=[],idx=Array.from(g.index.array)
    for(let i=0;i<a.count;i++) tint(a.getX(i),a.getY(i),a.getZ(i)).toArray(rgb,i*3)
    for(let i=0;i<count;i++){
      const v=random()*2-1,t=2*PI*random(),r=sqrt(1-v*v),u=r*cos(t),k=r*sin(t)
      const start=pos.length/3, width=.009+random()*.012, len=.025+random()*.043
      const col=tint(u,v,k),shade=.74+random()*.49
      const dx=width*sin(t),dz=-width*cos(t)
      pos.push(u-dx,v,k-dz, u+dx,v,k+dz,
        u*(1+len)+dx*(random()-.5),v*(1+len)+.018,k*(1+len)+dz*(random()-.5))
      for(let j=0;j<3;j++){
        norm.push(u,v,k)
        rgb.push(col.r*shade,col.g*shade,col.b*shade)
        idx.push(start+j)
      }
    }
    for(const [key,values] of [['position',pos],['normal',norm],['color',rgb]])
      g.setAttribute(key,new T.Float32BufferAttribute(values,3))
    g.setIndex(idx)
    const m=part(parent,g,plush,x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  function curve(parent,mat,points,r) {
    const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
    return part(parent,new T.TubeGeometry(path,points.length*4,r,10),mat)
  }
  const head=variant(rig.head),body=variant(rig.body)
  fuzz(head,0,.014,0,.666,.558,.589,13700,face)
  fuzz(body,0,.616,0,.459,.451,.396,3500,(x,y,z)=>
    z>0?chestnut.clone().lerp(cream,1-smooth(hypot(x/.54,(y-.16)/.48),.94,1.07)):chestnut)
  for(let i=0;i<2;i++){
    const s=i*2-1
    const ear=fuzz(head,s*.703,.037,-.035,.343,.36,.212,2520,(x,y,z)=>
      z>.6 ? color(0xffa38a).lerp(chestnut,smooth(hypot(x,y),.565,.70)) : chestnut)
    ear.rotation.y=s*.12
    const a=ear.geometry.attributes.position
    for(let j=0;j<a.count;j++){
      if(a.getZ(j)>.54) a.setZ(j,a.getZ(j)-.39*(1-smooth(hypot(a.getX(j),a.getY(j)),0,.72)))
    }
    const eye=variant(rig['eye'+i])
    oval(eye,jet,-s*.051,0,-.076,.085,.104,.054)
    oval(eye,shine,-s*.051-.023,.038,-.027,.021,.021,.009)
    const arm=variant(rig['wing'+i])
    fuzz(arm,s*.041,-.081,.04,.222,.121,.13,1000).rotation.z=-s*.44
    oval(arm,skin,s*.235,-.173,.048,.106,.105,.108)
    oval(arm,skin,s*.197,-.17,.126,.053,.059,.058)
    const foot=variant(rig['foot'+i])
    oval(foot,skin,0,.046,0,.156,.114,.18)
    for(let j=-1;j<=1;j++) oval(foot,skin,j*.08,.006,.106,.073,.074,.094)
  }
  oval(head,cocoa,0,-.107,.598,.054,.034,.028)
  curve(head,cocoa,[[-.081,-.153,.585],[-.05,-.184,.578],[0,-.193,.575],[.05,-.184,.578],[.081,-.153,.585]],.012)
  curve(head,brown,[[.068,.524,.046],[.097,.613,.036],[.051,.709,.027],[-.06,.726,.04],[-.124,.671,.068],[-.101,.617,.098]],.064)
  oval(head,brown,-.101,.617,.098,.064,.065,.064)
  const tail=new T.Group()
  tail.name='monkeyTail'
  tail.position.set(0,.45,-.351)
  body.add(tail)
  curve(tail,brown,[[0,0,0],[.18,-.111,-.128],[.418,-.127,-.216],[.60,-.022,-.239],[.59,.106,-.218],[.475,.139,-.20],[.416,.056,-.19]],.062)
  oval(tail,brown,.416,.056,-.19,.063,.064,.062)
  const fabric=shortsFabric(),trim=paint(0x17151c)
  const rows=[[.025,.21],[.38,.22],[.45,.285],[.463,.428],[.456,.516],[.4,.523]]
  const pants=new T.LatheGeometry(rows.map(v=>new T.Vector2(...v)),48,-PI)
  const pp=pants.attributes.position
  for(let j=0;j<pp.count;j++){
    const y=pp.getY(j),x=pp.getX(j)
    pants.attributes.uv.setY(j,(y-.21)/.32)
    pp.setY(j,y+.075*(1-smooth(abs(x),0,.155))*(1-smooth(y,.21,.36)))
  }
  pants.computeVertexNormals()
  part(body,pants,fabric).scale.z=.882
  part(body,new T.CylinderGeometry(.463,.469,.057,48),trim,0,.51,0).scale.z=.876
  for(const s of [-1,1]){
    const leg=part(body,new T.CylinderGeometry(.211,.184,.128,24),trim,s*.221,.21,0)
    leg.scale.z=1.25
    part(body,new T.CylinderGeometry(.19,.191,.028,24),trim,s*.221,.155,0).scale.z=1.25
  }
  rig.monkeyTail=tail
  const cat=await kitten()
  variant(rig.body,catId).add(cat)
  rig.kitten=cat

}

export function poseMonkey(rig,time,stride) {
  if(rig.kitten?.parent.visible){
    const w=rig.kitten.morphTargetInfluences
    w[0]=rig.head.rotation.z
    w[1]=rig.head.rotation.x
    w[2]=sin(time*3.5)*.14+stride*sin(time*8)*.08
    for(let i=0;i<2;i++){
      const foot=rig['foot'+i]
      w[3+i]=foot.position.y-.069
      w[5+i]=foot.position.z-.103
      w[7+i]=rig['wing'+i].rotation.z*.72
    }
  }
  const tail=rig.monkeyTail
  if (!tail?.parent.visible) return
  tail.rotation.y=.16*sin(time*3.3)+.23*stride*sin(time*7)
  tail.rotation.z=.15*sin(time*2.6)+.10*stride*sin(time*14)
}

// Single indexed Hunyuan3D mesh. Share geometry and texture across players,
// but drive continuous weighted displacements from each avatar's own joints.
async function kitten(){
  const res=await fetch('whitecat.glb?v=1')
  if(!res.ok)throw Error('whitecat.glb '+res.status)
  const buf=await res.arrayBuffer()
  const len=new DataView(buf).getUint32(12,true)
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)))
  const bytes=(i,Type)=>{
    const view=doc.bufferViews[i]
    return new Type(buf,28+len+(view.byteOffset||0),view.byteLength/Type.BYTES_PER_ELEMENT)
  }
  const prim=doc.meshes[0].primitives[0],g=new T.BufferGeometry()
  const floats=i=>bytes(doc.accessors[i].bufferView,Float32Array)
  const pos=floats(prim.attributes.POSITION)
  g.setIndex(new T.BufferAttribute(bytes(doc.accessors[prim.indices].bufferView,Uint32Array),1))
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('uv',new T.BufferAttribute(floats(prim.attributes.TEXCOORD_0),2))
  g.setAttribute('normal',new T.BufferAttribute(floats(prim.attributes.NORMAL),3))
  const image=doc.images[0]
  const bitmap=await createImageBitmap(new Blob([bytes(image.bufferView,Uint8Array)],{type:image.mimeType}))
  const map=new T.Texture(bitmap)
  map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
  const morph=Array.from({length:9},()=>new T.BufferAttribute(new Float32Array(pos.length),3))
  for(let j=0;j<pos.length;j+=3){
    const k=j/3,x=pos[j],y=pos[j+1],z=pos[j+2],side=+(x>0)
    const head=smooth(y,.96,1.22)
    const toe=(1-smooth(y,.16,.38))*smooth(z,-.29,-.09)
    const arm=smooth(abs(x),.314,.56)*smooth(y,.49,.68)*(1-smooth(y,.8,1.02))*smooth(z,-.19,.01)
    const tail=(1-smooth(z,-.32,-.12)) * smooth(x,.08,.46)*(1-smooth(y,1,1.22))
    morph[0].setXYZ(k,-(y-1.1)*head,x*head,0)
    morph[1].setXYZ(k,0,-z*head,(y-1.1)*head)
    morph[2].setXYZ(k,0,x*tail,(y-.46)*tail)
    morph[3+side].setY(k,toe)
    morph[5+side].setZ(k,toe)
    morph[7+side].setXYZ(k,(.9-y)*arm,(x-(side?.31:-.31))*arm,0)
  }
  g.morphTargetsRelative=true;g.morphAttributes.position=morph
  const cat=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.93}))
  cat.name='kitten';cat.castShadow=true
  return cat
}
