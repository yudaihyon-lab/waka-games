(function(root){'use strict';
const M=typeof module!=='undefined'?require('./magic-engine.js'):root.MagicTraining;
const V=typeof module!=='undefined'?require('./magic-vfx.js'):root.MagicVFX;
const {MAGIC,G,W,groundAt}=M,TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function circle(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.fill();}
function ellipse(c,x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fill();}
function star(c,x,y,r,ang,color,stroke){c.beginPath();for(let k=0;k<10;k++){let a=ang-Math.PI/2+k*Math.PI/5,v=k%2?r*.43:r;let px=x+Math.cos(a)*v,py=y+Math.sin(a)*v;if(k)c.lineTo(px,py);else c.moveTo(px,py);}c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke();}}
function leaf(c,x,y,r,a,fill){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=fill;c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.8,r,0);c.quadraticCurveTo(0,r*.8,-r,0);c.fill();c.restore();}
function glow(c,x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'a8');g.addColorStop(.36,col+'55');g.addColorStop(1,col+'00');circle(c,x,y,r,g);}
function flame(c,x,y,r,col,lit,phase){c.save();c.translate(x,y);glow(c,0,0,r*2.1,col);c.fillStyle=col;c.beginPath();c.moveTo(-r*.85,r*.30);c.bezierCurveTo(-r*1.2,-r*.28,-r*.18,-r*.45,-r*.27,-r*1.45);c.bezierCurveTo(r*.28,-r*.88,r*.03,-r*.38,r*.48,-r*.64);c.bezierCurveTo(r*1.1,-r*.13,r*1.14,r*.75,r*.08,r*.88);c.bezierCurveTo(-r*.65,r*.95,-r*.86,r*.62,-r*.85,r*.30);c.fill();
 c.fillStyle=lit;c.beginPath();c.moveTo(-r*.48,r*.44);c.quadraticCurveTo(-r*.55,-r*.10,r*.03,-r*.57);c.quadraticCurveTo(r*.71,.05*r,r*.51,r*.51);c.quadraticCurveTo(0,r*1.02,-r*.48,r*.44);c.fill();circle(c,-r*.08,r*.40,r*.26,'#fff8d6');c.restore();}
