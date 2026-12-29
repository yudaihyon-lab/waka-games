// Canvas-space head anchor. Pass the event's elapsed seconds so pauses and
// scene changes require no timers or cleanup. Example: draw(ctx,'!?',x,top,t).
const ReactionIcons=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const glyphs={
  down:['1100000000','1100110000','1100110011','1100110011','1100110011','1100110011','0000110011','0000110011','0000110000'],
  '!':['111','111','111','111','010','010','000','111','111'],
  '?':['011110','111111','110011','000111','001110','001100','000000','001100','001100'],
  '…':['00000000000','00000000000','00000000000','00000000000','00000000000','00000000000','00000000000','11001100110','11001100110'],
  '♥':['011000110','111101111','111111111','111111111','111111111','011111110','001111100','000111000','000010000'],
  '♪':['0000111','0000111','0000100','0000100','0000100','0000100','0111100','1111100','0111000']
 }
 const icons={down:['down'],'!':['!'],'?':['?'],'!?':['!','?'],'…':['…'],'♥':['♥'],'♪':['♪']}
 const sprites=new Map()
 function sprite(key){
  if(sprites.has(key))return sprites.get(key)
  const parts=icons[key].map(k=>glyphs[k])
  const canvas=document.createElement('canvas')
  canvas.width=parts.reduce((n,rows)=>n+rows[0].length+2,2)
  canvas.height=14
  const c=canvas.getContext('2d')
  // Ink border and a one-pixel shadow keep the marks legible over light effects.
  for(const pass of [2,1,0]){
   let x=2
   for(const rows of parts){
    rows.forEach((line,y)=>{
     c.fillStyle=pass===2?'#100f21':pass===1?'#302034':key==='down'?(y<4?'#93eeff':'#698aff'):key==='♥'?'#ff6579':y<5?'#fff9df':'#ffce58'
     for(let i=0;i<line.length;i++)if(line[i]==='1'){
      c.fillRect(x+i-pass,y+2-pass+(pass===2?1:0),1+2*pass,1+2*pass)
     }
    })
    x+=rows[0].length+2
   }
  }
  sprites.set(key,canvas)
  return canvas
 }
 function draw(ctx,key,x,top,age,{duration=1.14,scale=1}={}){
  if(age<0||age>=duration||!Object.hasOwn(icons,key))return
  const img=sprite(key),u=Math.min(age/.22,1)
  const sinking=key==='down'
  const jump=reduced.matches||sinking?0:Math.sin(Math.PI*u)
  const drop=sinking&&!reduced.matches?25*(1-Math.min(1,age/.52))**2:0
  const size=scale*5*(1+.22*jump)
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.globalAlpha*=Math.min(1,age/.045,(duration-age)/.17)
  ctx.translate(Math.round(x),Math.round(top-scale*(12+13*jump+drop)))
  ctx.drawImage(img,-img.width*size/2,-img.height*size,img.width*size,img.height*size)
  ctx.restore()
 }
 return {draw}
})()
