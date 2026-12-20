"use strict";
  // ================= GAME: flow =================
  function buildStageButtons() {
    var row = document.getElementById("stageRow");
    row.innerHTML = "";
    STAGES.forEach(function (st, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.stage = i;
      btn.className = "stage-btn" + (clearedStages[i] ? " cleared" : "");
      btn.innerHTML =
        '<div class="stage-band band-' + (i + 1) + '">' +
          '<span class="stage-num">STAGE ' + (i + 1) + '</span>' +
          '<span class="sun-dot"></span>' +
          '<span class="hill" style="left:-30px;width:170px;height:80px;background:rgba(90,160,90,.55)"></span>' +
          '<span class="hill" style="right:-40px;width:190px;height:95px;background:rgba(70,140,80,.5)"></span>' +
        '</div>' +
        '<div class="stage-name">' + st.name + '</div>' +
        '<p class="stage-desc">' + st.desc + '</p>' +
        '<div class="stage-meta">敵 ' + st.enemies.length + '匹 ・ ゴールまで ' +
          Math.round(st.length / 50) + 'm</div>' +
        '<span class="clear-stamp">クリア！</span>';
      // No per-button listener: taps are handled by delegation on
      // #stageRow (see CONTROLS), which also covers the static
      // fallback buttons and survives rebuilds.
      row.appendChild(btn);
    });
  }
  // Fullscreen as early as the browser allows: browsers refuse
  // requestFullscreen without a user gesture, so we try on load, then
  // again on stage start / the fullscreen buttons. No orientation
  // lock: the game is played portrait, and fullscreen must not rotate
  // the phone. iOS Safari has no element fullscreen, so there the
  // 100dvh layout is the fallback.
  var lastFsAttempt = 0;
  function tryFullscreen(force) {
    var now = Date.now();
    if (!force && now - lastFsAttempt < 4000) return;
    lastFsAttempt = now;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      var el = document.documentElement;
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) return;
      var pr;
      try { pr = req.call(el, { navigationUI: "hide" }); }
      catch (e) { pr = req.call(el); }
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }
  function setupStageObjects() {
    var st = stage();
    platformsLive = (st.platforms || []).map(function (pl, i) {
      return { x: pl[0], baseX: pl[0], w: pl[1], h: pl[2], baseH: pl[2],
               layer: pl[3], kind: pl[4], moveRange: pl[5] || 0,
               axis: pl[6] || "x", speed: pl[7] || 1, phase: i * 1.7, dx: 0, dh: 0, broken:false,standT:0,repair:0 };
    });
    elevators = (st.elevators || []).map(function (el) {
      return { x: el.x, from: el.from, to: el.to };
    });
    pickupsLive = (st.pickups || []).map(function (pk) {
      return { x: pk[0], kind: pk[1] === "star" ? "star" : "heart", layer: pk[2] || 0, taken: false };
    });
    gimmicksLive=(st.gimmicks||[]).map(g=>Object.assign({},g,{used:false}));rideGimmick=null;
    springsLive = (st.springs || []).map(function (sp) {
      return { x: sp[0], layer: sp[2] || 0, squashT: 0, cd: 0 };
    });
  }
  function startStage(i, fromClick) {
    stageIndex = i;
    playerX = 220; dir = 1; displayDir = 1; charXRatio = 0.37;
    speed = 0; moveTime = 0; runBlend = 0; extraVx = 0;
    jumpY = 0; jumpV = 0; grounded = true; onPlatform = null; climbing = false;
    coyoteT = 0; jumpBufferT = 0;
    layer = 0; respawnX = 220; respawnLayer = 0; safeT = 0;
    elevatorRide = null; elevatorArmed = true;
    fadeA = 0; heroDepth = 0; goalSpinSfx = false;
    hurtTimer = 0; invulnTimer = 0; knockVx = 0;
    hitCount = 0; stompedCount = 0;
    coinTotal = 0; coinsCollected = {};
    coinCountEl.textContent = "× 0";
    tapeCut = false; tapeFall = 0; goalTimer = 0;
    confetti = []; particles = []; sparkles = [];
    shots = []; enemyShots = []; popups = []; rings = [];
    shake = 0; flashA = 0; hitstopT = 0; camElev = 0;
    starT = 0; lives = 3; rideGimmick=null; gameOverReason="";fireCd = 0;updateLifeHud();
    attackHeld = false; keyAttack = false;
    weapon = selectedWeapon; gunUnlocked = weapon==="gun";
    setupStageObjects();
    spawnEnemies();
    resetCompanion();
    heldLeft = heldRight = false;
    auto = false;
    worldX = playerX - W * charXRatio;
    gameState = "wipein"; wipeT = 0;
    lastStateText = "";
    setBodyState();
    updateWeaponHud();
    updateLifeHud();
    if (companionId) {
      var cname = COMPANIONS.filter(function (c) { return c.id === companionId; })[0].name;
      setTimeout(function () {
        if (gameState === "playing" || gameState === "wipein")
          popup(playerX, 300, cname + "と一緒だよ！", "#ffd4e6", true);
      }, 650);
    }
    if (fromClick) tryFullscreen(true);
  }
  function goHome() {
    gameState = "home";
    heldLeft = heldRight = false; attackHeld = false; keyAttack = false;
    stageIndex = 0; layer = 0; jumpY = 0; jumpV = 0; grounded = true;
    elevatorRide = null; comp = null; fadeA = 0; heroDepth = 0;
    shots = []; enemyShots = []; popups = []; rings = [];
    auto = !reducedQuery.matches; autoDir = 1; dir = 1;
    hurtTimer = 0; invulnTimer = 0; confetti = [];
    setupStageObjects();
    buildStageButtons();
    updateWalletUI();
    setBodyState();
  }
  function startGoal() {
    gameState = "goal"; goalTimer = 0; goalSpinSfx = false;
    dir = 1; // face the tape, brake to a stop, then one full spin
    tapeCut = true; tapeFall = 0;
    clearedStages[stageIndex] = true;
    var bonus = 8 + stageIndex * 4;
    walletCoins += bonus; saveProgress();
    var u = unit();
    var goalElev = terrainH(goalX(), 0) || 0;
    spawnConfetti(150, goalX(), elevToScreenY(goalElev + 190 * u));
    spawnConfetti(70, goalX() - 170, elevToScreenY(goalElev + 70 * u));
    spawnConfetti(70, goalX() + 170, elevToScreenY(goalElev + 70 * u));
    burst(goalX() - worldX, elevToScreenY(goalElev + 170 * u));
    ring(goalX(), goalElev + 150, "255,217,77", 240);
    popup(goalX(), goalElev + 330, "クリアボーナス ★+" + bonus, "#ffd94d", true);
    if (comp) {
      compSay("やったね！", "#ffd4e6");
      comp.mode = "spin"; comp.t = 1.7; comp.spinA = 0; // spin along!
    }
    addShake(6); addFlash("255,240,190", 0.35);
    sfx("goal");
    updateWalletUI();
    setBodyState();
  }
  function showClear() {
    gameState = "clear";
    document.getElementById("gameOverReason").hidden=true;
    var last = stageIndex >= STAGES.length - 1;
    document.getElementById("clearTitle").innerHTML = last
      ? '全ステージ<span class="accent">クリア！！</span>'
      : 'ステージ<span class="accent">クリア！</span>';
    document.getElementById("clearCoins").textContent = coinTotal + "（★合計 " + walletCoins + "）";
    document.getElementById("clearStomped").textContent = stompedCount + " / " + stage().enemies.length;
    document.getElementById("clearHits").textContent = hitCount;
    var nextBtn = document.getElementById("nextBtn");
    nextBtn.style.display = last ? "none" : "";
    nextBtn.textContent = "つぎの面へ ▶";
    setBodyState();
  }

