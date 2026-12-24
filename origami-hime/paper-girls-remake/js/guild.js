// Local coordinates face left. The shoulder carries the elbow and the weapon grip.
function drawSail(g,img,x,y,s,dir,time,stride=0,armed=false,laugh=false,swing=0){
 g.save();g.translate(x,y);g.scale(-dir*s,s);
 function piece(u,v,w,h,a,b,width,height){
  g.drawImage(img,u,v,w,h,a,b,width,height)
 }
 function joint(x,y,r,draw){
  g.save();g.translate(x,y);g.rotate(r);draw();g.restore()
 }
 function axe(){piece(912,420,260,385,-26,-212,174,258)}
 function arm(side){
  joint(side*43,-226,armed&&side===1?1.12+swing*.4:side*stride*.48,()=>{
   piece(121,481,205,284,-36,-23,72,100);
   joint(0,60,armed&&side===1?.36:.24,()=>{
    if(armed&&side===1)joint(0,48,-2.17-swing*1.6,()=>{g.scale(-1,1);axe()});
    piece(508,501,220,270,-38,-20,76,93)
   })
  })
 }
 function leg(side){
  joint(side*29,-97,side*stride*.58,()=>{
   piece(64,900,330,246,-53,-27,106,79);
   piece(470,892,280,256,-54,35,96,67)
  })
 }
 leg(-1);leg(1);
 g.translate(0,Math.sin(time*3)*2-Math.abs(stride)*6);
 joint(45,-247,-.08+.05*Math.sin(time*3),()=>piece(852,816,346,433,-53,-23,161,210));
 if(!armed)joint(114,-119,-.22,axe);
 arm(-1);
 piece(864,44,347,365,-92,-278,177,186);
 if(!armed)arm(1);
 joint(-6,-251,laugh?.12+.08*Math.sin(time*19):.025*Math.sin(time*3),()=>{
  piece(laugh?430:21,0,405,410,-123,-200,237,240)
 });
 if(armed)arm(1);
 g.restore()
}

function enterGuild({A,R,rig,profile,road,exit,board}){
 const room=document.createElement('dialog');
 room.id='guildRoom';
 room.innerHTML='<canvas width="1280" height="720"></canvas><nav><button>村へ戻る</button><button>掲示板</button><button></button></nav>';
 document.body.append(room);
 const canvas=room.firstChild,g=canvas.getContext('2d');
 const [leave,quests,seat]=room.querySelectorAll('button');
 let x=160,target=x,dir=1,key=0,sitting=false,pending=false,phase=0,last=performance.now(),frame;
 const story=document.getElementById('moonRoad');
 seat.textContent=profile.sail?'セイルとの出会いを回想':'カウンターに座る';
 function finish(next){
  cancelAnimationFrame(frame);room.close();room.remove();next()
 }
 leave.onclick=()=>finish(exit);
 quests.onclick=()=>finish(board);
 room.oncancel=e=>{e.preventDefault();finish(exit)};
 function approach(){pending=true;target=680;key=0}
 seat.onclick=approach;
 canvas.onpointerdown=e=>{
  const rect=canvas.getBoundingClientRect();
  const dest=(e.clientX-rect.left)*1280/rect.width;
  if(Math.abs(dest-680)<85||Math.abs(dest-930)<85)return approach();
  pending=false;target=Math.max(75,Math.min(1195,dest))
 };
 room.onkeydown=e=>{
  e.stopPropagation();
  if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(e.code)){
   pending=false;key=['ArrowLeft','KeyA'].includes(e.code)?-1:1
  }else if(['KeyE','Enter','Space'].includes(e.code)&&e.target.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat)approach()
  }
 };
 room.onkeyup=()=>{key=0};
 room.onblur=()=>{key=0};
 function stool(cx){
  g.fillStyle='#482419';g.fillRect(cx-40,433,14,91);g.fillRect(cx+26,433,14,91);
  g.fillStyle='#be8546';g.fillRect(cx-38,473,76,8);
  for(const [h,color] of [[441,'#663421'],[433,'#efb856'],[428,'#903e29']]){
   g.fillStyle=color;g.beginPath();g.ellipse(cx,h,58,14,0,0,7);g.fill()
  }
 }
 function tick(now){
  const dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;
  if(key)target=Math.max(75,Math.min(1195,x+key*390*dt));
  const dx=Math.sign(target-x)*Math.min(Math.abs(target-x),390*dt);
  x+=dx;phase+=Math.abs(dx)/90;if(dx)dir=Math.sign(dx);
  if(pending&&x===680){
   pending=false;dir=1;sitting=true;room.lastChild.hidden=true;
   const stand=()=>{sitting=false;room.lastChild.hidden=false;canvas.focus()};
   if(profile.sawMoon)road.guild(stand);
   else road.rest(stand)
  }
  g.drawImage(A.guildRoom,0,0,1280,720);
  stool(680);
  drawSail(g,A.sailRig,930,520,.63,-1,t,0,false,sitting&&story.dataset.pose==='laugh');
  const y=sitting?501:559;
  g.fillStyle='#33171877';g.beginPath();g.ellipse(x,558,59,11,0,0,7);g.fill();
  R.draw(g,rig,{x,y,scale:.64,dir,phase,mode:dx?'walk':'idle',speed:dx?180:0,idleTime:t,weapon:null,seat:sitting?1:0});
  frame=requestAnimationFrame(tick)
 }
 canvas.tabIndex=0;room.showModal();canvas.focus();tick(last)
}
