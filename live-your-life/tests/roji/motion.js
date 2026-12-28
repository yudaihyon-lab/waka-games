// Actor coordinates use the shared foot origin and clockwise-to-left convention.
const Roji=(()=>{
 const {point:P,at,mount,bone,joint}=PaperBones
 const directions=['正面','左手前','左','左奥','背面','右奥','右','右手前']
 const heads=[[74,14,263,256],[378,14,274,260],[678,14,270,260],[966,16,248,258],[1246,16,246,258]]
 const coats=[[95,326,237,247],[402,326,226,247],[702,318,188,255],[953,324,236,252],[1242,326,241,255]]
 const sleeve=[59,710,111,183,38,49,158],wrap=[217,728,116,233,32,28,186],cuff=[386,728,111,233,32,28,186]
 const thigh=[566,644,144,299,45,35,259],boot=[761,660,196,334]
 const tails=[[996,634,207,354],[1270,634,206,366]]
 const stride=210/1.9,pace=145
 function advance(s,dt,moving){
  const next=AshWalk.advance(dt,s.speed,s.phase,{v:pace,run:false},moving)
  s.distance+=(next.phase-s.phase)*stride
  Object.assign(s,next);s.time+=dt
 }
 function draw(g,img,s,x,y,scale=1,debug=false){
  const {dir,time,phase}=s,d=Math.min(dir,8-dir),flip=dir>4?-1:1
  const back=d>=3,side=d===2,lat=Math.sin(d*Math.PI/4),depth=Math.cos(d*Math.PI/4)
  const walk=Math.min(1,s.speed/pace),t=phase*Math.PI*2,sway=Math.sin(t-.4)*walk
  const breath=Math.sin(time*2.5),bob=4*Math.cos(2*t-.64)*walk
  const hip=P(3*sway,-161+bob),lean=-lat*(.028+.045*walk)+.016*breath
  const spine=(x,y)=>at(hip,lean,x,y),neck=spine(-3*lat,-90-2*breath)
  const chains=[[hip,neck]]
  g.save();g.translate(x,y);g.scale(scale*flip,scale);g.imageSmoothingEnabled=false
  function sprite(r,p,a,w,h,u=.5,v=.5,mirror=1){
   mount(g,p,a,()=>{g.scale(mirror,1);g.drawImage(img,...r,-w*u,-h*v,w,h)})
  }
  function leg(i){
   const q=(phase+(i<0?.5:0))%1,k=Math.max(0,(q-.6)/.4)
   const lift=Math.sin(Math.PI*k)*walk,travel=stride*(q-.3-k*k*(3-2*k))*walk
   const root=at(hip,0,i*(side?4:19),-4)
   const ankle=P(i*(side?2:d%2?24:32)+lat*travel,-24-depth*travel*.39-22*lift+(d%2?i*5:0))
   const knee=joint(root,ankle,73,73,1)
   knee.x=root.x+(ankle.x-root.x)*.5+(knee.x-(root.x+ankle.x)*.5)*lat*.74
   chains.push([root,knee,ankle])
   bone(g,img,thigh,root,knee)
   const ang=Math.atan2(knee.x-ankle.x,ankle.y-knee.y)
   sprite(boot,ankle,ang*.65,side?61:d%2?54:43,Math.hypot(ankle.x-knee.x,ankle.y-knee.y)+32,.68,.76,d===0||d===4?-i:1)
  }
  function arm(i){
   // On the right-facing views the near arm belongs to his right side.
   const left=i*flip*(back?-1:1)>0
   const shoulder=spine(i*(side?5:d%2?34:43),-68-breath)
   const swing=i*Math.sin(t-.25)*walk
   const angle=-i*(side?.02:.15)-lat*.43*swing
   const elbow=at(shoulder,angle,0,48)
   const hand=at(elbow,angle+.14*lat+.06*i,0,46-8*swing*depth)
   chains.push([shoulder,elbow,hand])
   bone(g,img,left?wrap:cuff,elbow,hand)
   bone(g,img,sleeve,shoulder,elbow)
  }
  function tail(i){
   const p=at(hip,0,side?10:i*(back?12:30),-18)
   const drag=lat*walk*(.23+.065*Math.sin(t*2-1))
   sprite(tails[i<0?0:1],p,-drag+.055*sway+i*.025*breath,side?86:back?78:68,154,i<0?.68:.32,.04)
  }
  g.fillStyle='#08061166';g.beginPath();g.ellipse(0,0,80,13,0,0,7);g.fill()
  if(!back)tail(-1)
  if(!back&&!side)tail(1)
  sprite(thigh.slice(0,4),hip,lean,52,48,.5,.32)
  g.save();g.filter='brightness(.78)';leg(-1);g.restore()
  leg(1)
  if(back)tail(-1)
  if(back||side)tail(1)
  arm(-1)
  sprite(coats[d],hip,lean,side?86:d%2?104:114,113,.5,.94)
  arm(1)
  sprite(heads[d],neck,lean*.55+.005*bob,128,125,.5,.91)
  if(debug)PaperBones.debug(g,chains)
  g.restore()
 }
 return {draw,advance,directions}
})()
