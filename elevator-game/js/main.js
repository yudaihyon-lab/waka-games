"use strict";
/* ================= scene drawing ================= */
function drawTown(){
  var gy = groundY();
  if(scene === "alley"){
    drawAlley();
    drawShaft(station().alleyElev);
    drawDogsPair(760 - camX, gy + 14, 0.95, true);
  } else {
    drawSky();
    drawElevatedTrain();
    drawStationBuilding();
    drawTransferGate();
    station().shops.forEach(drawShop);
    drawShaft(station().elev);
    drawAlleyEntrance();
    drawDistrictFeature();
    drawStreetProps();
    drawGroundStreet();
    if((line === "yamanote" && stationIdx % 3 === 0) ||
       (line === "seibu" && seibuIdx === 11))
      drawDogsPair(1830 - camX, gy + 16, 0.8, true);
  }
  var baseScale = clamp(H/560, 0.85, 1.12);
  drawChar(charX - camX, gy + 30 - charLift, baseScale * charScale, { alpha: charAlpha });
}

/* ================= main loop ================= */
var lastTs = 0;
var grainPaper=document.createElement("canvas");grainPaper.width=96;grainPaper.height=96;
var grainCtx=grainPaper.getContext("2d"), grainData=grainCtx.createImageData(96,96);
for(var gi=0;gi<grainData.data.length;gi+=4){
  var v=Math.random()<.5?55:255;
  grainData.data[gi]=v;grainData.data[gi+1]=v;grainData.data[gi+2]=v;grainData.data[gi+3]=Math.floor(Math.random()*24);
}
grainCtx.putImageData(grainData,0,0);
var grainPattern=ctx.createPattern(grainPaper,"repeat");
function frame(ts){
  requestAnimationFrame(frame);
  if(!lastTs) lastTs = ts;
  var dt = Math.min(0.05, (ts - lastTs)/1000); lastTs = ts;
  if(mapOpen) dt = 0;
  timeNow += dt;
  [station().elev, station().alleyElev].forEach(function(e){
    if(e.lanternFlash > 0 && mode !== "wait") e.lanternFlash -= dt;
  });
  ctx.setTransform(DPR,0,0,DPR,0,0);

  if(mode === "inside"){
    updateInside(dt);
    if(mode === "inside") drawInside();
    else drawTown();
  } else if(mode === "train"){
    updateTrain(dt);
    if(mode === "train") drawTrainScene();
    else drawTown();
  } else if(mode === "bus"){
    updateBus(dt);
    if(mode === "bus") drawBusScene();
    else drawTown();
  } else {
    if(mode === "walk") updateWalk(dt);
    else if(mode === "wait"){ updateWait(dt); walking = false; }
    else if(mode === "boarding") updateBoarding(dt);
    else if(mode === "exiting") updateExiting(dt);
    else { camX = clamp(charX - W*0.38, 0, Math.max(0, worldW() - W)); walking = false; }
    drawTown();
  }
  if(mini){
    try{updateMini(Math.max(0,dt));}
    catch(err){console.warn("mini game recovered",err);cancelMiniGame();}
  }
  syncLeds();
  if(grainPattern){ctx.save();ctx.globalAlpha=.35;ctx.fillStyle=grainPattern;ctx.fillRect(0,0,W,H);ctx.restore();}
  drawFx(dt);
}

/* ================= controls wiring ================= */
function bindHold(btn, key){
  function on(ev){ ev.preventDefault(); audio(); held[key] = true; btn.classList.add("held"); }
  function off(){ held[key] = false; btn.classList.remove("held"); }
  btn.addEventListener("pointerdown", on);
  btn.addEventListener("pointerup", off);
  btn.addEventListener("pointerleave", off);
  btn.addEventListener("pointercancel", off);
  btn.addEventListener("contextmenu", function(ev){ ev.preventDefault(); });
}
bindHold(document.getElementById("leftBtn"), "left");
bindHold(document.getElementById("rightBtn"), "right");

callBtn.addEventListener("click", pressCall);
cancelBtn.addEventListener("click", cancelCall);
document.getElementById("busBtn").addEventListener("click", pressBusButton);
exitBtn.addEventListener("click", exitElevator);
actionBtn.addEventListener("click", doAction);

