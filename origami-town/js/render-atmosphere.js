"use strict";
  // ================= ATMOSPHERE: dust, petals, bokeh =================
  function drawDust(front) {
    var u = unit();
    var span = W + 240;
    for (var i = 0; i < 85; i++) {
      var depth = 0.22 + hash(i * 3 + 7) * 1.45;
      if (front ? depth < 1.05 : depth >= 1.05) continue;
      var drift = timeNow / (90 + hash(i * 5) * 160) * (hash(i * 11) > 0.5 ? 1 : -0.6);
      var x = ((hash(i * 13) * span - worldX * depth + drift) % span + span) % span - 120;
      var y = hash(i * 17) * H * 0.88 + Math.sin(timeNow / (900 + hash(i * 19) * 1400) + i * 2.3) * 16 * u;
      var r = (0.8 + depth * 1.7) * u;
      var tw = 0.55 + 0.45 * Math.sin(timeNow / 700 + i * 3.1);
      ctx.save();
      ctx.globalAlpha = (front ? 0.34 : 0.5) * tw * clamp(depth, 0.3, 1);
      circ(x, y, r, darkQuery.matches ? "#ffe9bb" : "#fff8e2");
      ctx.restore();
    }
    if (front) {
      // big soft bokeh orbs very near the lens
      for (var b = 0; b < 13; b++) {
        var bspan = W + 500;
        var bx = ((hash(b * 23 + 3) * bspan - worldX * 1.9 + timeNow / 130) % bspan + bspan) % bspan - 250;
        var by = hash(b * 29) * H * 0.92 + Math.sin(timeNow / 2100 + b * 1.9) * 22 * u;
        var br = (17 + hash(b * 31) * 38) * u;
        var g = ctx.createRadialGradient(bx, by, 1, bx, by, br);
        var tone = darkQuery.matches ? "255,205,140" : "255,244,205";
        g.addColorStop(0, "rgba(" + tone + ",.13)");
        g.addColorStop(0.75, "rgba(" + tone + ",.06)");
        g.addColorStop(1, "rgba(" + tone + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.283); ctx.fill();
      }
    }
  }

  function drawPetals() {
    var u = unit();
    var spanX = W + 260, spanY = H + 160;
    var cols = ["#ffd4e6", "#ffb8d4", "#ffffff", "#ffe9a8"];
    for (var i = 0; i < 26; i++) {
      var depth = 0.55 + hash(i * 7) * 0.85;
      var x = ((hash(i * 11) * spanX - worldX * depth + timeNow / (34 + hash(i * 3) * 40)) % spanX + spanX) % spanX - 130;
      var y = ((hash(i * 13) * spanY + timeNow / (46 + hash(i * 5) * 60)) % spanY + spanY) % spanY - 80;
      x += Math.sin(timeNow / 800 + i * 2.7) * 20 * u;
      var s = (4.5 + hash(i * 17) * 5.5) * u * depth;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(timeNow / (700 + hash(i * 19) * 900) + i);
      ctx.globalAlpha = 0.55 + hash(i * 23) * 0.4;
      poly([[-s, 0], [0, -s * 0.55], [s, 0], [0, s * 0.55]], cols[i % 4]);
      poly([[0, -s * 0.55], [s, 0], [0, s * 0.55]], "rgba(0,0,0,.07)");
      ctx.restore();
    }
  }

  // footstep paper bits + coin sparkles
  function spawnParticles(dt) {
    var u = unit();
    if (speed > 40 && grounded && Math.random() < dt * (7 + runBlend * 30)) {
      particles.push({
        x: W * charXRatio - dir * 30 * u + (Math.random() - 0.5) * 26 * u,
        y: groundY() + 30 * u - Math.random() * 8,
        vx: -dir * (36 + Math.random() * 84) * (0.4 + runBlend),
        vy: -(30 + Math.random() * 86) * (0.5 + runBlend),
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 10,
        life: 0, maxLife: 0.55 + Math.random() * 0.55,
        size: (4 + Math.random() * 6.5) * u,
        color: ["#ffffff", "#ffd9e2", "#ffe9a8", "#cdeecf", "#cde4f7"][Math.floor(Math.random() * 5)]
      });
    }
    var i, pt;
    for (i = particles.length - 1; i >= 0; i--) {
      pt = particles[i]; pt.life += dt;
      if (pt.life > pt.maxLife) { particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vy += 150 * dt; pt.rot += pt.vr * dt;
    }
    for (i = sparkles.length - 1; i >= 0; i--) {
      pt = sparkles[i]; pt.life += dt;
      if (pt.life > pt.maxLife) { sparkles.splice(i, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vy += 60 * dt; pt.rot += pt.vr * dt;
    }
  }
  function burst(x, y) {
    var u = unit();
    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * 6.283 + Math.random() * 0.4;
      var sp = (60 + Math.random() * 130) * u;
      sparkles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40 * u,
        rot: Math.random() * 3, vr: (Math.random() - 0.5) * 12,
        life: 0, maxLife: 0.5 + Math.random() * 0.4,
        size: (5 + Math.random() * 6) * u,
        color: ["#ffd94d", "#fff3b0", "#ffb03a", "#ffffff"][i % 4]
      });
    }
  }
  function drawParticles() {
    var i, pt;
    for (i = 0; i < particles.length; i++) {
      pt = particles[i];
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
      ctx.globalAlpha = 0.9 * (1 - pt.life / pt.maxLife);
      poly([[-pt.size, 0], [0, -pt.size * 0.55], [pt.size, 0], [0, pt.size * 0.55]], pt.color);
      ctx.restore();
    }
    for (i = 0; i < sparkles.length; i++) {
      pt = sparkles[i];
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
      ctx.globalAlpha = 1 - pt.life / pt.maxLife;
      starPath(0, 0, pt.size);
      ctx.fillStyle = pt.color; ctx.fill();
      ctx.restore();
    }
  }


