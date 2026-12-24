const Descent=(()=>{
 const town=new Image();town.src='moonstreet-fast.webp';
 const coarse=matchMedia('(pointer:coarse)').matches;
 let flight,street,scroll,fade,blade,carry,attack,active=false;
 const length=2376;
 let joined=false,guide=null,guideArt=null,loadingGuide=false;
 let guideGear={};
 function companion(enabled,gear){
  guideGear=gear;
  joined=enabled;guide=null;
  if(!enabled||guideArt||loadingGuide)return;
  loadingGuide=true;
  Promise.all(['sail-rig.webp','sail-limbs-fast.webp','sail-grip-fast.webp'].map(name=>img('../paper-girls-remake/art/'+name)))
   .then(parts=>guideArt=parts).catch(()=>{}).finally(()=>loadingGuide=false)
 }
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
  if(attack>=0&&(attack+=dt)>=castleSlash.duration)attack=-1;
  carry.tick(dt,attack>=0);
  const motion=AshWalk.input(key,drag,true),old=x;
  if(attack<0)x=clamp(x+dt*motion.x*motion.v,street?70:124,street?length-72:1284);
  stepAsh(dt,motion,Math.abs(x-old));

  if(street){

   if(joined)guide=SailMotion.escort(guide,dt,x,face,147,75,length-75);
   StreetLife.update(dt,adventureTime.read().hour);
   hint.hidden=!coarse&&!StreetLife.near;
   hint.textContent=StreetLife.near?(coarse?'話す':'E　話す'):'斬る';
   Bakery.update(dt);scroll=clamp(x-W*.42,0,length-W);
   if(x>=length-72)Journey.go()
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

 // Paths follow the original 2172 x 724 painting, before viewport scaling.
 function trace(points){
  const p=new Path2D();p.addPath(new Path2D(points),new DOMMatrix().scale(length/2172,length/2172));return p
 }
 const roof=trace('M0 0H2172V95L2139 96 2139 54 2144 41 2135 40 2135 23 2100 23 2100 39 2093 40 2098 56 2098 97 2045 98 2001 49 1947 100 1879 96 1869 136 1817 205 1802 83 1778 83 1778 52 1783 40 1773 39 1773 21 1737 21 1737 40 1725 40 1730 52 1730 84 1648 84 1624 58 1599 83 1469 80 1457 166 1434 233 1445 244 1455 261 1455 495 800 503 798 356 874 355 887 319 855 298 857 266 797 262 797 227 825 224 802 161 792 91 768 92 768 50 771 39 761 38 761 16 732 16 732 38 721 39 724 94 690 91 644 29 636 29 568 118 427 114 414 217 402 217 377 71 279 73 232 4 179 73 100 71 100 46 104 35 94 33 94 13 56 13 56 33 45 34 46 48 46 71 0 71Z');
 const ridge=trace('M0 0H2172V296L1450 281 1433 278 1420 261 1411 251 1398 264 1398 238 1390 215 1384 239 1376 239 1376 211 1368 184 1362 205 1356 181 1334 181 1329 148 1323 169 1318 171 1313 153 1307 169 1304 170 1304 127 1295 92 1295 87 1324 95 1323 91 1295 80 1293 78 1293 91 1282 127 1284 145 1271 145 1260 120 1256 101 1245 101 1233 67 1233 61 1260 70 1259 65 1234 53 1232 50 1231 67 1219 98 1219 119 1212 119 1208 107 1200 106 1194 133 1190 111 1180 154 1172 154 1172 142 1166 120 1159 145 1162 176 1141 174 1133 195 1126 204 1119 183 1112 210 1096 213 1096 193 1085 164 1085 158 1112 163 1111 159 1084 151 1083 165 1071 194 1074 238 1063 237 1047 223 1040 240 1026 253 1019 234 1010 249 994 252 983 242 960 267 954 280 937 273 923 291 897 287 876 300 819 299 720 280 0 270Z');
 const skyArt=new Image();skyArt.src='sky-fast.webp';
 const skyline={width:length,left:917,right:1570,peak:76,horizon:241,radius:48,art:skyArt};
 let backdrop;
 function prepareSky(){
  backdrop=town;
  skyline.moon=mk(128,128);
  skyline.moon.getContext('2d').drawImage(town,925,32,117,117,0,0,128,128)
 }
 const streetLamps=[398,855,1568];
 function streetView(){
  const state=adventureTime.read();
  c.save();c.translate(-scroll,0);
  if(!backdrop&&town.naturalWidth)prepareSky();
  if(backdrop)c.drawImage(backdrop,0,0,length,H);
  WorldTime.light(c,state,length,H);
  c.save();c.clip(roof);
  const haze=c.createLinearGradient(0,120,0,530);
  haze.addColorStop(0,'#ffe3b000');haze.addColorStop(.6,'#ffdfac');haze.addColorStop(1,'#ffeecc00');
  c.fillStyle=haze;c.globalAlpha=.16*state.day+.36*state.warm;c.fillRect(760,120,880,415);
  c.globalAlpha=1;c.clip(ridge);
  WorldTime.sky(c,state,skyline,time);
  c.restore();
  c.globalCompositeOperation='screen';
  c.globalAlpha=1-state.day;
  for(let u of streetLamps){
   glow(c,u,439,145,173,'255,161,36',.57+.07*Math.sin(time*4+u));
   glow(c,u,680,214,70,'255,157,55',.32)
  }
  c.restore()
 }
 function draw(){
  if(Bakery.inside){Bakery.draw();return}
  if(street){streetView();Bakery.threshold(scroll);StreetLife.paint(scroll,false,streetLamps)}else stairs();
  if(street&&joined&&guide&&guideArt){
   const sx=guide.x-scroll,foot=y-21;
   glow(c,sx,foot,68,13,'13,9,33',.74);
   SceneLight.actor(c,sx,foot,SceneLight.sample(guide.x,adventureTime.read(),streetLamps),
    ctx=>drawSail(ctx,...guideArt,sx,foot,.5,guide.dir,time,guide.phase,false,false,0,guide.speed,false,SailSkin,false,guideGear))
  }
  const u=street?x-scroll:x,v=street?y:396;
  glow(c,u,v,68,14,'13,9,33',.88);
  const light=street?SceneLight.sample(x,adventureTime.read(),streetLamps)
   :SceneLight.indoor(u,530,[flight===1?W-1284:1284]);
  SceneLight.actor(c,u,v,light,c=>{
   if(attack>=0)castleSlash.draw(c,blade,u,v,.53,attack);
   else R.draw(c,rig,{x:u,y:v,dir:face,scale:.53,phase,mode:AshWalk.mode(speed),speed,idleTime:time,weapon:blade,sheathed:carry.amount()});
  });
  if(street)StreetLife.paint(scroll,true);
  for(let i=1;i<54;i++){
   let a=(i*337+time*11)%W,b=((i*159-time*9-scroll*.3)%H+H)%H;
   if(!street||b>H*.45)glow(c,a,b,4,4,'255,228,155',.43+.34*Math.sin(i+time))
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
 return {leave(){active=street=false},reframe(){if(street&&!Bakery.inside)scroll=clamp(x-W*.42,0,length-W)},get street(){return street},get focus(){
  if(!street)return null;
  if(Bakery.inside)return x<295?[100,435]:[904,392];
  if(!StreetLife.busy&&Math.abs(x-774)<=70)return [774-scroll,445];
  const p=StreetLife.focus;
  return p&&!StreetLife.busy?[p.x-scroll,p.id==='cat'?625:430]:null
 },companion,equip(item){blade=item;Bakery.equip(item)},restore,enter,update,draw,action,get active(){return active}}
})();