function water(c,x,y,r,ang,col,light){c.save();c.translate(x,y);c.rotate(ang);glow(c,0,0,r*2,col);let g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,light);g.addColorStop(.28,col);g.addColorStop(1,'#267bca');c.fillStyle=g;c.beginPath();c.moveTo(0,-r*1.34);c.bezierCurveTo(r*.4,-r*.6,r*1.14,-r*.10,r*.92,r*.55);c.bezierCurveTo(r*.6,r*1.12,-r*.6,r*1.12,-r*.93,r*.53);c.bezierCurveTo(-r*1.14,-r*.1,-r*.35,-r*.72,0,-r*1.34);c.fill();ellipse(c,-r*.25,-r*.13,r*.23,r*.44,'#e7fcffb0');c.restore();}
function candy(c,x,y,r,angle,col){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=col;for(let d of [-1,1]){c.beginPath();c.moveTo(d*r*.6,0);c.lineTo(d*r*1.7,-r*.61);c.lineTo(d*r*1.8,r*.60);c.closePath();c.fill();}circle(c,0,0,r,col);c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();c.strokeStyle='#fff5e5';c.lineWidth=r*.38;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*r*.77-r,-r);c.lineTo(i*r*.77+r,r);c.stroke()}c.restore();ellipse(c,-r*.27,-r*.48,r*.3,r*.13,'#ffffffad');c.restore();}
function drawBackground(c,g,vw,H,bg){
 let gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#b8ded5');gr.addColorStop(.62,'#eaf0cd');gr.addColorStop(1,'#cbd0a0');c.fillStyle=gr;c.fillRect(0,0,vw,H);
 if(g.rpg&&bg&&(bg.naturalWidth||bg.width)){const iw=bg.naturalWidth||bg.width,ih=bg.naturalHeight||bg.height,w=Math.max(vw+630,1050),h=Math.max(G+12,w*ih/iw),p=clamp(g.cam/Math.max(1,W-vw),0,1);c.drawImage(bg,-p*(w-vw),-(h-G-12)*.58,w,h);
 }else if(bg&&(bg.naturalWidth||bg.width)){
   const iw=bg.naturalWidth||bg.width,ih=bg.naturalHeight||bg.height,height=G+12,width=height*iw/ih;
   let s=Math.max(width,vw+160),off=(g.cam*.23)%(s*2),tile=Math.floor(off/s),shift=off%s;
   for(let i=-1;i<=2;i++){c.save();c.translate(i*s-shift,0);if(Math.abs(tile+i)%2){c.translate(s,0);c.scale(-1,1)}c.drawImage(bg,0,0,s+1,height);c.restore();}
 }else{for(let i=0;i<11;i++){let x=(i*163-g.cam*.2)%vw;ellipse(c,x,325,180,150,i%2?'#96bd9a':'#bfd4a6');}}
 c.fillStyle='#fff2cb13';c.fillRect(0,0,vw,G);
}
function ground(c,g,vw,H,images){
 if(g.rpg&&images?.terrain){const tile=images.terrain,tw=360,th=112,start=Math.floor(g.cam/tw)*tw;c.save();c.beginPath();c.rect(0,G-5,vw,H-G+5);c.clip();for(let x=start;x<g.cam+vw;x+=tw)c.drawImage(tile,x-g.cam,G-5,tw+1,th);c.restore();c.fillStyle='#f0edb235';c.fillRect(0,G-4,vw,2);return;}
 c.fillStyle='#7b6a52';c.fillRect(0,G,vw,H-G);c.fillStyle='#a79266';c.fillRect(0,G+5,vw,14);c.fillStyle='#bea57a';c.fillRect(0,G+18,vw,17);
 c.fillStyle='#63854f';c.fillRect(0,G-5,vw,8);c.fillStyle='#91ae61';c.fillRect(0,G-5,vw,3);
 let start=Math.floor(g.cam/46)*46;for(let x=start;x<g.cam+vw+46;x+=46){let xx=x-g.cam,i=x/46;let h=4+(i*13%9);c.fillStyle=i%2?'#718f51':'#89a35b';c.beginPath();c.moveTo(xx,G);c.lineTo(xx+6,G-h);c.lineTo(xx+12,G-3);c.lineTo(xx+23,G-h*.5);c.lineTo(xx+35,G);c.fill();
   c.fillStyle='#ac956c';c.beginPath();c.moveTo(xx+8,G+25);c.lineTo(xx+32,G+25);c.lineTo(xx+39,G+30);c.lineTo(xx+14,G+30);c.fill();}
 for(let x=Math.floor(g.cam/177)*177;x<g.cam+vw+177;x+=177){let xx=x-g.cam;leaf(c,xx,G-8,12,-1.02,'#739c57');leaf(c,xx+10,G-10,10,-.3,'#8aa85b');if(Math.floor(x/177)%3===1){circle(c,xx+8,G-15,4,'#e6b4cf');circle(c,xx+8,G-15,1.6,'#f7df9a');}}
}
function platform(c,l,soft=false,images){
 if(!soft&&images?.terrain){c.save();c.shadowColor='#27322277';c.shadowBlur=7;c.shadowOffsetY=6;c.fillStyle='#4b4e31';rr(c,l.x,l.y-3,l.w,38,10);c.fill();c.shadowBlur=0;c.shadowOffsetY=0;rr(c,l.x,l.y-3,l.w,38,10);c.clip();c.drawImage(images.terrain,l.x,l.y-3,l.w,74);c.fillStyle='#d8ed9e77';c.fillRect(l.x,l.y-2,l.w,2);c.restore();return;}
 if(soft&&V.draw(c,images,'marshmallow',l.x+l.w/2,l.y-5,l.w+6,33,{stretch:true,ay:0,alpha:clamp(l.life,0,1)}))return;
 c.save();if(soft)c.globalAlpha=clamp(l.life,0,1);c.fillStyle=soft?'#db94b8':'#826c54';rr(c,l.x,l.y,l.w,soft?23:23,12);c.fill();c.fillStyle=soft?'#fff1eb':'#d9c7a2';rr(c,l.x,l.y-5,l.w,soft?23:14,9);c.fill();
 if(soft){for(let i=8;i<l.w-4;i+=22){ellipse(c,l.x+i,l.y+1,13,9,'#fff7f2');ellipse(c,l.x+i,l.y+6,10,5,'#f6c0d1');}}else{c.fillStyle='#83a15d';rr(c,l.x,l.y-5,l.w,7,5);c.fill();for(let i=8;i<l.w;i+=24){c.strokeStyle='#ac9674';c.lineWidth=1.2;c.beginPath();c.moveTo(l.x+i,l.y+10);c.lineTo(l.x+i-4,l.y+21);c.stroke();}}
 c.restore();
}
function drawTarget(c,t,now,images){if(t.dead>0)return;if(t.type==='enemy'){drawEnemy(c,t,now,images);return;}c.save();c.translate(t.x,t.y);ellipse(c,0,1,31,5,'#473c2c30');if(t.root>0){c.strokeStyle='#729e4c';c.lineWidth=5;for(let j=0;j<3;j++){c.beginPath();c.moveTo(-25+j*23,0);c.quadraticCurveTo(-5+j*18,-35,10+j*12,-48);c.stroke();}}
 if(t.type==='dummy'){
 c.fillStyle='#74523b';rr(c,-9,-72,18,75,5);c.fill();c.fillStyle='#a57951';rr(c,-6,-68,8,70,3);c.fill();c.strokeStyle='#765841';c.lineWidth=5;circle(c,0,-48,30,t.hit>0?'#fff0da':'#d6b88e');c.stroke();circle(c,0,-48,23,'#f0dfb8');circle(c,0,-48,16,'#b76d60');circle(c,0,-48,9,'#ffe3b3');circle(c,0,-48,4,'#9c554e');
 }else{
 const bob=Math.sin(now*6+t.seed)*2,gr=c.createLinearGradient(0,-48,0,0);gr.addColorStop(0,t.hit?'#fff4c9':'#c0e58b');gr.addColorStop(1,'#719f57');c.fillStyle=gr;c.beginPath();c.moveTo(-33,-4);c.bezierCurveTo(-41,-27,-17,-54+bob,0,-49+bob);c.bezierCurveTo(18,-54+bob,41,-25,33,-4);c.quadraticCurveTo(0,7,-33,-4);c.fill();ellipse(c,-11,-30,6,8,'#314d3c');ellipse(c,13,-30,6,8,'#314d3c');circle(c,-13,-33,2,'#fff');circle(c,11,-33,2,'#fff');c.strokeStyle='#426a47';c.lineWidth=2;c.beginPath();c.arc(1,-13,7,0,Math.PI);c.stroke();leaf(c,0,-53,15,-.8,'#73a452');leaf(c,0,-53,12,-2.3,'#a0cb5a');
 }
 c.fillStyle='#2f3d32b0';rr(c,-28,-89,56,7,4);c.fill();c.fillStyle=t.hp>2?'#90d796':'#f49c73';rr(c,-27,-88,54*t.hp/t.max,5,3);c.fill();c.restore();}
