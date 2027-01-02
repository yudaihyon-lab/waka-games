// 1マス12.5cm。水深変化を線形波動方程式で近似し、乾いた境界で反射させる。
export const W=144,H=192,step=1/60
const count=W*H
export const wet=new Uint8Array(count),height=new Float32Array(count)
const speed=new Float32Array(count)
export const pixels=new Uint8Array(count)
export function reset(){
  wet.fill(0);height.fill(0);speed.fill(0);pixels.fill(128)
}
reset()
export function cell(x,z){
  return Math.floor(x*8+W/2)+W*Math.floor(z*8+H/2)
}
export function paint(x,z,r){
  const cx=x*8+W/2-.5,cz=z*8+H/2-.5,R=r*8
  for(let j=Math.max(1,Math.ceil(cz-R));j<=Math.min(H-2,cz+R);j++){
    for(let i=Math.max(1,Math.ceil(cx-R));i<=Math.min(W-2,cx+R);i++){
      if((i-cx)**2+(j-cz)**2<=R*R)wet[i+j*W]=1
    }
  }
}
export function pulse(x,z,strength){
  const center=cell(x,z)
  for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
    const k=center+i+j*W
    if(wet[k])speed[k]+=strength*Math.max(0,1-(i*i+j*j)/16)
  }
}
export function advance(){
  // c=4.5 m/s, c*dt/dx=0.6. Update velocity before moving any cell.
  for(let i=W;i<count-W;i++){
    if(!wet[i])continue
    const a=height[i]
    const lap=(height[i-1]-a)*wet[i-1]+(height[i+1]-a)*wet[i+1]
      +(height[i-W]-a)*wet[i-W]+(height[i+W]-a)*wet[i+W]
    speed[i]=(speed[i]+.36*lap-.004*a)*.963
  }
  for(let i=W;i<count-W;i++){
    if(!wet[i])continue
    height[i]=Math.min(.55,Math.max(-.38,height[i]+speed[i]))
    pixels[i]=128+Math.round(height[i]*220)
  }
}
export function force(x,z){
  const i=cell(x,z),h=height[i]
  if(!wet[i])return {h:0,x:0,z:0,rise:0}
  return {h,x:(height[i-1]-height[i+1])*4,z:(height[i-W]-height[i+W])*4,rise:speed[i]*60}
}
export function ballistic(p,v,dt){
  p.addScaledVector(v,dt)
  p.y-=4.905*dt*dt
  v.y-=9.81*dt
}
