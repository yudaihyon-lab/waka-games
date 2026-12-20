"use strict";
  // ================= FOREGROUND (near camera, blurred) =================
  function drawForeground(p) {
    var u = unit(), spacing = 640, f = 1.68;
    var start = Math.floor((worldX * f) / spacing) - 1;
    var count = Math.ceil(W / spacing) + 3;
    var base = H + 14;
    for (var i = 0; i < count; i++) {
      var idx = start + i;
      var x = idx * spacing - worldX * f + hash(idx * 83) * 150;
      var type = ((idx % 5) + 5) % 5;
      if (type === 0 && premiumArt.tree && premiumArt.tree.naturalWidth) {
        scenerySprite("tree",x,base+H*.24,H*.85,H*1.15,.75,idx%2===0);
      } else if (type === 2 && premiumArt.bush && premiumArt.bush.naturalWidth){
        scenerySprite("bush",x,base+25,270*u,170*u,.92,idx%2===0);
      } else if (type === 0) {
        // huge tree sweeping past, canopy overhead
        var trunk = shade(p.trunk, 0.55);
        poly([[x - 34 * u, base], [x - 15 * u, H * 0.14], [x + 20 * u, H * 0.14], [x + 44 * u, base]], trunk);
        poly([[x + 4 * u, H * 0.14], [x + 20 * u, H * 0.14], [x + 44 * u, base], [x + 16 * u, base]], "rgba(0,0,0,.22)");
        crease(x - 6 * u, base, x - 2 * u, H * 0.3, 0.2);
        var leaf = shade(p.leaf, 0.58), leafS = shade(p.leafShade, 0.55), leafL = shade(p.leafLight, 0.6);
        var sway = Math.sin(timeNow / 1600 + idx) * 6 * u;
        var blobs = [[0, -30, 175], [-140, 60, 115], [140, 55, 120], [-60, -95, 120], [80, -90, 110]];
        for (var b = 0; b < blobs.length; b++) {
          circ(x + blobs[b][0] * u + sway + 8, blobs[b][1] * u + H * 0.1 + 10, blobs[b][2] * u, leafS);
          circ(x + blobs[b][0] * u + sway, blobs[b][1] * u + H * 0.1, blobs[b][2] * u, b % 2 ? leaf : leafL);
        }
        // hanging paper lanterns in the branches
        for (var ln = 0; ln < 3; ln++) {
          var lx = x + (-110 + ln * 105) * u + sway;
          var ly = H * 0.1 + (95 + hash(idx * 7 + ln) * 40) * u;
          ctx.strokeStyle = "rgba(40,30,20,.6)"; ctx.lineWidth = 2.4 * u;
          ctx.beginPath(); ctx.moveTo(lx, ly - 46 * u); ctx.lineTo(lx, ly - 16 * u); ctx.stroke();
          if (darkQuery.matches) {
            var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 56 * u);
            lg.addColorStop(0, "rgba(255,190,110,.75)"); lg.addColorStop(1, "rgba(255,190,110,0)");
            ctx.fillStyle = lg;
            ctx.beginPath(); ctx.arc(lx, ly, 56 * u, 0, 6.283); ctx.fill();
          }
          ell(lx, ly, 19 * u, 16 * u, ["#ff8a5c", "#ffd94d", "#ff8fab"][ln]);
          ell(lx, ly, 19 * u, 16 * u, "rgba(0,0,0,0)");
          ctx.strokeStyle = "rgba(120,60,30,.4)"; ctx.lineWidth = 1.6 * u;
          for (var rib = -1; rib <= 1; rib++) {
            ctx.beginPath(); ctx.ellipse(lx, ly, Math.abs(rib) * 11 * u + 4 * u, 16 * u, 0, 0, 6.283); ctx.stroke();
          }
          ctx.fillStyle = "#8a5a38"; ctx.fillRect(lx - 7 * u, ly - 19 * u, 14 * u, 5 * u);
          ctx.fillRect(lx - 7 * u, ly + 14 * u, 14 * u, 5 * u);
        }
      } else if (type === 1 && isForest()) {
        // giant fern fronds + mossy rocks rushing past
        for (var fr = -2; fr <= 2; fr++) {
          var fsway = Math.sin(timeNow / 900 + idx + fr) * 7 * u;
          ctx.strokeStyle = shade(p.leafShade, 0.62); ctx.lineWidth = 7 * u; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(x, base);
          ctx.quadraticCurveTo(x + fr * 46 * u + fsway, base - 150 * u,
                               x + fr * 96 * u + fsway * 1.8, base - 196 * u + Math.abs(fr) * 34 * u);
          ctx.stroke();
          ctx.fillStyle = shade(p.leaf, 0.66);
          for (var lf2 = 1; lf2 <= 5; lf2++) {
            var lt = lf2 / 6;
            var lx2 = x + fr * 96 * u * lt * lt + fsway * lt;
            var ly2 = base - (196 - Math.abs(fr) * 34) * u * (2 * lt - lt * lt);
            ell(lx2 - 20 * u * (1 - lt * 0.5), ly2, 22 * u * (1 - lt * 0.45), 7 * u, shade(p.leaf, 0.66), -0.55);
            ell(lx2 + 20 * u * (1 - lt * 0.5), ly2, 22 * u * (1 - lt * 0.45), 7 * u, shade(p.leafLight, 0.6), 0.55);
          }
        }
        ell(x + 120 * u, base - 16 * u, 62 * u, 30 * u, "#8f968c");
        ell(x + 104 * u, base - 34 * u, 40 * u, 20 * u, "#a9b2a4");
        ell(x + 96 * u, base - 44 * u, 30 * u, 11 * u, shade(p.leaf, 0.7));
        ell(x - 128 * u, base - 10 * u, 44 * u, 20 * u, "#7e877c");
        ell(x - 138 * u, base - 22 * u, 24 * u, 9 * u, shade(p.leafShade, 0.72));
      } else if (type === 1) {
        drawLamp(p, x, base, 2.15);
      } else if (type === 2) {
        // flowering bush along the bottom
        var bw = 300 * u, bh = 118 * u;
        poly([[x - bw / 2, base], [x - bw * 0.36, base - bh], [x - bw * 0.1, base - bh * 0.74],
              [x + bw * 0.14, base - bh * 1.1], [x + bw * 0.4, base - bh * 0.82], [x + bw / 2, base]],
             shade(p.leaf, 0.62));
        poly([[x - bw * 0.1, base - bh * 0.74], [x + bw * 0.14, base - bh * 1.1],
              [x + bw * 0.4, base - bh * 0.82], [x + bw / 2, base], [x, base]], shade(p.leafShade, 0.6));
        var cols = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c", "#c9a0e8"];
        for (var fl = 0; fl < 13; fl++) {
          var fx2 = x - bw * 0.42 + hash(idx * 89 + fl * 3) * bw * 0.84;
          var fy2 = base - 18 * u - hash(idx * 97 + fl * 5) * bh * 0.68;
          for (var pp = 0; pp < 5; pp++) {
            var pa2 = pp * 6.283 / 5;
            circ(fx2 + Math.cos(pa2) * 6 * u, fy2 + Math.sin(pa2) * 6 * u, 5.4 * u, cols[fl % 5]);
          }
          circ(fx2, fy2, 4 * u, "#ffd94d");
        }
      } else if (type === 3 && isForest()) {
        // fallen mossy log with mushrooms rushing by
        var lw = 400 * u, lh = 74 * u;
        rr(x - lw / 2, base - lh, lw, lh, 30 * u, shade(p.trunk, 0.66), "rgba(50,32,18,.4)");
        rr(x - lw / 2, base - lh, lw, lh * 0.42, 26 * u, shade(p.trunk, 0.82));
        ctx.strokeStyle = "rgba(50,32,18,.4)"; ctx.lineWidth = 3.4 * u; ctx.lineCap = "round";
        for (var bk = 0; bk < 4; bk++) {
          ctx.beginPath();
          ctx.moveTo(x - lw / 2 + 26 * u, base - lh + (14 + bk * 16) * u);
          ctx.quadraticCurveTo(x, base - lh + (8 + bk * 16) * u, x + lw / 2 - 30 * u, base - lh + (16 + bk * 15) * u);
          ctx.stroke();
        }
        ell(x + lw / 2 - 6 * u, base - lh / 2, 20 * u, lh / 2 - 4 * u, "#e8c898");
        ell(x + lw / 2 - 6 * u, base - lh / 2, 12 * u, lh / 3, "#d9b078");
        ell(x + lw / 2 - 6 * u, base - lh / 2, 5.5 * u, lh / 6, "#c49a62");
        for (var ms = 0; ms < 5; ms++) {
          var msx = x - lw * 0.36 + ms * lw * 0.17 + hash(idx * 43 + ms) * 22 * u;
          var msy = base - lh + 4 * u;
          ctx.fillStyle = "#fff3da"; ctx.fillRect(msx - 5 * u, msy - 18 * u, 10 * u, 20 * u);
          poly([[msx - 21 * u, msy - 16 * u], [msx, msy - 42 * u], [msx + 21 * u, msy - 16 * u]],
               ms % 2 ? "#e8a83c" : "#e0644a");
          circ(msx - 7 * u, msy - 27 * u, 3.6 * u, "#fff8ea");
          circ(msx + 8 * u, msy - 23 * u, 2.8 * u, "#fff8ea");
        }
        ell(x - lw * 0.28, base - lh - 2 * u, 52 * u, 13 * u, shade(p.leaf, 0.68));
        ell(x + lw * 0.22, base - lh - 2 * u, 64 * u, 15 * u, shade(p.leafShade, 0.68));
      } else if (type === 3) {
        // picket fence rushing by
        var fw = 380 * u, fh = 132 * u;
        var wood = darkQuery.matches ? "#4a3f5e" : "#c98d5f";
        var woodL = darkQuery.matches ? "#584a70" : "#dda26e";
        ctx.fillStyle = shade(wood.charAt(0) === "#" ? wood : "#c98d5f", 0.85);
        ctx.fillRect(x - fw / 2, base - fh * 0.74, fw, 15 * u);
        ctx.fillRect(x - fw / 2, base - fh * 0.36, fw, 15 * u);
        for (var pk = 0; pk < 9; pk++) {
          var px3 = x - fw / 2 + pk * (fw / 8.3);
          poly([[px3, base], [px3, base - fh], [px3 + 14 * u, base - fh - 20 * u],
                [px3 + 28 * u, base - fh], [px3 + 28 * u, base]], pk % 2 ? woodL : wood);
          poly([[px3 + 14 * u, base - fh - 20 * u], [px3 + 28 * u, base - fh], [px3 + 28 * u, base], [px3 + 14 * u, base]],
               "rgba(0,0,0,.12)");
          circ(px3 + 14 * u, base - fh * 0.68, 3 * u, "rgba(60,40,25,.6)");
        }
        // vine + flowers on the fence
        ctx.strokeStyle = shade(p.leafShade, 0.7); ctx.lineWidth = 4 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x - fw / 2, base - fh * 0.5);
        for (var vn = 1; vn <= 6; vn++)
          ctx.quadraticCurveTo(x - fw / 2 + fw * (vn - 0.5) / 6, base - fh * (vn % 2 ? 0.78 : 0.34),
                               x - fw / 2 + fw * vn / 6, base - fh * 0.52);
        ctx.stroke();
        for (var vf = 0; vf < 8; vf++)
          circ(x - fw / 2 + hash(idx * 31 + vf) * fw, base - fh * (0.4 + hash(idx * 37 + vf) * 0.42),
               6 * u, ["#ff8fab", "#ffffff", "#ffd94d"][vf % 3]);
      } else {
        // signpost with icon boards + tape
        var post = shade(p.trunk, 0.6);
        ctx.fillStyle = post; ctx.fillRect(x - 9 * u, base - 320 * u, 18 * u, 320 * u);
        poly([[x, base - 320 * u], [x + 9 * u, base - 320 * u], [x + 9 * u, base], [x, base]], "rgba(0,0,0,.2)");
        var boards = [["#e0644a", 1, 0], ["#4a7ab5", -1, 1], ["#5aa464", 1, 2]];
        for (var bd = 0; bd < 3; bd++) {
          var by2 = base - (300 - bd * 66) * u;
          var dirB = boards[bd][1];
          poly([[x, by2], [x + dirB * 150 * u, by2], [x + dirB * 182 * u, by2 + 22 * u],
                [x + dirB * 150 * u, by2 + 44 * u], [x, by2 + 44 * u]], boards[bd][0]);
          poly([[x, by2 + 30 * u], [x + dirB * 162 * u, by2 + 30 * u], [x + dirB * 150 * u, by2 + 44 * u], [x, by2 + 44 * u]],
               "rgba(0,0,0,.14)");
          circ(x + dirB * 42 * u, by2 + 22 * u, 15 * u, "#fff6e8");
          drawIcon(x + dirB * 42 * u, by2 + 22 * u, 10 * u, boards[bd][2]);
          poly([[x + dirB * 72 * u, by2 + 13 * u], [x + dirB * 138 * u, by2 + 13 * u],
                [x + dirB * 138 * u, by2 + 20 * u], [x + dirB * 72 * u, by2 + 20 * u]], "rgba(255,246,232,.8)");
          poly([[x + dirB * 72 * u, by2 + 26 * u], [x + dirB * 118 * u, by2 + 26 * u],
                [x + dirB * 118 * u, by2 + 32 * u], [x + dirB * 72 * u, by2 + 32 * u]], "rgba(255,246,232,.55)");
        }
        tape(x, base - 322 * u, 64 * u, 0.5);
        starPath(x, base - 338 * u, 15 * u, timeNow / 2000);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
        ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2; ctx.stroke();
      }
    }

    // leafy canopy framing the top corners (very near camera)
    var sway2 = Math.sin(timeNow / 1800) * 8 * u;
    var leafD = shade(p.leaf, 0.5), leafDL = shade(p.leafLight, 0.52);
    var corners = [[-30, -46], [120, -70], [250, -96], [W + 30, -46], [W - 120, -70], [W - 250, -96]];
    for (var ci2 = 0; ci2 < corners.length; ci2++) {
      circ(corners[ci2][0] * (W > 700 ? 1 : 0.72) + (ci2 < 3 ? sway2 : -sway2) + (ci2 >= 3 ? W * 0.28 : 0),
           corners[ci2][1] * u, (95 - (ci2 % 3) * 16) * u, ci2 % 2 ? leafD : leafDL);
    }
  }

  // ================= HERO (paper sticker, focal plane) =================
  function drawCharacter(p) {
    var u = unit() * 1.04;
    var cx = W * charXRatio;
    var feetBase = groundY() + 30 * u;
    var feetY = feetBase - jumpY - heroDepth * 30 * u;
    var depthScale = 1 - heroDepth * 0.36;
    // goal celebration: stop, then one full paper spin with a hop
    var spinT = gameState === "goal" ? clamp((goalTimer - 0.45) / 0.95, 0, 1) : 0;
    var spinAngle = spinT > 0 && spinT < 1 ? easeInOut(spinT) * Math.PI * 2 : 0;
    var spinHop = spinT > 0 && spinT < 1 ? Math.sin(spinT * Math.PI) * 48 * u : 0;
    var ghShadow = gameState === "home" ? 0 : groundHAt(playerX, layer);
    var shadowElev = ghShadow === null ? jumpY - 160 : ghShadow;
    var shadowY = feetBase - shadowElev;
    var airH = Math.max(0, jumpY - shadowElev);
    var shScale = clamp(1 - airH / (320 * Math.max(u, 0.6)), 0.3, 1);
    softShadow(cx + 12 * u, shadowY + 6 * u, 74 * u * shScale * depthScale, 15 * u * shScale, 0.34 * shScale * (1 - heroDepth * 0.5));
    ell(cx + 4 * u, shadowY + 5 * u, 44 * u * shScale, 8 * u * shScale, "rgba(45,32,18," + 0.3 * shScale + ")");
    if (starT > 0) {
      var aura = ctx.createRadialGradient(cx, feetY - 120 * u, 6, cx, feetY - 120 * u, 150 * u);
      aura.addColorStop(0, "rgba(255,240,170,.75)");
      aura.addColorStop(0.55, "rgba(255,200,90,.32)");
      aura.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(cx, feetY - 120 * u, 150 * u, 0, 6.283); ctx.fill();
      starPath(cx, feetY - 252 * u + Math.sin(timeNow / 240) * 7 * u, 21 * u, timeNow / 500);
      ctx.fillStyle = "#ffd94d"; ctx.fill();
      ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2.4; ctx.stroke();
    }

    if (runBlend > 0.5 && grounded) {
      ctx.save(); ctx.lineCap = "round";
      for (var sl = 0; sl < 5; sl++) {
        var ly = feetY - (30 + sl * 34) * u + Math.sin(timeNow / 55 + sl * 2.4) * 4;
        var lx = cx - dir * (78 + hash(sl * 7 + Math.floor(timeNow / 95)) * 50) * u;
        ctx.strokeStyle = "rgba(255,255,255," + (0.65 - sl * 0.09) + ")";
        ctx.lineWidth = (3.6 - sl * 0.4) * u;
        ctx.beginPath(); ctx.moveTo(lx, ly);
        ctx.lineTo(lx - dir * (44 + runBlend * 46) * u, ly); ctx.stroke();
      }
      ctx.restore();
    }

    // Approved sprite sheets, drawn untouched: bob, forward lean and
    // arm/leg swing are already baked into the frames, so nothing is
    // added on top. The component anchors on (body X, ground Y) with
    // per-motion anchorX, keeping feet planted across walk/run switches.
    // displayDir squeezes through 0 on a turn (paper flip); the flip
    // itself is the component's left/right mirroring.
    if (motion) {
      ctx.save();
      // blink while knocked back / invulnerable
      if (invulnTimer > 0 && Math.floor(timeNow / 95) % 2 === 0) ctx.globalAlpha = 0.22;
      // stepped into the back of the elevator: smaller, higher, dimmer
      ctx.globalAlpha *= 1 - heroDepth * 0.28;
      ctx.translate(cx, feetY - 118 * u * depthScale - spinHop);
      if (spinAngle) ctx.rotate(spinAngle);
      ctx.scale(displayDir * depthScale, depthScale);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      motion.draw(ctx, 0, 118 * u, heroScale(), 1);
      ctx.restore();
    }
    // weapon in hand (only while playing a stage)
    if (gameState !== "home" && gameState !== "clear" && heroDepth < 0.55 && !spinAngle) {
      var wu = Math.max(u, 0.6) * depthScale;
      var handX = cx + dir * 54 * wu, handY = feetY - 118 * wu;
      var recoil = fireCd > 0.08 && weapon === "gun" ? -dir * 7 * wu : 0;
      drawEquippedWeapon(handX+recoil,handY,wu,dir);
    }
  }

  function drawEquippedWeapon(x,y,u,d){
    if(weapon==="gun"){drawGunIcon(x,y,u,d);return;}
    if(weapon==="magic"){drawWandIcon(x,y-6*u,u*.95);return;}
    var w=weaponSpec(weapon);ctx.save();ctx.translate(x,y);ctx.scale(u*d,u);ctx.rotate(weapon==="hammer"&&fireCd>.4?-.5:0);
    if(weapon==="hammer"){rr(-7,-38,14,73,6,"#91643f");rr(-28,-46,56,32,8,"#b77a55");rr(-25,-44,50,6,3,"#e8b57f");}
    else if(weapon==="bow"){ctx.strokeStyle="#a27d48";ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,32,-1.5,1.5);ctx.stroke();ctx.strokeStyle="#f5dec1";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(2,-32);ctx.lineTo(2,32);ctx.stroke();}
    else if(weapon==="boom")poly([[-33,-25],[35,-7],[17,26],[4,10],[11,0],[-20,-4]],w.color);
    else if(weapon==="fan"){rr(-7,-8,12,43,5,"#8f613d");for(var i=0;i<5;i++){ctx.save();ctx.rotate((i-2)*.25);ell(0,-22,12,27,i%2?"#f5b3ce":"#e981aa");ctx.restore();}}
    else if(weapon==="fire"){rr(-7,-32,14,65,5,"#795236");rr(-24,-40,48,43,9,"#ab6d40");rr(-18,-34,36,31,7,"#ffdc83");circ(0,-19,11,"#ff8350");}
    else{rr(-6,-30,12,64,5,"#967d55");poly([[0,-50],[18,-29],[0,-9],[-18,-29]],"#78d4ed");poly([[0,-50],[0,-9],[-18,-29]],"#d2f6ff");}
    ctx.restore();
  }