function drawEnemy(c,t,now,images){const boss=t.boss,x=t.x,y=t.y,s=boss?265:t.species==='bat'?106:94,im=images?.['enemy_'+t.species],bob=boss?(t.slam>0?Math.sin(t.slam*4)*8:Math.sin(now*3)*3):t.species==='bat'?0:Math.abs(Math.sin(now*4+t.seed))*4;ellipse(c,x,y+1,boss?75:31,boss?11:5,'#3c442c39');if(t.locked){c.globalAlpha=.65;}if(t.slam>0){c.save();c.globalAlpha=(1-t.slam/.85)*.8+.12;ellipse(c,x,y,145,20,'#f8886e65');c.strokeStyle='#d2654e';c.lineWidth=3;c.beginPath();c.ellipse(x,y,145,20,0,0,TAU);c.stroke();c.restore();}if(t.wave>0){c.save();c.globalAlpha=t.wave*2;c.strokeStyle='#e0ffff';c.lineWidth=5;c.beginPath();c.ellipse(x,y,145*(1-t.wave)+70,16,0,0,TAU);c.stroke();c.restore();}if(t.windup>0){ellipse(c,x,y,44,9,'#ffca6b99');star(c,x,y-88,8,now*3,'#ffe8ae','#a86e30');}if(im){c.save();c.translate(x,y);if(t.hit>0){c.rotate(Math.sin(t.hit*48)*.10);c.scale(1+t.hit*.8,1-t.hit*.6);}else if(t.windup>0)c.scale(1.11,.88);V.draw(c,images,'enemy_'+t.species,0,-bob,s,s,{ay:.98,flip:t.dir>0,alpha:t.hit>0?.80:1});c.restore();}else{circle(c,x,y-s*.33,s*.35,'#8ed4a3');}c.globalAlpha=1;let yy=y-(boss?205:t.species==='bat'?101:90)-bob,ww=boss?140:49;c.fillStyle='#263c33d9';rr(c,x-ww/2,yy,ww,7,4);c.fill();c.fillStyle=boss?'#f6c36c':'#9ee18d';rr(c,x-ww/2+1,yy+1,Math.max(1,(ww-2)*t.hp/t.max),5,3);c.fill();if(boss){c.font='800 16px sans-serif';c.textAlign='center';c.strokeStyle='#3a493a';c.lineWidth=3;c.strokeText(t.locked?'眠っている…':'デカスライム',x,yy-7);c.fillStyle='#fff5d1';c.fillText(t.locked?'眠っている…':'デカスライム',x,yy-7);}}
function project(c,a,g){const m=MAGIC[a.el],r=a.r;c.save();for(let i=a.trail.length-1;i>=0;i--){let z=a.trail[i];c.globalAlpha=(1-i/(a.trail.length+1))*.46;circle(c,z.x,z.y,r*(1-i/(a.trail.length+2))*.85,m.color)}c.globalAlpha=1;glow(c,a.x,a.y,r*2.3,m.color);
 if(a.kind==='fire'||a.kind==='fox'){c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(a.vy,a.vx)+Math.PI/2);flame(c,0,0,r,m.color,m.light,a.spin);c.restore();}
 else if(a.kind==='water'){water(c,a.x,a.y,r,Math.atan2(a.vy,a.vx)+Math.PI/2,m.color,m.light);}
 else if(a.kind==='star'){star(c,a.x,a.y,r*1.1,a.spin,'#fff0a3','#ac78ef');circle(c,a.x-3,a.y-3,2,'#fff');}
 else if(a.kind==='seed'){circle(c,a.x,a.y,r,'#cbe67f');leaf(c,a.x,a.y,r*1.3,a.spin,'#77b74b');}
 else if(a.kind==='candy'){candy(c,a.x,a.y,r,a.spin,m.color);}
 else circle(c,a.x,a.y,r,m.color);
 c.restore();}
