// 縁結. Distance and line of sight use the same ground plane as the light whip.
const En=(()=>{
 const range=510,impact=.49
 function plan(a){
  const dist=e=>Math.hypot(e.x-a.x,(e.z-a.z)/.55)
  const targets=monsters.filter(e=>e.hp>0&&dist(e)<=range&&companion.clear(a,e)).sort((b,c)=>dist(b)-dist(c)).slice(0,6)
  if(!targets.length)return null
  const first=targets[0],angle=Math.atan2(first.x-a.x,(first.z-a.z)/.55)
  const dir=(8-Math.round(angle*4/Math.PI))%8
  let center=first
  for(let r=154;r>=60;r-=12){
   const spot={x:a.x+Math.sin(angle)*r,z:a.z+Math.cos(angle)*r*.55}
   if(companion.clear(a,spot)){center=spot;break}
  }
  const links=targets.map((e,i)=>{
   const offset=targets.length===1?0:26,theta=i*2*Math.PI/targets.length
   const end={x:center.x+offset*Math.cos(theta),z:center.z+offset*.55*Math.sin(theta)}
   return {e,x:e.x,z:e.z,end:e.kind==='rat'&&companion.clear(e,end)?end:null}
  })
  return {dir,links,points:[],power:Growth.skillPower(profile,'roji')}
 }
 function update(m){
  const age=t-m.at
  if(age>=.16&&!m.locked){
   m.locked=true
   sample('swing',0,0,.24,1.32,.44)
  }
  if(m.locked&&!m.hit){
   const u=sat((age-.22)/(impact-.22))**3
   const live=[]
   for(const {e,x,z,end} of m.links){
    if(!e.hp)continue
    if(end){
     e.wind=e.leap=e.rush=e.lane=e.vx=e.vz=0
     e.hit=e.hitDuration=.36
     e.x=mix(x,end.x,u);e.z=mix(z,end.z,u)
    }
    live.push(e)
   }
   if(age>=impact){
    m.hit=true
    if(live.length){
     starStrike('roji',1,live,m.power*1.65,true)
     for(const e of live)contacts.push({x:e.x,z:e.z,h:49,dir:1,combo:1,time:t,star:{color:'#ffcb72',radius:106,shape:'cut'}})
     shake=Math.max(9,shake);hitstop=.07
     sample('hit',0,0,.32,.74,.62)
    }
   }
  }
  return age>=.82
 }
 function draw(m,rig,a,k,paintBody){
  const age=t-m.at,out=ease((age-.02)/.18),pull=ease((age-.27)/.22)
  const pose=.78+.17*out+.27*pull
  rig(g,pose,a.x,a.z,k,false,a.dir,m,paintBody)
  const hand=m.hand
  if(!hand)return
  g.save();g.globalCompositeOperation='lighter'
  g.globalAlpha=1-ease((age-impact)/.24)
  Sen.flare(g,hand.x,hand.y,44,49,'#ad58ff')
  for(const [i,{e}] of m.links.entries()){
   const dx=e.x-hand.x,dy=e.z-49-hand.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/15))
   let x=hand.x,y=hand.y
   for(let j=1;j<=n;j++){
    const u=j/n*out
    const X=hand.x+dx*u,Y=hand.y+dy*u-((i%2?1:-1)*64*(1-pull)+9)*Math.sin(Math.PI*u)
    const angle=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y)
    g.beginPath();g.ellipse((x+X)/2,(y+Y)/2,len*.59+.5,j%2?4:2,angle,0,Math.PI*2)
    g.strokeStyle='#7224de';g.lineWidth=6;g.stroke()
    g.strokeStyle=j%2?'#ffca69':'#ffe5ae';g.lineWidth=1.8;g.stroke()
    x=X;y=Y
   }
   Sen.flare(g,x,y,36,28,'#a337ff')
  }
  if(m.hit){
   const q=sat((age-impact)/.27),e=m.links[0].e
   g.translate(e.x,e.z-43)
   g.globalAlpha=1-q
   Sen.flare(g,0,0,145,114,'#bf67ff')
   g.strokeStyle='#ffda87';g.lineWidth=6*(1-q)
   g.beginPath();g.ellipse(0,0,198*Math.sqrt(q),78*Math.sqrt(q),0,0,Math.PI*2);g.stroke()
   for(let j=0;j<19;j++){
    g.rotate(2.4)
    g.fillStyle=j%2?'#ffc267':'#db9dff'
    g.fillRect((60+j%5*25)*Math.sqrt(q),0,45*(1-q),3)
   }
  }
  g.restore()
 }
 return {plan,update,draw,range}
})()
