const Descent=(()=>{
 const town=new Image();town.src='moonstreet.png';
 const coarse=matchMedia('(pointer:coarse)').matches;
 let flight,street,scroll,fade,blade,carry,attack,active=false;
 const length=2376;
 function label(){
  $('header').innerHTML=street?'<small>月見城下町</small>パン屋通り':'<small>月見城　大階段</small>'+(flight===1?'↙　左下へ':'↘　右下へ');
  $('footer').textContent=coarse?'左右にスライドで移動':'A / D　移動　　 Shift　走る';
 }
 function enter(sword,state){
  Bakery.load();Bakery.equip(sword);StreetLife.load();active=true;blade=sword;carry=state;street=false;flight=0;scroll=0;fade=1;attack=-1;
  x=124;y=396;face=1;speed=0;key.clear();release();note.hidden=true;hint.hidden=true;label()
 }
 function action(force=false){
  if(!note.hidden){note.hidden=true;x=length-225;return}
  if(street&&!StreetLife.busy&&(!force||Bakery.inside)&&Bakery.action())return;
  if(street&&(!force||StreetLife.busy)&&StreetLife.talk())return;
  if(attack<0){attack=0;carry.ready()}
 }
 function update(dt){
  fade=Math.max(0,fade-dt*1.7);
  if(!note.hidden)return;
  if(Bakery.inside||Bakery.busy){Bakery.update(dt);return}
  if(street&&StreetLife.busy){StreetLife.space(dt);scroll=clamp(x-W*.42,0,length-W);hint.textContent=coarse?'次へ':'E　次へ';return}
  if(attack>=0&&(attack+=dt)>.53)attack=-1;
  carry.tick(dt,attack>=0);
  const run=drag?Math.abs(drag.a)>1.2:key.has('ShiftLeft')||key.has('ShiftRight');
  let a=drag?clamp(drag.a,-1,1):Number(key.has('KeyD')||key.has('ArrowRight'))-Number(key.has('KeyA')||key.has('ArrowLeft'));
  if(Math.abs(a)<.1||attack>=0&&attack<.32)a=0;
  if(a)face=Math.sign(a);
  let old=x;x=clamp(x+a*dt*(run?405:252),street?70:124,street?length-72:1284);
  speed=Math.abs(x-old)/dt;
  let prev=phase;if(speed>1)phase+=dt*(run?2.55:1.9);

  if(street){

   StreetLife.update(dt,adventureTime.read().hour);
   hint.hidden=!coarse&&!StreetLife.near;
   hint.textContent=StreetLife.near?(coarse?'話す':'E　話す'):'斬る';
   Bakery.update(dt);scroll=clamp(x-W*.42,0,length-W);
   if(x>=length-72){
    key.clear();release();note.hidden=false;$('#note small').textContent='城下町　東の出口';
    $('#note p').textContent='街道へ出ますか？';$('#note span').textContent='街に残る';$('#next').hidden=false
   }
   return
  }
  const distance=flight===1?1284-x:x-124;
  y=396+flight*540+clamp((distance-94)/54,0,18)*30;
  scroll=y-396;
  if(distance>=1160){
   if(++flight===3){street=true;Journal.showTown();adventureTime.start();fade=1;x=90;y=710;scroll=0;hint.hidden=!coarse;hint.textContent='斬る'}
   label()
  }
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function stairs(){
  c.save();c.translate(0,-scroll);
  for(let i=0;i<4;i++){
   const top=396+i*540;
   if(top-scroll < -230||top-scroll>1450)continue;
   if(!i)rect(0,top-1000,W,460,"#151631");c.drawImage(corridor,0,0,corridor.width,corridor.height*.74,0,top-540,W,540);
   rect(0,top-540,W,540,'#10163955');
   rect(0,top-542,W,17,'#151631');rect(0,top-538,W,2,'#ab8057');glow(c,530,top-290,330,480,'155,202,255',.32)
  }
  for(let i=0;i<3;i++){
   const top=396+i*540;
   if(top-scroll < -760||top-scroll>810)continue;
   c.save();c.translate(i===1?W:0,top);if(i===1)c.scale(-1,1);
   for(let j=0;j<=18;j++){
    let u=j?191+j*54:0,v=j*30,w=j===0?245:j===18?245:54;
    rect(u,v,w+1,117,'#131631');
    rect(u,v+49,w+1,54,'#353455');
    rect(u,v+51,w+1,4,'#9b7254');
    rect(u,v+93,w+1,3,'#c89960');
    rect(u,v-8,w+1,56,'#6e4254');
    rect(u,v-6,w+1,21,'#ac3245');
    rect(u,v+10,w+1,3,'#e7aa61');
    rect(u-3,v+15,w+6,6,'#ffd892');
    rect(u,v+22,w+1,6,'#431d37');
    c.fillStyle='#bc915e';c.font='22px serif';c.fillText('✦',u+w/2-9,v+83)
   }
   const end=1284;
   glow(c,end,451,180,230,'255,164,59',.51);
   c.restore()
  }
  c.restore()
 }

 const skyline={left:850,right:1470,peak:86,horizon:285,radius:58,
  outline:new Path2D('M855 0H1570V250L1500 230 1478 175 1440 180 1425 90 1410 130 1370 105 1350 48 1330 100 1302 117 1285 155 1250 165 1238 158 1220 179 1190 181 1160 230 1060 275 890 295 890 220 855 180Z')};
 let backdrop;
 function prepareSky(){
  // Separate the painted moon from the fixed scenery once, at load time.
  backdrop=mk(length,H);
  const b=backdrop.getContext('2d');
  b.drawImage(town,0,0,length,H);
  skyline.moon=mk(128,128);
  skyline.moon.getContext('2d').drawImage(backdrop,1012,35,128,128,0,0,128,128);
  const patch=b.createRadialGradient(1076,99,74,1076,99,143);
  patch.addColorStop(0,'#1056ae');patch.addColorStop(1,'#1056ae00');
  b.fillStyle=patch;b.fillRect(925,0,302,246);
  for(let i=1;i<=28;i++){
   const u=1076+Math.cos(i*2.4)*Math.sqrt(i)*20,v=99+Math.sin(i*2.4)*Math.sqrt(i)*20;
   glow(b,u,v,i%3+1,i%3+1,'230,247,255',.9)
  }
 }
 function streetView(){
  const state=adventureTime.read();
  c.save();c.translate(-scroll,0);
  if(!backdrop&&town.naturalWidth)prepareSky();
  if(backdrop)c.drawImage(backdrop,0,0);
  WorldTime.light(c,state,length,H);
  WorldTime.sky(c,state,skyline);
  c.globalCompositeOperation='screen';
  c.globalAlpha=1-state.day;
  for(let u of [398,855,1568]){
   glow(c,u,439,145,173,'255,161,36',.57+.07*Math.sin(time*4+u));
   glow(c,u,680,214,70,'255,157,55',.32)
  }
  c.restore()
 }
 function draw(){
  if(Bakery.inside){Bakery.draw();return}
  if(street){streetView();Bakery.threshold(scroll);StreetLife.paint(scroll,false)}else stairs();
  const u=street?x-scroll:x,v=street?y:396;
  glow(c,u,v,68,14,'13,9,33',.88);
  R.draw(c,rig,{x:u,y:v,dir:face,scale:.53,phase,mode:speed>320?'run':speed>10?'walk':'idle',speed,idleTime:time,weapon:blade,sheathed:carry.amount(),attack:attack<0?null:attack/.53});
  if(street)StreetLife.paint(scroll,true);
  for(let i=1;i<54;i++){
   let a=(i*337+time*11)%W,b=((i*159-time*9-scroll*.3)%H+H)%H;
   glow(c,a,b,4,4,'255,228,155',.43+.34*Math.sin(i+time))
  }
  let shade=c.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,street?'#09062030':'#090620a8');shade.addColorStop(.23,'#09062000');shade.addColorStop(.86,'#09062000');shade.addColorStop(1,'#090620cc');
  c.fillStyle=shade;c.fillRect(0,0,W,H);
  if(street){c.fillStyle='#fff3ca';c.font='bold '+Math.round(W*.016)+'px serif';c.fillText(adventureTime.read().label,W*.185,cameraCrop()+W*.05)}
  if(street)StreetLife.bubble(scroll);
  if(fade)rect(0,0,W,H,'rgba(12,9,33,'+fade+')')
 }
 function restore(p){
  street=true;Journal.showTown();adventureTime.restore(p.hour);x=p.x;y=710;scroll=clamp(x-W*.42,0,length-W);
  hint.style.left='88%';hint.style.bottom='12%';label()
 }
 return {reframe(){if(street&&!Bakery.inside)scroll=clamp(x-W*.42,0,length-W)},get street(){return street},get focus(){
  if(!street)return null;
  if(Bakery.inside)return x<295?[100,435]:[904,392];
  if(!StreetLife.busy&&Math.abs(x-774)<=70)return [774-scroll,445];
  const p=StreetLife.focus;
  return p&&!StreetLife.busy?[p.x-scroll,p.id==='cat'?625:430]:null
 },equip(item){blade=item;Bakery.equip(item)},restore,enter,update,draw,action,get active(){return active}}
})();



