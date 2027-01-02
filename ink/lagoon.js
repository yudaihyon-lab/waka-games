import {pixels,W,H} from './physics.mjs'
import * as T from '../piyo-ops/three.module.min.js'

export const field=new T.DataTexture(pixels,W,H,T.RedFormat)
field.minFilter=field.magFilter=T.LinearFilter
field.needsUpdate=true
export const clock={value:0}
// 風見の谷の水面と同様、異なる速さで流れる法線と視線角で反射を変える。
const noise=new Uint8Array(128*128*4)
for(let i=0;i<noise.length;i+=4)noise.set([Math.random()*255,Math.random()*255,255,255],i)
const waves=new T.DataTexture(noise,128,128)
waves.wrapS=waves.wrapT=T.RepeatWrapping
waves.magFilter=waves.minFilter=T.LinearFilter
waves.needsUpdate=true

export function coating(map,w,h){
 const material=new T.MeshBasicMaterial({map})
 material.onBeforeCompile=shader=>{
   shader.uniforms.field={value:field}
   shader.uniforms.waterTime=clock
   shader.uniforms.waves={value:waves}
   shader.uniforms.sizeM={value:new T.Vector2(w,h)}
   shader.vertexShader='uniform sampler2D field; varying vec3 worldP; varying vec3 axis;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     if((mat3(modelMatrix)*normal).y>.5){
       float rise=(texture2D(field,vec2(uv.x,1.-uv.y)).r*255.-128.)/220.;
       transformed.z+=max(0.,rise);
     }
     worldP=(modelMatrix*vec4(transformed,1.)).xyz;
     axis=mat3(modelMatrix)*normal;
   `)
   shader.fragmentShader=`
    varying vec3 worldP;
    varying vec3 axis;
    uniform float waterTime;
    uniform sampler2D waves,field;
    uniform vec2 sizeM;
   `+shader.fragmentShader.replace('#include <map_fragment>',`
     vec4 base=texture2D(map,vMapUv);
     vec2 p=vMapUv*sizeM;
     vec3 dry=base.rgb*(.89+.11*sin(p.x*.8+p.y*.45));
     if(axis.y<.5) dry*=.65+.35*smoothstep(0.,3.,worldP.y);
     if(base.a<.999){
       float t=waterTime;
       vec2 a=texture2D(waves,p*.024+vec2(.01,-.014)*t).rg;
       vec2 b=texture2D(waves,p*.057+vec2(-.023,.011)*t).rg;
       vec2 slope=(a+b-1.)*.24+.08*sin(6.*p.yx+2.*t);
       float crest=0.;
       if(axis.y>.5){
         vec2 q=vec2(vMapUv.x,1.-vMapUv.y);
         vec2 delta=.125/sizeM;
         crest=texture2D(field,q).r-.502;
         slope+=4.*vec2(texture2D(field,q-delta.xy*vec2(1,0)).r-texture2D(field,q+delta.xy*vec2(1,0)).r,
                        texture2D(field,q-delta.xy*vec2(0,1)).r-texture2D(field,q+delta.xy*vec2(0,1)).r);
       }
       vec3 n=normalize(axis+vec3(slope.x,.0,slope.y)+vec3(0.,slope.x,0.)*(1.-axis.y));
       vec3 eye=normalize(cameraPosition-worldP);
       float f=pow(1.-max(0.,dot(eye,n)),3.);
       float glint=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.25,.4,-.9)))),48.);
       vec3 water=mix(vec3(.001,.27,.32),vec3(.005,.75,.67),.45+.33*sin(p.x*3.+p.y*4.+t+a.x*3.));
       water=mix(water,vec3(.55,.95,1.),f*.72)+vec3(1.,.95,.75)*glint;
       vec2 d=.045/sizeM;
       float rim=texture2D(map,vMapUv+d).a+texture2D(map,vMapUv-d).a;
       water=mix(water,vec3(.82,1.,1.),smoothstep(.05,.21,crest));
       dry=mix(water+rim*.24,dry,base.a);
     }
     diffuseColor.rgb=dry;
   `)
 }
 return material
}

export function island(scene){
 const sky=new T.TextureLoader().load('../piyo-ops/piyosky.jpg')
 sky.colorSpace=T.SRGBColorSpace
 sky.mapping=T.EquirectangularReflectionMapping
 scene.background=sky
 // 岸の向こうの島影と木立
 for(let i=0;i<40;i++){
   const angle=i*2.4,r=21+i%9,x=r*Math.cos(angle),z=r*Math.sin(angle)
   const rise=4+3*Math.sin(i*13)
   const hill=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshLambertMaterial({color:i%2?0x669c86:0x59949a}))
   hill.scale.set(6,5+rise,6)
   hill.position.set(x,-1,z)
   scene.add(hill)
   if(i%3===0)grove(scene,x*.74,z*.74,5+i%4)
 }
}

function grove(scene,x,z,height){
 const trunk=new T.Mesh(new T.CylinderGeometry(.16,.38,height,8),new T.MeshLambertMaterial({color:0x935a39}))
 trunk.position.set(x,height/2,z)
 scene.add(trunk)
 for(let i=0;i<5;i++){
   const leaf=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshLambertMaterial({color:[0x46835c,0x76ad55,0x328765,0x659947,0x9ebd58][i]}))
   leaf.scale.set(1.6,1.36,1.45)
   leaf.position.set(x+Math.cos(i*1.57),height+(i===4?1.3:0),z+Math.sin(i*1.57))
   scene.add(leaf)
 }
}
