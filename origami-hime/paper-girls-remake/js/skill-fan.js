// The initiating finger owns the gesture. The movement stick stays independent.
const SkillFan=(()=>{
 function bind(button,o){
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
   clearTimeout(timer);layer?.remove();layer=null;owner=null;seals=[];selected=point=null
  }
  function finish(){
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
   document.body.append(layer);
   seals=moves.map((move,i)=>{
    const a=(45+(i-(moves.length-1)/2)*39)*Math.PI/180;
    const x=Math.min(innerWidth-d*.6,cx-Math.cos(a)*d*1.93),y=cy-Math.sin(a)*d*1.93;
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
   if(owner!==null||e.button!==0||!o.enabled())return;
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
   if(owner==='key'&&/^Digit[123]$/.test(e.code)){select(seals[Number(e.key)-1]);return}
   if(e.code!=='KeyI'||e.repeat||owner!==null||!o.enabled())return;
   e.stopImmediatePropagation();e.preventDefault();owner='key';o.start?.();show()
  },true);
  window.addEventListener('keyup',e=>{if(owner==='key'&&e.code==='KeyI')finish()});
  return {cancel,get active(){return !!layer},get move(){return selected?.move}}
 }
 function mark(c,draw){
  c.save();c.beginPath();draw();
  c.fillStyle='rgba(255,35,55,.17)';c.strokeStyle='rgba(255,86,85,.94)';c.lineWidth=3;
  c.fill();c.stroke();c.restore()
 }
 return {bind,mark,rate:.12}
})();
