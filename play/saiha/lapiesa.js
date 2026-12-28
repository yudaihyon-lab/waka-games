// SCENE 06. Keep the valley still and animate in the artwork's coordinates.
const lapiesa=(()=>{
 const layer=$('valley'),c=layer.getContext('2d')
 let art,elapsed=0
 function asset(){return art??=galleryImage('lapiesa.webp')}
 function show(active){
  layer.hidden=!active
  if(active){
   elapsed=0
   layer.style.backgroundImage='url('+art.src+')'
   target=null;p.speed=0;poseId=0;faceDir=4
  }
 }
 function flight(t){
  c.lineWidth=2.6;c.strokeStyle='#fffefa'
  for(let i=0;i<4;i++){
   const x=380+t*39+i*39,y=251-i*12+13*Math.sin(t*.75+i)
   const h=4+6*Math.sin(t*5+i)
   c.beginPath();c.moveTo(x-10,y-h)
   c.quadraticCurveTo(x-5,y-h-1,x,y)
   c.quadraticCurveTo(x+4,y-h-2,x+10,y-h)
   c.stroke()
  }
 }
 function river(t){
  for(let i=0;i<46;i++){
   const u=(i*.618+t*.013)%1
   const x=1100+u*372,y=767+u*36+21*Math.sin(55*i)
   const r=Math.max(0,Math.cos(3*t+i*17))**8
   c.fillStyle='#ffffec';c.fillRect(x-7*r,y,14*r,1.8)
   if(i%4===0)c.fillRect(x,y-5*r,1.4,10*r)
  }
  // Two walkers follow the bridge's changing grade.
  for(const dir of [-1,1]){
   const u=dir===1?.08+t*.043:.94-t*.038
   const x=1002+u*289,y=722-54*Math.sin(u*Math.PI/2)-6*u
   const stride=Math.sin(t*8+dir)
   c.fillStyle='#473832'
   for(const foot of [-1,1])c.fillRect(x+foot*stride*2,y-5,2,5)
   c.fillStyle=dir===1?'#803c28':'#29455d'
   c.fillRect(x-3,y-13+Math.abs(stride),6,10)
   c.fillStyle='#f7ca88';c.fillRect(x-2,y-16+Math.abs(stride),5,4)
  }
 }
 function petals(t){
  for(let i=0;i<38;i++){
   const x=(i*283+t*(55+i%8*9))%1760-44
   const y=595+i*83%341-12*t+39*Math.sin(i+t*1.3)
   c.save();c.translate(x,y);c.rotate(i+t*1.9)
   c.fillStyle=i%5?'#fffce5dc':'#ffdf85db'
   c.beginPath();c.ellipse(0,0,3+i%6,1+2*Math.abs(Math.cos(i+3*t)),0,0,Math.PI*2);c.fill()
   c.restore()
  }
 }
 const logo=document.createElement('canvas')
 logo.width=1200;logo.height=340
 const ink=logo.getContext('2d')
 ink.textAlign='center'
 ink.shadowColor='#092440';ink.shadowBlur=12;ink.shadowOffsetY=3
 ink.fillStyle='#fffdf1'
 function line(text,y,size,spacing){
  ink.font='600 '+size+'px "Times New Roman",serif'
  const chars=Array.from(text)
  const widths=chars.map(ch=>ink.measureText(ch).width)
  let x=600-(widths.reduce((sum,w)=>sum+w,0)+spacing*(chars.length-1))/2
  chars.forEach((ch,i)=>{
   for(let pass=0;pass<3;pass++)ink.fillText(ch,x+widths[i]/2,y)
   x+=widths[i]+spacing
  })
 }
 line('LIVE YOUR LIFE I',121,96,7)
 line('― 始まりの詩 ―',208,44,8)
 line('LAPIESA',277,29,8)
 ink.strokeStyle=ink.fillStyle;ink.lineWidth=2
 for(const side of [-1,1])for(const d of [110,118]){
  ink.beginPath();ink.moveTo(600+side*d,251)
  ink.lineTo(600+side*(d+10),266);ink.lineTo(600+side*d,281);ink.stroke()
 }
 function draw(dt){
  elapsed+=dt
  c.clearRect(0,0,1672,941)
  flight(elapsed);river(elapsed);petals(elapsed)
  const t=scene==='valley'?clock:0
  if(t<2.6||t>9.4)return
  const fade=ease((9.4-t)/1.2)
  for(const [y,h,start] of [[0,154,2.6],[154,84,3.4],[238,102,4.2]]){
   c.globalAlpha=fade*ease((t-start)/1.5)
   c.drawImage(logo,0,y,1200,h,236,245+y,1200,h)
  }
  c.globalAlpha=1
 }
 return {asset,show,draw,get active(){return !layer.hidden}}
})()
