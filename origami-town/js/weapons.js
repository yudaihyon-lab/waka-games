"use strict";
  // ================= GAME: weapons & projectiles =================
  function updateWeaponHud(){
    var w=weaponSpec(weapon), hud=document.getElementById("weaponHud");
    if(!hud)return;
    hud.textContent=w.icon+" "+w.name+(starT>0?" ★ "+Math.ceil(starT):"");
    document.getElementById("attackMain").textContent="攻撃 "+w.icon;
    document.getElementById("attackSub").textContent=w.role;
  }
  function switchWeapon(){/* loadout is locked until the next departure */}

  function nearestEnemy(maxDist, fromX, fromElev) {
    var best = null, bestD = maxDist;
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.state !== "alive" || e.layer !== layer) continue;
      if (e.type === "mole" && e.moleUp < 0.35) continue;
      var d = Math.hypot(e.x - fromX, (e.elev + e.hopY + 70) - fromElev);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }
  function fireWeapon(){
    if(gameState!=="playing"||hurtTimer>0||elevatorRide||climbing)return;
    var w=weaponSpec(weapon),u=unit(),mx=playerX+dir*62,me=jumpY+92*u;
    fireCd=w.cd;
    if(weapon==="hammer"){
      ring(playerX+dir*80,jumpY+60,"250,182,100",185);
      burst(mx-worldX,elevToScreenY(me));addShake(5);sfx("stomp");
      enemies.forEach(function(e){if(e.state==="alive"&&e.layer===layer&&Math.abs(e.elev+e.hopY-jumpY)<155&&(e.x-playerX)*dir>=-65&&(e.x-playerX)*dir<190)damageEnemy(e,w.dmg,"hammer",dir);});
      return;
    }
    var angles=weapon==="fan"?[-.23,0,.23]:[0];
    angles.forEach(function(a){shots.push({kind:weapon,x:mx,elev:me,vx:Math.cos(a)*dir*w.v,vy:Math.sin(a)*w.v+(weapon==="magic"?30:0),life:0,maxLife:weapon==="magic"?1.7:weapon==="boom"?1.0:weapon==="bow"?1.2:.95,layer:layer,target:weapon==="magic"?nearestEnemy(760,playerX,jumpY+110):null,damage:w.dmg,hitDone:{},pierce:weapon==="bow"?1:0});});
    ring(mx,me,weapon==="gun"?"255,200,90":"201,154,255",55);burst(mx-worldX,elevToScreenY(me));
    if(weapon==="gun"){extraVx-=dir*22;addShake(1.8);sfx("gun");}
    else if(weapon==="fire"){noiseHit(.18,750,160,.09);tone(260,.19,"triangle",.07,100);}
    else if(weapon==="ice"){tone(1450,.19,"sine",.07,2050);tone(2130,.15,"sine",.035);}
    else if(weapon==="bow"||weapon==="boom"||weapon==="fan"){noiseHit(.12,1800,400,.07);tone(weapon==="fan"?940:530,.14,"triangle",.06,730);}
    else sfx("magic");
    updateWeaponHud();
  }

  function explodeMagic(shot) {
    var u = unit();
    ring(shot.x, shot.elev, shot.kind==="fire"?"255,125,45":"230,180,255", 150);
    ring(shot.x, shot.elev, "255,150,210", 100);
    burst(shot.x - worldX, elevToScreenY(shot.elev));
    spawnConfetti(14, shot.x, elevToScreenY(shot.elev));
    addShake(5); addFlash("220,180,255", 0.22);
    sfx("boom");
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.state !== "alive" || e.layer !== shot.layer) continue;
      var d = Math.hypot(e.x - shot.x, (e.elev + e.hopY + 66 * u) - shot.elev);
      if (d < (shot.kind==="fire"?163:138)) damageEnemy(e, shot.damage||2, shot.kind, shot.vx >= 0 ? 1 : -1);
    }
  }
  function updateShots(dt) {
    var u = unit(), i, s, e;
    if (fireCd > 0) fireCd -= dt;
    if ((attackHeld || keyAttack) && fireCd <= 0) fireWeapon();
    for (i = shots.length - 1; i >= 0; i--) {
      s = shots[i]; s.life += dt;
      if(s.kind==="boom" && s.life>.43 && !s.returned){s.vx=-s.vx;s.returned=true;s.hitDone={};}
      if (s.kind === "magic") {
        if (!s.target || s.target.state !== "alive")
          s.target = nearestEnemy(700, s.x, s.elev);
        if (s.target) {
          var tx = s.target.x, te = s.target.elev + s.target.hopY + 70 * u;
          var dx = tx - s.x, dy = te - s.elev;
          var dist = Math.max(30, Math.hypot(dx, dy));
          var steer = 1500 * dt;
          s.vx += dx / dist * steer; s.vy += dy / dist * steer;
          var spd = Math.hypot(s.vx, s.vy), maxSpd = 640;
          if (spd > maxSpd) { s.vx *= maxSpd / spd; s.vy *= maxSpd / spd; }
        }
        if (Math.random() < dt * 46) {
          sparkles.push({ x: s.x - worldX, y: elevToScreenY(s.elev),
            vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 70,
            rot: Math.random() * 3, vr: 8, life: 0, maxLife: 0.42,
            size: (4 + Math.random() * 6) * u + 2,
            color: ["#e3c8ff", "#f58ac0", "#ffd94d", "#ffffff"][Math.floor(Math.random() * 4)] });
        }
      }
      s.x += s.vx * dt; s.elev += s.vy * dt;
      var dead = s.life > s.maxLife;
      // hit enemies
      if (!dead && s.layer === layer) {
        for (var j = 0; j < enemies.length; j++) {
          e = enemies[j];
          if (e.state !== "alive" || e.layer !== s.layer || (s.hitDone && s.hitDone[j])) continue;
          if (e.type === "mole" && e.moleUp < 0.35) continue;
          var halfW = (e.type === "tank" ? 86 : 60) * u + 14;
          if (Math.abs(e.x - s.x) < halfW &&
              s.elev > e.elev + e.hopY - 12 && s.elev < enemyTop(e) + 12) {
            if (s.kind === "magic" || s.kind==="fire") explodeMagic(s);
            else {
              burst(s.x - worldX, elevToScreenY(s.elev));
              ring(s.x, s.elev, "255,210,120", 58);
              if(s.kind==="ice"){e.freezeT=1.8;ring(e.x,e.elev+70,"110,220,255",70);}
              damageEnemy(e,s.damage||1,s.kind,s.vx>=0?1:-1);
              if(s.kind==="boom"||s.pierce>0){s.hitDone[j]=true;if(s.pierce>0)s.pierce--;continue;}
            }
            dead = true;
            break;
          }
        }
      }
      // hit terrain
      if (!dead) {
        var gh = terrainH(s.x, s.layer);
        if (gh !== null && s.elev < gh + 4 && s.vy <= 40) {
          if (s.kind === "magic" || s.kind==="fire") explodeMagic(s);
          else burst(s.x - worldX, elevToScreenY(s.elev));
          dead = true;
        }
      }
      if (dead) shots.splice(i, 1);
    }
    // enemy shots
    for (i = enemyShots.length - 1; i >= 0; i--) {
      s = enemyShots[i]; s.life += dt;
      s.x += s.vx * dt; s.elev += s.vy * dt;
      s.vy -= (s.ghost ? 60 : 300) * dt;
      var gone = s.life > 3.2;
      if (!gone && s.layer === layer && gameState === "playing" &&
          Math.abs(s.x - playerX) < 52 && s.elev > jumpY + 18 && s.elev < jumpY + 225 * u) {
        if (starT > 0 || invulnTimer > 0) {
          burst(s.x - worldX, elevToScreenY(s.elev));
        } else hurtPlayer(s.x - s.vx * 0.1);
        gone = true;
      }
      var egh = terrainH(s.x, s.layer);
      if (!gone && egh !== null && s.elev < egh + 4) {
        burst(s.x - worldX, elevToScreenY(s.elev));
        gone = true;
      }
      if (gone) enemyShots.splice(i, 1);
    }
    // popups + rings
    for (i = popups.length - 1; i >= 0; i--) {
      popups[i].life += dt;
      popups[i].elev += 56 * dt;
      if (popups[i].life > popups[i].maxLife) popups.splice(i, 1);
    }
    for (i = rings.length - 1; i >= 0; i--) {
      rings[i].life += dt;
      if (rings[i].life > rings[i].maxLife) rings.splice(i, 1);
    }
  }
  function drawShots() {
    var u = unit(), i, s;
    for (i = 0; i < shots.length; i++) {
      s = shots[i];
      if (s.layer !== layer) continue;
      var x = s.x - worldX, y = elevToScreenY(s.elev);
      if (x < -80 || x > W + 80) continue;
      if (s.kind === "gun") {
        var ang = Math.atan2(-s.vy, s.vx);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        var tg = ctx.createLinearGradient(-74, 0, 16, 0);
        tg.addColorStop(0, "rgba(255,190,80,0)");
        tg.addColorStop(1, "rgba(255,220,140,.95)");
        ctx.fillStyle = tg;
        ctx.fillRect(-74, -3.2, 90, 6.4);
        ell(10, 0, 15, 5.5, "#fff3b0");
        ell(16, 0, 8, 3.6, "#ffffff");
        ctx.restore();
      } else if(s.kind!=="magic"){
        var w=weaponSpec(s.kind), ang=Math.atan2(-s.vy,s.vx);ctx.save();ctx.translate(x,y);ctx.rotate(s.kind==="boom"?timeNow/85:ang);
        ctx.globalAlpha=.25;ell(-18*u,0,31*u,10*u,w.color);ctx.globalAlpha=1;
        if(s.kind==="bow")poly([[-24*u,-3*u],[10*u,-3*u],[22*u,0],[10*u,3*u],[-24*u,3*u]],w.color);
        else if(s.kind==="boom")poly([[-19*u,-16*u],[18*u,-7*u],[11*u,18*u],[1*u,5*u],[1*u,-1*u]],w.color);
        else if(s.kind==="ice")poly([[0,-16*u],[12*u,0],[0,16*u],[-12*u,0]],w.color);
        else if(s.kind==="fan")ell(0,0,13*u,7*u,w.color,.5);
        else{circ(0,0,17*u,w.color);circ(-4*u,-5*u,9*u,"#ffe8a2");}
        ctx.restore();
      } else {
        var pulse = 1 + Math.sin(timeNow / 70 + i * 2) * 0.22;
        var g = ctx.createRadialGradient(x, y, 2, x, y, 52 * u * pulse);
        g.addColorStop(0, "rgba(255,240,255,.95)");
        g.addColorStop(0.3, "rgba(220,160,255,.75)");
        g.addColorStop(0.65, "rgba(245,138,192,.35)");
        g.addColorStop(1, "rgba(245,138,192,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 52 * u * pulse, 0, 6.283); ctx.fill();
        starPath(x, y, 19 * u * pulse, timeNow / 260);
        ctx.fillStyle = "#ffffff"; ctx.fill();
        starPath(x, y, 12 * u * pulse, -timeNow / 200);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
      }
    }
    for (i = 0; i < enemyShots.length; i++) {
      s = enemyShots[i];
      if (s.layer !== layer) continue;
      var ex = s.x - worldX, ey = elevToScreenY(s.elev);
      if (ex < -60 || ex > W + 60) continue;
      if (s.ghost) {
        var gg2 = ctx.createRadialGradient(ex, ey, 2, ex, ey, 40 * u);
        gg2.addColorStop(0, "rgba(220,235,255,.9)"); gg2.addColorStop(1, "rgba(160,190,255,0)");
        ctx.fillStyle = gg2;
        ctx.beginPath(); ctx.arc(ex, ey, 40 * u, 0, 6.283); ctx.fill();
        circ(ex, ey, 13 * u, "#dbe8ff");
        circ(ex - 4 * u, ey - 3 * u, 2.6 * u, "#2c3468");
        circ(ex + 4 * u, ey - 3 * u, 2.6 * u, "#2c3468");
      } else {
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(timeNow / 160);
        circ(0, 0, 15 * u, "#e0643c");
        circ(-5 * u, -5 * u, 6 * u, "rgba(255,255,255,.5)");
        poly([[-15 * u, 0], [0, -15 * u], [0, 0]], "rgba(0,0,0,.14)");
        ctx.restore();
      }
    }
    // shockwave rings
    for (i = 0; i < rings.length; i++) {
      var r = rings[i];
      var t = r.life / r.maxLife;
      var rx = r.x - worldX, ry = elevToScreenY(r.elev);
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.strokeStyle = "rgba(" + r.color + ",1)";
      ctx.lineWidth = (1 - t) * 9 + 2;
      ctx.beginPath(); ctx.arc(rx, ry, 8 + easeInOut(t) * r.maxR, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = (1 - t) * 0.4;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rx, ry, 4 + easeInOut(t) * r.maxR * 0.66, 0, 6.283); ctx.stroke();
      ctx.restore();
    }
    // floating popups
    for (i = 0; i < popups.length; i++) {
      var pp = popups[i];
      var px = pp.x - worldX, py = elevToScreenY(pp.elev);
      var pt2 = pp.life / pp.maxLife;
      var scale = pp.big ? (pt2 < 0.18 ? 0.6 + pt2 / 0.18 * 0.55 : 1.15 - pt2 * 0.15) : 1;
      ctx.save();
      ctx.translate(px, py); ctx.scale(scale, scale);
      ctx.globalAlpha = pt2 > 0.7 ? 1 - (pt2 - 0.7) / 0.3 : 1;
      ctx.font = "800 " + Math.round((pp.big ? 34 : 23) * Math.max(u, 0.62)) +
                 "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 6; ctx.strokeStyle = "rgba(74,52,33,.85)"; ctx.lineJoin = "round";
      ctx.strokeText(pp.text, 0, 0);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, 0, 0);
      ctx.restore();
    }
  }
  function collectPickups() {
    if (gameState !== "playing") return;
    var u = unit();
    for (var i = 0; i < pickupsLive.length; i++) {
      var pk = pickupsLive[i];
      if (pk.taken || pk.layer !== layer || (pk.kind==="heart"&&lives>=3)) continue;
      if (Math.abs(pk.x - playerX) > 74) continue;
      var gh = groundHAt(pk.x, pk.layer);
      var pkElev = (gh === null ? 0 : gh) + 104;
      if (Math.abs(pkElev - (jumpY + 110 * u)) > 128) continue;
      pk.taken = true;
      burst(pk.x - worldX, elevToScreenY(pkElev));
      ring(pk.x, pkElev, "255,230,160", 120);
      spawnConfetti(26, pk.x, elevToScreenY(pkElev));
      if(pk.kind==="star"){starT=7;popup(pk.x,pkElev+110,"スター！無敵ダッシュ","#ffd94d",true);}
      else{lives=Math.min(3,lives+1);updateLifeHud();popup(pk.x,pkElev+110,"ライフ +1 ♥","#ff9d9f",true);}
      addFlash("255,240,190", 0.25);
      sfx("pickup");
      updateWeaponHud();
    }
  }

