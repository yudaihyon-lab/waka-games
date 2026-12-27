// World coordinates belong to the fighter. Effects only read this timeline.
const SkillMotion=(()=>{
 function begin(body,d,length=600){
  const dx=[0,-Math.SQRT1_2,-1,-Math.SQRT1_2,0,Math.SQRT1_2,1,Math.SQRT1_2][d]
  const dz=[1,Math.SQRT1_2,0,-Math.SQRT1_2,-1,-Math.SQRT1_2,0,Math.SQRT1_2][d]
  const limit=(p,v,lo,hi)=>v>0?(hi-p)/v:v<0?(lo-p)/v:Infinity
  const reach=Math.max(0,Math.min(length,limit(body.x,dx,130,830),limit(body.z,dz,-300,300)))
  return {x:body.x,z:body.z,dx,dz,reach,d}
 }
 function advance(body,path,progress){
  body.x=path.x+path.dx*path.reach*progress
  body.z=path.z+path.dz*path.reach*progress
 }
 const burst=.098,launch=Sen.stop-burst
 function dash(t){return t>=Sen.stop?1:Sen.unit((t-launch)/burst)}
 function hit(path,target){
  const x=target.x-path.x,z=target.z-path.z
  const along=x*path.dx+z*path.dz
  if(!path.reach||along<0||along>path.reach||Math.abs(x*path.dz-z*path.dx)>60)return Infinity
  return Sen.hitAt(1280*along/path.reach,1)
 }
 return {begin,advance,dash,hit,launch,burst}
})()
