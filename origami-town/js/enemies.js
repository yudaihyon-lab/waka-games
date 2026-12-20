"use strict";
  // ================= GAME: enemies =================
  var ENEMY_STYLE = {
    walker:  { cap: "#e8402f", capShade: "#c23325", label: "どんぐり虫", hp: 1, h: 136 },
    hopper:  { cap: "#2fae8a", capShade: "#22856a", label: "はっぱの精", hp: 1, h: 136 },
    speedy:  { cap: "#7a5ab5", capShade: "#5e4394", label: "風の実", hp: 1, h: 136 },
    tank:    { cap: "#8a3a2a", capShade: "#6e2c20", label: "どんぐりの守護者", hp: 6, h: 205 },
    spiky:   { cap: "#3a6b35", capShade: "#2c5228", label: "トゲまる", hp: 2, h: 104 },
    flyer:   { cap: "#4a5aa8", capShade: "#38457f", label: "紙コウモリ", hp: 1, h: 92 },
    shooter: { cap: "#e0643c", capShade: "#b54a2a", label: "大砲植物", hp: 2, h: 150 },
    ghost:   { cap: "#eef2ff", capShade: "#c9d4f2", label: "紙おばけ", hp: 2, h: 128 },
    mole:    { cap: "#8a5a38", capShade: "#6e452a", label: "もぐら", hp: 1, h: 104 }
  };
  function spawnEnemies() {
    var st = stage();
    enemies = st.enemies.map(function (spec, i) {
      var x = spec[0], type = spec[1], lay = spec[2] || 0;
      var mult = type === "speedy" ? 1.65 : type === "hopper" ? 0.82 :
                 type === "flyer" ? 1.25 : type === "tank" ? 0.42 :
                 type === "shooter" ? 0 : type === "ghost" ? 0.62 :
                 type === "mole" ? 0.7 : 1;
      var range = spec[3] !== undefined ? spec[3] :
                  type === "shooter" ? 0 : type === "flyer" ? 190 :
                  type === "tank" ? 150 : type === "ghost" ? 150 :
                  120 + hash(i * 37 + stageIndex) * 95;
      var gh = terrainH(x, lay);
      return {
        homeX: x, x: x, dir: -1, type: type, layer: lay,
        speed: st.enemySpeed * mult * (0.9 + hash(i * 31 + stageIndex * 7) * 0.25),
        range: range, phase: hash(i * 41) * 6.28, hopY: 0,
        elev: gh === null ? 0 : gh, homeElev: gh === null ? 0 : gh,
        state: "alive", squashT: 0, flashT: 0,
        hp: stageIndex===9&&type==="tank"?14:ENEMY_STYLE[type].hp, maxHp:stageIndex===9&&type==="tank"?14:ENEMY_STYLE[type].hp,
        shootT: 1.2 + hash(i * 53) * 1.6, moleUp: 1
      };
    });
  }
  function enemyTop(e) {
    var u = unit();
    return e.elev + e.hopY + ENEMY_STYLE[e.type].h * u;
  }
  function updateEnemies(dt) {
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.flashT > 0) e.flashT -= dt;
      if (e.state === "squash") { e.squashT -= dt; if (e.squashT <= 0) e.state = "dead"; continue; }
      if (e.state !== "alive") continue;
      if (e.range > 0) {
        if(e.freezeT>0)e.freezeT-=dt;
        e.x += e.dir * e.speed * dt * (e.freezeT>0?.24:1);
        if (e.x < e.homeX - e.range) { e.x = e.homeX - e.range; e.dir = 1; }
        if (e.x > e.homeX + e.range) { e.x = e.homeX + e.range; e.dir = -1; }
      }
      e.phase += dt * (e.speed / 13 + 2);
      var gh = terrainH(e.x, e.layer);
      e.elev = gh === null ? e.homeElev : gh;
      if (e.type === "hopper")
        e.hopY = Math.abs(Math.sin(timeNow / 300 + e.phase)) * 58 * unit() + 4;
      else if (e.type === "flyer")
        e.hopY = 178 + Math.sin(timeNow / 420 + e.phase * 2) * 34;
      else if (e.type === "ghost")
        e.hopY = 64 + Math.sin(timeNow / 560 + e.phase * 2) * 20;
      else if (e.type === "mole") {
        var cyc = (timeNow / 1000 + e.phase) % 2.6;
        e.moleUp = cyc < 0.35 ? cyc / 0.35 : cyc < 1.7 ? 1 : cyc < 2.05 ? 1 - (cyc - 1.7) / 0.35 : 0;
        e.hopY = -78 * (1 - e.moleUp);
      } else e.hopY = 0;
      // shooters (and stage-3 ghosts) spit paper balls at the hero
      if ((e.type === "shooter" || (e.type === "ghost" && (stageIndex === 2 || stageIndex>=6) || (stageIndex===9&&e.type==="tank"))) &&
          gameState === "playing" && e.layer === layer &&
          Math.abs(e.x - playerX) < 660 && Math.abs(e.x - playerX) > 90) {
        e.shootT -= dt;
        e.dir = playerX < e.x ? -1 : 1;
        if (e.shootT <= 0) {
          e.shootT = e.type === "ghost" ? 2.8 : 2.15;
          var fromElev = e.elev + e.hopY + 118 * unit();
          var dx = playerX - e.x, dy = (jumpY + 105 * unit()) - fromElev;
          var dist = Math.max(80, Math.hypot(dx, dy));
          var spd = e.type === "ghost" ? 235 : 315;
          enemyShots.push({
            x: e.x + e.dir * 44, elev: fromElev,
            vx: dx / dist * spd, vy: dy / dist * spd + 46,
            life: 0, ghost: e.type === "ghost", layer: e.layer
          });
          burst(e.x - worldX + e.dir * 44, elevToScreenY(fromElev));
          sfx("enemyShoot");
        }
      }
    }
  }
  function popup(worldX2, elev, text, color, big) {
    popups.push({ x: worldX2, elev: elev, text: text, color: color || "#fff3b0",
                  life: 0, maxLife: big ? 1.15 : 0.85, big: !!big });
    if (popups.length > 24) popups.shift();
  }
  function ring(worldX2, elev, color, maxR) {
    rings.push({ x: worldX2, elev: elev, color: color, life: 0, maxLife: 0.42, maxR: maxR || 90 });
  }
  function addShake(n) {
    if (reducedQuery.matches) n *= 0.3;
    shake = Math.min(16, shake + n);
  }
  function addFlash(color, a) {
    if (reducedQuery.matches) a *= 0.35;
    flashCol = color; flashA = Math.max(flashA, a);
  }
  function defeatEnemy(e, byStomp) {
    if (e.state !== "alive") return;
    e.state = "squash"; e.squashT = 0.55; e.hopY = Math.min(e.hopY, 0);
    stompedCount++;
    walletCoins += e.type === "tank" ? 10 : 1; saveProgress();
    var cy = e.elev + 70 * unit();
    burst(e.x - worldX, elevToScreenY(cy));
    ring(e.x, cy, "255,217,77", e.type === "tank" ? 190 : 105);
    spawnConfetti(e.type === "tank" ? 90 : 22, e.x, elevToScreenY(cy));
    popup(e.x, cy + 80, e.type === "tank" ? "やったー！ +500" : "+100",
          e.type === "tank" ? "#ffd94d" : "#fff3b0", e.type === "tank");
    addShake(e.type === "tank" ? 10 : 2.5);
    if(byStomp && e.type!=="tank") hitstopT=Math.max(hitstopT,.035);
    if (e.type === "tank") { addFlash("255,220,150", 0.5); hitstopT = Math.max(hitstopT, 0.09); }
    sfx(e.type === "tank" ? "boom" : byStomp ? "stomp" : "pop");
  }
  function damageEnemy(e, dmg, kind, fromDir) {
    if (e.state !== "alive") return;
    if (e.type === "mole" && e.moleUp < 0.35) return;
    var real = dmg;
    if (e.type === "ghost" && kind === "magic") real = dmg * 2;
    e.hp -= real; e.flashT = 0.14;
    if (e.range > 0) e.x = clamp(e.x + (fromDir || 1) * 16, e.homeX - e.range - 30, e.homeX + e.range + 30);
    if (e.hp <= 0) defeatEnemy(e, kind === "stomp");
    else {
      burst(e.x - worldX, elevToScreenY(e.elev + e.hopY + 80 * unit()));
      popup(e.x, e.elev + e.hopY + 150 * unit(), "ヒット！", "#ffffff");
      sfx("pop");
    }
  }
  function hurtPlayer(sourceX) {
    if (gameState !== "playing" || invulnTimer > 0 || starT > 0 || elevatorRide) return false;
    lives=Math.max(0,lives-1);hitCount++;updateLifeHud();
    if(!lives){endGame("ライフがなくなった！");return true;}
    hurtTimer = .65; invulnTimer = 1.5;
    knockVx = (playerX < sourceX ? -1 : 1) * 420;
    extraVx = knockVx;
    grounded = false; onPlatform = null; climbing = false;
    jumpV = Math.max(jumpV, HURT_V);
    speed = 0; moveTime = 0;
    burst(W * charXRatio, elevToScreenY(jumpY + 120 * unit()));
    popup(playerX, jumpY + 230, "いたっ！", "#ff9d8a", true);
    addShake(7); addFlash("255,90,70", 0.32);
    sfx("hurt");
    return true;
  }
  function drawMushroom(p, e, u, squash) {
    var st = ENEMY_STYLE[e.type];
    var sc = e.type === "tank" ? 1.52 : 1;
    ctx.scale(sc, sc * squash);
    var bob = e.type === "hopper" ? 0 : Math.abs(Math.sin(e.phase)) * 5 * u;
    ctx.translate(0, -bob / sc);
    var step = e.type === "hopper" ? 10 * u : Math.sin(e.phase) * 20 * u;
    ell(-24 * u + step, -6 * u, 21 * u, 10 * u, "#8a5a38");
    ell(24 * u - step, -6 * u, 21 * u, 10 * u, "#75502f");
    poly([[-38 * u, -8 * u], [-30 * u, -72 * u], [30 * u, -72 * u], [38 * u, -8 * u]], "#fff3da", p.outline);
    poly([[0, -72 * u], [30 * u, -72 * u], [38 * u, -8 * u], [0, -8 * u]], "rgba(160,110,60,.14)");
    crease(0, -70 * u, 0, -12 * u, 0.14);
    if (e.type === "tank") { // angry arms
      ctx.strokeStyle = "#fff3da"; ctx.lineWidth = 13 * u; ctx.lineCap = "round";
      var wave = Math.sin(timeNow / 200 + e.phase) * 12 * u;
      ctx.beginPath(); ctx.moveTo(-34 * u, -52 * u); ctx.lineTo(-62 * u, -84 * u + wave); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(34 * u, -52 * u); ctx.lineTo(62 * u, -84 * u - wave); ctx.stroke();
      circ(-64 * u, -86 * u + wave, 11 * u, "#fff3da");
      circ(64 * u, -86 * u - wave, 11 * u, "#fff3da");
    }
    var capTop = -136 * u, capY = -68 * u;
    poly([[-58 * u, capY], [-42 * u, capTop + 22 * u], [0, capTop], [42 * u, capTop + 22 * u], [58 * u, capY]], st.cap, p.outline);
    poly([[0, capTop], [42 * u, capTop + 22 * u], [58 * u, capY], [14 * u, capY]], st.capShade);
    poly([[-58 * u, capY], [-42 * u, capTop + 22 * u], [-14 * u, capY]], "rgba(255,255,255,.2)");
    crease(-42 * u, capTop + 22 * u, -14 * u, capY, 0.18);
    crease(42 * u, capTop + 22 * u, 14 * u, capY, 0.18);
    crease(0, capTop, 0, capY, 0.12);
    circ(-30 * u, capTop + 34 * u, 9 * u, "rgba(255,248,234,.92)");
    circ(26 * u, capTop + 26 * u, 7 * u, "rgba(255,248,234,.92)");
    circ(2 * u, capTop + 46 * u, 6 * u, "rgba(255,248,234,.85)");
    if (e.type === "speedy") { // headband + speed lines
      ctx.fillStyle = "#ffd94d"; ctx.fillRect(-40 * u, -66 * u, 80 * u, 11 * u);
      poly([[-40 * u, -60 * u], [-72 * u, -48 * u + Math.sin(timeNow / 120) * 5 * u], [-40 * u, -50 * u]], "#ffd94d");
    }
    if (e.state === "squash") {
      ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
      [[-16, -46], [16, -46]].forEach(function (eye) {
        ctx.beginPath();
        ctx.moveTo((eye[0] - 7) * u, (eye[1] - 7) * u); ctx.lineTo((eye[0] + 7) * u, (eye[1] + 7) * u);
        ctx.moveTo((eye[0] + 7) * u, (eye[1] - 7) * u); ctx.lineTo((eye[0] - 7) * u, (eye[1] + 7) * u);
        ctx.stroke();
      });
      ell(0, -24 * u, 9 * u, 6 * u, "#a04a3a");
    } else {
      ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 5 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-26 * u, -58 * u); ctx.lineTo(-7 * u, -50 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26 * u, -58 * u); ctx.lineTo(7 * u, -50 * u); ctx.stroke();
      ell(-15 * u, -40 * u, 7.5 * u, 10 * u, "#33241a");
      ell(15 * u, -40 * u, 7.5 * u, 10 * u, "#33241a");
      circ(-12 * u, -44 * u, 2.6 * u, "#ffffff");
      circ(18 * u, -44 * u, 2.6 * u, "#ffffff");
      ctx.strokeStyle = "#a04a3a"; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.arc(0, -16 * u, 10 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      if (e.type === "tank") { // fangs
        poly([[-12 * u, -24 * u], [-5 * u, -24 * u], [-8 * u, -12 * u]], "#ffffff");
        poly([[5 * u, -24 * u], [12 * u, -24 * u], [8 * u, -12 * u]], "#ffffff");
      }
      ctx.save(); ctx.globalAlpha = 0.4;
      ell(-30 * u, -30 * u, 8 * u, 5 * u, "#ff9d8a");
      ell(30 * u, -30 * u, 8 * u, 5 * u, "#ff9d8a");
      ctx.restore();
    }
  }
