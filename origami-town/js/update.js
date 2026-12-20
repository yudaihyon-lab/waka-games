"use strict";
  // ================= UPDATE =================
  function updatePlatforms(dt) {
    for (var i = 0; i < platformsLive.length; i++) {
      var pl = platformsLive[i];
      if(pl.kind==="crumble"){
        if(pl.broken){pl.repair-=dt;if(pl.repair<=0){pl.broken=false;pl.standT=0;}continue;}
        if(onPlatform===pl&&grounded){
          pl.standT+=dt;
          if(pl.standT>=.88){pl.broken=true;pl.repair=3.0;onPlatform=null;grounded=false;jumpV=0;coyoteT=.10;burst(pl.x+pl.w/2-worldX,elevToScreenY(pl.h));sfx("pop");}
        }else pl.standT=Math.max(0,pl.standT-dt*.4);
      }
      var oldX = pl.x, oldH = pl.h;
      if (pl.axis === "y") {
        pl.h = pl.baseH + Math.sin(timeNow / 1000 * pl.speed + pl.phase) * 44;
      } else if (pl.moveRange > 0) {
        pl.x = pl.baseX + Math.sin(timeNow / 1000 * pl.speed + pl.phase) * pl.moveRange;
      }
      pl.dx = pl.x - oldX; pl.dh = pl.h - oldH;
    }
    if (onPlatform && grounded) {
      playerX += onPlatform.dx;
      jumpY = onPlatform.h;
    }
  }
  function updateLifeHud(){var el=document.getElementById("lifeHud");el.textContent="♥".repeat(lives)+"♡".repeat(3-lives);el.setAttribute("aria-label","ライフ "+lives+"/3");}
  function endGame(reason){
    if(gameState!=="playing")return;
    gameOverReason=reason;lives=0;updateLifeHud();gameState="over";heldLeft=heldRight=keyLeft=keyRight=attackHeld=keyAttack=false;speed=extraVx=0;rideGimmick=null;
    document.getElementById("clearTitle").innerHTML='ゲーム<span class="accent">オーバー</span>';
    var el=document.getElementById("gameOverReason");el.hidden=false;el.textContent=reason;
    document.getElementById("nextBtn").style.display="none";
    document.getElementById("clearCoins").textContent=coinTotal+"（★合計 "+walletCoins+"）";
    document.getElementById("clearStomped").textContent=stompedCount+" / "+stage().enemies.length;
    document.getElementById("clearHits").textContent=hitCount;
    setBodyState();saveProgress();sfx("fall");
  }
  function respawnFromFall(){hitCount++;endGame("谷に落ちてしまった！");}

  function tryGimmick(){
    if(layer!==0||hurtTimer>0||!grounded||dir!==1||speed<35)return;
    for(var g of gimmicksLive){
      if(g.used||Math.abs(playerX-g.x)>52)continue;
      g.used=true;rideGimmick={g:g,t:0,air:0,passed:{},hurt:0};playerX=g.x;rideGimmick.startY=terrainH(g.x,0)||0;
      grounded=false;onPlatform=null;extraVx=0;speed=0;dir=1;
      if(g.kind==="cannon"){sfx("boom");addShake(8);ring(g.x,rideGimmick.startY+50,"255,184,96",160);}
      else if(g.kind==="rope"){sfx("jump");popup(g.x,jumpY+200,"ロープにつかまった！","#ffe1ad",true);}
      else{rideGimmick.air=0;sfx("switch");popup(g.x,jumpY+210,"トロッコ！木箱はジャンプ","#ffe1ad",true);}
      break;
    }
  }
  function advanceGimmick(dt){
    var ride=rideGimmick,g=ride.g;ride.t+=dt;
    var duration=g.kind==="cart"?(g.to-g.x)/440:g.kind==="rope"?1.45:1.12;
    var t=clamp(ride.t/duration,0,1),end=terrainH(g.to,0)||0;
    if(g.kind==="cannon"){
      playerX=lerp(g.x,g.to,t);jumpY=lerp(ride.startY,end,t)+Math.sin(Math.PI*t)*285;
      if(Math.random()<dt*28)ring(playerX-30,jumpY+35,"255,212,155",33);
    }else if(g.kind==="rope"){
      var half=(g.to-g.x)/2,theta=lerp(-1.02,1.02,easeInOut(t));
      playerX=(g.x+g.to)/2+Math.sin(theta)/Math.sin(1.02)*half;
      jumpY=lerp(ride.startY,end,t)+32+Math.min(105,half*.42)*(1-Math.sin(Math.PI*t));
    }else{
      playerX=lerp(g.x,g.to,t);var h=terrainH(playerX,0)||ride.startY;
      if(ride.air>0){ride.air+=dt;if(ride.air>=.70)ride.air=0;}
      jumpY=h+23+(ride.air?Math.sin(Math.PI*ride.air/.70)*120:0);
      (g.obstacles||[]).forEach(function(o){
        if(!ride.passed[o]&&playerX>=o-43){
          ride.passed[o]=true;
          if(jumpY-h<70){
            hitCount++;lives=Math.max(0,lives-1);updateLifeHud();addShake(6);sfx("hurt");addFlash("255,90,65",.25);
            if(!lives)endGame("トロッコが木箱にぶつかった！");
          }else{walletCoins++;coinTotal++;saveProgress();coinCountEl.textContent="× "+coinTotal;sfx("coin");}
        }
      });
      if(!rideGimmick)return;
      if(Math.floor(ride.t*10)!==Math.floor((ride.t-dt)*10))noiseHit(.05,650,250,.055,0,1);
    }
    worldX=playerX-W*charXRatio;camElev+=(clamp(jumpY*.45,0,185)-camElev)*Math.min(1,dt*5);
    if(comp){comp.x=playerX-80;comp.elev=jumpY;}
    if(motion){motion.setMode("run",false);motion.setFrame(g.kind==="cart"?4:8);}
    updateConfetti(dt);updateShots(dt);spawnParticles(dt);
    if(gameState!=="playing")return;
    document.getElementById("stateLabel").textContent=g.kind==="cart"?"トロッコ！ジャンプで木箱を回避":g.kind==="rope"?"ターザンロープ！":"大砲でひとっ飛び！";
    if(t>=1){rideGimmick=null;playerX=g.to;jumpY=end;grounded=true;jumpV=0;speed=110;invulnTimer=.75;addShake(3);sfx("pop");}
  }
  function drawGimmicks(p){
    var u=unit();
    for(var g of gimmicksLive){
      var x=g.x-worldX, y=elevToScreenY(terrainH(g.x,0)||0), tx=g.to-worldX;
      if(layer!==0||tx < -200||x>W+200)continue;
      if(g.kind==="cannon"){
        ctx.save();ctx.translate(x,y);ctx.rotate(-.45);
        rr(-52*u,-37*u,104*u,37*u,13*u,"#a44e38",p.outline);rr(-42*u,-73*u,95*u,45*u,9*u,"#b8b9c2","#555460");
        rr(25*u,-77*u,22*u,53*u,8*u,"#e4bf70","#6c573b");circ(-28*u,-14*u,20*u,"#765039");circ(-28*u,-14*u,8*u,"#e1ad67");ctx.restore();
        ctx.font="900 "+Math.round(15+8*u)+"px sans-serif";ctx.textAlign="center";ctx.fillStyle="#fff1b6";ctx.strokeStyle="#61432b";ctx.lineWidth=3;ctx.strokeText(g.used?"発射済み":"大砲",x,y-95*u);ctx.fillText(g.used?"発射済み":"大砲",x,y-95*u);
      }else if(g.kind==="rope"){
        var mid=(g.x+g.to)/2-worldX, pivotY=y-276, rx=x, ry=y-85;
        if(rideGimmick&&rideGimmick.g===g){rx=playerX-worldX;ry=elevToScreenY(jumpY+125*u);}
        else if(g.used){rx=tx;ry=elevToScreenY((terrainH(g.to,0)||0)+90);}
        ctx.strokeStyle="#6d4d2d";ctx.lineWidth=10*u;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(mid,pivotY);ctx.lineTo(rx,ry);ctx.stroke();
        ctx.strokeStyle="#c19d61";ctx.lineWidth=4*u;ctx.beginPath();ctx.moveTo(mid,pivotY);ctx.lineTo(rx,ry);ctx.stroke();
        rr(mid-45,pivotY-12,90,18,7,"#8d6742",p.outline);circ(rx,ry,10*u,"#d4b47a","#63462f");
        for(var l=0;l<5;l++){ell(mid+(l-2)*18,pivotY-13,20*u,11*u,p.leaf,l*.3);}
      }else{
        ctx.strokeStyle="#6b6464";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y+3);ctx.lineTo(tx,y+3);ctx.stroke();
        for(var xx=x;xx<tx;xx+=34){if(xx<-50||xx>W+50)continue;rr(xx-5,y-7,14,10,2,"#926b48");}
        (g.obstacles||[]).forEach(function(o){var ox=o-worldX;if(ox<-60||ox>W+60)return;rr(ox-27,y-46,54,46,5,"#b57d4f","#6b4328");ctx.strokeStyle="#e2b477";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(ox-24,y-43);ctx.lineTo(ox+24,y-4);ctx.moveTo(ox+24,y-43);ctx.lineTo(ox-24,y-4);ctx.stroke();});
        var cx=rideGimmick&&rideGimmick.g===g?playerX-worldX:g.used?tx:x;
        var cy=rideGimmick&&rideGimmick.g===g?elevToScreenY(jumpY-23):y;
        rr(cx-47,cy-27,94,24,6,"#9e683e",p.outline);rr(cx-39,cy-23,78,9,4,"#d5a469");circ(cx-28,cy,13,"#434044");circ(cx+28,cy,13,"#434044");
      }
    }
  }
  function update(dtRaw) {
    var dt = dtRaw;
    if (hitstopT > 0) { hitstopT -= dtRaw; dt = dtRaw * 0.22; }
    prevJumpY = jumpY;
    if (hurtTimer > 0) hurtTimer = Math.max(0, hurtTimer - dt);
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (starT > 0) { starT = Math.max(0, starT - dt); if (starT === 0) updateWeaponHud(); }

    if (shake > 0) shake = Math.max(0, shake - dtRaw * 42);
    if (flashA > 0) flashA = Math.max(0, flashA - dtRaw * 2.4);
    if (slideSfxT > 0) slideSfxT -= dt;
    for (var spi = 0; spi < springsLive.length; spi++) {
      if (springsLive[spi].squashT > 0) springsLive[spi].squashT -= dt;
      if (springsLive[spi].cd > 0) springsLive[spi].cd -= dt;
    }
    updateBgm();

    // wipe transitions
    if (gameState === "wipein") {
      wipeT += dt / 0.75;
      if (wipeT >= 1) { wipeT = 1; gameState = "playing"; setBodyState(); }
    } else if (gameState === "wipeout") {
      wipeT += dt / 0.85;
      updateConfetti(dt); updateShots(dt); updateCompanion(dt);
      if (wipeT >= 1) showClear();
      return;
    } else if (gameState === "clear" || gameState === "over") {
      updateConfetti(dt);
      spawnParticles(dt);
      return;
    }

    var inGame = gameState !== "home";
    if (inGame) updatePlatforms(dt);
    if(gameState==="playing" && !elevatorRide){
      if(!rideGimmick)tryGimmick();
      if(rideGimmick){advanceGimmick(dt);return;}
    }


    // --- elevator ride (locks movement) ---
    // 0-0.55s hero steps into the back of the cabin, doors close,
    // 0.7-1.15s fade to black, layer switches in the dark,
    // 1.45-1.9s fade back in, hero steps out of the depth by 2.2s.
    if (elevatorRide) {
      elevatorRide.t += dt;
      var et = elevatorRide.t;
      var rt = et / elevatorRide.dur;
      heroDepth = et < 1.55 ? easeInOut(clamp(et / 0.55, 0, 1))
                            : 1 - easeInOut(clamp((et - 1.55) / 0.65, 0, 1));
      fadeA = et < 0.7 ? 0
            : et < 1.15 ? easeInOut((et - 0.7) / 0.45)
            : et < 1.45 ? 1
            : et < 1.9 ? 1 - easeInOut((et - 1.45) / 0.45) : 0;
      if (!elevatorRide.switched && et >= 1.3) {
        elevatorRide.switched = true;
        layer = elevatorRide.el.to;
        var egh = terrainH(playerX, layer);
        jumpY = egh === null ? 0 : egh;
        if (comp) { comp.x = playerX + 44; comp.elev = jumpY; }
        ring(playerX, jumpY + 110, "255,230,170", 150);
      }
      if (rt >= 1) {
        fadeA = 0; heroDepth = 0;
        var arrived = elevatorRide.el;
        elevatorRide = null;
        elevatorArmed = false;
        grounded = true; jumpV = 0; extraVx = 0; speed = 0;
        respawnX = playerX + (arrived.to === 1 ? 150 : 150);
        respawnLayer = layer;
        var rgh = groundHAt(respawnX, layer);
        if (rgh === null) respawnX = playerX;
        popup(playerX, jumpY + 320,
              layer === 1 ? "地下に着いた！" : "地上に戻った！",
              layer === 1 ? "#c9d4f2" : "#ffe9bd", true);
        ring(playerX, jumpY + 110, "255,230,170", 150);
        burst(W * charXRatio, elevToScreenY(jumpY + 120));
        if (comp) compSay(layer === 1 ? "地下だ〜！" : "まぶしい！", "#ffffff");
      }
    }

    var wantDir = 0;
    if (gameState === "goal") {
      // stop at the tape, spin once (0.45-1.4s), then fade to black
      wantDir = 0;
      goalTimer += dt;
      tapeFall = clamp(goalTimer / 0.9, 0, 1);
      if (goalTimer >= 0.45 && !goalSpinSfx) {
        goalSpinSfx = true; sfx("spin");
        ring(playerX, jumpY + 130, "255,217,77", 190);
        popup(playerX, jumpY + 330, "くるっと一回転！", "#ffd94d", true);
      }
      fadeA = goalTimer < 1.55 ? 0 : easeInOut(clamp((goalTimer - 1.55) / 0.7, 0, 1));
      if (Math.random() < dt * 8 && goalTimer < 1.7)
        spawnConfetti(18, goalX() + (Math.random() - 0.5) * 460,
                      elevToScreenY((terrainH(goalX(), 0) || 0) + 250));
      if (goalTimer > 2.35) { fadeA = 1; showClear(); }
    } else if (gameState === "playing" && hurtTimer <= 0 && !elevatorRide) {
      var wantRight = heldRight || keyRight, wantLeft = heldLeft || keyLeft;
      if (wantRight && !wantLeft) wantDir = 1;
      else if (wantLeft && !wantRight) wantDir = -1;
    } else if (gameState === "home" && auto) {
      wantDir = autoDir;
    }

    if (wantDir !== 0 && wantDir !== dir && !climbing) { dir = wantDir; moveTime = 0; }

    // --- climbable vines ---
    var climbZone = null;
    if (inGame && gameState === "playing") {
      var climbs = stage().climbs || [];
      for (var cli = 0; cli < climbs.length; cli++) {
        var cl = climbs[cli];
        if (cl.layer === layer && playerX >= cl.x1 - 16 && playerX <= cl.x2 + 16 &&
            jumpY < cl.top - 6) { climbZone = cl; break; }
      }
    }
    if (climbZone && wantDir > 0 && hurtTimer <= 0 && !elevatorRide &&
        (grounded || climbing)) {
      if (!climbing) {
        climbing = true; grounded = false; onPlatform = null; jumpV = 0;
        popup(playerX, jumpY + 280, "のぼるよ！", "#b8e6a0");
        sfx("pop");
      }
    }
    if (climbing) {
      if (!climbZone || wantDir < 0 || hurtTimer > 0) {
        climbing = false; grounded = false; jumpV = 0;
      } else {
        jumpY += 168 * dt;
        playerX += 26 * dt;
        speed = 95; runBlend += (0 - runBlend) * Math.min(1, dt * 8);
        if (Math.random() < dt * 12)
          burst(W * charXRatio + (Math.random() - 0.5) * 50, elevToScreenY(jumpY + 60));
        if (jumpY >= climbZone.top) {
          jumpY = climbZone.top;
          playerX = climbZone.x2 + 34;
          climbing = false; grounded = true;
          popup(playerX, jumpY + 270, "のぼれた！", "#b8e6a0", true);
          sfx("pickup");
        }
      }
    }

    var onSlide = inGame && grounded && !onPlatform &&
                  terrainKind(playerX, layer) === "slide";
    var moving = wantDir !== 0 || onSlide;

    if (!climbing) {
      if (moving && !elevatorRide) {
        moveTime += dt;
        var target, blend;
        if (gameState === "goal") { target = 215; blend = 0; }
        else if (moveTime < WALK_TIME) { target = WALK_SPEED; blend = 0; }
        else if (moveTime < WALK_TIME + SWITCH_TIME) {
          var tt = easeInOut((moveTime - WALK_TIME) / SWITCH_TIME);
          target = lerp(WALK_SPEED, RUN_SPEED, tt); blend = tt;
        } else { target = RUN_SPEED; blend = 1; }
        if (inGame && grounded && !onPlatform) {
          var slope = terrainSlope(playerX, layer);
          if (slope * dir > 0.1) target *= 0.7;        // uphill
          else if (slope * dir < -0.1) target *= 1.22; // downhill
        }
        if (starT > 0) target *= 1.18;
        speed += (target - speed) * Math.min(1, dt * (target > speed ? 5.5 : 7));
        runBlend += (blend - runBlend) * Math.min(1, dt * 14);
      } else {
        moveTime = 0;
        speed += (0 - speed) * Math.min(1, dt * 7);
        if (speed < 2) speed = 0;
        runBlend += (0 - runBlend) * Math.min(1, dt * 8);
      }
    }

    // --- slide boost ---
    if (onSlide && gameState === "playing") {
      var slideDir = terrainSlope(playerX, layer) < 0 ? 1 : -1;
      extraVx += (slideDir * 660 - extraVx) * Math.min(1, dt * 2.6);
      dir = slideDir;
      if (slideSfxT <= 0) { slideSfxT = 0.85; sfx("slide"); }
      if (Math.random() < dt * 42) {
        sparkles.push({ x: W * charXRatio - slideDir * 40, y: elevToScreenY(jumpY + 26),
          vx: -slideDir * (160 + Math.random() * 160), vy: 60 + Math.random() * 90,
          rot: Math.random() * 3, vr: 10, life: 0, maxLife: 0.45,
          size: 6 * unit() + 3,
          color: CONFETTI_COLS[Math.floor(Math.random() * CONFETTI_COLS.length)] });
      }
      if (Math.random() < dt * 3) addShake(1.2);
    }

    // --- horizontal movement with terrain collision ---
    var vx = 0;
    if (!inGame) {
      worldX += dir * speed * dt;
      playerX = worldX + W * charXRatio;
      jumpY = 0; grounded = true;
    } else if (!elevatorRide && !climbing) {
      vx = (hurtTimer > 0 ? 0 : dir * speed) + extraVx;
      var totalDx = vx * dt;
      var steps = Math.max(1, Math.ceil(Math.abs(totalDx) / 22));
      for (var stp = 0; stp < steps; stp++) {
        var newX = clamp(playerX + totalDx / steps, 120, goalX() + 560);
        var th = terrainH(newX, layer);
        var pl = platformAt(newX, layer);
        if (grounded) {
          if (onPlatform) {
            if (newX >= onPlatform.x && newX <= onPlatform.x + onPlatform.w) {
              playerX = newX; jumpY = onPlatform.h;
            } else if (th !== null && th >= jumpY - 56 && th <= jumpY + 54) {
              playerX = newX; jumpY = th; onPlatform = null;
            } else if (pl && Math.abs(pl.h - jumpY) <= 54) {
              playerX = newX; onPlatform = pl; jumpY = pl.h;
            } else {
              playerX = newX; onPlatform = null; grounded = false; jumpV = 0; coyoteT = 0.11;
            }
          } else if (th === null) {
            if (pl && Math.abs(pl.h - jumpY) <= 56) {
              playerX = newX; onPlatform = pl; jumpY = pl.h;
            } else {
              playerX = newX; grounded = false; jumpV = 0; coyoteT = 0.11;
            }
          } else if (th > jumpY + 56) {
            // wall: stop (climb zones / springs / jumps get you up)
            speed = Math.min(speed, 60);
            break;
          } else if (th < jumpY - 78) {
            playerX = newX; grounded = false; jumpV = 0; coyoteT = 0.11;
          } else {
            playerX = newX; jumpY = th;
          }
        } else {
          // airborne: block entering a cliff face sideways
          var curTh = terrainH(playerX, layer);
          if (th !== null && th > jumpY + 58 && (curTh === null || curTh < th - 58)) {
            extraVx *= 0.25;
            break;
          }
          playerX = newX;
        }
      }
      // extra velocity friction
      var friction = grounded && !onSlide ? 3.4 : grounded ? 0.4 : 0.55;
      extraVx *= Math.max(0, 1 - dt * friction);
      if (Math.abs(extraVx) < 4 && !onSlide) extraVx = 0;
      knockVx = extraVx;
    }
    var effSpeed = inGame ? Math.abs((hurtTimer > 0 ? 0 : dir * speed) + extraVx) : speed;
    if (climbing) effSpeed = 95;
    var beforeStep=Math.floor(stepPhase/1.57);
    stepPhase += dt * (effSpeed / 44) * (1 + runBlend * 0.32);
    if(soundOn && inGame && gameState==="playing" && grounded && effSpeed>35 &&
      Math.floor(stepPhase/1.57)!==beforeStep){
      noiseHit(.09,layer===1?1120:1620,layer===1?380:640,.092+runBlend*.038,0,1.0); tone(360,.045,"triangle",.047,170);
      tone(110,.065,"sine",.014,65);
    }

    // --- jumping (coyote + buffer) ---
    if (coyoteT > 0) coyoteT -= dt;
    if (jumpBufferT > 0) {
      jumpBufferT -= dt;
      if ((grounded || coyoteT > 0) && gameState === "playing" &&
          hurtTimer <= 0 && !elevatorRide && !climbing) {
        jumpBufferT = 0;
        doJump();
      }
    }

    // --- vertical physics ---
    if (inGame && !grounded && !climbing && !elevatorRide) {
      var prevY = jumpY;
      jumpY += jumpV * dt;
      jumpV -= 1950 * dt;
      if (jumpV <= 0) {
        var th2 = terrainH(playerX, layer);
        var pl2 = platformAt(playerX, layer);
        var cand = null, candPlat = null;
        if (th2 !== null && th2 <= prevY + 3 && jumpY <= th2) cand = th2;
        if (pl2 && pl2.h <= prevY + 8 && jumpY <= pl2.h &&
            (cand === null || pl2.h > cand)) { cand = pl2.h; candPlat = pl2; }
        if (cand !== null) {
          var hardLand = jumpV < -620;
          jumpY = cand; jumpV = 0; grounded = true; onPlatform = candPlat;
          landTimer = 0.22;
          burst(W * charXRatio, elevToScreenY(jumpY + 8));
          if(soundOn){ noiseHit(.10,850,220,hardLand?.06:.027); tone(105,.095,"sine",.024,62); }
          if (hardLand) { addShake(3.5); }
        }
      }
      if (jumpY < -165 && gameState === "playing"){respawnFromFall();return;}
    }
    if (landTimer > 0) landTimer = Math.max(0, landTimer - dt);
    airBlend += ((grounded ? 0 : 1) - airBlend) * Math.min(1, dt * 9);

    // --- springs ---
    if (inGame && gameState === "playing" && !elevatorRide) {
      for (var sgi = 0; sgi < springsLive.length; sgi++) {
        var spr = springsLive[sgi];
        if (spr.layer !== layer || spr.cd > 0) continue;
        var sgh = terrainH(spr.x, layer);
        var sElev = sgh === null ? 0 : sgh;
        if (Math.abs(playerX - spr.x) < 54 && jumpY <= sElev + 34 && jumpV < 320) {
          spr.cd = 0.55; spr.squashT = 0.38;
          grounded = false; onPlatform = null; climbing = false;
          jumpY = sElev + 30;
          jumpV = 1050;
          burst(W * charXRatio, elevToScreenY(sElev + 60));
          ring(spr.x, sElev + 70, "245,138,192", 120);
          popup(spr.x, sElev + 300, "ぽーーん！", "#ffd4e6", true);
          addShake(3);
          sfx("spring");
          break;
        }
      }
    }

    // --- elevator trigger ---
    if (inGame && gameState === "playing" && !elevatorRide) {
      var nearElevator = false;
      for (var eli = 0; eli < elevators.length; eli++) {
        var el = elevators[eli];
        if (Math.abs(playerX - el.x) < 135) nearElevator = true;
        if (elevatorArmed && el.from === layer && grounded &&
            Math.abs(playerX - el.x) < 50 && hurtTimer <= 0) {
          elevatorRide = { el: el, t: 0, dur: 2.35, switched: false };
          playerX = el.x;
          speed = 0; extraVx = 0; moveTime = 0;
          popup(el.x, jumpY + 340, el.to === 1 ? "地下へ行くよ▼" : "地上へ行くよ▲",
                "#ffe9bd", true);
          sfx("elevator");
          break;
        }
      }
      if (!nearElevator) elevatorArmed = true;
    }

    // --- safe respawn point ---
    if (inGame && gameState === "playing" && grounded && !onPlatform &&
        !onSlide && !elevatorRide && hurtTimer <= 0) {
      var seg = segmentAt(playerX, layer);
      if (seg && playerX - seg[0] > 115 && seg[1] - playerX > 115 &&
          Math.abs(terrainSlope(playerX, layer)) < 0.09) {
        var enemyNear = false;
        for (var eni = 0; eni < enemies.length; eni++) {
          if (enemies[eni].state === "alive" && enemies[eni].layer === layer &&
              Math.abs(enemies[eni].x - playerX) < 190) { enemyNear = true; break; }
        }
        if (!enemyNear) {
          safeT += dt;
          if (safeT > 0.45) { respawnX = playerX; respawnLayer = layer; safeT = 0; }
        } else safeT = 0;
      } else safeT = 0;
    } else safeT = 0;

    // --- star trail ---
    if (starT > 0 && inGame && Math.random() < dt * 40) {
      sparkles.push({ x: W * charXRatio + (Math.random() - 0.5) * 60,
        y: elevToScreenY(jumpY + 40 + Math.random() * 150),
        vx: -dir * 120, vy: 30, rot: Math.random() * 3, vr: 10,
        life: 0, maxLife: 0.5, size: 7 * unit() + 3,
        color: CONFETTI_COLS[Math.floor(Math.random() * CONFETTI_COLS.length)] });
    }

    // --- motion playback (approved walk/run cycles) ---
    if (motion) {
      if (!grounded && !climbing) {
        motion.setMode("run", false);
        motion.setFrame(8);
      } else if (effSpeed > 8) {
        var mode = (runBlend > 0.5 || onSlide || starT > 0) ? "run" : "walk";
        motion.setMode(mode, false);
        var cruise = mode === "run" ? RUN_SPEED : WALK_SPEED;
        motion.update(dt, clamp(effSpeed / cruise, 0, 1.3));
      } else {
        motion.setMode("walk", false);
        motion.setFrame(4);
      }
    }

    var dd = dir - displayDir;
    displayDir += clamp(dd, -dt * 6.5, dt * 6.5);
    var targetRatio = dir > 0 ? 0.37 : 0.63;
    if (W < 560) targetRatio = dir > 0 ? 0.41 : 0.59;
    charXRatio += (targetRatio - charXRatio) * Math.min(1, dt * 2.2);
    if (inGame) worldX = playerX - W * charXRatio;

    // camera: bob + follow elevation so climbs/slides stay framed
    var camTarget = (moving && grounded) ? Math.abs(Math.sin(stepPhase)) * runBlend * 3.2 : 0;
    camY += (camTarget - camY) * Math.min(1, dt * 9);
    var camElevTarget = inGame ? clamp(jumpY * 0.52, 0, 200) : 0;
    camElev += (camElevTarget - camElev) * Math.min(1, dt * 3.2);

    if (inGame) {
      updateEnemies(dt);
      collideEnemies();
      if(gameState==="over")return;
      updateShots(dt);
      if(gameState==="over")return;
      collectPickups();
      updateCompanion(dt);
      if(gameState==="playing" && layer===0 && playerX>=goalX()){
        var boss=stageIndex===9&&enemies.find(e=>e.type==="tank"&&e.state==="alive");
        if(boss){playerX=goalX()-60;speed=0;worldX=playerX-W*charXRatio;if(timeNow%1000<50)popup(playerX,jumpY+220,"守護者を倒そう！","#ffe1ae",true);}
        else startGoal();
      }
    }
    updateConfetti(dt);

    // coin pickup
    if (inGame && gameState !== "goal") {
      var u = unit();
      var charCx = W * charXRatio, charCy = elevToScreenY(jumpY + 118 * u);
      var nearIdx = Math.round((worldX + charCx - 240) / COIN_SPACING);
      for (var ci = nearIdx - 1; ci <= nearIdx + 1; ci++) {
        if (ci < 1 || coinsCollected[ci]) continue;
        if (ci * COIN_SPACING + 240 > goalX() - 160) continue;
        var pos = coinPos(ci);
        if (pos.layer !== layer) continue;
        var dx = pos.x - charCx, dy = pos.y - charCy;
        if (dx * dx + dy * dy < Math.pow(68 * u + 16, 2)) {
          coinsCollected[ci] = true;
          coinTotal++; walletCoins++; saveProgress();
          coinCountEl.textContent = "× " + coinTotal;
          burst(pos.x, pos.y);
          popup(pos.wx, jumpY + 240, "★+1", "#ffe9a8");
          sfx("coin");
        }
      }
    }

    spawnParticles(dt);
    if (inGame) updateHud(moving, onSlide);
  }
  function doJump() {
    if(rideGimmick){if(rideGimmick.g.kind==="cart"&&rideGimmick.air<=0){rideGimmick.air=.001;sfx("jump");}return;}

    grounded = false; onPlatform = null; coyoteT = 0;
    jumpV = JUMP_V;
    ensureAudio(); sfx("jump");
    burst(W * charXRatio, elevToScreenY(jumpY + 10));
  }


  function updateHud(moving, onSlide) {
    var label, sub;
    var progress = clamp((playerX - 220) / (goalX() - 220), 0, 1);
    var remainM = Math.max(0, Math.round((goalX() - playerX) / 50));
    var place = layer === 1 ? "地下" : "地上";
    if (gameState === "goal" || gameState === "wipeout") {
      label = "ゴール！！"; sub = "止まって一回転！テープを切ったよ！";
    } else if (elevatorRide) {
      label = elevatorRide.el.to === 1 ? "▼ 地下へ…" : "▲ 地上へ…";
      sub = (elevatorRide.t < 0.7 ? "奥に入るよ…" :
             elevatorRide.t < 1.45 ? "暗転中…" : "出てくるよ…") +
            " ・ ゴールまで " + remainM + "m";
    } else if (hurtTimer > 0) {
      label = "いたっ！"; sub = "吹っ飛んだ…あと " + hurtTimer.toFixed(1) + " 秒動けない";
    } else if (starT > 0) {
      label = "★ スター無敵！"; sub = place + " ・ 残り " + Math.ceil(starT) + " 秒 ・ ゴールまで " + remainM + "m";
    } else if (climbing) {
      label = "のぼってるよ！"; sub = "そのまま進んで登りきろう ・ ゴールまで " + remainM + "m";
    } else if (onSlide) {
      label = "すべり台〜〜！！"; sub = "ジャンプで飛び出せるよ ・ ゴールまで " + remainM + "m";
    } else if (!moving && speed < 8) {
      label = "STAGE " + (stageIndex + 1) + " " + stage().name;
      sub = place + (controlMode === "two"
        ? " ・ 左の◀▶長押しで歩く／ジャンプ・攻撃で戦う ・ ゴールまで "
        : " ・ 右ボタン長押しで歩く／攻撃で戦う ・ ゴールまで ") + remainM + "m";
    } else if (moveTime < WALK_TIME) {
      label = "てくてく歩くよ";
      sub = place + " ・ あと " + Math.max(0, WALK_TIME - moveTime).toFixed(1) + " 秒でダッシュ！ ・ ゴールまで " + remainM + "m";
    } else if (moveTime < WALK_TIME + SWITCH_TIME) {
      label = "腕を振って…"; sub = place + " ・ 走りモーションに切り替え中！ ・ ゴールまで " + remainM + "m";
    } else {
      label = "ダッシュ！！"; sub = place + " ・ ゴールまで " + remainM + "m";
    }
    if (label !== lastStateText) {
      lastStateText = label;
      stateLabel.textContent = label;
    }
    stateSub.textContent = sub;
    meterFill.style.transform = "scaleX(" + progress + ")";
  }

