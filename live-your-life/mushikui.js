// Local units, left-facing. Distance is forward travel in rig units.
const Mushikui=(()=>{
 const {point:P,joint,mount}=PaperBones
 const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x))
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const lengths=[2.1,1.8,1.2,.72,1.05,.85,1.6]
 const biteTime=.28
 const stride=310
 // Forward vector in screen space, before the horizontal mirror.
 const views=[{x:.84,y:.25},{x:1,y:0},{x:.71,y:-.33}]
 function leg(i,far,phase,moving,rise,fold,view=0){
  const axis=views[view]
  const side=far?-1:1
  const hip=[-210,-16,174][i]
  const root=P(hip*axis.x+side*axis.y*242,-243+rise-hip*axis.y+side*32)
  const u=(phase+(i+Number(far))%2*.5)%1
  const lift=moving&&u>.5?Math.sin(tau*(u-.5)):0
  const step=moving?stride*(u-.25-ease((u-.5)*2)):0
  const along=[-423,-46,367][i]+step
  const foot=P(along*axis.x+side*axis.y*412+(far?-42:0),
   -62-lift*83-along*axis.y+side*(view===1?22:69))
  foot.x+=(root.x-foot.x)*fold*.48
  foot.y-=fold*64
  const knee=joint(root,foot,149,221,i===0?1:-1)
  return [root,knee,foot]
 }
 // Flatten the whole creature once so overlapping joints fade as one.
 const defeated=new WeakMap()
 function defeat(g,skin,t,view){
  const opacity=1-ease((t-.12)/.88)
  if(!opacity)return
  if(!defeated.has(skin))defeated.set(skin,[])
  const cache=defeated.get(skin)
  let layer=cache[view]
  if(!layer){
   layer=document.createElement('canvas')
   layer.width=1600;layer.height=1080
   const c=layer.getContext('2d')
   c.translate(1050,840)
   draw(c,skin,0,0,0,false,view)
   const pixels=c.getImageData(0,0,layer.width,layer.height)
   const rgba=pixels.data
   for(let i=0;i<rgba.length;i+=4){
    const gray=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2]
    rgba[i]=rgba[i+1]=rgba[i+2]=gray
   }
   c.putImageData(pixels,0,0)
   cache[view]=layer
  }
  g.save()
  g.globalAlpha*=opacity
  g.drawImage(layer,-1050,-840)
  g.restore()
 }
 function draw(g,skin,id,t,distance=0,debug=false,view=0){
  const {image,angles}=skin
  const rear=view===2,side=view===1
  if(id===6)return defeat(g,skin,t,view)
  const u=t/lengths[id],phase=distance/stride%1
  const walking=id===1,alert=id===2?Math.sin(Math.PI*ease(u)):0
  const prep=id===3?ease(u):id===4?1-ease(t/.16):0
  const snap=id===4?ease(t/biteTime)*(1-ease((t-.32)/.67)):0
  const air=id===4?Math.sin(Math.PI*clamp(t/.39)):0
  const hit=id===5?Math.sin(Math.PI*ease(u*1.12)):0
  const breath=8*Math.sin(tau*u)
  const rise=breath+(walking?12*Math.cos(phase*tau*2):0)+55*prep-27*alert-39*hit
  const spread=.10+.22*prep+.14*alert-.14*snap+.09*hit
  const chains=[]
  function segment(a,b,upper){
   const box=upper?[724,631,325,161]:[615,814,476,150]
   mount(g,a,Math.atan2(a.y-b.y,a.x-b.x),()=>{
    const len=Math.hypot(a.x-b.x,a.y-b.y)
    const w=upper?len*1.36:len*1.12
    g.drawImage(image,...box,-w*(upper?.89:.925),upper?-43:-40,w,upper?88:84)
   })
  }
  function legs(far){
   g.save()
   if(far)g.filter='brightness(.58)'
   for(let i=2;i>=0;i--){
    const chain=leg(i,far,phase,walking,rise,air+hit*.7,view)
    chains.push(chain)
    segment(chain[0],chain[1],true)
    segment(chain[1],chain[2],false)
   }
   g.restore()
  }
  g.save()
  g.fillStyle='rgba(10,8,23,.28)'
  g.beginPath();g.ellipse(0,-24,(rear?345:430)-air*90,rear?97:60,-views[view].y*.68,0,tau);g.fill()
  g.translate(0,-air*94)
  legs(true)
  mount(g,P(0,-282+rise),-.05*prep+.07*snap+.12*hit,()=>{
   if(side)g.drawImage(angles,120,0,850,490,-428,-348,880,492)
   else if(!rear)g.drawImage(image,58,0,1020,590,-417,-361,829,489)
   mount(g,P(rear?-226:side?-350:-309,rear?-175:side?-68:-44),(rear?.47:side?.08:-.135)+.15*alert-.09*prep+.19*hit,()=>{
    function jaw(near){
     mount(g,P(near?-88:-191,near?48:16),near?-spread:spread,()=>{
      if(near){g.beginPath();g.moveTo(-455,-20);g.lineTo(-185,-20);g.lineTo(-90,-52);g.lineTo(30,-52);g.lineTo(30,110);g.lineTo(-455,110);g.closePath();g.clip()}
      if(near)g.drawImage(image,23,789,591,213,-455,-52,483,159)
      else g.drawImage(image,23,588,591,202,-369,-87,397,143)
     })
    }
    function antenna(near){
     mount(g,P(near?-112:-196,near?-79:-51),-.19+.084*Math.sin(6*t+(near?1:0))+.23*prep-.3*alert,()=>{
      g.beginPath();g.moveTo(-20,-190);g.lineTo(224,-190);g.lineTo(224,-133);g.lineTo(128,-115);g.lineTo(62,-48);g.lineTo(9,12);g.lineTo(-20,12);g.closePath();g.clip()
      g.drawImage(image,1128,580,355,273,-10,-174,234,186)
     })
    }
    antenna(false);jaw(false)
    if(rear)g.drawImage(angles,1035,601,348,330,-229,-151,319,282)
    else if(side)g.drawImage(angles,1033,125,400,320,-249,-171,339,262)
    else g.drawImage(image,1092,175,404,320,-242,-171,321,260)
    antenna(true);jaw(true)
   })
   if(rear)g.drawImage(angles,241,501,604,523,-336,-368,707,571)
  })
  legs(false)
  if(debug)PaperBones.debug(g,chains)
  g.restore()
 }
 function travel(id,t){
  if(id===1)return t*stride/.6
  if(id===4)return 346*ease(t/biteTime)-346*ease((t-.42)/.63)
  if(id===5)return -150*Math.sin(Math.PI*ease(t/.85))
  return 0
 }
 function facing(g,skin,id,t,view,right,debug=false){
  const d=travel(id,t),axis=views[view]
  g.save()
  if(right)g.scale(-1,1)
  g.translate(-axis.x*d,axis.y*d)
  draw(g,skin,id,t,d,debug,view)
  g.restore()
 }
 return {draw,facing,views,lengths,leg,travel,biteTime}
})()