openBtn.addEventListener("click", function(){
  if(mode !== "inside" || phase === "moving" || phase === "arriveOpening") return;
  audio(); sndButton();
  exitTimer = -1; pendingExit = false;
  if(phase === "closing" || phase === "closedIdle" || phase === "preClose"){
    phase = "opening"; doorTarget = 1; sndDoorMotor(true);
    setMessage("◀▶ ドアが ひらきます");
  } else {
    if(targetFloor) autoCloseT = 2.2;
    setMessage("ドアは ひらいているよ");
  }
  refreshPanel();
});
closeBtn.addEventListener("click", function(){
  if(mode !== "inside") return;
  if(phase !== "choose" && phase !== "opening" && phase !== "preClose") return;
  audio(); sndButton(); hideMiniPrompt();
  exitTimer = -1;
  beginClose();
});
document.getElementById("bellBtn").addEventListener("click", function(){
  audio(); sndButton(); setTimeout(sndBell, 70);
  setMessage("ジリリリン！ ひじょうボタンだよ。本物は、こまったときにだけ おすボタンだよ");
  speak("非常ボタンです");
});
document.getElementById("miniPlayBtn").addEventListener("click", function(){
  audio(); sndButton(); startMiniGame();
});
document.getElementById("miniSkipBtn").addEventListener("click", function(){
  sndButton(); hideMiniPrompt();
  setMessage("わかった。ほかの階のボタンを おしてね");
});
document.getElementById("miniTapBtn").addEventListener("click", function(ev){
  ev.preventDefault(); try{miniTap();}catch(err){console.warn("mini tap",err);cancelMiniGame();}
});
document.getElementById("miniCloseBtn").addEventListener("click", function(){
  cancelMiniGame();
  try{sndButton();}catch(e){}
});

var autoBtn = document.getElementById("autoBtn");
autoBtn.addEventListener("click", function(){
  audio(); sndButton();
  autoWalk = !autoWalk;
  autoBtn.setAttribute("aria-pressed", String(autoWalk));
  autoBtn.textContent = "じどう " + (autoWalk ? "ON" : "OFF");
  if(autoWalk && mode === "walk") setMessage("じどうで エレベーターまで あるくよ。前で とまるから ▲ボタンを おしてね");
});
var soundBtn = document.getElementById("soundBtn");
soundBtn.addEventListener("click", function(){
  soundOn = !soundOn;
  soundBtn.setAttribute("aria-pressed", String(soundOn));
  soundBtn.textContent = "おと " + (soundOn ? "ON" : "OFF");
  if(soundOn) sndButton(); else { motorStop(); trainSoundStop(); }
});
var voiceBtn = document.getElementById("voiceBtn");
document.getElementById("voiceTestBtn").addEventListener("click",function(){
  clearAnnouncements();voiceOn=true;voiceBtn.setAttribute("aria-pressed","true");voiceBtn.textContent="こえ ON";
  if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){setMessage("このブラウザは音声読み上げに対応していません。Chromeで開いてね。");return;}
  voiceTestActive=true;setMessage("音声テスト中…");
  announce("まもなく、電車が参ります。黄色い線の内側までお下がりください。","音声テスト");
});
voiceBtn.addEventListener("click", function(){
  voiceOn = !voiceOn;
  voiceBtn.setAttribute("aria-pressed", String(voiceOn));
  voiceBtn.textContent = "こえ " + (voiceOn ? "ON" : "OFF");
  if(voiceOn) speak("アナウンスを始めます");
  else {voiceTestActive=false;clearAnnouncements();}
});

/* map wiring */
document.getElementById("mapBtn").addEventListener("click", openMap);
document.getElementById("mapClose").addEventListener("click", function(){ sndButton(); closeMap(); });
document.getElementById("mapPrev").addEventListener("click", function(){
  sndButton(); mapSel = (mapSel + 29) % 30; buildMap(); updateMapSel();
});
document.getElementById("mapNext").addEventListener("click", function(){
  sndButton(); mapSel = (mapSel + 1) % 30; buildMap(); updateMapSel();
});
document.getElementById("dirOut").addEventListener("click", function(){
  sndButton(); direction = 1; refreshHud(); buildMap(); updateMapSel();
});
document.getElementById("dirIn").addEventListener("click", function(){
  sndButton(); direction = -1; refreshHud(); buildMap(); updateMapSel();
});
document.getElementById("mapGo").addEventListener("click", function(){
  sndButton();
  if(line === "yamanote" && mapSel === stationIdx){
    setMessage("いま " + station().name + "駅に いるよ。ほかの駅を えらんでね");
    closeMap();
    return;
  }
  if(line === "seibu"){
    sndButton();
    closeMap();
    setMessage("いま 西武池袋線の " + station().name + "駅だよ。かいさつから 池袋へ もどると 山手線に 乗れるよ");
    return;
  }
  var dest = mapSel;
  closeMap();
  if(mode === "title"){
    document.getElementById("title").classList.add("hidden");
    mode = "walk";
  }
  scene = "street"; charX = 380;
  camX = clamp(charX - W*0.38, 0, Math.max(0, STREET_W - W));
  refreshHud();
  startTrain(dest);
});