var premiumArt = {};
Object.entries({"walker": "assets/walker.webp", "hopper": "assets/hopper.webp", "speedy": "assets/speedy.webp", "tank": "assets/tank.webp", "spiky": "assets/spiky.webp", "flyer": "assets/flyer.webp", "shooter": "assets/shooter.webp", "ghost": "assets/ghost.webp", "mole": "assets/mole.webp", "forest": "assets/band-1.webp", "sunset": "assets/band-2.webp", "night": "assets/band-3.webp"}).forEach(function(pair){ var im = new Image(); im.src=pair[1]; premiumArt[pair[0]]=im; });

Object.entries({"tree": "assets/tree.webp", "bush": "assets/bush.webp", "shop": "assets/shop.webp"}).forEach(function(pair){var im=new Image();im.src=pair[1];premiumArt[pair[0]]=im;});

  function scenerySprite(name,x,base,w,h,alpha,flip){
    var im=premiumArt[name];if(!im || !im.complete || !im.naturalWidth)return false;
    ctx.save();ctx.globalAlpha*=alpha==null?1:alpha;
    ctx.translate(x,base);if(flip)ctx.scale(-1,1);
    ctx.drawImage(im,-w*.5,-h,w,h);ctx.restore();return true;
  }
  ["river","autumn","snow","twilight","mine","skyislands","castle"].forEach(function(n){var im=new Image();im.src="art/"+n+".webp";premiumArt[n]=im;});
  function drawPremiumBackdrop(p) {
    var im=premiumArt[["forest","sunset","night","river","autumn","snow","twilight","mine","skyislands","castle"][stageIndex] || "forest"];
    if(!im || !im.complete || !im.naturalWidth) return false;
    var h=H+140, w=Math.max(W, h*im.naturalWidth/im.naturalHeight);
    var scroll=stageIndex>=7?clamp(worldX/Math.max(1,goalX()-W),0,1)*Math.max(0,w-W):worldX*.14, index=Math.floor(scroll/w), off=scroll-index*w;
    ctx.save();
    // Mirror at seams, creating a continuous slowly scrolling panorama.
    for(var i=-1;i<=2;i++){
      var x=i*w-off;
      ctx.save(); ctx.translate(x, -70);
      if(Math.abs(index+i)%2){ctx.translate(w,0);ctx.scale(-1,1);}
      ctx.drawImage(im,0,0,w+1,h); ctx.restore();
    }
    var wash=ctx.createLinearGradient(0,0,0,H);
    wash.addColorStop(0,"rgba(255,247,216,.035)");
    wash.addColorStop(1,"rgba(255,244,216,.13)");
    ctx.fillStyle=wash;ctx.fillRect(-40,-40,W+80,H+80);
    ctx.restore(); return true;
  }
  function drawPremiumEnemy(e,u,squash) {
    var im=premiumArt[e.type];
    if(!im || !im.complete || !im.naturalWidth) return false;
    var h=ENEMY_STYLE[e.type].h*u, w=h*im.naturalWidth/im.naturalHeight;
    var wave=Math.sin(timeNow/(e.type==="speedy"?52:115)+e.phase);
    var stretch=e.state==="alive" ? wave*.032 : 0;
    if(e.type==="flyer") stretch=wave*.11;
    var rise=e.type==="mole"?clamp(e.moleUp,0,1):1;
    ctx.save();
    if(e.type==="mole"){ctx.beginPath();ctx.rect(-w,-h*1.5,w*2,h*1.5);ctx.clip();ctx.translate(0,h*(1-rise));}
    ctx.scale(1+stretch, squash*(1-stretch));
    if(e.state==="alive" && e.type!=="mole" && e.type!=="shooter") ctx.rotate(wave*(e.type==="flyer"?.06:.035));
    ctx.drawImage(im,-w/2,-h,w,h);
    if(e.flashT>0 && e.state==="alive"){
      ctx.globalAlpha=.32*clamp(e.flashT/.14,0,1);
      ctx.filter="brightness(1.65)";
      ctx.drawImage(im,-w/2,-h,w,h);
      ctx.filter="none";
    }
    ctx.restore();return true;
  }
  function drawEnemies(p) {
    var u = unit();
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.state === "dead" || e.layer !== layer) continue;
      var x = e.x - worldX;
      if (x < -170 || x > W + 170) continue;
      var groundScreenY = elevToScreenY(e.elev);
      var baseY = elevToScreenY(e.elev + e.hopY);
      var airH = e.hopY;
      softShadow(x + 6 * u, groundScreenY + 6 * u, 52 * u, 11 * u,
                 airH > 60 ? 0.13 : airH > 8 ? 0.2 : 0.3);
      ctx.save();
      ctx.translate(x, baseY);
      ctx.scale(e.dir >= 0 ? 1 : -1, 1);
      if (e.state === "squash") ctx.globalAlpha = clamp(e.squashT / 0.55, 0, 1);
      var squash = e.state === "squash" ? 0.22 : 1;
      var premiumDrawn = drawPremiumEnemy(e,u,squash);
      if (premiumDrawn) { /* illustrated enemy */ } else if (e.type === "walker" || e.type === "hopper" || e.type === "speedy" || e.type === "tank") {
        drawMushroom(p, e, u, squash);
      } else if (e.type === "spiky") {
        ctx.scale(1, squash);
        var roll = e.x / (44 * u);
        ctx.save(); ctx.translate(0, -48 * u); ctx.rotate(roll * (e.dir >= 0 ? 1 : -1) * 0.4);
        for (var sp = 0; sp < 12; sp++) {
          var a = sp * Math.PI / 6;
          poly([[Math.cos(a - 0.16) * 38 * u, Math.sin(a - 0.16) * 38 * u],
                [Math.cos(a) * 62 * u, Math.sin(a) * 62 * u],
                [Math.cos(a + 0.16) * 38 * u, Math.sin(a + 0.16) * 38 * u]],
               sp % 2 ? "#4a8a42" : "#5aa464", p.outline);
        }
        circ(0, 0, 42 * u, "#3a6b35");
        circ(-12 * u, -14 * u, 20 * u, "rgba(255,255,255,.18)");
        ctx.restore();
        ell(-14 * u, -52 * u, 8 * u, 11 * u, "#ffffff");
        ell(14 * u, -52 * u, 8 * u, 11 * u, "#ffffff");
        circ(-11 * u, -50 * u, 4 * u, "#33241a");
        circ(17 * u, -50 * u, 4 * u, "#33241a");
        ctx.strokeStyle = "#33241a"; ctx.lineWidth = 4.5 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-24 * u, -68 * u); ctx.lineTo(-6 * u, -60 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(24 * u, -68 * u); ctx.lineTo(6 * u, -60 * u); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -28 * u, 11 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      } else if (e.type === "flyer") {
        ctx.scale(1, squash);
        var flap = Math.sin(timeNow / 90 + e.phase * 3) * 0.75;
        [-1, 1].forEach(function (side) {
          ctx.save(); ctx.scale(side, 1); ctx.rotate(-flap * 0.55);
          poly([[8 * u, -52 * u], [58 * u, -92 * u], [72 * u, -58 * u], [52 * u, -66 * u],
                [58 * u, -34 * u], [30 * u, -42 * u], [12 * u, -30 * u]], "#5a6bc0", p.outline);
          poly([[8 * u, -52 * u], [58 * u, -92 * u], [40 * u, -44 * u]], "rgba(255,255,255,.2)");
          ctx.restore();
        });
        ell(0, -48 * u, 30 * u, 36 * u, "#4a5aa8");
        ell(0, -38 * u, 19 * u, 24 * u, "#c9d4f2");
        poly([[-24 * u, -76 * u], [-14 * u, -104 * u], [-4 * u, -78 * u]], "#4a5aa8", p.outline);
        poly([[24 * u, -76 * u], [14 * u, -104 * u], [4 * u, -78 * u]], "#4a5aa8", p.outline);
        circ(-11 * u, -58 * u, 6.5 * u, "#ffd94d");
        circ(11 * u, -58 * u, 6.5 * u, "#ffd94d");
        circ(-10 * u, -58 * u, 3 * u, "#33241a");
        circ(12 * u, -58 * u, 3 * u, "#33241a");
        poly([[-8 * u, -40 * u], [-3 * u, -40 * u], [-5 * u, -29 * u]], "#ffffff");
        poly([[3 * u, -40 * u], [8 * u, -40 * u], [5 * u, -29 * u]], "#ffffff");
        ell(-13 * u, -10 * u, 9 * u, 6 * u, "#38457f");
        ell(13 * u, -10 * u, 9 * u, 6 * u, "#38457f");
      } else if (e.type === "shooter") {
        ctx.scale(1, squash);
        // pot + stem
        poly([[-34 * u, 0], [-26 * u, -44 * u], [26 * u, -44 * u], [34 * u, 0]], "#c96a45", p.outline);
        rr(-38 * u, -54 * u, 76 * u, 14 * u, 4 * u, "#b55a38", p.outline);
        ctx.strokeStyle = "#3a8a4a"; ctx.lineWidth = 11 * u; ctx.lineCap = "round";
        var lean = Math.sin(timeNow / 700 + e.phase) * 5 * u;
        ctx.beginPath(); ctx.moveTo(0, -50 * u);
        ctx.quadraticCurveTo(lean, -84 * u, 10 * u + lean, -108 * u); ctx.stroke();
        ell(-24 * u, -62 * u, 22 * u, 10 * u, "#45a857", -0.5);
        ell(26 * u, -70 * u, 22 * u, 10 * u, "#358544", 0.5);
        // cannon head: open mouth grows before firing
        var open = e.shootT < 0.45 ? 1 - e.shootT / 0.45 : 0;
        ctx.save(); ctx.translate(16 * u + lean, -118 * u);
        for (var pt = 0; pt < 8; pt++) {
          var pa = pt * Math.PI / 4 + 0.4;
          ell(Math.cos(pa) * 34 * u, Math.sin(pa) * 34 * u, 17 * u, 10 * u,
              pt % 2 ? "#ff8fab" : "#f58ac0", pa);
        }
        circ(0, 0, 34 * u, "#e0643c");
        circ(-10 * u, -12 * u, 15 * u, "rgba(255,255,255,.22)");
        ell(18 * u, 2 * u, (13 + open * 9) * u, (11 + open * 13) * u, "#6e2418");
        ell(18 * u, 2 * u, (8 + open * 6) * u, (7 + open * 9) * u, "#a03a28");
        circ(-14 * u, -16 * u, 6 * u, "#ffffff");
        circ(-12 * u, -16 * u, 3 * u, "#33241a");
        ctx.restore();
      } else if (e.type === "ghost") {
        var wob = Math.sin(timeNow / 300 + e.phase * 2) * 4 * u;
        ctx.save(); ctx.globalAlpha *= 0.88;
        var gg = ctx.createRadialGradient(0, -70 * u, 4, 0, -70 * u, 86 * u);
        gg.addColorStop(0, "rgba(190,210,255,.5)"); gg.addColorStop(1, "rgba(190,210,255,0)");
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.arc(0, -70 * u, 86 * u, 0, 6.283); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-42 * u, -6 * u + wob);
        ctx.lineTo(-42 * u, -78 * u);
        ctx.quadraticCurveTo(-42 * u, -128 * u, 0, -128 * u);
        ctx.quadraticCurveTo(42 * u, -128 * u, 42 * u, -78 * u);
        ctx.lineTo(42 * u, -6 * u - wob);
        for (var gw = 0; gw < 4; gw++) {
          var gx2 = 42 * u - (gw + 0.5) * 21 * u;
          ctx.quadraticCurveTo(gx2, -22 * u + (gw % 2 ? wob : -wob), 42 * u - (gw + 1) * 21 * u, -6 * u + (gw % 2 ? -wob : wob));
        }
        ctx.closePath();
        ctx.fillStyle = "#eef2ff"; ctx.fill();
        ctx.strokeStyle = "rgba(120,140,200,.55)"; ctx.lineWidth = 2.4; ctx.stroke();
        poly([[8 * u, -126 * u], [40 * u, -90 * u], [40 * u, -10 * u], [8 * u, -10 * u]], "rgba(160,180,230,.25)");
        ell(-15 * u, -84 * u, 7 * u, 12 * u, "#2c3468");
        ell(15 * u, -84 * u, 7 * u, 12 * u, "#2c3468");
        ell(0, -56 * u, 9 * u, 13 * u, "#2c3468");
        ctx.save(); ctx.globalAlpha = 0.45;
        ell(-28 * u, -64 * u, 9 * u, 6 * u, "#a8c8f0");
        ell(28 * u, -64 * u, 9 * u, 6 * u, "#a8c8f0");
        ctx.restore();
        // little arms
        ell(-48 * u, -66 * u + wob, 13 * u, 8 * u, "#eef2ff", -0.5);
        ell(48 * u, -66 * u - wob, 13 * u, 8 * u, "#eef2ff", 0.5);
        ctx.restore();
      } else if (e.type === "mole") {
        // dirt mound always visible; body pops out of it
        ell(0, 2 * u, 56 * u, 17 * u, "#6e4a30");
        ell(-18 * u, -4 * u, 30 * u, 12 * u, "#7d5638");
        circ(-34 * u, -8 * u, 5 * u, "#8a6a4a"); circ(28 * u, -6 * u, 4 * u, "#8a6a4a");
        if (e.moleUp > 0.03 || e.state === "squash") {
          ctx.save();
          ctx.beginPath(); ctx.rect(-70 * u, -190 * u, 140 * u, 192 * u); ctx.clip();
          ctx.translate(0, (1 - e.moleUp) * 84 * u);
          ctx.scale(1, squash);
          ell(0, -52 * u, 40 * u, 52 * u, "#8a5a38");
          ell(0, -38 * u, 26 * u, 34 * u, "#d8b48c");
          // helmet + lamp
          ctx.beginPath(); ctx.arc(0, -92 * u, 36 * u, Math.PI, 6.283); ctx.closePath();
          ctx.fillStyle = "#ffd94d"; ctx.fill();
          ctx.strokeStyle = p.outline; ctx.lineWidth = 2; ctx.stroke();
          rr(-40 * u, -96 * u, 80 * u, 10 * u, 4 * u, "#f5b93c", p.outline);
          var lg = ctx.createRadialGradient(0, -112 * u, 2, 0, -112 * u, 52 * u);
          lg.addColorStop(0, "rgba(255,240,180,.85)"); lg.addColorStop(1, "rgba(255,240,180,0)");
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(0, -112 * u, 52 * u, 0, 6.283); ctx.fill();
          circ(0, -112 * u, 9 * u, "#fff6da");
          ctx.beginPath(); ctx.arc(0, -112 * u, 9 * u, 0, 6.283);
          ctx.strokeStyle = "#c97a12"; ctx.stroke();
          circ(-14 * u, -74 * u, 5.5 * u, "#33241a");
          circ(14 * u, -74 * u, 5.5 * u, "#33241a");
          ell(0, -58 * u, 11 * u, 8 * u, "#f58ac0");
          rr(-7 * u, -48 * u, 14 * u, 13 * u, 3 * u, "#ffffff", p.outline);
          crease(0, -48 * u, 0, -35 * u, 0.3);
          ell(-42 * u, -44 * u, 14 * u, 9 * u, "#f0c8a0", -0.6);
          ell(42 * u, -44 * u, 14 * u, 9 * u, "#f0c8a0", 0.6);
          ctx.restore();
        }
      }
      ctx.restore();
      // hit flash + HP bar
      if (!premiumDrawn && e.flashT > 0 && e.state === "alive") {
        ctx.save(); ctx.globalAlpha = clamp(e.flashT / 0.14, 0, 1) * 0.65;
        circ(x, baseY - 66 * u, 58 * u, "#ffffff");
        ctx.restore();
      }
      if (e.maxHp > 1 && e.hp < e.maxHp && e.state === "alive") {
        var bw = 74 * u, bx = x - bw / 2, by = baseY - ENEMY_STYLE[e.type].h * u - 20 * u;
        rr(bx - 2, by - 2, bw + 4, 11 * u + 4, 6 * u, "rgba(40,28,20,.55)");
        rr(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 11 * u, 5 * u,
           e.hp / e.maxHp > 0.4 ? "#7cc46a" : "#e8402f");
      }
    }
  }

  var prevJumpY = 0;
  function collideEnemies() {
    if (gameState !== "playing" || elevatorRide) return;
    var u = unit();
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.state !== "alive" || e.layer !== layer) continue;
      if (e.type === "mole" && e.moleUp < 0.35) continue;
      var halfW = (e.type === "tank" ? 82 : 58) * u + 26;
      if (Math.abs(e.x - playerX) > halfW) continue;
      var eBottom = e.elev + e.hopY;
      var eTop = enemyTop(e);
      var heroBottom = jumpY, heroTop = jumpY + 225 * u;
      if (heroBottom > eTop - 6 || heroTop < eBottom + 10 * u) continue;
      if (starT > 0) { defeatEnemy(e, false); continue; }
      var stomping = jumpV < 80 && prevJumpY >= eTop - 62 && heroBottom >= eTop - 46;
      if (stomping && e.type !== "spiky" && e.type !== "ghost") {
        grounded = false; onPlatform = null; climbing = false;
        jumpV = e.type === "tank" ? STOMP_V * 1.25 : STOMP_V;
        damageEnemy(e, 1, "stomp", dir);
        addShake(3);
        return;
      }
      if (hurtPlayer(e.x)) return;
    }
  }

