// Follow a single stroke in path order. Interpolate fast swipes so a chord across
// the corners cannot pass even on devices that coalesce pointer events.
function traceOtsu(resolve,resume){
 const veil=document.createElement('div');
 veil.id='otsu';
 veil.innerHTML=`<strong>奥義　乙</strong>
 <svg viewBox="0 0 320 280" aria-label="左上の金の点から乙を一筆でなぞる">
  <circle cx="160" cy="140" r="132" stroke="#d7a353" stroke-opacity=".55" fill="#0a1924aa"/>
  <circle cx="160" cy="140" r="124" stroke="#fff2b4" stroke-dasharray="1 9" fill="none"/>
  <g fill="none" stroke-linejoin="round" stroke-linecap="round">
   <path id="otsuLine" d="M72 62 L232 53 C164 117 67 173 64 207 Q62 229 112 229 L223 228 Q255 228 256 181" stroke="#f8e7b044" stroke-width="33"/>
   <use href="#otsuLine" stroke="#ffedb0" stroke-width="3" stroke-dasharray="6 9"/>
   <path id="ink" stroke="#ffe077" stroke-width="18" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
   <path d="M124 48 l14 10 -13 12 M153 105 l-5 15 17 -1 M153 218 l14 11 -14 11" stroke="#ffe49b" stroke-width="4"/>
  </g>
  <circle cx="256" cy="181" r="8" fill="#ffeaba"/>
  <circle id="nib" cx="72" cy="62" r="14" fill="#ffba36" stroke="white" stroke-width="3"/>
 </svg>
 <b>金の点から一筆で！　速いほど強い</b><progress max="1" value="1"></progress>`;
 document.body.append(veil);
 const svg=veil.querySelector('svg'),line=veil.querySelector('path'),ink=veil.querySelector('#ink');
 const nib=veil.querySelector('#nib'),bar=veil.querySelector('progress'),hint=veil.querySelector('b');
 ink.setAttribute('d',line.getAttribute('d'));
 const length=line.getTotalLength(),count=Math.ceil(length/4);
 const guide=Array.from({length:count+1},(_,i)=>line.getPointAtLength(length*i/count));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let index=0,last,started,travel=0,pointer=null,done=false,raf;
 const open=performance.now();
 function end(ok){
  if(done)return;
  done=true;cancelAnimationFrame(raf);
  const ms=performance.now()-started;
  const power=ok?Math.max(1,Math.min(2,2-(ms-300)/1700)):0;
  hint.textContent=ok?'発動！　威力 ×'+power.toFixed(2):'失敗！　線に沿って一筆で';
  veil.className=ok?'success':'failed';
  resolve(power);
  setTimeout(()=>{veil.remove();resume()},ok?430:570)
 }
 function tick(){
  const left=1-(performance.now()-(started??open))/(started?2000:3000);
  if(left<=0)return end(false);
  bar.value=left;raf=requestAnimationFrame(tick)
 }
 const pos=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 svg.onpointerdown=e=>{
  if(done||pointer!==null)return;
  e.preventDefault();last=pos(e);
  if(dist(last,guide[0])>29)return end(false);
  started=performance.now();pointer=e.pointerId;svg.setPointerCapture(pointer)
 };
 function move(e){
  if(done||e.pointerId!==pointer)return;
  const p=pos(e),d=dist(last,p),steps=Math.ceil(d/4);
  travel+=d;
  if(travel>length*1.48||performance.now()-started>2000)return end(false);
  for(let i=1;i<=steps;i++){
   const q={x:last.x+(p.x-last.x)*i/steps,y:last.y+(p.y-last.y)*i/steps};
   let best=index;
   for(let j=index+1;j<=Math.min(count,index+8);j++)if(dist(q,guide[j])<dist(q,guide[best]))best=j;
   if(dist(q,guide[best])>24)return end(false);
   index=best
  }
  last=p;
  const complete=dist(p,guide[count])<20&&index>=count-5;
  ink.setAttribute('stroke-dashoffset',complete?0:1-index/count);
  nib.setAttribute('cx',guide[index].x);nib.setAttribute('cy',guide[index].y);
  if(complete)end(true)
 }
 svg.onpointermove=move;
 svg.onpointerup=e=>{if(e.pointerId===pointer){move(e);end(false)}};
 svg.onpointercancel=e=>{if(e.pointerId===pointer)end(false)};
 veil.oncontextmenu=e=>e.preventDefault();
 tick()
}
