"use strict";
  // ================= FRAME: depth-of-field compositing =================
  function renderLayer(offCtx, drawFn) {
    ctx = offCtx;
    ctx.setTransform(DPR * LAYER_SCALE, 0, 0, DPR * LAYER_SCALE,
                     0, (camY + camElev * 0.35) * DPR * LAYER_SCALE);
    ctx.clearRect(-40, -40, W + 80, H + 80);
    drawFn();
    ctx = mainCtx;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    timeNow = now;
    var dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    update(dt);
    var p = palette();
    var underground = gameState !== "home" && layer === 1;
    var shakeX = shake > 0 ? (Math.random() - 0.5) * 2 * shake : 0;
    var shakeY = shake > 0 ? (Math.random() - 0.5) * 2 * shake : 0;

    if (!underground) {
      renderLayer(bgCtx, function () { if (!drawPremiumBackdrop(p)) { drawSky(p); drawFar(p); } });
      renderLayer(fgCtx, function () { drawForeground(p); });
    }

    ctx = mainCtx;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if (underground) {
      drawCave(p);
    } else {
      try { ctx.filter = "blur(0.65px) saturate(1.04)"; } catch (e) {}
      ctx.drawImage(bgCanvas, -14 + shakeX * 0.4, -14 + shakeY * 0.4, W + 28, H + 28);
      try { ctx.filter = "none"; } catch (e) {}
    }

    ctx.save();
    ctx.translate(shakeX, camY + camElev + shakeY);
    if (!underground && stageIndex<8 && stageIndex!==7) { ctx.save(); ctx.globalAlpha = isForest() ? .56 : .78; if (isForest()) drawForestMid(p); else drawTown(p); ctx.restore(); }
    drawGround(p);
    // stepping into the elevator: hero + companion go behind the cabin
    // doors (drawn with the terrain), never left standing in front
    var heroBehind = !!(elevatorRide && !elevatorRide.switched);
    if (heroBehind) { drawCompanion(p); drawCharacter(p); }
    if (gameState !== "home") {
      drawTerrain(p);
      drawStartSign(p);
      drawGoal(p, false);
    }
    drawCoins(p);
    if (gameState !== "home") {
      drawEnemies(p);
      if (!heroBehind) drawCompanion(p);
    }
    if(stageIndex===9&&gameState==="playing"){
      var boss=enemies.find(e=>e.type==="tank"&&e.state==="alive");
      if(boss&&Math.abs(boss.x-playerX)<1100){
        var bw=Math.min(W*.62,360),bx=(W-bw)/2,by=H*.19;
        rr(bx,by,bw,16,7,"#402939","#f7deab");rr(bx+3,by+3,Math.max(0,(bw-6)*boss.hp/boss.maxHp),10,4,"#de6559");
        ctx.font="800 15px sans-serif";ctx.textAlign="center";ctx.fillStyle="#fff2d4";ctx.strokeStyle="#433";ctx.lineWidth=3;ctx.strokeText("古城の守護者",W/2,by-7);ctx.fillText("古城の守護者",W/2,by-7);
      }
    }
    drawDust(false);
    drawParticles();
    if (!heroBehind) drawCharacter(p);
    if (gameState !== "home") {
      drawGoal(p, true);
      drawShots();
    }
    drawConfetti();
    ctx.restore();

    if (!underground) {
      try { ctx.filter = "blur(3.2px) saturate(1.08)"; } catch (e) {}
      ctx.save(); ctx.globalAlpha = darkQuery.matches ? .25 : .38;
      ctx.drawImage(fgCanvas, -18 + shakeX * 1.4, -18 + shakeY * 1.4, W + 36, H + 36);
      ctx.restore();
      try { ctx.filter = "none"; } catch (e) {}
      drawPetals();
    }
    drawDust(true);

    if (paperPattern) {
      ctx.save();
      ctx.globalAlpha = underground ? 0.32 : 0.5;
      ctx.translate(-((worldX * 0.02) % 512), -((worldX * 0.008) % 512));
      ctx.fillStyle = paperPattern;
      ctx.fillRect(-512, -512, W + 1024, H + 1024);
      ctx.restore();
    }

    var grade = ctx.createRadialGradient(W * 0.82, H * 0.14, 10, W * 0.82, H * 0.14, Math.max(W, H) * 0.95);
    grade.addColorStop(0, underground ? "rgba(255,190,120,.08)" :
                       darkQuery.matches ? "rgba(255,214,150,.10)" : "rgba(255,226,160,.16)");
    grade.addColorStop(0.55, "rgba(255,226,160,0)");
    grade.addColorStop(1, underground ? "rgba(5,4,18,.5)" :
                       darkQuery.matches ? "rgba(8,10,34,.42)" : "rgba(70,42,16,.26)");
    ctx.fillStyle = grade;
    ctx.fillRect(0, 0, W, H);

    // black fade: elevator rides and the goal celebration end in 暗転
    if (fadeA > 0) {
      ctx.fillStyle = "rgba(8,6,16," + clamp(fadeA, 0, 1) + ")";
      ctx.fillRect(0, 0, W, H);
    }
    if (flashA > 0) {
      ctx.fillStyle = "rgba(" + flashCol + "," + clamp(flashA, 0, 0.65) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    drawWipe();
  }

