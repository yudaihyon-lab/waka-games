// All input and rendering use the 1280 x 720 stage, independent of CSS scale.
function corkGallery([stage,ash,...sprites],sound,finish){
 const cv=document.createElement('canvas'),g=cv.getContext('2d'),events=new AbortController();
 cv.id='corkGallery';cv.width=1280;cv.height=720;
 cv.style.cssText='position:fixed;inset:0;margin:auto;width:min(100vw,177.7778vh);height:min(100vh,56.25vw);z-index:99999;touch-action:none;box-shadow:0 0 0 100vmax #140d16;cursor:crosshair';
 document.body.append(cv);
 const on=(el,event,fn)=>el.addEventListener(event,fn,{capture:true,signal:events.signal});
 const keys=new Set(),targets=[],effects=[],aim={x:640,y:274};
 const rows=[158,274,386],points=[100,200,300,1000,-500];
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 let stick=null,time=-1.5,score=0,combo=0,best=0,lastShot=-3,last=performance.now(),raf,shots=0,hits=0;
 for(let i=0;i<12;i++){
  const row=i%3;
  targets.push({row,x:178+285*Math.floor(i/3)+row*32,y:rows[row],kind:[2,1,0,4,0,1,2,1,4,3,4,0][i],down:null,turn:i})
 }
 function end(cancel){
  if(events.signal.aborted)return;
  events.abort();cancelAnimationFrame(raf);cv.remove();
  finish(cancel?null:{score,best,shots,hits})
 }
 function fire(){
  if(time<0||time>=30||time-lastShot<.105)return;
  lastShot=time;shots++;
  const target=targets.find(o=>o.down===null&&Math.hypot(o.x-aim.x,o.y-aim.y)<51);
  const good=target&&target.kind!==4;
  combo=good?combo+1:0;best=Math.max(best,combo);
  const delta=target?points[target.kind]+Math.min(10,Math.max(0,combo-1))*10:0;
  if(target)target.down=time;
  if(good)hits++;
  score=Math.max(0,score+delta);
  effects.push({...aim,at:time,delta});
  sound(good?'poko':target?'tan':'pop3')
 }
 function location(e){
  const r=cv.getBoundingClientRect();
  return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}
 }
 on(cv,'pointerdown',e=>{
  e.preventDefault();
  const {x,y}=location(e);
  if(x>1110&&y<100)return end(true);
  if(e.pointerType==='mouse'&&y<525){Object.assign(aim,{x,y});fire();return}
  if(x>640){fire();return}
  if(!stick){
   cv.setPointerCapture(e.pointerId);
   stick={id:e.pointerId,x,y,dx:0,dy:0}
  }
 });
 on(cv,'pointermove',e=>{
  const {x,y}=location(e);
  if(stick?.id===e.pointerId){
   stick.dx=x-stick.x;stick.dy=y-stick.y
  }else if(!stick&&e.pointerType==='mouse'&&y<525)Object.assign(aim,{x,y})
 });
 for(const k of ['pointerup','pointercancel','lostpointercapture'])on(cv,k,e=>{if(stick?.id===e.pointerId)stick=null});
 for(const k of ['keydown','keyup'])on(window,k,e=>{
  e.stopImmediatePropagation();
  if(k==='keyup'){keys.delete(e.code);return}
  if(e.code==='Escape')return end(true);
  if(e.code==='Space'&&!e.repeat)fire();
  keys.add(e.code)
 });
 on(window,'blur',()=>{stick=null;keys.clear()});
 function circle(x,y,r,fill,stroke,w=3){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
 }
 function text(str,x,y,size,color='#fff2bd'){
  g.font='bold '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.strokeStyle='#241423';g.lineWidth=5;g.lineJoin='round';g.strokeText(str,x,y);g.fillStyle=color;g.fillText(str,x,y)
 }
 function plaque(str,x,y,w){
  g.fillStyle='#231729ea';g.strokeStyle='#eac175';g.lineWidth=2;
  g.beginPath();g.roundRect(x-w/2,y-24,w,48,20);g.fill();g.stroke();text(str,x,y,24)
 }
 function drawTarget(o){
  const age=o.down===null?0:time-o.down;
  if(age>.24)return;
  g.save();g.translate(o.x,o.y+47);g.scale(1,Math.cos(age*6.5));g.translate(0,-47);
  g.fillStyle='#d39951';g.fillRect(-7,25,14,24);
  const gold=o.kind===3,bomb=o.kind===4;
  if(gold){g.shadowBlur=24;g.shadowColor='#ffd330'}
  circle(0,0,42,'#814522','#492518',5);
  circle(0,-3,40,gold?'#ffbb16':bomb?'#b52436':'#ffe0a0',gold?'#fff6a3':'#d59348',4);
  if(bomb){
   circle(0,1,28,'#222031','#ff9e65');g.fillStyle='#161427';g.fillRect(-8,-30,16,9);
   text('×',0,3,36,'#ff7061');text('✦',10,-33,26,'#ffda40')
  }else{
   g.drawImage(sprites[o.kind%3],-43,-40,86,76);
   if(gold)text('★',0,-36,31,'#fff366')
  }
  g.restore()
 }
 function frame(now){
  const dt=document.hidden?0:Math.min(.1,(now-last)/1000);last=now;time+=dt;
  if(time>=30)return end(false);
  const dx=stick?stick.dx/84:Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
  const dy=stick?stick.dy/84:Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
  const len=Math.hypot(dx,dy),v=dt*680*Math.min(1,Math.max(0,len-.06)**1.4)/Math.max(.01,len);
  aim.x=clamp(aim.x+dx*v,112,1168);aim.y=clamp(aim.y+dy*v,105,443);
  g.drawImage(stage,0,0,1280,720);
  g.save();g.beginPath();g.rect(82,80,1116,384);g.clip();
  for(const o of targets){
   if(time>0)o.x+=dt*[205,-145,98][o.row]*(1+time/80);
   if(o.x>1230||o.x<50){
    o.x+=o.x<50?1180:-1180;o.down=null;
    o.kind=[0,1,2,4,1,0,3,2,4,0,1,2,0][(++o.turn*5+o.row)%13]
   }
   drawTarget(o)
  }
  g.restore();
  const kick=Math.max(0,1-(time-lastShot)*6),dir=aim.x<640?-1:1;
  g.save();g.translate(640+(aim.x-640)*.29,728+kick*12);g.scale(dir,1);
  g.rotate((aim.y-300)*.00065-.07*kick);g.drawImage(ash,-174,-280,348,280);
  if(kick)text('✦',168,-226,65*kick,'#ffec76');
  g.restore();
  for(let i=effects.length-1;i>=0;i--){
   const e=effects[i],a=(time-e.at)/.62;
   if(a>1){effects.splice(i,1);continue}
   g.save();g.globalAlpha=1-a;
   const col=e.delta>0?'#ffe76e':'#ff785a';
   for(let j=0;j<9;j++)circle(e.x+Math.sin(j*7)*83*a,e.y+Math.cos(j*7)*83*a+42*a*a,4,col);
   text(e.delta?(e.delta>0?'+':'')+e.delta:'MISS',e.x,e.y-38-58*a,31,col);g.restore()
  }
  g.save();g.translate(aim.x,aim.y);
  for(const [col,w] of [['#102333',8],['#83fff2',4]]){
   circle(0,0,30+kick*10,null,col,w);
   for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.fillStyle=col;g.fillRect(-w/2,18,w,26)}
  }
  circle(0,0,4,'white','#113546',2);g.restore();
  plaque('得点  '+score,225,48,244);plaque('残り '+Math.ceil(30-Math.max(time,0))+' 秒',640,48,190);
  plaque(combo+' 連続',975,48,166);plaque('中断',1183,48,126);
  const pad=stick||{x:175,y:602};
  circle(pad.x,pad.y,89,'#142433b8','#fbd187',5);
  circle(pad.x+dx*54/Math.max(1,len),pad.y+dy*54/Math.max(1,len),42,'#307277','#a5f4dc');
  if(!stick)text('照準',175,602,26);
  circle(1105,602,90,'#571622','#ffda80',6);circle(1105,598,77,kick?'#ff9140':'#d33232','#ffa861');
  text('発射',1105,598,36);
  if(time<0)text(time<-.45?'構えて！':'はじめ！',640,268,66);
  raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
}
