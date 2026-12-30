export const worlds=[
 ['貨物ヤード','高低差のあるコンテナ群','#ffbe59'],
 ['高架下','橋脚の間を抜ける直線コース','#78e8fc'],
 ['コンテナ港','海沿いのジグザグ通路','#54eab8'],
 ['倉庫街','中央広場を囲む周回路','#ffa278'],
 ['街なか','十字路と裏通りの市街戦','#ff9dd5']
]
export function buildWorld(id,{T,node,cube,mesh,plane,batch,scene,asphalt,metal,concrete}){
 const group=node(scene),walls=[],V=T.Vector3
 const light=new T.MeshBasicMaterial({color:0xfff3ba})
 const steel=0x364459, yellow=0xf4b139, stripe=0xfbead1
 function block(x,y,z,w,h,d,m,solid=false){
  const obj=cube(group,m,x,y,z,w,h,d)
  if(solid)walls.push(new T.Box3().setFromCenterAndSize(obj.position,new V(w,h,d)))
  return obj
 }
 function label(x,y,z,w,text,color='#243a4b',rot=0){
  const c=document.createElement('canvas');c.width=512;c.height=128
  const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,128)
  ctx.fillStyle='#fff4dc';ctx.textAlign='center';ctx.font='900 81px sans-serif';ctx.fillText(text,256,94,480)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  mesh(group,plane,new T.MeshBasicMaterial({map}),x,y,z,w,w/4,1).rotation.y=rot
 }
 function crate(x,z,w=3,d=2,h=1.6){
  block(x,h/2,z,w,h,d,0xb67644,true)
  for(const s of [-1,1]){
   block(x+s*w*.35,h/2,z,.15,h+.05,d+.06,steel)
   block(x,h*.5+s*h*.38,z,w+.04,.1,d+.04,0xf0b471)
  }
 }
 block(0,-.15,0,40,.3,40,asphalt)
 for(const s of [-1,1]){
  const h=id===2?1.2:2.8
  for(const k of [0,1]){
   block(k?s*20:0,h/2,k?0:s*20,k?.5:40,h,k?40:.5,concrete,true)
   block(k?s*20:0,h,k?0:s*20,k?.6:40,.13,k?40:.6,id===2?yellow:steel)
  }
  for(let j=-3;j<=3;j++){
   const x=j*6,z=s*(id===2?54:28),height=5+((j+3)*7+id)%11
   block(x,height/2,z,5.92,height,7,steel)
   for(let y=4;y<height;y+=2)for(let a=-2;a<=2;a++)block(x+a,y,z-s*3.52,.65,.9,.07,(a+j)%3?0x7893a3:light)
  }
 }
 if(id===1){
  block(0,8,0,16,1,68,concrete)
  for(let x=-7;x<=7;x+=2)block(x,7.1,0,.48,.87,67,steel)
  for(const x of [-5,5]){
   for(const z of [-15,-5,5,15]){
    block(x,3.25,z,2.4,6.5,2.4,concrete,true)
    block(x,6.36,z,6,1,3,concrete)
    for(let y=.3;y<1.8;y+=.34)block(x,y,z,2.46,.31,2.46,y<.4||y>1.5?yellow:steel)
    block(x,5.7,z,4,.13,.45,light)
    label(x,3,z+1.22,2,'P '+(z+20),'#157d88')
   }
   for(let z=-18;z<=18;z+=4)block(x*.55,.012,z,.15,.02,2.5,stripe)
  }
  for(const s of [-1,1])for(const z of [-11,0,11])crate(s*13,z,6,2)
  label(0,5.8,-15,6,'E 07  ↑','#116c54')
 }else if(id===2){
  block(0,-1,0,180,.1,180,0x257c9c)
  for(const s of [-1,1]){
   for(const z of [-14,9]){
    block(s*23,7,z,1,14,1,0xee6330)
    block(s*17,14,z,17,.8,1,0xee6330)
    block(s*12,11,z,.08,6,.08,steel)
    block(s*12,8,z,.6,.5,.6,yellow)
   }
  }
  for(let i=0;i<4;i++){
   const sign=i%2?1:-1,z=i*9-14
   for(let j=0;j<3;j++){
    const x=sign*(4+j*5.3),h=j===2?6:3,c=[0x278790,0xd44f34,0x416ab6][(i+j)%3]
    block(x,h/2,z,5.2,h,2.7,c,true)
    for(let k=-12;k<=12;k++)block(x+k*.2,h/2,z,.06,h,2.8,c)
    for(const s of [-1,1])label(x,2,z+s*1.42,3,'PIYO 0'+(i+1),'#214262',s<0?Math.PI:0)
   }
  }
 }else if(id===3){
  for(const x of [-10,10])for(const z of [-10,10]){
   block(x,3,z,9,6,10,metal,true)
   for(const s of [-1,1])block(x+s*2.37,6.66,z,5.3,.27,11,steel).rotation.z=-s*.3
   const front=z-Math.sign(z)*5.06
   block(x,2,front,6,4,.16,steel)
   for(let i=1;i<13;i++)block(x,i*.29,front,5.8,.05,.22,0x96a9a5)
   label(x,5,front-Math.sign(z)*.1,4,'BAY 0'+(1+(x>0?1:0)+(z>0?2:0)),'#b4552c',z>0?Math.PI:0)
  }
  crate(-2,-1);crate(1,-1,3,2,2.8);crate(1,1)
  for(const s of [-1,1]){crate(s*17,s*3,2,4);crate(-s*3,s*16)}
 }else{
  for(const x of [-10,10])for(const z of [-10,10]){
   const i=(x>0?1:0)+(z>0?2:0),h=[12,8,16,10][i],color=['#c94234','#117566','#7a459d','#2860ba'][i]
   block(x,h/2,z,9,h,9,[0xeecfae,0x8599a5,0xd6c5c2,0xf3d1a1][i],true)
   block(x,h,z,9.4,.38,9.4,steel)
   for(const s of [-1,1]){
    for(let a=-3;a<=3;a+=2)for(let y=2;y<h-1;y+=2.6){
     const glass=y===2?0x35546a:(a+i)%3?0x456077:light
     block(x+a,y,z+s*4.52,1.62,1.64,.08,glass)
     block(x+s*4.52,y,z+a,.08,1.64,1.62,glass)
    }
    block(x,3.22,z+s*4.74,9.1,.27,.85,0xffb451)
    label(x,4,z+s*4.6,6,['ピヨ商店','CAFE 07','ゲームセンター','PIYO MART'][i],color,s<0?Math.PI:0)
   }
  }
  for(const s of [-1,1]){
   for(let i=-4;i<=4;i++){block(i,.012,s*5,.54,.02,2,stripe);block(s*5,.012,i,2,.02,.54,stripe)}
   for(let j=8;j<=18;j+=3){block(0,.012,j*s,.13,.02,2,yellow);block(j*s,.012,0,2,.02,.13,yellow)}
   const x=3*s,z=-11*s
   block(x,.65,z,2,1,4.6,s>0?yellow:0xd03a36,true)
   block(x,1.38,z,1.84,.69,2.5,steel,true)
   block(x,1.76,z,1.91,.12,2.55,stripe)
   for(const a of [-1,1])for(const b of [-1,1]){
    block(x+a*.93,.37,z+b*1.42,.3,.74,.8,0x172133)
    block(x+a*.66,.82,z+b*2.32,.52,.26,.08,light)
   }
   block(s*5,3,-s*5,.16,6,.16,steel)
   block(s*3,5.8,-s*5,4,.13,.14,steel)
   block(s*2,5.5,-s*5,2,.7,.45,steel)
   for(let k=-1;k<=1;k++) block(s*2+k*.56,5.5,-s*5,.36,.36,.5,k===1?0xff3322:0x467367)
  }
 }
 batch(group)
 return {group,walls}
}
