// A backlit cloud bank behind the path, with nearer strands above the actors.
const crossingMist=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let sky,veil
 function canvas(w,h){
  const sheet=document.createElement('canvas')
  sheet.width=w;sheet.height=h
  return sheet.getContext('2d')
 }
 function clouds(){
  const c=canvas(640,360),img=c.createImageData(640,360)
  let seed=83
  const grid=Float32Array.from({length:65536},()=>((seed=seed*16807%2147483647)/2147483647)-.5)
  function noise(x,y){
   const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j)
   const at=(a,b)=>grid[((j+b)&255)*256+((i+a)&255)]
   return mix(mix(at(0,0),at(1,0),u),mix(at(0,1),at(1,1),u),v)
  }
  for(let y=0;y<360;y++)for(let x=0;x<640;x++){
   const a=x/104,b=y/73+.37*a
   const w=a+noise(a,b),h=b+noise(a+36,b+48)
   let f=0
   for(let i=1;i<=32;i*=2)f+=noise(w*i,h*i)/Math.pow(i,.78)
   const t=clamp(.22+y/900+f*.57,0,1),k=(y*640+x)*4
   img.data[k]=255-36*t*t
   img.data[k+1]=251-80*t
   img.data[k+2]=255-19*t
   img.data[k+3]=255
  }
  c.putImageData(img,0,0)
  return c.canvas
 }
 function silk(){
  const c=canvas(1672,380)
  for(let i=0;i<90;i++){
   const a=i/90
   c.beginPath()
   c.moveTo(0,80+a*122)
   c.bezierCurveTo(550,465-a*430,1040,-145+a*610,1672,126-a*115)
   c.strokeStyle=i%19===0?'#ffffff90':'#ffffff0c'
   c.lineWidth=i%19===0?1.3:4
   c.stroke()
  }
  return c.canvas
 }
 function front(c){
  if(scrollX>=0||!veil)return
  const t=reduce.matches?0:time,depth=ease(-scrollX/1280)
  c.save()
  c.translate(scrollX+836,scrollZ+721)
  c.globalAlpha=depth*.9
  c.drawImage(veil,-1190+115*Math.sin(t*.18+2*depth),-210+55*Math.cos(t*.21),2380,420)
  c.scale(-1,1)
  c.globalAlpha=depth*.58
  c.drawImage(veil,-1160+96*Math.sin(t*.21),-115+50*Math.sin(t*.25),2330,325)
  c.restore()
 }
 function background(c){
  if(scrollX>=0)return
  sky??=clouds();veil??=silk()
  const t=reduce.matches?0:time
  c.save()
  c.translate(scrollX,scrollZ)
  const dx=-530-scrollX*.14+44*Math.sin(t*.08)
  const dy=-180+56*Math.sin(t*.13)
  const span=-scrollX
  const g=c.createLinearGradient(span,0,span+Math.min(490,span*3),0)
  g.addColorStop(0,'#fff5ff');g.addColorStop(1,'#fff5ff00')
  c.fillStyle=g;c.fillRect(0,0,1672,941)
  const strength=ease(span/1200)
  c.globalAlpha=strength
  c.drawImage(sky,dx,dy,2300,1350)
  c.translate(836,125)
  c.scale(-1,-1)
  c.drawImage(veil,-1190+80*Math.sin(t*.14),-210+55*Math.cos(t*.2),2380,420)
  for(let i=0;i<120;i++){
   const x=((i*763+scrollX*.28+2450+Math.cos(t*.5+i)*23)%1760)-880
   const y=147-(i*377+t*(5+i%6))%995
   c.globalAlpha=strength*(.48+.42*Math.sin(i+t*1.8))
   c.fillStyle='white'
   c.beginPath();c.arc(x,y,1+i%4*.75,0,Math.PI*2);c.fill()
  }
  c.restore()
 }
 return {background,front}
})()

// Bake once. Each row has its own seams and chipped, light-catching edges.
function pearlRoad(c){
 let seed=673
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 c.fillStyle='#c89ebd';c.fillRect(0,0,c.canvas.width,160)
 for(let y=0;y<160;y+=32){
  for(let x=-random()*60;x<c.canvas.width;){
   const w=32+random()*48,r=3+random()*6
   const stone=new Path2D()
   stone.moveTo(x+5,y+2);stone.lineTo(x+w-r,y)
   stone.lineTo(x+w-1,y+r);stone.lineTo(x+w-3,y+25)
   stone.lineTo(x+w-r,y+30);stone.lineTo(x+r,y+31)
   stone.lineTo(x+1,y+24);stone.lineTo(x+2,y+6);stone.closePath()
   c.save();c.translate(0,5);c.fillStyle='#ad89aa';c.fill(stone);c.restore()
   const light=c.createLinearGradient(x,y,x+w*.18,y+33)
   light.addColorStop(0,'#fff');light.addColorStop(.6,['#fff2e0','#ffe6e7','#fff9eb','#f5e2f6'][Math.floor(random()*4)])
   light.addColorStop(1,'#d4b0cb')
   c.fillStyle=light;c.fill(stone)
   c.strokeStyle='#fff8';c.stroke(stone)
   for(let i=0;i<11;i++){
    c.fillStyle=i%2?'#fffb':'#a455881d'
    c.fillRect(x+6+random()*(w-13),y+4+random()*21,2+random()*6,3)
   }
   x+=w
  }
 }
}
