// 霧笛の街道・古樹の奥地共通。左向きの原画から通常・構え・被弾を同じ足元に揃える。
const MistBeasts=(()=>{
 const roster={
  amberKing:{name:'琥珀の甲王',sheet:'amberKing',hp:1180,height:426,
   frames:[[4,72,588,429],[626,105,624,396],[690,666,514,520],[15,632,607,560]]},
  mapleHog:{name:'モミジハリ',sheet:'heartwoodBeasts',hp:125,speed:149,reach:172,action:'rush',height:92,
   frames:[[35,61,263,241],[12,372,294,233],[27,679,272,256]]},
  needleBird:{name:'ハリカワセミ',sheet:'heartwoodBeasts',hp:100,speed:178,reach:230,action:'swoop',height:84,hover:32,
   frames:[[308,60,337,238],[316,337,321,264],[340,650,295,290]]},
  bambooCannon:{name:'タケヅツ坊',sheet:'heartwoodBeasts',hp:142,speed:79,reach:349,action:'dart',height:112,
   frames:[[655,16,282,284],[640,344,322,258],[634,654,297,284]]},
  violetBell:{name:'ヨイベル',sheet:'heartwoodBeasts',hp:112,speed:95,reach:292,action:'spore',height:100,hover:23,
   frames:[[953,24,279,269],[926,333,310,262],[948,646,300,257]]},
  amberHorn:{name:'コハクカブト',sheet:'heartwoodBeasts',hp:238,speed:69,reach:112,action:'stomp',height:139,
   frames:[[1262,11,340,288],[1235,322,377,281],[1260,603,328,352]]},
  bellFox:{name:'鈴狐',hp:140,speed:166,reach:176,action:'rush',height:88,
   frames:[[5,15,353,331],[9,376,355,316],[22,730,337,335]]},
  moonMoth:{name:'月影蛾',hp:118,speed:108,reach:282,action:'pearl',height:80,
   frames:[[367,42,333,290],[371,370,329,299],[378,746,301,291]]},
  reedCrab:{name:'笠ガニ',hp:218,speed:82,reach:225,action:'bubble',height:98,
   frames:[[711,55,358,291],[704,402,361,289],[709,723,353,334]]},
  fogLion:{name:'霧笛の獅子',hp:620,speed:116,reach:360,height:184,
   frames:[[1084,4,364,338],[1080,366,368,324],[1075,707,373,362]]}
 };
 const waves=[['bellFox','moonMoth','bellFox','moonMoth'],
  ['reedCrab','bellFox','moonMoth','bellFox','reedCrab'],['moonMoth']];
 function attack(e,distance){
  if(e.kind!=='fogLion')return roster[e.kind].action;
  if(distance<108)return 'stomp';
  return e.hp<e.max/2?'ring':'fan'
 }
 function draw(c,e,sheet,height,time){
  const spec=roster[e.kind],pose=e.hit>0?2:e.kind==='amberKing'?
   (e.wind>0||e.runLeft>0||e.prepare>0&&e.action==='furrow'?1:e.action==='resin'&&e.prepare>0||e.wings>0?3:0):e.wind>0?1:0;
  const [x,y,w,h]=spec.frames[pose],scale=height/spec.frames[0][3];
  const phase=time*9+e.seed;
  c.scale(-e.dir,1);
  if(e.rush>0&&!pose){
   c.save();c.lineCap='round';
   for(let i=0;i<3;i++){
    c.strokeStyle=i===1?'#ffe9a9df':'#ffad6799';c.lineWidth=3-i*.6;
    const y=-height*(.15+i*.2);
    c.beginPath();c.moveTo(height*.22,y);c.lineTo(height*(1.15+.2*Math.sin(phase+i*3)),y);c.stroke()
   }
   c.restore()
  }
  if(!pose){
   if(e.kind==='moonMoth')c.rotate(.09*Math.sin(phase));
   if(e.kind==='reedCrab')c.translate(3*Math.sin(phase),0);
   if(e.kind==='bellFox')c.rotate(.055*Math.sin(phase));
  }
  // The cannon's root and the bell's leaf interlock in the wind-up row.
  if(pose===1&&(e.kind==='bambooCannon'||e.kind==='violetBell')){
   const cutoff=538-y,top=e.kind==='bambooCannon'?[0,286]:[0,w];
   const bottom=e.kind==='bambooCannon'?[0,w]:[36,w];
   c.beginPath();
   c.rect((top[0]-w/2)*scale,-h*scale,(top[1]-top[0])*scale,cutoff*scale);
   c.rect((bottom[0]-w/2)*scale,(cutoff-h)*scale,(bottom[1]-bottom[0])*scale,(h-cutoff)*scale);
   c.clip()
  }
  c.drawImage(sheet,x,y,w,h,-w*scale/2,-h*scale,w*scale,h*scale)
 }
 const rushLength=190;
 function volley(e,angle,bonus,emit){
  const pearl=e.kind==='moonMoth',bubble=e.kind==='reedCrab';
  const close=e.action==='stomp',ring=close||e.action==='ring';
  const count=pearl?7:bubble?3:close?8:ring?10:5;
  const spread=pearl?.16:bubble?.34:ring?2*Math.PI/count:.24;
  for(let i=0;i<count;i++){
   const offset=ring?i:i-(count-1)/2;
   const a=angle+offset*spread;
   const options=pearl?{speed:310,h:40,r:7,color:'#65ffd4'}:
    bubble?{speed:i===1?160:138,h:27,r:i===1?22:17,color:'#72dfff'}:
    {speed:close?214:282,h:close?18:34,r:18,color:'#187aff'};
   options.life=bubble?2.8:close?1.05:2.4;
   emit('enemy',pearl?'pearl':bubble?'bubble':'blueFire',e.x,e.z,a,
    (pearl?8:bubble?12:close?15:18)+bonus,options)
  }
 }
 function drawShot(c,b){
  const r=b.r;
  function disc(x,y,size,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,size,0,2*Math.PI);c.fill()
  }
  if(b.type==='resin'){
   const flash=b.age>.85&&!b.released;
   c.shadowBlur=flash?22:9;
   disc(0,0,r+2,'#a63609');disc(0,0,r,flash?'#ffffff':'#ff990e');
   disc(-2,1,r*.7,'#ffdc48');disc(-5,-5,r*.31,'white');
   if(!b.released){c.beginPath();c.arc(0,0,r+3+18*Math.max(0,1-b.age),0,2*Math.PI);c.stroke()}
  }else if(b.type==='pearl'){
   c.shadowBlur=6;disc(0,0,r,'#16756f');disc(0,0,r-1.5,b.color);disc(-1,-1,3,'white')
  }else if(b.type==='bubble'){
   c.rotate(-Math.atan2(b.vz*.94,b.vx));
   c.shadowBlur=5;disc(0,0,r,'#67cfff55');c.strokeStyle='#bcfaff';c.stroke();
   c.strokeStyle='#ffaef2';c.beginPath();c.arc(0,0,r-3,.4,1.8);c.stroke();
   disc(-.38*r,-.47*r,r*.2,'white');disc(-.63*r,-.18*r,1.6,'white')
  }else if(b.type==='blueFire'){
   const flicker=Math.sin(b.age*32+b.angle*7);
   c.scale(r,r);
   for(const [scale,color] of [[1,'#1047ed'],[.76,'#00bcff'],[.45,'#ebffff']]){
    c.save();c.scale(scale,scale);c.fillStyle=color;c.beginPath();
    c.arc(0,0,1,-Math.PI/2,Math.PI/2);
    c.quadraticCurveTo(-1,1,-2.1,.45);c.lineTo(-1.35,.39);
    c.quadraticCurveTo(-2,.15,-3.1+.45*flicker,.32*flicker);
    c.quadraticCurveTo(-2,-.7,-1,-.55);c.lineTo(-1.7,-1.1);
    c.quadraticCurveTo(-.6,-.87,0,-1);c.fill();c.restore()
   }
  }else return false;
  return true
 }
 return {roster,rushLength,volley,drawShot,wave:n=>waves[n-1].slice(),attack,draw}
})();
