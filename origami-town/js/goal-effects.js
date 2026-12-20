"use strict";
  // ================= GAME: goal tape =================
  function drawGoal(p, front) {
    if (layer !== 0) return;
    var u = unit(), feet = elevToScreenY(terrainH(goalX(), 0) || 0);
    var gx = goalX() - worldX;
    if (gx < -320 || gx > W + 320) return;
    var backX = gx + 40, frontX = gx - 44;
    var backTop = feet - 268 * u, frontTop = feet + 16 - 300 * u;
    function pole(x, top, base, big) {
      softShadow(x + 8 * u, base + 4 * u, 30 * u, 8 * u, 0.28);
      ctx.fillStyle = "#fff8ea"; ctx.fillRect(x - 6 * u, top, 12 * u, base - top);
      ctx.fillStyle = "#e8402f";
      for (var yy = top + 14 * u; yy < base - 12 * u; yy += 44 * u)
        poly([[x - 6 * u, yy], [x + 6 * u, yy + 16 * u], [x + 6 * u, yy + 30 * u], [x - 6 * u, yy + 14 * u]], "#e8402f");
      ctx.strokeStyle = p.outline; ctx.lineWidth = 2;
      ctx.strokeRect(x - 6 * u, top, 12 * u, base - top);
      circ(x, top - 4 * u, (big ? 13 : 11) * u, "#ffd94d");
      ctx.beginPath(); ctx.arc(x, top - 4 * u, (big ? 13 : 11) * u, 0, 6.283);
      ctx.strokeStyle = "#c97a12"; ctx.stroke();
      // little pennant
      var wv = Math.sin(timeNow / 220 + x) * 5 * u;
      poly([[x + 6 * u, top + 8 * u], [x + 52 * u, top + 18 * u + wv], [x + 6 * u, top + 32 * u]], "#ffb03a");
    }
    function tapeBand(x1, y1, x2, y2, droop) {
      var segs = 9, th = 24 * u;
      for (var i2 = 0; i2 < segs; i2++) {
        var t1 = i2 / segs, t2 = (i2 + 1) / segs;
        function pt(t) {
          return [lerp(x1, x2, t),
                  lerp(y1, y2, t) + Math.sin(t * Math.PI) * droop +
                  Math.sin(timeNow / 300 + t * 7) * 2.5 * u];
        }
        var a = pt(t1), b = pt(t2);
        poly([[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + th], [a[0], a[1] + th]],
             i2 % 2 ? "#fff8ea" : "#e8402f", "rgba(120,50,30,.35)");
      }
    }
    if (!front) {
      if (isForest()) {
        // the great tree past the tape, light pouring through its canopy
        var treeX = gx + 360, treeBase = feet + 26 * u;
        var rays = [[-210, 0.16], [-70, 0.22], [90, 0.14]];
        for (var ry = 0; ry < rays.length; ry++) {
          var rayTopX = treeX + rays[ry][0] * u;
          poly([[rayTopX - 26 * u, treeBase - 560 * u], [rayTopX + 30 * u, treeBase - 560 * u],
                [gx + rays[ry][0] * 0.4 * u + 74 * u, feet + 10],
                [gx + rays[ry][0] * 0.4 * u - 84 * u, feet + 10]],
               "rgba(255,240,180," + rays[ry][1] + ")");
        }
        var glowG = ctx.createRadialGradient(gx, feet - 130 * u, 8, gx, feet - 130 * u, 330 * u);
        glowG.addColorStop(0, "rgba(255,242,190,.5)");
        glowG.addColorStop(1, "rgba(255,242,190,0)");
        ctx.fillStyle = glowG;
        ctx.beginPath(); ctx.arc(gx, feet - 130 * u, 330 * u, 0, 6.283); ctx.fill();
        softShadow(treeX + 16 * u, treeBase + 4 * u, 150 * u, 22 * u, 0.3);
        // trunk with roots and a hollow
        poly([[treeX - 64 * u, treeBase], [treeX - 34 * u, treeBase - 330 * u],
              [treeX + 40 * u, treeBase - 330 * u], [treeX + 72 * u, treeBase]], p.trunk, p.outline);
        poly([[treeX + 4 * u, treeBase - 330 * u], [treeX + 40 * u, treeBase - 330 * u],
              [treeX + 72 * u, treeBase], [treeX + 22 * u, treeBase]], "rgba(0,0,0,.16)");
        poly([[treeX - 64 * u, treeBase], [treeX - 128 * u, treeBase + 8 * u], [treeX - 40 * u, treeBase - 44 * u]], shade(p.trunk, 0.9));
        poly([[treeX + 72 * u, treeBase], [treeX + 140 * u, treeBase + 8 * u], [treeX + 44 * u, treeBase - 40 * u]], shade(p.trunk, 0.85));
        poly([[treeX - 30 * u, treeBase - 300 * u], [treeX - 150 * u, treeBase - 408 * u],
              [treeX - 128 * u, treeBase - 428 * u], [treeX - 8 * u, treeBase - 330 * u]], p.trunk);
        poly([[treeX + 34 * u, treeBase - 310 * u], [treeX + 158 * u, treeBase - 420 * u],
              [treeX + 136 * u, treeBase - 442 * u], [treeX + 12 * u, treeBase - 338 * u]], shade(p.trunk, 0.92));
        ell(treeX + 2 * u, treeBase - 118 * u, 27 * u, 40 * u, "#4a2e1a");
        ell(treeX + 2 * u, treeBase - 118 * u, 19 * u, 31 * u, "#33200f");
        circ(treeX - 4 * u, treeBase - 128 * u, 4 * u, "#ffd98a");
        circ(treeX + 9 * u, treeBase - 128 * u, 4 * u, "#ffd98a");
        crease(treeX - 26 * u, treeBase - 40 * u, treeX - 18 * u, treeBase - 280 * u, 0.18);
        // canopy: layered paper blobs with fruit and hanging vines
        var swayT = Math.sin(timeNow / 1700) * 5 * u;
        var canopy = [[0, -470, 168], [-150, -408, 116], [152, -414, 120],
                      [-72, -540, 118], [84, -536, 112], [0, -392, 104]];
        for (var cb = 0; cb < canopy.length; cb++) {
          circ(treeX + canopy[cb][0] * u + swayT + 9, treeBase + canopy[cb][1] * u + 11, canopy[cb][2] * u, p.leafShade);
          circ(treeX + canopy[cb][0] * u + swayT, treeBase + canopy[cb][1] * u, canopy[cb][2] * u,
               cb % 2 ? p.leaf : p.leafLight);
          poly([[treeX + (canopy[cb][0] - canopy[cb][2] * 0.62) * u + swayT, treeBase + (canopy[cb][1] - canopy[cb][2] * 0.42) * u],
                [treeX + canopy[cb][0] * u + swayT, treeBase + (canopy[cb][1] - canopy[cb][2]) * u],
                [treeX + (canopy[cb][0] + canopy[cb][2] * 0.4) * u + swayT, treeBase + (canopy[cb][1] - canopy[cb][2] * 0.3) * u]],
               "rgba(255,255,255,.17)");
        }
        for (var fr3 = 0; fr3 < 11; fr3++) {
          var fax = treeX + (hash(fr3 * 17 + 3) - 0.5) * 430 * u + swayT;
          var fay = treeBase - (392 + hash(fr3 * 19 + 5) * 190) * u;
          circ(fax, fay, 8 * u, "#e8402f");
          circ(fax - 2.6 * u, fay - 2.6 * u, 2.6 * u, "#ffb3a0");
        }
        ctx.strokeStyle = p.leafShade; ctx.lineWidth = 4.5 * u; ctx.lineCap = "round";
        [-170, -60, 120, 205].forEach(function (off, vi) {
          var vx2 = treeX + off * u + swayT;
          var vlen = (120 + hash(vi * 23) * 90) * u;
          ctx.beginPath(); ctx.moveTo(vx2, treeBase - 372 * u);
          ctx.quadraticCurveTo(vx2 + Math.sin(timeNow / 900 + vi * 2) * 9 * u,
                               treeBase - 372 * u + vlen * 0.6, vx2, treeBase - 372 * u + vlen);
          ctx.stroke();
          ell(vx2 + 11 * u, treeBase - 372 * u + vlen * 0.55, 12 * u, 6.5 * u, p.leaf, -0.5);
          ell(vx2 - 11 * u, treeBase - 372 * u + vlen * 0.85, 11 * u, 6 * u, p.leafLight, 0.5);
        });
        // dappled light spots on the ground around the tape
        for (var dp = 0; dp < 7; dp++) {
          ell(gx - 190 + dp * 62 + hash(dp * 29) * 30, feet + 14 * u + hash(dp * 31) * 26 * u,
              (26 + hash(dp * 37) * 22) * u, 7 * u, "rgba(255,244,190,.4)");
        }
      }
      // checkered finish strip on the ground
      for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 2; c2++) {
        var fx = gx - 26 + c2 * 26, fy = feet + 2 + r2 * 13 * u;
        poly([[fx, fy], [fx + 26, fy], [fx + 20, fy + 13 * u], [fx - 6, fy + 13 * u]],
             (r2 + c2) % 2 ? "#3a3040" : "#fff8ea");
      }
      pole(backX, backTop, feet, false);
      // GOAL banner strung between the pole tops
      var bx1 = frontX, bx2 = backX, by = Math.min(frontTop, backTop) + 26 * u;
      ctx.save();
      ctx.translate((bx1 + bx2) / 2, by + 34 * u);
      ctx.rotate(Math.sin(timeNow / 900) * 0.02);
      var bw = 196 * u, bh = 62 * u;
      ctx.fillStyle = "rgba(50,36,20,.2)"; ctx.fillRect(-bw / 2 + 6, -bh / 2 + 8, bw, bh);
      rr(-bw / 2, -bh / 2, bw, bh, 10 * u, "#fff8ea", p.outline);
      for (var sq = 0; sq < 8; sq++) {
        ctx.fillStyle = sq % 2 ? "#3a3040" : "#e8402f";
        ctx.fillRect(-bw / 2 + sq * bw / 8, -bh / 2, bw / 8, 11 * u);
        ctx.fillStyle = sq % 2 ? "#e8402f" : "#3a3040";
        ctx.fillRect(-bw / 2 + sq * bw / 8, bh / 2 - 11 * u, bw / 8, 11 * u);
      }
      ctx.fillStyle = "#c23325";
      ctx.font = "800 " + Math.round(38 * u) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("GOAL", 0, 3 * u);
      ctx.restore();
      ctx.strokeStyle = "rgba(90,60,30,.55)"; ctx.lineWidth = 2.4 * u;
      ctx.beginPath();
      ctx.moveTo(frontX, frontTop + 6 * u); ctx.lineTo((bx1 + bx2) / 2 - 80 * u, by + 8 * u);
      ctx.moveTo(backX, backTop + 6 * u); ctx.lineTo((bx1 + bx2) / 2 + 80 * u, by + 8 * u);
      ctx.stroke();
      var tapeYBack = feet - 152 * u, tapeYFront = feet + 16 - 172 * u;
      if (!tapeCut) tapeBand(frontX, tapeYFront, backX, tapeYBack, 13 * u);
      else {
        var fall = easeInOut(clamp(tapeFall, 0, 1));
        tapeBand(backX, tapeYBack, backX - 66 * u, tapeYBack + fall * 120 * u, 30 * u * fall);
      }
    } else {
      pole(frontX, frontTop, feet + 16, true);
      var tyF = feet + 16 - 172 * u, tyB = feet - 152 * u;
      if (tapeCut) {
        var fall2 = easeInOut(clamp(tapeFall, 0, 1));
        var flutter = Math.sin(timeNow / 160) * 8 * u * (1 - fall2);
        tapeBand(frontX, tyF, frontX + 72 * u, tyF + fall2 * 138 * u + flutter, 34 * u * fall2);
      }
    }
  }
  function drawStartSign(p) {
    if (layer !== 0) return;
    var u = unit(), feet = elevToScreenY(terrainH(150, 0) || 0);
    var x = 150 - worldX;
    if (x < -160 || x > W + 160) return;
    softShadow(x + 6 * u, feet + 4 * u, 34 * u, 8 * u, 0.25);
    ctx.fillStyle = "#8a5a38"; ctx.fillRect(x - 5 * u, feet - 150 * u, 10 * u, 150 * u);
    ctx.save(); ctx.translate(x + 4 * u, feet - 150 * u);
    ctx.rotate(Math.sin(timeNow / 800) * 0.03);
    poly([[0, 0], [118 * u, 14 * u], [0, 52 * u]], "#5aa464", p.outline);
    poly([[0, 26 * u], [62 * u, 20 * u], [0, 52 * u]], "rgba(0,0,0,.12)");
    ctx.fillStyle = "#fff8ea";
    ctx.font = "800 " + Math.round(25 * u) + "px 'M PLUS Rounded 1c', sans-serif";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("START", 10 * u, 25 * u);
    ctx.restore();
  }

  // ================= GAME: confetti =================
  var CONFETTI_COLS = ["#e8402f", "#ffb03a", "#ffd94d", "#5aa464", "#4a7ab5", "#f58ac0", "#ffffff"];
  function spawnConfetti(n, worldCx, screenY) {
    var u = unit();
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      var sp = (260 + Math.random() * 460) * (0.55 + u * 0.6);
      confetti.push({
        x: worldCx + (Math.random() - 0.5) * 90, y: screenY,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 16,
        w: (7 + Math.random() * 9) * u + 3, h: (4 + Math.random() * 6) * u + 2,
        color: CONFETTI_COLS[Math.floor(Math.random() * CONFETTI_COLS.length)],
        life: 0, maxLife: 2.6 + Math.random() * 1.8, seed: Math.random() * 6.28
      });
    }
    if (confetti.length > 420) confetti.splice(0, confetti.length - 420);
  }
  function updateConfetti(dt) {
    for (var i = confetti.length - 1; i >= 0; i--) {
      var c = confetti[i]; c.life += dt;
      if (c.life > c.maxLife) { confetti.splice(i, 1); continue; }
      c.vy += 520 * dt; c.vy *= (1 - dt * 1.1); c.vx *= (1 - dt * 0.9);
      c.x += (c.vx + Math.sin(timeNow / 240 + c.seed) * 46) * dt;
      c.y += c.vy * dt; c.rot += c.vr * dt;
    }
  }
  function drawConfetti() {
    for (var i = 0; i < confetti.length; i++) {
      var c = confetti[i];
      var x = c.x - worldX;
      if (x < -40 || x > W + 40) continue;
      ctx.save(); ctx.translate(x, c.y); ctx.rotate(c.rot);
      ctx.globalAlpha = clamp((c.maxLife - c.life) / 0.6, 0, 1);
      var flip = Math.abs(Math.sin(timeNow / 190 + c.seed * 3));
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2 * (0.25 + flip * 0.75), c.w, c.h * (0.25 + flip * 0.75));
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.fillRect(-c.w / 2, -c.h / 2 * (0.25 + flip * 0.75), c.w / 2, c.h * (0.25 + flip * 0.75));
      ctx.restore();
    }
  }

  // ================= GAME: black circle wipe =================
  function drawWipe() {
    if (gameState !== "wipein" && gameState !== "wipeout") return;
    var u = unit();
    var cx = W * charXRatio, cy = elevToScreenY(jumpY + 140 * u) + camElev;
    var maxR = Math.hypot(W, H) * 0.78;
    var t = clamp(wipeT, 0, 1);
    var r = gameState === "wipein" ? easeInOut(t) * maxR : (1 - easeInOut(t)) * maxR;
    ctx.save();
    ctx.fillStyle = "#14101c";
    if (r < 2) { ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(cx, cy, r, 0, 6.283, true);
    ctx.fill("evenodd");
    // paper-thin rim around the circle
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283);
    ctx.strokeStyle = "rgba(255,246,232,.85)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, 6.283);
    ctx.strokeStyle = "rgba(20,16,28,.5)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

