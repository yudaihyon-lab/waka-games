'use strict';
const castleSlash=(()=>{
 const renderer=createAshSlash({
  actor:()=>rig,armor:()=>rig.armorId||0,mk:(w,h)=>mk(w,h),
  equipped:()=>({range:1}),style:()=>({light:'#fff7dc',color:'#ffe1ad'})
 });
 const {duration,hit}=renderer.ashCombos[1];
 let sheet;
 return {duration,hit,async load(){sheet=await img('../paper-girls-remake/art/ash-slash.webp')},
  draw(c,blade,x,y,scale,elapsed){
   renderer.drawArmoredSlash(c,sheet,blade,{combo:1,melee:duration-elapsed,meleeDir:face},x,y,scale)
  }}
})();
const East=(()=>{
 const carry=PaperGirlsRig.swordCarry();
 let commander,sword,paper,script,pose,armed,zoom,active=false,swing,connected,hits,shock,backOff,finished;
 const target=3430,officer=3754,foot=671,coarse=matchMedia('(pointer:coarse)').matches;
 function makePaper(){
  const p=mk(850,188),b=p.getContext('2d'),f=b.createLinearGradient(0,0,62,180);
  f.addColorStop(0,'#fff8de');f.addColorStop(1,'#f5dcab');b.fillStyle=f;b.fillRect(0,0,850,188);
  for(let i=0;i<12000;i++){b.fillStyle=i%2?'#9b521b12':'#ffffff54';b.fillRect(Math.random()*850,Math.random()*188,Math.random()*5,.8)}
  return p
 }
 async function load(){
  [commander,sword]=await Promise.all(['commander-fast.webp','../paper-girls/assets/campaign/sword.webp'].map(img).concat(castleSlash.load()));
  paper=makePaper();
  cv.addEventListener('click',()=>{if(active&&script&&!script.cue.practice)action()})
 }
 function enter(){
  const still=new Image();still.src='farewell.webp';
  Journal.hideResume();carry.reset();active=true;script=null;pose='lean';armed=finished=backOff=connected=false;zoom=1;hits=shock=0;swing=-1;
  key.clear();release();hallSound.walking(false);note.hidden=true;hint.hidden=true;
  x=145;y=685;cam=0;speed=0;face=1;
  $('header').innerHTML='<small>月見城　東回廊</small>柱の先へ';
  $('footer').textContent=coarse?'右へスライドして進む':'D / →　進む　　 Shift　走る'
 }
 function cue(q){
  release();key.clear();hallSound.walking(false);speed=0;hint.hidden=true;
  if(q.pose)pose=q.pose;
  if(!q.practice)$('header').innerHTML='<small>月見城　東回廊</small>最初の剣';
  if(q.give){carry.ready();armed=true;if(audioOn)hallSound.foot(40,true)}
  if(q.practice){
   backOff=false;hint.hidden=false;hint.style.left='88%';hint.style.bottom='12%';hint.textContent=coarse?'斬る':'J　斬る';
   $('footer').textContent=coarse?'スライドで移動　・　右のボタンで斬る':'A / D　移動　　 J　攻撃'
  }else $('footer').textContent=q.seconds?'':coarse?'タップで進む':'E / Enter　次へ';
  if(q.finish){
   finished=true;note.classList.add('farewell');note.hidden=false;note.animate([{opacity:0},{opacity:1}],{duration:1000,easing:'ease-out'});$('#note small').textContent='月見城　東回廊';
   $('#note p').textContent='振り返ると、兵士長はまだ、そこにいた。';$('#note span').textContent='大階段へ';
   $('#next').hidden=true;$('footer').textContent=''
  }
 }
 function action(){
  if(!script)return;
  if(finished){
   if(finished==='leaving'||note.getAnimations().length)return;
   finished='leaving';
   note.animate([{opacity:1},{opacity:0}],{duration:800,easing:'ease-in-out'}).finished.then(()=>{
    note.classList.remove('farewell');active=false;Descent.enter(sword,carry)
   });return
  }
  if(script.cue.practice){
   if(swing<0&&!backOff){carry.ready();swing=0;connected=false}
  }else if(!script.cue.seconds&&script.age>.16)script.next()
 }
 function input(e){
  if(finished&&e.code==='Enter'&&!$('#next').hidden){$('#next').click();return true}
  if(['KeyJ','KeyE','Enter','Space'].includes(e.code)){e.preventDefault();action();return true}
  return false
 }
 function camera(){
  const end=3968-W+Math.max(0,W-1408)*.52;
  return clamp(x-W*.43,0,end)
 }
 function update(dt){
  if(finished)return;
  if(script)script.update(dt);
  if(armed)carry.tick(dt,swing>=0||!!script?.cue.give);
  let train=script?.cue.practice;
  zoom+=((script&&!train?1.045:1)-zoom)*(1-Math.exp(-dt*6));
  shock=Math.max(0,shock-dt);
  if(!script||train){
   const motion=AshWalk.input(key,drag,true),old=x;
   if(swing<0)x=clamp(x+dt*motion.x*motion.v,script?2850:90,script?target-78:3110);
   stepAsh(dt,motion,Math.abs(x-old));

   if(!script&&x>=3109){
    face=1;$('header').innerHTML='<small>月見城　東回廊</small>最初の剣';
    script=new SceneScript(swordLesson(packedCrane),cue)
   }
  }
  
  cam+=(camera()-cam)*(1-Math.exp(-dt*7));
  if(swing>=0){
   swing+=dt;
   if(!connected&&swing>=castleSlash.hit&&swing<castleSlash.duration&&face===1&&target-x<198){
    connected=true;shock=.34;hits++;if(audioOn)hallSound.foot(0);
    if(train===2)backOff=true
   }
   if(swing>=castleSlash.duration){swing=-1;if(connected&&train===1)script.next()}
  }
  if(backOff&&swing<0&&target-x>=290){backOff=false;script.next()}
 }
 function block(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
 function dummy(){
  c.save();c.translate(target,foot+20);glow(c,0,0,91,14,'13,8,21',.8);
  c.rotate(shock*.45*Math.sin(shock*29));
  block(-53,-12,106,13,'#643723');block(-12,-153,24,142,'#855138');
  block(-96,-147,192,17,'#ac6a38');
  for(let i=-4;i<=4;i++)block(i*10-6,-179+4*Math.cos(i),11,108+6*Math.sin(i),'hsl(36,57%,'+(51+7*Math.cos(2*i))+'%)');
  oval(0,-205,37,38,'#d8a454');
  for(let i of [-1,1])oval(i*14,-206,4,6,'#4f291e');
  for(let v of [-166,-87])block(-50,v,99,9,'#7b4226');
  for(let r of [31,21,10])oval(0,-126,r,r,r===21?'#ffdf9f':'#ba4027');
  if(shock>0){c.save();c.globalAlpha=shock/.34;glow(c,0,-128,112,100,'255,222,126',1);
   for(let j=0;j<12;j++){let a=j*2.4,d=180*(.37-shock)*2;oval(Math.cos(a)*d,Math.sin(a)*d-129,5,3,'#fff3c7')}c.restore()}
  c.restore()
 }
 // The three painted poses share a boot pivot, not the center of each frame.
 function rise(){
  if(pose!=='stand')return 0;
  const t=script.cue.pose==='stand'?clamp(script.age/.55,0,1):1;
  return t*t*(3-2*t)
 }
 function knight(c){
  const t=rise(),smile=pose==='smile'?Math.sin(Math.PI*script.age/.9):0;
  c.save();c.translate(officer-13*t,foot-48+15*t);
  c.rotate(.048*(1-t));
  const scale=(246+9*t-4*smile)/700;
  c.scale(scale,scale);
  const frame=t>.46?2:pose==='lean'?0:1;
  const pivot=[353,1031,1789][frame];
  c.drawImage(commander,pivot-215,0,502,commander.height,-215,-705,502,commander.height);
  c.restore()
 }
 function column(pos){
  const left=pos-cam*1.27;
  if(script&&Math.abs(left-(x-cam))<168)return;
  if(left< -235||left>W+205)return;
  c.save();c.globalAlpha=1-.72*clamp(1-Math.abs(left-(x-cam))/160,0,1);
  c.filter='brightness(54%) blur(1.6px)';
  c.drawImage(corridor,12,0,155,600,left-107,-84,214,925);c.restore()
 }
 function bubble(q){
  const ash=q.say==='アッシュ';
  const anchor=(ash?x:officer-13*rise()+23*(1-rise()))-cam-535*(zoom-1);
  const headX=W*.5+(anchor-W*.5)*zoom;
  const headY=H*.5-150*(zoom-1)+((ash?455:(foot-48-260+6*rise()))-H*.5)*zoom;
  const lines=q.text.split('\n');
  const size=clamp(W/46,31,38);
  c.save();c.font='bold '+size+'px "Yu Mincho",serif';
  const w=Math.min(W*.62,Math.max(330, ...lines.map(l=>c.measureText(l).width+85))),h=84+lines.length*45;
  const bx=clamp(headX+(ash?-20:-w+20),42,W-w-42),by=Math.max(28,cameraCrop()+10,headY-h-29);
  const point=ash?59:w-75;
  c.translate(bx,by);
  const shape=new Path2D();
  shape.moveTo(0,0);shape.lineTo(w,0);shape.lineTo(w,h-26);shape.lineTo(w-26,h);
  shape.lineTo(point+30,h);shape.lineTo(headX-bx,headY-by);shape.lineTo(point-30,h);shape.lineTo(0,h);shape.closePath();
  c.shadowColor='#150e22ac';c.shadowBlur=16;c.shadowOffsetY=7;c.fillStyle='#f7e5bc';c.fill(shape);c.shadowColor='transparent';
  c.save();c.clip(shape);c.drawImage(paper,0,0,w,h);c.restore();
  c.strokeStyle='#c39251';c.lineWidth=2;c.stroke(shape);
  c.fillStyle='#d6ad70';c.beginPath();c.moveTo(w-26,h);c.lineTo(w-26,h-26);c.lineTo(w,h-26);c.fill();
  c.fillStyle=ash?'#963429':'#20505a';c.font='bold 23px "Yu Mincho",serif';c.fillText('◆  '+q.say,32,36);
  c.fillStyle='#43251c';c.font='bold '+size+'px "Yu Mincho",serif';
  lines.forEach((l,i)=>c.fillText(l,33,84+i*45,w-66));c.restore()
 }
 function draw(){
  c.save();c.translate(W/2,H/2-150*(zoom-1));c.scale(zoom,zoom);c.translate(-W/2,-H/2);
  c.save();c.translate(-cam-535*(zoom-1),0);
  for(let pos of [0,1984])c.drawImage(corridor,pos,0,1984,H);

  if(W>1408){
   c.drawImage(corridor,3968,0,1984,H)
  }
  const pillars=[535,1270,2020,2800,3320];
  const lights=SceneLight.hall(c,cam,W,time,script?[]:pillars);
  if(officer<cam+W+175){
   const r=rise();
   if(r<1)glow(c,officer+65,foot-159,36,88,"13,9,32",.51*(1-r));
   SceneLight.actor(c,officer-13*r,foot-48+15*r,lights(officer),knight)
  }
  if(script?.cue.practice||hits)dummy();
  SceneLight.actor(c,x,foot+15,lights(x),c=>{
  if(swing>=0)castleSlash.draw(c,sword,x,foot+15,.55,swing);
  else R.draw(c,rig,{x,y:foot+15,scale:.55,dir:face,phase,mode:AshWalk.mode(speed),speed,idleTime:time,weapon:armed?sword:null,sheathed:carry.amount()});
  });
  c.restore();
  for(const p of pillars)column(p);
  c.restore();
  const q=script?.cue;
  if(q?.say)bubble(q);
  if(q?.give){
   c.save();block(0,0,W,H,'#15102999');glow(c,W/2,340,310,290,'255,172,50',.65);
   c.translate(W/2,333);c.rotate(.09*Math.sin(time*2));c.drawImage(sword,-115,-126,230,251);c.restore();
   c.save();c.textAlign='center';c.font='bold 41px "Yu Mincho",serif';c.fillStyle='#ffedb2';c.fillText('木の剣を手に入れた！',W/2,552);c.restore()
  }
  if(q?.practice){$('header').innerHTML='<small>兵士長の稽古　'+q.practice+' / 2</small>'+(backOff?'左へ下がって、間合いを取ろう':q.task)}
 }
 function resumeTown(p){active=false;carry.reset();Descent.enter(sword,carry);Descent.restore(p)}
 return {camera,get dialog(){return !!script&&!script.cue.practice},resumeTown,load,enter,update,draw,action,key:input,get active(){return active}}
})();