function drawZone(c,z,t){const m=MAGIC[z.el],x=z.x,y=z.y,w=z.w,h=z.h,age=z.age,p=clamp(z.life/.28,0,1),d=z.vx<0?-1:1;c.save();c.globalAlpha=p;
 if(['pillar','tornado','dash'].includes(z.kind)){
   glow(c,x,y-h*.35,w*.85,m.color);if(z.kind==='tornado'){for(let i=0;i<7;i++){let yy=y-i*h/7,r=w*(.20+i*.048),a=age*8+i;ellipse(c,x+Math.sin(a)*r*.16,yy,r,12+i*2,i%2?'#ffbc50b0':'#ff653f99');c.strokeStyle=i%2?'#ffde82':'#ff713a';c.lineWidth=4;c.beginPath();c.ellipse(x,yy,r,8+i,0,a,a+Math.PI*1.35);c.stroke();}for(let i=0;i<4;i++)flame(c,x+Math.sin(age*7+i*2)*w*.35,y-40-i*38,17,m.color,m.light,age);}
   else{for(let i=0;i<6;i++){let xx=x+((i%3)-1)*w*.26,yy=y-22-Math.floor(i/3)*h*.34;flame(c,xx,yy,26+9*Math.sin(age*12+i),m.color,m.light,age);}}
 }else if(z.kind==='wave'||z.kind==='dragon'){
   c.save();c.translate(x,y);c.scale(d,1);const grad=c.createLinearGradient(0,-h,0,0);grad.addColorStop(0,'#d9fdff');grad.addColorStop(.42,'#46d3f2');grad.addColorStop(1,'#3388c4a0');c.fillStyle=grad;c.beginPath();c.moveTo(-w*.65,0);c.quadraticCurveTo(-w*.5,-h*.15,-w*.16,-h*.44);c.bezierCurveTo(w*.03,-h*1.05,w*.63,-h*.88,w*.53,-h*.38);c.quadraticCurveTo(w*.29,-h*.67,w*.13,-h*.36);c.quadraticCurveTo(w*.45,-h*.12,w*.65,0);c.closePath();c.fill();c.strokeStyle='#e7fcff';c.lineWidth=6;c.beginPath();c.moveTo(-w*.15,-h*.44);c.bezierCurveTo(w*.03,-h*1.04,w*.63,-h*.88,w*.53,-h*.38);c.stroke();if(z.kind==='dragon'){circle(c,w*.36,-h*.64,8,'#245d91');circle(c,w*.38,-h*.66,3,'#fff');c.strokeStyle='#c7fbff';c.lineWidth=4;c.beginPath();c.moveTo(w*.14,-h*.76);c.lineTo(w*.04,-h*.98);c.moveTo(w*.26,-h*.74);c.lineTo(w*.36,-h*.91);c.stroke();}for(let i=0;i<6;i++)circle(c,Math.sin(i*9+age*4)*w*.48,-h*.15-(i%3)*20,4+i%3,'#efffffaa');c.restore();
 }else if(z.kind==='vines'||z.kind==='tree'){
   let rise=clamp(age*3,0,1);const hh=h*rise;glow(c,x,y-hh*.42,w*.65,'#96cf58');if(z.kind==='tree'){c.fillStyle='#9c7651';c.beginPath();c.moveTo(x-17,y);c.lineTo(x-11,y-hh*.7);c.lineTo(x+15,y-hh*.72);c.lineTo(x+20,y);c.fill();for(let i=0;i<7;i++){let a=i*TAU/7;ellipse(c,x+Math.cos(a)*w*.24,y-hh*.68+Math.sin(a)*hh*.12,43,31,i%2?'#90bf62':'#599757');circle(c,x+Math.cos(a)*w*.29,y-hh*.68+Math.sin(a)*hh*.15,8,'#f4d3a0');}}
   for(let i=0;i<5;i++){let xx=x+(i-2)*w*.18;c.strokeStyle=i%2?'#78b44c':'#498d53';c.lineWidth=8;c.beginPath();c.moveTo(xx,y);c.bezierCurveTo(xx-25,y-hh*.4,xx+35,y-hh*.65,xx+Math.sin(age*4+i)*10,y-hh*.85);c.stroke();leaf(c,xx+7,y-hh*.3,16,-.7,'#a5d369');leaf(c,xx-4,y-hh*.64,13,-2.3,'#81b554');}
 }else if(z.kind==='cream'||z.kind==='burst'){
   glow(c,x,y-24,w,m.color);let radius=w*(.28+age*1.6);c.strokeStyle=m.light;c.lineWidth=5;c.beginPath();c.ellipse(x,y-22,radius,radius*.72,0,0,TAU);c.stroke();if(z.kind==='cream'){for(let i=0;i<6;i++){let a=i*TAU/6;circle(c,x+Math.cos(a)*radius*.63,y-22+Math.sin(a)*radius*.48,13,'#fff1e6');circle(c,x+Math.cos(a)*radius*.7,y-22+Math.sin(a)*radius*.45,6,'#ec8db3');}}else star(c,x,y-24,radius*.7,age*3,m.light,m.color);}
 c.restore();}
