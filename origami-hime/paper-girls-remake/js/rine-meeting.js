// Four illustrated cuts share one atlas. Camera, lighting, captions and sound
// follow a single clock. Only the first encounter requests this scene.
const RineMeeting=(()=>{
 const duration=14,ends=[1.94,4.6,6.68,14];
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const fade=(t,a,b,d=.32)=>smooth((t-a)/d)*smooth((b-t)/d);
 function draw(c,image,t,light={day:1,warm:0}){
  const i=t<ends[0]?0:t<ends[1]?1:t<ends[2]?2:3;
  const start=ends[i-1]||0,u=(t-start)/(ends[i]-start);
  const zoom=[1.03+.1*u,1+.105*smooth(u),1.09-.08*u,1.24-.24*smooth(u)][i];
  const w=826/zoom,h=w*9/16;
  const x=(i%2)*836+5+(826-w)*[.36,.48,.56,.43][i];
  const y=(i<2?3:475)+(465-h)*[.8,.37,.34,.22][i];
  c.save();c.scale(c.canvas.width/1280,c.canvas.height/720);
  c.fillStyle='#090f10';c.fillRect(0,0,1280,720);
  function shot(){
   c.save();
   if(i===1){c.translate(1280,0);c.scale(-1,1)}
   c.drawImage(image,x,y,w,h,0,0,1280,720);c.restore()
  }
  shot();
  if(i===3&&u<.09){
   c.globalAlpha=1-smooth(u/.09);c.drawImage(image,6,475,824,463,0,0,1280,720);c.globalAlpha=1
  }
  c.globalAlpha=.52*(1-light.day);c.fillStyle='#102356';c.fillRect(0,0,1280,720);
  c.globalAlpha=.23*light.warm;c.fillStyle='#bd5230';c.fillRect(0,0,1280,720);
  for(let j=0;j<36;j++){
   const f=t*(.6+j%5*.09)+j*4.7;
   const px=(j*379+42*f+35*Math.sin(f))%1420-70,py=(j*229+58*f)%830-55;
   c.save();c.translate(px,py);
   c.globalAlpha=.37+.3*Math.sin(f);c.fillStyle='#fff4c9';
   if(j%5===0){
    c.rotate(f);c.scale(1.1+.3*Math.cos(f),Math.sin(f*2));
    c.beginPath();c.moveTo(-17,0);c.bezierCurveTo(4,-19,24,1,11,5);c.quadraticCurveTo(0,10,-17,0);c.fill()
   }else{c.beginPath();c.arc(0,0,1+j%3,0,7);c.fill()}
   c.restore()
  }
  c.globalAlpha=1;
  const shade=c.createLinearGradient(0,440,0,720);
  shade.addColorStop(0,'#080f1000');shade.addColorStop(1,'#0b100eeb');
  c.fillStyle=shade;c.fillRect(0,440,1280,280);
  function caption(text,alpha,x,y,size,align='center',color='#fff9e7'){
   if(!alpha)return;
   c.save();c.globalAlpha=alpha;c.textAlign=align;c.font='bold '+size+'px "Noto Serif CJK JP","Yu Mincho",serif';
   c.shadowColor='#120d04';c.shadowBlur=8;c.shadowOffsetY=3;c.fillStyle=color;c.fillText(text,x,y);c.restore()
  }
  // Match the ivory speech balloons at the entrance to Mitsumata.
  // The tail is part of the outline so it casts a single shadow.
  function bubble(lines,alpha,x,y,rx,ry,size,tipX,tipY){
   if(!alpha)return;
   c.save();c.globalAlpha=alpha;c.translate(x,y);
   const scale=.93+.07*alpha;c.scale(scale,scale);
   const dx=tipX-x,dy=tipY-y;
   const angle=Math.atan2(dy/ry,dx/rx),gap=22/rx;
   c.beginPath();c.ellipse(0,0,rx,ry,0,angle+gap,angle+2*Math.PI-gap);
   c.lineTo(dx,dy);c.closePath();
   c.shadowColor='#301d1166';c.shadowBlur=12;c.shadowOffsetY=5;
   c.fillStyle='#fffbed';c.fill();c.shadowColor='transparent';
   c.font='bold '+size+'px "Noto Serif CJK JP","Yu Mincho",serif';
   c.fillStyle='#35271b';c.textAlign='center';c.textBaseline='middle';
   lines.forEach((line,j)=>c.fillText(line,0,(j-(lines.length-1)/2)*size*1.35));
   c.restore()
  }
  bubble(['斧を置いて。'],fade(t,2,4.58,.18),835,498,215,80,47,674,380);
  bubble(['え？'],fade(t,4.68,6.24,.15),252,492,105,68,48,366,389);
  bubble(['なんだぁ？？'],fade(t,5.31,6.67,.15),786,436,207,77,44,887,309);
  bubble(['……この子、今は','足音だけでも痛がるの。'],fade(t,7.38,11.65,.5),370,481,317,111,41,560,304);
  const name=fade(t,11.44,13.95,.48);
  caption('森 の 姫',name,214,494,32,'center','#ffe4a5');
  caption('リ ネ',name,214,596,81);
  c.globalAlpha=1-fade(t,0,14,.52);c.fillStyle='#080e0e';c.fillRect(0,0,1280,720);c.restore()
 }
 function play(image,light,ac,buffer){
  const dialog=document.createElement('dialog');
  dialog.className='treeArrival';dialog.setAttribute('aria-label','森の姫 リネとの出会い');
  dialog.innerHTML='<canvas width="1280" height="720" style="width:min(100vw,177.7778vh);height:auto"></canvas><button style="position:absolute;right:3%;top:4%;width:auto;height:auto;padding:.6em 1em;border-radius:2em;background:#0a120d99;font-size:14px">スキップ ›</button>';
  document.body.append(dialog);
  const c=dialog.firstChild.getContext('2d');
  return new Promise((resolve,reject)=>{
   let raf,source,time=0,last=performance.now();
   function finish(error){
    cancelAnimationFrame(raf);source?.stop();source?.disconnect();
    document.removeEventListener('visibilitychange',visibility);
    dialog.close();dialog.remove();if(error)reject(error);else resolve()
   }
   function visibility(){
    last=performance.now();
    if(source){source.stop();source.disconnect();source=null}
    if(!document.hidden&&buffer&&ac?.state==='running'&&time<buffer.duration){
     source=ac.createBufferSource();source.buffer=buffer;source.connect(ac.destination);source.start(0,time)
    }
   }
   function frame(now){
    try{
     if(!document.hidden){
      time+=Math.max(0,now-last)/1000;
      if(time>=duration)return finish();
      draw(c,image,time,light)
     }
     last=now;raf=requestAnimationFrame(frame)
    }catch(e){finish(e)}
   }
   dialog.oncancel=e=>{e.preventDefault();finish()};
   dialog.lastChild.onclick=()=>finish();
   try{
    dialog.showModal();document.addEventListener('visibilitychange',visibility);visibility();frame(last)
   }catch(e){finish(e)}
  })
 }
 return {draw,play,duration}
})();
