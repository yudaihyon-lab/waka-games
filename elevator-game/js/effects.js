"use strict";
/* ================= confetti / hearts ================= */
function burst(n){
  var colors = ["#ff7a1a","#ffb020","#2e9be6","#39b86a","#e65c9e","#80c241"];
  for(var i=0;i<n;i++){
    confetti.push({
      x: W/2 + (Math.random()-0.5)*W*0.5, y: H*0.32,
      vx: (Math.random()-0.5)*360, vy: -160 - Math.random()*260,
      r: 5 + Math.random()*7, rot: Math.random()*Math.PI,
      vr: (Math.random()-0.5)*10, c: colors[i%colors.length], life: 2.4
    });
  }
}
function drawFx(dt){
  confetti = confetti.filter(function(p){ return p.life > 0; });
  confetti.forEach(function(p){
    p.life -= dt; p.vy += 520*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.c; ctx.fillRect(-p.r/2, -p.r/3, p.r, p.r*0.66);
    ctx.restore();
  });
  heartFx = heartFx.filter(function(p){ return p.life > 0; });
  heartFx.forEach(function(p){
    p.life -= dt; p.y += p.vy*dt;
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.save();ctx.shadowColor="rgba(215,97,125,.38)";ctx.shadowBlur=10;
    heart(p.x,p.y,14,"#e56587");ctx.shadowBlur=0;heart(p.x-3,p.y-4,4.3,"#ffd0d9");ctx.restore();
    ctx.globalAlpha = 1;
  });
}

/* ================= LED sync ================= */
var lastHallLed = "", lastCopLed = "";
function ledHtml(floor, lantern){
  var up = lantern > 0 ? "▲" : '<span class="dim">▲</span>';
  var dn = lantern < 0 ? "▼" : '<span class="dim">▼</span>';
  return dn + " " + Math.round(floor) + " " + up;
}
function syncLeds(){
  if(hallPanel.classList.contains("show")){
    var e = (mode === "wait" || mode === "boarding") ? cur : nearElev;
    if(e){
      var h = ledHtml(e.carFloor, e.lantern);
      if(h !== lastHallLed){ hallLed.innerHTML = h; lastHallLed = h; }
    }
  }
  if(mode === "inside"){
    var c = ledHtml(dispFloor, lampDir);
    if(c !== lastCopLed){ copLed.innerHTML = c; lastCopLed = c; }
  }
}