function flower(c,f,images){if(V.draw(c,images,'flower',f.x,f.y+3,72,75,{ay:.98,alpha:clamp(f.life,0,1)})){V.glow(c,f.x,f.y-30,43,'#b4f078',.24);return;}c.strokeStyle='#59964f';c.lineWidth=4;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x,f.y-30);c.stroke();leaf(c,f.x-6,f.y-13,10,-2.2,'#99ca68');for(let i=0;i<6;i++){let a=i*TAU/6;circle(c,f.x+Math.cos(a)*10,f.y-33+Math.sin(a)*10,7,'#ffccdf');}circle(c,f.x,f.y-33,6,'#ffd878');glow(c,f.x,f.y-33,27,'#e7ffab');}
const ashKeys=[
 // source cell, hip anchor, sole baseline, fist socket, glove clipping polygon, sword direction
 {cell:[0,0],hip:320,sole:465,grip:[311,346],hand:[[281,328],[306,312],[331,327],[344,351],[331,366],[307,367],[282,351]],angle:-55,dx:0},
 {cell:[512,0],hip:807,sole:465,grip:[701,239],hand:[[678,215],[704,208],[725,222],[730,249],[713,273],[687,268],[675,244]],angle:-143,dx:-10},
 {cell:[1024,0],hip:1284,sole:464,grip:[1365,165],hand:[[1328,161],[1352,137],[1378,135],[1397,151],[1394,171],[1375,193],[1353,193]],angle:-105,dx:3},
 {cell:[0,512],hip:320,sole:983,grip:[430,828],hand:[[399,804],[424,801],[449,815],[458,833],[450,850],[433,856],[413,843],[393,828]],angle:14,dx:32},
 {cell:[512,512],hip:779,sole:984,grip:[848,903],hand:[[811,880],[833,863],[855,868],[875,889],[876,909],[860,927],[834,922],[816,908]],angle:27,dx:24},
 {cell:[1024,512],hip:1275,sole:986,grip:[1269,868],hand:[[1232,850],[1258,832],[1283,841],[1298,860],[1289,879],[1274,891],[1251,881],[1235,866]],angle:-52,dx:0}
];
const ashHeads=[
 {pivot:[318,227],angle:5,poly:[[155,0],[418,0],[418,219],[402,225],[365,232],[330,225],[305,225],[268,235],[223,235],[185,229],[155,208]]},
 {pivot:[776,218],angle:9,poly:[[610,0],[875,0],[875,205],[859,211],[827,218],[789,214],[757,220],[727,223],[722,214],[708,208],[688,212],[678,228],[650,228],[620,210],[610,190]]},
 {pivot:[1237,211],angle:7,poly:[[1088,0],[1334,0],[1334,123],[1327,126],[1327,161],[1317,177],[1298,198],[1274,208],[1237,213],[1200,230],[1164,239],[1130,235],[1106,217],[1090,196]]},
 {pivot:[333,746],angle:4,poly:[[185,512],[449,512],[449,753],[433,765],[399,765],[367,753],[330,742],[290,739],[242,732],[218,717],[202,702],[185,660]]},
 {pivot:[807,770],angle:0,poly:[]},
 {pivot:[1252,751],angle:5,poly:[[1100,512],[1370,512],[1370,747],[1350,753],[1306,752],[1265,746],[1230,754],[1191,755],[1150,747],[1114,723],[1100,688]]}
];
function ashHeadDraw(ctx,sheet,k,adjust){
 const [cx,cy]=k.cell,head=ashHeads[ashKeys.indexOf(k)];
 const draw=()=>ctx.drawImage(sheet,cx,cy,512,512,0,0,512,512);
 if(!adjust||!head.angle){draw();return;}
 function path(){head.poly.forEach(([x,y],i)=>i?ctx.lineTo(x-cx,y-cy):ctx.moveTo(x-cx,y-cy));ctx.closePath();}
 ctx.save();ctx.beginPath();ctx.rect(0,0,512,512);path();ctx.clip('evenodd');draw();ctx.restore();
 // Keep a narrow existing hair/scarf overlap under the turning head.
 ctx.save();ctx.beginPath();path();ctx.clip();const seam=[211,193,211,716,0,733][ashKeys.indexOf(k)]-cy;
 ctx.beginPath();ctx.rect(0,seam,512,512-seam);ctx.clip();draw();ctx.restore();
 ctx.save();ctx.translate(head.pivot[0]-cx,head.pivot[1]-cy);ctx.rotate(head.angle*Math.PI/180);ctx.translate(cx-head.pivot[0],cy-head.pivot[1]);ctx.beginPath();path();ctx.clip();draw();ctx.restore();
}

