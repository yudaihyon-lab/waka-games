// Street coordinates are shared by the doors, actor lighting and return trips.
const Mitsumata=(()=>{
 const width=5120,workshop=2140,inn=3550,fork=4740;
 const gates=[[115,'帰','大樹の王国'],[1050,'弟','チコ'],[workshop,'職','職人トワ'],[2600,'輪','水車'],[2920,'釣','川釣り'],[inn,'宿','宿で休む'],[fork,'辻','三叉路']];
 const lanterns=[1510,3110,4160,4940];
 const lamps=[315,505,2020,2380,3384,3655,...lanterns];
 // The rope, clips and timber frame stay fixed. Each sheet swings about its pinned edge.
 function dryingRack(c,img,x,time){
  c.save();c.translate(x,343);c.scale(.56,.56);
  c.drawImage(img,5,750,614,113,0,0,614,113);
  c.drawImage(img,5,863,88,156,0,113,88,156);
  c.drawImage(img,540,863,79,156,535,113,79,156);
  c.drawImage(img,5,1019,614,156,0,269,614,156);
  const cuts=[93,184,274,364,449,540];
  for(let i=0;i<5;i++){
   const u=cuts[i],w=cuts[i+1]-u;
   const phase=time*2.3-i*.47+x;
   let y=113;
   for(let row=0;row<12;row++){
    const angle=(.24+.17*Math.sin(phase-row*.09))*(row+1)/12;
    const h=13*Math.cos(angle),depth=1+.025*Math.sin(angle);
    c.drawImage(img,u,863+row*13,w,13,u-5+w*(1-depth)/2,y,w*depth,h+.65);
    y+=h
   }
  }
  c.restore()
 }
 // Isolated atlas cells with independent floor sockets, shared by all depths.
 const feet=[.94,.96,.96,.925,.88,.91];
 const skyline=[[1,45,420],[0,333,276],[1,633,320],[2,964,290],[1,1360,378],
  [0,1700,276],[2,2085,320],[1,2350,355],[0,2615,262],[1,2900,342],[2,3180,265],[1,3490,435]];
 function detail(c,img,id,x,y,size){
  if(x<-size/2||x>1280+size/2)return;
  const side=img.width/3;
  c.drawImage(img,id%3*side+1,Math.floor(id/3)*side+1,side-2,side-2,x-size/2,y-size*feet[id],size,size)
 }
 let near;
 function prepare(img){
  near=[1,4,5].map(id=>{
   const cv=document.createElement('canvas');cv.width=cv.height=360;
   const g=cv.getContext('2d');g.filter='blur(4px)';detail(g,img,id,180,12+336*feet[id],336);
   return cv
  })
 }
 function shadeStreet(c,light){
  const night=1-light.day;
  c.fillStyle='rgba(255,124,42,'+light.warm*.28+')';c.fillRect(0,0,1280,720);
  const shade=c.createLinearGradient(0,0,0,720);
  shade.addColorStop(0,'rgba(8,14,60,'+night*.91+')');shade.addColorStop(1,'rgba(16,27,68,'+night*.64+')');
  c.fillStyle=shade;c.fillRect(0,0,1280,720);
 }
 function draw(c,A,cam,time,light,running,glow){
  const night=1-light.day;
  c.save();
  // Scroll the panorama by exactly the excess width.
  c.drawImage(A.mitsuValley,-cam*892/(width-1280),0,2172,660);
  const sprite=(id,x,y,size)=>detail(c,A.mitsuDetails,id,x,y,size);
  for(const [id,x,size] of skyline)sprite(id,x-cam*.69,555,size);
  c.fillStyle='rgba(226,244,218,.09)';c.fillRect(0,0,1280,560);
  for(let i=0;i<5;i++){
   const x=i*1024-cam;
   if(x>1280||x<-1024)continue;
   c.save();c.translate(x+(i%2?1024:0),535);c.scale(i%2?-1:1,1);c.drawImage(A.mitsuRoad,0,0,1025,187);c.restore()
  }
  const house=(sx,sw,x,w)=>{
   if(x+w<cam||x>cam+1280)return;
   const h=w*646/sw;
   c.drawImage(A.mitsuHouses,sx,0,sw,646,x-cam,577-h,w,h)
  };
  for(let i=0;i<20;i++)sprite(4,i*267-cam,566,160);
  house(0,707,60,605);
  sprite(3,903-cam,577,278);
  sprite(1,1510-cam,573,446);
  house(712,789,1740,768);
  const props=A.mitsuProps;
  c.save();c.translate(2600-cam,451);
  if(running)c.rotate(time*.65);
  c.drawImage(props,50,32,536,540,-134,-135,268,270);c.restore();

  // Continue the inn's maple canopy behind its trimmed left edge.
  sprite(1,3110-cam,564,559);
  house(1513,659,3170,667);
  sprite(5,4025-cam,576,259);
  sprite(1,5060-cam,576,479);
  for(const x of [1110,2740,4180]){
   if(x-cam>-350&&x-cam<1280)dryingRack(c,props,x-cam,time)
  }
  for(const x of lanterns)c.drawImage(props,806,645,277,580,x-cam-58,335,116,244);
  shadeStreet(c,light);
  if(night>.01){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=night;
   for(let i=0;i<54;i++){
    const x=(i*311+2500-cam*.11)%1400,y=10+i*71%155;
    glow(x,y,2+Math.sin(time*2+i),'#fffad3')
   }
   for(const [id,x,size] of skyline){
    const u=x-cam*.69;
    if(id!==1&&u>-150&&u<1430)glow(u,555-size*.4,size*.32,'#ffad5266')
   }
   glow(825-cam,434,73,'#ffa248a6');
   for(const x of lamps){
    const u=x-cam;
    if(u<-160||u>1440)continue;
    const y=[315,505].includes(x)?421:[2020,2380].includes(x)?433:[3384,3655].includes(x)?403:398;
    glow(u,y,124+5*Math.sin(time*3+x),'#ff9d4188');
    glow(u,y,38,'#ffba5ca8');glow(u,600,138,'#ffac4a44')
   }
   c.restore()
  }
  const sign=fork-cam;
  if(sign<1400){
   c.translate(sign,0);
   c.drawImage(props,735,10,435,594,-105,306,210,277);
   c.font='bold 19px serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#341b10';
   ['霧笛の街道','宿場通り','水車小径'].forEach((s,i)=>{
    c.fillText(s,i===2?-12:5,369+i*49,127)
   })
  }
  c.restore()
 }
 function front(c,img,cam,time,light,px){
  if(!near)prepare(img);
  c.save();
  for(const [world,key,name] of gates){
   const x=world-cam;
   if(x<-90||x>1370)continue;
   const near=Math.abs(px-world)<109;
   c.fillStyle=near?'#804128':'#152e2be8';c.strokeStyle=near?'#ffe29a':'#d1b371';c.lineWidth=2;
   const top=key==='辻'?257:key==='輪'?272:333;
   c.beginPath();c.roundRect(x-76,top,152,39,10);c.fill();c.stroke();
   c.font='bold 20px serif';c.textAlign='center';c.fillStyle='#fff5cc';c.fillText((key==='帰'?'← ':'')+name,x,top+27)
  }
  c.globalAlpha=.48+.52*light.day;
  for(let i=0;i<22;i++){
   const x=i*335-cam*1.32;
   if(x<-260||x>1520)continue;
   c.drawImage(near[i%3?1:2],x-150,636+i%3*12,300,286);
   if(i%4===0){c.save();c.translate(x,0);c.scale(1,-1);c.drawImage(near[0],-345,-170,690,710);c.restore()}
  }
  for(let i=0;i<24;i++){
   const x=((i*217+time*33-cam*.85)%1450+1450)%1450-70,y=(i*101+time*34)%710;
   c.fillStyle=light.day>.4?'#efd97c':'#fff9ac';c.beginPath();c.ellipse(x,y,5,2,time+i,0,2*Math.PI);c.fill()
  }
  c.restore()
 }
 return {width,workshop,inn,fork,gates,lamps,draw,front,shadeStreet}
})();
