// World coordinates are pixels in hill-trail.webp. Both hairpins use the field's
// free walking boundaries. The first column maps bookmarks from the old lane.
function moonClimb({road,leave,arrive,view}){
 const route=[
  [40,40,899,28],[205,205,872,30],[450,450,831,27],[730,730,779,27],
  [990,990,737,28],[1180,1160,701,29],[1350,1251,665,27],[1440,1264,626,26],
  [1560,1200,606,25],[1900,941,571,25],[2240,650,536,26],[2500,410,505,26],
  [2740,295,465,25],[2860,376,452,21],[3070,575,418,20],[3300,801,368,19],
  [3530,1020,321,18],[3760,1250,266,18],[3890,1370,234,19],
  [3940,1440,209,18],[3970,1500,176,18],[4100,1550,158,14]
 ].map(([lane,x,z,r])=>({lane,x,z,r}));
 function fromLane(s){
  const i=route.findIndex(q=>q.lane>=s);
  if(i<=0)return i===0?route[0]:route.at(-1);
  const a=route[i-1],b=route[i],t=(s-a.lane)/(b.lane-a.lane);
  return {x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)}
 }
 const summit=fromLane(3970);
 let cameraX=0,cameraZoom=1;
 const room={name:'月見の丘',start:route[1].x,startZ:route[1].z,width:1672,summit,paths:[route],fromLane,
  gates:[{...route[0],kind:'hillExit',name:'森へ戻る',use:leave},
   {...summit,kind:'summit',bubbleY:272,name:'月を見上げる',use:arrive}],draw,screenX:x=>(x-cameraX)*cameraZoom};
 const lamps=[[206,364,437],[1356,610,696]];
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 function draw(g,A,R,rig,p,buddy,time){
  const {daylight:d,angleViews,holding}=view(),night=1-d.day;
  const ascent=ease((870-p.z)/710),reveal=ease((354-p.z)/190);
  const zoom=1.13+.25*reveal;
  const pan=ease((422-p.z)/118);
  const left=Math.max(0,Math.min(1672-1280/zoom,p.x-640/zoom+182*pan));
  // Keep the painted canopy in frame until the camera has cleared its tip.
  const top=Math.min(941-720/zoom,Math.max(-260*ease((p.x-1080)/410)*pan,p.z-475/zoom));
  cameraX=left;cameraZoom=zoom;
  const px=(p.x-left)*zoom,py=(p.z-top)*zoom;
  const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  g.save();
  const bx=820+ascent*75+left*.08;
  g.save();g.translate(1280,0);g.scale(-1,1);
  if(d.day)g.drawImage(A.valley,-bx,-90,2430,810);
  if(night){
   g.globalAlpha=night;g.drawImage(A.hillNight,-bx,-84,2412,804);g.globalAlpha=1
  }
  g.restore();
  if(d.warm){
   const dusk=g.createLinearGradient(0,0,0,460);
   dusk.addColorStop(0,'#853d82');dusk.addColorStop(.7,'#ff965a');dusk.addColorStop(1,'#ffde9200');
   g.globalAlpha=d.warm*.54;g.fillStyle=dusk;g.fillRect(0,0,1280,460);g.globalAlpha=1
  }
  const moon=d.hour>=18||d.hour<6;
  WorldTime.celestial(g,d,{left:295,right:510,horizon:223,peak:180,
   radius:moon?70+33*reveal:34,moonOpacity:holding?1:night});
  g.drawImage(A.hillTrail,-left*zoom,-top*zoom,1672*zoom,941*zoom);
  if(d.day||d.warm){
   g.save();g.globalCompositeOperation='screen';
   g.fillStyle='rgba(255,204,115,'+(.12*d.day+.14*d.warm)+')';
   g.fillRect(0,0,1280,720);g.restore()
  }
  g.save();g.globalCompositeOperation='lighter';
  for(const [x,y] of lamps){
   const u=(x-left)*zoom,v=(y-top)*zoom,r=165*zoom;
   const light=g.createRadialGradient(u,v,0,u,v,r);
   light.addColorStop(0,'#ffcd69aa');light.addColorStop(.32,'#ff992e45');light.addColorStop(1,'#ff9d2200');
   g.globalAlpha=night*(.82+.055*Math.sin(time*5+x));g.fillStyle=light;g.fillRect(u-r,v-r,r*2,r*2)
  }
  g.restore();
  const sources=lamps.filter(a=>Math.abs(p.z-a[2])<112).map(a=>a[0]);
  const lighting=SceneLight.sample(p.x,d,sources,148);
  lighting.dark*=.72;
  const scale=.365+.066*reveal;
  SceneLight.actor(g,px,py,lighting,g=>{
   const acting=holding?road.actor(g,'ash',px,py,206):null;
   if(angleViews&&!holding)AshAngles.draw(g,angleViews,{x:px,y:py,scale,dir:p.dir,phase:p.phase,speed:p.speed,clock:time,depth:p.depth||0,weapon:null});
   else R.draw(g,rig,{x:px,y:py,scale,dir:p.dir,phase:p.phase,mode:AshWalk.mode(p.speed),speed:p.speed,idleTime:time,
    headAngle:holding?-.14:0,...acting,nearArm:holding?[.7,2,1]:null,farArm:holding?[.5,1.9,1]:null,weapon:null});
  });
  if(holding){
   g.save();g.translate(px-30,py-65);g.rotate(Math.sin(time*4)*.045);
   g.fillStyle='#fff5e2';g.fill(new Path2D('M-12 4L-8 -6L2 -5L-2 -25L7 -11L16 -25L13 -3L17 3L9 8L-10 9Z'));
   g.fillStyle='#f5b1b1';g.fill(new Path2D('M-11 7L-3 -4L7 7ZM4 -6L0 -19L7 -10Z'));dot(11,-1,1.5,'#633e47');g.restore()
  }
  // A few close plumes move across the lip of each ledge.
  const sheet=A.susuki,k=sheet.width/1536;
  for(const [x,y,h] of [[93,1050,206],[483,1000,210],[920,944,185],[1470,884,220]]){
   const u=(x-left)*zoom-left*.035,v=(y-top)*zoom;
   if(u< -260||u>1520||v-h>720||v<0)continue;
   g.save();g.translate(u,v);g.transform(1,0,.09*Math.sin(time*1.6+x),1,0,0);
   g.globalAlpha=.47;g.drawImage(sheet,977*k,622*k,559*k,386*k,-h*.65,-h,h*1.45,h);g.restore()
  }
  // Windblown silver seeds catch the moonlight as they cross the ridge.
  if(night){
   g.save();g.globalCompositeOperation='lighter';
   for(let i=0;i<24;i++){
    const u=(i*593+time*(18+i%6)+5000-left*.82)%1390-50;
    const v=435+(i*47)%285+20*Math.sin(i+time*.9);
    g.globalAlpha=night*(.34+.25*Math.sin(i+time*1.4));
    g.fillStyle='#bceaff';g.beginPath();g.ellipse(u,v,4+i%4,1.2,.55*Math.cos(i+time),0,Math.PI*2);g.fill()
   }
   g.restore()
  }
  for(let i=0;i<45;i++){
   const u=(i*397+time*14+5000-left*.6)%1310;
   g.globalAlpha=.55+.42*Math.sin(i*17+time*2);
   dot(u,405+i*113%245+18*Math.cos(i+time),1+i%3,moon?'#fff990':'#fff5ba')
  }
  g.restore()
 }
 return room
}
