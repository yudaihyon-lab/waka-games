// Impact times measured in the supplied 20-second recording, including its pickup.
function guardGame(cv,bg,sheet,rank,ac,track,finish,fx){
 const beats=[1.95,4.03,6.10,8.17,10.245,12.315,14.385,16.455,19.03];
 if(rank>0)beats.push(3.51,7.655,11.795,15.935,17.49);
 if(rank>1)beats.push(2.725,4.805,6.885,9.47,10.76,13.09,14.90,17.75,18.26);
 beats.sort((a,b)=>a-b);
 const g=cv.getContext('2d'),events=new AbortController();
 g.scale(2,2);g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
 let raf,index=0,combo=0,best=0,pts=0,last=-2,grade='',blocked=-2,previous=-2;
 // Drive both visuals and input from the playback clock. A silent run needs no AudioContext.
 const clock=()=>track?ac.currentTime:performance.now()/1000;
 const start=clock()+.42,source=track&&ac.createBufferSource();
 if(source){
  const gain=ac.createGain();gain.gain.value=.52;
  source.buffer=track;source.connect(gain).connect(ac.destination);source.start(start)
 }
 function stop(){
  if(events.signal.aborted)return;
  cancelAnimationFrame(raf);events.abort();source?.stop();source?.disconnect();fx.resume()
 }
 function judge(t,value){
  last=t;previous=beats[index++];pts+=value;
  combo=value?combo+1:0;best=Math.max(combo,best);
  grade=value===1?'PERFECT':value?'GOOD':'MISS';
  if(value)fx.block()
 }
 const windowSec=[.185,.155,.115][rank];
 function expire(t){
  while(index<beats.length&&t>beats[index]+windowSec)judge(t,0)
 }
 function tap(){
  const t=clock()-start;
  if(t<0||index===beats.length||t-blocked<.17)return;
  expire(t);blocked=t;
  const diff=Math.abs(beats[index]-t);
  if(diff<=windowSec)judge(t,diff<=.082?1:.7);
  else if(index<beats.length){last=t;grade='早い！';combo=0;pts=Math.max(0,pts-.25)}
 }
 cv.addEventListener('pointerdown',e=>{e.preventDefault();if(e.isPrimary)tap()},{signal:events.signal});
 window.addEventListener('keydown',e=>{
  if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tap()}
 },{capture:true,signal:events.signal});
 function label(msg,x,y,size,color='#fff4cf'){
  g.font='bold '+size+'px serif';g.strokeStyle='#271715';g.lineWidth=size*.16;
  g.strokeText(msg,x,y);g.fillStyle=color;g.fillText(msg,x,y)
 }
 function shield(x,y,w,h){
  g.drawImage(sheet,896,440,528,528,x-w/2,y-h/2,w,h)
 }
 function frame(){
  if(!cv.isConnected||document.getElementById('overlay').hidden)return stop();
  const t=clock()-start;
  expire(t);
  if(t>=20){stop();finish(pts,best,beats.length);return}
  const beat=(t-.395)/.518,pulse=Math.pow(Math.max(0,Math.cos(beat*Math.PI*2)),4);
  const elapsed=t-last,impact=Math.max(0,1-elapsed*4),miss=grade==='MISS';
  const perfect=grade==='PERFECT',final=best===beats.length&&t>19.2;
  const fall=final?(t-19.2)*1.6:0;
  g.drawImage(bg,0,0,640,360);
  g.fillStyle='#1d0b0b88';
  for(const x of [170,462]){g.beginPath();g.ellipse(x,288,x===170?61:110,10,0,0,Math.PI*2);g.fill()}
  g.save();g.translate(158-(miss?impact*32:grade==='GOOD'?impact*14:0),289);
  if(miss)g.scale(1+impact*.35,1-impact*.64);
  fx.ash(g,0,0,8*pulse);
  shield(56+Math.max(0,1-(t-blocked)*5)*16,-61,63,94);
  g.restore();
  const y=47+6*pulse,x=380+(perfect?impact*16:0);
  // Separate helmet, torso and legs for the full-combo collapse.
  for(const [sy,h,dx,spin] of [[0,476,92,1.9],[476,322,-80,-1.6],[798,226,32,.7]]){
   g.save();g.translate(x+90+dx*fall,y+(sy+h/2)*.237+260*fall*fall-(sy===0&&perfect?impact*16:0));
   g.rotate(spin*fall);g.drawImage(sheet,0,sy,762,h,-90,-h*.1185,180,h*.237);g.restore()
  }
  const next=beats[index]??Infinity;
  const near=Math.abs(previous-t)<Math.abs(next-t)?previous:next;
  const delta=near-t;
  const swing=Math.max(0,1-Math.abs(delta)/(delta>0?.35:.25));
  g.save();g.translate(x+118+fall*105,y+133+fall*220);
  g.rotate(.28-.45*swing*swing+fall*3);
  g.drawImage(sheet,752,60,784,379,-267,-64,268,130);g.restore();
  if(impact&&combo){
   g.save();g.translate(251,220);g.fillStyle='#ffed95';
   for(let i=0;i<11;i++){g.rotate(2.4);g.fillRect(26+(1-impact)*60,-2,32*impact,4)}g.restore()
  }
  g.fillStyle='#231511dd';g.fillRect(0,0,640,35);g.fillRect(0,302,640,58);
  label(index+' ／ '+beats.length,65,18,18);label(combo+' 連続',315,18,18);
  label(Math.round(pts*100/beats.length)+' 点',571,18,18);
  if(final)label('全撃防御！',320,107,46,'#ffdc62');
  else if(elapsed<.46)label(grade,262,110,30,combo?'#ffe36d':'#ffbaa0');
  else if(t<1.53)label('金の輪でタップ！',208,92,24);
  else if(next-t<.42)label('構え！',237,101,23);
  g.fillStyle='#b99b6c';g.fillRect(0,329,640,2);
  g.strokeStyle='#ffd252';g.lineWidth=4+3*pulse;
  g.beginPath();g.arc(220,330,24,0,Math.PI*2);g.stroke();
  for(let i=index;i<beats.length;i++){
   const pos=220+(beats[i]-t)*235;
   if(pos>665)break;
   shield(pos,330,43,43)
  }
  label('守',220,331,19);
  raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame);
 return stop
}
