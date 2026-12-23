// Shared smoke and steam. Each wisp curls around its own drifting centreline.
function plume(ctx,u,v,height,width,wind,seed,alpha){
 ctx.save();ctx.translate(u,v);ctx.globalCompositeOperation='screen';
 for(let n=0;n<2;n++){
  const rise=ctx.createLinearGradient(0,0,0,-height);
  rise.addColorStop(0,'#fff9de00');rise.addColorStop(.26,'#fff9de');rise.addColorStop(1,'#fff9de00');
  ctx.strokeStyle=rise;ctx.beginPath();
  for(let j=0;j<=32;j++){
   const t=j/32;
   ctx.lineTo(wind*t*t+width*(.29+t*.6)*Math.sin(t*10-time*2+seed*7+n*1.2),-height*t)
  }
  for(const w of [10,5,2]){ctx.lineWidth=w;ctx.globalAlpha=alpha*(.18+.05*Math.sin(time*3+n));ctx.stroke()}
 }
 ctx.globalAlpha=1;
 for(let k=0;k<4;k++){
  const age=(time*.31+k*.25+seed)%1;
  const shift=seed+k*1.7;
  for(let j=0;j<16;j++){
   const t=age-j*.014;if(t<0)break;
   const r=width*(.16+t*.85),dx=wind*t*t+width*(.33*Math.sin(t*9-time*2+shift)+.25*Math.sin(t*13+shift))*Math.sqrt(t);
   glow(ctx,dx,-height*t,r,r*1.5,'255,245,224',alpha*Math.sin(Math.PI*t)**.7*(1-j/16)*.145)
  }
 }
 ctx.restore()
}
const Bakery=(()=>{
 const art=new Image(),door=774,price=5,saveKey='origami-hime-arena-v1';
 let inside=false,menu='',fade=0,msg='',notice=0,guest;
 const open=()=>{const h=adventureTime.read().hour;return h>=4&&h<19};
 function load(){art.src='bakery.png'}
 function wallet(){
  try{return JSON.parse(localStorage.getItem(saveKey))||{lint:0,clears:[0,0]}}catch{return null}
 }
 function prompt(title,body,yes){
  $('#shopTitle').textContent=title;$('#shopText').textContent=body;$('#yes').textContent=yes;
  $('#shop').hidden=false;key.clear();release();speed=0;hint.hidden=true
 }
 function close(){menu='';$('#shop').hidden=true;key.clear();release()}
 function toggle(inward){
  inside=inward;fade=1;speed=0;release();key.clear();face=1;x=inward?245:door;
  hint.hidden=true;notice=0;
  $('header').innerHTML=inward?'<small>パン屋通り</small>ミナのパン屋':'<small>月見城下町</small>パン屋通り';
  if(audioOn)hallSound.bell()
 }
 function confirm(){
  if(menu==='wait'){
   adventureTime.waitUntil(4);close();toggle(true);return
  }
  if(menu!=='buy')return;
  const p=wallet();
  if(!p||!Number.isFinite(p.lint)||!Array.isArray(p.clears)){close();say('持ち物を読み込めませんでした');return}
  const cost=p.minaGift?price:0;
  if(p.lint<cost){close();say('リントが足りないみたい。');return}
  p.lint-=cost;p.bread=(p.bread||0)+1;p.minaGift=true;
  try{localStorage.setItem(saveKey,JSON.stringify(p))}catch{close();say('保存できませんでした');return}
  close();say('くるみパンを受け取った！　× '+p.bread);if(audioOn)hallSound.bell()
 }
 function say(text){notice=2.4;msg=text}
 function action(){
  if(menu){confirm();return true}
  if(!inside){
   if(Math.abs(x-door)>70)return false;
   if(open())toggle(true);
   else{menu='wait';prompt('ミナのパン屋　準備中','営業時間　4時 ～ 19時','開店まで待つ')}
   return true
  }
  if(x<295)toggle(false);
  else if(Math.abs(x-904)<210){
   if(!open()){say('今日はおしまい。また朝に来てね。');return true}
   const p=wallet();if(!p){say('持ち物を読み込めませんでした');return true}
   menu='buy';prompt(p.minaGift?'くるみパン　◆ 5 リント':'初めてのお客さんに、ひとつどうぞ！',
    '戦闘中に HP 40 回復　／　所持 '+(p.bread||0)+' 個　／　'+p.lint+' リント',p.minaGift?'買う':'受け取る')
  }
  return true
 }
 function update(dt){
  fade=Math.max(0,fade-dt*2);notice-=dt;
  if(menu)return;
  if(!inside){
   if(Math.abs(x-door)<=70){hint.hidden=false;hint.textContent=open()?'パン屋に入る':'営業時間を見る'}
   return
  }
  const run=drag?Math.abs(drag.a)>1.2:key.has('ShiftLeft')||key.has('ShiftRight');
  const a=drag?clamp(drag.a,-1,1):Number(key.has('KeyD')||key.has('ArrowRight'))-Number(key.has('KeyA')||key.has('ArrowLeft'));
  const old=x;x=clamp(x+dt*a*(run?405:252),110,1280);
  speed=Math.abs(x-old)/dt;if(speed>1){face=Math.sign(a);const last=phase;phase+=dt*(run?2.55:1.9);if(audioOn&&Math.floor(last*2)!==Math.floor(phase*2))hallSound.foot(0,true)}
  hint.hidden=x>=295&&Math.abs(x-904)>=210;
  hint.textContent=x<295?'外へ出る':'ミナに話す'
 }
 function threshold(scroll){
  if(!open())return;
  const t=clamp(1-Math.abs(x-door)/130,0,1);
  if(t<=0)return;
  c.save();c.translate(door-scroll,611);
  c.beginPath();c.arc(0,-128,41,Math.PI,2*Math.PI);c.lineTo(41,0);c.lineTo(-41,0);c.closePath();c.clip();
  c.fillStyle='#ffe296';c.globalAlpha=t*.8;c.fillRect(-42,-172,84,172);c.restore();
  glow(c,door-scroll,578,135,183,'255,190,71',t*.5);
  glow(c,door-scroll,646,131,35,'255,190,71',t*.48)
 }
 function draw(){
  const {day,warm,label}=adventureTime.read();
  if(art.naturalWidth)c.drawImage(art,0,0,W,H);
  c.fillStyle='rgba(21,13,51,'+(.48*(1-day))+')';c.fillRect(0,0,W,H);
  glow(c,1290,350,362,355,'255,103,15',.44+.06*Math.sin(time*13)+.03*Math.sin(time*23));
  for(let u of [648,1036])glow(c,u,141,178,230,'255,183,54',.38+.12*(1-day));
  glow(c,390,241,315,366,'255,224,133',.23*day+.31*warm);
  for(let j=0;j<4;j++)plume(c,626+j*58,390-j%2*23,144,17,28,j*.39,.61);
  plume(c,1055,384,108,19,11,.43,.38);
  for(let i=0;i<58;i++)glow(c,260+(i*73+time*7)%623,640-(i*137+time*14)%510,3,3,'255,230,155',.45+.33*Math.sin(i+time));
  const r=StreetLife.chef;
  if(r){glow(c,904,618,74,15,'43,17,10',.86);R.draw(c,r,{x:904,y:618,dir:x<904?-1:1,scale:.51,phase:0,mode:'idle',speed:0,idleTime:time})}
  glow(c,x,684,74,16,'43,17,10',.83);
  R.draw(c,rig,{x,y:684,dir:face,scale:.56,phase,mode:speed>320?'run':speed>10?'walk':'idle',speed,idleTime:time,weapon:guest,sheathed:1});
  c.save();c.fillStyle='#fff3ca';c.font='bold 23px serif';c.shadowColor='#29162b';c.shadowBlur=6;c.fillText(label,277,77);
  if(notice>0){c.textAlign='center';c.fillStyle='#351c16db';c.fillRect(390,184,628,72);c.fillStyle='#ffefd5';c.font='bold 28px serif';c.fillText(msg,704,231)}
  c.restore();if(fade){c.fillStyle='rgba(42,20,16,'+fade+')';c.fillRect(0,0,W,H)}
 }
 document.querySelector('#yes').onclick=confirm;document.querySelector('#no').onclick=close;
 return {threshold,load,action,draw,update,close,get inside(){return inside},get busy(){return !!menu},equip(s){guest=s}}
})();
