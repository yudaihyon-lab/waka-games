// SCENE 12. The traveller keeps his cave rig and his anonymous portrait.
const reunion=(()=>{
 const roji=office.speaker,man=absence.man
 const cues={
  passing:[[7.5,7.9,'……なんだあの荷物',null,roji],[8.6,9,'あっ']],
  reunion:[[3.55,4,'また会った'],[4.55,5,'……会ったな',null,man],
   [5,5.4,'名前は？'],[5.4,5.8,'…………',null,man],[5.8,6.2,'また会ったら',null,man],
   [6.2,6.6,'今、会ったよ？'],[6.6,7,'なんだこいつ',null,roji],
   [7.3,7.7,'道を開けてほしい',null,man],[7.7,8.1,'道？',null,roji],
   [9.76,10.16,'……ある'],[10.16,10.56,'何が',null,roji],[10.56,10.96,'結晶'],
   [11.2,11.6,'俺は越えられる',null,man],[11.6,12,'でも、荷物が引っかかる',null,man],
   [12,12.4,'それ荷物の問題じゃねえのか？',null,roji],[12.4,12.8,'解いてみる'],
   [18.86,19.26,'……お前も大概だな',null,roji],[19.26,19.66,'そうか？',null,man],
   [19.66,20.06,'いや、遅えのは普通じゃねえけど',null,roji],
   [20.06,20.46,'荷物がある',null,man],[20.46,20.86,'見りゃ分かるわ！',null,roji]]
 }
 const traveler={x:0,z:0,time:0,phase:0,speed:0,distance:0,dir:2}
 let previousX,origin,buddy,done=false,beat=0
 function restore(saved){
  previousX=saved?.x
  done=!!saved?.well?.reunion
  traveler.point=0
  if(boundary.opened)boundary.place(traveler)
  else if(done)land(3.4)
 }
 function trigger(){
  const right=companion.point.x>previousX
  previousX=companion.point.x
  if(done||!oldWell.finished||!commission.accepted||!right||companion.point.x<925)return false
  origin={x:p.x,z:p.z}
  buddy={x:companion.roji.x,z:companion.roji.z}
  beat=0
  $('mapExit').hidden=true
  p.speed=poseId=0;faceDir=6
  setScene('passing')
  return true
 }
 function step(volume){
  sample('step',0,0,.32,.63,volume)
  if(volume>.5)cloth()
 }
 function stride(dt,moving){
  const half=Math.floor(traveler.phase*2)
  Zufuru.advance(traveler,dt*1.65,moving)
  if(moving&&half!==Math.floor(traveler.phase*2))step(.58)
 }
 function land(a){
  if(a>=8.1){
   if(a>=15.56)return
   traveler.point=ease((a-8.38)/.4)*(1-ease((a-10.56)/.38))
   Object.assign(traveler,{x:810,z:648,
    dir:a<8.27||a>=10.97&&a<12.86?6:2})
   return
  }
  const u=Math.min(1,a/3.2)
  Object.assign(traveler,{x:1190-380*u,z:700-52*u,dir:a<4.12?2:a<4.3?0:6})
 }
 function position(actor,x,z,dir,walking,phase,run=false){
  actor.x=x;actor.z=z
  if(actor===p){
   faceDir=dir;poseId=walking?(run?2:1):0;cycle=phase
   p.dir=dir>4?1:-1;p.aimX=dir===4?0:p.dir;p.aimZ=dir===4?-1:0
  }else Object.assign(actor,{dir,speed:walking?(run?405:145):0,phase,run})
 }
 function actors(a){
  const r=companion.roji
  if(area===17){
   const move=(actor,from,x,endZ,delay)=>{
    const u=ease((a-1.45-delay)/.56),v=Math.max(0,a-9.1-delay)
    const crossing=traveler.x<x
    const dir=v?2:u>0&&u<1?4:crossing?2:6
    position(actor,mix(from.x,x,u)-v*263,mix(from.z,endZ,u)+ease(v/.57)*48,
     dir,v>0||u>0&&u<1,v?v*1.2:u*.54,v>0)
   }
   move(p,origin,origin.x,608,0)
   move(r,buddy,origin.x-134,619,.12)
  }else{
   const u=Math.min(1,a/3.28)
   position(p,1580-563*u,742-75*u,2,u<1,3*u)
   position(r,1730-550*u,760-69*u,2,u<1,3*u)
  }
 }
 function resume(){
  // Saves from the previous build end at the last question.
  setScene('reunion');clock=8.1;actors(clock);land(clock)
 }
 function update(dt){
  time+=dt
  if(scene==='passing'){
   if(beat<4&&clock>=.22+beat*.49)step(.22+.13*beat++)
   const start=Math.max(1810,origin.x+460)
   const u=Math.max(0,(clock-2.02)/5.48)
   traveler.x=mix(start,origin.x-110,u);traveler.z=704;traveler.dir=2
   stride(dt,clock>=2.02)
   if(clock>=11.05){fadeTo(25,'reunion');return}
  }else{
   if(clock>=15.56)boundary.sceneStep(dt,traveler)
   else{land(clock);stride(dt,clock<3.2)}
   wordReach=ease((clock-12.8)/.52)*(1-ease((clock-14.98)/.58))
   if(clock>=20.86){done=true;roadEnd.finish();beginWalk();return}
  }
  actors(clock)
 }
 function draw(people,profile){
  if(area===17&&(scene==='passing'||scene==='fadeOut'&&arrival==='reunion')||area===25&&(done||scene==='reunion'||scene==='fadeIn'&&arrival==='reunion')){
   if(done&&!boundary.opened&&scene!=='reunion')traveler.time=time
   people.push({z:traveler.z,paint:()=>absence.paintTraveler(traveler,profile)})
  }
 }
 return {traveler,cues,resume,trigger,restore,update,draw,actors,land,get done(){return done}}
})()
