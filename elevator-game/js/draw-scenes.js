"use strict";
/* ================= drawing: alley (裏道) ================= */
function drawAlley(){
  var gy = groundY();
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#5a7a9e"); g.addColorStop(0.5,"#a8c4dc"); g.addColorStop(1,"#e8dcc8");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  // close walls both sides, brick + plaster, pipes, AC units, posters
  var rnd = seededRand(station().seed*13 + 3);
  var segs = [];
  var wx = 0;
  while(wx < ALLEY_W){ var w = 240 + rnd()*180; segs.push({x:wx, w:w, h:300+rnd()*160, c:rnd()}); wx += w; }
  segs.forEach(function(sg, i){
    var x = sg.x - camX;
    if(x + sg.w < -40 || x > W+40) return;
    var bh = Math.min(sg.h, gy - 16), by = gy - bh;
    ctx.fillStyle = ["#c9a888","#b88a72","#d8c4a8","#a89890"][i%4];
    ctx.fillRect(x, by, sg.w, bh);
    ctx.strokeStyle = "rgba(90,70,50,.35)"; ctx.lineWidth = 2;
    for(var ly=by+22; ly<gy-8; ly+=24){ ctx.beginPath(); ctx.moveTo(x,ly); ctx.lineTo(x+sg.w,ly); ctx.stroke(); }
    for(var wy2=by+30; wy2<gy-130; wy2+=74){
      ctx.fillStyle = "#ffe9b0"; rr(x+30, wy2, 52, 62, 5); ctx.fill();
      ctx.strokeStyle = "#6a5a48"; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x+56, wy2); ctx.lineTo(x+56, wy2+62); ctx.stroke();
      ctx.fillStyle = "#d7dee2"; rr(x+96, wy2+34, 44, 34, 5); ctx.fill();   // AC unit
      ctx.strokeStyle = "#8d9aa2"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x+118, wy2+51, 11, 0, Math.PI*2); ctx.stroke();
    }
    // pipe
    ctx.fillStyle = "#7a8a94"; ctx.fillRect(x + sg.w - 26, by, 11, bh);
    ctx.fillStyle = "#5a6a75"; ctx.fillRect(x + sg.w - 26, gy-60, 30, 11);
    // poster
    ctx.save();
    ctx.translate(x + sg.w*0.55, gy-128); ctx.rotate((i%3-1)*0.06);
    ctx.fillStyle = ["#fff","#ffe9f3","#eaf7ff"][i%3]; ctx.fillRect(-30,-42,60,84);
    ctx.fillStyle = ["#e65c5c","#2e9be6","#39b86a"][i%3];
    ctx.font = "800 17px 'M PLUS Rounded 1c',sans-serif"; ctx.textAlign = "center";
    ctx.fillText(["まつり","セール","ライブ"][i%3], 0, -14);
    star(0, 16, 13, "#ffb020");
    ctx.restore();
  });
  // string lanterns overhead
  for(var lx = 120; lx < ALLEY_W; lx += 300){
    var x0 = lx - camX, x1 = lx + 300 - camX;
    if(x1 < -40 || x0 > W+40) continue;
    ctx.strokeStyle = "rgba(60,45,35,.8)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x0, 66);
    ctx.quadraticCurveTo((x0+x1)/2, 118, x1, 66); ctx.stroke();
    for(var li=1; li<6; li++){
      var t = li/6;
      var px3 = lerp(x0, x1, t), py3 = 66 + Math.sin(t*Math.PI)*38;
      ctx.fillStyle = ["#ff8a5c","#ffd94d","#ff8fb2","#7ad6a8","#8ac6ff"][li%5];
      ctx.beginPath(); ctx.ellipse(px3, py3+16, 13, 16, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,220,.5)";
      ctx.beginPath(); ctx.ellipse(px3, py3+16, 20, 23, 0, 0, Math.PI*2); ctx.fill();
    }
  }
  // stone pavement
  ctx.fillStyle = "#b8a890"; ctx.fillRect(0, gy-6, W, H-gy+6);
  ctx.strokeStyle = "rgba(120,100,75,.55)"; ctx.lineWidth = 2.5;
  var off = -(camX % 92);
  for(var sx2=off; sx2<W; sx2+=92){
    ctx.beginPath(); ctx.moveTo(sx2, gy-6); ctx.lineTo(sx2-16, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, gy+22); ctx.lineTo(W, gy+22); ctx.stroke();
  // crates, barrels, plants, cat
  [[420,"crate"],[560,"barrel"],[1040,"crate"],[1310,"plant"]].forEach(function(p){
    var x = p[0] - camX;
    if(x < -90 || x > W+90) return;
    if(p[1] === "crate"){
      ctx.fillStyle = "#c98a54"; ctx.fillRect(x-30, gy-46, 60, 46); ctx.fillRect(x-22, gy-86, 46, 40);
      ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 3;
      ctx.strokeRect(x-30, gy-46, 60, 46); ctx.strokeRect(x-22, gy-86, 46, 40);
      ctx.beginPath(); ctx.moveTo(x-30,gy-46); ctx.lineTo(x+30,gy); ctx.moveTo(x+30,gy-46); ctx.lineTo(x-30,gy); ctx.stroke();
    } else if(p[1] === "barrel"){
      ctx.fillStyle = "#5c8ab8"; rr(x-24, gy-66, 48, 66, 9); ctx.fill();
      ctx.fillStyle = "#3a6a96"; ctx.fillRect(x-24, gy-48, 48, 7); ctx.fillRect(x-24, gy-24, 48, 7);
    } else {
      ctx.fillStyle = "#c95c48"; ctx.beginPath();
      ctx.moveTo(x-22, gy-34); ctx.lineTo(x+22, gy-34); ctx.lineTo(x+15, gy); ctx.lineTo(x-15, gy); ctx.closePath(); ctx.fill();
      drawTree(x, gy-30, 0.55);
    }
  });
  var catX = 920 - camX;
  if(catX > -70 && catX < W+70){
    ctx.fillStyle = "#f2a65c";
    ctx.beginPath(); ctx.ellipse(catX, gy-66, 26, 15, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(catX+24, gy-76, 13, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(catX+15,gy-86); ctx.lineTo(catX+18,gy-100); ctx.lineTo(catX+25,gy-87); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(catX+27,gy-87); ctx.lineTo(catX+34,gy-100); ctx.lineTo(catX+36,gy-85); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#f2a65c"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(catX-24, gy-70);
    ctx.quadraticCurveTo(catX-44, gy-86 + Math.sin(timeNow*2.4)*6, catX-40, gy-104); ctx.stroke();
    ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(catX+29, gy-77, 2.2, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 13px 'M PLUS Rounded 1c',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("ねこ", catX, gy-112);
  }
  // exit arch back to street
  var ex = 190 - camX;
  if(ex > -220 && ex < W+220){
    ctx.fillStyle = "#6a4a3a"; rr(ex-86, gy-226, 172, 226, 10); ctx.fill();
    ctx.fillStyle = "#bfe6f7"; rr(ex-58, gy-192, 116, 192, 52); ctx.fill();
    signPlate(ex, gy-244, "おもて通りへ", "#12a150", 19);
  }
  signPlate(760 - camX, 128, station().name + "の うらみち", "#c94f38", 20);
}

/* ================= drawing: elevator shaft + indicator ================= */
function drawIndicator(cx, cy, floor, lantern, flash, scale){
  var w = 104*scale, h = 34*scale;
  ctx.fillStyle = "#14181c"; rr(cx-w/2, cy-h/2, w, h, 9*scale); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  var flashOn = flash > 0 && Math.sin(timeNow*14) > -0.2;
  ctx.font = "800 " + Math.round(19*scale) + "px 'M PLUS Rounded 1c', sans-serif";
  ctx.fillStyle = (lantern < 0 || flashOn) ? "#ffb020" : "rgba(255,176,32,.16)";
  if(lantern < 0 || flashOn){ ctx.shadowColor = "rgba(255,176,32,.9)"; ctx.shadowBlur = 9; }
  ctx.fillText("▼", cx-w/2+17*scale, cy+1);
  ctx.shadowBlur = 0;
  ctx.fillStyle = (lantern > 0 || flashOn) ? "#7dff9a" : "rgba(125,255,154,.16)";
  if(lantern > 0 || flashOn){ ctx.shadowColor = "rgba(125,255,154,.9)"; ctx.shadowBlur = 9; }
  ctx.fillText("▲", cx+w/2-17*scale, cy+1);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffb020";
  ctx.shadowColor = "rgba(255,150,0,.85)"; ctx.shadowBlur = 8;
  ctx.font = "700 " + Math.round(25*scale) + "px 'Courier New', monospace";
  ctx.fillText(String(Math.round(floor)), cx, cy+2);
  ctx.shadowBlur = 0;
}
function drawShaft(e){
  var gy = groundY(), x = e.x - camX;
  if(x < -320 || x > W + 320) return;
  var sw = e.kind === "wide" ? 158 : 130;
  var sh = Math.min(gy - 74, e.alley ? 240 : 300);
  var sx = x - sw/2, sy = gy - sh;
  // building behind (street) / wall frame (alley)
  if(!e.alley && travelFacade("lift",sx-55,sy-26,sw+110,sh+26,false)){
    // Illustrated building shell. Live lift car, doors, LED and signs drawn below.
  } else if(!e.alley){
    ctx.fillStyle = "#fdf6ea"; rr(sx-64, sy-26, sw+128, sh+26, 14); ctx.fill();
    ctx.strokeStyle = "rgba(90,120,140,.3)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = e.color; rr(sx-64, sy-26, sw+128, 42, 14); ctx.fill();
    ctx.fillRect(sx-64, sy+2, sw+128, 14);
    for(var wy=sy+34; wy<gy-150; wy+=48){
      ctx.fillStyle = "#bfe6f7";
      rr(sx-50, wy, 34, 30, 5); ctx.fill();
      rr(sx+sw+16, wy, 34, 30, 5); ctx.fill();
    }
  }
  ctx.fillStyle = e.dark; rr(sx-8, sy-8, sw+16, sh+8, 16); ctx.fill();
  ctx.fillStyle = e.kind === "glass" ? "rgba(190,235,255,.88)" : "#f4ead8";
  rr(sx, sy, sw, sh, 10); ctx.fill();
  if(e.kind === "glass"){
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3;
    for(var i=1;i<4;i++){ ctx.beginPath(); ctx.moveTo(sx, sy+sh*i/4); ctx.lineTo(sx+sw, sy+sh*i/4); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.moveTo(sx+16, sy+sh); ctx.lineTo(sx+58, sy); ctx.lineTo(sx+84, sy); ctx.lineTo(sx+42, sy+sh); ctx.closePath(); ctx.fill();
    // car visible through glass, moving with carFloor
    var carY = gy - 40 - (e.carFloor-1)/Math.max(1,e.max-1) * (sh-170);
    ctx.fillStyle = "rgba(255,170,60,.85)"; rr(sx+18, carY-52, sw-36, 56, 8); ctx.fill();
    ctx.fillStyle = "#fff6dd"; rr(sx+26, carY-44, sw-52, 34, 6); ctx.fill();
  }
  if(e.kind === "gold"){
    for(var s2=0;s2<8;s2++)
      star(sx + 14 + ((s2*47) % (sw-28)), sy + 20 + ((s2*61) % Math.max(40,sh-150)), 7, "#ffcf3f");
  }
  if(e.kind === "wood"){
    ctx.strokeStyle = "rgba(160,110,60,.45)"; ctx.lineWidth = 3;
    for(var wx2=sx+18; wx2<sx+sw-6; wx2+=20){ ctx.beginPath(); ctx.moveTo(wx2, sy+6); ctx.lineTo(wx2, sy+sh-6); ctx.stroke(); }
  }
  /* doorway */
  var cabH = 136, cabY = gy - cabH;
  var dx = sx + 12, dw = sw - 24;
  ctx.fillStyle = "#3c4a54"; rr(dx-6, cabY-6, dw+12, cabH+6, 8); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.rect(dx, cabY, dw, cabH); ctx.clip();
  var ig = ctx.createLinearGradient(0, cabY, 0, gy);
  ig.addColorStop(0, "#fff6dd"); ig.addColorStop(1, "#f3dfba");
  ctx.fillStyle = ig; ctx.fillRect(dx, cabY, dw, cabH);
  ctx.fillStyle = e.color; ctx.fillRect(dx, cabY, dw, 12);
  ctx.fillStyle = "rgba(255,255,255,.95)"; rr(dx+dw*0.25, cabY+3, dw*0.5, 6, 3); ctx.fill();
  ctx.strokeStyle = "#b08968"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(dx+8, cabY+cabH*0.55); ctx.lineTo(dx+dw-8, cabY+cabH*0.55); ctx.stroke();
  ctx.fillStyle = "#d9c39a"; ctx.fillRect(dx, gy-10, dw, 10);
  var openPx = (dw/2) * e.hallDoor;
  var grad = ctx.createLinearGradient(dx,0,dx+dw,0);
  grad.addColorStop(0,"#aebfc7"); grad.addColorStop(0.5,"#eef4f6"); grad.addColorStop(1,"#a4b6bf");
  ctx.fillStyle = grad;
  ctx.fillRect(dx - openPx, cabY, dw/2, cabH);
  ctx.fillRect(dx + dw/2 + openPx, cabY, dw/2, cabH);
  ctx.strokeStyle = "rgba(110,135,150,.35)"; ctx.lineWidth = 1.5;
  for(var bl=6; bl<dw/2; bl+=9){
    ctx.beginPath(); ctx.moveTo(dx-openPx+bl, cabY+4); ctx.lineTo(dx-openPx+bl, gy-4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx+dw/2+openPx+bl, cabY+4); ctx.lineTo(dx+dw/2+openPx+bl, gy-4); ctx.stroke();
  }
  ctx.fillStyle = "#7e939f";
  ctx.fillRect(dx + dw/2 - openPx - 2, cabY, 3, cabH);
  ctx.fillRect(dx + dw/2 + openPx - 1, cabY, 3, cabH);
  if(e.kind === "glass"){
    ctx.fillStyle = "rgba(170,225,250,.6)";
    rr(dx+14-openPx, cabY+22, dw/2-28, cabH-58, 8); ctx.fill();
    rr(dx+dw/2+14+openPx, cabY+22, dw/2-28, cabH-58, 8); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "#8fa5b0"; ctx.fillRect(dx-6, gy-4, dw+12, 5);
  drawIndicator(x, cabY - 30, e.carFloor, e.lantern, e.lanternFlash, 1);
  signPlate(x, sy - (e.alley ? 30 : 52), e.name + " " + e.max + "かい", e.color, 19);
  if(!e.alley && visited[e.station]) star(sx+sw+30, sy-52, 15, "#ffb020");
  if(nearElev === e && mode === "walk"){
    var bob = Math.sin(timeNow*5)*7;
    ctx.fillStyle = "#ff7a1a";
    ctx.beginPath();
    ctx.moveTo(x-20, sy-96+bob); ctx.lineTo(x+20, sy-96+bob); ctx.lineTo(x, sy-68+bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke();
  }
}

/* ================= drawing: views through cabin doors ================= */
function floorViewKind(e, floor){
  if(floor >= e.max) return e.alley ? "dogs" : station().topView;
  return VIEW_KINDS[(floor + e.seed) % VIEW_KINDS.length];
}
function drawView(kind, x, y, w, h, floor, max){
  if(w < 320 && !drawView._scaled){
    // design views at 400px wide; scale down for narrow cabins
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w/400, w/400);
    drawView._scaled = true;
    drawView(kind, 0, 0, 400, h*400/w, floor, max);
    drawView._scaled = false;
    ctx.restore();
    return;
  }
  ctx.save();
  rr(x,y,w,h,6); ctx.clip();
  var t = max > 1 ? (floor-1)/(max-1) : 0;
  if(floor <= 1){
    var g0 = ctx.createLinearGradient(0,y,0,y+h);
    g0.addColorStop(0,"#8fd4f5"); g0.addColorStop(1,"#e8f9ff");
    ctx.fillStyle = g0; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x+w-56, y+52, 25, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.9)"; cloud(x+76, y+56, 0.7);
    ctx.fillStyle = "rgba(150,195,220,.7)";
    ctx.fillRect(x+18, y+h-210, 84, 130); ctx.fillRect(x+w-108, y+h-240, 90, 160);
    drawTree(x+w*0.3, y+h-58, 1.0); drawTree(x+w*0.74, y+h-52, 0.85);
    ctx.fillStyle = "#9ad67e"; ctx.fillRect(x, y+h-72, w, 16);
    ctx.fillStyle = "#f2d8a7"; ctx.fillRect(x, y+h-56, w, 56);
    signPlate(x+w/2, y+44, "でぐち", "#12a150");
    ctx.restore(); return;
  }
  if(kind === "city" || kind === "garden" || kind === "train"){
    var g = ctx.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,"#8fd4f5"); g.addColorStop(1,"#e8f9ff");
    ctx.fillStyle = g; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x+w-52, y+48, 24, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.9)"; cloud(x+70, y+52, 0.7); cloud(x+w*0.55, y+36, 0.55);
  }
  if(kind === "dogs"){
    ctx.fillStyle = "#fff3e0"; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = "#ffd9a0"; ctx.fillRect(x, y+h-64, w, 64);
    ctx.fillStyle = "#ff8fb2";
    ctx.beginPath(); ctx.ellipse(x+w/2, y+h-40, w*0.34, 26, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x+w/2, y+h-40, w*0.24, 17, 0, 0, Math.PI*2); ctx.fill();
    // toy balls + bone
    ctx.fillStyle = "#ff5252"; ctx.beginPath(); ctx.arc(x+52, y+h-34, 17, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#2e9be6"; ctx.beginPath(); ctx.arc(x+w-52, y+h-30, 14, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#e8dcc8"; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x+w*0.72, y+h-88); ctx.lineTo(x+w*0.82, y+h-70); ctx.stroke();
    ctx.fillStyle = "#fff6ea";
    [[0.70,-92],[0.74,-82],[0.80,-76],[0.84,-66]].forEach(function(p){
      ctx.beginPath(); ctx.arc(x+w*p[0], y+h+p[1], 9, 0, Math.PI*2); ctx.fill();
    });
    signPlate(x+w/2, y+42, "あられと ぽんずの へや", "#e65c9e", 19);
    drawDogsPair(x+w/2, y+h-26, clamp(w/430,0.62,1), true);
    for(var hi=0;hi<3;hi++)
      heart(x+w*(0.3+hi*0.2), y+86+Math.sin(timeNow*3+hi*2)*8, 11, "#ff6a9e");
  }
  if(kind === "city"){
    var base = y + h - t*h*0.45;
    for(var i=0;i<9;i++){
      var bw2 = w/8, bh2 = 50 + ((i*53)%110) * (1-t*0.55);
      ctx.fillStyle = ["#7fb2d9","#a8cbe8","#8fc7a8","#d9b8e0"][i%4];
      ctx.fillRect(x+i*bw2+3, base-bh2, bw2-6, bh2 + h*0.5);
      ctx.fillStyle = "rgba(255,255,255,.75)";
      for(var wy=base-bh2+12; wy<base-8; wy+=22)
        for(var wx=x+i*bw2+10; wx<x+(i+1)*bw2-14; wx+=20) ctx.fillRect(wx,wy,10,12);
    }
    ctx.fillStyle = "#8fd67e"; ctx.fillRect(x, base + (h-(base-y))*0.35, w, h);
    if(floor >= max) star(x+w/2, y+58, 20, "#ffb020");
  }
  if(kind === "train"){
    ctx.fillStyle = "#cfe3ee"; ctx.fillRect(x, y+h-86, w, 86);
    ctx.fillStyle = "#5b7d92"; rr(x+10, y+34, w-20, 16, 8); ctx.fill();
    var slide = Math.sin(timeNow*0.7)*14;
    drawTrainCar(x+16+slide, y+h-62, clamp(w/560,0.55,0.85), 0.4+0.3*Math.sin(timeNow*1.4), false);
    signPlate(x+w/2, y+78, "ホーム", "#1668a3");
  }
  if(kind === "books"){
    ctx.fillStyle = "#f6e3c8"; ctx.fillRect(x,y,w,h);
    for(var sh=0; sh<3; sh++){
      var sy2 = y + 34 + sh*(h-60)/3;
      ctx.fillStyle = "#8a5a33"; ctx.fillRect(x+18, sy2+(h-60)/3-14, w-36, 10);
      for(var bx2=x+26; bx2<x+w-50; bx2+=26){
        var bh3 = 44 + ((bx2*7+sh*31)%26);
        ctx.fillStyle = ["#e65c5c","#2e9be6","#39b86a","#ffb020","#9b6dd6","#e65c9e"][(bx2+sh)%6];
        rr(bx2, sy2+(h-60)/3-14-bh3, 20, bh3, 3); ctx.fill();
      }
    }
  }
  if(kind === "toys"){
    ctx.fillStyle = "#fff3da"; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = "#ffd9a0"; ctx.fillRect(x, y+h-70, w, 70);
    var tx2 = x+w*0.3, ty2 = y+h-118;
    ctx.fillStyle = "#c98a54";
    ctx.beginPath(); ctx.arc(tx2-30,ty2-52,17,0,Math.PI*2); ctx.arc(tx2+30,ty2-52,17,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(tx2,ty2-34,36,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(tx2,ty2+26,40,44,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#f0d3ae"; ctx.beginPath(); ctx.ellipse(tx2,ty2+32,24,30,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#333";
    ctx.beginPath(); ctx.arc(tx2-13,ty2-40,4,0,Math.PI*2); ctx.arc(tx2+13,ty2-40,4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(tx2,ty2-24,7,5,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#ff5252"; ctx.beginPath(); ctx.arc(x+w*0.66, y+h-52, 34, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x+w*0.66-11, y+h-64, 11, 0, Math.PI*2); ctx.fill();
    [["#2e9be6","A"],["#39b86a","B"],["#ffb020","C"]].forEach(function(b,i){
      ctx.fillStyle = b[0]; rr(x+w*0.8, y+h-58-i*52, 50, 50, 8); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 28px 'M PLUS Rounded 1c',sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText(b[1], x+w*0.8+25, y+h-32-i*52);
    });
    for(var i2=0;i2<6;i2++) star(x+40+i2*(w-80)/5, y+34, 10, "#ffcf3f");
  }
  if(kind === "garden"){
    ctx.fillStyle = "#9ad67e"; ctx.fillRect(x, y+h-110, w, 110);
    drawTree(x+w*0.22, y+h-40, 1.15); drawTree(x+w*0.8, y+h-34, 0.95);
    for(var f2=0; f2<26; f2++){
      ctx.fillStyle = ["#ff8fb2","#ffd94d","#ffffff","#ff7a5c"][f2%4];
      ctx.beginPath();
      ctx.arc(x+24+((f2*67)%(w-48)), y+h-88+((f2*37)%70), 6, 0, Math.PI*2); ctx.fill();
    }
    ctx.fillStyle = "#f2d8a7";
    ctx.beginPath(); ctx.moveTo(x+w*0.42,y+h); ctx.lineTo(x+w*0.52,y+h-104); ctx.lineTo(x+w*0.6,y+h-104); ctx.lineTo(x+w*0.72,y+h); ctx.closePath(); ctx.fill();
    drawDogsPair(x+w*0.52, y+h-16, 0.62, true);
  }
  if(kind === "food"){
    ctx.fillStyle = "#ffe9f3"; ctx.fillRect(x,y,w,h*0.62);
    ctx.fillStyle = "#f2d8a7"; ctx.fillRect(x, y+h*0.62, w, h*0.38);
    for(var s3=0;s3<3;s3++){
      var sx3 = x + 26 + s3*(w-52)/3, sw3 = (w-52)/3 - 14;
      ctx.fillStyle = ["#e65c9e","#ffb020","#39b8a6"][s3];
      rr(sx3, y+58, sw3, 44, 10); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 20px 'M PLUS Rounded 1c',sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText(["ラーメン","カレー","アイス"][s3], sx3+sw3/2, y+81);
      ctx.fillStyle = "#c98a54"; rr(sx3+8, y+150, sw3-16, 16, 6); ctx.fill();
      ctx.fillRect(sx3+18, y+166, 10, 52); ctx.fillRect(sx3+sw3-28, y+166, 10, 52);
    }
    [0.3,0.68].forEach(function(p){
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x+w*p, y+h-74, 54, 16, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#b08968"; ctx.fillRect(x+w*p-6, y+h-74, 12, 48);
    });
  }
  ctx.restore();
}

/* ================= drawing: inside the cabin ================= */
function drawInside(){
  var e = cur;
  var copW = copPanel.classList.contains("show") ? copPanel.offsetWidth + 16 : 0;
  var areaW = W - copW;
  var cx = areaW / 2;
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0, e.color); g.addColorStop(1, e.dark);
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 3;
  for(var i=1;i<6;i++){ ctx.beginPath(); ctx.moveTo(areaW*i/6, 0); ctx.lineTo(areaW*i/6, H); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,255,240,.95)"; rr(cx-areaW*0.2, 10, areaW*0.4, 16, 8); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.24)"; ctx.fillRect(0, H-46, W, 46);
  ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(0, H-46, W, 5);
  ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 2;
  for(var fx=40; fx<W; fx+=64){ ctx.beginPath(); ctx.moveTo(fx, H-46); ctx.lineTo(fx-14, H); ctx.stroke(); }
  if(phase === "moving" && e.kind === "fast"){
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 4; ctx.lineCap = "round";
    for(var s=0;s<9;s++){
      var lx = (s*149)%Math.max(120,areaW-40), ly = ((s*211 + timeNow*900*(lampDir>0?1:-1)) % (H+160) + H+160) % (H+160) - 80;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly+54); ctx.stroke();
    }
  }
  var shake = phase === "moving" ? Math.sin(timeNow*38)*1.2 : 0;
  var dw = Math.min(areaW*0.8, 440), dh = H - 122;
  var dx = cx - dw/2, dy = 76;
  ctx.fillStyle = "#2c3942"; rr(dx-13, dy-13, dw+26, dh+13, 16); ctx.fill();
  drawView(floorViewKind(e, Math.round(dispFloor)), dx, dy, dw, dh, Math.round(dispFloor), e.max);
  var openPx = (dw/2) * doorOpen;
  ctx.save();
  ctx.beginPath(); ctx.rect(dx-13, dy-13, dw+26, dh+13); ctx.clip();
  var grad = ctx.createLinearGradient(dx,0,dx+dw,0);
  grad.addColorStop(0,"#aebfc7"); grad.addColorStop(0.5,"#f0f5f7"); grad.addColorStop(1,"#a4b6bf");
  ctx.fillStyle = grad;
  rr(dx - openPx + shake*0.3, dy, dw/2, dh, 5); ctx.fill();
  rr(dx + dw/2 + openPx + shake*0.3, dy, dw/2, dh, 5); ctx.fill();
  ctx.strokeStyle = "rgba(110,135,150,.30)"; ctx.lineWidth = 1.5;
  for(var bl=8; bl<dw/2-4; bl+=10){
    ctx.beginPath(); ctx.moveTo(dx-openPx+bl, dy+6); ctx.lineTo(dx-openPx+bl, dy+dh-6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx+dw/2+openPx+bl, dy+6); ctx.lineTo(dx+dw/2+openPx+bl, dy+dh-6); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(90,120,140,.55)"; ctx.lineWidth = 3;
  rr(dx - openPx, dy, dw/2, dh, 5); ctx.stroke();
  rr(dx + dw/2 + openPx, dy, dw/2, dh, 5); ctx.stroke();
  if(e.kind === "glass"){
    ctx.fillStyle = "rgba(170,225,250,.5)";
    rr(dx+26-openPx, dy+42, dw/2-52, dh-150, 10); ctx.fill();
    rr(dx+dw/2+26+openPx, dy+42, dw/2-52, dh-150, 10); ctx.fill();
  }
  if(e.kind === "gold"){
    star(dx+dw/4-openPx, dy+dh*0.38, 16, "#ffcf3f");
    star(dx+dw*0.75+openPx, dy+dh*0.38, 16, "#ffcf3f");
  }
  ctx.restore();
  ctx.fillStyle = "#8fa5b0"; ctx.fillRect(dx-13, dy+dh, dw+26, 7);
  ctx.fillStyle = "#6d828e";
  for(var sg=dx-6; sg<dx+dw+6; sg+=14) ctx.fillRect(sg, dy+dh+1, 3, 5);
  if(phase === "closing"){
    ctx.fillStyle = "#ff5252";
    for(var d=0; d<5; d++){ ctx.beginPath(); ctx.arc(cx, dy+44+d*(dh-88)/4, 4, 0, Math.PI*2); ctx.fill(); }
  }
  drawIndicator(cx, 46, dispFloor, lampDir, 0, 1.25);
  if(areaW > 560) signPlate(Math.max(104, areaW*0.15), 46, e.place, "rgba(0,0,0,.28)", 17);
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(24, H*0.64); ctx.lineTo(Math.max(56, dx-40), H*0.64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(Math.min(areaW-56, dx+dw+40), H*0.64); ctx.lineTo(areaW-24, H*0.64); ctx.stroke();
  var cs = clamp(dh/310, 0.8, 1.2) * clamp(areaW/540, 0.6, 1);
  drawChar(clamp(dx - 58, 54, Math.max(54, areaW - 40)), H - 40, cs, { still:true, face:1 });
}