// Reuse the approved hand-drawn poses, but change their order and timing so
// the return strike rises and the finisher has a deliberate overhead wind-up.
const ashCombos=[
 null,
 {duration:.30,hit:.11,frames:[[0,0],[.025,1],[.075,2],[.105,3],[.145,4],[.235,5]],trail:[2,3,4]},
 {duration:.30,hit:.10,frames:[[0,4],[.055,3],[.10,2],[.235,5]],trail:[4,3,2]},
 {duration:.38,hit:.17,frames:[[0,2],[.163,3],[.208,4],[.305,5]],trail:[2,3,4]}
];
function ashComboPose(p){
 const combo=Math.max(1,Math.min(3,p.combo||1)),seq=ashCombos[combo],elapsed=clamp(seq.duration-p.melee,0,seq.duration);
 let idx=seq.frames[0][1];for(const f of seq.frames)if(elapsed+1e-8>=f[0])idx=f[1];
 if(p.comboQueued&&idx===5)idx=combo===1?4:combo===2?2:5;
 const power=combo===3?Math.max(0,1-Math.abs(elapsed-.20)/.14):0;
 return {combo,seq,elapsed,idx,power};
}
function drawAshTrail(c,pose,weapon,s){
 const {seq,elapsed,combo}=pose,age=elapsed-seq.hit;
 if(age<-.018||age>.12)return;
 const opacity=clamp(1-Math.max(0,age)/.12,0,1)*.65;
 const n=weapon?105:26,inner=weapon?75:16,angles=seq.trail.map(i=>ashKeys[i]);
 // Interpolate the actual tip arc between the drawn hand positions.
 const points=[];for(let j=0;j<angles.length-1;j++){const a=angles[j],b=angles[j+1];for(let k=0;k<=6;k++){
  const t=k/6,q=a.angle+(b.angle-a.angle)*t,rad=q*Math.PI/180;
  const x=(a.grip[0]-a.hip)*s+(b.grip[0]-b.hip-a.grip[0]+a.hip)*s*t+(a.dx+(b.dx-a.dx)*t)*.58;
  const y=(a.grip[1]-a.sole)*s+(b.grip[1]-b.sole-a.grip[1]+a.sole)*s*t;
  points.push({x,y,rad});
 }}
 const count=Math.max(3,Math.ceil(points.length*clamp((age+.04)/.075,.18,1))),part=points.slice(0,count);
 c.save();c.globalAlpha*=opacity*(weapon?1:.48);c.fillStyle=weapon?'#fff1bd':'#f7e4d2';c.beginPath();
 for(let i=0;i<part.length;i++){const q=part[i],r=n*(combo===3?1.10:1);const x=q.x+Math.cos(q.rad)*r,y=q.y+Math.sin(q.rad)*r;i?c.lineTo(x,y):c.moveTo(x,y);}
 for(let i=part.length-1;i>=0;i--){const q=part[i],r=n-(n-inner)*Math.sin(Math.PI*i/Math.max(1,part.length-1));c.lineTo(q.x+Math.cos(q.rad)*r,q.y+Math.sin(q.rad)*r);}
 c.closePath();c.fill();c.restore();
}
function drawAshSlash(c,sheet,weapon,p,x,y,rigScale){
 const pose=ashComboPose(p),{idx,combo,power}=pose;
 // The illustrated attack frames have a larger native body than the walk rig.
 // Calibrate to the standing rig's proportions, anchored at the soles.
 const k=ashKeys[idx],cx=k.cell[0],cy=k.cell[1],s=rigScale*(.40/.46);
 c.save();c.translate(x,y);c.scale(p.meleeDir||p.dir,1);
 drawAshTrail(c,pose,weapon,s);
 c.translate(k.dx*.58+power*11-(k.hip-cx)*s,-(k.sole-cy)*s);c.scale(s,s);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 ashHeadDraw(c,sheet,k,true);
 if(weapon){
  const h=220*.44/.46*rigScale/s,w=h*(weapon.naturalWidth||weapon.width)/(weapon.naturalHeight||weapon.height);
  c.save();c.translate(k.grip[0]-cx,k.grip[1]-cy);c.rotate((k.angle+48)*Math.PI/180);
  c.drawImage(weapon,-w*.235,-h*.79,w,h);c.restore();
  c.save();c.beginPath();k.hand.forEach(([hx,hy],i)=>i?c.lineTo(hx-cx,hy-cy):c.moveTo(hx-cx,hy-cy));c.closePath();c.clip();
  c.drawImage(sheet,cx,cy,512,512,0,0,512,512);c.restore();
 }
 c.restore();
}

