"use strict";
/* ================= resize / draw helpers ================= */
function resize(){
  var r = canvas.parentElement.getBoundingClientRect();
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(320, r.width); H = Math.max(260, r.height);
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
}
window.addEventListener("resize", resize);

function rr(x,y,w,h,r){
  r = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
function star(x,y,r,color){
  ctx.fillStyle = color; ctx.beginPath();
  for(var i=0;i<10;i++){
    var ang = -Math.PI/2 + i*Math.PI/5, rad = i%2 ? r*0.45 : r;
    var px = x + Math.cos(ang)*rad, py = y + Math.sin(ang)*rad;
    if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.stroke();
}
function heart(x,y,s,color){
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y + s*0.9);
  ctx.bezierCurveTo(x - s*1.3, y, x - s*0.7, y - s*1.1, x, y - s*0.35);
  ctx.bezierCurveTo(x + s*0.7, y - s*1.1, x + s*1.3, y, x, y + s*0.9);
  ctx.fill();
}
function signPlate(x, y, text, bg, fontPx){
  ctx.font = "800 " + (fontPx||21) + "px 'M PLUS Rounded 1c', sans-serif";
  var w = ctx.measureText(text).width + 34;
  if(bg){ ctx.fillStyle = bg; rr(x-w/2, y-19, w, 38, 12); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y+1);
  return w;
}
function cloud(x,y,s){
  ctx.beginPath();
  ctx.arc(x,y,26*s,0,Math.PI*2); ctx.arc(x+30*s,y+4*s,20*s,0,Math.PI*2);
  ctx.arc(x-30*s,y+6*s,19*s,0,Math.PI*2); ctx.arc(x+4*s,y-12*s,20*s,0,Math.PI*2);
  ctx.fill();
}
function drawTree(x, gy, s){
  if(travelArt && travelFacade("tree",x-67*s,gy-126*s,134*s,126*s,false))return;
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(x-5*s, gy-52*s, 10*s, 52*s);
  ctx.fillStyle = "#4fae4a";
  ctx.beginPath();
  ctx.arc(x, gy-86*s, 36*s, 0, Math.PI*2);
  ctx.arc(x-30*s, gy-62*s, 26*s, 0, Math.PI*2);
  ctx.arc(x+30*s, gy-62*s, 26*s, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = "#63c25c";
  ctx.beginPath(); ctx.arc(x-12*s, gy-96*s, 20*s, 0, Math.PI*2); ctx.fill();
}

/* ---- あられ (pointy ears) & ぽんず (floppy ears): white dogs ---- */
var travelArt = {};
Object.entries({"kid1": "assets/kid1.webp", "kid2": "assets/kid2.webp", "kididle": "assets/kididle.webp", "arare": "assets/arare.webp", "ponzu": "assets/ponzu.webp", "pigeon": "assets/pigeon.webp", "city": "assets/city.webp"}).forEach(function(pair){ var im = new Image(); im.src=pair[1]; travelArt[pair[0]]=im; });

Object.entries({"station": "assets/station.webp", "shop": "assets/shop.webp", "lift": "assets/lift.webp", "tree": "assets/tree.webp", "bush": "assets/bush.webp", "commuter1": "assets/commuter1.webp", "commuter2": "assets/commuter2.webp"}).forEach(function(pair){var im=new Image();im.src=pair[1];travelArt[pair[0]]=im;});

function travelFacade(name,x,y,w,h,flip){
  var im=travelArt[name];if(!im || !im.naturalWidth)return false;
  ctx.save();ctx.translate(x,y);if(flip){ctx.translate(w,0);ctx.scale(-1,1);}
  ctx.drawImage(im,0,0,w,h);ctx.restore();return true;
}
function paintTravelSprite(name,x,gy,h,face,bob,alpha,tilt){
  var im=travelArt[name];
  if(!im || !im.complete || !im.naturalWidth)return false;
  var w=h*im.naturalWidth/im.naturalHeight;
  ctx.save();ctx.globalAlpha=alpha==null?1:alpha;
  ctx.fillStyle="rgba(47,54,40,.17)";ctx.beginPath();ctx.ellipse(x,gy+2,w*.42,Math.max(3,h*.035),0,0,Math.PI*2);ctx.fill();
  ctx.translate(x,gy-(bob||0));ctx.scale(face||1,1);ctx.rotate(tilt||0);
  ctx.drawImage(im,-w*.5,-h,w,h);ctx.restore();return true;
}
function drawDog(x, gy, s, floppy, face, run, label, collar){
  var bob = run ? Math.abs(Math.sin(timeNow*13 + x*0.05))*7*s : Math.sin(timeNow*3 + x)*1.5*s;
  if(paintTravelSprite(floppy?"ponzu":"arare",x,gy,96*s,face,bob,1,run?Math.sin(timeNow*13+x*.05)*.045:0)){
    if(label){ctx.save();ctx.font="800 15px sans-serif";var lw=ctx.measureText(label).width+18;
      ctx.fillStyle="rgba(255,249,235,.96)";rr(x-lw/2,gy-119*s-bob,lw,24,12);ctx.fill();
      ctx.fillStyle="#534635";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(label,x,gy-107*s-bob);ctx.restore();}
    return;
  }
  var wag = Math.sin(timeNow*10 + x)*0.5;
  ctx.save();
  ctx.translate(x, gy - bob);
  ctx.scale((face||1)*s, s);
  ctx.fillStyle = "rgba(60,80,60,.22)";
  ctx.beginPath(); ctx.ellipse(0, bob/s + 2, 30, 6, 0, 0, Math.PI*2); ctx.fill();
  // tail
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-30,-34);
  ctx.quadraticCurveTo(-46,-48 + wag*8, -42,-62 + wag*10); ctx.stroke();
  ctx.strokeStyle = "rgba(180,190,200,.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-30,-34);
  ctx.quadraticCurveTo(-46,-48 + wag*8, -42,-62 + wag*10); ctx.stroke();
  // legs
  var sw = run ? Math.sin(timeNow*13 + x*0.05)*13 : 0;
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-20,-18); ctx.lineTo(-20+sw,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20,-18); ctx.lineTo(20-sw,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8,-18); ctx.lineTo(-8-sw,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30,-18); ctx.lineTo(30+sw,-2); ctx.stroke();
  // fluffy body
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.ellipse(2,-36,38,24,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(-24,-44,17,0,Math.PI*2); ctx.arc(24,-46,18,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "rgba(180,190,200,.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(2,-36,38,24,0,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  // head
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(40,-58,21,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(56,-50,13,10,0,0,Math.PI*2); ctx.fill();   // muzzle
  if(floppy){
    ctx.fillStyle = "#f3e2c8";
    ctx.beginPath(); ctx.ellipse(28,-58,9,17,0.35,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(46,-72,8,14,-0.3,0,Math.PI*2); ctx.fill();
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(26,-72); ctx.lineTo(30,-94); ctx.lineTo(40,-76); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(44,-76); ctx.lineTo(54,-94); ctx.lineTo(58,-72); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffc9d6";
    ctx.beginPath(); ctx.moveTo(30,-76); ctx.lineTo(32,-88); ctx.lineTo(37,-77); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(48,-78); ctx.lineTo(53,-88); ctx.lineTo(55,-76); ctx.closePath(); ctx.fill();
  }
  // collar
  ctx.strokeStyle = collar; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(34,-44,15,0.2*Math.PI,0.95*Math.PI); ctx.stroke();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(30,-30,4.5,0,Math.PI*2); ctx.fill();
  // face
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.arc(46,-60,3.4,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(67,-53,4.5,3.6,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#b35c2e"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(58,-44,6,0.1*Math.PI,0.7*Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(255,140,150,.75)";
  ctx.beginPath(); ctx.arc(52,-48,5,0,Math.PI*2); ctx.fill();
  ctx.restore();
  if(label){
    ctx.font = "800 15px 'M PLUS Rounded 1c', sans-serif";
    var w = ctx.measureText(label).width + 18;
    ctx.fillStyle = "rgba(255,255,255,.92)";
    rr(x-w/2, gy-118*s-bob, w, 24, 12); ctx.fill();
    ctx.fillStyle = "#173a4d"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, x, gy-106*s-bob);
  }
}
function drawDogsPair(cx, gy, s, run){
  var t = timeNow;
  var a = run ? Math.sin(t*1.6)*70 : Math.sin(t*1.2)*16;
  var p = run ? Math.sin(t*1.6 + 2.4)*70 : Math.sin(t*1.2 + 2.4)*16;
  drawDog(cx + a - 46, gy, s, false, Math.cos(t*1.6) >= 0 ? 1 : -1, run, "あられ", "#2e9be6");
  drawDog(cx + p + 52, gy, s*0.82, true, Math.cos(t*1.6 + 2.4) >= 0 ? 1 : -1, run, "ぽんず", "#ff5252");
}

/* ---- character ---- */
function drawChar(x, gy, scale, opts){
  opts = opts || {};
  var s = scale || 1;
  var bob = walking && !opts.still ? Math.abs(Math.sin(walkPhase))*5*s : Math.sin(timeNow*2.2)*1.6*s;
  var legSwing = walking && !opts.still ? Math.sin(walkPhase)*16*s : 0;
  var f = opts.face || facing;
  // Contact/stance poses rather than exposed stick joints.
  var stride=walking&&!opts.still, gait=(walkPhase/(Math.PI/2))%4;
  var pose=!stride?"kididle":(gait<1?"kid1":gait<2?"kididle":gait<3?"kid2":"kididle");
  if(paintTravelSprite(pose,x,gy,158*s,f,bob,opts.alpha,stride?Math.sin(walkPhase)*.023:0))return;
  ctx.save();
  if(opts.alpha != null) ctx.globalAlpha = opts.alpha;
  ctx.translate(x, gy - bob);
  ctx.scale(f*s, s);
  ctx.fillStyle = "rgba(60,80,60,.25)";
  ctx.beginPath(); ctx.ellipse(0, bob/s + 2, 26, 7, 0, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#2b4a8f"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4,-46); ctx.lineTo(-4+legSwing,-8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6,-46); ctx.lineTo(6-legSwing,-8); ctx.stroke();
  ctx.fillStyle = "#ff5252";
  rr(-14+legSwing, -12, 22, 10, 5); ctx.fill();
  rr(-4-legSwing, -12, 22, 10, 5); ctx.fill();
  ctx.fillStyle = "#ff8c1a"; rr(-21,-98,44,56,16); ctx.fill();
  ctx.fillStyle = "#ffb020"; rr(-21,-98,44,16,8); ctx.fill();
  ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(14,-88); ctx.lineTo(26 - legSwing*0.7, -56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14,-88); ctx.lineTo(-24 + legSwing*0.5, -58); ctx.stroke();
  ctx.fillStyle = "#f2b183";
  ctx.beginPath(); ctx.arc(26-legSwing*0.7,-54,7,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(-24+legSwing*0.5,-56,7,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(2,-122,25,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#2e9be6";
  ctx.beginPath(); ctx.arc(2,-128,26,Math.PI,0); ctx.closePath(); ctx.fill();
  rr(16,-134,26,9,4); ctx.fill();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(2,-152,6,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.arc(13,-120,3.2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#b35c2e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(13,-110,7,0.15*Math.PI,0.75*Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(255,140,150,.7)";
  ctx.beginPath(); ctx.arc(20,-110,5.5,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
function drawPerson(x, gy, s, shirt, face, ph){
  var sw = Math.sin(timeNow*8 + ph)*10*s;
  if(paintTravelSprite(Math.floor(Math.abs(ph))%2?"commuter1":"commuter2",x,gy,118*s,face,Math.abs(sw)*.12,1,Math.sin(timeNow*5+ph)*.018))return;
  ctx.save(); ctx.translate(x, gy); ctx.scale(face*s, s);
  ctx.strokeStyle = "#445"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0,-42); ctx.lineTo(sw,-4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-42); ctx.lineTo(-sw,-4); ctx.stroke();
  ctx.fillStyle = shirt; rr(-15,-88,30,50,12); ctx.fill();
  ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(10,-80); ctx.lineTo(18-sw*0.6,-50); ctx.stroke();
  ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(2,-104,17,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#4a3525"; ctx.beginPath(); ctx.arc(0,-112,17,Math.PI,0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

