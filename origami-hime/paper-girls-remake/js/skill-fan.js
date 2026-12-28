// The initiating finger owns the gesture. The movement stick stays independent.
const SkillFan=(()=>{
 const limit=6000,penalty=10000;
 function clock(layer){
  const dial=document.createElement('aside');
  dial.className='sealClock';
  dial.innerHTML='<i></i><svg viewBox="0 0 48 32"><path fill="currentColor" d="M1 3 22 11 24 1 27 11 47 3 34 20 27 22 24 31 21 22 14 20Z"/><path fill="#fff9db" d="M1 3 24 16 47 3 27 11 24 1 22 11Z"/><path fill="#572437" opacity=".55" d="M14 20 24 16 21 22ZM24 16 34 20 27 22 24 31Z"/></svg>';
  layer.append(dial);
  return dial
 }
 function guide(layer,cx,cy,x,y,d){
  const ray=document.createElement('span');
  ray.style.cssText='left:'+cx+'px;top:'+cy+'px;width:'+Math.hypot(x-cx,y-cy)+'px;font-size:'+d+'px;transform:rotate('+Math.atan2(y-cy,x-cx)+'rad)';
  ray.className='sealAura';
  layer.append(ray)
 }
 function bind(button,o){
  let deadline=0,blockedUntil=0,frame=0;
  const remaining=()=>Math.max(0,(blockedUntil-performance.now())/1000);
  function expire(){
   if(!deadline||performance.now()<deadline)return false;
   blockedUntil=deadline+penalty;
   cancel();o.timeout?.();return true
  }
  function countdown(line){
   if(!layer||expire())return;
   const left=Math.max(0,deadline-performance.now());
   line.firstElementChild.style.transform='scaleX('+left/limit+')';
   line.classList.toggle('urgent',left<=2000);
   frame=requestAnimationFrame(()=>countdown(line))
  }
  let owner=null,timer,layer,seals=[],selected,point;
  function select(seal){
   selected=seal;
   for(const item of seals)item.node.classList.toggle('chosen',item===seal)
  }
  function locate(e){
   point=e;
   if(layer)select(seals.find(v=>Math.hypot(v.x-e.clientX,v.y-e.clientY)<v.radius))
  }
  function cancel(){
   cancelAnimationFrame(frame);deadline=0;clearTimeout(timer);layer?.remove();layer=null;owner=null;seals=[];selected=point=null
  }
  function finish(){
   if(expire())return;
   const move=selected?.move;
   cancel();
   if(move&&o.enabled())o.fire(move)
  }
  function show(){
   if(!o.enabled())return cancel();
   const moves=o.moves();
   if(!moves.length){cancel();o.empty?.();return}
   const r=button.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   const d=Math.min(68,Math.max(44,innerHeight*.14),cy*.42);
   layer=document.createElement('div');layer.className='skillFan';
   layer.setAttribute('aria-hidden','true');
   document.body.append(layer);
   if(!o.practice){
    deadline=performance.now()+limit;
    countdown(clock(layer))
   }
   seals=moves.map((move,i)=>{
    const a=(45+(i-(moves.length-1)/2)*39)*Math.PI/180;
    const x=Math.min(innerWidth-d*.6,cx-Math.cos(a)*d*1.93),y=cy-Math.sin(a)*d*1.93;
    guide(layer,cx,cy,x,y,d);
    const node=document.createElement('div');
    node.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+d+'px';
    node.innerHTML='<b>'+move.id+'</b><small>'+move.cost+'</small>';
    if(o.ink&&move.cost>o.ink())node.className='dry';
    layer.append(node);
    return {x,y,radius:d*.64,node,move}
   });
   if(point)locate(point);else select(seals[0])
  }
  button.style.touchAction='none';
  button.addEventListener('pointerdown',e=>{
   if(remaining()||owner!==null||e.button!==0||!o.enabled())return;
   e.preventDefault();button.setPointerCapture(e.pointerId);
   owner=e.pointerId;point=e;o.start?.();timer=setTimeout(show,165)
  });
  button.addEventListener('pointermove',e=>{if(owner===e.pointerId)locate(e)});
  button.addEventListener('pointerup',e=>{
   if(owner!==e.pointerId)return;
   if(!layer)o.tap?.();
   locate(e);finish()
  });
  for(const event of ['lostpointercapture','pointercancel'])button.addEventListener(event,e=>{if(owner===e.pointerId)cancel()});
  for(const event of ['blur','resize','pagehide'])window.addEventListener(event,cancel);
  document.addEventListener('visibilitychange',cancel);
  window.addEventListener('keydown',e=>{
   if(owner!==null&&e.code==='Escape'){e.stopImmediatePropagation();cancel();return}
   if(owner==='key'&&(/^Digit[123]$/.test(e.code)||(e.code==='Digit4'&&seals.length===4))){select(seals[Number(e.code.slice(-1))-1]);return}
   if(e.code!=='KeyI'||remaining()||e.repeat||owner!==null||!o.enabled())return;
   e.stopImmediatePropagation();e.preventDefault();owner='key';o.start?.();show()
  },true);
  window.addEventListener('keyup',e=>{if(owner==='key'&&e.code==='KeyI')finish()});
  return {cancel,get cooldown(){return remaining()},get active(){return !!layer},get move(){return selected?.move}}
 }
 // Coordinates follow the current camera transform, including the corridor and vault.
 function focus(c,x,y,r){
  const glow=c.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,'rgba(255,242,164,.26)');
  glow.addColorStop(.52,'rgba(255,213,93,.13)');
  glow.addColorStop(.82,'rgba(12,7,31,.42)');
  glow.addColorStop(1,'rgba(5,5,24,.61)');
  c.save();c.fillStyle=glow;c.fillRect(x-5000,y-5000,10000,10000);c.restore()
 }
 function mark(c,draw){
  c.save();c.beginPath();draw();
  c.fillStyle='rgba(255,35,55,.17)';c.strokeStyle='rgba(255,86,85,.94)';c.lineWidth=3;
  c.fill();c.stroke();c.restore()
 }
 return {bind,mark,focus,rate:.12}
})();