document.getElementById("startBtn").addEventListener("click", function(){
  audio(); playMelody(0);
  document.getElementById("title").classList.add("hidden");
  mode = "walk";
  setMessage("東京駅だよ！ ▶ で あるこう。エレベーターは 右の方、かいさつで 電車にも 乗れるよ。路線図も 見てね");
  speak("東京駅からスタートです");
  updateNear();
});
document.getElementById("keepBtn").addEventListener("click", function(){
  sndButton();
  document.getElementById("complete").classList.add("hidden");
  setMessage("すきな駅に また 行ってね。あられと ぽんずも 待っているよ");
});
document.getElementById("againBtn").addEventListener("click", function(){
  sndButton(); motorStop(); trainSoundStop(); clearAnnouncements();
  document.getElementById("complete").classList.add("hidden");
  discovered={};visited = {}; stampCount = 0; seibuStampCount = 0; hearts = 0;
  STATIONS.concat(SEIBU).forEach(function(st){
    [st.elev, st.alleyElev].forEach(function(e){
      e.carFloor = e.max; e.hallDoor = 0; e.lantern = 0; e.lanternFlash = 0;
    });
  });
  bgCar = null; cur = null; train = null; bus = null;
  document.getElementById("busBtn").classList.add("hidden");
  stationIdx = 0; line = "yamanote"; seibuIdx = 0; scene = "street"; direction = 1;
  copPanel.classList.remove("show"); hallPanel.classList.remove("show");
  msgEl.classList.remove("compact"); hideMiniPrompt();
  controlsEl.classList.remove("inside"); controlsEl.classList.remove("wait");
  mode = "walk"; charX = 345; facing = 1; nearElev = null; ignoreAuto = false;
  charScale = 1; charAlpha = 1; charLift = 0;
  refreshHud();
  setMessage("さいしょから！ 東京駅だよ。▶ で あるこう");
  updateNear();
});

/* keyboard: right hand on arrow keys */
window.addEventListener("keydown", function(ev){
  if(ev.key === "ArrowRight"){ held.right = true; document.getElementById("rightBtn").classList.add("held"); ev.preventDefault(); }
  else if(ev.key === "ArrowLeft"){ held.left = true; document.getElementById("leftBtn").classList.add("held"); ev.preventDefault(); }
  else if(ev.key === "m" || ev.key === "M"){ if(mini)return; if(mapOpen) closeMap(); else openMap(); }
  else if(ev.key === "Escape"){ if(mapOpen) closeMap(); if(mini) cancelMiniGame(); }
  else if(ev.key === "Enter" || ev.key === " "){
    ev.preventDefault(); audio();
    if(mini) miniTap();
    else if(mapOpen) document.getElementById("mapGo").click();
    else if(mode === "title") document.getElementById("startBtn").click();
    else if(mode === "walk") doAction();
    else if(mode === "inside" && phase === "choose" && miniOffered) startMiniGame();
    else if(mode === "inside" && phase === "choose") exitElevator();
  }
  else if(mode === "inside" && /^[0-9]$/.test(ev.key)){
    var n = ev.key === "0" ? 10 : Number(ev.key);
    if(cur && n <= cur.max) chooseFloor(n, false);
  }
});
window.addEventListener("keyup", function(ev){
  if(ev.key === "ArrowRight"){ held.right = false; document.getElementById("rightBtn").classList.remove("held"); }
  if(ev.key === "ArrowLeft"){ held.left = false; document.getElementById("leftBtn").classList.remove("held"); }
});

/* tapping things in the scene also works */
canvas.addEventListener("pointerdown", function(ev){
  audio();
  if(mode !== "walk") return;
  var r = canvas.getBoundingClientRect();
  var sx = ev.clientX - r.left;
  if(nearElev && Math.abs(sx - (nearElev.x - camX)) < 110) pressCall();
  else if(nearSpot && Math.abs(sx - (nearSpot.x - camX)) < 110) doAction();
});

resize();
loadTravelProgress();
refreshHud();
setTimeout(resize, 60);
requestAnimationFrame(frame);
