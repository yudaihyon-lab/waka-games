// One collection per save. Every fishing spot opens the same gallery.
const SharedAquarium=(()=>{
 const tau=Math.PI*2, limit=(v,a,b)=>Math.min(b,Math.max(a,v));
 function open(background,atlas,records,rig,done){
  const cv=document.createElement('canvas'),g=cv.getContext('2d'),events=new AbortController();
  cv.width=1280;cv.height=720;cv.id='aquarium';
  cv.style.cssText='position:fixed;inset:0;margin:auto;width:min(100vw,177.7778vh);height:min(100vh,56.25vw);touch-action:none;box-shadow:0 0 0 100vmax #031024;z-index:99999';
  document.body.append(cv);
  const on=(el,k,fn)=>el.addEventListener(k,fn,{capture:true,signal:events.signal});
  const keys=new Set(),hero={x:640,z:628,speed:0,phase:0,dir:1};
  let time=0,last=performance.now(),raf,goal=null,drag=null,book=false,focus=null;
  const species=RiverFishing.species;
  const caught=species.map((_,i)=>i).filter(i=>records[i]>0);
  const animals=caught.map(i=>({i,offset:[-.72,.31,2.3,3.97][i]}));
  function exit(){
   if(events.signal.aborted)return;
   events.abort();cancelAnimationFrame(raf);cv.remove();done()
  }
  function toggle(){book=!book;keys.clear();goal=drag=focus=null}
  on(window,'keydown',e=>{
   e.stopImmediatePropagation();e.preventDefault();
   if(e.code==='Escape'&&!e.repeat)return book?toggle():exit();
   if(e.code==='KeyB'&&!e.repeat)return toggle();
   if(!book){keys.add(e.code);goal=null}
  });
  on(window,'keyup',e=>{e.stopImmediatePropagation();keys.delete(e.code)});
  on(window,'blur',()=>{keys.clear();drag=goal=null});
  function point(e){
   const r=cv.getBoundingClientRect();
   return {x:(e.clientX-r.left)*1280/r.width,z:(e.clientY-r.top)*720/r.height}
  }
  function walkTo(p){goal={x:limit(p.x,125,1155),z:limit(p.z,575,673)}}
  on(cv,'pointerdown',e=>{
   e.preventDefault();
   const p=point(e);
   if(p.z<100&&p.x>1100)return book?toggle():exit();
   if(!book&&p.z<100&&p.x>860)return toggle();
   if(book)return;
   const hit=animals.slice().reverse().find(a=>Math.hypot(a.x-p.x,a.y-p.z)<a.size*.48);
   if(hit){focus={i:hit.i,end:time+3};return}
   drag=e.pointerId;cv.setPointerCapture(drag);walkTo(p)
  });
  on(cv,'pointermove',e=>{if(drag===e.pointerId)walkTo(point(e))});
  on(cv,'lostpointercapture',()=>{drag=null});
  function move(dt){
   let m=AshWalk.input(keys,null);
   if(goal){
    const dx=goal.x-hero.x,dz=goal.z-hero.z,d=Math.hypot(dx,dz);
    if(d<3)goal=null;
    else m={x:dx/d,z:dz/d,run:false,v:Math.min(230,d/dt)}
   }
   const x=limit(hero.x+m.x*m.v*dt,125,1155),z=limit(hero.z+m.z*m.v*dt,575,673);
   if(Math.abs(x-hero.x)>.01)hero.dir=Math.sign(x-hero.x);
   Object.assign(hero,AshWalk.advance(dt,hero.speed,hero.phase,m,x!==hero.x||z!==hero.z),{x,z})
  }
  function label(str,x,y,size,color='#fff4d3'){
   g.font='bold '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.fillStyle=color;g.fillText(str,x,y)
  }
  function panel(x,y,w,h){
   g.fillStyle='rgba(3,22,50,.88)';g.strokeStyle='#dfc485';g.lineWidth=2;
   g.beginPath();g.roundRect(x,y,w,h,18);g.fill();g.stroke()
  }
  // Project swim paths at different depths onto the curved observation window.
  function project(a,eye){
   const i=a.i,t=time*[.31,.24,.35,.19][i]+a.offset;
   const depth=(1+Math.cos(t))*.5;
   const u=Math.sin(t)*.81-eye*(.12+.12*depth);
   a.depth=depth;
   a.x=640+570*u*(1+.13*u*u);
   a.y=[190,285,389,324][i]+Math.sin(t*2.3+i)*37+46*u*u;
   a.size=[140,172,136,213][i]*(.64+.42*depth)*(1+.19*u*u);
   a.turn=Math.tanh(5*Math.cos(t));
  }
  const fin=document.createElement('canvas'),brush=fin.getContext('2d');
  fin.width=336;fin.height=400;
  function swim(a){
   const [,sx,sy,w,h]=species[a.i],s=a.size/w;
   const beat=time*[5.4,4.3,6.1,3.1][a.i]+a.i;
   g.save();g.translate(a.x,a.y);g.rotate(.07*Math.sin(beat*.5)+.13*(a.x-640)/600*a.turn);
   g.globalAlpha=.68+.32*a.depth;
   g.scale(s*(a.turn<0?-1:1)*Math.hypot(.32,.947*a.turn),s);
   // Bending is concentrated in the tail. The face retains its shape.
   const n=56,H=336*h/w;
   brush.clearRect(0,0,336,400);
   for(let k=0;k<n;k++){
    const u=k/n,tail=Math.max(0,1-u/.64);
    const bend=H*.093*tail*tail*Math.sin(beat-5*u);
    brush.drawImage(atlas,sx+u*w,sy,w/n,h,k*6,200-H/2+bend,6,H)
   }
   g.drawImage(fin,-w/2,-200*w/336,w,400*w/336);
   g.restore()
  }
  function glass(eye){
   g.save();g.globalCompositeOperation='screen';
   for(let i=0;i<86;i++){
    const x=62+(i*173%1150)+9*Math.sin(time*1.2+i)-eye*22;
    const y=490-((time*(12+i%17)+i*97)%470);
    g.strokeStyle='rgba(172,247,255,'+.46*Math.sin((490-y)/470*Math.PI)+')';
    g.lineWidth=1;g.beginPath();g.arc(x,y,1+i%4,0,tau);g.stroke()
   }
   for(const side of [-1,1]){
    g.save();g.translate(640-eye*30,371);g.scale(side,1);
    const sheen=g.createLinearGradient(0,-320,0,124);
    sheen.addColorStop(0,'#b2ffff00');sheen.addColorStop(.48,'#ccffff42');sheen.addColorStop(1,'#b2ffff00');
    g.strokeStyle=sheen;
    for(let j=0;j<3;j++){
     g.lineWidth=[5,18,2][j];
     g.beginPath();g.ellipse(0,0,599-25*j+side*eye*19,490,0,-.83,.28);g.stroke()
    }
    g.restore()
   }
   g.restore()
  }
  function catalog(){
   panel(92,113,1096,480);
   label('ミツマタの清流',640,173,35);
   species.forEach(([name,sx,sy,w,h],i)=>{
    const x=253+i*258;
    panel(x-116,220,232,278);
    g.save();if(!records[i])g.filter='brightness(0) opacity(65%)';
    g.drawImage(atlas,sx,sy,w,h,x-80,242,160,160*h/w);g.restore();
    label(records[i]?name:'？？？',x,430,22);
    if(records[i])label(records[i]+' cm',x,466,21,'#8deaff')
   });
   label(caught.length===species.length?'✦　全種類 発見！　✦':caught.length+' / '+species.length,640,548,26,'#ffdc83')
  }
  function frame(now){
   const dt=limit((now-last)/1000,.001,.06);last=now;time+=dt;
   move(dt);
   const eye=(hero.x-640)/515;
   g.drawImage(background,-28-eye*26,-13,1336,752);
   for(const a of animals)project(a,eye);
   animals.sort((a,b)=>a.depth-b.depth).forEach(swim);
   glass(eye);
   const foot=hero.z+19*eye*eye;
   g.fillStyle='#00143399';g.beginPath();g.ellipse(hero.x,foot,37,7,0,0,tau);g.fill();
   PaperGirlsRig.draw(g,rig,{x:hero.x,y:foot,scale:.27+(hero.z-575)*.00062,
    dir:hero.dir,phase:hero.phase,mode:AshWalk.mode(hero.speed),speed:hero.speed,idleTime:time});
   panel(25,23,311,60);label('不思議な共有水槽',180,54,27);
   if(!book){
    panel(895,23,193,60);label('図鑑　'+caught.length+' / '+species.length,992,54,23);
    if(!caught.length||focus?.end>time){
     panel(345,128,590,64);
     label(!caught.length?'最初の一匹を、ここで待っておるぞ。':species[focus.i][0]+'　'+records[focus.i]+' cm',640,161,25)
    }
   }else catalog();
   panel(1107,23,145,60);label(book?'閉じる':'戻る',1179,54,24);
   raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
 }
 return {open}
})();
