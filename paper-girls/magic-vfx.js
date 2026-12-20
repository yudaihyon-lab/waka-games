(function(root){'use strict';
const E=typeof module!=='undefined'?require('./magic-engine.js'):root.MagicTraining;
const {MAGIC}=E,TAU=2*Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const names=['fire','water','fox','star','seed','candy','pillar','tornado','wave','dragon','vines','tree','meteor','starburst','cream','bubble','broom','flower','shield','marshmallow','sigil','foxcub','foxmask','macaron','cupcake','claw','foxspirit','donut','pudding','pastelspark'];
const pastel=new Set(['donut','pudding','candy','cream','shield','pastelspark']);
const load=async loadImg=>Object.fromEntries(await Promise.all(names.map(async k=>[k,await loadImg('assets/magic/'+k+'.webp'+(pastel.has(k)&&typeof module==='undefined'?'?v=pastel2':'')).catch(()=>null)])));
function draw(c,images,key,x,y,w,h,o={}){
 const im=images?.[key];if(!im)return false;
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(!iw||!ih)return false;
 if(!o.stretch){const s=Math.min(w/iw,h/ih);w=iw*s;h=ih*s;}
 c.save();c.translate(x,y);c.rotate(o.angle||0);if(o.flip)c.scale(-1,1);c.globalAlpha*=clamp(o.alpha??1,0,1);
 c.drawImage(im,-w*(o.ax??.5),-h*(o.ay??.5),w,h);c.restore();return true;
}
function glow(c,x,y,r,col,a=.38){
 if(r<=0)return;c.save();c.globalAlpha*=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'c0');g.addColorStop(.36,col+'74');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function mote(c,x,y,r,col,a=1){c.save();c.globalAlpha*=a;c.fillStyle=col;c.beginPath();c.moveTo(x,y-r*1.7);c.quadraticCurveTo(x+r*.15,y-r*.2,x+r,y);c.quadraticCurveTo(x+r*.15,y+r*.2,x,y+r*1.7);c.quadraticCurveTo(x-r*.15,y+r*.2,x-r,y);c.quadraticCurveTo(x-r*.15,y-r*.2,x,y-r*1.7);c.fill();c.restore();}
function softRing(c,x,y,w,h,alpha=1){c.save();c.globalAlpha*=alpha;c.lineWidth=2.5;c.strokeStyle='#f5c0d5';c.beginPath();c.ellipse(x,y,w/2,h/2,0,0,TAU);c.stroke();c.lineWidth=1.4;c.strokeStyle='#fff5e5';c.beginPath();c.ellipse(x,y,w*.44,h*.39,0,0,TAU);c.stroke();c.restore();}
function project(c,a,g,images){
 let key=a.art&&images?.[a.art]?a.art:a.kind;const falling=a.kind==='star'&&a.gravity>0;if(falling)key='meteor';if(!images?.[key])return false;
 const m=MAGIC[a.el],ang=Math.atan2(a.vy,a.vx);
 if(a.kind==='donut'){glow(c,a.x,a.y,49,m.color,.28);draw(c,images,key,a.x,a.y,79,79,{angle:a.spin});for(let i=0;i<4;i++){let r=(g.t*70+i*9)%36;mote(c,a.x-Math.sign(a.vx)*(30+r),a.y+29-r*.28,3,m.light,(1-r/36)*.7);}return true;}
 if(a.kind==='pudding'){const p=clamp((a.y+65)/(a.landY+17),0,1);glow(c,a.x,a.landY-5,95,m.color,.48);softRing(c,a.x,a.landY-4,190,42,.85);c.save();c.globalAlpha=.28;draw(c,images,key,a.x,a.y-34,155,132,{stretch:true});c.restore();draw(c,images,key,a.x,a.y,160*(1-p*.06),135*(1+p*.10));return true;}
 if(a.kind==='phantom'){glow(c,a.x,a.y,43,m.color,.52);draw(c,images,'sigil',a.x,a.y,79,79,{angle:g.t*3,alpha:.32});const flip=a.vx<0,tilt=flip?Math.atan2(-a.vy,-a.vx):ang;draw(c,images,key,a.x,a.y,122,77,{flip,angle:tilt,ax:.65,alpha:.92});return true;}
 const size=a.r*(falling?6.2:6.0),h=a.r*(falling?7:4.2);
 // The illustrated flare is centered slightly behind the hitbox; its leading edge follows the projectile.
 for(let i=a.trail.length-1;i>=1;i--){const p=a.trail[i],t=1-i/(a.trail.length+1),r=a.r*(.14+t*.41);glow(c,p.x,p.y,r*2.5,m.color,.25*t);if(i%2===0)mote(c,p.x+Math.sin(i*2.4+a.spin)*r,p.y+Math.cos(i*3+a.spin)*r,r*.45,m.light,t*.70);}
 glow(c,a.x,a.y,a.r*2.8,m.color,.65);
 if(a.art&&key===a.art){
  const flip=a.vx<0,tilt=clamp(a.vy/Math.max(100,Math.abs(a.vx))*.14,-.22,.22),fox=a.art==='foxcub'||a.art==='foxmask',charge=a.art==='foxmask'||a.art==='cupcake';
  const pulse=1+.055*Math.sin(g.t*(fox?21:15)+a.spin),y=a.y+(fox?Math.sin(g.t*22+a.spin)*2.7:0);
  if(charge)glow(c,a.x,y,a.r*3.6,m.color,.58);
  if(a.art==='foxmask')draw(c,images,'sigil',a.x,y,65,65,{angle:g.t*3.4,alpha:.40});
  const w=a.r*(charge?7.4:6.9)*pulse,hh=a.r*(charge?5.7:5.1)*pulse;
  draw(c,images,key,a.x,y,w,hh,{flip,angle:flip?-tilt:tilt,ax:.69});
  if(charge)for(let i=0;i<5;i++){const angle=g.t*9+i*TAU/5;const rr=a.r*(1.3+(i%2)*.4);mote(c,a.x+Math.cos(angle)*rr,y+Math.sin(angle)*rr,2.8,m.light,.83);}
 }else if(falling){draw(c,images,key,a.x,a.y,size,h,{ay:.79});}
 else if(a.kind==='candy'||a.kind==='seed'){draw(c,images,key,a.x,a.y,size,h,{angle:ang,ax:.73});}
 else draw(c,images,key,a.x,a.y,size,h,{angle:ang,ax:.76});
 for(let i=0;i<3;i++){let k=g.t*11+i*TAU/3;mote(c,a.x+Math.cos(k)*a.r*1.5,a.y+Math.sin(k)*a.r*1.15,2.5,m.light,.8);}
 return true;
}
function zone(c,z,t,images){
 const key=({dash:'fire',burst:'starburst',claw:'claw',puddingSplat:'pudding'})[z.kind]||z.kind;if(!images?.[key])return false;
 const m=MAGIC[z.el],x=z.x,y=z.y,age=z.age,d=z.vx<0?-1:1,fade=clamp(z.life/.24,0,1);
 if(z.kind==='claw'){const p=clamp(age/z.max,0,1),a=Math.sin(Math.PI*Math.min(1,p*1.15));glow(c,x,y-55,67,m.color,.45*a);draw(c,images,key,x,y-55,135*(.85+.22*p),124*(.85+.15*p),{flip:z.dir<0,angle:z.dir*(-.42+.65*p+z.strike*.14),alpha:Math.max(.15,a)});return true;}
 if(z.kind==='puddingSplat'){const p=clamp(age/z.max,0,1),squash=1-.50*Math.exp(-p*6)*Math.cos(p*12),spread=1+.40*Math.exp(-p*5);glow(c,x,y-28,113,m.color,.55*(1-p));draw(c,images,'cream',x,y-20,235*(.6+p*.7),91,{stretch:true,alpha:(1-p)*.84});draw(c,images,key,x,y+3,175*spread,126*squash,{ay:.96,stretch:true,alpha:Math.min(1,(1-p)*2.4)});return true;}
 const burst=z.kind==='burst'||z.kind==='cream';const grow=burst?(.58+clamp(age/.17,0,1)*.75):(.50+.50*(1-Math.pow(1-clamp(age/(z.kind==='tree'||z.kind==='vines'?.38:.20),0,1),3)));
 let ww=z.w*1.60*grow,hh=z.h*1.10*grow;
 if(z.kind==='tornado'){ww=z.w*1.42*grow;hh=z.h*1.18*grow;}
 if(z.kind==='dragon'){ww=z.w*1.48*grow;hh=z.h*1.15*grow;}
 if(z.kind==='tree'){ww=z.w*1.48*grow;hh=z.h*1.13*grow;}
 if(z.kind==='pillar'){ww=z.w*1.80*grow;hh=z.h*1.15*grow;}
 if(z.kind==='dash'){ww=z.w*1.7;hh=z.h*.76;}
 c.save();c.globalAlpha*=fade;
 glow(c,x,y-z.h*.29*grow,z.w*.85*grow,m.color,.37);
 if(burst){
  draw(c,images,key,x,y-40,ww,hh,{angle:Math.sin(age*9)*.07});
  if(z.art==='macaron'||z.art==='cupcake'){
   const big=z.art==='cupcake',p=clamp(age/.32,0,1),n=big?6:4;
   for(let i=0;i<n;i++){const theta=TAU*i/n+age*1.6,r=(12+p*(big?75:45));draw(c,images,'macaron',x+Math.cos(theta)*r,y-45+Math.sin(theta)*r*.72,(big?32:24)*(1-p*.4),(big?26:20)*(1-p*.4),{angle:theta+age*5,alpha:1-p});}
   if(big)draw(c,images,'starburst',x,y-41,ww*.63,hh*.73,{alpha:Math.max(0,1-p*2)*.66});
  }
 }
 else if(z.kind==='dash'){draw(c,images,key,x-d*15,y-44,ww,hh,{flip:d<0,alpha:.8,ax:.58});}
 else {
  const sw=1+.025*Math.sin(age*22),sh=1+.02*Math.cos(age*17);
  if(['tornado','wave','dragon'].includes(z.kind))draw(c,images,key,x-d*15,y+3,ww*1.06,hh*1.04,{ay:.95,flip:d<0,alpha:.20});
  draw(c,images,key,x+Math.sin(age*9)*2,y+4,ww*sw,hh*sh,{ay:.97,flip:d<0});
 }
 // Small layered glitter gives a sense of motion without drawing over the illustration.
 for(let i=0;i<8;i++){let a=i*2.399+age*(z.kind==='tornado'?11:2.8),r=(.22+.05*(i%4))*z.w*grow,by=(i*.137+age*.55)%1;mote(c,x+Math.cos(a)*r,y-hh*(.12+by*.84),2+i%3,m.light,(1-by)*.9);}
 c.restore();return true;
}
function castAura(c,g,images){
 const a=g.castFx;if(!a||!images?.sigil)return;const p=g.player,m=MAGIC[a.el],q=clamp(a.life/a.max,0,1),f=a.charging?1-q:1-q,ultimate=a.action===2;
 const r=ultimate?158:(a.action===1?102:62),size=r*(a.charging?.55+f*.45:.86+f*.14),alpha=a.charging?.35+.5*f:Math.min(1,q*2.6)*.73;
 glow(c,p.x,p.y-66,size*.64,m.color,.48*alpha);
 if(a.el===5){softRing(c,p.x,p.y-3,size*1.18,size*.31,alpha);draw(c,images,'pastelspark',p.x+p.dir*34,p.y-67,55,55,{angle:g.t*.7,alpha:alpha*.58});}
 else {draw(c,images,'sigil',p.x,p.y-62,size,size,{angle:g.t*(ultimate?1.25:.85),alpha});if(ultimate)draw(c,images,'sigil',p.x,p.y-3,184,46,{stretch:true,alpha:.70*q});}
}
function hand(c,g,images){const a=g.castFx;if(!a||!a.charging)return false;const p=g.player,m=MAGIC[a.el],q=clamp(1-a.life/a.max,0,1),k=a.el===2?'foxspirit':a.el===5?'pudding':names[a.el];if(!images?.[k])return false;glow(c,p.x+p.dir*35,p.y-67,40,m.color,.64);draw(c,images,k,p.x+p.dir*35,p.y-67,35+q*36,32+q*30,{flip:p.dir<0,angle:Math.sin(g.t*7)*.2});return true;}
function impact(c,h,images){const m=MAGIC[h.el],q=clamp(h.life/h.max,0,1),p=1-q,s=(h.power>=3?98:68)*(.58+p*.79);glow(c,h.x,h.y,s*.65,m.color,q*.78);
 const key=h.el===5?'pastelspark':'starburst';draw(c,images,key,h.x,h.y,s,s,{angle:p*.4,alpha:q*.75});
 const k=h.art&&images?.[h.art]?h.art:names[h.el];if(h.el!==5)draw(c,images,k,h.x,h.y,s*.83,s*.74,{alpha:q*.38,angle:p*1.8});
 if(h.art==='foxmask')draw(c,images,'sigil',h.x,h.y,s*1.35,s*1.35,{alpha:q*.7,angle:p*1.5});
 for(let i=0;i<5;i++){let a=i*TAU/5+h.x*.01,r=12+p*46;mote(c,h.x+Math.cos(a)*r,h.y+Math.sin(a)*r,2.5,m.light,q);}
}
const api={names,load,draw,project,zone,castAura,hand,impact,glow};
if(typeof module!=='undefined')module.exports=api;else root.MagicVFX=api;
})(typeof globalThis!=='undefined'?globalThis:this);
