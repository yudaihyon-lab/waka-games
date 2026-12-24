// Both games use a 640 × 360 playfield. Reaction time uses the actual cue frame.
function dojoGame(cv,[scene,sprites],fruit,rank,finish,fx){
 const g=cv.getContext('2d'),events=new AbortController();
 g.scale(2,2);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 let raf,last=performance.now(),time=0,points=0,best=0,combo=0;
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
 function stop(){if(events.signal.aborted)return;fx.resume();events.abort();cancelAnimationFrame(raf)}
 function label(msg,x,y,size,color='#fff6d9'){
  g.font='bold '+size+'px serif';g.lineWidth=size*.15;g.strokeStyle='#312018';
  g.strokeText(msg,x,y);g.fillStyle=color;g.fillText(msg,x,y)
 }
 function bar(y){g.fillStyle='#23170fd4';g.fillRect(0,y,640,34)}
 function complete(){stop();finish(points,best)}

 // The master chooses a new delay and response time for every bout.
 let round=0,phase,deadline,cueAt,master,answer,won;
 function setPhase(value){phase=value;cv.dataset.phase=value}
 function ready(){
  fx.wait();setPhase('wait');deadline=time+1.4+Math.random()*2.7;
  master=Math.round([520,335,205][rank]+Math.random()*[150,90,45][rank])
 }
 function resolve(ms){
  fx.quiet();answer=ms;won=ms>=0&&ms<master;
  if(won)points++;
  round++;setPhase('result');deadline=time+1.65
 }
 function tap(){
  if(phase==='wait')resolve(-1);
  else if(phase==='go')resolve(Math.round(performance.now()-cueAt))
 }
 function duel(){
  if(phase==='result'&&time>=deadline){
   if(round===3)return complete();
   ready()
  }
  if(phase==='wait'&&time>=deadline){
   setPhase('go');cueAt=performance.now();fx.cue()
  }
  if(phase==='go'&&performance.now()-cueAt>master+350)resolve(Infinity);
  const result=phase==='result',go=phase==='go';
  const rush=result?Math.min(1,(time-deadline+1.65)*6):0;
  const teacherRush=go||result&&answer>=0&&!won?Math.min(1,Math.max(0,(performance.now()-cueAt-master)/145)):0;
  const ax=147+(won?rush*90:0),mx=498-90*Math.max(teacherRush,won?0:rush);
  g.fillStyle='#46250555';
  for(const x of [ax,mx]){g.beginPath();g.ellipse(x,296,68,10,0,0,Math.PI*2);g.fill()}
  fx.ash(g,ax,296,time,won&&rush>0&&rush<1);
  const h=190+Math.sin(time*3)*1.6;
  g.drawImage(sprites,mx-87,297-h,174,h);
  for(let i=0;i<12;i++){
   const gust=time*67+19*Math.sin(time*2+i);
   g.save();g.translate((i*141+gust)%700-30,(i*61+time*39)%354-12);
   g.rotate(i+time*2);g.scale(.45+.55*Math.sin(i+time*4),1);
   g.fillStyle=['#af341c','#dc7122','#a58a24'][i%3];
   g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(1,-7,8,0);g.quadraticCurveTo(0,6,-7,0);g.fill();g.restore()
  }
  bar(0);label(['初級','中級','上級'][rank]+'　'+(round+(result?0:1))+' 本目 ／ 3',104,18,17);
  label('アッシュ　'+points+' 対 '+(round-points)+'　師匠',490,18,17);
  label(result?(answer<0?'お手つき！':won?'一本！':'師匠の勝ち'):go?'タン！':'よーい',320,93,go?67:43,go||won&&result?'#ffdf61':'#fff8e7');
  bar(326);
  label(result?(answer<0?'合図より早いぞ！':'アッシュ '+(isFinite(answer)?answer+' ms':'―')+'　／　師匠 '+master+' ms'):go?'タップ！':'「タン！」が出たらタップ',320,344,18)
 }
 if(!fruit){
  ready();
  on(window,'keydown',e=>{if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tap()}})
 }

 // Twelve fruit in six volleys. Rocks fly in separate lanes.
 const objects=[],trail=[];
 let volley=0,next=1.1,penalty=0,flash='',until=0,contact=null;
 function launch(){
  const lanes=[310,434,558];
  if(Math.random()<.5)lanes.reverse();
  if(Math.random()<.5)lanes.push(lanes.shift());
  const rock=rank===0?volley%2:rank===1?volley>0:true;
  const duration=[2.65,2.28,1.8][rank]-volley*[.11,.14,.12][rank];
  for(let i=0;i<(rock?3:2);i++){
   objects.push({kind:i===2?3:Math.floor(Math.random()*3),lane:lanes[i],
    start:time+i*(rank===2?.095:.18),duration,height:211+Math.random()*87,
    drift:(Math.random()-.5)*[32,62,105][rank]})
  }
  next=time+duration+[.65,.47,.22][rank];volley++
 }
 function sprite(o,x,y,rotation,side=0){
  g.save();g.translate(x,y);g.rotate(rotation);
  if(side){g.beginPath();g.rect(side<0?-56:0,-56,56,112);g.clip()}
  g.drawImage(sprites,o.kind%2*320,Math.floor(o.kind/2)*320,320,320,-56,-56,112,112);
  g.restore()
 }
 function slash(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy;
  if(d<4)return;
  for(const o of objects){
   if(o.hit||o.y===undefined)continue;
   const t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/d));
   if(Math.hypot(o.x-a.x-dx*t,o.y-a.y-dy*t)>46)continue;
   o.hit=time;fx.hit(o.kind===3);
   if(o.kind===3){penalty++;combo=0;flash='岩！ −1'}
   else{points++;best=Math.max(best,++combo);flash=combo+' 連斬！'}
   until=time+.48
  }
 }
 function point(e){
  const box=cv.getBoundingClientRect();
  return {x:640*(e.clientX-box.left)/box.width,y:360*(e.clientY-box.top)/box.height,t:time}
 }
 on(cv,'pointerdown',e=>{
  e.preventDefault();
  if(!e.isPrimary)return;
  if(!fruit)return tap();
  cv.setPointerCapture(e.pointerId);contact=point(e);trail.length=0;trail.push(contact)
 });
 function move(e){
  if(!contact||!e.isPrimary)return;
  const b=point(e);slash(contact,b);contact=b;trail.push(b)
 }
 on(cv,'pointermove',move);on(cv,'pointerup',e=>{if(e.isPrimary){move(e);contact=null}});
 on(cv,'lostpointercapture',()=>contact=null);
 on(cv,'contextmenu',e=>e.preventDefault());
 function slice(){
  if(time>=next&&volley<6)launch();
  for(let i=objects.length-1;i>=0;i--){
   const o=objects[i],u=(time-o.start)/o.duration;
   if(u<0)continue;
   if(o.hit&&o.kind!==3){
    const dt=time-o.hit;
    if(dt>.6){objects.splice(i,1);continue}
    for(const sign of [-1,1])sprite(o,o.x+sign*dt*130,o.y+750*dt*dt-160*dt,o.r+sign*dt*3,sign);
    continue
   }
   if(u>1){if(o.kind!==3)combo=0;objects.splice(i,1);continue}
   o.x=o.lane+o.drift*(2*u-1);o.y=408-4*o.height*u*(1-u);o.r=(u-.5)*1.6;
   sprite(o,o.x,o.y,o.r)
  }
  while(trail.length&&time-trail[0].t>.15)trail.shift();
  g.save();g.lineCap='round';g.strokeStyle='#fffbd4';g.shadowBlur=14;g.shadowColor='#ffd759';
  for(let i=1;i<trail.length;i++){
   g.lineWidth=7*i/trail.length;g.beginPath();g.moveTo(trail[i-1].x,trail[i-1].y);g.lineTo(trail[i].x,trail[i].y);g.stroke()
  }
  g.restore();
  bar(0);label('果物 '+points+' ／ 12',80,18,18);label('岩は斬るな！',322,18,17,'#ffda83');label('岩 '+penalty+' 回',569,18,17);
  if(!volley)label('はじめ！',435,163,55,'#ffeb9d');
  if(time<until)label(flash,436,66,25,combo?'#ffef91':'#ffa078');
  if(volley===6&&!objects.length&&time>next+.3){points=Math.max(0,points-penalty);complete()}
 }
 function frame(now){
  if(!cv.isConnected||document.getElementById('overlay').hidden)return stop();
  time+=Math.min(.06,(now-last)/1000);last=now;
  g.drawImage(scene,0,0,640,360);
  if(fruit)slice();else duel();
  if(!events.signal.aborted)raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame);
 return stop
}
