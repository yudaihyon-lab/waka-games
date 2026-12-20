"use strict";
  // ================= GROUND PLANE =================
  function drawGround(p) {
    if (isForest() && layer === 0) { drawForestFloor(p); return; }
    var u = unit(), gy = groundY();
    var walkTop = gy + 14 * u, walkH = H * 0.072;
    var roadY = walkTop + walkH;

    // grass verge with torn-paper scalloped edge
    var gg = ctx.createLinearGradient(0, gy - 26 * u, 0, walkTop + 6);
    gg.addColorStop(0, p.grassLight); gg.addColorStop(1, p.grassShade);
    ctx.fillStyle = gg; ctx.fillRect(-10, gy - 16 * u, W + 20, walkTop - gy + 22 * u);
    ctx.fillStyle = p.grass;
    var sc = 34 * u, scOff = -(worldX * 0.92 % sc);
    for (var sx3 = scOff - sc; sx3 < W + sc; sx3 += sc) {
      ctx.beginPath(); ctx.arc(sx3 + sc / 2, gy - 14 * u, sc / 2, Math.PI, 6.283); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-10, gy - 16 * u, W + 20, 2);
    // grass tufts + flowers in the verge (plane speed)
    var tSpacing = 74, tStart = Math.floor(worldX / tSpacing) - 1;
    var tCount = Math.ceil(W / tSpacing) + 3;
    var fcols = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c", "#c9a0e8"];
    for (var i = 0; i < tCount; i++) {
      var idx = tStart + i;
      var tx = idx * tSpacing - worldX + hash(idx * 3) * 40;
      var ty = gy + 8 * u + hash(idx * 5) * 6 * u;
      var sway = Math.sin(timeNow / 700 + idx * 1.7) * 2.4 * u;
      ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.6 * u; ctx.lineCap = "round";
      for (var bl = -1; bl <= 1; bl++) {
        ctx.beginPath(); ctx.moveTo(tx + bl * 5 * u, ty);
        ctx.quadraticCurveTo(tx + bl * 7 * u + sway, ty - 11 * u, tx + bl * 10 * u + sway * 1.6, ty - 17 * u);
        ctx.stroke();
      }
      if (hash(idx * 7) > 0.42) {
        var fx = tx + 16 * u, fy = ty - 13 * u;
        ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.2 * u;
        ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx + sway, fy); ctx.stroke();
        for (var pt2 = 0; pt2 < 5; pt2++) {
          var pa = pt2 * 6.283 / 5;
          circ(fx + sway + Math.cos(pa) * 5 * u, fy + Math.sin(pa) * 5 * u, 4.2 * u,
               fcols[Math.abs(idx) % 5]);
        }
        circ(fx + sway, fy, 3.4 * u, "#ffd94d");
      }
    }

    // sidewalk: warm paper tiles with perspective seams
    var wg = ctx.createLinearGradient(0, walkTop, 0, roadY);
    wg.addColorStop(0, shade(p.walk.charAt(0) === "#" ? p.walk : "#f4e4c0", 1.04));
    wg.addColorStop(1, p.walkShade);
    ctx.fillStyle = wg; ctx.fillRect(-10, walkTop, W + 20, walkH);
    ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(-10, walkTop, W + 20, 2.4);
    var tile = 96, tileOff = -(worldX % tile);
    ctx.strokeStyle = "rgba(90,60,30,.24)"; ctx.lineWidth = 2;
    for (var vx = tileOff - tile; vx < W + tile; vx += tile) {
      ctx.beginPath(); ctx.moveTo(vx, walkTop); ctx.lineTo(vx - 16, roadY); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-10, walkTop + walkH * 0.52); ctx.lineTo(W + 10, walkTop + walkH * 0.52);
    ctx.strokeStyle = "rgba(90,60,30,.15)"; ctx.stroke();
    // scattered paper confetti on the walk
    var cSpacing = 130, cStart = Math.floor(worldX / cSpacing) - 1;
    for (var ci = 0; ci < Math.ceil(W / cSpacing) + 3; ci++) {
      var cidx = cStart + ci;
      for (var cf = 0; cf < 3; cf++) {
        var cfx = cidx * cSpacing - worldX + hash(cidx * 11 + cf) * 110;
        var cfy = walkTop + 8 + hash(cidx * 13 + cf) * (walkH - 14);
        ctx.save(); ctx.translate(cfx, cfy); ctx.rotate(hash(cidx * 17 + cf) * 3.14);
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = fcols[Math.abs(cidx + cf) % 5];
        ctx.fillRect(-5 * u, -2 * u, 10 * u, 4 * u);
        ctx.restore();
      }
    }

    // curb with painted stripes
    ctx.fillStyle = p.curb; ctx.fillRect(-10, roadY, W + 20, 11 * u);
    var curbOff = -(worldX * 1.04 % (64 * u));
    for (var cbx = curbOff - 64 * u; cbx < W + 64 * u; cbx += 64 * u) {
      poly([[cbx, roadY], [cbx + 32 * u, roadY], [cbx + 26 * u, roadY + 11 * u], [cbx - 6 * u, roadY + 11 * u]],
           darkQuery.matches ? "#8a7a5c" : "#fff6e8");
    }

    // road
    var rdg = ctx.createLinearGradient(0, roadY, 0, H);
    rdg.addColorStop(0, shade(p.road.charAt(0) === "#" ? p.road : "#82889c", 1.06));
    rdg.addColorStop(1, shade(p.road.charAt(0) === "#" ? p.road : "#82889c", 0.8));
    ctx.fillStyle = rdg; ctx.fillRect(-10, roadY + 11 * u, W + 20, H - roadY);
    // crosswalk every so often
    var cwSpacing = 1150, cwStart = Math.floor((worldX * 1.08) / cwSpacing) - 1;
    for (var cw = 0; cw < Math.ceil(W / cwSpacing) + 3; cw++) {
      var cwx = (cwStart + cw) * cwSpacing - worldX * 1.08 + 200;
      ctx.save(); ctx.globalAlpha = 0.85;
      for (var stripe = 0; stripe < 5; stripe++) {
        var sy4 = roadY + 26 * u + stripe * ((H - roadY - 34 * u) / 5);
        poly([[cwx, sy4], [cwx + 120 * u, sy4], [cwx + 108 * u, sy4 + (H - roadY) / 9], [cwx - 12 * u, sy4 + (H - roadY) / 9]],
             "#fffaf0");
      }
      ctx.restore();
    }
    // centre dashes
    var dSpacing = 138, dOff = -(worldX * 1.1 % dSpacing);
    var dashY = roadY + 11 * u + (H - roadY - 11 * u) * 0.42;
    for (var dx2 = dOff - dSpacing; dx2 < W + dSpacing; dx2 += dSpacing) {
      poly([[dx2, dashY], [dx2 + 64 * u, dashY], [dx2 + 55 * u, dashY + 10 * u], [dx2 - 9 * u, dashY + 10 * u]],
           p.roadLine);
    }
    // manhole + puddle sheen
    var mSpacing = 720, mStart = Math.floor((worldX * 1.1) / mSpacing) - 1;
    for (var mi = 0; mi < Math.ceil(W / mSpacing) + 3; mi++) {
      var midx = mStart + mi;
      var mx2 = midx * mSpacing - worldX * 1.1 + 320;
      var my2 = roadY + (H - roadY) * 0.72;
      ell(mx2, my2, 34 * u, 11 * u, "rgba(40,42,60,.55)");
      ell(mx2, my2 - 2 * u, 30 * u, 9 * u, "rgba(255,255,255,.14)");
      ell(mx2 + 260 * u, my2 - 26 * u, 66 * u, 13 * u,
          darkQuery.matches ? "rgba(160,180,240,.2)" : "rgba(190,230,250,.4)");
      ell(mx2 + 240 * u, my2 - 29 * u, 26 * u, 5 * u, "rgba(255,255,255,.5)");
    }
    // fold sheen sweeping the road
    poly([[W * 0.1, roadY], [W * 0.62, roadY], [W * 0.95, H], [W * 0.4, H]], "rgba(255,255,255,.05)");
  }

  // Stage 1 ground plane: grass verge, a dirt path with stepping
  // stones, then leaf-littered forest floor to the bottom edge.
  function drawForestFloor(p) {
    var u = unit(), gy = groundY();
    var pathTop = gy + 16 * u, pathH = H * 0.075, floorY = pathTop + pathH;
    // grass verge with torn-paper scalloped edge
    var gg = ctx.createLinearGradient(0, gy - 26 * u, 0, pathTop + 6);
    gg.addColorStop(0, p.grassLight); gg.addColorStop(1, p.grassShade);
    ctx.fillStyle = gg; ctx.fillRect(-10, gy - 16 * u, W + 20, pathTop - gy + 22 * u);
    ctx.fillStyle = p.grass;
    var sc = 34 * u, scOff = -(worldX * 0.92 % sc);
    for (var sx3 = scOff - sc; sx3 < W + sc; sx3 += sc) {
      ctx.beginPath(); ctx.arc(sx3 + sc / 2, gy - 14 * u, sc / 2, Math.PI, 6.283); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-10, gy - 16 * u, W + 20, 2);
    // grass tufts, flowers and small stones in the verge
    var tSpacing = 74, tStart = Math.floor(worldX / tSpacing) - 1;
    var fcols = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c", "#c9a0e8"];
    for (var i = 0; i < Math.ceil(W / tSpacing) + 3; i++) {
      var idx = tStart + i;
      var tx = idx * tSpacing - worldX + hash(idx * 3) * 40;
      var ty = gy + 9 * u + hash(idx * 5) * 6 * u;
      var sway = Math.sin(timeNow / 700 + idx * 1.7) * 2.4 * u;
      ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.6 * u; ctx.lineCap = "round";
      for (var bl = -1; bl <= 1; bl++) {
        ctx.beginPath(); ctx.moveTo(tx + bl * 5 * u, ty);
        ctx.quadraticCurveTo(tx + bl * 7 * u + sway, ty - 11 * u, tx + bl * 10 * u + sway * 1.6, ty - 17 * u);
        ctx.stroke();
      }
      if (hash(idx * 7) > 0.42) {
        var fx = tx + 16 * u, fy = ty - 13 * u;
        ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.2 * u;
        ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx + sway, fy); ctx.stroke();
        for (var pt2 = 0; pt2 < 5; pt2++) {
          var pa = pt2 * 6.283 / 5;
          circ(fx + sway + Math.cos(pa) * 5 * u, fy + Math.sin(pa) * 5 * u, 4.2 * u, fcols[Math.abs(idx) % 5]);
        }
        circ(fx + sway, fy, 3.4 * u, "#ffd94d");
      } else if (hash(idx * 11) > 0.5) {
        ell(tx + 22 * u, ty - 2 * u, 10 * u, 6 * u, "#b8b0a0");
        ell(tx + 19 * u, ty - 5 * u, 6 * u, 4 * u, "#d4ccbc");
      }
    }
    // dirt path
    var pg = ctx.createLinearGradient(0, pathTop, 0, floorY);
    pg.addColorStop(0, "#e8cf9e"); pg.addColorStop(1, "#cfa96e");
    ctx.fillStyle = pg; ctx.fillRect(-10, pathTop, W + 20, pathH);
    ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(-10, pathTop, W + 20, 2.4);
    // stepping stones + leaf litter on the path
    var sSpacing = 158, sStart = Math.floor(worldX / sSpacing) - 1;
    for (var si = 0; si < Math.ceil(W / sSpacing) + 3; si++) {
      var sidx = sStart + si;
      var stx = sidx * sSpacing - worldX + hash(sidx * 13) * 60;
      var sty = pathTop + pathH * (0.34 + hash(sidx * 17) * 0.34);
      ell(stx, sty, 34 * u, 10 * u, "rgba(120,95,60,.35)");
      ell(stx, sty - 3 * u, 32 * u, 9.5 * u, "#cfc4ae");
      ell(stx - 8 * u, sty - 5 * u, 18 * u, 5.5 * u, "#e6dcc4");
      for (var lf = 0; lf < 3; lf++) {
        var lfx = stx + 44 * u + hash(sidx * 19 + lf) * 70;
        var lfy = pathTop + 8 + hash(sidx * 23 + lf) * (pathH - 14);
        ctx.save(); ctx.translate(lfx, lfy); ctx.rotate(hash(sidx * 29 + lf) * 3.14);
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = ["#e8a83c", "#c97a3c", "#7cc46a"][lf % 3];
        ell(0, 0, 8 * u, 4 * u, ctx.fillStyle);
        ctx.restore();
      }
    }
    // forest floor below the path: deep grass into shadowed earth
    var fg2 = ctx.createLinearGradient(0, floorY, 0, H);
    fg2.addColorStop(0, shade(p.grassShade, 0.92));
    fg2.addColorStop(0.45, "#3d7a3c"); fg2.addColorStop(1, "#2c5c34");
    ctx.fillStyle = fg2; ctx.fillRect(-10, floorY, W + 20, H - floorY + 10);
    ctx.fillStyle = "rgba(255,246,200,.28)"; ctx.fillRect(-10, floorY, W + 20, 2.4);
    // near grass blades + roots sweeping past (faster than the path)
    var bSpacing = 96, bStart = Math.floor((worldX * 1.12) / bSpacing) - 1;
    for (var bi = 0; bi < Math.ceil(W / bSpacing) + 3; bi++) {
      var bidx = bStart + bi;
      var bx2 = bidx * bSpacing - worldX * 1.12 + hash(bidx * 7) * 44;
      var by2 = floorY + 16 * u + hash(bidx * 11) * (H - floorY - 30 * u);
      var bsway = Math.sin(timeNow / 620 + bidx * 2.1) * 3 * u;
      ctx.strokeStyle = "rgba(30,80,36,.75)"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
      for (var bb = -1; bb <= 1; bb++) {
        ctx.beginPath(); ctx.moveTo(bx2 + bb * 6 * u, by2);
        ctx.quadraticCurveTo(bx2 + bb * 8 * u + bsway, by2 - 14 * u, bx2 + bb * 12 * u + bsway * 1.7, by2 - 22 * u);
        ctx.stroke();
      }
      if (hash(bidx * 13) > 0.62) ell(bx2 + 26 * u, by2 - 3 * u, 13 * u, 7 * u, "rgba(190,180,160,.8)");
    }
    poly([[W * 0.08, floorY], [W * 0.55, floorY], [W * 0.9, H], [W * 0.36, H]], "rgba(255,250,200,.06)");
  }

  // collectible spinning coins on the hero plane
  var COIN_SPACING = 470;
  function coinLayerAt(worldCoinX) {
    if (gameState === "home") return 0;
    var els = stage().elevators;
    for (var i = 0; i + 1 < els.length; i += 2) {
      if (worldCoinX > els[i].x + 80 && worldCoinX < els[i + 1].x - 40) return 1;
    }
    return 0;
  }
  function coinPos(idx) {
    var u = unit();
    var high = ((idx % 3) + 3) % 3 === 2;
    var wx = idx * COIN_SPACING + 240;
    var lay = coinLayerAt(wx);
    var gh = gameState === "home" ? 0 : groundHAt(wx, lay);
    if (gh === null) gh = 40; // coin arc over a hole
    return {
      x: wx - worldX, wx: wx, layer: lay,
      y: feetBaseY() - gh - (high ? 150 : 78) * Math.max(u, 0.55)
         + Math.sin(timeNow / 480 + idx * 1.3) * 6 * u,
      high: high
    };
  }
  function drawCoins(p) {
    var u = unit();
    var start = Math.floor(worldX / COIN_SPACING) - 1;
    var count = Math.ceil(W / COIN_SPACING) + 3;
    for (var i = 0; i < count; i++) {
      var idx = start + i;
      if (coinsCollected[idx]) continue;
      if (gameState !== "home" && (idx < 1 || idx * COIN_SPACING + 240 > goalX() - 160)) continue;
      var pos = coinPos(idx);
      if (gameState !== "home" && pos.layer !== layer) continue;
      if (pos.x < -60 || pos.x > W + 60) continue;
      var spin = Math.abs(Math.cos(timeNow / 380 + idx * 0.9));
      var rx = (5 + spin * 15) * u, ry = 21 * u;
      // bloom
      var g = ctx.createRadialGradient(pos.x, pos.y, 2, pos.x, pos.y, 46 * u);
      g.addColorStop(0, "rgba(255,217,77,.45)"); g.addColorStop(1, "rgba(255,217,77,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 46 * u, 0, 6.283); ctx.fill();
      softShadow(pos.x + 4, pos.y + (pos.high ? 150 : 78) * Math.max(u, 0.55) + 6, 20 * u, 6 * u, pos.high ? 0.1 : 0.22);
      ell(pos.x, pos.y, rx, ry, "#e8a81c");
      ell(pos.x, pos.y, rx * 0.78, ry * 0.82, "#ffd94d");
      ell(pos.x, pos.y, rx * 0.52, ry * 0.6, "#ffe98a");
      if (spin > 0.35) {
        starPath(pos.x, pos.y, 9 * u * spin);
        ctx.fillStyle = "#e8a81c"; ctx.fill();
      }
      ell(pos.x - rx * 0.35, pos.y - ry * 0.45, rx * 0.22, ry * 0.16, "rgba(255,255,255,.85)");
    }
  }

