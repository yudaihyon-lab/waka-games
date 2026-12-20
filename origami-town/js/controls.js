"use strict";
  // ================= CONTROLS =================
  // Wire up the home screen first, then start the canvas loop after the
  // browser has had a chance to paint it.
  buildStageButtons();
  setupStageObjects();
  updateWalletUI();
  buildShop();
  updateWeaponHud();
  setBodyState();

  // Stage select: start on the tap itself, not only on "click".
  // On the shared page in landscape Chrome a tap on a stage card could
  // produce no click at all (the old first-tap-anywhere fullscreen
  // request fired on pointerdown and the resulting viewport change
  // swallowed the click), leaving the home screen looking dead.
  // Delegation on the row covers both the static fallback buttons and
  // the rebuilt ones. Landscape starts on pointerdown (the three
  // cards sit side by side, no scrolling to protect, and pointerdown
  // carries the user activation fullscreen needs); portrait starts on
  // a short, near-stationary pointerup so scrolling the stacked cards
  // still works. "click" stays as a fallback for keyboard / mouse /
  // assistive tech, and as a second fullscreen chance after a
  // pointer-started stage (activateStage is safe to call twice).
  var stageRowEl = document.getElementById("stageRow");
  var stageTap = null;
  function activateStage(i) {
    ensureAudio();
    if(gameState==="home" && pendingStage===null)openStagePrep(i);
  }
  function stageBtnFromEvent(e) {
    var el = e.target;
    while (el && el !== stageRowEl) {
      if (el.classList && el.classList.contains("stage-btn")) return el;
      el = el.parentNode;
    }
    return null;
  }
  stageRowEl.addEventListener("pointerdown", function (e) {
    var btn = stageBtnFromEvent(e);
    if (!btn) return;
    var i = parseInt(btn.dataset.stage, 10);

    stageTap = { i: i, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  });
  stageRowEl.addEventListener("pointerup", function (e) {
    if (!stageTap || e.pointerId !== stageTap.id) return;
    var tap = stageTap; stageTap = null;
    if (performance.now() - tap.t < 700 &&
        Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24) activateStage(tap.i);
  });
  stageRowEl.addEventListener("pointercancel", function () { stageTap = null; });
  stageRowEl.addEventListener("click", function (e) {
    var btn = stageBtnFromEvent(e);
    if (btn) activateStage(parseInt(btn.dataset.stage, 10));
  });

  requestAnimationFrame(function () { requestAnimationFrame(frame); });
  autoBtn.addEventListener("click", function () { ensureAudio(); goHome(); });
  document.getElementById("homeBtn").addEventListener("click", function () { ensureAudio(); goHome(); });
  document.getElementById("retryBtn").addEventListener("click", function () {
    ensureAudio(); openStagePrep(stageIndex);
  });
  document.getElementById("nextBtn").addEventListener("click", function () {
    ensureAudio();
    if (stageIndex < STAGES.length - 1) openStagePrep(stageIndex + 1);
    else goHome();
  });
  function jump() {
    if(rideGimmick){doJump();return;}

    if (gameState !== "playing" || hurtTimer > 0 || elevatorRide) return;
    ensureAudio();
    if (climbing) {
      climbing = false; grounded = false; jumpV = JUMP_V * 0.92; sfx("jump");
      return;
    }
    if (grounded || coyoteT > 0) doJump();
    else jumpBufferT = 0.13;
  }

  // One-thumb move+jump button: hold to move (walk, then dash after
  // 1.5s). While holding, swipe up to jump without letting go, so the
  // hero keeps moving through the jump and after landing. A quick
  // double-tap also jumps, and the second press keeps moving.
  function bindMoveButton(el, sign) {
    var activeId = null, startY = 0, lastDownAt = 0;
    function setHeld(v) {
      if (sign > 0) heldRight = v; else heldLeft = v;
      if (v) autoDir = sign;
      el.classList.toggle("held", v);
    }
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (activeId !== null) return;
      activeId = e.pointerId;
      startY = e.clientY;
      ensureAudio();
      var now = performance.now();
      var doubleTap = now - lastDownAt < 380;
      lastDownAt = now;
      setHeld(true);
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      if (doubleTap) jump();
    });
    el.addEventListener("pointermove", function (e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      if (startY - e.clientY > 44) { // swiped up: jump, keep holding to move
        jump();
        startY = e.clientY; // re-arm: another 44px up jumps again
        el.classList.add("swipe-flash");
        setTimeout(function () { el.classList.remove("swipe-flash"); }, 160);
      }
    });
    function off(e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      activeId = null;
      setHeld(false);
    }
    el.addEventListener("pointerup", off);
    el.addEventListener("pointercancel", off);
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }
  bindMoveButton(document.getElementById("leftBtn"), -1);
  bindMoveButton(document.getElementById("rightBtn"), 1);

  // Attack button: tap or hold to fire, same right thumb.
  (function bindAttack() {
    var el = document.getElementById("attackBtn");
    var activeId = null;
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (activeId !== null) return;
      activeId = e.pointerId;
      ensureAudio();
      attackHeld = true;
      el.classList.add("held");
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      if (fireCd <= 0) fireWeapon();
    });
    function off(e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      activeId = null;
      attackHeld = false;
      el.classList.remove("held");
    }
    el.addEventListener("pointerup", off);
    el.addEventListener("pointercancel", off);
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  })();
  document.getElementById("switchBtn").addEventListener("pointerdown", function (e) {
    e.preventDefault();
    switchWeapon();
  });

  // Dedicated jump button (両手モード only; hidden in 片手モード,
  // where jump is swipe-up / double-tap on the move button).
  (function bindJump() {
    var el = document.getElementById("jumpBtn");
    var activeId = null;
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (activeId !== null) return;
      activeId = e.pointerId;
      ensureAudio();
      el.classList.add("held");
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      jump();
    });
    function off(e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      activeId = null;
      el.classList.remove("held");
    }
    el.addEventListener("pointerup", off);
    el.addEventListener("pointercancel", off);
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  })();

  // 片手 / 両手 mode switch: home picker + in-game top button.
  // The buttons themselves are shared; CSS grid areas rearrange them.
  function setControlMode(mode, announce) {
    controlMode = mode === "two" ? "two" : "one";
    var two = controlMode === "two";
    // Never carry a held button across the rearrangement.
    heldLeft = heldRight = false; attackHeld = false;
    var held = document.querySelectorAll(".controls button.held");
    for (var i = 0; i < held.length; i++) held[i].classList.remove("held");
    setBodyState();
    var oneBtn = document.getElementById("modeOneBtn");
    var twoBtn = document.getElementById("modeTwoBtn");
    oneBtn.classList.toggle("selected", !two);
    twoBtn.classList.toggle("selected", two);
    oneBtn.setAttribute("aria-pressed", String(!two));
    twoBtn.setAttribute("aria-pressed", String(two));
    var modeBtn = document.getElementById("modeBtn");
    modeBtn.textContent = two ? "操作：両手" : "操作：片手";
    modeBtn.setAttribute("aria-label",
      "操作方法を切り替える（いま" + (two ? "両手" : "片手") + "モード）");
    document.getElementById("moveMain").textContent = two ? "▶" : "▶ 進む";
    document.getElementById("rightBtn").setAttribute("aria-label", two
      ? "右へ進む（長押し）"
      : "右へ進む（長押し、上にスワイプか二度押しでジャンプ）");
    document.getElementById("leftBtn").setAttribute("aria-label", two
      ? "左へ進む（長押し）"
      : "左へ進む（長押し、上にスワイプでジャンプ）");
    document.getElementById("hintText").textContent = two
      ? "左の◀▶長押しで移動／右のジャンプ・攻撃ボタン"
      : "右ボタン長押しで進む／↑スワイプでジャンプ／攻撃ボタンで装備した武器";
    document.getElementById("howtoMove").innerHTML = two
      ? "<b>左の◀▶長押し</b> 歩く → 1.5秒でダッシュ"
      : "<b>右の大きなボタン長押し</b> 歩く → 1.5秒でダッシュ";
    document.getElementById("howtoJump").innerHTML = two
      ? "<b>右のジャンプボタン</b> 進みながらジャンプして敵を踏む"
      : "<b>↑スワイプ／二度押し</b> 進みながらジャンプして敵を踏む";
    document.getElementById("howtoMode").innerHTML = two
      ? "<b>両手OK</b> 左手で移動、右手でジャンプ・攻撃"
      : "<b>片手OK</b> 右手の親指だけで遊べるよ";
    if (announce) { ensureAudio(); sfx("switch"); }
  }
  document.getElementById("modeOneBtn").addEventListener("click", function () {
    setControlMode("one", true);
  });
  document.getElementById("modeTwoBtn").addEventListener("click", function () {
    setControlMode("two", true);
  });
  document.getElementById("modeBtn").addEventListener("click", function () {
    setControlMode(controlMode === "two" ? "one" : "two", true);
  });
  setControlMode(controlMode, false);
  var soundBtn = document.getElementById("soundBtn");
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    ensureAudio();
    if (masterGain) masterGain.gain.value = soundOn ? 0.9 : 0;
    soundBtn.textContent = soundOn ? "♪ 音" : "♪ 消音";
    if (soundOn) sfx("switch");
  });
  document.getElementById("weaponTab").addEventListener("click",function(){shopTab="weapon";buildShop();});
  document.getElementById("petTab").addEventListener("click",function(){shopTab="pet";buildShop();});
  document.getElementById("departBtn").addEventListener("click",depart);
  document.getElementById("shopOpenBtn").addEventListener("click", openShop);
  document.getElementById("shopCloseBtn").addEventListener("click", closeShop);
  document.getElementById("compNoneBtn").addEventListener("click", function () {
    ensureAudio();
    companionId = null;
    saveProgress();
    sfx("switch");
    buildShop();
  });
  document.getElementById("shopScreen").addEventListener("pointerdown", function (e) {
    if (e.target === this) closeShop();
  });

  // Fullscreen: try immediately on access (browsers usually block this
  // without a gesture), then from the stage tap itself (startStage)
  // and the explicit fullscreen buttons. Deliberately NOT on every
  // pointerdown anywhere: requesting fullscreen mid-tap resizes the
  // viewport before pointerup, which can swallow the tap's click and
  // made stage cards look unresponsive on the shared page.
  // The fullscreen buttons also answer pointerup, not just click, for
  // the same reason; repeating the request is harmless.
  tryFullscreen(true);
  ["fsBtn", "fsCta"].forEach(function (id) {
    var el = document.getElementById(id);
    var go = function () { ensureAudio(); tryFullscreen(true); };
    el.addEventListener("pointerup", go);
    el.addEventListener("click", go);
  });

  window.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { keyRight = true; autoDir = 1; }
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { keyLeft = true; autoDir = -1; }
    else if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") { e.preventDefault(); jump(); }
    else if (e.key === "x" || e.key === "X" || e.key === "j" || e.key === "J" || e.key === "f" || e.key === "F") {
      ensureAudio(); keyAttack = true; if (fireCd <= 0) fireWeapon();
    }
    else if (e.key === "c" || e.key === "C" || e.key === "k" || e.key === "K") switchWeapon();
    else if (e.key === "Escape" || e.key === "h" || e.key === "H") { if(document.getElementById("shopScreen").classList.contains("open"))closeShop();else if (gameState !== "home") goHome(); }
    else if (e.key === "Enter" && gameState === "home") { ensureAudio(); if(pendingStage===null)openStagePrep(0); }
    else if(e.key==="Enter" && gameState==="over"){openStagePrep(stageIndex);}
    else if (e.key === "Enter" && gameState === "clear") {
      ensureAudio();
      if (stageIndex < STAGES.length - 1) openStagePrep(stageIndex + 1); else goHome();
    }
  });
  window.addEventListener("keyup", function (e) {
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keyRight = false;
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keyLeft = false;
    else if (["x","X","j","J","f","F"].indexOf(e.key) >= 0) keyAttack = false;
  });
