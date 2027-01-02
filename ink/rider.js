import * as T from '../piyo-ops/three.module.min.js'
import {pulse,force,cell,wet} from './physics.mjs'

// 重力と波面の傾斜による横方向の力。着水時は周囲へ波を返す。
export function floater(){
 const drift=new T.Vector2()
 let lift=0,vy=0,cool=0
 return (p,dt,boardSpeed=0)=>{
   const f=force(p.x,p.z)
   const water=Math.max(0,f.h)
   cool-=dt
   const touching=lift<=water+.045
   if(touching){
     drift.x+=f.x*Math.max(0,f.rise)*dt*12
     drift.y+=f.z*Math.max(0,f.rise)*dt*12
     drift.clampLength(0,6)
     if(cool<=0 && f.h>.085 && f.rise>1.05){
       vy=Math.min(6,2.6+f.rise*.56+boardSpeed*.1)
       cool=.65
     }
   }
   p.x=T.MathUtils.clamp(p.x+drift.x*dt,-8,8)
   p.z=T.MathUtils.clamp(p.z+drift.y*dt,-11,11)
   drift.multiplyScalar(Math.exp(-dt*(touching?2.5:.35)))
   vy-=9.81*dt
   lift+=vy*dt
   if(lift<=water){
     if(vy< -2 && wet[cell(p.x,p.z)]){
       pulse(p.x,p.z,.045)
       cool=Math.max(cool,.32)
     }
     lift=water
     vy=0
   }
   return lift
 }
}

export function dummy(scene){
 const group=new T.Group()
 scene.add(group)
 function part(geo,color,y){
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}))
   m.position.y=y
   group.add(m)
   return m
 }
 part(new T.CylinderGeometry(.36,.48,.7,24),0xff6538,.48)
 part(new T.TorusGeometry(.44,.11,10,32),0x163a54,.16).rotation.x=Math.PI/2
 part(new T.SphereGeometry(.4,24,16),0xffc648,1.03)
 for(const x of [-.15,.15])part(new T.SphereGeometry(.06,12,8),0x142c3b,1.06).position.set(x,1.06,.37)
 part(new T.TorusGeometry(.18,.044,8,24),0xffffff,.52).position.z=.42
 let float
 function reset(){
   group.position.set(.65,0,-1)
   float=floater()
 }
 reset()
 return {reset,update(dt,player){
   const p=group.position
   p.y=float(p,dt)
   group.rotation.y=Math.atan2(player.x-p.x,player.z-p.z)
   group.rotation.z=force(p.x,p.z).x*.36
 },position:group.position}
}
