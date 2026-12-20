"use strict";
  // ================= TOWN (focal plane, sharp) =================
  var TOWN_SPACING = 222, TOWN_F = 0.58;
  function houseGeom(idx) {
    var u = unit();
    var tower = ((idx % 9) + 9) % 9 === 4;
    return {
      w: (tower ? 118 : 146 + hash(idx * 29) * 52) * u,
      h: (tower ? 330 : 168 + hash(idx * 37) * 178) * u,
      tower: tower
    };
  }

  function drawTown(p) {
    var base = groundY() + 2;
    var start = Math.floor((worldX * TOWN_F) / TOWN_SPACING) - 1;
    var count = Math.ceil(W / TOWN_SPACING) + 3;
    var i, idx, x;
    // bunting + string lights strung between rooftops (behind houses' fronts)
    for (i = 0; i < count; i++) {
      idx = start + i;
      x = idx * TOWN_SPACING - worldX * TOWN_F + 16;
      var g1 = houseGeom(idx), g2 = houseGeom(idx + 1);
      var x1 = x + g1.w - 6, y1 = base - g1.h + 26 * unit();
      var x2 = x + TOWN_SPACING + 22, y2 = base - g2.h + 26 * unit();
      drawBunting(x1, y1, x2, y2, idx, p);
    }
    for (i = 0; i < count; i++) {
      idx = start + i;
      x = idx * TOWN_SPACING - worldX * TOWN_F + 16;
      drawHouse(p, x, base, idx);
      var gx = x + houseGeom(idx).w + (TOWN_SPACING - houseGeom(idx).w) / 2 + 8;
      drawGapObject(p, gx, base + 4, idx);
      drawFloatingBlocks(p, x + houseGeom(idx).w / 2, base - houseGeom(idx).h - 74 * unit(), idx);
    }
  }

  // Stage 1 mid background: paper trees, bushes, stumps and mushrooms
  // at town-plane parallax, slightly hazed so the solid terrain (with
  // its bright grass lip and outline) stays clearly readable.
  function drawForestMid(p) {
    var u=unit(),base=groundY()+4;
    if(premiumArt.tree && premiumArt.tree.naturalWidth && premiumArt.bush.naturalWidth){
      var z=Math.floor(worldX*.48/490)-1;
      for(var i=z;i<z+Math.ceil(W/490)+3;i++){
        var h=(360+hash(i*23)*190)*u;
        scenerySprite("tree",i*490-worldX*.48+hash(i*71)*110,base,h*1.04,h,.72,i%2===0);
      }
      z=Math.floor(worldX*.82/330)-1;
      for(var i=z;i<z+Math.ceil(W/330)+3;i++){
        var xx=i*330-worldX*.82+hash(i*17)*65;
        var bh=(95+hash(i*37)*75)*u;
        scenerySprite("bush",xx,base+3,bh*1.58,bh,.88,i%2===0);
      }
      return;
    }
    // taller, hazier back row so the canopy fills the portrait sky
    var backSpacing = 310, backF = 0.42;
    var backStart = Math.floor((worldX * backF) / backSpacing) - 1;
    for (var bi = 0; bi < Math.ceil(W / backSpacing) + 3; bi++) {
      var bidx = backStart + bi;
      var bx3 = bidx * backSpacing - worldX * backF + hash(bidx * 43) * 90;
      ctx.save(); ctx.globalAlpha = 0.5;
      drawTree(p, bx3, base, 2.3 + hash(bidx * 47) * 0.8, bidx + 900, true);
      ctx.restore();
    }
    var spacing = 208;
    var start = Math.floor((worldX * TOWN_F) / spacing) - 1;
    var count = Math.ceil(W / spacing) + 3;
    for (var i = 0; i < count; i++) {
      var idx = start + i;
      var x = idx * spacing - worldX * TOWN_F + hash(idx * 17) * 70;
      var pick = hash(idx * 71);
      ctx.save(); ctx.globalAlpha = 0.92;
      if (pick > 0.22) {
        drawTree(p, x, base, 1.58 + hash(idx * 19) * 0.68, idx, false);
      } else {
        // stump with a sprout + mushrooms
        poly([[x - 30 * u, base], [x - 24 * u, base - 44 * u], [x + 26 * u, base - 44 * u], [x + 32 * u, base]], "#a06a42");
        ell(x, base - 44 * u, 26 * u, 8 * u, "#e8c898");
        ell(x, base - 44 * u, 15 * u, 4.5 * u, "#d9b078");
        ctx.strokeStyle = p.leafShade; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x, base - 46 * u);
        ctx.quadraticCurveTo(x + 4 * u, base - 66 * u, x + 12 * u, base - 76 * u); ctx.stroke();
        ell(x + 20 * u, base - 80 * u, 13 * u, 7 * u, p.leafLight, -0.5);
        ell(x - 4 * u, base - 74 * u, 11 * u, 6 * u, p.leaf, 0.5);
      }
      // bush between the trees
      var bx = x + spacing * 0.52, bw = (150 + hash(idx * 23) * 70) * u, bh = (68 + hash(idx * 29) * 34) * u;
      poly([[bx - bw / 2, base], [bx - bw * 0.34, base - bh], [bx - bw * 0.08, base - bh * 0.72],
            [bx + bw * 0.16, base - bh * 1.08], [bx + bw * 0.4, base - bh * 0.8], [bx + bw / 2, base]],
           shade(p.leaf, 0.88));
      poly([[bx - bw * 0.08, base - bh * 0.72], [bx + bw * 0.16, base - bh * 1.08],
            [bx + bw * 0.4, base - bh * 0.8], [bx + bw / 2, base], [bx, base]], shade(p.leafShade, 0.88));
      var bcols = ["#ff8fab", "#ffd94d", "#ffffff"];
      for (var fl = 0; fl < 6; fl++)
        circ(bx - bw * 0.36 + hash(idx * 31 + fl * 3) * bw * 0.72,
             base - 12 * u - hash(idx * 37 + fl * 5) * bh * 0.55, 4.6 * u, bcols[fl % 3]);
      if (hash(idx * 41) > 0.55) { // little mushroom pair
        var mx = bx + bw * 0.62;
        ctx.fillStyle = "#fff3da"; ctx.fillRect(mx - 5 * u, base - 20 * u, 10 * u, 20 * u);
        poly([[mx - 20 * u, base - 18 * u], [mx, base - 42 * u], [mx + 20 * u, base - 18 * u]], "#e0644a");
        circ(mx - 7 * u, base - 28 * u, 3.6 * u, "#fff8ea");
        circ(mx + 8 * u, base - 24 * u, 2.8 * u, "#fff8ea");
      }
      ctx.restore();
    }
  }

  function drawBunting(x1, y1, x2, y2, idx, p) {
    var u = unit(), sag = 34 * u;
    var mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my + sag * 0.6, x2, y2);
    ctx.strokeStyle = "rgba(90,60,30,.45)"; ctx.lineWidth = 1.8; ctx.stroke();
    var cols = ["#e8402f", "#ffb03a", "#ffd94d", "#5aa464", "#4a7ab5", "#f58ac0"];
    var n = 7;
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n;
      var px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      var py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (my + sag * 0.6) + t * t * y2;
      var sway = Math.sin(timeNow / 500 + idx * 3 + i) * 2.2 * u;
      if (darkQuery.matches) {
        var gl = ctx.createRadialGradient(px, py + 8 * u, 1, px, py + 8 * u, 20 * u);
        gl.addColorStop(0, "rgba(255,217,138,.8)"); gl.addColorStop(1, "rgba(255,217,138,0)");
        ctx.fillStyle = gl;
        ctx.beginPath(); ctx.arc(px, py + 8 * u, 20 * u, 0, 6.283); ctx.fill();
        circ(px, py + 8 * u, 4.4 * u, "#ffe2a0");
      } else {
        poly([[px - 9 * u, py], [px + 9 * u, py], [px + sway, py + 20 * u]], cols[(i + idx) % 6 < 0 ? (i + idx) % 6 + 6 : (i + idx) % 6]);
        poly([[px, py], [px + 9 * u, py], [px + sway, py + 20 * u]], "rgba(0,0,0,.1)");
      }
    }
  }

  function drawHouse(p, x, base, idx) {
    var u = unit(), geom = houseGeom(idx);
    var wdt = geom.w, hgt = geom.h, top = base - hgt;
    if(!geom.tower && premiumArt.shop && premiumArt.shop.naturalWidth){
      var alpha=darkQuery.matches?.68:.91;
      if(scenerySprite("shop",x+wdt*.5,base,wdt*1.12,hgt*1.14,alpha,idx%2===0)){
        if(darkQuery.matches){
          var glow=ctx.createRadialGradient(x+wdt*.52,base-hgt*.28,2,x+wdt*.52,base-hgt*.28,wdt*.5);
          glow.addColorStop(0,"rgba(255,214,121,.25)");glow.addColorStop(1,"rgba(255,205,98,0)");ctx.fillStyle=glow;
          ctx.fillRect(x,base-hgt*.7,wdt,hgt*.7);
        }
        return;
      }
    }
    var body = p.houses[Math.floor(hash(idx * 41) * p.houses.length)];
    var roof = p.roofs[Math.floor(hash(idx * 43) * p.roofs.length)];
    var isShop = !geom.tower && hash(idx * 47) > 0.58;

    // ambient occlusion + cast shadow of the paper house
    softShadow(x + wdt / 2 + 14 * u, base + 6 * u, wdt * 0.62, 20 * u, 0.3);
    ctx.fillStyle = "rgba(50,36,20,.14)";
    ctx.fillRect(x + 9 * u, top + 11 * u, wdt, hgt);

    // body: vertical paper gradient, fold facets, edge light
    var bg = ctx.createLinearGradient(x, top, x + wdt, base);
    bg.addColorStop(0, shade(body, 1.1)); bg.addColorStop(0.55, body); bg.addColorStop(1, shade(body, 0.86));
    ctx.fillStyle = bg; ctx.fillRect(x, top, wdt, hgt);
    poly([[x, top], [x + wdt, top], [x + wdt, base]], "rgba(255,255,255,.13)");
    poly([[x, base], [x + wdt, base], [x, top + hgt * 0.5]], "rgba(0,0,0,.05)");
    // wallpaper stripes / dots on some houses
    var pattern = Math.floor(hash(idx * 97) * 3);
    ctx.save();
    ctx.beginPath(); ctx.rect(x, top, wdt, hgt); ctx.clip();
    if (pattern === 0) {
      ctx.fillStyle = "rgba(255,255,255,.14)";
      for (var sx2 = x + 10 * u; sx2 < x + wdt; sx2 += 26 * u) ctx.fillRect(sx2, top, 9 * u, hgt);
    } else if (pattern === 1) {
      ctx.fillStyle = "rgba(255,255,255,.2)";
      for (var py2 = top + 16 * u; py2 < base; py2 += 34 * u)
        for (var px2 = x + 14 * u; px2 < x + wdt; px2 += 34 * u) circ(px2, py2, 4.4 * u, "rgba(255,255,255,.2)");
    }
    // horizontal floor creases
    for (var fl = 1; fl < 4; fl++) crease(x, top + hgt * fl / 4, x + wdt, top + hgt * fl / 4, 0.07);
    ctx.restore();
    crease(x, top, x + wdt, base, 0.1);
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.2; ctx.strokeRect(x, top, wdt, hgt);
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(x, top, wdt, 2.4); // top edge light

    // roof
    var rh = (38 + hash(idx * 53) * 34) * u;
    var roofType = geom.tower ? 0 : Math.floor(hash(idx * 59) * 3);
    ctx.fillStyle = "rgba(50,36,20,.16)";
    if (roofType === 0) {
      poly([[x - 12 * u + 7, top + 8], [x + wdt / 2 + 7, top - rh + 8], [x + wdt + 12 * u + 7, top + 8]], "rgba(50,36,20,.16)");
      var rg2 = ctx.createLinearGradient(x, top - rh, x + wdt, top);
      rg2.addColorStop(0, shade(roof, 1.12)); rg2.addColorStop(1, shade(roof, 0.82));
      poly([[x - 12 * u, top], [x + wdt / 2, top - rh], [x + wdt + 12 * u, top]], rg2, p.outline);
      poly([[x + wdt / 2, top - rh], [x + wdt + 12 * u, top], [x + wdt / 2, top]], "rgba(0,0,0,.15)");
      // roof tiles
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x - 12 * u, top); ctx.lineTo(x + wdt / 2, top - rh); ctx.lineTo(x + wdt + 12 * u, top);
      ctx.closePath(); ctx.clip();
      ctx.strokeStyle = "rgba(0,0,0,.13)"; ctx.lineWidth = 2;
      for (var tl = 1; tl < 4; tl++) {
        ctx.beginPath();
        ctx.moveTo(x - 14 * u, top - rh * tl / 4 + 6 * u);
        ctx.lineTo(x + wdt + 14 * u, top - rh * tl / 4 + 6 * u);
        ctx.stroke();
      }
      ctx.restore();
      circ(x + wdt / 2, top - rh, 5 * u, "#ffd94d");
    } else if (roofType === 1) {
      poly([[x - 10 * u, top], [x + wdt * 0.2, top - rh], [x + wdt * 0.8, top - rh], [x + wdt + 10 * u, top]], roof, p.outline);
      poly([[x + wdt / 2, top - rh], [x + wdt * 0.8, top - rh], [x + wdt + 10 * u, top], [x + wdt / 2, top]], "rgba(0,0,0,.15)");
      poly([[x + wdt * 0.2, top - rh], [x + wdt * 0.8, top - rh], [x + wdt * 0.8, top - rh + 7 * u], [x + wdt * 0.2, top - rh + 7 * u]], "rgba(255,255,255,.35)");
    } else {
      ctx.fillStyle = roof; ctx.fillRect(x - 7 * u, top - 15 * u, wdt + 14 * u, 17 * u);
      ctx.strokeStyle = p.outline; ctx.strokeRect(x - 7 * u, top - 15 * u, wdt + 14 * u, 17 * u);
      // chimney with drifting paper smoke
      var chx = x + wdt * 0.68;
      ctx.fillStyle = shade(roof, 0.9); ctx.fillRect(chx, top - 48 * u, 20 * u, 36 * u);
      ctx.strokeRect(chx, top - 48 * u, 20 * u, 36 * u);
      for (var sm = 0; sm < 4; sm++) {
        var prog = ((timeNow / 2600 + hash(idx * 3) + sm / 4) % 1);
        var smx = chx + 10 * u + prog * 34 * u + Math.sin(timeNow / 700 + sm * 2) * 4 * u;
        var smy = top - 54 * u - prog * 62 * u;
        ctx.save(); ctx.globalAlpha = 0.5 * (1 - prog);
        circ(smx, smy, (7 + prog * 13) * u, darkQuery.matches ? "#cdd6f2" : "#ffffff");
        circ(smx + 8 * u, smy + 3 * u, (5 + prog * 9) * u, darkQuery.matches ? "#aab6dc" : "#e4f0f6");
        ctx.restore();
      }
    }
    if (hash(idx * 103) > 0.55) tape(x + wdt - 16 * u, top + 12 * u, 52 * u, 0.7);

    if (geom.tower) { drawClockTower(p, x, base, wdt, hgt, top, roof, u); return; }

    // windows with frames, curtains, flower boxes
    var cols = Math.max(2, Math.floor(wdt / (46 * u)));
    var rows = Math.max(2, Math.floor(hgt / (64 * u)));
    var shopTop = isShop ? base - 82 * u : base;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var wx = x + 15 * u + c * ((wdt - 30 * u) / cols);
        var wy = top + 20 * u + r * ((shopTop - top - 34 * u) / Math.max(rows, 1));
        if (wy + 34 * u > shopTop - 8 * u) continue;
        var lit = darkQuery.matches ? hash(idx * 61 + r * 13 + c * 7) > 0.32
                                    : hash(idx * 61 + r * 13 + c * 7) > 0.78;
        if (lit && darkQuery.matches) {
          var wg = ctx.createRadialGradient(wx + 13 * u, wy + 17 * u, 2, wx + 13 * u, wy + 17 * u, 44 * u);
          wg.addColorStop(0, "rgba(255,217,138,.5)"); wg.addColorStop(1, "rgba(255,217,138,0)");
          ctx.fillStyle = wg; ctx.fillRect(wx - 32 * u, wy - 28 * u, 90 * u, 90 * u);
        }
        rr(wx - 3 * u, wy - 3 * u, 32 * u, 40 * u, 4 * u, "#fff8ea", p.outline);
        var glass = ctx.createLinearGradient(wx, wy, wx + 26 * u, wy + 34 * u);
        glass.addColorStop(0, lit ? "#ffe9a8" : shade(p.windowDark.charAt(0) === "#" ? p.windowDark : "#6faecb", 1.25));
        glass.addColorStop(1, lit ? p.windowLit : p.windowDark);
        ctx.fillStyle = glass; ctx.fillRect(wx, wy, 26 * u, 34 * u);
        // curtains
        poly([[wx, wy], [wx + 9 * u, wy], [wx + 5 * u, wy + 20 * u], [wx, wy + 24 * u]], "rgba(255,140,160,.75)");
        poly([[wx + 26 * u, wy], [wx + 17 * u, wy], [wx + 21 * u, wy + 20 * u], [wx + 26 * u, wy + 24 * u]], "rgba(255,140,160,.75)");
        poly([[wx, wy], [wx + 26 * u, wy], [wx, wy + 34 * u]], "rgba(255,255,255,.32)");
        crease(wx + 13 * u, wy, wx + 13 * u, wy + 34 * u, 0.2);
        // flower box on some windows
        if (hash(idx * 71 + r * 5 + c) > 0.55) {
          rr(wx - 4 * u, wy + 36 * u, 34 * u, 10 * u, 3 * u, "#a06a38", p.outline);
          var fcols = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c"];
          for (var fb = 0; fb < 5; fb++) {
            circ(wx + (2 + fb * 6) * u, wy + 35 * u, 4.6 * u, p.leaf);
            circ(wx + (2 + fb * 6) * u, wy + 32 * u, 3.4 * u, fcols[(fb + c) % 4]);
          }
        }
      }
    }

    if (isShop) drawShopfront(p, x, base, wdt, roof, idx, u);
    else {
      var dx = x + wdt * (0.14 + hash(idx * 67) * 0.52);
      softShadow(dx + 18 * u, base + 3 * u, 30 * u, 8 * u, 0.25);
      rr(dx - 4 * u, base - 64 * u, 40 * u, 64 * u, 5 * u, "#fff8ea", p.outline);
      rr(dx, base - 60 * u, 32 * u, 60 * u, 4 * u, roof, p.outline);
      poly([[dx, base - 60 * u], [dx + 32 * u, base - 60 * u], [dx + 16 * u, base - 76 * u]], roof, p.outline);
      rr(dx + 7 * u, base - 52 * u, 18 * u, 20 * u, 8 * u, darkQuery.matches ? "#ffd98a" : "#cdeef7");
      circ(dx + 25 * u, base - 28 * u, 3.4 * u, "#ffd94d");
      // welcome mat + potted plant
      poly([[dx - 6 * u, base], [dx + 38 * u, base], [dx + 44 * u, base + 8 * u], [dx - 12 * u, base + 8 * u]], shade(roof, 0.75));
      drawPotPlant(p, dx + 52 * u, base, 0.8 * u, idx);
    }
  }

  function drawClockTower(p, x, base, wdt, hgt, top, roof, u) {
    var cx = x + wdt / 2;
    circ(cx, top + 74 * u, 42 * u, "#fff8ea");
    ctx.beginPath(); ctx.arc(cx, top + 74 * u, 42 * u, 0, 6.283);
    ctx.strokeStyle = roof; ctx.lineWidth = 7 * u; ctx.stroke();
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      circ(cx + Math.cos(a) * 33 * u, top + 74 * u + Math.sin(a) * 33 * u, i % 3 ? 2.2 * u : 3.6 * u, "#8a6a4a");
    }
    var now = new Date();
    var ha = ((now.getHours() % 12) + now.getMinutes() / 60) * Math.PI / 6 - Math.PI / 2;
    var ma = (now.getMinutes() + now.getSeconds() / 60) * Math.PI / 30 - Math.PI / 2;
    ctx.strokeStyle = "#4a3421"; ctx.lineCap = "round";
    ctx.lineWidth = 6 * u;
    ctx.beginPath(); ctx.moveTo(cx, top + 74 * u);
    ctx.lineTo(cx + Math.cos(ha) * 20 * u, top + 74 * u + Math.sin(ha) * 20 * u); ctx.stroke();
    ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(cx, top + 74 * u);
    ctx.lineTo(cx + Math.cos(ma) * 30 * u, top + 74 * u + Math.sin(ma) * 30 * u); ctx.stroke();
    circ(cx, top + 74 * u, 5 * u, "#e8402f");
    // arched windows + door
    for (var w2 = 0; w2 < 3; w2++)
      rr(cx - 13 * u, top + 150 * u + w2 * 62 * u, 26 * u, 38 * u, 13 * u,
         darkQuery.matches ? "#ffd98a" : "#7ab5cc", p.outline);
    rr(cx - 20 * u, base - 66 * u, 40 * u, 66 * u, 20 * u, roof, p.outline);
    circ(cx + 12 * u, base - 32 * u, 3.4 * u, "#ffd94d");
  }

  function drawShopfront(p, x, base, wdt, roof, idx, u) {
    // big glowing window with goods silhouettes
    var wx = x + 13 * u, ww = wdt * 0.54;
    if (darkQuery.matches) {
      var sg = ctx.createRadialGradient(wx + ww / 2, base - 38 * u, 4, wx + ww / 2, base - 38 * u, ww);
      sg.addColorStop(0, "rgba(255,220,150,.55)"); sg.addColorStop(1, "rgba(255,220,150,0)");
      ctx.fillStyle = sg; ctx.fillRect(wx - ww / 2, base - 38 * u - ww / 2, ww * 2, ww);
    }
    rr(wx - 4 * u, base - 70 * u, ww + 8 * u, 62 * u, 5 * u, "#fff8ea", p.outline);
    var glass = ctx.createLinearGradient(wx, base - 66 * u, wx + ww, base - 8 * u);
    glass.addColorStop(0, darkQuery.matches ? "#ffe2a0" : "#d8f2fa");
    glass.addColorStop(1, darkQuery.matches ? "#f5b95c" : "#a8d8ec");
    ctx.fillStyle = glass; ctx.fillRect(wx, base - 66 * u, ww, 54 * u);
    // shelves of little jars / cakes
    var jarCols = ["#e8402f", "#ffb03a", "#5aa464", "#f58ac0", "#4a7ab5"];
    for (var shelf = 0; shelf < 2; shelf++) {
      var sy3 = base - (44 - shelf * 24) * u;
      ctx.fillStyle = "rgba(120,80,45,.75)"; ctx.fillRect(wx + 5 * u, sy3, ww - 10 * u, 3.4 * u);
      for (var j = 0; j < 4; j++) {
        var jx = wx + (10 + j * (ww / u - 24) / 3.4) * u;
        rr(jx, sy3 - 15 * u, 11 * u, 15 * u, 3 * u, jarCols[(j + shelf + idx) % 5 < 0 ? 0 : (j + shelf + Math.abs(idx)) % 5]);
        circ(jx + 5.5 * u, sy3 - 16 * u, 3.4 * u, "#fff6e8");
      }
    }
    poly([[wx, base - 66 * u], [wx + ww * 0.6, base - 66 * u], [wx, base - 12 * u]], "rgba(255,255,255,.35)");
    // scalloped striped awning
    var aw = ww + 22 * u, stripes = 7, ax0 = x + 4 * u;
    for (var s2 = 0; s2 < stripes; s2++) {
      var ax = ax0 + (aw / stripes) * s2;
      poly([[ax, base - 96 * u], [ax + aw / stripes, base - 96 * u],
            [ax + aw / stripes + 5 * u, base - 72 * u], [ax + 5 * u, base - 72 * u]],
           s2 % 2 ? "#fff6e8" : roof);
      ctx.beginPath();
      ctx.arc(ax + aw / stripes / 2 + 5 * u, base - 72 * u, aw / stripes / 2, 0, Math.PI);
      ctx.fillStyle = s2 % 2 ? "#fff6e8" : roof; ctx.fill();
    }
    ctx.strokeStyle = p.outline; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(ax0, base - 96 * u); ctx.lineTo(ax0 + aw + 5 * u, base - 96 * u); ctx.stroke();
    // round hanging sign with an icon
    var signX = x + wdt - 26 * u, signY = base - 104 * u;
    ctx.strokeStyle = "rgba(90,60,30,.6)"; ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.moveTo(signX, signY - 26 * u); ctx.lineTo(signX, signY - 15 * u); ctx.stroke();
    circ(signX + 3, signY + 4, 19 * u, "rgba(50,36,20,.18)");
    circ(signX, signY, 19 * u, "#fff8ea");
    ctx.beginPath(); ctx.arc(signX, signY, 19 * u, 0, 6.283);
    ctx.strokeStyle = roof; ctx.lineWidth = 4 * u; ctx.stroke();
    drawIcon(signX, signY, 11 * u, Math.floor(hash(idx * 83) * 4));
    // door + pots
    rr(x + wdt * 0.74, base - 62 * u, 34 * u, 62 * u, 5 * u, roof, p.outline);
    rr(x + wdt * 0.74 + 7 * u, base - 54 * u, 20 * u, 24 * u, 9 * u, darkQuery.matches ? "#ffd98a" : "#cdeef7");
    circ(x + wdt * 0.74 + 27 * u, base - 28 * u, 3.4 * u, "#ffd94d");
    drawPotPlant(p, x + wdt * 0.7, base, 0.85 * u, idx + 3);
  }

  function drawIcon(cx, cy, r, kind) {
    if (kind === 0) { // star
      starPath(cx, cy, r); ctx.fillStyle = "#ffb03a"; ctx.fill();
      ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 1.6; ctx.stroke();
      circ(cx - r * 0.25, cy - r * 0.1, r * 0.11, "#4a3421");
      circ(cx + r * 0.25, cy - r * 0.1, r * 0.11, "#4a3421");
    } else if (kind === 1) { // mushroom
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.15, r, Math.PI, 6.283); ctx.closePath();
      ctx.fillStyle = "#e8402f"; ctx.fill();
      circ(cx - r * 0.45, cy - r * 0.35, r * 0.24, "#ffffff");
      circ(cx + r * 0.4, cy - r * 0.5, r * 0.3, "#ffffff");
      rr(cx - r * 0.42, cy + r * 0.12, r * 0.84, r * 0.78, r * 0.3, "#ffe8c8");
      circ(cx - r * 0.18, cy + r * 0.45, r * 0.1, "#4a3421");
      circ(cx + r * 0.18, cy + r * 0.45, r * 0.1, "#4a3421");
    } else if (kind === 2) { // flower
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        ell(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.44, r * 0.3, "#ff8fab", a);
      }
      circ(cx, cy, r * 0.42, "#ffd94d");
      circ(cx - r * 0.14, cy - r * 0.05, r * 0.09, "#4a3421");
      circ(cx + r * 0.14, cy - r * 0.05, r * 0.09, "#4a3421");
    } else { // coin
      ell(cx, cy, r * 0.78, r, "#ffd94d");
      ell(cx, cy, r * 0.52, r * 0.74, "#ffe98a");
      starPath(cx, cy, r * 0.4); ctx.fillStyle = "#e8a81c"; ctx.fill();
    }
  }

  function drawPotPlant(p, x, base, s, seed) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    poly([[-11, -16], [11, -16], [8, 0], [-8, 0]], "#c96a45");
    poly([[0, -16], [11, -16], [8, 0], [0, 0]], "rgba(0,0,0,.12)");
    rr(-13, -21, 26, 7, 2, "#b55a38");
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + (i - 2) * 0.42;
      ell(Math.cos(a) * 13, -21 + Math.sin(a) * 13, 11, 5.5, i % 2 ? p.leaf : p.leafLight, a);
    }
    circ(0, -34, 5, ["#ff8fab", "#ffd94d", "#ffffff"][Math.abs(seed) % 3]);
    ctx.restore();
  }

  function drawTree(p, x, base, s, seed, dark) {
    var u = unit() * s;
    if(premiumArt.tree && scenerySprite("tree",x,base,185*u,176*u,dark?.65:1,seed%2===0))return;
    softShadow(x + 10 * u, base + 4 * u, 52 * u, 13 * u, 0.28);
    var trunk = dark ? shade(p.trunk, 0.62) : p.trunk;
    var leaf = dark ? shade(p.leaf, 0.6) : p.leaf;
    var leafS = dark ? shade(p.leafShade, 0.6) : p.leafShade;
    var leafL = dark ? shade(p.leafLight, 0.6) : p.leafLight;
    var kind = Math.floor(hash(seed * 13) * 3);
    var sway = Math.sin(timeNow / 1400 + seed) * 0.02;
    ctx.save(); ctx.translate(x, base); ctx.rotate(sway);
    if (kind === 0) { // origami pine
      poly([[-7 * u, 0], [-4 * u, -54 * u], [5 * u, -54 * u], [9 * u, 0]], trunk);
      var tiers = [[52, -44], [42, -86], [31, -124]];
      for (var t = 0; t < 3; t++) {
        var tw = tiers[t][0] * u, ty = tiers[t][1] * u;
        poly([[-tw, ty], [0, ty - 58 * u], [tw, ty]], leaf);
        poly([[0, ty - 58 * u], [tw, ty], [0, ty]], leafS);
        poly([[-tw, ty], [0, ty - 58 * u], [-tw * 0.3, ty]], "rgba(255,255,255,.12)");
      }
      crease(0, -182 * u, 0, -44 * u, 0.12);
      starPath(0, -186 * u, 9 * u); ctx.fillStyle = "#ffd94d"; ctx.fill();
    } else if (kind === 1) { // round lollipop tree with fruit
      poly([[-6 * u, 0], [-3 * u, -66 * u], [4 * u, -66 * u], [8 * u, 0]], trunk);
      poly([[0, -52 * u], [-30 * u, -84 * u], [-22 * u, -90 * u], [2 * u, -62 * u]], trunk);
      poly([[0, -56 * u], [32 * u, -88 * u], [24 * u, -94 * u], [-2 * u, -66 * u]], trunk);
      var blobs = [[0, -118, 52], [-42, -92, 36], [42, -94, 38], [-16, -140, 34], [24, -136, 32]];
      for (var b = 0; b < blobs.length; b++) {
        circ(blobs[b][0] * u + 5, blobs[b][1] * u + 7, blobs[b][2] * u, leafS);
        circ(blobs[b][0] * u, blobs[b][1] * u, blobs[b][2] * u, b % 2 ? leaf : leafL);
        poly([[blobs[b][0] * u - blobs[b][2] * u * 0.7, blobs[b][1] * u - blobs[b][2] * u * 0.5],
              [blobs[b][0] * u, blobs[b][1] * u - blobs[b][2] * u],
              [blobs[b][0] * u + blobs[b][2] * u * 0.4, blobs[b][1] * u - blobs[b][2] * u * 0.3]],
             "rgba(255,255,255,.16)");
      }
      for (var fr = 0; fr < 7; fr++) {
        var fa = hash(seed * 17 + fr) * 6.283, frad = (18 + hash(seed * 19 + fr) * 40) * u;
        circ(Math.cos(fa) * frad, -112 * u + Math.sin(fa) * frad * 0.8, 6 * u, "#e8402f");
        circ(Math.cos(fa) * frad - 2 * u, -114 * u + Math.sin(fa) * frad * 0.8, 2 * u, "#ffb3a0");
      }
    } else { // cherry blossom
      poly([[-7 * u, 0], [-2 * u, -70 * u], [6 * u, -70 * u], [10 * u, 0]], trunk);
      poly([[0, -58 * u], [-38 * u, -96 * u], [-30 * u, -102 * u], [3 * u, -68 * u]], trunk);
      poly([[2 * u, -62 * u], [40 * u, -100 * u], [32 * u, -106 * u], [-1 * u, -72 * u]], trunk);
      var pink = dark ? "#a86a8a" : "#ffb8d4", pinkS = dark ? "#8a5472" : "#f58ac0", pinkL = dark ? "#c084a4" : "#ffd4e6";
      var bl2 = [[0, -126, 50], [-46, -100, 34], [46, -102, 36], [-14, -148, 32], [26, -144, 30]];
      for (var b3 = 0; b3 < bl2.length; b3++) {
        circ(bl2[b3][0] * u + 5, bl2[b3][1] * u + 7, bl2[b3][2] * u, pinkS);
        circ(bl2[b3][0] * u, bl2[b3][1] * u, bl2[b3][2] * u, b3 % 2 ? pink : pinkL);
      }
      for (var pt = 0; pt < 8; pt++)
        circ((hash(seed * 23 + pt) - 0.5) * 110 * u, (-90 - hash(seed * 29 + pt) * 70) * u, 3.4 * u, "#ffffff");
    }
    ctx.restore();
  }

  function drawLamp(p, x, base, s) {
    var u = unit() * s;
    softShadow(x + 16 * u, base + 3 * u, 30 * u, 8 * u, 0.25);
    ctx.strokeStyle = p.lamp; ctx.lineWidth = 6 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - 122 * u);
    ctx.quadraticCurveTo(x, base - 140 * u, x + 28 * u, base - 140 * u); ctx.stroke();
    poly([[x - 10 * u, base], [x + 10 * u, base], [x + 6 * u, base - 16 * u], [x - 6 * u, base - 16 * u]], p.lamp);
    if (darkQuery.matches) {
      var g = ctx.createRadialGradient(x + 32 * u, base - 132 * u, 2, x + 32 * u, base - 132 * u, 78 * u);
      g.addColorStop(0, "rgba(255,217,138,.6)"); g.addColorStop(1, "rgba(255,217,138,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x + 32 * u, base - 132 * u, 78 * u, 0, 6.283); ctx.fill();
      // cone of light
      poly([[x + 32 * u, base - 132 * u], [x - 26 * u, base], [x + 92 * u, base]], "rgba(255,217,138,.09)");
    }
    circ(x + 32 * u, base - 132 * u, 10 * u, p.lampGlow);
    circ(x + 29 * u, base - 136 * u, 3.4 * u, "#ffffff");
    poly([[x + 18 * u, base - 138 * u], [x + 46 * u, base - 138 * u], [x + 32 * u, base - 152 * u]], p.lamp);
  }

  function drawPipe(p, x, base, s) {
    var u = unit() * s;
    softShadow(x + 12 * u, base + 4 * u, 48 * u, 12 * u, 0.3);
    var green = darkQuery.matches ? "#2f7a44" : "#3fae4e";
    var greenD = darkQuery.matches ? "#256636" : "#2f8f3e";
    var greenL = darkQuery.matches ? "#3f9a58" : "#62c46e";
    ctx.fillStyle = green; ctx.fillRect(x - 30 * u, base - 74 * u, 60 * u, 74 * u);
    poly([[x + 8 * u, base - 74 * u], [x + 30 * u, base - 74 * u], [x + 30 * u, base], [x + 8 * u, base]], greenD);
    ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.fillRect(x - 22 * u, base - 74 * u, 10 * u, 74 * u);
    rr(x - 38 * u, base - 98 * u, 76 * u, 28 * u, 6 * u, greenL, "rgba(20,70,30,.45)");
    poly([[x + 10 * u, base - 98 * u], [x + 38 * u, base - 98 * u], [x + 38 * u, base - 70 * u], [x + 10 * u, base - 70 * u]], "rgba(0,0,0,.14)");
    ell(x, base - 96 * u, 30 * u, 8 * u, "#1d5c2a");
    ell(x, base - 97 * u, 24 * u, 5.5 * u, "#123d1c");
    // a paper flower sprouting from the pipe
    var sway = Math.sin(timeNow / 600 + x) * 3 * u;
    ctx.strokeStyle = greenD; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, base - 96 * u);
    ctx.quadraticCurveTo(x + sway, base - 118 * u, x + sway * 1.6, base - 132 * u); ctx.stroke();
    drawIcon(x + sway * 1.6, base - 142 * u, 13 * u, 2);
  }

  function drawGapObject(p, x, base, idx) {
    var pick = hash(idx * 71);
    if (pick > 0.62) drawTree(p, x, base, 0.92, idx, false);
    else if (pick > 0.34) drawLamp(p, x - 14 * unit(), base, 0.95);
    else if (pick > 0.16) drawPipe(p, x, base, 0.9);
    else {
      drawTree(p, x - 16 * unit(), base, 0.7, idx + 50, false);
      drawPotPlant(p, x + 30 * unit(), base, 1.05 * unit(), idx);
    }
  }

  function drawFloatingBlocks(p, cx, cy, idx) {
    if (hash(idx * 107) < 0.45) return;
    var u = unit();
    var bob = Math.sin(timeNow / 640 + idx * 2.1) * 5 * u;
    var kind = Math.floor(hash(idx * 109) * 3);
    softShadow(cx + 8 * u, cy + 52 * u, 44 * u, 10 * u, 0.16);
    ctx.save(); ctx.translate(cx, cy + bob);
    if (kind === 0) { // ? block
      rr(-25 * u, -25 * u, 50 * u, 50 * u, 7 * u, "#f5a623", "rgba(140,80,10,.55)");
      poly([[0, -25 * u], [25 * u, -25 * u], [25 * u, 25 * u], [0, 25 * u]], "rgba(0,0,0,.1)");
      poly([[-25 * u, -25 * u], [25 * u, -25 * u], [25 * u, -17 * u], [-25 * u, -17 * u]], "rgba(255,255,255,.4)");
      var rivets = [[-17, -17], [17, -17], [-17, 17], [17, 17]];
      for (var i = 0; i < 4; i++) circ(rivets[i][0] * u, rivets[i][1] * u, 3 * u, "#c97a12");
      ctx.fillStyle = "#fff6e8";
      ctx.font = "800 " + Math.round(36 * u) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("?", 1, 3 * u);
      ctx.fillStyle = "rgba(160,90,10,.5)";
      ctx.fillText("?", 2.5, 4.5 * u);
    } else if (kind === 1) { // brick row
      for (var b = -1; b <= 1; b++) {
        var bx = b * 52 * u;
        rr(bx - 25 * u, -22 * u, 50 * u, 44 * u, 5 * u, "#c96a45", "rgba(110,50,25,.55)");
        ctx.strokeStyle = "rgba(110,50,25,.5)"; ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        ctx.moveTo(bx - 25 * u, -7 * u); ctx.lineTo(bx + 25 * u, -7 * u);
        ctx.moveTo(bx - 25 * u, 8 * u); ctx.lineTo(bx + 25 * u, 8 * u);
        ctx.moveTo(bx, -22 * u); ctx.lineTo(bx, -7 * u);
        ctx.moveTo(bx - 13 * u, -7 * u); ctx.lineTo(bx - 13 * u, 8 * u);
        ctx.moveTo(bx + 13 * u, -7 * u); ctx.lineTo(bx + 13 * u, 8 * u);
        ctx.moveTo(bx, 8 * u); ctx.lineTo(bx, 22 * u);
        ctx.stroke();
        poly([[bx - 25 * u, -22 * u], [bx + 25 * u, -22 * u], [bx + 25 * u, -15 * u], [bx - 25 * u, -15 * u]], "rgba(255,255,255,.28)");
      }
    } else { // cloud block with a star
      cloudShape(0, 6 * u, 0.62 * u, p, 1);
      starPath(0, -16 * u + Math.sin(timeNow / 420 + idx) * 4 * u, 17 * u, timeNow / 1600);
      ctx.fillStyle = "#ffd94d"; ctx.fill();
      ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2; ctx.stroke();
      circ(-4 * u, -18 * u, 2.2 * u, "#4a3421");
      circ(4 * u, -18 * u, 2.2 * u, "#4a3421");
    }
    ctx.restore();
  }

