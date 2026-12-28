// SCENE 05. Screen-aligned artwork; only the two leaves move inside the jambs.
const stoneGate=(()=>{
 const layers=galleryImage('gate-layers.webp')
 const room=caveSection(8,1,'M92 559L350 520H635L690 541H982L1037 520H1322L1580 559V655L1500 717L1475 812L1340 883H332L197 812L172 717L92 655Z')
 const near=new Path2D('M0 618Q66 618 57 710L128 726L183 767L197 835L309 873L350 941H0Z M1672 617Q1614 620 1613 701L1548 727L1490 761L1466 830L1370 871L1330 941H1672Z')
 const crystal=new Path2D('M624 478L668 481L642 451L710 476L650 420L715 448L670 359L743 412L736 352L780 407L779 360L810 412L836 356L856 404L893 354L880 418L933 350L925 402L1008 355L950 444L1015 416L963 473L1040 451L1006 500L834 507L680 501Z')
 function overlay(shape,x,y,w,h){
  g.save();g.clip(shape);g.drawImage(layers,x,y,w,h,x,y,w,h);g.restore()
 }
 function doors(image,opening=0){
  const offset=opening*300
  g.save()
  g.beginPath();g.rect(536,0,600,503);g.clip()
  // Daylight behind the sliding stone panels.
  g.fillStyle='#fff8e2';g.fillRect(536,0,600,503)
  for(const side of [-1,1]){
   const x=side<0?536:836
   g.drawImage(image,x,0,300,503,x+side*offset,0,300,503)
  }
  g.restore()
 }
 const openFloor=new Path2D(sceneLights[8].floor)
 openFloor.addPath(new Path2D('M560 540V506H625V409H1047V506H1112V550H560Z'))
 const openField=caveMovement((x,z)=>mask.isPointInPath(openFloor,x,z))
 let opened=false
 function open(){
  opened=true
  sceneLights[8].floor=openFloor
 }
 function prepare(){
  Object.assign(p,{x:836,z:568,speed:0,aimX:0,aimZ:-1})
  target=null;faceDir=4;poseId=0;cycle=0
 }
 function update(a){
  const step=ease((a-7.3)/.84)
  if(a>=6.65&&!opened){open();field=openField}
  poseId=step>0&&step<1?1:0
  cycle=step*.5
  p.z=568-96*step
  if(a>=8.85){
   // The gate has already faded to white. Hold it through decode and first paint.
   destination=9;arrival='walk'
   $('curtain').style.background='white'
   loadDestination()
  }
 }
 function draw(image){
  const a=scene==='gate'?clock:opened?10:0
  const t=a-1.84,opening=ease((a-4.32)/2.32)
  doors(image,opening)
  if(t<1.65){
   g.save()
   g.globalAlpha=1-ease(t/1.65)
   g.beginPath();g.rect(620,345+ease(t/1.65)*165,430,175);g.clip()
   overlay(crystal,620,345,430,170)
   g.restore()
  }
  if(t>0&&t<3.25){
   g.save();g.translate(645,351);unravel.threads(g,t,380,157);g.restore()
  }
  if(!opening)return
  g.save()
  g.globalCompositeOperation='lighter'
  g.globalAlpha=opening*.8
  g.translate(836,478);g.scale(1.45,1)
  const glow=g.createRadialGradient(0,0,0,0,0,440)
  glow.addColorStop(0,'#ffedca');glow.addColorStop(.42,'#ffcb8855');glow.addColorStop(1,'#ffca8000')
  g.fillStyle=glow;g.fillRect(-440,-440,880,880)
  g.restore()
 }
 function whiteout(a){
  if(a<7.55)return
  g.save()
  g.globalAlpha=ease((a-7.55)/.95)
  g.fillStyle='#fff';g.fillRect(0,0,g.canvas.width,g.canvas.height)
  g.restore()
 }
 function foreground(){overlay(near,0,610,1672,331)}
 return {...room,layers,draw,prepare,update,whiteout,open,openField,get opened(){return opened},foreground,spawn:[836,834]}
})()
caveRooms[8]=stoneGate
