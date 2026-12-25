const RiverFishing=(()=>{
 const species=[
  ['折り鶴キンギョ',0,0,617,600,8,1.6,2.4],
  ['スミフデ先生',627,0,626,600,11,1.1,1.6],
  ['ぷんすか提灯フグ',0,612,600,642,10,2.6,1.8],
  ['大樹のヌシ・松翁',604,606,650,648,16,2.2,1.5]
 ];
 function play(bg,fish,ash,spool,clock,records,done,sound){
  const cv=document.createElement('canvas'),g=cv.getContext('2d'),events=new AbortController();
  cv.id='river';cv.width=1280;cv.height=720;
  cv.style.cssText='position:fixed;inset:0;margin:auto;width:min(100vw,177.7778vh);height:min(100vh,56.25vw);z-index:99999;touch-action:none;box-shadow:0 0 0 100vmax #102a32';
  document.body.append(cv);
  const index=records[0]?(Math.random()<.1?3:Math.floor(Math.random()*3)):0;
  const [name,sx,sy,sw,sh,start,pull,rest]=species[index];
  const cm=Math.round((start-5)*(3+Math.random()*2)*10)/10;
  let phase='cast',age=0,dir=1,rod=0,hp=100,dist=start,x=290,wind=0;
  let left,right,raf,last=performance.now(),time=0;
  const on=(el,k,f)=>el.addEventListener(k,f,{capture:true,signal:events.signal});
  function exit(){
   if(events.signal.aborted)return;
   events.abort();cancelAnimationFrame(raf);cv.remove();done()
  }
  function change(next){
   phase=next;age=0;
   if(next==='pull'){
    dir=x>360?-1:x<225?1:Math.random()<.5?-1:1;
    sound('poko')
   }
   if(next==='won'||next==='lost'){
    if(next==='won')records[index]=Math.max(records[index]||0,cm);
    sound(next==='won'?'pop3':'tan')
   }
  }
  function reel(amount){
   if(phase==='pull')hp=Math.max(0,hp-amount*.09);
   if(phase==='rest')dist=Math.max(0,dist-amount*.006);
   if(phase==='rest'||phase==='pull')wind+=amount;
   if(!hp)change('lost');else if(!dist)change('won')
  }
  function point(e){
   const r=cv.getBoundingClientRect();
   return {id:e.pointerId,x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}
  }
  on(cv,'pointerdown',e=>{
   e.preventDefault();
   const p=point(e);
   if(p.x>1110&&p.y<100)return exit();
   if(phase==='won'||phase==='lost'){if(age>.65)exit();return}
   if(p.x<640&&!left)left=p;
   else if(p.x>=640&&!right)right=p;
   else return;
   cv.setPointerCapture(p.id)
  });
  on(cv,'pointermove',e=>{
   const p=point(e);
   if(p.id===left?.id)rod=Math.max(-1,Math.min(1,(p.x-left.x)/70));
   if(p.id===right?.id){
    const delta=Math.abs(p.y-right.y);
    if(delta>=3){reel(delta);right=p}
   }
  });
  for(const k of ['pointerup','pointercancel','lostpointercapture'])on(cv,k,e=>{
   if(e.pointerId===left?.id){left=null;rod=0}
   if(e.pointerId===right?.id)right=null
  });
  let key='';
  on(window,'blur',()=>{left=right=null;rod=0;key=''});
  for(const k of ['keydown','keyup'])on(window,k,e=>{
   e.stopImmediatePropagation();
   if(e.code==='Escape')return exit();
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')rod=k==='keyup'?0:e.code==='ArrowLeft'?-1:1;
   if(k==='keydown'&&!e.repeat){
    if(e.code==='Enter'&&['won','lost'].includes(phase))exit();
    if(['ArrowUp','ArrowDown'].includes(e.code)&&key!==e.code){key=e.code;reel(145)}
   }
  });
  function label(str,u,v,size=25,color='#fff6d7'){
   g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px sans-serif';
   g.lineWidth=5;g.strokeStyle='#10232a';g.strokeText(str,u,v);g.fillStyle=color;g.fillText(str,u,v)
  }
  function panel(u,v,w,h){
   g.fillStyle='#0b3035dc';g.strokeStyle='#eac882';g.lineWidth=2;
   g.beginPath();g.roundRect(u,v,w,h,22);g.fill();g.stroke()
  }
  function sprite(u,v,w,d){
   g.save();g.translate(u,v);g.scale(d,1);g.drawImage(fish,sx,sy,sw,sh,-w/2,-w*sh/sw/2,w,w*sh/sw);g.restore()
  }
  let hips=0,chest=0,look=0,lean=0,tension=0,crank=0;
  const upperArm=new Path2D('M330 267 L354 264 L370 222 H416 V380 L359 380 L345 354 L332 337 Z');
  const coat=new Path2D('M0 223 H204 V235 H312 V226 H353 L345 269 Q355 313 355 363 L370 400 V535 H0 Z');
  const head=new Path2D('M140 20 H370 V221 L314 250 H206 L140 221 Z');
  function angler(dt,active,y){
   // The wrist and rod socket share a transform. Ease only the pose, never the input judgement.
   lean+=(rod-lean)*(1-Math.exp(-12*dt));
   tension+=((active?1:0)-tension)*(1-Math.exp(-10*dt));
   crank+=Math.min(wind/48-crank,dt*18);
   const tug=tension*(1+index*.12)*(1+.13*Math.sin(time*17));
   // Follow through from the hips to the neck. Artwork coordinates use a 600px atlas.
   const follow=(v,target,rate)=>v+(target-v)*(1-Math.exp(-rate*dt));
   hips=follow(hips,lean,4);
   chest=follow(chest,.78*lean+.22*hips,8);
   look=follow(look,(x-290)/170,6);
   const swing=Math.sin(crank),breath=Math.sin(time*2);
   const roll=.155*chest+.035*tug*dir+.018*swing;
   const waistX=607+13*hips,waistY=697+5*tug+2*breath;
   const width=.827*(1-.075*chest),height=.827*(1-.035*tug);
   const body=new DOMMatrix().translate(waistX,waistY).rotate(roll*180/Math.PI)
    .scale(width,height).translate(-256,-493);
   const hx=817+lean*55+tug*dir*15,hy=409+tug*17+breath*2+swing*4+chest*16;
   const angle=.21+lean*.27+tug*dir*.07;
   const tip=hx+70+lean*121-68*tug,ty=145+56*tug+Math.sin(time*4)*5;
   const baseX=hx+43*Math.sin(angle),baseY=hy-43*Math.cos(angle);
   g.save();g.lineCap='round';
   for(const [color,w] of [['#46220f',7],['#cd8838',4],['#ffe7a1',1.6]]){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(baseX,baseY);
    g.bezierCurveTo(baseX+117*Math.sin(angle),baseY-114,tip+75+35*tug,ty-48,tip,ty);g.stroke()
   }
   g.lineWidth=2;g.strokeStyle=hp<25||active&&rod*dir<.35?'#ffad84':'#fffdfa';
   g.beginPath();g.moveTo(tip,ty);g.quadraticCurveTo((tip+x)/2,ty+80*(1-tension),x,y);g.stroke();
   // Pin the painted cuff and elbow centers, excluding transparent atlas padding.
   function sleeve(ex,ey,wx,wy){
    const dx=ex-wx,dy=ey-wy;
    g.save();g.translate(wx,wy);
    g.rotate(Math.atan2(dy,dx));
    g.scale(Math.hypot(dx,dy)/Math.hypot(154,313),.31);
    g.rotate(-Math.atan2(313,-154));
    g.drawImage(ash,867,715,318,450,-243,-40,318,450);g.restore()
   }
   const rx=hx-43,ry=hy-6;
   const knobX=rx-24+15*Math.cos(crank),knobY=ry+25*Math.sin(crank);
   const a=angle-.09;
   const wristX=hx-8*Math.cos(a)-33*Math.sin(a),wristY=hy-8*Math.sin(a)+33*Math.cos(a);
   // Rotate the painted upper arm about the shoulder. Its endpoint drives the forearm.
   const shoulder=body.transformPoint({x:341,y:308});
   const lift=Math.atan2(wristY-shoulder.y,wristX-shoulder.x)+.62;
   const arm=body.translate(341,308).rotate(Math.max(-12,Math.min(16,lift*42))).translate(-341,-308);
   const elbow=arm.transformPoint({x:384,y:262});
   const farElbow=body.transformPoint({x:190+9*Math.cos(crank),y:264+10*swing});
   sleeve(farElbow.x,farElbow.y,knobX-27,knobY+38);
   function part(matrix,path){
    g.save();g.setTransform(matrix);g.clip(path);
    g.drawImage(ash,0,50,865,1070,0,50/2.09,865/2.09,1070/2.09);g.restore()
   }
   part(arm,upperArm);
   part(body,coat);
   part(body.translate(258,249).rotate(7*look-4*chest).translate(-258,-249),head);
   sleeve(elbow.x,elbow.y,wristX,wristY);
   // Reel foot, brass spool and rotating crank.
   g.strokeStyle='#462615';g.lineWidth=10;g.beginPath();g.moveTo(baseX,baseY+11);g.lineTo(rx,ry);g.stroke();
   g.save();g.translate(rx,ry);g.scale(.86,1);g.rotate(crank);
   g.drawImage(spool,-32,-32,64,64);g.restore();
   for(const [w,col] of [[9,'#492619'],[5,'#ffcd77']]){
    g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(rx,ry);g.lineTo(knobX,knobY);g.stroke()
   }
   g.drawImage(ash,934,419,208,263,knobX-51,knobY-22,54,68);
   g.translate(hx,hy);g.rotate(a);
   g.drawImage(ash,968,25,180,350,-24,-49,51,99);
   g.restore()
  }
  function frame(now){
   const dt=Math.min(.08,(now-last)/1000);last=now;time+=dt;age+=dt;
   const light=clock();
   if(phase==='cast'&&age>1.6)change('pull');
   if(phase==='pull'){
    x+=dir*dt*(index===1?168:90);
    if(age>.45&&rod*dir<.35)hp=Math.max(0,hp-21*dt);
    if(!hp)change('lost');
    else if(age>pull||x<135||x>458)change('rest')
   }else if(phase==='rest'&&age>rest)change('pull');
   g.drawImage(bg,0,0,1280,720);
   const y=336+(start-dist)*6+Math.sin(time*5)*5;
   angler(dt,phase==='pull',y);
   g.fillStyle='rgba(237,113,26,'+light.warm*.22+')';g.fillRect(0,0,1280,720);
   g.fillStyle='rgba(6,16,62,'+(1-light.day)*.68+')';g.fillRect(0,0,1280,720);
   for(let i=0;i<45;i++){
    g.fillStyle='rgba(220,255,249,'+(.26+.25*Math.sin(i+time*3))+')';
    g.fillRect(85+i*197%1100+7*Math.sin(time+i),274+i*37%83,9,2)
   }
   if(phase==='won'||phase==='lost'){
    panel(340,84,600,540);
    const won=phase==='won';
    label(won?'釣れた！':'糸が切れた…',640,150,42);
    if(won)sprite(640,320,244,1);
    else label('引いている間は巻かずに、竿を同じ方向へ',640,330,24);
    if(won)label(name+'　'+cm+' cm',640,492,30);
    label('タップで釣り場に戻る',640,568,22);cv.dataset.phase=phase;
    raf=requestAnimationFrame(frame);return
   }
   const active=phase==='pull',match=rod*dir>=.35;
   g.strokeStyle='#e4ffff';g.lineWidth=2;
   g.beginPath();g.ellipse(x,y+24,66+6*Math.sin(time*5),12,0,0,Math.PI*2);g.stroke();
   if(phase==='cast')label('！',x,y,34);
   else sprite(x,y,102+index*12,dir);
   panel(22,22,330,67);label('糸の耐久　'+Math.ceil(hp)+'%',187,47,23);
   g.fillStyle=hp>30?'#91e7ba':'#ff8665';g.fillRect(46,68,282*hp/100,8);
   panel(425,22,430,67);
   label(phase==='cast'?'ミツマタの清流':active?(dir>0?'右へ合わせて →':'← 左へ合わせて'):'今だ！ 上下に巻こう',640,56,29,active&&match?'#92ffce':'#fff2b2');
   panel(908,22,197,67);label('残り '+dist.toFixed(1)+' m',1006,56);
   panel(1127,22,130,67);label('戻る',1192,56);
   panel(50,525,244,143);label('竿　左右',172,563);
   label('←　　　　→',172,616,29);label('●',172+rod*52,615,33,'#a6ffdd');
   panel(986,525,244,143);label(active?'巻かない！':'リール',1108,563,25,active?'#ffb08a':'#fff6d7');
   label('↕',1108,615+Math.sin(wind/42)*9,48);
   cv.dataset.phase=phase;cv.dataset.direction=dir;
   raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
 }
 return {play,species}
})();
