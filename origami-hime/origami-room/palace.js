// Live cutscenes share the player rig, walking cadence, lighting and audio bus.
const PalaceShow=(()=>{
 let scenery,cast,frame,loaded;
 function load(){
  return loaded??=Promise.all([img('palace-fast.webp'),R.load(PAPER_GIRLS.slice(1),img,mk,'../paper-girls/assets'),img('ember-fast.webp')]).then(([art,list,ember])=>{
   scenery=art;cast=Object.fromEntries(list.map(r=>[r.config.id,r]));
   const base=cast.water;
   cast.ember={...base,config:{...base.config,id:'ember',name:'炎の姫',shoulder:[.65,.545],farShoulder:[.815,.55],hip:[.74,.87]},images:{...cast.chef.images,body:{img:ember,dark:ember}}}
  })
 }
 const hall=new Audio('ceremony-hall.mp3');
 function prime(){hall.volume=0;hall.muted=true;hall.play().catch(()=>{})}
 let playingHall=false;
 document.addEventListener('visibilitychange',()=>{
  if(!playingHall)return;
  if(document.hidden){hall.pause();hallSound.walking(false)}
  else if(!hall.ended)hall.play().catch(()=>{})
 });
 function stop(){playingHall=false;hall.pause();cancelAnimationFrame(frame);hallSound.walking(false)}
 function play(canvas,index,done,caption,logicalWidth=canvas.width){
  stop();
  let quality;
  try{quality=localStorage.getItem('origami-quality')}catch{}
  const compact=quality==='軽量'||(quality!=='高画質'&&matchMedia('(pointer:coarse)').matches);
  // Keep the camera and subtitle coordinates independent of the backing buffer.
  const height=compact?540:792,width=Math.round(logicalWidth*height/792);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  if(index===0){playingHall=true;hall.currentTime=0;hall.volume=.75;hall.muted=!audioOn;hall.play().catch(()=>{})}
  const ctx=canvas.getContext('2d'),end=[27.8,8.7,7.6,9.2][index];
  let t=0,last=performance.now(),walk=false;
  const sat=v=>Math.min(1,Math.max(0,v)),ease=v=>{v=sat(v);return v*v*(3-2*v)};
  function poly(color,...pts){
   ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);
   ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
  function dot(x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  }
  function actor(who,x,y,dir,size,age=0,reach=false,bow=0,hop=0){
   const hero=who==='ash',moving=age>0;
   if(hero&&moving)walk=true;
   glow(ctx,x,y,118*size,20*size,'43,17,27',.63);
   SceneLight.actor(ctx,x,y-hop,SceneLight.indoor(x,0,[-480,480]),ctx=>R.draw(ctx,hero?rig:cast[who],{x,y:y-hop,dir,scale:size,mode:moving?'walk':'idle',phase:age*1.9,speed:moving?255:0,idleTime:t,cast:reach,bow}),y)
  }
  function paper(x,y,bunny=false){
   ctx.save();ctx.translate(x,y);
   glow(ctx,0,0,52,44,'255,223,125',.6);
   if(bunny){
    ctx.strokeStyle='#753f36';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-36,-4);for(const [u,v] of [[-4,-23],[-15,-62],[10,-36],[4,-66],[21,-24],[37,-15],[19,-10],[19,12],[-33,12],[-36,-4]])ctx.lineTo(u,v);ctx.stroke();
    poly('#d39888',[-35,-4],[-4,-23],[15,-7],[27,12],[-33,12]);
    poly('#ffefd0',[-36,-4],[-4,-23],[-8,12],[-33,12]);
    poly('#fff9ed',[-9,11],[9,-34],[37,-15],[19,-10],[19,10]);
    poly('#f6c6ac',[8,-26],[-15,-62],[15,-34]);
    poly('#fff9ed',[14,-29],[4,-66],[21,-24]);
    dot(22,-20,2.8,'#613231');dot(-35,-6,7,'#fff9ea')
   }else{
    const h=34+12*Math.sin(t*7);
    poly('#df9478',[-8,8],[7,-h],[17,6]);
    poly('#fff6dd',[-58,-10],[0,16],[26,4],[40,-23],[55,-14],[38,-32],[17,-4]);
    poly('#ffded0',[-5,16],[-35,-h],[17,0]);
    poly('#fffefa',[-35,-h],[-6,-8],[17,0])
   }
   ctx.restore()
  }
  function magic(k,x,u){
   if(u<=0||u>3)return;
   ctx.save();ctx.globalAlpha=ease(u*3)*ease(3-u);
   const y=240+35*Math.sin(u*2),color=['255,138,45','91,208,255','255,118,175'][k];
   ctx.globalCompositeOperation='lighter';glow(ctx,x,y,210,180,color,.53);
   for(let j=0;j<68;j++){
    const a=j*2.4+u*.6,r=(45+j%9*16)*ease(u*1.6);
    let dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    if(k===1){dx=Math.sin(j*.119+u*4)*112;dy=170-5*j}
    if(k===2){dx=Math.cos(a)*r;dy=Math.sin(a)*r*.72+Math.cos(u*3+j)*18}
    dot(x+dx,y+dy,k===1?5+j*.12:3+j%5,'rgba('+color+',.82)')
   }
   ctx.globalCompositeOperation='source-over';
   if(k===0)for(let i=0;i<26;i++){
    const a=i*2.4,r=(98+i%5*19)*ease(u*1.45);
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    poly('#ed7029',[r*.35,0],[r,-4],[r+14,0],[r,4]);
    dot(r,0,3,'#fffaaa');ctx.restore()
   }
   if(k===1)for(let i=0;i<45;i++){
    const xx=x+Math.sin(i*.18+u*4)*112,yy=y+170-i*7;
    dot(xx,yy,5+i*.28,'#258ddabf');dot(xx-3,yy-4,3+i*.15,'#95fbff')
   }
   if(k===2)for(let j=0;j<12;j++){
    const a=j*2.4+u*.8,xx=x+Math.cos(a)*(65+j*9),yy=y+Math.sin(a)*105;
    for(let q=0;q<5;q++)dot(xx+Math.cos(q*1.257)*10,yy+Math.sin(q*1.257)*10,8,'#ffa4bf');
    dot(xx,yy,5,'#ffe988')
   }
   ctx.restore()
  }
  function draw(now){
   if(document.hidden){last=now;hallSound.walking(false);frame=requestAnimationFrame(draw);return}
   // Drive the scene and subtitles from the same clock even on slow frames.
   const dt=Math.max(0,Math.min(.075,(now-last)/1000));last=now;
   // Audio clocks can advance in chunks. Follow the display clock and correct drift gradually.
   const drift=playingHall&&!hall.paused&&hall.currentTime>0&&!hall.ended?hall.currentTime-(t+dt):0;
   t+=dt+Math.max(-dt*.10,Math.min(dt*.15,drift*.15));
   if(t>=end){stop();done();return}
   caption(t);
   const w=logicalWidth,mid=w/2;
   walk=false;ctx.save();ctx.setTransform(width/w,0,0,height/792,0,0);
   if(index===0){
    hall.muted=!audioOn;

    walk=FireDebut.draw(ctx,t,w,scenery,cast,rig);
    if(t>21.7){ctx.save();ctx.translate(mid,0);magic(1,174,t-21.7);magic(2,477,t-23.7);ctx.restore()}
    ctx.restore();hallSound.walking(audioOn&&walk,.88);frame=requestAnimationFrame(draw);return
   }
   if(index===2){
    ctx.drawImage(bg,Math.max(mid-1220,w-1984),0,1984,792);
    ctx.fillStyle='#30204642';ctx.fillRect(0,0,w,792)
   }else{
    const width=2380;
    ctx.drawImage(scenery,0,index===3?514:2,1536,508,mid-width/2,0,width,792);
    ctx.fillStyle=index===1?'#221b4859':'#42153014';ctx.fillRect(0,0,w,792)
   }
   ctx.translate(index===2?Math.max(mid,w-764):mid,0);
   if(index===1){
    const a=sat(t/1.85),b=ease((t-4.4)/1.35);
    glow(ctx,0,520,430,480,'255,227,149',.5);
    actor('water',490,612,-1,.42);
    actor('forest',-510,612,1,.42);
    actor('ash',-530+470*a,684,1,.59,a<1?t:0,t>2.1&&t<4.55,b*12);
    if(t>2.22)paper(44+ease((t-2.2)/2)*128,495-132*ease((t-2.22)/1.4)+b*265+9*Math.sin(t*5))
   }else if(index===2){
    actor('ash',-320+Math.min(t,1.9)*255,675,1,.56,t<1.9?t:0,t>2.1&&t<3.7,14*ease((t-3.4)/1.2));
    for(let j=0;j<7;j++){
     const xx=315+j*34,yy=652+(j%3)*23;
     poly('#fff0cc',[xx-18,yy],[xx-9,yy-18],[xx+7,yy-22],[xx+22,yy-4],[xx+16,yy+6]);
     poly('#bd917b',[xx-10,yy-17],[xx+16,yy+6],[xx,yy+4])
    }
    if(t>2.4){const v=ease((t-2.4)/2);paper(263+130*v,501-42*Math.sin(v*Math.PI)+151*v)}
   }else{
    const a=sat(t/2),u=ease((t-3.4)/1.35),hop=52*Math.max(0,Math.sin((t-4.9)*6))*(t>4.9&&t<6.9?1:0);
    actor('ash',-635+510*a,694,1,.55,a<1?t:0,t>2.4&&t<5,10*ease((t-2)/.7)*(1-ease(t-4.9)));
    actor('chef',139,690,-1,.36,0,t>3.85,9*(1-u),hop);
    if(t<3)dot(100,587+28*(t%1),5,'#96dfff');
    if(t>2.55)paper(-54+149*u,609+35*u-41*Math.sin(u*Math.PI)-hop,true);
    if(t>4.9)for(let i=0;i<9;i++){
     const a=i*2.4;dot(137+115*Math.cos(a),550+114*Math.sin(a)-hop,2+2*Math.sin(5*t+i),'#fff2a2')
    }
   }
   for(let i=0;i<36;i++)dot((i*383%w)-mid+18*Math.sin(t+i),740-(i*131+t*18)%720,1+i%3,'#fff5bc96');
   ctx.restore();
   hallSound.walking(audioOn&&walk,index===3?.16:.88);
   frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
 }
 return {prime,load,play,stop}
})();
