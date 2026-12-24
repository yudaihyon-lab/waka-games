// Sheet art faces left. The boot trajectory is evaluated in Ash's right-facing coordinates.
const SailMotion=(()=>{
 const rig={config:PaperGirlsRig.makeConfig({id:'adventurer',walkStride:42,walkLift:18,bootW:81,bootPivot:[.37,.16]}),
  images:{boot:{img:{width:247,height:230}}}};
 const impact=.46,period=1.7;
 // seconds, lower grip x/y, haft angle, hip shift, compression, torso lean
 const beats=[
  [0,-94,-151,-.78,0,0,0],
  [.13,-82,-187,-.64,11,9,-.06],
  [.32,-136,-263,.065,14,-6,-.11],
  [.36,-148,-262,.15,6,-7,-.06],
  [.41,-168,-222,-.32,-14,4,.08],
  [impact,-155,-136,-1.54,-19,16,.19],
  [.515,-145,-133,-1.68,-22,22,.25],
  [.61,-143,-136,-1.66,-21,19,.22],
  [.73,-121,-136,-1.69,-14,21,.18],
  [.83,-146,-171,-1.60,-12,7,.08],
  [.93,-168,-246,-.49,-8,-8,-.04],
  [1.04,-137,-269,.07,10,-9,-.105],
  [1.12,-126,-260,.12,13,-4,-.09],
  [1.34,-95,-150,-.85,0,4,.02],
  [1.5,-94,-151,-.78,0,0,0]
 ];
 function pose(t){
  let j=1;while(j<beats.length-1&&beats[j][0]<t)j++;
  const a=beats[j-1],b=beats[j],d=b[0]-a[0],u=Math.min(1,Math.max(0,(t-a[0])/d));
  return a.slice(1).map((n,i)=>{
   const k=i+1,v=b[k]-n;
   function slope(p){
    if(!p||p>=beats.length-1)return 0;
    const l=beats[p-1],m=beats[p],r=beats[p+1];
    const x=(m[k]-l[k])/(m[0]-l[0]),y=(r[k]-m[k])/(r[0]-m[0]);
    return x*y>0?2*x*y/(x+y):0
   }
   return n+v*u*u*(3-2*u)+d*u*(1-u)*((1-u)*slope(j-1)-u*slope(j))
  })
 }
 return {rig,period,impact,pose}
})();
function drawSail(g,img,x,y,s,dir,time,phase=0,armed=false,laugh=false,elapsed=0,speed=0){
 const {rig,pose}=SailMotion,blend=PaperGirlsRig.ashGaitMix(rig.config,{speed});
 const move=1-blend.idle,cycle=phase*Math.PI*2;
 const [hx,hy,angle,shift,sink,tilt]=pose(elapsed);
 const bob=2*Math.sin(time*2.1)*blend.idle+3*Math.cos(cycle*2-.4)*move;
 const lean=-tilt-.13*move,bodyY=sink+bob,ax=hx+Math.sin(cycle)*3*move,ay=hy+bob;
 g.save();g.translate(x,y);g.scale(-dir*s,s);
 function piece(u,v,w,h,a,b,width,height){g.drawImage(img,u,v,w,h,a,b,width,height)}
 function joint(x,y,r,fn){g.save();g.translate(x,y);g.rotate(r);fn();g.restore()}
 function leg(far){
  let u=0,v=0,r=0;
  for(const mode of ['idle','walk','run']){
   const w=blend[mode];if(!w)continue;
   const a=PaperGirlsRig.gait(rig,phase+(far?.5:0),0,0,mode,far);
   u-=a.x*w;v+=a.y*w;r-=a.a*w
  }
  u+=(far?-1:1)*(armed?38:21)*blend.idle;
  g.save();if(far)g.filter='brightness(.8)';
  g.strokeStyle='#623627';g.lineWidth=34;g.lineCap='round';
  g.beginPath();g.moveTo(shift+(far?-17:17),-112+bodyY);g.lineTo(u,v+9);g.stroke();
  joint(u,v,r,()=>piece(486,907,247,230,-51,-12,81,75.43));g.restore()
 }
 // The axe sprite's shaft centre is at source x=984, not the left sprite edge.
 function axe(){piece(942,428,221,369,-30,-211,158,264)}
 function sleeve(sx,sy,tx,ty){
  const dx=tx-sx,dy=ty-sy,len=Math.hypot(dx,dy);
  joint(sx,sy,Math.atan2(-dx,dy)-.045,()=>piece(132,490,181,271,-35,-27,70,len+48))
 }
 function fist(x,y,r){joint(x,y,r,()=>piece(518,517,188,245,-30,-41,60,78))}
 function freeArm(far){
  const a=cycle+(far?Math.PI:0),swing=-.68*Math.cos(a-.08)*move;
  const sx=far?-48:31,sy=-222,ex=sx-60*Math.sin(swing),ey=sy+60*Math.cos(swing);
  sleeve(sx,sy,ex,ey);
  const b=swing+.3+.12*Math.sin(a)*move;
  fist(ex-34*Math.sin(b),ey+34*Math.cos(b),b)
 }
 function arm(far,hand){
  const distance=far?62:0;
  const tx=ax+distance*Math.sin(angle),ty=ay-distance*Math.cos(angle);
  const sx=shift+(far?-56:17)+122*Math.sin(lean),sy=-220+bodyY;
  const dx=tx-sx,dy=ty-sy,L=Math.max(1,Math.hypot(dx,dy));
  const bend=Math.sqrt(Math.max(0,74**2-L*L*.25));
  const ex=sx+dx*.5+dy/L*bend,ey=sy+dy*.5-dx/L*bend;
  if(hand){fist(tx,ty,Math.atan2(ex-tx,ty-ey));return}
  sleeve(sx,sy,ex,ey);
  g.lineCap='round';g.strokeStyle='#a6603e';g.lineWidth=38;
  g.beginPath();g.moveTo(ex,ey);g.lineTo(tx,ty);g.stroke();
  g.strokeStyle='#ebac78';g.lineWidth=32;g.stroke()
 }
 leg(true);leg(false);
 if(armed)arm(true,false);
 joint(shift,-101+bodyY,lean,()=>{
  joint(45,-146,-.08+.05*Math.sin(time*3)-move*.15,()=>piece(852,816,346,433,-53,-23,161,210));
  if(!armed)joint(114,-18,-.22,axe);
  if(!armed)joint(0,101,0,()=>freeArm(true));
  piece(64,910,314,225,-64,-34,128,87);
  piece(864,44,347,365,-92,-177,177,186);
  joint(-6,-150,laugh?.12+.08*Math.sin(time*19):.025*Math.sin(time*3)-lean*.45,()=>{
   piece(laugh?430:21,0,405,410,-123,-200,237,240)
  });
  if(!armed)joint(0,101,0,()=>freeArm(false))
 });
 if(armed){
  arm(false,false);
  joint(ax,ay,angle,()=>{g.scale(-1,1);axe()});
  arm(true,true);arm(false,true)
 }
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
