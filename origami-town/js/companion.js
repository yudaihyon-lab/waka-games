"use strict";
  // ================= GAME: companion =================
  // One companion at a time. They help *sometimes* (long cooldowns,
  // 1 damage) and otherwise follow, beg ("ちょうだい"), spin or sleep,
  // so they never clear the stage for you.
  function resetCompanion() {
    if (!companionId) { comp = null; return; }
    comp = {
      id: companionId, roleId:petSpec(companionId).base||companionId, x: playerX - 110, elev: 0, vx: 0, vy: 0,
      dir: 1, mode: "follow", t: 0, idleT: 2.5 + Math.random() * 3,
      assistCd: 3.5, target: null, coinTarget: null, hitDone: {},
      phase: Math.random() * 6.28, spinA: 0, zzzT: 0
    };
  }
  function compGroundElev() {
    var gh = groundHAt(comp.x, layer);
    return gh === null ? jumpY : gh;
  }
  function compSay(text, color) {
    popup(comp.x, comp.elev + 185, text, color || "#ffffff");
  }
  function updateCompanion(dt) {
    if (!comp || gameState === "home") return;
    var u = unit();
    comp.phase += dt * 6;
    if (comp.assistCd > 0) comp.assistCd -= dt;
    var followX = elevatorRide ? playerX + 44 : playerX - dir * 104;
    var isPonzu = comp.roleId === "ponzu";
    var followElev = elevatorRide ? jumpY + (isPonzu ? 56 : 0)
                     : isPonzu ? jumpY + 168 + Math.sin(timeNow / 380) * 26
                              : compGroundElev();

    if (comp.mode === "follow") {
      comp.idleT -= dt;
      // spring toward the follow point
      var dx = followX - comp.x;
      comp.vx += dx * dt * 7;
      comp.vx *= Math.max(0, 1 - dt * 4.2);
      comp.x += comp.vx * dt;
      if (Math.abs(comp.vx) > 24) comp.dir = comp.vx > 0 ? 1 : -1;
      else comp.dir = dir;
      if (isPonzu) {
        comp.elev += (followElev - comp.elev) * Math.min(1, dt * 3.4);
      } else {
        var ge = compGroundElev();
        if (comp.elev > ge + 4) { comp.vy -= 1500 * dt; comp.elev += comp.vy * dt; if (comp.elev < ge) { comp.elev = ge; comp.vy = 0; } }
        else { comp.elev = ge; comp.vy = 0; }
        // hop after the hero over holes / up steps
        if (Math.abs(playerX - comp.x) > 300 && comp.elev <= ge + 2) comp.vy = 560;
        if (Math.abs(playerX - comp.x) > 760 || Math.abs(jumpY - comp.elev) > 420) {
          comp.x = followX; comp.elev = followElev; // catch up (off-screen teleport)
        }
      }
      // decide: assist sometimes, idle antics sometimes
      if (gameState === "playing" && !elevatorRide) {
        if (comp.assistCd <= 0 && comp.idleT <= 0) {
          var acted = compTryAssist();
          if (!acted) compStartIdle();
        } else if (comp.idleT <= 0) {
          if (Math.random() < 0.55) compStartIdle();
          else comp.idleT = 2 + Math.random() * 3;
        }
      }
    } else if (comp.mode === "beg" || comp.mode === "spin" || comp.mode === "sleep") {
      comp.t -= dt;
      comp.x += (followX - comp.x) * Math.min(1, dt * 1.6);
      if (!isPonzu) comp.elev = compGroundElev();
      else comp.elev += ((jumpY + 120) - comp.elev) * Math.min(1, dt * 2);
      if (comp.mode === "spin") comp.spinA += dt * 11;
      if (comp.mode === "sleep") {
        comp.zzzT -= dt;
        if (comp.zzzT <= 0) { comp.zzzT = 0.85; compSay("Zzz…", "#c9d4f2"); }
      }
      if (comp.t <= 0) {
        comp.mode = "follow"; comp.spinA = 0;
        comp.idleT = 3.5 + Math.random() * 4;
      }
    } else if (comp.mode === "attack") {
      // arare: dash-bite / nonchan: cartwheel through the target
      comp.t -= dt;
      var tgt = comp.target;
      var speedC = comp.roleId === "nonchan" ? 560 : 720;
      comp.x += comp.dir * speedC * dt;
      if (comp.roleId === "nonchan") comp.spinA -= comp.dir * dt * 13;
      if (!isPonzu) {
        var ge2 = compGroundElev();
        comp.elev += (ge2 - comp.elev) * Math.min(1, dt * 10);
      }
      if (Math.random() < dt * 30) {
        sparkles.push({ x: comp.x - worldX, y: elevToScreenY(comp.elev + 60 * u),
          vx: -comp.dir * 90, vy: 40, rot: Math.random() * 3, vr: 9,
          life: 0, maxLife: 0.4, size: 6 * u + 2,
          color: comp.roleId === "nonchan" ? "#a8e6d4" : "#ffffff" });
      }
      // hit enemies we pass through (once each per action)
      for (var i = 0; i < enemies.length; i++) {
        var e = enemies[i];
        if (e.state !== "alive" || e.layer !== layer || comp.hitDone[i]) continue;
        if (Math.abs(e.x - comp.x) < 72 &&
            comp.elev + 130 * u > e.elev + e.hopY &&
            comp.elev < enemyTop(e)) {
          comp.hitDone[i] = true;
          damageEnemy(e, 1, "companion", comp.dir);
          ring(e.x, e.elev + e.hopY + 70 * u, "255,220,160", 80);
          if (comp.roleId === "arare") compSay("ワン！", "#ffe9bd");
        }
      }
      if (comp.t <= 0 || (tgt && tgt.state !== "alive" && comp.roleId === "arare")) {
        comp.mode = "follow"; comp.spinA = 0;
        comp.assistCd = 6.5 + Math.random() * 3.5;
        comp.idleT = 3 + Math.random() * 3;
      }
    } else if (comp.mode === "dance") {
      // koharu: dance, then a musical shockwave
      comp.t -= dt;
      comp.x += (followX - comp.x) * Math.min(1, dt * 3);
      comp.elev = compGroundElev();
      if (Math.random() < dt * 9) {
        sparkles.push({ x: comp.x - worldX + (Math.random() - 0.5) * 90,
          y: elevToScreenY(comp.elev + 150 * u),
          vx: (Math.random() - 0.5) * 60, vy: -120 - Math.random() * 70,
          rot: 0, vr: 3, life: 0, maxLife: 0.8, size: 8 * u + 3,
          color: ["#f58ac0", "#ffd94d", "#c99aff", "#7ae0d4"][Math.floor(Math.random() * 4)] });
      }
      if (!comp.hitDone.fired && comp.t < 0.55) {
        comp.hitDone.fired = true;
        ring(comp.x, comp.elev + 90 * u, "245,138,192", 300);
        ring(comp.x, comp.elev + 90 * u, "255,217,77", 210);
        compSay("♪ らんらん ♪", "#ffd4e6");
        sfx("magic");
        var hitAny = false;
        for (var j = 0; j < enemies.length; j++) {
          var e2 = enemies[j];
          if (e2.state !== "alive" || e2.layer !== layer) continue;
          if (Math.abs(e2.x - comp.x) < 305 &&
              Math.abs((e2.elev + e2.hopY) - comp.elev) < 230) {
            damageEnemy(e2, 1, "companion", e2.x >= comp.x ? 1 : -1);
            hitAny = true;
          }
        }
        if (hitAny) addShake(3);
      }
      if (comp.t <= 0) {
        comp.mode = "follow";
        comp.assistCd = 8 + Math.random() * 4;
        comp.idleT = 3 + Math.random() * 3;
      }
    } else if (comp.mode === "fetch") {
      // ponzu: fly to a coin, grab it, bring the sparkle back
      comp.t -= dt;
      var ct = comp.coinTarget;
      if (!ct || coinsCollected[ct.idx]) {
        comp.mode = "follow";
        comp.assistCd = 4.5 + Math.random() * 3;
        comp.idleT = 2.5 + Math.random() * 3;
      } else {
        var pos = coinPos(ct.idx);
        var coinElev = feetBaseY() - pos.y;
        var ddx = ct.wx - comp.x, ddy = coinElev - comp.elev;
        var dist = Math.max(24, Math.hypot(ddx, ddy));
        var spd = 620;
        comp.vx = ddx / dist * spd;
        comp.x += comp.vx * dt;
        comp.elev += ddy / dist * spd * dt;
        comp.dir = comp.vx >= 0 ? 1 : -1;
        if (Math.random() < dt * 26) {
          sparkles.push({ x: comp.x - worldX, y: elevToScreenY(comp.elev + 40 * u),
            vx: -comp.dir * 70, vy: 30, rot: Math.random() * 3, vr: 8,
            life: 0, maxLife: 0.38, size: 5 * u + 2, color: "#ffe9a8" });
        }
        if (dist < 56) {
          coinsCollected[ct.idx] = true;
          coinTotal++; walletCoins++; saveProgress();
          coinCountEl.textContent = "× " + coinTotal;
          burst(pos.x, pos.y);
          compSay("とったよ！★", "#ffe9a8");
          sfx("coin");
          comp.mode = "follow";
          comp.assistCd = 5 + Math.random() * 3.5;
          comp.idleT = 2.5 + Math.random() * 3;
        } else if (comp.t <= 0) {
          comp.mode = "follow";
          comp.assistCd = 4 + Math.random() * 3;
          comp.idleT = 2 + Math.random() * 3;
        }
      }
    }
  }
  function compStartIdle() {
    var r = Math.random();
    if (r < 0.38) {
      comp.mode = "beg"; comp.t = 1.7;
      compSay("ちょうだい ちょうだい！", "#ffd4e6");
      sfx("pickup");
    } else if (r < 0.68) {
      comp.mode = "spin"; comp.t = 1.15; comp.spinA = 0;
      compSay("くるくる〜♪", "#c9f2e4");
      tone(760, 0.3, "sine", 0.045, 1240);
    } else {
      comp.mode = "sleep"; comp.t = 2.6; comp.zzzT = 0.1;
      compSay("ねむねむ…", "#c9d4f2");
    }
  }
  function compTryAssist() {
    var u = unit();
    if (comp.roleId === "ponzu") {
      // nearest visible uncollected coin on this layer
      var best = null, bestD = 980;
      var nearIdx = Math.round((playerX - 240) / COIN_SPACING);
      for (var ci = nearIdx - 2; ci <= nearIdx + 3; ci++) {
        if (ci < 1 || coinsCollected[ci]) continue;
        var wx = ci * COIN_SPACING + 240;
        if (wx > goalX() - 160 || coinLayerAt(wx) !== layer) continue;
        var d = Math.abs(wx - comp.x);
        if (d < bestD) { bestD = d; best = { idx: ci, wx: wx }; }
      }
      if (!best) return false;
      comp.coinTarget = best;
      comp.mode = "fetch"; comp.t = 3.2;
      compSay("コインみっけ！", "#ffe9a8");
      return true;
    }
    var range = comp.roleId === "koharu" ? 330 : 560;
    var tgt = nearestEnemy(range, comp.x, comp.elev + 80);
    if (!tgt) return false;
    // sometimes they just watch / beg instead of helping
    if (Math.random() < 0.3) { compStartIdle(); return true; }
    comp.target = tgt;
    comp.hitDone = {};
    comp.dir = tgt.x >= comp.x ? 1 : -1;
    if (comp.roleId === "koharu") {
      comp.mode = "dance"; comp.t = 1.65;
      compSay("おどるよ〜♪", "#ffd4e6");
      [784, 880, 1047, 880].forEach(function (f, i) {
        tone(f, 0.22, "triangle", 0.05, null, i * 0.16);
      });
    } else {
      comp.mode = "attack";
      comp.t = comp.roleId === "nonchan" ? 0.95 : 0.72;
      comp.spinA = 0;
      if (comp.roleId === "arare") { compSay("まかせて！ワン！", "#ffe9bd"); sfx("pop"); }
      else { compSay("側転いくよ！", "#c9f2e4"); noiseHit(0.4, 900, 2400, 0.05, 0, 1.5); }
    }
    return true;
  }
  function drawCompanion(p) {
    if (!comp || gameState === "home") return;
    var u = unit();
    var x = comp.x - worldX;
    if (x < -180 || x > W + 180) return;
    var baseY = elevToScreenY(comp.elev) - heroDepth * 26 * u;
    var compDepthScale = 1 - heroDepth * 0.36;
    var groundGh = groundHAt(comp.x, layer);
    var shadowY = elevToScreenY(groundGh === null ? comp.elev : groundGh);
    var airGap = clamp((shadowY - baseY) / 220, 0, 1);
    softShadow(x + 6 * u, shadowY + 6 * u, 46 * u * (1 - airGap * 0.45), 10 * u, 0.3 - airGap * 0.16);
    ctx.save();
    ctx.globalAlpha *= 1 - heroDepth * 0.28;
    ctx.translate(x, baseY);
    ctx.scale((comp.dir >= 0 ? 1 : -1) * compDepthScale, compDepthScale);
    if (comp.mode === "spin") ctx.rotate(Math.sin(comp.spinA) * 0.9);
    if (comp.mode === "attack" && comp.roleId === "nonchan") {
      ctx.translate(0, -62 * u); ctx.rotate(comp.spinA); ctx.translate(0, 62 * u);
    }
    var cu = Math.max(u, 0.58);
    var im=petImages[comp.id];
    if(im&&im.complete&&im.naturalWidth){
      var h=(comp.id==="rabbit"?142:comp.id==="owl"?115:120)*cu, ww=h*im.naturalWidth/im.naturalHeight;
      var bob=comp.mode==="sleep"?0:Math.abs(Math.sin(comp.phase*1.5))*5*cu;
      ctx.drawImage(im,-ww/2,-h-bob,ww,h);
    } else if (comp.roleId === "arare") drawDog(p, cu, true);
    else if (comp.roleId === "ponzu") drawDog(p, cu, false);
    else if (comp.roleId === "koharu") drawGirl(p, cu, true);
    else drawGirl(p, cu, false);
    ctx.restore();
    // name tag (hidden once inside the elevator)
    if (heroDepth > 0.4) return;
    var names = { arare: "あられ", ponzu: "ぽんず", koharu: "こはる", nonchan: "のんちゃん" };
    ctx.font = "800 " + Math.round(15 * Math.max(u, 0.62) + 3) + "px 'M PLUS Rounded 1c', sans-serif";
    ctx.textAlign = "center";
    var tagY = baseY - (comp.roleId === "ponzu" ? 118 : 178) * Math.max(u, 0.58);
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(74,52,33,.65)"; ctx.lineJoin = "round";
    ctx.strokeText((petSpec(comp.id)||{}).name||names[comp.id], x, tagY);
    ctx.fillStyle = "#fff8ea";
    ctx.fillText((petSpec(comp.id)||{}).name||names[comp.id], x, tagY);
    if (comp.mode === "beg") {
      ctx.save(); ctx.globalAlpha = 0.9;
      var hy = tagY - 26 + Math.sin(timeNow / 220) * 5;
      ctx.fillStyle = "#ff8fab";
      ctx.beginPath();
      ctx.moveTo(x, hy + 12);
      ctx.bezierCurveTo(x - 16, hy - 2, x - 8, hy - 16, x, hy - 6);
      ctx.bezierCurveTo(x + 8, hy - 16, x + 16, hy - 2, x, hy + 12);
      ctx.fill();
      ctx.restore();
    }
  }
  function drawDog(p, u, isArare) {
    // arare: fluffy white Pomebichon, upright ears. ponzu: smaller
    // Chihuahua-Maltese, floppy ears, paper wings (he flies).
    var sleeping = comp.mode === "sleep";
    var begging = comp.mode === "beg";
    var running = comp.mode === "attack" || Math.abs(comp.vx) > 130;
    var bob = sleeping ? Math.sin(timeNow / 900) * 2 * u
            : begging ? Math.abs(Math.sin(timeNow / 180)) * 9 * u
            : running ? Math.abs(Math.sin(comp.phase * 1.7)) * 7 * u
            : Math.abs(Math.sin(comp.phase)) * 3.5 * u;
    var sc = isArare ? 1 : 0.84;
    ctx.save();
    ctx.scale(sc, sc);
    ctx.translate(0, -bob);
    if (sleeping) ctx.scale(1.12, 0.72);
    if (begging) { ctx.translate(-6 * u, -16 * u); ctx.rotate(-0.42); }
    var cream = "#fffaf0", shadeC = "#f0ddc4", pink = "#ffb8c8";
    // tail (curled fluffy for arare, wagging plume for ponzu)
    var wag = Math.sin(timeNow / (running || begging ? 90 : 240)) * 0.35;
    ctx.save(); ctx.translate(-40 * u, -52 * u); ctx.rotate(-0.7 + wag);
    ell(-12 * u, -14 * u, 20 * u, 13 * u, cream, -0.7);
    ell(-20 * u, -26 * u, 14 * u, 10 * u, shadeC, -0.7);
    ctx.restore();
    // legs
    var step = running ? Math.sin(comp.phase * 1.9) * 17 * u
             : begging ? 0 : Math.sin(comp.phase) * 8 * u;
    if (begging) {
      // front paws up, begging
      var pawBob = Math.sin(timeNow / 150) * 7 * u;
      ell(38 * u, -72 * u + pawBob, 10 * u, 17 * u, cream, 0.5);
      ell(24 * u, -80 * u - pawBob, 10 * u, 17 * u, shadeC, 0.7);
      circ(44 * u, -86 * u + pawBob, 8 * u, pink);
      circ(30 * u, -94 * u - pawBob, 8 * u, pink);
      ell(-16 * u, -8 * u, 17 * u, 9 * u, shadeC);
      ell(8 * u, -8 * u, 17 * u, 9 * u, cream);
    } else if (sleeping) {
      ell(-26 * u, -7 * u, 18 * u, 8 * u, shadeC);
      ell(24 * u, -7 * u, 18 * u, 8 * u, cream);
    } else {
      ell(-26 * u + step, -10 * u, 11 * u, 15 * u, shadeC, 0.2);
      ell(-8 * u - step, -10 * u, 11 * u, 15 * u, cream, -0.2);
      ell(20 * u - step, -10 * u, 11 * u, 15 * u, shadeC, -0.2);
      ell(36 * u + step, -10 * u, 11 * u, 15 * u, cream, 0.2);
    }
    // fluffy body: overlapping paper puffs
    var puffs = [[-30, -44, 27], [-8, -54, 31], [16, -52, 30], [34, -42, 24], [0, -34, 30]];
    for (var i = 0; i < puffs.length; i++) {
      circ(puffs[i][0] * u + 3, puffs[i][1] * u + 5, puffs[i][2] * u, shadeC);
      circ(puffs[i][0] * u, puffs[i][1] * u, puffs[i][2] * u, cream);
    }
    // bandana / collar
    poly([[22 * u, -58 * u], [48 * u, -50 * u], [34 * u, -30 * u]],
         isArare ? "#4a9ad6" : "#e8407a");
    circ(38 * u, -46 * u, 5.5 * u, "#ffd94d");
    // head
    var hx = 46 * u, hy = -78 * u;
    if (!isArare) {
      // ponzu's paper wings, flapping
      var flap = Math.sin(timeNow / 80) * 0.65;
      [-1, 1].forEach(function (side) {
        ctx.save(); ctx.translate(-6 * u, -72 * u);
        ctx.scale(side, 1); ctx.rotate(-0.5 - flap * side * 0.4);
        poly([[0, 0], [-52 * u, -30 * u], [-60 * u, -4 * u], [-38 * u, -8 * u], [-42 * u, 12 * u], [-14 * u, 8 * u]],
             "rgba(205,235,250,.92)", "rgba(110,170,210,.6)");
        ctx.restore();
      });
    }
    if (isArare) {
      // upright triangular ears
      poly([[hx - 26 * u, hy - 18 * u], [hx - 30 * u, hy - 52 * u], [hx - 4 * u, hy - 32 * u]], cream, p.outline);
      poly([[hx - 23 * u, hy - 26 * u], [hx - 25 * u, hy - 44 * u], [hx - 10 * u, hy - 31 * u]], pink);
      poly([[hx + 8 * u, hy - 32 * u], [hx + 24 * u, hy - 54 * u], [hx + 30 * u, hy - 16 * u]], cream, p.outline);
      poly([[hx + 15 * u, hy - 31 * u], [hx + 23 * u, hy - 45 * u], [hx + 25 * u, hy - 24 * u]], pink);
    } else {
      // floppy ears
      var flop = Math.sin(timeNow / 300) * 4 * u;
      ell(hx - 27 * u, hy - 2 * u + flop, 13 * u, 27 * u, "#f5e2c8", 0.35);
      ell(hx + 27 * u, hy - 2 * u - flop, 13 * u, 27 * u, "#f5e2c8", -0.35);
      ell(hx - 27 * u, hy + 8 * u + flop, 8 * u, 17 * u, pink, 0.35);
      ell(hx + 27 * u, hy + 8 * u - flop, 8 * u, 17 * u, pink, -0.35);
    }
    circ(hx + 3, hy + 4, 31 * u, shadeC);
    circ(hx, hy, 31 * u, cream);
    circ(hx - 12 * u, hy - 20 * u, 15 * u, cream);
    circ(hx + 13 * u, hy - 21 * u, 14 * u, cream);
    // muzzle + nose + tongue
    ell(hx + 17 * u, hy + 10 * u, 17 * u, 12 * u, "#fff2e2");
    ell(hx + 29 * u, hy + 4 * u, 7.5 * u, 5.5 * u, "#4a3421");
    circ(hx + 26 * u, hy + 2 * u, 2.2 * u, "#ffffff");
    if (running || begging) {
      ell(hx + 22 * u, hy + 20 * u, 8 * u, 11 * u, "#ff8fab", 0.25);
      ctx.strokeStyle = "rgba(190,80,110,.6)"; ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.moveTo(hx + 22 * u, hy + 12 * u); ctx.lineTo(hx + 24 * u, hy + 28 * u); ctx.stroke();
    } else {
      ctx.strokeStyle = "#a06a5a"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(hx + 18 * u, hy + 10 * u, 8 * u, Math.PI * 0.1, Math.PI * 0.75); ctx.stroke();
    }
    // eyes
    if (sleeping) {
      ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3.6 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(hx - 4 * u, hy - 6 * u, 7 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx + 18 * u, hy - 6 * u, 7 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    } else {
      var blink = (timeNow / 1000 + comp.phase) % 3.4 > 3.28;
      if (blink) {
        ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3.6 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(hx - 11 * u, hy - 6 * u); ctx.lineTo(hx + 3 * u, hy - 6 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx + 11 * u, hy - 6 * u); ctx.lineTo(hx + 25 * u, hy - 6 * u); ctx.stroke();
      } else {
        ell(hx - 4 * u, hy - 6 * u, 6.5 * u, 8.5 * u, "#33241a");
        ell(hx + 18 * u, hy - 6 * u, 6.5 * u, 8.5 * u, "#33241a");
        circ(hx - 2 * u, hy - 9 * u, 2.4 * u, "#ffffff");
        circ(hx + 20 * u, hy - 9 * u, 2.4 * u, "#ffffff");
      }
    }
    ctx.save(); ctx.globalAlpha = 0.5;
    ell(hx - 18 * u, hy + 8 * u, 9 * u, 6 * u, "#ffb8c8");
    ell(hx + 27 * u, hy + 13 * u, 7 * u, 5 * u, "#ffb8c8");
    ctx.restore();
    ctx.restore();
  }
  function drawGirl(p, u, isKoharu) {
    // koharu: brown twin-tails + pink dress, dances.
    // nonchan: black ponytail + mint outfit, cartwheels.
    var sleeping = comp.mode === "sleep";
    var begging = comp.mode === "beg";
    var dancing = comp.mode === "dance";
    var cartwheel = comp.mode === "attack" && !isKoharu;
    var running = Math.abs(comp.vx) > 130 || cartwheel;
    var bob = sleeping ? Math.sin(timeNow / 900) * 2 * u
            : dancing ? Math.abs(Math.sin(timeNow / 190)) * 13 * u
            : begging ? Math.abs(Math.sin(timeNow / 200)) * 8 * u
            : running ? Math.abs(Math.sin(comp.phase * 1.6)) * 6 * u
            : Math.abs(Math.sin(comp.phase)) * 3 * u;
    var sway = dancing ? Math.sin(timeNow / 240) * 0.16
             : begging ? Math.sin(timeNow / 260) * 0.07 : 0;
    ctx.save();
    ctx.translate(0, -bob);
    ctx.rotate(sway);
    if (sleeping) { ctx.translate(6 * u, 4 * u); ctx.rotate(0.5); ctx.scale(1.05, 0.8); }
    var skin = "#ffe3c8", skinShade = "#f5cba4";
    var hair = isKoharu ? "#7a4a2e" : "#33303e";
    var hairLight = isKoharu ? "#9a6540" : "#4c4860";
    var dress = isKoharu ? "#ff8fab" : "#4fc4a8";
    var dressShade = isKoharu ? "#e86a90" : "#38a488";
    var accent = isKoharu ? "#ffd94d" : "#ff8a5c";
    // legs + shoes
    var step = dancing ? Math.sin(timeNow / 190) * 15 * u
             : running && !cartwheel ? Math.sin(comp.phase * 1.8) * 17 * u
             : Math.sin(comp.phase) * 7 * u;
    if (cartwheel) {
      // limbs spread like a star while rotating
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (limb, li) {
        var isArm = li < 2;
        ctx.strokeStyle = isArm ? skin : skinShade;
        ctx.lineWidth = 11 * u; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, isArm ? -96 * u : -58 * u);
        ctx.lineTo(limb[0] * 46 * u, (isArm ? -96 : -58) * u + limb[1] * 42 * u);
        ctx.stroke();
        circ(limb[0] * 48 * u, (isArm ? -96 : -58) * u + limb[1] * 44 * u,
             isArm ? 8 * u : 10 * u, isArm ? skin : accent);
      });
    } else if (sleeping) {
      ell(-20 * u, -7 * u, 17 * u, 8 * u, accent);
      ell(18 * u, -7 * u, 17 * u, 8 * u, accent);
    } else {
      ctx.strokeStyle = skinShade; ctx.lineWidth = 12 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-9 * u, -52 * u); ctx.lineTo(-11 * u + step, -12 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9 * u, -52 * u); ctx.lineTo(11 * u - step, -12 * u); ctx.stroke();
      ell(-11 * u + step + 5 * u, -8 * u, 13 * u, 8 * u, accent);
      ell(11 * u - step + 5 * u, -8 * u, 13 * u, 8 * u, accent);
      circ(-11 * u + step + 12 * u, -12 * u, 4.5 * u, "#ffffff");
      circ(11 * u - step + 12 * u, -12 * u, 4.5 * u, "#ffffff");
    }
    // dress / outfit (flares when dancing or spinning)
    var flare = dancing || comp.mode === "spin" ? 20 * u : 0;
    poly([[-17 * u, -104 * u], [17 * u, -104 * u],
          [34 * u + flare, -48 * u], [-34 * u - flare, -48 * u]], dress, p.outline);
    poly([[0, -104 * u], [17 * u, -104 * u], [34 * u + flare, -48 * u], [0, -48 * u]], dressShade);
    // scalloped hem + polka dots
    for (var hd = 0; hd < 5; hd++) {
      var hx2 = -28 * u - flare * 0.8 + hd * (14 * u + flare * 0.4);
      circ(hx2, -48 * u, 8 * u, hd % 2 ? "#ffffff" : accent);
    }
    circ(-12 * u, -82 * u, 5 * u, "rgba(255,255,255,.75)");
    circ(13 * u, -70 * u, 5 * u, "rgba(255,255,255,.75)");
    circ(0, -94 * u, 5 * u, "rgba(255,255,255,.75)");
    // collar + ribbon
    poly([[-15 * u, -106 * u], [0, -92 * u], [15 * u, -106 * u], [8 * u, -112 * u], [-8 * u, -112 * u]], "#ffffff");
    poly([[0, -100 * u], [-15 * u, -108 * u], [-13 * u, -92 * u]], accent);
    poly([[0, -100 * u], [15 * u, -108 * u], [13 * u, -92 * u]], accent);
    circ(0, -100 * u, 5.5 * u, accent);
    // arms
    if (!cartwheel) {
      ctx.strokeStyle = skin; ctx.lineWidth = 11 * u; ctx.lineCap = "round";
      var armSwing = Math.sin(comp.phase * 1.6) * 12 * u;
      if (dancing) {
        var wave = Math.sin(timeNow / 170) * 13 * u;
        ctx.beginPath(); ctx.moveTo(-15 * u, -98 * u);
        ctx.quadraticCurveTo(-40 * u, -122 * u, -34 * u, -148 * u + wave); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(15 * u, -98 * u);
        ctx.quadraticCurveTo(40 * u, -122 * u, 34 * u, -148 * u - wave); ctx.stroke();
        circ(-34 * u, -150 * u + wave, 8 * u, skin);
        circ(34 * u, -150 * u - wave, 8 * u, skin);
        starPath(-44 * u, -158 * u + wave, 9 * u, timeNow / 400);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
        starPath(44 * u, -158 * u - wave, 9 * u, -timeNow / 400);
        ctx.fillStyle = "#f58ac0"; ctx.fill();
      } else if (begging) {
        var paw = Math.sin(timeNow / 160) * 8 * u;
        ctx.beginPath(); ctx.moveTo(-14 * u, -96 * u);
        ctx.quadraticCurveTo(-30 * u, -116 * u, -20 * u, -134 * u + paw); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14 * u, -96 * u);
        ctx.quadraticCurveTo(30 * u, -116 * u, 20 * u, -134 * u - paw); ctx.stroke();
        circ(-20 * u, -136 * u + paw, 8.5 * u, skin);
        circ(20 * u, -136 * u - paw, 8.5 * u, skin);
      } else if (sleeping) {
        ctx.beginPath(); ctx.moveTo(-14 * u, -94 * u); ctx.lineTo(-26 * u, -66 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14 * u, -94 * u); ctx.lineTo(26 * u, -66 * u); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-15 * u, -98 * u);
        ctx.quadraticCurveTo(-32 * u, -82 * u, -28 * u + armSwing, -60 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(15 * u, -98 * u);
        ctx.quadraticCurveTo(32 * u, -82 * u, 28 * u - armSwing, -60 * u); ctx.stroke();
        circ(-28 * u + armSwing, -58 * u, 8 * u, skin);
        circ(28 * u - armSwing, -58 * u, 8 * u, skin);
      }
      // puff sleeves
      circ(-17 * u, -100 * u, 12 * u, dress);
      circ(17 * u, -100 * u, 12 * u, dressShade);
    }
    // head + hair
    var hy = -134 * u;
    if (isKoharu) {
      // twin-tails bouncing
      [-1, 1].forEach(function (side) {
        var bounce = Math.sin(timeNow / (dancing ? 190 : 420) + side) * (dancing ? 9 : 4) * u;
        ctx.save(); ctx.translate(side * 27 * u, hy - 12 * u);
        ctx.rotate(side * (0.32 + bounce * 0.008));
        ell(side * 8 * u, 34 * u + bounce * 0.4, 15 * u, 38 * u, hair, side * 0.16);
        ell(side * 4 * u, 26 * u + bounce * 0.4, 9 * u, 28 * u, hairLight, side * 0.16);
        circ(0, 0, 10 * u, "#ff5a7a");
        starPath(0, 0, 7 * u); ctx.fillStyle = "#ffd94d"; ctx.fill();
        ctx.restore();
      });
    } else {
      // high ponytail swinging
      var swing = Math.sin(timeNow / (cartwheel ? 150 : 460)) * (cartwheel ? 16 : 7) * u;
      ctx.save(); ctx.translate(-6 * u, hy - 28 * u); ctx.rotate(0.5 + swing * 0.01);
      ell(-16 * u, 36 * u, 14 * u, 42 * u, hair, 0.3);
      ell(-11 * u, 28 * u, 8 * u, 30 * u, hairLight, 0.3);
      ctx.restore();
      circ(-6 * u, hy - 29 * u, 9 * u, "#ff8a5c");
      starPath(-6 * u, hy - 29 * u, 6.5 * u); ctx.fillStyle = "#ffd94d"; ctx.fill();
    }
    circ(3, hy + 4, 30 * u, skinShade);
    circ(0, hy, 30 * u, skin);
    // fringe
    ctx.beginPath();
    ctx.arc(0, hy - 4 * u, 30 * u, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(16 * u, hy - 16 * u, 8 * u, hy - 8 * u);
    ctx.quadraticCurveTo(0, hy - 18 * u, -8 * u, hy - 8 * u);
    ctx.quadraticCurveTo(-16 * u, hy - 16 * u, -30 * u, hy - 4 * u);
    ctx.closePath();
    ctx.fillStyle = hair; ctx.fill();
    ell(-14 * u, hy - 22 * u, 13 * u, 8 * u, hairLight, -0.4);
    if (!isKoharu) { // side hair strands
      ell(-28 * u, hy + 12 * u, 8 * u, 20 * u, hair, 0.12);
      ell(28 * u, hy + 12 * u, 8 * u, 20 * u, hair, -0.12);
    }
    // face
    if (sleeping) {
      ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3.4 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-11 * u, hy + 2 * u, 6.5 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(11 * u, hy + 2 * u, 6.5 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ell(0, hy + 14 * u, 5 * u, 6.5 * u, "#e88aa0");
    } else {
      var blink = (timeNow / 1000 + comp.phase * 0.7) % 3.1 > 2.98;
      if (blink || dancing) {
        ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3.8 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(-11 * u, hy + (dancing ? 4 : 0) * u, 6.5 * u,
                                dancing ? Math.PI * 1.1 : Math.PI * 0.1,
                                dancing ? Math.PI * 1.9 : Math.PI * 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(11 * u, hy + (dancing ? 4 : 0) * u, 6.5 * u,
                                dancing ? Math.PI * 1.1 : Math.PI * 0.1,
                                dancing ? Math.PI * 1.9 : Math.PI * 0.9); ctx.stroke();
      } else {
        ell(-11 * u, hy + 1 * u, 5.5 * u, 8 * u, "#33241a");
        ell(11 * u, hy + 1 * u, 5.5 * u, 8 * u, "#33241a");
        circ(-9.5 * u, hy - 2 * u, 2.2 * u, "#ffffff");
        circ(12.5 * u, hy - 2 * u, 2.2 * u, "#ffffff");
        circ(-12.5 * u, hy + 4 * u, 1.4 * u, "#ffffff");
        circ(9.5 * u, hy + 4 * u, 1.4 * u, "#ffffff");
      }
      // brows + mouth
      ctx.strokeStyle = "rgba(90,60,40,.75)"; ctx.lineWidth = 2.8 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-11 * u, hy - 9 * u, 6 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(11 * u, hy - 9 * u, 6 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      if (dancing || begging || cartwheel) {
        ell(0, hy + 14 * u, 7.5 * u, 9 * u, "#a04a5a");
        ell(0, hy + 18 * u, 5 * u, 4.5 * u, "#ff8fab");
      } else {
        ctx.strokeStyle = "#c25a72"; ctx.lineWidth = 3.6 * u;
        ctx.beginPath(); ctx.arc(0, hy + 9 * u, 8 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      }
    }
    ctx.save(); ctx.globalAlpha = 0.55;
    ell(-20 * u, hy + 10 * u, 8.5 * u, 5.5 * u, "#ffb8c8");
    ell(20 * u, hy + 10 * u, 8.5 * u, 5.5 * u, "#ffb8c8");
    ctx.restore();
    ctx.restore();
  }