function hero(c,g,rigs,R,images){
 const p=g.player,m=MAGIC[g.selected],y=p.y+(g.parkour?0:p.lane||0),x=p.x,sz=.46;
 const motion=g.selected===0&&p.grounded&&!p.melee&&!p.pose&&!p.hurt&&!p.dash&&!p.flight&&!p.landPose?p.motion:null;
 const jumping=!(p.melee>0)&&!(p.pose>0)&&!(p.hurt>0)&&!(p.dash>0)&&!(p.flight>0)&&(!p.grounded||p.landPose>0);
 ellipse(c,x,p.grounded?y:groundAt(x),26,5,'#45382d55');
 if(p.flight>0&&p.flightKind==='bubble'&&!V.draw(c,images,'bubble',x,y-66,183,183,{alpha:.92})){ let r=81,cy=y-68;glow(c,x,cy,95,'#4cbdeb');const gr=c.createRadialGradient(x-25,cy-32,12,x,cy,r);gr.addColorStop(0,'#e7ffff19');gr.addColorStop(.8,'#75daed25');gr.addColorStop(1,'#74dfe685');circle(c,x,cy,r,gr);c.strokeStyle='#d7fbff';c.lineWidth=3;c.beginPath();c.arc(x,cy,r,0,TAU);c.stroke();ellipse(c,x-37,cy-42,17,7,'#ffffff95');}
 if(p.flight>0&&p.flightKind==='broom'&&!V.draw(c,images,'broom',x,y+7,174,50,{flip:p.dir<0})){ c.strokeStyle='#a87747';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x-p.dir*72,y+6);c.lineTo(x+p.dir*62,y-2);c.stroke();c.fillStyle='#e5bd6a';c.beginPath();c.moveTo(x-p.dir*48,y+5);c.lineTo(x-p.dir*86,y-7);c.lineTo(x-p.dir*87,y+19);c.closePath();c.fill();}
 c.save();if(!(p.melee>0)&&!(p.pose>0)&&!(p.hurt>0)){const land=!jumping&&p.landPose>0?Math.sin(Math.PI*Math.min(1,p.landPose/.18)):0,air=!jumping&&!p.grounded?Math.min(1,Math.abs(p.vy)/595):0,stop=!motion&&g.selected!==0&&p.stopPose>0?Math.min(1,p.stopPose/.13):0;c.translate(x,y);c.rotate(-p.dir*stop*.045);c.scale(1+land*.045-air*.025,1-land*.065+air*.04);c.translate(-x,-y);}if(!jumping&&p.grounded&&p.mode!=='idle'&&g.selected!==0&&!(p.melee>0)&&!(p.pose>0)&&!(p.hurt>0)&&!(p.dash>0)){const hop=(p.mode==='run'?5:2.5)*Math.abs(Math.sin(p.phase*Math.PI*2))*Math.min(1,Math.abs(p.vx)/120);c.translate(0,-hop);}if(p.hurt>0){c.translate(x,y);c.rotate(-p.dir*.22*Math.min(1,p.hurt/.12));c.translate(-x,-y);}if(p.inv>0&&Math.floor(p.inv*12)%2)c.globalAlpha=.52;
 const ashSheet=images?.ash_slash;
 const ashAttack=g.selected===0&&p.melee>0&&ashSheet&&ashSheet.width===1536&&ashSheet.height===1024;
 if(ashAttack){
  drawAshSlash(c,ashSheet,g.rpg?.weapon?images?.['weapon_'+g.rpg.weapon]:null,p,x,y,sz);
 }else if(rigs&&rigs[g.selected])R.draw(c,rigs[g.selected],{x,y,scale:sz,idleTime:g.selected===0&&p.grounded?g.t:undefined,dir:motion?.dir||p.dir,speed:p.laneWalking?p.dir*95:p.vx,motion,airborne:!p.grounded,jump:jumping?{airborne:!p.grounded,vy:p.vy,land:p.landPose,landSpeed:p.landSpeed}:null,mode:p.grounded?p.mode:jumping?'idle':'run',phase:p.grounded?p.phase:(p.vy<0?.18:.62),attack:p.melee>0?1-p.melee/M.meleeTiming(g).duration:null,cast:p.pose>0||!!g.pending,weapon:g.rpg?.weapon?images?.['weapon_'+g.rpg.weapon]:null});else{circle(c,x,y-90,31,m.color);rr(c,x-20,y-68,40,68,6);c.fill();}
 c.restore();
 if(!ashAttack&&p.melee>0&&p.melee<.28&&p.melee>.12){c.save();c.translate(x,y-55);c.scale(p.dir,1);c.globalAlpha=Math.sin((p.melee-.12)/.16*Math.PI)*.8;c.strokeStyle=g.rpg?.weapon?'#fff4cd':'#e9dfc7';c.lineWidth=g.rpg?.weapon?7:3;c.beginPath();c.ellipse(20,0,g.rpg?.weapon?78:48,53,-.35,-1.3,1.05);c.stroke();c.restore();}
 if(g.pending&&!V.hand(c,g,images)){glow(c,x+p.dir*35,y-67,39,m.color);circle(c,x+p.dir*35,y-67,10+Math.sin(g.t*17)*4,m.light);for(let i=0;i<5;i++){let a=g.t*9+i*TAU/5;star(c,x+p.dir*35+Math.sin(a)*28,y-67+Math.cos(a)*23,5,a,m.light);}}
 if(p.shield>0&&!V.draw(c,images,'shield',x+p.dir*37,y-59,66,66,{alpha:.96})){ c.save();c.translate(x+p.dir*37,y-59);c.rotate(-p.dir*.12);circle(c,0,0,25,'#e2a965c0');c.strokeStyle='#fff0bc';c.lineWidth=3;c.beginPath();c.arc(0,0,25,0,TAU);c.stroke();for(let i=0;i<6;i++){let a=i*TAU/6;circle(c,Math.cos(a)*13,Math.sin(a)*13,3,'#905d41');}c.restore();}
 if(p.dash>0&&!V.draw(c,images,'fire',x-p.dir*46,y-39,146,85,{flip:p.dir<0,ax:.58})){flame(c,x-p.dir*36,y-44,29,m.color,m.light,g.t);flame(c,x-p.dir*66,y-34,18,m.color,m.light,g.t);}
}
function drawCoin(c,q,now){
 const spin=q.landed?.82+.18*Math.cos(now*4+q.x*.03):.25+.75*Math.abs(Math.cos(q.age*16));
 const bob=q.landed?Math.sin(now*4+q.x*.04)*2:0;
 ellipse(c,q.x,groundAt(q.x),11,3,'#51432b36');
 c.save();c.translate(q.x,q.y+bob);c.scale(spin,1);
 const gold=c.createLinearGradient(-9,-12,10,13);gold.addColorStop(0,'#fff4ad');gold.addColorStop(.38,'#ffd369');gold.addColorStop(1,'#c88b2d');
 circle(c,1,1,13,'#9e6328');circle(c,0,-1,12,gold);c.strokeStyle='#926125';c.lineWidth=1.5;c.stroke();
 circle(c,0,-1,8,'#f3bb48');c.strokeStyle='#fff0a0';c.lineWidth=1;c.stroke();
 star(c,0,-1,5,0,'#fff4b4','#bd862e');c.restore();
 if(Math.sin(now*5+q.x*.13)>.8)star(c,q.x+9,q.y-11+bob,4,0,'#fff8ce');
}
function forestDetails(c,g,vw,images){
 for(let i=0;i<25;i++){const x=(i*131+Math.sin(i*5.1)*36)%W,y=90+(i*91)%300;if(x<g.cam-30||x>g.cam+vw+30)continue;let cy=y+Math.sin(g.t*.8+i)*10;circle(c,x+Math.sin(g.t*.6+i)*12,cy,1.5+Math.sin(g.t*1.4+i)*.6,'#fff1b082');}
 for(const s of g.springs||[]){c.save();c.translate(s.x,s.y);const squash=s.cool>.55?.72:1;c.scale(1/squash,squash);ellipse(c,0,0,30,5,'#26382c55');circle(c,0,-12,10,'#f4d9ab');c.fillStyle='#c86858';c.beginPath();c.ellipse(0,-20,29,13,0,Math.PI,TAU);c.lineTo(28,-19);c.quadraticCurveTo(0,-8,-28,-19);c.fill();ellipse(c,0,-25,26,8,'#ed9b82');for(let i=-1;i<=1;i++)circle(c,i*14,-24+Math.abs(i)*2,4,'#fff2c7');c.restore();if(s.cool===0){c.fillStyle='#fff3c4';c.font='bold 15px sans-serif';c.textAlign='center';c.fillText('↑',s.x,s.y-39+Math.sin(g.t*3)*3);}}
 for(const a of g.supplies||[]){if(a.taken)continue;let y=a.y-22+Math.sin(g.t*3+a.id)*4;glow(c,a.x,y,25,a.kind==='hp'?'#c4ee87':'#b8e7ff');if(!V.draw(c,images,'supply_'+a.kind,a.x,y,38,38))star(c,a.x,y,15,g.t*.3,a.kind==='hp'?'#b6ed84':'#a6e1ff');}
 for(const f of g.deathFx||[]){let t=1-f.life/f.max,sz=f.boss?265:94;V.draw(c,images,'enemy_'+f.species,f.x,f.y-25*t,sz*(1+.17*t),sz*(1-.8*t),{ay:.98,alpha:1-t,angle:t*.24*f.dir,flip:f.dir>0});}
}
function render(c,g,vw,H,rigs,R,bg,images){
 c.clearRect(0,0,vw,H);if(g.castFx?.action===2&&images?.sigil){c.fillStyle='rgba(24,26,48,'+Math.min(.19,g.castFx.life*.22)+')';c.fillRect(0,0,vw,H);}c.save();c.translate(-g.cam,0);
 for(let l of g.tempPlatforms)platform(c,l,true,images);if(g.rpg)forestDetails(c,g,vw,images);
 for(let f of g.flowers)flower(c,f,images);
 const behind=!g.parkour&&g.player.lane<-2;
 const drawHero=()=>{c.save();c.translate(0,g.parkour?0:g.player.lane||0);V.castAura(c,g,images);c.restore();hero(c,g,rigs,R,images);};
 if(behind)drawHero();
 for(let t of g.targets)drawTarget(c,t,g.t,images);
 for(let q of g.coins||[])drawCoin(c,q,g.t);
 for(let l of g.clones){c.save();c.globalAlpha=clamp(l.life,0,.63);glow(c,l.x,l.y-60,58,'#f3bc59');V.draw(c,images,'sigil',l.x,l.y-60,120,120,{angle:g.t,alpha:.73});if(rigs&&rigs[2])R.draw(c,rigs[2],{x:l.x,y:l.y,scale:.44,dir:l.dir,phase:g.t,mode:'idle',cast:true});c.restore();}
 for(let z of g.zones)if(z.delay<=0&&!V.zone(c,z,g.t,images))drawZone(c,z,g.t);
 if(!behind)drawHero();
 for(let a of g.projectiles)if(a.delay<=0&&!V.project(c,a,g,images))project(c,a,g);
 for(let h of g.impacts||[])V.impact(c,h,images);
 for(let a of g.particles){c.save();c.globalAlpha=clamp(a.life/.38,0,1);if(a.kind==='leaf')leaf(c,a.x,a.y,a.r*1.5,a.spin,a.color);else if(a.kind==='candy')candy(c,a.x,a.y,a.r,a.spin,a.color);else star(c,a.x,a.y,a.r*1.1,a.spin,a.color);c.restore();}
 for(let a of g.texts){c.save();c.globalAlpha=clamp(a.life/.25,0,1);c.font='800 21px sans-serif';c.textAlign='center';c.strokeStyle='#544339';c.lineWidth=4;c.strokeText(a.s,a.x,a.y);c.fillStyle=a.color;c.fillText(a.s,a.x,a.y);c.restore();}
 c.restore();if(g.flash>0){c.globalAlpha=g.flash*.77;c.fillStyle=g.flashColor;c.fillRect(0,0,vw,H);c.globalAlpha=1;}
}
const api={render,ashComboPose};
if(typeof module!=='undefined')module.exports=api;else root.MagicArt=api;
})(typeof globalThis!=='undefined'?globalThis:this);

