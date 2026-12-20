"use strict";
/* ---- ちーちゃんちの中: クリスマスパーティ ---- */
function drawPartyPerson(x, gy, s, shirt, hair, label, kind, ph){
  var bob = Math.abs(Math.sin(timeNow*4.2 + ph))*5*s;
  ctx.save();
  ctx.translate(x, gy - bob);
  ctx.scale(s, s);
  // legs / skirt
  if(kind === "dress"){
    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.moveTo(-13,-86); ctx.lineTo(13,-86); ctx.lineTo(24,-8); ctx.lineTo(-24,-8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-9,-10); ctx.lineTo(-9,0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9,-10); ctx.lineTo(9,0); ctx.stroke();
  } else {
    ctx.strokeStyle = kind === "kid" ? "#5c7ab8" : "#44546a";
    ctx.lineWidth = 10; ctx.lineCap = "round";
    var sw = Math.sin(timeNow*4.2 + ph)*7;
    ctx.beginPath(); ctx.moveTo(0,-44); ctx.lineTo(sw,-2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,-44); ctx.lineTo(-sw,-2); ctx.stroke();
    ctx.fillStyle = shirt; rr(-16,-92,32,54,13); ctx.fill();
  }
  // waving arm
  var wave = Math.sin(timeNow*7 + ph)*0.55;
  ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(13,-82);
  ctx.lineTo(13 + Math.cos(-1.15 + wave)*30, -82 + Math.sin(-1.15 + wave)*30);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13,-82); ctx.lineTo(-26,-52); ctx.stroke();
  // head + hair
  ctx.fillStyle = "#ffd9b3";
  ctx.beginPath(); ctx.arc(0,-108,18,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = hair;
  if(kind === "long" || kind === "dress"){
    ctx.beginPath(); ctx.arc(0,-112,19,Math.PI,0); ctx.closePath(); ctx.fill();
    ctx.fillRect(-19,-112,8,42); ctx.fillRect(11,-112,8,42);
  } else if(kind === "bun"){
    ctx.beginPath(); ctx.arc(0,-112,18,Math.PI,0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0,-130,9,0,Math.PI*2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0,-112,18,Math.PI,0); ctx.closePath(); ctx.fill();
  }
  if(kind === "glasses"){
    ctx.strokeStyle = "#333"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(-7,-107,6,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(8,-107,6,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1,-107); ctx.lineTo(2,-107); ctx.stroke();
  }
  // santa hat for こはる
  if(kind === "kid"){
    ctx.fillStyle = "#e8382e";
    ctx.beginPath();
    ctx.moveTo(-17,-118); ctx.quadraticCurveTo(4,-148,26,-132);
    ctx.quadraticCurveTo(10,-122,17,-116); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; rr(-18,-121,36,9,4); ctx.fill();
    ctx.beginPath(); ctx.arc(27,-131,7,0,Math.PI*2); ctx.fill();
  }
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.arc(-6,-107,2.3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(7,-107,2.3,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#b35c2e"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(1,-100,6,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(255,150,170,.65)";
  ctx.beginPath(); ctx.arc(-12,-99,4.5,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(14,-99,4.5,0,Math.PI*2); ctx.fill();
  ctx.restore();
  // name label
  ctx.font = "800 " + Math.max(12, Math.round(15*s)) + "px 'M PLUS Rounded 1c',sans-serif";
  var lw = ctx.measureText(label).width + 18;
  ctx.fillStyle = "rgba(255,255,255,.94)";
  rr(x - lw/2, gy + 6, lw, 24, 12); ctx.fill();
  ctx.strokeStyle = "#f2a8c4"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#7a3a56"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, x, gy + 19);
}
function drawPartyScene(){
  // warm room
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#7a3a4e"); g.addColorStop(0.55,"#a85a6a"); g.addColorStop(1,"#e8c4a8");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = "#8a5a3a"; ctx.fillRect(0, H*0.86, W, H*0.14);
  ctx.strokeStyle = "rgba(90,50,25,.5)"; ctx.lineWidth = 2;
  for(var fx=0; fx<W; fx+=72){ ctx.beginPath(); ctx.moveTo(fx,H*0.86); ctx.lineTo(fx-24,H); ctx.stroke(); }
  // window with snow
  var wx = W*0.80, wy = H*0.10, ww = Math.min(190, W*0.30), wh = H*0.34;
  ctx.fillStyle = "#1d2c4e"; rr(wx-ww/2, wy, ww, wh, 12); ctx.fill();
  ctx.strokeStyle = "#f2d8b0"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, wy+wh); ctx.stroke();
  ctx.fillStyle = "#fff";
  for(var sn=0; sn<26; sn++){
    var sxp = wx-ww/2 + ((sn*67 + timeNow*22) % ww);
    var syp = wy + ((sn*43 + timeNow*34) % wh);
    ctx.globalAlpha = 0.5 + (sn%3)*0.22;
    ctx.beginPath(); ctx.arc(sxp, syp, 2.6, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#ffeeb0";
  ctx.beginPath(); ctx.arc(wx+ww*0.28, wy+wh*0.24, 15, 0, Math.PI*2); ctx.fill();
  // garland + lights across the top
  for(var gi=0; gi<3; gi++){
    var gx0 = W*(gi/3), gx1 = W*((gi+1)/3);
    ctx.strokeStyle = "#2e7a4a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(gx0, 26);
    ctx.quadraticCurveTo((gx0+gx1)/2, 84, gx1, 26); ctx.stroke();
    for(var li=1; li<8; li++){
      var lt = li/8;
      var lx = lerp(gx0, gx1, lt), ly = 26 + Math.sin(lt*Math.PI)*40;
      var cols = ["#ff5252","#ffd94d","#39e07a","#4dc3ff","#ff8fb2"];
      var on = Math.sin(timeNow*5 + li*1.7 + gi*2) > -0.25;
      ctx.fillStyle = cols[(li+gi)%5];
      ctx.globalAlpha = on ? 1 : 0.3;
      if(on){ ctx.shadowColor = cols[(li+gi)%5]; ctx.shadowBlur = 12; }
      ctx.beginPath(); ctx.arc(lx, ly+8, 6, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
  }
  // Christmas tree (left)
  var tx = W*0.14, tBase = H*0.84, tH = Math.min(H*0.62, 380);
  ctx.fillStyle = "#7a4a28"; ctx.fillRect(tx-13, tBase-34, 26, 36);
  for(var tier=0; tier<3; tier++){
    var tw = (150 - tier*36) * clamp(W/760, 0.55, 1);
    var tyTop = tBase - tH + tier*(tH*0.24);
    var tyBot = tyTop + tH*0.42;
    ctx.fillStyle = ["#1e7a46","#249152","#2ea862"][tier];
    ctx.beginPath();
    ctx.moveTo(tx, tyTop); ctx.lineTo(tx+tw/2, tyBot); ctx.lineTo(tx-tw/2, tyBot);
    ctx.closePath(); ctx.fill();
  }
  var ornCols = ["#ff5252","#ffd94d","#4dc3ff","#ff8fb2","#ffffff"];
  for(var oi=0; oi<22; oi++){
    var ornd = seededRand(oi*7+3)();
    var oy = tBase - tH*0.12 - ornd*tH*0.72;
    var oSpread = (tBase - oy)/tH * 62 * clamp(W/760, 0.55, 1);
    var ox = tx + (seededRand(oi*13+5)()*2-1) * oSpread;
    ctx.fillStyle = ornCols[oi%5];
    if(Math.sin(timeNow*4 + oi*2.3) > 0){ ctx.shadowColor = ornCols[oi%5]; ctx.shadowBlur = 10; }
    ctx.beginPath(); ctx.arc(ox, oy, 6, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  star(tx, tBase - tH - 8, 17, "#ffd94d");
  // presents under the tree
  [[-52,"#e65c9e"],[6,"#2e9be6"],[56,"#ffb020"]].forEach(function(pr){
    var px = tx + pr[0]*clamp(W/760,0.55,1);
    ctx.fillStyle = pr[1]; rr(px-24, tBase-30, 48, 32, 5); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.fillRect(px-4, tBase-30, 8, 32);
    ctx.fillRect(px-24, tBase-18, 48, 7);
  });
  // table with cake (center front)
  var tblY = H*0.80, tblW = Math.min(330, W*0.44);
  ctx.fillStyle = "#ffffff"; rr(W/2-tblW/2, tblY, tblW, 20, 9); ctx.fill();
  ctx.fillStyle = "#c9283e"; rr(W/2-tblW/2, tblY+14, tblW, 9, 4); ctx.fill();
  ctx.fillStyle = "#8a5a3a";
  ctx.fillRect(W/2-tblW/2+18, tblY+20, 12, H*0.86-tblY-18);
  ctx.fillRect(W/2+tblW/2-30, tblY+20, 12, H*0.86-tblY-18);
  // cake
  var cakeY = tblY;
  ctx.fillStyle = "#fff5f9"; rr(W/2-52, cakeY-40, 104, 40, 9); ctx.fill();
  ctx.fillStyle = "#ffb3d1"; rr(W/2-52, cakeY-40, 104, 15, 7); ctx.fill();
  ctx.fillStyle = "#fff5f9"; rr(W/2-36, cakeY-66, 72, 28, 8); ctx.fill();
  ctx.fillStyle = "#ff8fb2"; rr(W/2-36, cakeY-66, 72, 12, 6); ctx.fill();
  for(var ci=-1; ci<=1; ci++){
    var cxp = W/2 + ci*24;
    ctx.fillStyle = "#e8382e";
    ctx.beginPath(); ctx.arc(cxp, cakeY-72, 8, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#2e7a4a"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cxp, cakeY-78); ctx.quadraticCurveTo(cxp+5, cakeY-88, cxp+10, cakeY-88); ctx.stroke();
  }
  // party food plates
  [-0.34, 0.34].forEach(function(off){
    var px2 = W/2 + off*tblW;
    ctx.fillStyle = "#eef3f7";
    ctx.beginPath(); ctx.ellipse(px2, tblY-3, 34, 9, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#e8842e";
    ctx.beginPath(); ctx.ellipse(px2, tblY-9, 24, 9, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#39b86a";
    ctx.beginPath(); ctx.arc(px2-10, tblY-13, 6, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(px2+11, tblY-13, 6, 0, Math.PI*2); ctx.fill();
  });
  // everyone! back row then front row
  var ps = clamp(W/900, 0.62, 1.02);
  var backY = H*0.66, frontY = H*0.90;
  drawPartyPerson(W*0.34, backY, ps, "#7a5ce0", "#c9c9c9", "じーじ", "glasses", 0.4);
  drawPartyPerson(W*0.50, backY, ps, "#c95c7a", "#e8e8e8", "ばーば", "bun", 1.6);
  drawPartyPerson(W*0.66, backY, ps, "#2e9be6", "#3a2a20", "ひょん", "short", 2.8);
  drawPartyPerson(W*0.86, backY, ps, "#e65c5c", "#4a2c20", "ママ", "dress", 4.0);
  drawPartyPerson(W*0.30, frontY, ps*0.72, "#ff8c1a", "#3a2a20", "こはる", "kid", 0.9);
  drawPartyPerson(W*0.70, frontY, ps, "#39b86a", "#5a3a28", "のんちゃん", "long", 2.1);
  drawPartyPerson(W*0.88, frontY, ps, "#e65c9e", "#3a2a20", "ちーちゃん", "long", 3.3);
  // あられ & ぽんず in front, wearing the party mood
  drawDogsPair(W*0.50, frontY + 16, ps*0.85, true);
  // music notes
  ctx.fillStyle = "#ffe9b0"; ctx.font = "800 30px sans-serif"; ctx.textAlign = "center";
  for(var ni=0; ni<6; ni++){
    var nx = W*0.12 + ni*W*0.15, ny = H*0.30 + Math.sin(timeNow*3.4 + ni*1.5)*15;
    ctx.globalAlpha = 0.55 + 0.45*Math.sin(timeNow*3.4 + ni);
    ctx.fillText(ni%2 ? "♪" : "♫", nx, ny);
  }
  ctx.globalAlpha = 1;
}
function drawBusScene(){
  if(bus.phase === "party"){ drawPartyScene(); return; }
  var gy = groundY();
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#8fd4f5"); g.addColorStop(0.6,"#d8f2fd"); g.addColorStop(1,"#fff3f8");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = "rgba(255,255,255,.92)";
  cloud(110, 50, 0.8); cloud(W*0.62, 38, 0.6); cloud(W-110, 66, 0.7);
  // houses / trees scrolling
  var scroll = bus.phase === "ride" ? bus.scroll : 0;
  for(var j=0;j<8;j++){
    var bx = ((j*330 - scroll*0.7) % (W+460) + W+460) % (W+460) - 230;
    if(j % 3 === 2){ drawTree(bx + 70, gy + 6, 1.15); continue; }
    var bh = 120 + ((j*53) % 80);
    ctx.fillStyle = ["#fdf3e0","#fdeef3","#eef7f4","#fff6dd"][j%4];
    rr(bx, gy - bh, 190, bh, 8); ctx.fill();
    ctx.fillStyle = ["#c95c5c","#5c8ab8","#7ab85c"][j%3];
    ctx.beginPath();
    ctx.moveTo(bx - 12, gy - bh); ctx.lineTo(bx + 95, gy - bh - 52); ctx.lineTo(bx + 202, gy - bh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#bfe6f7";
    rr(bx + 26, gy - bh + 34, 42, 40, 6); ctx.fill();
    rr(bx + 118, gy - bh + 34, 42, 40, 6); ctx.fill();
    ctx.fillStyle = "#8a5a33"; rr(bx + 74, gy - 64, 42, 64, 6); ctx.fill();
  }
  // road
  ctx.fillStyle = "#cfd8dd"; ctx.fillRect(0, gy - 6, W, 12);
  ctx.fillStyle = "#5a6a75"; ctx.fillRect(0, gy + 6, W, H - gy);
  ctx.fillStyle = "#ffffff";
  var off = -(scroll % 130);
  for(var rx = off; rx < W; rx += 130) ctx.fillRect(rx, gy + (H-gy)*0.58, 64, 7);
  // bus stop sign (current stop)
  var stopName = (bus.phase === "ride" || bus.phase === "party") ? busTarget()
               : bus.phase === "dest" ? BUS_STOPS[BUS_STOPS.length-1]
               : BUS_STOPS[bus.seg];
  var signX = W - 92;
  ctx.fillStyle = "#8a6a7a"; ctx.fillRect(signX - 4, gy - 196, 8, 196);
  ctx.fillStyle = "#fff"; rr(signX - 76, gy - 262, 152, 70, 14); ctx.fill();
  ctx.strokeStyle = "#e65c9e"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#e65c9e"; ctx.font = "800 21px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("はなバス", signX, gy - 240);
  ctx.fillStyle = "#7a4a63";
  ctx.font = "800 " + (stopName.length > 8 ? 15 : 18) + "px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText(stopName, signX, gy - 212);
  // bus position
  var busW = Math.min(600, W*0.94), bs = busW/560;
  var bx2, doorAmt = 0;
  if(bus.phase === "arrive"){
    var k = clamp(bus.t/2.6, 0, 1), e = 1 - Math.pow(1-k,3);
    bx2 = lerp(W + 80, W/2 - busW/2 - 30, e);
  } else if(bus.phase === "doors"){
    bx2 = W/2 - busW/2 - 30;
    doorAmt = clamp(bus.t/0.8, 0, 1) * (bus.t > 1.9 ? clamp((2.4-bus.t)/0.5,0,1) : 1);
  } else if(bus.phase === "ride"){
    bx2 = W/2 - busW/2 - 30 + Math.sin(timeNow*10)*1.4*bus.speed;
  } else if(bus.phase === "stop"){
    bx2 = W/2 - busW/2 - 30;
    doorAmt = clamp(bus.t/0.7, 0, 1) * (bus.t > 2.15 ? clamp((2.6-bus.t)/0.45,0,1) : 1);
  } else {
    bx2 = W/2 - busW/2 - 30;
    doorAmt = clamp(bus.t/0.8, 0, 1);
  }
  var bounce = bus.phase === "ride" ? Math.abs(Math.sin(timeNow*9))*3*bus.speed : 0;
  drawBus(bx2, gy + 26 - bounce, bs, doorAmt);
  // ちーちゃん + dogs waiting at ちーちゃんち前
  if(bus.phase === "stop" && busTarget().indexOf("ちーちゃん") >= 0){
    var waitX = Math.min(W - 130, bx2 + busW + 30);
    // little house behind them
    ctx.fillStyle = "#fff3e0"; rr(waitX - 78, gy - 128, 156, 128, 8); ctx.fill();
    ctx.fillStyle = "#e65c9e";
    ctx.beginPath();
    ctx.moveTo(waitX - 92, gy - 128); ctx.lineTo(waitX, gy - 186); ctx.lineTo(waitX + 92, gy - 128);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5a33"; rr(waitX - 20, gy - 74, 40, 74, 6); ctx.fill();
    ctx.fillStyle = "#ffe9b0"; rr(waitX - 62, gy - 104, 34, 34, 5); ctx.fill();
    rr(waitX + 28, gy - 104, 34, 34, 5); ctx.fill();
    signPlate(waitX, gy - 204, "ちーちゃんち（うち）", "#e65c9e", 18);
    drawPerson(waitX - 52, gy + 40, 0.95, "#e65c9e", -1, 0);
    drawDogsPair(waitX + 36, gy + 42, 0.72, true);
  }
  // character waiting / getting off
  if(bus.phase === "arrive" || bus.phase === "doors"){
    drawChar(Math.max(60, bx2 + busW - 40), gy + 52, clamp(H/560,0.8,1.05), { still:true, face:-1 });
  } else if(bus.phase === "dest" && bus.t > 1.1){
    drawChar(Math.max(60, bx2 + busW - 40), gy + 52, clamp(H/560,0.8,1.05), { still:true, face:1 });
  }
  // floating flowers while riding
  if(bus.phase === "ride"){
    for(var ni=0; ni<5; ni++){
      var nx = W*0.16 + ni*W*0.17, ny = 120 + Math.sin(timeNow*3 + ni*1.4)*14;
      ctx.globalAlpha = 0.5 + 0.5*Math.sin(timeNow*3 + ni);
      for(var pt2=0; pt2<5; pt2++){
        var pa2 = pt2/5*Math.PI*2;
        ctx.fillStyle = "#ffb3d1";
        ctx.beginPath(); ctx.arc(nx + Math.cos(pa2)*8, ny + Math.sin(pa2)*8, 7, 0, Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = "#ffd94d";
      ctx.beginPath(); ctx.arc(nx, ny, 5, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

