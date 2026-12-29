// Shared canvas-space head reactions. The caller owns the clock, including pauses.
const ReactionIcons=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const sprites=new Map()
 const ink='#36263c'
 const bubble='M-4 33 Q-41 31 -41 -3 C-41 -27 -24 -40 1 -40 C27 -40 41 -25 41 -4 Q41 27 11 32 Q8 38 -3 43 Q0 37 -4 33Z'
 function sprite(key){
  if(sprites.has(key))return sprites.get(key)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=192
  const c=canvas.getContext('2d')
  c.scale(2,2);c.translate(48,47)
  c.lineJoin=c.lineCap='round'
  function shape(path,color,width=0,border=ink){
   const p=new Path2D(path)
   c.fillStyle=color;c.fill(p)
   if(width){c.lineWidth=width;c.strokeStyle=border;c.stroke(p)}
  }
  function jewel(x,y,r,color){
   c.save();c.translate(x,y);c.rotate(Math.PI/4)
   c.beginPath();c.roundRect(-r,-r,2*r,2*r,r*.55)
   c.fillStyle=color;c.fill();c.strokeStyle=ink;c.lineWidth=2.5;c.stroke();c.restore()
  }
  function wash(a,b){
   const grad=c.createLinearGradient(0,-23,0,17)
   grad.addColorStop(0,a);grad.addColorStop(1,b);return grad
  }
  c.save();c.translate(0,3);shape(bubble,'#1c132d85',4,'#1c132d60');c.restore()
  shape(bubble,wash('#fffef5','#fff1d7'),4)
  shape('M-34 -11 Q-28 -37 5 -34 Q-23 -31 -34 -11','#e5bb78')
  c.translate(0,-4)
  function bang(color){
   shape('M-4 6 L-8 -17 C-10 -30 10 -30 8 -17 L4 6Z',color,3)
   jewel(0,17,5,color)
  }
  function query(color){
   shape('M-16 -10 Q-15 -25 1 -25 C22 -25 23 -4 11 2 L5 5 L4 9 L-5 9 Q-7 0 1 -4 C10 -9 4 -17 -2 -14 Q-5 -13 -6 -8Z',color,3)
   jewel(0,19,4.7,color)
  }
  const coral=wash('#ffac58','#fa5747'),blue=wash('#7edaf9','#4283de')
  switch(key){
   case '!':c.rotate(.13);bang(coral);break
   case '?':c.rotate(-.1);query(blue);break
   case '!?':
    c.save();c.translate(-16,1);c.rotate(-.15);c.scale(.87,.91);bang(coral);c.restore()
    c.translate(10,0);c.rotate(.15);c.scale(.9,.93);query(wash('#75e8c9','#1cb6af'));break
   case '…':for(const x of [-17,0,17])jewel(x,1,5,'#7973ac');break
   case '♥':
    shape('M0 22 C-9 14 -26 5 -24 -9 C-22 -23 -7 -25 0 -14 C9 -26 25 -21 24 -7 Q23 5 0 22Z',wash('#ff9eba','#eb4978'),3)
    shape('M-19 -7 Q-17 -19 -8 -15 Q-14 -12 -15 -7Z','#fff6ea');break
   case '♪':
    shape('M-12 -16 L19 -23 V8 C19 20 -2 23 -1 11 Q0 3 11 4 V-10 L-5 -6 V14 C-5 25 -26 28 -24 15 Q-22 8 -12 9Z',wash('#d89af9','#9053c7'),3);break
   case 'down':
    for(const [x,y,h] of [[-15,-15,24],[0,-20,41],[15,-13,28]]){
     c.beginPath();c.roundRect(x-4,y,8,h,4);c.fillStyle=wash('#6662b1','#9abafa');c.fill();c.lineWidth=2.5;c.strokeStyle=ink;c.stroke()
    }break
   case 'sweat':
    shape('M-14 -20 C-15 -12 -28 0 -24 10 C-18 27 7 19 3 3 Q0 -7 -14 -20Z',blue,3)
    shape('M12 -22 Q9 -11 11 -5 C17 7 33 -6 12 -22Z',blue,2.6)
    shape('M-20 2 Q-24 12 -14 14 Q-18 9 -17 2Z','#fff')
    break
   default:return null
  }
  sprites.set(key,canvas)
  return canvas
 }
 function draw(ctx,key,x,top,age,{duration=1.14,scale=1}={}){
  if(age<0||age>=duration)return
  const img=sprite(key)
  if(!img)return
  const sinking=key==='down'
  const jump=reduced.matches||sinking?0:Math.sin(Math.PI*Math.min(age/.22,1))
  const drop=sinking&&!reduced.matches?25*(1-Math.min(1,age/.52))**2:0
  const size=96*scale*(1+.22*jump)
  ctx.save()
  ctx.imageSmoothingEnabled=true
  ctx.globalAlpha*=Math.min(1,age/.045,(duration-age)/.17)
  ctx.translate(Math.round(x),Math.round(top-scale*(12+13*jump+drop)))
  ctx.drawImage(img,-size/2,-size,size,size)
  ctx.restore()
 }
 return {draw}
})()
