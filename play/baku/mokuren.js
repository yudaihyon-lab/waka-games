// The street supplies scenery and door coordinates. Movement and actors belong to the village.
const Mokuren=(()=>{
 const width=3840,inn=785,palace=1910,shop=3020;
 const gates=[[120,'西','木霊の木道'],[inn,'宿','木の実の宿'],[palace,'姫','森の姫 リネ'],[shop,'兄','職人ニコ'],[width-140,'東','根の迷宮']];
 const orbit={left:395,right:885,horizon:296,peak:136,radius:36,moonCrop:[1354,79,217,217]};
 const lamps=[inn-153,inn+155,palace-146,palace+146,shop-110,shop+145];
 const assets={mokuDay:'../../play/baku/mokuren-day.webp',mokuDusk:'../../play/baku/mokuren-dusk.webp?v=orbit1',mokuNight:'../../play/baku/mokuren-night.webp?v=orbit1',
  mokuTown:'../../play/baku/mokuren-town.webp',mokuDeck:'../../play/baku/mokuren-deck.webp'};
 // The crowns extend past the eaves. Trace the gaps between the three silhouettes.
 const left=[[282,0],[280,93],[289,110],[277,147],[277,300]];
 const right=[[614,0],[614,80],[610,107],[616,132],[616,300]];
 const houses=[
  [inn,148,1.52,[[0,0],...left,[0,300]],[[53,149],[250,147],[125,210],[199,212],[170,132]]],
  [palace,450,1.84,[...left,...right.slice().reverse()],[[385,199],[515,199],[450,209],[419,91],[450,89],[481,91]]],
  [shop,760,1.51,[...right,[900,300],[900,0]],[[716,217],[850,223],[792,230],[693,146]]]
 ];
 // Reuse tinted transparent sheets across frames, even while scrolling.
 const sheets=new Map();
 function shaded(image,light){
  const night=Math.round((1-light.day)*24),warm=Math.round(light.warm*24);
  if(!night&&!warm)return image;
  let g=sheets.get(image);
  if(!g){
   const canvas=document.createElement('canvas');
   canvas.width=image.width;canvas.height=image.height;
   g=canvas.getContext('2d');sheets.set(image,g)
  }
  const step=night*25+warm;
  if(g.step!==step){
   g.step=step;
   g.globalCompositeOperation='copy';g.drawImage(image,0,0);
   g.globalCompositeOperation='source-atop';
   g.fillStyle='rgba(7,14,63,'+(night*.59/24)+')';g.fillRect(0,0,image.width,image.height);
   g.fillStyle='rgba(241,92,22,'+(warm*.18/24)+')';g.fillRect(0,0,image.width,image.height)
  }
  return g.canvas
 }
 function draw(c,A,cam,time,light,glow,caption){
  const skyX=-cam*(1800-1280)/(width-1280);
  c.save();
  const sky=(img,alpha)=>{if(alpha>0){c.globalAlpha=alpha;c.drawImage(img,skyX,0,1800,600)}};
  if(light.day<1)sky(A.mokuNight,1);
  sky(A.mokuDay,light.day);sky(A.mokuDusk,light.warm);
  c.globalAlpha=1;
  orbit.moon=A.moonWindow;
  WorldTime.celestial(c,light,orbit);
  const deck=shaded(A.mokuDeck,light),town=shaded(A.mokuTown,light);
  for(let i=0;i<3;i++){
   const x=i*1280-cam;
   if(x>=-1280&&x<1280)c.drawImage(deck,36,0,2095,343,x,446,1281,286)
  }
  for(const [world,center,scale,hull,windows] of houses){
   const x=world-cam;if(x<-355||x>1635)continue;
   c.save();c.translate(x,587);c.scale(scale,scale);c.translate(-center,-300);
   c.beginPath();for(const [u,v] of hull)c.lineTo(u,v);c.closePath();c.clip();
   c.drawImage(town,0,0,900,300);
   if(light.day<1){
    c.globalCompositeOperation='lighter';c.globalAlpha=(1-light.day)*.86;
    for(const [u,v] of windows){
     glow(u,v,31,'#ff802079');glow(u,v,10,'#ffce68e0')
    }
   }
   c.restore()
  }
  if(caption)for(const [world,key,name] of gates){
   const x=world-cam;
   if(x>65&&x<1215)caption(key==='西'?'← '+name:key==='東'?name+' →':name,x,key==='東'||key==='西'?390:404)
  }
  c.restore()
 }
 function front(c,A,cam,time,light){
  const deck=shaded(A.mokuDeck,light);
  const offset=cam*1.09;
  for(let i=-1;i<4;i++){
   const x=i*1190-offset+50;
   if(x>=-1190&&x<1280)c.drawImage(deck,43,360,2084,364,x,607,1191,162)
  }
  c.save();c.globalAlpha=.55+.4*light.day;
  for(let i=0;i<18;i++){
   const age=(i*.618+time*.105)%1;
   const x=(i*387+age*225+Math.sin(age*9+i)*25-cam*1.04+4800)%1600-130;
   if(x<0||x>1280)continue;
   c.save();c.translate(x,age*730-18);c.rotate(i+age*9);
   c.scale(.42,.12+.31*Math.abs(Math.cos(i+age*12)));
   c.beginPath();c.moveTo(-15,-1);c.quadraticCurveTo(0,-13,15,-5);
   c.quadraticCurveTo(8,13,-15,-1);c.clip();
   c.drawImage(deck,133,231,31,16,-15,-8,31,16);c.restore()
  }
  c.restore()
 }
 return {width,gates,lamps,assets,draw,front}
})();
