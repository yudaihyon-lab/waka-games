"use strict";
  // ================= GAME: terrain / cave / elevator =================
  function drawCave(p) {
    var u = unit();
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#17142b"); g.addColorStop(0.55, "#2a2340"); g.addColorStop(1, "#3d2f3a");
    ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    // layered rock silhouettes (slow parallax)
    [0.16, 0.34].forEach(function (f, li) {
      var spacing = 340, start = Math.floor((worldX * f) / spacing) - 1;
      ctx.fillStyle = li === 0 ? "#241d38" : "#31284a";
      for (var i = 0; i < Math.ceil(W / spacing) + 3; i++) {
        var idx = start + i;
        var x = idx * spacing - worldX * f;
        var hh = (120 + hash(idx * 13 + li * 40) * 150) * u;
        poly([[x, H], [x + spacing * 0.3, H - hh - groundY() * 0.32],
              [x + spacing * 0.62, H - hh * 0.6 - groundY() * 0.3], [x + spacing, H]],
             li === 0 ? "#241d38" : "#31284a");
        // stalactites
        var sl = (70 + hash(idx * 17 + li) * 110) * u;
        poly([[x + 30 * u, 0], [x + 62 * u, 0], [x + 46 * u, sl]], li === 0 ? "#201a33" : "#2c2344");
        var sl2 = (50 + hash(idx * 19 + li) * 90) * u;
        poly([[x + 190 * u, 0], [x + 214 * u, 0], [x + 202 * u, sl2]], li === 0 ? "#201a33" : "#2c2344");
      }
    });
    // glowing crystals + fireflies
    var cSpacing = 260, cStart = Math.floor((worldX * 0.55) / cSpacing) - 1;
    for (var ci = 0; ci < Math.ceil(W / cSpacing) + 3; ci++) {
      var cidx = cStart + ci;
      var cx = cidx * cSpacing - worldX * 0.55 + hash(cidx * 23) * 120;
      var cy = groundY() - (30 + hash(cidx * 29) * 130) * u;
      var cols = ["#7ae0d4", "#c99aff", "#8ab8ff", "#ffb8d4"];
      var col = cols[Math.abs(cidx) % 4];
      var glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 62 * u);
      glow.addColorStop(0, "rgba(170,220,255,.35)"); glow.addColorStop(1, "rgba(170,220,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, 62 * u, 0, 6.283); ctx.fill();
      for (var k = -1; k <= 1; k++) {
        var kh = (34 - Math.abs(k) * 10 + hash(cidx * 31 + k) * 16) * u;
        poly([[cx + k * 16 * u - 8 * u, cy + 16 * u], [cx + k * 20 * u, cy + 16 * u - kh],
              [cx + k * 16 * u + 8 * u, cy + 16 * u]], col);
        poly([[cx + k * 20 * u, cy + 16 * u - kh], [cx + k * 16 * u + 8 * u, cy + 16 * u],
              [cx + k * 16 * u, cy + 16 * u]], "rgba(255,255,255,.45)");
      }
    }
    for (var ff = 0; ff < 34; ff++) {
      var span = W + 200;
      var fx = ((hash(ff * 37) * span - worldX * 0.7 + Math.sin(timeNow / 900 + ff) * 30) % span + span) % span - 100;
      var fy = H * 0.2 + hash(ff * 41) * H * 0.55 + Math.cos(timeNow / 1100 + ff * 2) * 14;
      var tw = 0.35 + 0.65 * Math.abs(Math.sin(timeNow / 650 + ff * 2.4));
      ctx.save(); ctx.globalAlpha = tw * 0.85;
      circ(fx, fy, 2.6 * u + 1, "#ffe9a8");
      ctx.restore();
    }
  }
  function drawTerrain(p) {
    var u = unit(), feet = feetBaseY();
    var segs = stage().segments;
    // holes first (dark pits over the flat ground plane)
    var mine = segs.filter(function (s) { return s[5] === layer; })
                   .slice().sort(function (a, b) { return a[0] - b[0]; });
    for (var hi = 0; hi + 1 < mine.length; hi++) {
      var gapL = mine[hi][1], gapR = mine[hi + 1][0];
      if (gapR - gapL < 25) continue;
      var gx1 = gapL - worldX, gx2 = gapR - worldX;
      if (gx2 < -60 || gx1 > W + 60) continue;
      var topY = feet - Math.min(mine[hi][3], mine[hi + 1][2]) + 4;
      var pit = ctx.createLinearGradient(0, topY, 0, H);
      if (layer === 1) {
        pit.addColorStop(0, "#4a1608"); pit.addColorStop(0.4, "#8a2c0c"); pit.addColorStop(1, "#ff7a2a");
      } else if (isForest()) {
        pit.addColorStop(0, "#2c4630"); pit.addColorStop(0.5, "#1c3022"); pit.addColorStop(1, "#101f16");
      } else {
        pit.addColorStop(0, "#241a30"); pit.addColorStop(1, "#0d0a18");
      }
      ctx.fillStyle = pit;
      ctx.beginPath();
      ctx.moveTo(gx1, topY);
      var jag = 7;
      for (var j = 1; j < jag; j++)
        ctx.lineTo(gx1 + (gx2 - gx1) * j / jag, topY + (hash(hi * 13 + j) - 0.3) * 14 * u);
      ctx.lineTo(gx2, topY); ctx.lineTo(gx2 + 16, H + 10); ctx.lineTo(gx1 - 16, H + 10);
      ctx.closePath(); ctx.fill();
      if (layer === 1) { // lava bubbles
        for (var lb = 0; lb < 5; lb++) {
          var lx = gx1 + (gx2 - gx1) * (0.15 + hash(hi * 17 + lb) * 0.7);
          var ly = H - 26 - hash(hi * 19 + lb) * 40 + Math.sin(timeNow / 380 + lb * 2) * 5;
          ell(lx, ly, (12 + hash(lb * 7 + hi) * 16) * u, 7 * u, "rgba(255,190,80,.85)");
        }
        var lg = ctx.createRadialGradient((gx1 + gx2) / 2, H - 30, 4, (gx1 + gx2) / 2, H - 30, (gx2 - gx1) * 0.8);
        lg.addColorStop(0, "rgba(255,130,50,.4)"); lg.addColorStop(1, "rgba(255,130,50,0)");
        ctx.fillStyle = lg; ctx.fillRect(gx1 - 60, topY, gx2 - gx1 + 120, H - topY);
      } else { // warning sign at the edge
        var sx = gx1 - 34 * u;
        ctx.fillStyle = "#8a5a38"; ctx.fillRect(sx - 3 * u, topY - 58 * u, 6 * u, 58 * u);
        ctx.save(); ctx.translate(sx, topY - 72 * u); ctx.rotate(Math.sin(timeNow / 700 + hi) * 0.05);
        poly([[0, -20 * u], [20 * u, 14 * u], [-20 * u, 14 * u]], "#ffd94d", "rgba(120,80,10,.6)");
        ctx.fillStyle = "#4a3421";
        ctx.font = "800 " + Math.round(24 * u) + "px 'M PLUS Rounded 1c', sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("!", 0, 3 * u);
        ctx.restore();
      }
    }
    // segments as paper earth blocks
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s[5] !== layer) continue;
      var x1 = s[0] - worldX, x2 = s[1] - worldX;
      if (x2 < -80 || x1 > W + 80) continue;
      var y1 = feet - s[2], y2 = feet - s[3];
      var kind = s[4];
      if (Math.max(s[2], s[3]) <= 2 && kind !== "cave") continue; // flat base ground already drawn
      var bodyCol = kind === "cave" ? "#4a3a52" : kind === "roof" ? "#9a6a52" : "#8a6242";
      var bodyShade = kind === "cave" ? "#382c40" : kind === "roof" ? "#7d5540" : "#71502f";
      poly([[x1, y1], [x2, y2], [x2, H + 12], [x1, H + 12]], bodyCol);
      poly([[x1 + (x2 - x1) * 0.55, lerp(y1, y2, 0.55)], [x2, y2], [x2, H + 12],
            [x1 + (x2 - x1) * 0.55, H + 12]], "rgba(0,0,0,.13)");
      // strata / brick lines
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x2, H + 12); ctx.lineTo(x1, H + 12);
      ctx.closePath(); ctx.clip();
      ctx.strokeStyle = "rgba(0,0,0,.16)"; ctx.lineWidth = 3;
      for (var ly = 34; ly < 320; ly += 38) {
        ctx.beginPath();
        ctx.moveTo(x1 - 10, Math.min(y1, y2) + ly * u + 22);
        ctx.lineTo(x2 + 10, Math.min(y1, y2) + ly * u + 22);
        ctx.stroke();
      }
      for (var st2 = 0; st2 < 26; st2++) {
        var stx = x1 + hash(i * 43 + st2 * 3) * (x2 - x1);
        var sty = Math.min(y1, y2) + 30 + hash(i * 47 + st2) * 190;
        if (sty < H) ell(stx, sty, (6 + hash(st2 * 7) * 12) * u, 5 * u, "rgba(255,255,255,.10)");
      }
      ctx.restore();
      // top surface strip
      var topCol = kind === "slide" ? "#ff8a5c" : kind === "roof" ? "#c2543c" :
                   kind === "cave" ? "#6a5578" : p.grass;
      var topLight = kind === "slide" ? "#ffb03a" : kind === "roof" ? "#e0644a" :
                     kind === "cave" ? "#8a74a0" : p.grassLight;
      var th = 20 * u + 6;
      poly([[x1 - 4, y1], [x2 + 4, y2], [x2 + 4, y2 + th], [x1 - 4, y1 + th]], topCol, p.outline);
      poly([[x1 - 4, y1], [x2 + 4, y2], [x2 + 4, y2 + th * 0.42], [x1 - 4, y1 + th * 0.42]], topLight);
      if (kind === "slide") {
        // rainbow slide rails + speed stripes
        var cols = ["#e8402f", "#ffb03a", "#ffd94d", "#5aa464", "#4a7ab5"];
        for (var rb = 0; rb < 5; rb++) {
          var t0 = rb / 5, t1 = (rb + 0.55) / 5;
          poly([[lerp(x1, x2, t0), lerp(y1, y2, t0) + 2],
                [lerp(x1, x2, t1), lerp(y1, y2, t1) + 2],
                [lerp(x1, x2, t1), lerp(y1, y2, t1) + th * 0.8],
                [lerp(x1, x2, t0), lerp(y1, y2, t0) + th * 0.8]], cols[rb]);
        }
        ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
        for (var ar = 0; ar < 3; ar++) {
          var at = 0.22 + ar * 0.28;
          var ax = lerp(x1, x2, at), ay = lerp(y1, y2, at) - 16 * u;
          ctx.beginPath();
          ctx.moveTo(ax - 14 * u, ay - 8 * u); ctx.lineTo(ax + 12 * u, ay + 8 * u);
          ctx.lineTo(ax - 2 * u, ay + 12 * u); ctx.stroke();
        }
        // slide entrance arch sign
        ctx.fillStyle = "#fff8ea";
        ctx.font = "800 " + Math.round(21 * u + 6) + "px 'M PLUS Rounded 1c', sans-serif";
        ctx.textAlign = "center";
        ctx.save();
        ctx.translate(x1 + 52, y1 - 30 * u); ctx.rotate(-0.06);
        rr(-58 * u - 14, -20 * u - 8, 116 * u + 28, 34 * u + 14, 10, "#e8407a", "rgba(120,30,70,.5)");
        ctx.fillStyle = "#fff8ea";
        ctx.fillText("すべり台！", 0, 8 * u + 4);
        ctx.restore();
      }
      if (kind === "roof") { // roof tiles along the top
        ctx.strokeStyle = "rgba(90,30,20,.4)"; ctx.lineWidth = 2.4;
        for (var tx = x1 + 22; tx < x2; tx += 44) {
          var tt = (tx - x1) / Math.max(1, x2 - x1);
          ctx.beginPath(); ctx.moveTo(tx, lerp(y1, y2, tt) + 2);
          ctx.lineTo(tx, lerp(y1, y2, tt) + th); ctx.stroke();
        }
      }
      if (isForest() && kind !== "cave") {
        // roots curling through the earth face
        ctx.strokeStyle = "rgba(70,44,24,.5)"; ctx.lineWidth = 4.5 * u; ctx.lineCap = "round";
        for (var rt = 0; rt < 4; rt++) {
          var rtx = x1 + (0.12 + hash(i * 53 + rt * 7) * 0.76) * (x2 - x1);
          var rtt = (rtx - x1) / Math.max(1, x2 - x1);
          var rty = lerp(y1, y2, rtt) + th;
          if (rty > H - 30) continue;
          ctx.beginPath(); ctx.moveTo(rtx, rty);
          ctx.quadraticCurveTo(rtx + 26 * u, rty + 44 * u, rtx + 6 * u, rty + 86 * u);
          ctx.quadraticCurveTo(rtx - 10 * u, rty + 118 * u, rtx + 18 * u, rty + 148 * u);
          ctx.stroke();
        }
        // grass tufts, flowers and stones along the top edge
        var tStep = 118;
        var tFrom = Math.ceil(s[0] / tStep) * tStep;
        for (var twx = tFrom; twx < s[1] - 24; twx += tStep) {
          var tIdx = Math.round(twx / tStep);
          if (hash(tIdx * 61 + i) < 0.24) continue;
          var tx2 = twx - worldX + hash(tIdx * 67) * 44;
          var tt2 = (twx - s[0]) / Math.max(1, s[1] - s[0]);
          var ty2 = lerp(y1, y2, tt2) + 3;
          var tsway = Math.sin(timeNow / 680 + tIdx * 1.9) * 2.2 * u;
          ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.6 * u;
          for (var tb = -1; tb <= 1; tb++) {
            ctx.beginPath(); ctx.moveTo(tx2 + tb * 5 * u, ty2);
            ctx.quadraticCurveTo(tx2 + tb * 7 * u + tsway, ty2 - 11 * u,
                                 tx2 + tb * 10 * u + tsway * 1.6, ty2 - 17 * u);
            ctx.stroke();
          }
          if (hash(tIdx * 71) > 0.58) {
            var fcols2 = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c"];
            for (var fp = 0; fp < 5; fp++) {
              var fpa = fp * 6.283 / 5;
              circ(tx2 + 15 * u + tsway + Math.cos(fpa) * 4.6 * u,
                   ty2 - 14 * u + Math.sin(fpa) * 4.6 * u, 3.9 * u, fcols2[Math.abs(tIdx) % 4]);
            }
            circ(tx2 + 15 * u + tsway, ty2 - 14 * u, 3.1 * u, "#ffd94d");
          } else if (hash(tIdx * 73) > 0.6) {
            ell(tx2 + 24 * u, ty2 - 2 * u, 9 * u, 5.5 * u, "#b8b0a0");
            ell(tx2 + 21 * u, ty2 - 5 * u, 5.5 * u, 3.6 * u, "#d4ccbc");
          }
        }
      }
      if (kind === "cave" && Math.max(s[2], s[3]) > 2) {
        // torches on raised cave floors
        for (var tcx = x1 + 130; tcx < x2 - 40; tcx += 330) {
          var tct = (tcx - x1) / Math.max(1, x2 - x1);
          drawTorch(tcx, lerp(y1, y2, tct), u);
        }
      }
    }
    // torches along flat cave floor too
    if (layer === 1) {
      var tSpacing = 420, tStart = Math.floor(worldX / tSpacing) - 1;
      for (var ti = 0; ti < Math.ceil(W / tSpacing) + 3; ti++) {
        var twx = (tStart + ti) * tSpacing + 180;
        var tgh = terrainH(twx, 1);
        if (tgh === null) continue;
        drawTorch(twx - worldX, feet - tgh, u);
      }
    }
    drawPlatforms(p);
    drawSprings(p);
    drawGimmicks(p);
    drawClimbs(p);
    drawElevators(p);
    drawPickups(p);
  }
  function drawTorch(x, baseY, u) {
    var flick = Math.sin(timeNow / 90 + x) * 2.4 * u;
    var g = ctx.createRadialGradient(x, baseY - 74 * u, 2, x, baseY - 74 * u, 92 * u);
    g.addColorStop(0, "rgba(255,180,90,.5)"); g.addColorStop(1, "rgba(255,180,90,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, baseY - 74 * u, 92 * u, 0, 6.283); ctx.fill();
    ctx.strokeStyle = "#6e452a"; ctx.lineWidth = 7 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - 56 * u); ctx.stroke();
    poly([[x - 11 * u, baseY - 52 * u], [x + 11 * u, baseY - 52 * u],
          [x + 6 * u, baseY - 38 * u], [x - 6 * u, baseY - 38 * u]], "#4a3421");
    poly([[x, baseY - 96 * u + flick], [x + 13 * u, baseY - 58 * u], [x - 13 * u, baseY - 58 * u]], "#ff8a3c");
    poly([[x, baseY - 82 * u + flick], [x + 8 * u, baseY - 58 * u], [x - 8 * u, baseY - 58 * u]], "#ffd94d");
    circ(x, baseY - 64 * u, 4.5 * u, "#fff6da");
  }
  function drawPlatforms(p) {
    var u = unit();
    for (var i = 0; i < platformsLive.length; i++) {
      var pl = platformsLive[i];
      if (pl.layer !== layer || pl.broken) continue;
      var x = pl.x - worldX, y = elevToScreenY(pl.h);
      if (x + pl.w < -60 || x > W + 60) continue;
      softShadow(x + pl.w / 2, y + 64 * u, pl.w * 0.42, 10 * u, 0.16);
      if (pl.kind === "branch" || pl.kind === "leaf" || pl.kind === "bridge" || pl.kind === "crumble") {
        var swayP = Math.sin(timeNow / 900 + i * 1.7) * 2.4 * u;
        if (pl.kind === "bridge" || pl.kind==="crumble") {
          // rope rails above a plank deck
          ctx.strokeStyle = "rgba(110,76,40,.85)"; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
          [-1, 0, 1].forEach(function (post) {
            var postX = x + pl.w / 2 + post * (pl.w / 2 - 14);
            ctx.beginPath(); ctx.moveTo(postX, y + 8 * u); ctx.lineTo(postX, y - 52 * u); ctx.stroke();
            circ(postX, y - 55 * u, 5.5 * u, "#8a5a38");
          });
          ctx.strokeStyle = "rgba(150,110,64,.95)"; ctx.lineWidth = 3.6 * u;
          ctx.beginPath();
          ctx.moveTo(x + 14, y - 50 * u);
          ctx.quadraticCurveTo(x + pl.w / 2, y - 34 * u + swayP, x + pl.w - 14, y - 50 * u);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + 14, y - 26 * u);
          ctx.quadraticCurveTo(x + pl.w / 2, y - 14 * u + swayP, x + pl.w - 14, y - 26 * u);
          ctx.stroke();
          rr(x, y, pl.w, 18 * u + 5, 6, "#b57e4e", p.outline);
          rr(x, y, pl.w, 7 * u + 3, 4, "#d9a868");
          ctx.strokeStyle = "rgba(110,70,35,.55)"; ctx.lineWidth = 2.4;
          for (var bp = x + 26; bp < x + pl.w - 6; bp += 34) {
            ctx.beginPath(); ctx.moveTo(bp, y + 2); ctx.lineTo(bp, y + 16 * u + 4); ctx.stroke();
          }
          if(pl.kind==="crumble"){
            ctx.strokeStyle=pl.standT>.42?"#ee7652":"#755147";ctx.lineWidth=3;
            for(var cr=x+35;cr<x+pl.w-24;cr+=43){ctx.beginPath();ctx.moveTo(cr,y);ctx.lineTo(cr-5,y+8);ctx.lineTo(cr+4,y+16);ctx.stroke();}
            if(pl.standT>.42){ctx.fillStyle="#ffe8a6";ctx.font="900 17px sans-serif";ctx.textAlign="center";ctx.fillText("はやく！",x+pl.w/2,y-66*u);}
          }
          // support ropes dropping into the ravine
          ctx.strokeStyle = "rgba(110,76,40,.5)"; ctx.lineWidth = 3 * u;
          ctx.beginPath();
          ctx.moveTo(x + 18, y + 16 * u); ctx.lineTo(x - 8, y + 92 * u);
          ctx.moveTo(x + pl.w - 18, y + 16 * u); ctx.lineTo(x + pl.w + 8, y + 92 * u);
          ctx.stroke();
        } else if (pl.kind === "leaf") {
          // one big paper leaf, gently bobbing
          var bobL = Math.sin(timeNow / 640 + i * 2.1) * 3.5 * u;
          ctx.save(); ctx.translate(x + pl.w / 2, y + bobL);
          ctx.rotate(Math.sin(timeNow / 1100 + i) * 0.03);
          poly([[-pl.w / 2, 4 * u], [-pl.w * 0.3, -15 * u], [0, -19 * u],
                [pl.w * 0.34, -13 * u], [pl.w / 2 + 16 * u, 2 * u],
                [pl.w * 0.3, 15 * u], [0, 19 * u], [-pl.w * 0.32, 14 * u]],
               p.leaf, p.outline);
          poly([[0, -19 * u], [pl.w * 0.34, -13 * u], [pl.w / 2 + 16 * u, 2 * u],
                [pl.w * 0.3, 15 * u], [0, 19 * u]], "rgba(0,0,0,.13)");
          ctx.strokeStyle = "rgba(255,255,240,.55)"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(-pl.w / 2 + 8, 2 * u);
          ctx.quadraticCurveTo(0, -4 * u, pl.w / 2 + 8 * u, 1 * u); ctx.stroke();
          for (var vn2 = -2; vn2 <= 2; vn2++) {
            if (!vn2) continue;
            ctx.beginPath(); ctx.moveTo(vn2 * pl.w * 0.16, -2 * u);
            ctx.lineTo(vn2 * pl.w * 0.16 + 14 * u, -13 * u); ctx.stroke();
          }
          ctx.strokeStyle = p.leafShade; ctx.lineWidth = 5 * u;
          ctx.beginPath(); ctx.moveTo(-pl.w / 2, 4 * u);
          ctx.quadraticCurveTo(-pl.w / 2 - 22 * u, 14 * u, -pl.w / 2 - 30 * u, 34 * u); ctx.stroke();
          circ(-pl.w * 0.28, -8 * u, 5 * u, "rgba(255,255,255,.5)");
          ctx.restore();
        } else {
          // thick branch log with leafy ends and a hanging vine
          rr(x - 6, y - 4 * u, pl.w + 12, 24 * u + 6, 12 * u, "#8a5a38", p.outline);
          rr(x - 6, y - 4 * u, pl.w + 12, 10 * u + 3, 8 * u, "#a87448");
          ctx.strokeStyle = "rgba(80,50,26,.55)"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
          for (var bk2 = 0; bk2 < 3; bk2++) {
            ctx.beginPath();
            ctx.moveTo(x + 14, y + (8 + bk2 * 7) * u);
            ctx.quadraticCurveTo(x + pl.w / 2, y + (4 + bk2 * 7) * u, x + pl.w - 14, y + (9 + bk2 * 7) * u);
            ctx.stroke();
          }
          ell(x + pl.w - 2, y + 8 * u, 9 * u, 12 * u, "#e8c898");
          ell(x + pl.w - 2, y + 8 * u, 5 * u, 7 * u, "#d9b078");
          circ(x + 6, y - 12 * u, 21 * u, p.leafShade);
          circ(x + 22 * u, y - 20 * u, 17 * u, p.leaf);
          circ(x + pl.w - 16 * u, y - 14 * u, 19 * u, p.leaf);
          circ(x + pl.w - 34 * u, y - 22 * u, 14 * u, p.leafLight);
          ctx.strokeStyle = p.leafShade; ctx.lineWidth = 4 * u;
          ctx.beginPath(); ctx.moveTo(x + pl.w * 0.42, y + 20 * u);
          ctx.quadraticCurveTo(x + pl.w * 0.42 + swayP, y + 52 * u, x + pl.w * 0.42 - swayP, y + 78 * u);
          ctx.stroke();
          ell(x + pl.w * 0.42 + 10 * u, y + 58 * u, 11 * u, 6 * u, p.leaf, -0.5);
          ell(x + pl.w * 0.42 - 10 * u, y + 74 * u, 10 * u, 5.5 * u, p.leafLight, 0.5);
        }
      } else if (pl.kind === "cloud") {
        cloudShape(x + pl.w / 2, y - 6 * u, (pl.w / 190) * Math.max(u, 0.6), p, 0.98);
        starPath(x + pl.w / 2, y - 44 * u + Math.sin(timeNow / 420 + i) * 4 * u, 15 * u, timeNow / 1600);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
        ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2; ctx.stroke();
      } else {
        var moving = pl.moveRange > 0 || pl.axis === "y";
        // support struts for fixed planks
        if (!moving) {
          ctx.strokeStyle = "rgba(90,60,30,.55)"; ctx.lineWidth = 6 * u;
          ctx.beginPath();
          ctx.moveTo(x + 18, y + 16 * u); ctx.lineTo(x + 4, y + 74 * u);
          ctx.moveTo(x + pl.w - 18, y + 16 * u); ctx.lineTo(x + pl.w - 4, y + 74 * u);
          ctx.stroke();
        } else { // balloon ropes for moving platforms
          ctx.strokeStyle = "rgba(90,60,30,.6)"; ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(x + 16, y); ctx.lineTo(x + pl.w / 2 - 14 * u, y - 74 * u);
          ctx.moveTo(x + pl.w - 16, y); ctx.lineTo(x + pl.w / 2 + 14 * u, y - 74 * u);
          ctx.stroke();
          ell(x + pl.w / 2, y - 96 * u, 30 * u, 26 * u, "#e8407a");
          ell(x + pl.w / 2 - 10 * u, y - 104 * u, 11 * u, 8 * u, "rgba(255,255,255,.55)");
          poly([[x + pl.w / 2 - 8 * u, y - 72 * u], [x + pl.w / 2 + 8 * u, y - 72 * u],
                [x + pl.w / 2, y - 60 * u]], "#b54a2a");
        }
        rr(x, y, pl.w, 20 * u + 6, 7, "#c98d5f", p.outline);
        rr(x, y, pl.w, 8 * u + 3, 5, "#e8b57e");
        ctx.strokeStyle = "rgba(110,70,35,.5)"; ctx.lineWidth = 2.2;
        for (var px2 = x + 30; px2 < x + pl.w - 8; px2 += 42) {
          ctx.beginPath(); ctx.moveTo(px2, y + 3); ctx.lineTo(px2, y + 18 * u + 4); ctx.stroke();
        }
        circ(x + 12, y + 10 * u, 3.4, "#8a5a38");
        circ(x + pl.w - 12, y + 10 * u, 3.4, "#8a5a38");
      }
    }
  }
  function drawSprings(p) {
    var u = unit();
    for (var i = 0; i < springsLive.length; i++) {
      var sp = springsLive[i];
      if (sp.layer !== layer) continue;
      var x = sp.x - worldX;
      if (x < -90 || x > W + 90) continue;
      var gh = terrainH(sp.x, sp.layer);
      var baseY = elevToScreenY(gh === null ? 0 : gh);
      var squash = sp.squashT > 0 ? 0.45 : 1 + Math.sin(timeNow / 500 + i * 2) * 0.05;
      softShadow(x + 5, baseY + 5, 46 * u, 10 * u, 0.28);
      ctx.save(); ctx.translate(x, baseY); ctx.scale(1, squash);
      // spring coil
      ctx.strokeStyle = "#8a93a8"; ctx.lineWidth = 6 * u; ctx.lineCap = "round";
      ctx.beginPath();
      for (var c = 0; c <= 4; c++) {
        var cy = -8 * u - c * 11 * u;
        if (c === 0) ctx.moveTo(-24 * u, cy);
        ctx.lineTo(c % 2 ? -24 * u : 24 * u, cy - 5 * u);
        ctx.lineTo(c % 2 ? 24 * u : -24 * u, cy - 11 * u);
      }
      ctx.stroke();
      // mushroom cap trampoline
      poly([[-52 * u, -52 * u], [-38 * u, -86 * u], [0, -96 * u], [38 * u, -86 * u], [52 * u, -52 * u]],
           "#e8407a", p.outline);
      poly([[0, -96 * u], [38 * u, -86 * u], [52 * u, -52 * u], [12 * u, -52 * u]], "#c2335f");
      circ(-24 * u, -76 * u, 8 * u, "rgba(255,248,234,.92)");
      circ(20 * u, -82 * u, 6.5 * u, "rgba(255,248,234,.92)");
      circ(2 * u, -64 * u, 5.5 * u, "rgba(255,248,234,.85)");
      ctx.restore();
      // bounce arrows
      var bob = Math.sin(timeNow / 320 + i) * 6 * u;
      ctx.fillStyle = "rgba(255,217,77,.95)";
      ctx.font = "800 " + Math.round(26 * u + 8) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("↑↑", x, baseY - 112 * u + bob);
    }
  }
  function drawClimbs(p) {
    var u = unit();
    var climbs = stage().climbs || [];
    for (var i = 0; i < climbs.length; i++) {
      var cl = climbs[i];
      if (cl.layer !== layer) continue;
      var x = (cl.x1 + cl.x2) / 2 - worldX;
      if (x < -120 || x > W + 120) continue;
      var baseGh = terrainH(cl.x1 - 30, cl.layer);
      var baseY = elevToScreenY(baseGh === null ? 0 : baseGh);
      var topY = elevToScreenY(cl.top);
      // vine ropes + leaves + flowers
      [-26, 0, 26].forEach(function (off, vi) {
        ctx.strokeStyle = vi === 1 ? "#3a8a4a" : "#2f7a3e";
        ctx.lineWidth = 6 * u; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + off * u, baseY);
        for (var seg = 1; seg <= 5; seg++) {
          var sy = lerp(baseY, topY, seg / 5);
          ctx.quadraticCurveTo(x + off * u + (seg % 2 ? 13 : -13) * u, sy + (baseY - topY) / 10,
                               x + off * u, sy);
        }
        ctx.stroke();
        for (var lf = 0; lf < 6; lf++) {
          var ly = lerp(baseY - 18 * u, topY + 14 * u, lf / 5);
          ell(x + off * u + (lf % 2 ? 16 : -16) * u, ly, 15 * u, 8 * u,
              lf % 2 ? "#45a857" : "#62c46e", lf % 2 ? -0.5 : 0.5);
          if (lf % 2 === 0) circ(x + off * u + (lf % 4 ? 20 : -20) * u, ly - 8 * u, 6 * u, "#ff8fab");
        }
      });
      // rungs
      ctx.strokeStyle = "rgba(138,90,56,.85)"; ctx.lineWidth = 5 * u;
      for (var ry = baseY - 30 * u; ry > topY + 16 * u; ry -= 42 * u) {
        ctx.beginPath(); ctx.moveTo(x - 34 * u, ry); ctx.lineTo(x + 34 * u, ry); ctx.stroke();
      }
      ctx.fillStyle = "#fff8ea";
      ctx.font = "800 " + Math.round(19 * u + 6) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center";
      ctx.save(); ctx.translate(x, topY - 34 * u);
      rr(-52 * u - 12, -18 * u - 7, 104 * u + 24, 30 * u + 12, 9, "#5aa464", "rgba(40,90,50,.5)");
      ctx.fillStyle = "#fff8ea";
      ctx.fillText("のぼれるよ↑", 0, 7 * u + 3);
      ctx.restore();
    }
  }
  function drawElevators(p) {
    var u = unit();
    for (var i = 0; i < elevators.length; i++) {
      var el = elevators[i];
      // while riding, the cabin is only drawn before the black fade;
      // after the switch the hero emerges from the dark at the far end
      if (elevatorRide && elevatorRide.el === el && elevatorRide.switched) continue;
      if (el.from !== layer && !(elevatorRide && elevatorRide.el === el)) continue;
      var x = el.x - worldX;
      if (x < -220 || x > W + 220) continue;
      var gh = terrainH(el.x, el.from);
      var baseY = elevToScreenY(gh === null ? 0 : gh);
      var shaftH = 300 * u + 90;
      var topY = baseY - shaftH;
      var riding = elevatorRide && elevatorRide.el === el;
      var cabinOff = 0; // cabin stays put: hero steps in, screen fades
      // shaft frame
      ctx.fillStyle = layer === 1 ? "rgba(30,24,48,.55)" : "rgba(90,70,50,.20)";
      ctx.fillRect(x - 74 * u - 16, topY - 16, 148 * u + 32, shaftH + 16);
      ctx.strokeStyle = layer === 1 ? "#8a74a0" : "#8a6a4a";
      ctx.lineWidth = 7 * u;
      ctx.strokeRect(x - 74 * u - 16, topY - 16, 148 * u + 32, shaftH + 16);
      // cables
      ctx.strokeStyle = "rgba(60,50,45,.7)"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 34 * u, topY - 16); ctx.lineTo(x - 34 * u, topY + cabinOff);
      ctx.moveTo(x + 34 * u, topY - 16); ctx.lineTo(x + 34 * u, topY + cabinOff);
      ctx.stroke();
      // cabin
      var cabY = baseY - 196 * u - 46 + cabinOff;
      var cabW = 132 * u + 24, cabH = 196 * u + 46;
      softShadow(x + 8, baseY + 6, 76 * u, 12 * u, 0.3);
      var cabGrad = ctx.createLinearGradient(x - cabW / 2, cabY, x + cabW / 2, cabY + cabH);
      cabGrad.addColorStop(0, "#ffe9bd"); cabGrad.addColorStop(1, "#f5c96e");
      rr(x - cabW / 2, cabY, cabW, cabH, 14, cabGrad, "rgba(120,80,30,.6)");
      // roof sign
      rr(x - cabW / 2 - 6, cabY - 40 * u - 12, cabW + 12, 40 * u + 12, 10, "#4a7ab5", "rgba(30,60,110,.55)");
      ctx.fillStyle = "#fff8ea";
      ctx.font = "800 " + Math.round(24 * u + 7) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(el.to === 1 ? "▼ 地下へ" : "▲ 地上へ", x, cabY - 20 * u - 6);
      // doors (open when idle & hero near, closed while riding)
      var near = Math.abs(playerX - el.x) < 190 && layer === el.from;
      // doors stay open while the hero steps into the back, then close
      var openAmt = riding ? 1 - easeInOut(clamp((elevatorRide.t - 0.42) / 0.36, 0, 1))
                           : near ? 1 : 0.25;
      var doorW = cabW / 2 - 8;
      var slide = openAmt * doorW * 0.82;
      ctx.save();
      ctx.beginPath(); ctx.rect(x - cabW / 2 + 8, cabY + 12, cabW - 16, cabH - 24); ctx.clip();
      ctx.fillStyle = "#3a2c4a";
      ctx.fillRect(x - cabW / 2 + 8, cabY + 12, cabW - 16, cabH - 24);
      var innerGlow = ctx.createRadialGradient(x, cabY + 60 * u, 4, x, cabY + 60 * u, cabW * 0.7);
      innerGlow.addColorStop(0, "rgba(255,230,170,.75)"); innerGlow.addColorStop(1, "rgba(255,230,170,0)");
      ctx.fillStyle = innerGlow;
      ctx.fillRect(x - cabW / 2, cabY, cabW, cabH);
      [-1, 1].forEach(function (side) {
        var dx = side < 0 ? x - doorW + -slide + 4 : x + slide - 4;
        var dg = ctx.createLinearGradient(dx, cabY, dx + doorW, cabY);
        dg.addColorStop(0, "#d8b48c"); dg.addColorStop(0.5, "#f0d0a0"); dg.addColorStop(1, "#c49a6a");
        ctx.fillStyle = dg;
        ctx.fillRect(dx, cabY + 12, doorW, cabH - 24);
        ctx.strokeStyle = "rgba(120,80,30,.5)"; ctx.lineWidth = 2.4;
        ctx.strokeRect(dx + 8, cabY + 30, doorW - 16, cabH * 0.42);
        ctx.strokeRect(dx + 8, cabY + cabH * 0.56, doorW - 16, cabH * 0.34);
        circ(dx + doorW / 2, cabY + 58 * u, 13 * u, "#bfe6f5");
        ctx.beginPath(); ctx.arc(dx + doorW / 2, cabY + 58 * u, 13 * u, 0, 6.283);
        ctx.strokeStyle = "#8a6a4a"; ctx.stroke();
      });
      ctx.restore();
      // floor indicator lights
      for (var li = 0; li < 3; li++) {
        var lit = riding ? Math.floor(timeNow / 260) % 3 === li : li === (el.from === 0 ? 2 : 0);
        circ(x - 30 * u + li * 30 * u, cabY + cabH + 14, 7 * u, lit ? "#ffd94d" : "rgba(120,100,80,.45)");
      }
      if (!riding && near) {
        var bob = Math.sin(timeNow / 300) * 6 * u;
        ctx.fillStyle = "#fff8ea";
        ctx.font = "800 " + Math.round(20 * u + 7) + "px 'M PLUS Rounded 1c', sans-serif";
        ctx.textAlign = "center";
        ctx.save(); ctx.translate(x, topY - 58 * u + bob);
        rr(-66 * u - 14, -20 * u - 8, 132 * u + 28, 34 * u + 14, 11, "#e8407a", "rgba(120,30,70,.5)");
        ctx.fillStyle = "#fff8ea";
        ctx.fillText(el.to === 1 ? "のると地下！" : "のると地上！", 0, 8 * u + 4);
        ctx.restore();
      }
    }
  }
  function drawPickups(p) {
    var u = unit();
    for (var i = 0; i < pickupsLive.length; i++) {
      var pk = pickupsLive[i];
      if (pk.taken || pk.layer !== layer) continue;
      var x = pk.x - worldX;
      if (x < -90 || x > W + 90) continue;
      var gh = groundHAt(pk.x, pk.layer);
      var baseElev = (gh === null ? 0 : gh) + 104 + Math.sin(timeNow / 460 + i * 1.8) * 10;
      var y = elevToScreenY(baseElev);
      var cols = { heart:"#e75a67",star:"#ffd94d" };
      var col = cols[pk.kind] || "#ffd94d";
      var glow = ctx.createRadialGradient(x, y, 2, x, y, 66 * u + 18);
      glow.addColorStop(0, "rgba(255,240,190,.75)"); glow.addColorStop(1, "rgba(255,240,190,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, 66 * u + 18, 0, 6.283); ctx.fill();
      ctx.save();
      ctx.translate(x, y); ctx.rotate(Math.sin(timeNow / 620 + i) * 0.09);
      circ(0, 0, 40 * u + 10, "rgba(255,252,244,.92)");
      ctx.beginPath(); ctx.arc(0, 0, 40 * u + 10, 0, 6.283);
      ctx.strokeStyle = col; ctx.lineWidth = 5 * u + 1.5; ctx.stroke();
      circ(-15 * u, -18 * u, 11 * u, "rgba(255,255,255,.8)");
      if(pk.kind==="heart"){
        var h=32*u+7;ctx.fillStyle="#e95665";ctx.beginPath();ctx.moveTo(0,h*.69);
        ctx.bezierCurveTo(-h*1.4,-h*.15,-h*.84,-h*1.13,0,-h*.42);
        ctx.bezierCurveTo(h*.84,-h*1.13,h*1.4,-h*.15,0,h*.69);ctx.fill();
        ctx.fillStyle="#ffb6bb";ctx.beginPath();ctx.ellipse(-h*.35,-h*.29,h*.18,h*.11,-.7,0,Math.PI*2);ctx.fill();
      }else if (pk.kind === "gun") drawGunIcon(0, 2 * u, u * 1.15, 1);
      else if (pk.kind === "magic") drawWandIcon(0, 0, u * 1.15);
      else if (pk.kind === "ammo") {
        for (var ab = -1; ab <= 1; ab++) {
          rr(ab * 17 * u - 6 * u, -18 * u, 12 * u, 34 * u, 4 * u, "#f5b93c", "rgba(140,90,10,.55)");
          poly([[ab * 17 * u - 6 * u, -18 * u], [ab * 17 * u, -30 * u], [ab * 17 * u + 6 * u, -18 * u]], "#e8402f");
        }
      } else {
        starPath(0, 0, 27 * u + 6, Math.sin(timeNow / 500) * 0.25);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
        ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2.6; ctx.stroke();
        circ(-8 * u, -3 * u, 3.4 * u, "#4a3421");
        circ(8 * u, -3 * u, 3.4 * u, "#4a3421");
        ctx.strokeStyle = "#a04a3a"; ctx.lineWidth = 3.4 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(0, 4 * u, 9 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      }
      ctx.restore();
      var labels = {heart:"回復 ♥",star:"スター！"};
      ctx.font = "800 " + Math.round(17 * u + 6) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(74,52,33,.75)";
      ctx.strokeText(labels[pk.kind], x, y + 62 * u + 16);
      ctx.fillStyle = "#fff8ea";
      ctx.fillText(labels[pk.kind], x, y + 62 * u + 16);
    }
  }
  function drawGunIcon(x, y, u, dirSign) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dirSign, 1);
    rr(-26 * u, -9 * u, 44 * u, 17 * u, 5 * u, "#5a6274", "rgba(30,34,48,.6)");
    rr(14 * u, -6 * u, 20 * u, 10 * u, 3 * u, "#39404f");
    poly([[-16 * u, 7 * u], [-2 * u, 7 * u], [-6 * u, 30 * u], [-20 * u, 28 * u]], "#8a5a38", "rgba(80,50,25,.55)");
    circ(-8 * u, 0, 5.5 * u, "#ffd94d");
    starPath(38 * u, -1 * u, 9 * u, timeNow / 300);
    ctx.fillStyle = "#ffb03a"; ctx.fill();
    ctx.restore();
  }
  function drawWandIcon(x, y, u) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5);
    ctx.strokeStyle = "#8a5a38"; ctx.lineWidth = 7 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 30 * u); ctx.lineTo(0, -16 * u); ctx.stroke();
    starPath(0, -28 * u, 19 * u, timeNow / 700);
    ctx.fillStyle = "#ffd94d"; ctx.fill();
    ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2.4; ctx.stroke();
    circ(-5 * u, -30 * u, 2.6 * u, "#4a3421");
    circ(5 * u, -30 * u, 2.6 * u, "#4a3421");
    [-1, 1].forEach(function (side) {
      starPath(side * 24 * u, -8 * u + Math.sin(timeNow / 340 + side) * 4 * u, 7 * u, timeNow / 500);
      ctx.fillStyle = "#f58ac0"; ctx.fill();
    });
    ctx.restore();
  }

