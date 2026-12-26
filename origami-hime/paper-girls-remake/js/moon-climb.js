// World-space slope. Camera height follows the climb, not the time of day.
function moonClimb({road,leave,arrive,prop,view}){
 const summit=3970, width=4810;
 const rise=x=>.235*Math.min(x,3640)+22*Math.sin(Math.min(x,3640)/230);
 const ground=x=>-rise(x)+7*Math.sin(x/111);
 const room={name:'月見の丘',start:205,width,summit,
  gates:[{x:95,kind:'hillExit',name:'森へ戻る',use:leave},
   {x:summit,kind:'summit',name:'月を見上げる',use:arrive}],draw};
 // Atlas bounds and trunk / tuft anchors in original artwork coordinates.
 const plants=[[0,0,533,580,180],[536,0,451,553,680],[920,100,616,458,1000],
  [0,688,457,319,126],[458,559,542,465,595],[977,622,559,386,1140]];
 const groves=[
  // opening grove, gaps of sky, then a last wind-bent tree below the crest
  [1,115,620],[2,353,355],[1,760,525],[0,1270,505],[1,1450,395],[2,1840,340],
  [0,55,825],[1,462,665],[0,950,680],[1,1700,530],[2,2230,385]
 ];
 let tinted,shade;
 function foliage(image,d){
  const tone=Math.round(12*(1-d.day)),sun=Math.round(8*d.warm),key=tone*10+sun;
  if(!key)return image;
  if(key!==shade){
   if(!tinted){
    tinted=document.createElement('canvas');tinted.width=image.width;tinted.height=image.height
   }
   const ctx=tinted.getContext('2d');
   ctx.globalCompositeOperation='copy';ctx.drawImage(image,0,0);
   ctx.globalCompositeOperation='source-atop';
   ctx.fillStyle='rgba(239,120,38,'+sun*.032+')';ctx.fillRect(0,0,image.width,image.height);
   ctx.fillStyle='rgba(10,24,65,'+tone*.058+')';ctx.fillRect(0,0,image.width,555*image.width/1536);
   ctx.fillStyle='rgba(31,50,100,'+tone*.034+')';ctx.fillRect(0,555*image.width/1536,image.width,image.height);
   shade=key
  }
  return tinted
 }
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
  const sheet=foliage(A.susuki,d),ratio=sheet.width/1536;
  function plant(id,x,y,h,sway){
   const [sx,sy,w,height,pivot]=plants[id],scale=h/height;
   g.save();g.translate(x,y);g.transform(1,0,-sway,1,0,0);
   // Keep adjacent branches outside the irregular atlas cells.
   if(id===1||id===2){
    const left=(sx-pivot)*scale,edge=68*scale;
    g.beginPath();
    if(id===1){
     g.rect(left,-h,w*scale,.54*h);g.rect(left,-h,(w-68)*scale,h)
    }else{
     g.rect(left,-h*.57,w*scale,h*.57);g.rect(left+edge,-h,(w-68)*scale,h)
    }
    g.clip()
   }
   g.drawImage(sheet,sx*ratio,sy*ratio,w*ratio,height*ratio,(sx-pivot)*scale,-h,w*scale,h);
   g.restore()
  }
  for(let i=0;i<groves.length;i++){
   const [id,root,height]=groves[i],far=i<6,u=root-cam*(far?.78:.94);
   if(u< -730||u>1680)continue;
   g.globalAlpha=far?.74:1;
   plant(id,u,foot(cam+u)+64,height,.012*Math.sin(time*1.3+root*.005))
  }
  g.globalAlpha=1;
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
   const step=front?115:88;
   for(let i=Math.floor(cam/step)-3;i<(cam+1420)/step;i++){
    const u=i*step+17*Math.sin(i*61),v=foot(u),a=u-cam;
    const tuft=3+Math.floor(1.49*(1+Math.sin(i*13.5+(front?1:0))));
    const h=(front?125:98)+26*Math.cos(u*.016)+21*Math.sin(i*17);
    const wind=.094*Math.sin(time*1.9-u*.009)+.034*Math.sin(time*3.2+i);
    plant(tuft,a,v+(front?h*.79+42+17*Math.sin(i*9):-8),h,wind)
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
