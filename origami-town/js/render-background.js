"use strict";
  // ================= BACKGROUND (soft / out of focus) =================
  function drawSky(p) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, p.skyTop); g.addColorStop(0.55, p.skyMid); g.addColorStop(1, p.skyBot);
    ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);

    var u = unit();
    var sx = W * 0.83, sy = H * 0.17, sr = 46 * u;

    // rainbow of paper strips, far left, drifting very slowly
    if (!darkQuery.matches) {
      var rx = W * 0.1 - (worldX * 0.03 % 60), ry = groundY() + 30;
      var bands = ["#ff8a7a", "#ffb03a", "#ffd94d", "#7cc46a", "#5ab5d6", "#b58ae0"];
      ctx.save(); ctx.globalAlpha = 0.5; ctx.lineCap = "butt";
      for (var b = 0; b < bands.length; b++) {
        ctx.beginPath();
        ctx.arc(rx, ry, (300 - b * 17) * u, Math.PI * 1.02, Math.PI * 1.98);
        ctx.strokeStyle = bands[b]; ctx.lineWidth = 16 * u; ctx.stroke();
      }
      ctx.restore();
    } else {
      // stars
      for (var s = 0; s < 110; s++) {
        var stx = (hash(s * 3) * (W + 200) - worldX * 0.02 % (W + 200) + W + 200) % (W + 200) - 100;
        var sty = hash(s * 7) * H * 0.55;
        var tw = 0.4 + 0.6 * Math.abs(Math.sin(timeNow / 900 + s));
        ctx.save(); ctx.globalAlpha = tw * 0.9;
        circ(stx, sty, (hash(s * 11) * 1.6 + 0.7), "#fff6da");
        ctx.restore();
      }
    }

    // sun / moon bloom
    var bloom = ctx.createRadialGradient(sx, sy, sr * 0.4, sx, sy, sr * 5.2);
    bloom.addColorStop(0, "rgba(" + p.glow + ",.55)");
    bloom.addColorStop(0.35, "rgba(" + p.glow + ",.18)");
    bloom.addColorStop(1, "rgba(" + p.glow + ",0)");
    ctx.fillStyle = bloom;
    ctx.fillRect(sx - sr * 5.2, sy - sr * 5.2, sr * 10.4, sr * 10.4);

    // god rays
    if (!darkQuery.matches) {
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(timeNow / 90000);
      ctx.fillStyle = "rgba(255,244,190,.10)";
      for (var r2 = 0; r2 < 6; r2++) {
        ctx.rotate(Math.PI / 3);
        poly([[0, 0], [H * 1.15, -H * 0.07], [H * 1.15, H * 0.07]], "rgba(255,244,190,.055)");
      }
      ctx.restore();
    }

    // origami sun with folded triangular rays
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(timeNow / 26000 + worldX * 0.0001);
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      poly([
        [Math.cos(a) * sr * 1.02, Math.sin(a) * sr * 1.02],
        [Math.cos(a + Math.PI / 12) * sr * (i % 2 ? 1.42 : 1.66), Math.sin(a + Math.PI / 12) * sr * (i % 2 ? 1.42 : 1.66)],
        [Math.cos(a + Math.PI / 6) * sr * 1.02, Math.sin(a + Math.PI / 6) * sr * 1.02]
      ], i % 2 ? p.sunShade : p.sun);
    }
    ctx.restore();
    circ(sx, sy, sr, p.sun);
    poly([[sx - sr, sy + sr * 0.1], [sx + sr, sy - sr * 0.25], [sx + sr * 0.2, sy + sr]], "rgba(0,0,0,.07)");
    crease(sx - sr * 0.7, sy - sr * 0.7, sx + sr * 0.55, sy + sr * 0.8, 0.1);
    if (darkQuery.matches) {
      circ(sx + sr * 0.48, sy - sr * 0.28, sr * 0.8, p.skyTop);
      circ(sx - sr * 0.35, sy + sr * 0.3, sr * 0.13, "rgba(0,0,0,.08)");
      circ(sx - sr * 0.1, sy - sr * 0.45, sr * 0.09, "rgba(0,0,0,.08)");
    } else {
      // sleepy happy face on the sun
      ctx.strokeStyle = "rgba(150,90,20,.55)"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(sx - sr * 0.34, sy - sr * 0.08, sr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx + sr * 0.34, sy - sr * 0.08, sr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy + sr * 0.12, sr * 0.3, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.save(); ctx.globalAlpha = 0.45;
      ell(sx - sr * 0.55, sy + sr * 0.22, sr * 0.17, sr * 0.11, "#ff9d5c");
      ell(sx + sr * 0.55, sy + sr * 0.22, sr * 0.17, sr * 0.11, "#ff9d5c");
      ctx.restore();
    }

    drawClouds(p);
    drawBirds(p);
    drawBalloon(p);
  }

  function cloudShape(x, y, s, p, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alpha;
    var puffs = [[-56, 10, 27], [-28, -8, 35], [6, -15, 40], [40, -6, 33], [66, 10, 24]];
    function silhouette(fill, dy) {
      for (var i = 0; i < puffs.length; i++) circ(puffs[i][0], puffs[i][1] + dy, puffs[i][2], fill);
      poly([[-72, 12 + dy], [78, 12 + dy], [62, 30 + dy], [-54, 30 + dy]], fill);
    }
    // cast shadow copy, offset down-right (paper floating over sky)
    ctx.save(); ctx.translate(11, 15); ctx.globalAlpha = alpha * 0.15;
    silhouette("#3a5a78", 0);
    ctx.restore();
    silhouette(p.cloudShade, 8);       // shaded underside peeking out
    silhouette(p.cloud, 0);
    // fold facets on the puffs
    poly([[-28, -43], [6, -55], [2, 18], [-34, 18]], "rgba(255,255,255,.45)");
    poly([[40, -39], [66, -14], [58, 18], [34, 18]], "rgba(0,0,0,.05)");
    crease(-28, -40, -18, 20, 0.07); crease(38, -36, 30, 20, 0.07);
    ctx.restore();
  }
  function drawClouds(p) {
    var u = unit();
    var layers = [
      { f: 0.1, spacing: 520, yBase: 0.06, yVar: 0.1, s: 0.75, a: 0.75 },
      { f: 0.2, spacing: 380, yBase: 0.1, yVar: 0.18, s: 1.05, a: 0.95 }
    ];
    for (var L = 0; L < layers.length; L++) {
      var lay = layers[L];
      var start = Math.floor((worldX * lay.f) / lay.spacing) - 1;
      var count = Math.ceil(W / lay.spacing) + 3;
      for (var i = 0; i < count; i++) {
        var idx = start + i;
        var cx = idx * lay.spacing - worldX * lay.f + hash(idx * 3 + L * 40) * 150
               + Math.sin(timeNow / 6000 + idx) * 6;
        var cy = H * (lay.yBase + hash(idx * 5 + L * 40) * lay.yVar);
        cloudShape(cx, cy, lay.s * (0.75 + hash(idx * 7 + L) * 0.7) * u, p, lay.a);
      }
    }
  }

  function drawBirds(p) {
    // little origami cranes gliding across
    var u = unit();
    for (var i = 0; i < 5; i++) {
      var span = W + 500;
      var bx = ((hash(i * 13) * span + timeNow / (26 + i * 7) - worldX * 0.06) % span + span) % span - 250;
      var by = H * (0.14 + hash(i * 17) * 0.2) + Math.sin(timeNow / 700 + i * 2) * 9;
      var flap = Math.sin(timeNow / 180 + i * 1.7) * 0.55;
      ctx.save(); ctx.translate(bx, by); ctx.scale(u * (0.8 + hash(i) * 0.5), u * (0.8 + hash(i) * 0.5));
      var col = darkQuery.matches ? "#cdd6f2" : "#ffffff";
      var colS = darkQuery.matches ? "#9aa6cc" : "#d8e8f0";
      poly([[-16, 2], [0, -3 - flap * 9], [4, 3]], col);            // far wing
      poly([[0, -2], [20, 1], [2, 5], [-12, 4]], colS);            // body
      poly([[-2, 2], [8, -14 - flap * 12], [12, 2]], col);         // near wing
      poly([[18, 0], [27, -4], [21, 3]], col);                     // head+beak
      poly([[-11, 3], [-24, -3 - flap * 4], [-13, 6]], colS);      // tail
      ctx.restore();
    }
  }

  function drawBalloon(p) {
    var u = unit();
    var span = 2600;
    var bx = ((900 - worldX * 0.08 + timeNow / 90) % span + span) % span - 300;
    bx = bx / span * (W + 400) - 200;
    var by = H * 0.2 + Math.sin(timeNow / 2400) * 14 * u;
    ctx.save(); ctx.translate(bx, by); ctx.scale(u, u);
    ctx.rotate(Math.sin(timeNow / 3000) * 0.04);
    var stripes = ["#e8402f", "#fff6e8", "#ffb03a", "#fff6e8", "#4a7ab5"];
    for (var i = 0; i < stripes.length; i++) {
      var x0 = -44 + i * 17.6;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 46, 54, 0, 0, 6.283); ctx.clip();
      ctx.fillStyle = stripes[i]; ctx.fillRect(x0, -56, 17.6, 112);
      ctx.restore();
    }
    poly([[0, -54], [46, 0], [20, 50], [0, 54]], "rgba(0,0,0,.08)");
    ell(0, 52, 20, 7, "#c23325");
    ctx.strokeStyle = "rgba(90,60,30,.6)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, 54); ctx.lineTo(-11, 78); ctx.moveTo(16, 54); ctx.lineTo(11, 78);
    ctx.moveTo(0, 56); ctx.lineTo(0, 78); ctx.stroke();
    rr(-14, 78, 28, 20, 3, "#a06a38", "rgba(90,60,30,.4)");
    crease(-14, 88, 14, 88, 0.25);
    ctx.restore();
  }

  function drawFar(p) {
    if (isForest()) { drawForestFar(p); return; }
    var u = unit(), base = groundY() + 8;
    // two mountain ranges
    var ranges = [
      { f: 0.07, spacing: 560, hMin: 210, hVar: 190, col: p.mtnFar, shadeCol: shade(p.mtnFar.charAt(0) === "#" ? p.mtnFar : "#a8cfe0", 0.88), snow: true },
      { f: 0.15, spacing: 440, hMin: 150, hVar: 160, col: p.mtnNear, shadeCol: p.mtnShade, snow: true }
    ];
    for (var R = 0; R < ranges.length; R++) {
      var rg = ranges[R];
      var start = Math.floor((worldX * rg.f) / rg.spacing) - 1;
      var count = Math.ceil(W / rg.spacing) + 3;
      for (var i = 0; i < count; i++) {
        var idx = start + i + R * 100;
        var x = idx * rg.spacing - worldX * rg.f - R * 100 * rg.spacing;
        var hgt = (rg.hMin + hash(idx * 11) * rg.hVar) * u;
        var wdt = rg.spacing * (1.05 + hash(idx * 13) * 0.35);
        var peakX = x + wdt * (0.36 + hash(idx * 17) * 0.26);
        poly([[x, base], [peakX, base - hgt], [x + wdt, base]], rg.col);
        poly([[peakX, base - hgt], [x + wdt, base], [peakX + wdt * 0.1, base]], rg.shadeCol);
        // facet lines
        crease(peakX, base - hgt, x + wdt * 0.3, base, 0.07);
        crease(peakX, base - hgt, x + wdt * 0.72, base, 0.07);
        var sw = wdt * 0.12, sh = hgt * 0.2;
        poly([[peakX - sw, base - hgt + sh], [peakX, base - hgt], [peakX + sw, base - hgt + sh],
              [peakX + sw * 0.4, base - hgt + sh * 0.7], [peakX, base - hgt + sh * 1.08],
              [peakX - sw * 0.45, base - hgt + sh * 0.68]], p.snow);
      }
    }

    drawCastleAndMill(p);

    // rolling patterned hills
    var f = 0.27, spacing = 460;
    var hStart = Math.floor((worldX * f) / spacing) - 1;
    var hCount = Math.ceil(W / spacing) + 3;
    for (var h = 0; h < hCount; h++) {
      var hi = hStart + h;
      var hx = hi * spacing - worldX * f;
      var hh = (120 + hash(hi * 23) * 90) * u;
      var col = hi % 2 ? p.hillA : p.hillB;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(hx + spacing / 2, base + hh * 0.55, spacing * 0.72, hh, 0, Math.PI, 6.283);
      ctx.lineTo(hx + spacing * 1.2, base + 4); ctx.lineTo(hx - spacing * 0.2, base + 4);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.clip();
      // polka-dot paper pattern
      ctx.fillStyle = p.hillDot;
      for (var dy = 0; dy < 5; dy++) for (var dx = 0; dx < 9; dx++) {
        circ(hx + dx * 56 + (dy % 2) * 28, base - hh + 26 + dy * 34, 7, p.hillDot);
      }
      // fold shading on the right flank
      poly([[hx + spacing * 0.55, base - hh], [hx + spacing * 1.2, base], [hx + spacing * 0.55, base]], "rgba(0,0,0,.07)");
      ctx.restore();
      // tiny pine trees + a cottage silhouette on some hills
      for (var t = 0; t < 3; t++) {
        if (hash(hi * 29 + t * 7) < 0.35) continue;
        var tx = hx + 70 + hash(hi * 31 + t) * (spacing - 140);
        var ty = base - hh * (0.55 + hash(hi * 37 + t) * 0.3);
        var ts = (0.5 + hash(hi * 41 + t) * 0.4) * u;
        poly([[tx - 16 * ts, ty], [tx, ty - 44 * ts], [tx + 16 * ts, ty]], shade(p.leaf, 0.8));
        poly([[tx, ty - 44 * ts], [tx + 16 * ts, ty], [tx, ty]], shade(p.leafShade, 0.8));
      }
    }

    // atmospheric haze settling over the distance
    var hz = ctx.createLinearGradient(0, groundY() - 190 * u, 0, groundY() + 10);
    hz.addColorStop(0, "rgba(255,255,255,0)");
    hz.addColorStop(1, p.haze);
    ctx.fillStyle = hz;
    ctx.fillRect(-20, groundY() - 190 * u, W + 40, 200 * u);
  }

  // Stage 1 far background: two paper forest ridges (pine silhouettes)
  // over rolling hills. Pale and hazy so it never reads as terrain.
  function drawForestFar(p) {
    var u = unit(), base = groundY() + 8;
    var ridges = [
      { f: 0.06, hBase: 350, hVar: 100, col: p.mtnFar, pine: "#8fc9a4" },
      { f: 0.14, hBase: 248, hVar: 82, col: p.mtnNear, pine: "#4c9a68" }
    ];
    for (var R = 0; R < ridges.length; R++) {
      var rg = ridges[R], step = 110;
      var start = Math.floor((worldX * rg.f) / step) - 1;
      var count = Math.ceil(W / step) + 3;
      ctx.beginPath(); ctx.moveTo(-30, base + 4);
      var pts = [];
      for (var i = 0; i < count; i++) {
        var idx = start + i;
        var x = idx * step - worldX * rg.f;
        var y = base - (rg.hBase + Math.sin(idx * 0.9 + R * 2.4) * rg.hVar * 0.55
                        + hash(idx * 13 + R * 40) * rg.hVar * 0.45) * u;
        pts.push([x, y]); ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 30, base + 4); ctx.closePath();
      ctx.fillStyle = rg.col; ctx.fill();
      // pine silhouettes standing on the ridge line
      for (var j = 0; j < pts.length; j++) {
        var pidx = start + j;
        if (hash(pidx * 29 + R * 7) < 0.3) continue;
        var tx = pts[j][0] + hash(pidx * 31) * 60, ty = pts[j][1] + 6 * u;
        var th = (46 + hash(pidx * 37) * 42) * u, tw = th * 0.34;
        poly([[tx - tw, ty], [tx, ty - th], [tx + tw, ty]], rg.pine);
        poly([[tx, ty - th], [tx + tw, ty], [tx, ty]], "rgba(0,0,0,.13)");
        poly([[tx - tw * 0.72, ty - th * 0.42], [tx, ty - th * 1.24], [tx + tw * 0.72, ty - th * 0.42]], rg.pine);
      }
    }
    // rolling patterned hills with pine clusters
    var f = 0.27, spacing = 460;
    var hStart = Math.floor((worldX * f) / spacing) - 1;
    var hCount = Math.ceil(W / spacing) + 3;
    for (var h = 0; h < hCount; h++) {
      var hi = hStart + h;
      var hx = hi * spacing - worldX * f;
      var hh = (118 + hash(hi * 23) * 88) * u;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(hx + spacing / 2, base + hh * 0.55, spacing * 0.72, hh, 0, Math.PI, 6.283);
      ctx.lineTo(hx + spacing * 1.2, base + 4); ctx.lineTo(hx - spacing * 0.2, base + 4);
      ctx.closePath(); ctx.fillStyle = hi % 2 ? p.hillA : p.hillB; ctx.fill(); ctx.clip();
      ctx.fillStyle = p.hillDot;
      for (var dy = 0; dy < 5; dy++) for (var dx = 0; dx < 9; dx++)
        circ(hx + dx * 56 + (dy % 2) * 28, base - hh + 26 + dy * 34, 7, p.hillDot);
      poly([[hx + spacing * 0.55, base - hh], [hx + spacing * 1.2, base], [hx + spacing * 0.55, base]], "rgba(0,0,0,.07)");
      ctx.restore();
      for (var t = 0; t < 4; t++) {
        if (hash(hi * 29 + t * 7) < 0.3) continue;
        var px = hx + 60 + hash(hi * 31 + t) * (spacing - 120);
        var py = base - hh * (0.5 + hash(hi * 37 + t) * 0.34);
        var ps = (0.55 + hash(hi * 41 + t) * 0.45) * u;
        poly([[px - 17 * ps, py], [px, py - 48 * ps], [px + 17 * ps, py]], shade(p.leaf, 0.82));
        poly([[px, py - 48 * ps], [px + 17 * ps, py], [px, py]], shade(p.leafShade, 0.82));
      }
    }
    var hz = ctx.createLinearGradient(0, groundY() - 190 * u, 0, groundY() + 10);
    hz.addColorStop(0, "rgba(255,255,255,0)");
    hz.addColorStop(1, p.haze);
    ctx.fillStyle = hz;
    ctx.fillRect(-20, groundY() - 190 * u, W + 40, 200 * u);
  }

  function drawCastleAndMill(p) {
    var u = unit(), base = groundY() + 6, f = 0.11, spacing = 1900;
    var start = Math.floor((worldX * f) / spacing) - 1;
    var count = Math.ceil(W / spacing) + 3;
    for (var i = 0; i < count; i++) {
      var idx = start + i;
      var x = idx * spacing - worldX * f + 260;
      if (((idx % 2) + 2) % 2 === 0) {
        // paper castle on its own knoll
        ctx.save(); ctx.translate(x, base); ctx.scale(u, u);
        ell(0, 4, 190, 34, p.hillB);
        var wall = darkQuery.matches ? "#8a90b8" : "#f2e6ce";
        var wallS = darkQuery.matches ? "#6e749c" : "#dcc9a4";
        var roofC = darkQuery.matches ? "#5a4a8a" : "#e0644a";
        function tower(tx, tw, th) {
          ctx.fillStyle = wall; ctx.fillRect(tx - tw / 2, -th, tw, th);
          poly([[tx, -th], [tx + tw / 2, -th], [tx + tw / 2, 0], [tx, 0]], wallS);
          poly([[tx - tw / 2 - 8, -th], [tx, -th - tw * 1.15], [tx + tw / 2 + 8, -th]], roofC);
          poly([[tx, -th - tw * 1.15], [tx + tw / 2 + 8, -th], [tx, -th]], "rgba(0,0,0,.15)");
          // flag
          ctx.strokeStyle = "rgba(90,60,30,.7)"; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(tx, -th - tw * 1.15); ctx.lineTo(tx, -th - tw * 1.15 - 26); ctx.stroke();
          var wv = Math.sin(timeNow / 240 + tx) * 4;
          poly([[tx, -th - tw * 1.15 - 26], [tx + 30, -th - tw * 1.15 - 19 + wv], [tx, -th - tw * 1.15 - 11]], "#ffd94d");
          // window
          rr(tx - 7, -th + 26, 14, 22, 7, darkQuery.matches ? "#ffd98a" : "#7ab5cc");
        }
        tower(-95, 62, 190); tower(95, 62, 215); tower(0, 84, 265);
        ctx.fillStyle = wall; ctx.fillRect(-95, -130, 190, 130);
        poly([[0, -130], [95, -130], [95, 0], [0, 0]], wallS);
        for (var cr = 0; cr < 7; cr++) ctx.fillRect(-92 + cr * 28, -146, 16, 18);
        // gate + windows
        rr(-24, -72, 48, 72, 22, darkQuery.matches ? "#3a3f66" : "#8a5a38");
        rr(-70, -105, 16, 24, 8, darkQuery.matches ? "#ffd98a" : "#7ab5cc");
        rr(54, -105, 16, 24, 8, darkQuery.matches ? "#ffd98a" : "#7ab5cc");
        ctx.restore();
      } else {
        // windmill with slowly turning paper sails
        ctx.save(); ctx.translate(x, base); ctx.scale(u, u);
        ell(0, 4, 150, 28, p.hillA);
        var bodyC = darkQuery.matches ? "#a89a7e" : "#fff3da";
        poly([[-42, 0], [-26, -215], [26, -215], [42, 0]], bodyC);
        poly([[0, -215], [26, -215], [42, 0], [0, 0]], "rgba(0,0,0,.09)");
        poly([[-34, -215], [0, -262], [34, -215]], darkQuery.matches ? "#6e3a3a" : "#b55a3c");
        rr(-13, -58, 26, 58, 12, "#8a5a38");
        rr(-9, -160, 18, 24, 8, darkQuery.matches ? "#ffd98a" : "#7ab5cc");
        ctx.save(); ctx.translate(0, -228); ctx.rotate(timeNow / 5200);
        for (var b2 = 0; b2 < 4; b2++) {
          ctx.rotate(Math.PI / 2);
          poly([[0, 0], [13, -16], [16, -118], [2, -118]], darkQuery.matches ? "#c9c2ae" : "#ffffff");
          poly([[2, -118], [16, -118], [13, -16], [6, -60]], "rgba(0,0,0,.08)");
          crease(4, -20, 8, -112, 0.12);
        }
        ctx.restore();
        circ(0, -228, 11, "#e0644a"); circ(0, -228, 5, "#ffd94d");
        ctx.restore();
      }
    }
  }

