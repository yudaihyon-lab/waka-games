const lapiesa=(()=>{
 const layer=$('valley'),c=layer.getContext('2d')
 const movie=document.createElement('video')
 movie.playsInline=true
 movie.preload='auto'
 let showing=''
 function prepare(sceneName){
  if(sceneName==='office')return office.prepare()
  return new Promise((resolve,reject)=>{
   movie.onloadeddata=resolve
   movie.onerror=reject
   movie.src=sceneName==='chain'?'roji-intro.mp4':'lapiesa.mp4'
   movie.load()
  })
 }
 function show(name){
  showing=['valley','chain','office'].includes(name)?name:''
  layer.hidden=!showing
  layer.onclick=null
  layer.setAttribute('aria-label',showing==='office'?'ロジ探偵事務所':showing==='chain'?'ロジの鎖':'LIVE YOUR LIFE Ⅰ ― 始まりの詩 ― 《LAPIESA》')
  if(showing==='office'){movie.pause();office.reset();return}
  if(showing){
   target=null;p.speed=0;poseId=0;faceDir=4
   movie.muted=false
   movie.play().catch(()=>{
    movie.muted=true
    return movie.play()
   }).catch(()=>{layer.onclick=()=>movie.play()})
  }else{
   movie.pause()
   layer.onclick=null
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
  if(showing==='office')return office.draw(c,dt)
  if(movie.readyState<2)return
  c.drawImage(movie,0,0,layer.width,layer.height)
  if(showing!=='valley')return
  const t=movie.currentTime
  if(t<10)return
  for(const [y,h,start] of [[0,154,10],[154,84,11],[238,102,12]]){
   c.globalAlpha=ease((t-start)/2)
   c.drawImage(logo,0,y,1200,h,236,245+y,1200,h)
  }
  c.globalAlpha=1
 }
 return {prepare,show,draw,get active(){return !layer.hidden},get ended(){return movie.ended||!!movie.error}}
})()
