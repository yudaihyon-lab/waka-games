const lapiesa=(()=>{
 const layer=$('valley'),c=layer.getContext('2d')
 const movie=document.createElement('video')
 movie.playsInline=true
 movie.preload='auto'
 const vista=new Image()
 let hillTime=0
 let showing=''
 function prepare(sceneName){
  if(sceneName==='hillView'){
   if(!vista.src)vista.src='layers/hill-view.webp'
   return vista.decode()
  }
  if(sceneName==='office')return office.prepare()
  return new Promise((resolve,reject)=>{
   movie.onloadeddata=resolve
   movie.onerror=reject
   movie.src=sceneName==='chain'?'roji-intro.mp4':'lapiesa.mp4'
   movie.load()
  })
 }
 function show(name){
  if(showing==='hillView'){
   layer.width=1672;layer.height=941
   layer.style.width=''
  }
  showing=['valley','chain','office','hillView'].includes(name)?name:''
  layer.hidden=!showing
  layer.onclick=null
  layer.setAttribute('aria-label',showing==='office'?'ロジ探偵事務所':showing==='chain'?'ロジの鎖':'LIVE YOUR LIFE Ⅰ ― 始まりの詩 ― 《LAPIESA》')
  if(showing==='hillView'){
   movie.pause();hillTime=0
   layer.width=vista.naturalWidth;layer.height=vista.naturalHeight
   layer.style.width='max(100vw,210.76dvh)'
   layer.setAttribute('aria-label','水継ぎの丘からの眺め。タップで先へ')
   layer.onclick=()=>{if(scene==='hillView')fadeTo(34)}
   return
  }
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
  if(showing==='hillView'){
   hillTime+=dt
   const w=layer.width,h=layer.height
   c.drawImage(vista,0,0)
   waterways.draw(c,'hillView',w,h,hillTime,1)
   if(scene==='hillView'){
    const scale=Math.max(innerWidth/w,innerHeight/h)
    const x=(w+innerWidth/scale)/2-70,y=(h+innerHeight/scale)/2-58
    c.save();c.shadowBlur=9;c.shadowColor='#301407';c.fillStyle='white'
    c.beginPath();c.moveTo(x-18,y-11);c.lineTo(x+18,y-11);c.lineTo(x,y+12);c.fill();c.restore()
   }
   return
  }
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
