// World-space slope. Camera height follows the climb, not the time of day.
function moonClimb({road,leave,arrive,prop,view}){
 const summit=3970, width=4810;
 const rise=x=>.235*Math.min(x,3640)+22*Math.sin(Math.min(x,3640)/230);
 const ground=x=>-rise(x)+7*Math.sin(x/111);
 const room={name:'月見の丘',start:205,width,summit,
  gates:[{x:95,kind:'hillExit',name:'森へ戻る',use:leave},
   {x:summit,kind:'summit',name:'月を見上げる',use:arrive}],draw};
 function draw(g,A,R,rig,p,buddy,time){
  const {cam,daylight:d,holding}=view(),night=1-d.day;
  const progress=cam/(width-1280),bx=-475*progress;
  const foot=x=>558+ground(x)-ground(cam+485);
  const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  g.save();
  g.drawImage(A.valley,bx,-70,1950,650);
  if(d.warm){
   const glow=g.createLinearGradient(0,0,0,520);
   glow.addColorStop(0,'#733985');glow.addColorStop(.76,'#ff9b59');glow.addColorStop(1,'#ffde9200');
   g.globalAlpha=.58*d.warm;g.fillStyle=glow;g.fillRect(0,0,1280,520);g.globalAlpha=1
  }
  if(night){
   g.fillStyle='rgba(6,12,53,'+night*.64+')';g.fillRect(0,0,1280,720);
   for(let i=1;i<230;i++){
    const x=i*1597%1360-60*progress,y=i*i*113%398;
    g.globalAlpha=night*(1-y/430)*(.74+.24*Math.sin(i+time*1.7));
    dot(x,y,i%13?1:2.1,'#fffae7')
   }
   g.globalAlpha=night;g.shadowColor='#ffb444';g.shadowBlur=7;
   for(const [x,y] of [[1661,445],[1648,458],[1673,459],[1598,471],[1708,476],[1623,478],[1676,473]])dot(x*.898+bx,y*.898-70,2,'#ffde81');
   g.shadowBlur=0;g.globalAlpha=1
  }
  const moon=d.hour>=18||d.hour<6,arc=((d.hour+6)%12)/12;
  const x=610+438*arc,y=297-163*Math.sin(Math.PI*arc),r=moon?51:33;
  const halo=g.createRadialGradient(x,y,r*.85,x,y,r*4);
  halo.addColorStop(0,moon?'#bddfffc0':'#fff1a4bf');halo.addColorStop(.26,moon?'#94ccff50':'#ffe28b65');halo.addColorStop(1,'#fffbd000');
  g.fillStyle=halo;g.fillRect(x-4*r,y-4*r,8*r,8*r);
  dot(x,y,r,'#fffbda');
  if(moon){g.save();g.beginPath();g.arc(x,y,r-1,0,Math.PI*2);g.clip();
   g.drawImage(A.moonWindow,1354,79,217,217,x-r,y-r,r*2,r*2);WorldTime.shadeMoon(g,x,y,r,d.shadow);g.restore()}
  let dusk=g.createLinearGradient(0,340,0,720);
  dusk.addColorStop(0,'#08143400');dusk.addColorStop(1,'#071827ba');
  g.fillStyle=dusk;g.fillRect(0,340,1280,380);
  // Forest thins into a windblown ridge.
  for(let i=0;i<11;i++){
   const u=i*252-160-cam*.87;
   if(u>-680&&u<1540)prop(g,0,u,foot(cam+u)+85,880-i*35,!!(i%2))
  }
  for(let i=Math.floor(cam/115)-1;i<(cam+1410)/115;i++){
   const u=i*115;
   if(u<2730)prop(g,i%3?1:5,u-cam,foot(u)+12,148+48*Math.sin(i*19),!!(i%2))
  }
  function soil(offset,source){
   g.save();g.beginPath();
   for(let u=-20;u<=1310;u+=15)g.lineTo(u,foot(cam+u)+offset+3*Math.sin((cam+u)/15));
   g.lineTo(1310,730);g.lineTo(-20,730);g.clip();
   for(let u=-(cam%450);u<1280;u+=450)g.drawImage(A.ground,source,0,600,600,u,280,451,450);
   g.restore()
  }
  soil(-28,0);soil(-9,600);soil(30,0);
  function grass(front){
   const step=front?9:14;
   for(let i=Math.floor(cam/step)-10;i<(cam+1330)/step;i++){
    const u=i*step+6*Math.sin(i*61),v=foot(u)+(front?90+33*Math.sin(i*19):-22),a=u-cam;
    const cluster=.68+.21*Math.cos(u*.019)+.12*Math.sin(i*17);
    const h=cluster*((front?84:80)+31*Math.sin(i*77)),wind=h*(.36+.23*Math.sin(time*2+u*.007)+.26*Math.sin(i*11));
    g.beginPath();g.moveTo(a,v);g.quadraticCurveTo(a,v-h*.6,a+wind,v-h);
    g.lineWidth=front?3:1.6;g.strokeStyle=front?'#8c9249':'#c0ac5f';g.stroke();
    g.fillStyle=front?'#607039':'#93934d';g.beginPath();g.moveTo(a-4,v);g.quadraticCurveTo(a-2,v-h*.48,a-17+wind*.6,v-h*.72);g.lineTo(a+3,v);g.fill();
    if(i%3===0&&(!front||Math.abs(u-p.x)>90)){
     g.beginPath();g.ellipse(a+wind,v-h,3,h*.24,.46+wind/h,0,Math.PI*2);
     g.fillStyle=i%2?'#f2dead':'#fff4ca';g.fill();
     g.strokeStyle='#fff7da95';g.lineWidth=1;g.beginPath();
     for(let j=0;j<6;j++){const u=a+wind+j*2,vv=v-h-j;g.moveTo(u,vv);g.lineTo(u+8,vv-12+j*2)}g.stroke()
    }
   }
  }
  grass(false);
  g.fillStyle='rgba(11,21,57,'+(.08+.48*night)+')';
  g.beginPath();for(let u=-20;u<1310;u+=15)g.lineTo(u,foot(cam+u)-24);
  g.lineTo(1310,730);g.lineTo(-20,730);g.fill();
  const px=p.x-cam,py=foot(p.x);
  g.fillStyle='#17122266';g.beginPath();g.ellipse(px,py,48,9,-.12,0,Math.PI*2);g.fill();
  g.save();const acting=holding?road.actor(g,"ash",px,py,214):null;
  R.draw(g,rig,{x:px,y:py,scale:.46,dir:p.dir,phase:p.phase,mode:AshWalk.mode(p.speed),speed:p.speed,idleTime:time,
   headAngle:holding?-.14:0,...acting,nearArm:holding?[.7,2,1]:null,farArm:holding?[.5,1.9,1]:null,weapon:null});
  if(holding){
   g.save();g.translate(px+29,py-70);g.rotate(Math.sin(time*4)*.045);
   g.fillStyle='#fff5e2';g.fill(new Path2D('M-12 4L-8 -6L2 -5L-2 -25L7 -11L16 -25L13 -3L17 3L9 8L-10 9Z'));
   g.fillStyle='#f5b1b1';g.fill(new Path2D('M-11 7L-3 -4L7 7ZM4 -6L0 -19L7 -10Z'));dot(11,-1,1.5,'#633e47');g.restore()
  }
  g.restore();
  grass(true);
  for(let i=0;i<45;i++){
   const u=(i*397+time*14+5000-cam*.6)%1310;
   g.globalAlpha=.55+.42*Math.sin(i*17+time*2);
   dot(u,405+i*113%245+18*Math.cos(i+time),1+i%3,moon?'#fff990':'#fff5ba')
  }
  g.restore()
 }
 return room
}
