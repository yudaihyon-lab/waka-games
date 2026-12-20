"use strict";
/* ================= spots (interactables) ================= */
function currentSpots(){
  var st = station();
  if(scene === "alley"){
    return [
      { x:190, type:"exitAlley", label:"おもて通りへ", sub:"裏道を でる" },
      { x:760, type:"dogs", label:"あられと ぽんず", sub:"いっしょに あそぶ" },
      { x:920, type:"cat", label:"ねこ", sub:"あいさつする" },
      { x:420, type:"crate", label:"木箱", sub:"なにが 入ってる？" }
    ];
  }
  var spots;
  if(line === "seibu"){
    spots = [
      { x:380, type:"gate",
        label: seibuIdx < 25 ? "飯能方面へ のる" : "池袋方面へ のる",
        sub: "つぎは " + SEIBU[seibuIdx < 25 ? seibuIdx+1 : seibuIdx-1].name },
      { x:640, type:"vending", label:"ジュース", sub:"ポチッと 買う" },
      { x:985, type:"crossing", label:"信号", sub:"青に なるかな" },
      { x:1740, type:"alley", label:"うらみちへ", sub:"あられと ぽんずが いるかも" },
      { x:1900, type:"bench", label:"ベンチ", sub:"ちょっと 休む" }
    ];
    if(seibuIdx === 11){
      spots.push({ x:215, type:"bus", label:"はなバスに のる",
                   sub:"行き先は ちーちゃんち（うち）" });
      spots.push({ x:300, type:"seibuBack", label:"池袋方面へ のる",
                   sub:"つぎは 大泉学園" });
    } else if(seibuIdx > 0){
      spots.push({ x:215, type:"seibuBack", label:"池袋方面へ のる",
                   sub:"つぎは " + SEIBU[seibuIdx-1].name });
    }
  } else {
    spots = [
      { x:380, type:"gate", label:"でんしゃに のる", sub:"つぎは " + STATIONS[(stationIdx+direction+30)%30].name },
      { x:640, type:"vending", label:"ジュース", sub:"ポチッと 買う" },
      { x:985, type:"crossing", label:"信号", sub:"青に なるかな" },
      { x:1740, type:"alley", label:"うらみちへ", sub:"あられと ぽんずが いるかも" },
      { x:1900, type:"bench", label:"ベンチ", sub:"ちょっと 休む" }
    ];
    if(stationIdx === 12){
      spots.push({ x:215, type:"seibuGate", label:"西武池袋線へ のりかえ",
                   sub:"飯能行きに のる" });
    }
  }
  if(scene==="street")spots.push({x:1580,type:"landmark",label:discovered[st.elev.station]?"名所を見る":"名所を見つける",sub:st.sign});
  st.shops.forEach(function(sh){
    spots.push({ x:sh.x + sh.w/2, type:"shop", shop:sh,
                 label:sh.kind[0] + "を のぞく", sub:"お店の 人に あいさつ" });
  });
  return spots;
}
function updateNear(){
  var e = sceneElev();
  var nElev = Math.abs(charX - e.x) < 125 ? e : null;
  if(nElev !== nearElev){
    nearElev = nElev;
    if(nElev && mode === "walk"){
      hallPanel.classList.add("show");
      callBtn.classList.add("ready"); callBtn.classList.remove("lit");
      hallNote.textContent = "ポチッと おしてね";
      setMessage(nElev.place + "だ！" + nElev.max + "かいまで あるよ。右の ▲ボタンを ポチッと おしてね" +
        (nElev.alley ? "" : (visited[nElev.station] ? " ★スタンプ済み" : " いちばん上で ★スタンプ！")));
    } else if(mode === "walk"){
      hallPanel.classList.remove("show");
    }
  }
  var best = null, bd = 115;
  currentSpots().forEach(function(sp){
    var d = Math.abs(charX - sp.x);
    if(d < bd){ bd = d; best = sp; }
  });
  nearSpot = best;
  if(mode === "walk"){
    if(nearElev){
      actionBtn.disabled = false;
      actionBtn.innerHTML = "▲ よぶ<small>エレベーターを 呼ぶ</small>";
    } else if(best){
      actionBtn.disabled = false;
      actionBtn.innerHTML = best.label + "<small>" + best.sub + "</small>";
    } else {
      actionBtn.disabled = true;
      actionBtn.innerHTML = "あるこう<small>▶ で すすんでね</small>";
    }
  }
}
function doAction(){
  if(mode !== "walk") return;
  audio();
  if(nearElev){ pressCall(); return; }
  if(!nearSpot) return;
  var sp = nearSpot, st = station();
  sndButton();
  if(sp.type === "gate"){
    if(line === "seibu") startSeibu(seibuIdx < 25 ? 25 : 0);
    else startTrain((stationIdx + direction + 30) % 30);
  } else if(sp.type === "seibuGate"){
    startSeibu(25);
  } else if(sp.type === "seibuBack"){
    startSeibu(0);
  } else if(sp.type === "bus"){
    startBus();
  } else if(sp.type === "alley"){
    scene = "alley"; charX = 300; facing = 1; nearElev = null; ignoreAuto = false;
    camX = 0; refreshHud();
    sndBark(false); setTimeout(function(){ sndBark(true); }, 260);
    setMessage(st.name + "の うらみちだ！ 提灯が きれい。あられと ぽんずの 声が するよ");
    speak("うらみちに入りました");
  } else if(sp.type === "exitAlley"){
    scene = "street"; charX = 1740; facing = -1; nearElev = null;
    camX = clamp(charX - W*0.38, 0, Math.max(0, STREET_W - W)); refreshHud();
    setMessage(st.name + "の おもて通りに もどったよ");
  } else if(sp.type === "dogs"){
    sndBark(false); setTimeout(function(){ sndBark(true); }, 220);
    setTimeout(function(){ sndBark(false); }, 460);
    addHearts(3, charX - camX, groundY() - 130);
    burst(26);
    setMessage("あられ「わん！」ぽんず「わんわん！」 いっしょに 遊んで ♥+3");
    speak("あられとぽんずと遊んだよ");
  } else if(sp.type === "cat"){
    tone(880, 0, 0.18, 0.1, "sine", 1320);
    addHearts(1, charX - camX, groundY() - 120);
    setMessage("ねこ「にゃーん」 しっぽを ゆらして ごきげんだ ♥+1");
  } else if(sp.type === "crate"){
    sndCoin(); addHearts(2, charX - camX, groundY() - 110);
    setMessage("木箱の 中に 犬のおやつが あった！ あられと ぽんずに あげよう ♥+2");
  } else if(sp.type === "vending"){
    sndCoin(); setTimeout(sndClunk, 320);
    addHearts(1, charX - camX, groundY() - 120);
    setMessage("ガコン！ つめたい ジュースが 出てきた。ごくごく… おいしい ♥+1");
  } else if(sp.type === "crossing"){
    sndRegister();
    setMessage("信号が 青に なったよ。右・左・右を 見て わたろうね");
  } else if(sp.type === "bench"){
    tone(659, 0, 0.3, 0.09, "triangle"); tone(784, 0.18, 0.4, 0.09, "triangle");
    addHearts(1, charX - camX, groundY() - 120);
    setMessage("ベンチで ひとやすみ。山手線の 電車が 通っていった ♥+1");
  }else if(sp.type==="landmark"){
    var key=st.elev.station,first=!discovered[key];
    if(first){discovered[key]=true;addHearts(3,charX-camX,groundY()-110);sndFanfare();burst(35);}
    setMessage(st.name+"の名所「"+st.sign+"」"+(first?" を発見！ ♥+3":"　もう発見したよ！"));
    speak(st.name+"の名所、"+st.sign+"。"+(first?"発見しました。":""));
  } else if(sp.type === "shop"){
    var lines = {
      "ラーメン":"いい におい！ 店主さんが 手を ふってくれた",
      "パン屋":"焼きたてパンの におい。あんぱんが 人気だって",
      "本屋":"絵本コーナーに 電車の 本が あったよ",
      "花屋":"色とりどりの お花。ぽんずに 似合うかな",
      "カフェ":"窓から あられと ぽんずが 見えたら いいのに",
      "ゲーム":"新作ゲームの ポスターだ！ わくわく",
      "薬局":"絆創膏と 歯ブラシが ならんでいるよ",
      "そば":"そばを すする 音が 聞こえる",
      "ケーキ":"ショーケースに いちごケーキ！",
      "おもちゃ":"ミニチュア電車が 走っているよ",
      "寿司":"大将が「いらっしゃい！」と 元気な声",
      "コンビニ":"おにぎりと サンドイッチが いっぱい",
      "たこ焼き":"ソースの においで おなかが ぐー",
      "文房具":"色えんぴつが 虹みたいに ならんでいる",
      "時計屋":"柱時計が ボーンと 鳴ったよ",
      "くつ屋":"赤い くつが かっこいい！"
    };
    tone(1046, 0, 0.14, 0.08, "triangle"); tone(1318, 0.12, 0.22, 0.08, "triangle");
    setMessage(sp.shop.kind[0] + "だ！" + (lines[sp.shop.kind[0]] || "にぎやかな お店だね"));
  }
  updateNear();
}

/* ================= walking ================= */
function updateWalk(dt){
  var dir = 0;
  if(held.left) dir -= 1;
  if(held.right) dir += 1;
  if(dir === 0 && autoWalk && !ignoreAuto){
    var target = sceneElev().x;
    if(Math.abs(charX - target) > 18) dir = target > charX ? 1 : -1;
  }
  if(ignoreAuto && Math.abs(charX - sceneElev().x) > 260) ignoreAuto = false;
  walking = dir !== 0;
  if(walking){
    facing = dir;
    var oldX=charX;
    charX = clamp(charX + dir * 275 * dt, 80, worldW() - 80);
    if(Math.abs(charX-oldX)<.01){walking=false;}
    else {
    var prevStep = Math.floor(walkPhase / Math.PI);
    walkPhase += dt * 11;
    if(Math.floor(walkPhase / Math.PI) !== prevStep) sndFootstep();
    }
  }
  var targetCam = clamp(charX - W*0.38, 0, Math.max(0, worldW() - W));
  camX = lerp(camX, targetCam, Math.min(1, dt*6));
  updateNear();
  updateBgCar(dt);
}
function updateBgCar(dt){
  if(!bgCar) return;
  var e = bgCar.e;
  if(bgCar.stage === "closing"){
    e.hallDoor = clamp(e.hallDoor - dt/1.1, 0, 1);
    if(e.hallDoor <= 0){ bgCar.stage = "departing"; e.lantern = 1; }
  } else {
    var speed = e.kind === "fast" ? 4.5 : 1.8;
    e.carFloor = Math.min(e.max, e.carFloor + speed*dt);
    if(e.carFloor >= e.max){ e.carFloor = e.max; e.lantern = 0; bgCar = null; }
  }
}

/* ================= hall call ================= */
function pressCall(){
  if(mode !== "walk" || !nearElev) return;
  audio();
  cur = nearElev;
  if(bgCar && bgCar.e === cur) bgCar = null;
  sndButton(); setTimeout(sndRegister, 90);
  callBtn.classList.remove("ready"); callBtn.classList.add("lit");
  mode = "wait";
  controlsEl.classList.add("wait");
  cancelBtn.textContent = "やめる";
  facing = charX <= cur.x ? 1 : -1;
  walking = false;
  if(cur.carFloor <= 1.01 && cur.hallDoor > 0.05){
    waitPhase = "open"; arriveHall(false);
  } else if(cur.carFloor <= 1.01){
    cur.carFloor = 1; waitPhase = "opening";
    cur.lanternFlash = 1.6; sndChime(); sndDoorMotor(true);
    hallNote.textContent = "ドアが ひらくよ";
    setMessage("ピンポーン！ エレベーターが 来たよ");
  } else {
    waitPhase = "coming";
    cur.lantern = -1;
    motorStart(0.016);
    hallNote.textContent = "まっててね…";
    setMessage("ポチッ！ ボタンが 光ったよ。電光表示を 見ててね… " +
      Math.round(cur.carFloor) + "かいから おりてくるよ");
  }
}
function arriveHall(withChime){
  cur.carFloor = 1; cur.lantern = 0; cur.lanternFlash = 1.8;
  motorStop();
  if(withChime) sndChime();
  waitPhase = "opening";
  sndDoorMotor(true);
  hallNote.textContent = "ドアが ひらくよ";
  setMessage("ピンポーン！ " + cur.place + "が 来たよ。ドアが ひらきます");
  speak("ドアが開きます");
}
function updateWait(dt){
  var e = cur;
  if(e.lanternFlash > 0) e.lanternFlash -= dt;
  if(waitPhase === "coming"){
    var speed = e.kind === "fast" ? 4.2 : 1.35;
    var before = Math.round(e.carFloor);
    e.carFloor = Math.max(1, e.carFloor - speed*dt);
    motorPitch(0.9 + Math.sin(timeNow*2)*0.08);
    var now = Math.round(e.carFloor);
    if(now !== before && now > 1){
      sndPassBeep();
      setMessage("電光表示が かわったよ… " + now + "かい。もうすぐ 来るよ");
    }
    if(e.carFloor <= 1) arriveHall(true);
  } else if(waitPhase === "opening"){
    e.hallDoor = clamp(e.hallDoor + dt/1.15, 0, 1);
    if(e.hallDoor >= 1){
      sndClunk();
      waitPhase = "open";
      hallNote.textContent = "どうぞ はいって";
      setMessage("ドアが ひらいたよ。中に はいるね");
      startBoarding();
    }
  }
}
function cancelCall(){
  if(mode === "bus"){ finishBus(); return; }
  if(mode === "train"){
    if(train && train.line === "seibu") getOffTrain(); else finishTrain();
    return;
  }
  if(mode !== "wait") return;
  sndButton(); motorStop();
  cur.carFloor = Math.max(1, Math.round(cur.carFloor));
  cur.lantern = 0; cur.lanternFlash = 0;
  callBtn.classList.remove("lit"); callBtn.classList.add("ready");
  hallNote.textContent = "ポチッと おしてね";
  mode = "walk"; controlsEl.classList.remove("wait");
  nearElev = cur;
  cur = null;
  setMessage("やめたよ。▲ボタンを おすと また呼べるよ");
  updateNear();
}

/* ================= boarding / exiting ================= */
function startBoarding(){
  mode = "boarding"; boardT = 0; boardFromX = charX;
  controlsEl.classList.remove("wait");
  hallPanel.classList.remove("show");
}
function updateBoarding(dt){
  boardT += dt / 1.5;
  var t = clamp(boardT, 0, 1);
  if(t < 0.55){
    walking = true; facing = boardFromX <= cur.x ? 1 : -1;
    charX = lerp(boardFromX, cur.x, t/0.55);
    var ps1 = Math.floor(walkPhase / Math.PI);
    walkPhase += dt * 11;
    if(Math.floor(walkPhase / Math.PI) !== ps1) sndFootstep();
    charScale = 1; charLift = 0; charAlpha = 1;
  } else {
    walking = false; facing = 1;
    var k = (t - 0.55) / 0.45;
    charX = cur.x;
    charScale = lerp(1, 0.68, k);
    charLift = lerp(0, 30, k);
    charAlpha = lerp(1, 0.9, k);
  }
  camX = lerp(camX, clamp(cur.x - W*0.38, 0, Math.max(0, worldW() - W)), Math.min(1, dt*5));
  if(boardT >= 1) enterCabin();
}
function enterCabin(){
  mode = "inside";
  curFloor = 1; dispFloor = 1; targetFloor = 0; lampDir = 0;
  doorOpen = 1; doorTarget = 1; phase = "choose";
  pendingExit = false; exitTimer = -1; autoCloseT = -1;
  charScale = 1; charAlpha = 1; charLift = 0;
  controlsEl.classList.add("inside");
  copPanel.classList.add("show");
  msgEl.classList.add("compact");
  document.getElementById("copName").textContent = cur.place;
  buildFloorButtons();
  setMessage(cur.place + "の中だよ。右のパネルで 行きたい階のボタンを ポチッと おしてね。★が いちばん上だよ");
  refreshPanel();
}
function hideMiniPrompt(){
  miniOffered = false;
  document.getElementById("miniPrompt").classList.remove("show");
}
function startExit(){
  hideMiniPrompt();
  mode = "exiting"; exitT = 0;
  copPanel.classList.remove("show");
  controlsEl.classList.remove("inside");
  msgEl.classList.remove("compact");
  hallPanel.classList.remove("show");
  cur.carFloor = 1; cur.hallDoor = 1; cur.lantern = 0;
  charX = cur.x; facing = 1; charScale = 0.68; charLift = 30; charAlpha = 0.9;
  ignoreAuto = true;
  setMessage(cur.place + "、たのしかったね！");
}
function updateExiting(dt){
  exitT += dt / 1.6;
  var t = clamp(exitT, 0, 1);
  if(t < 0.45){
    var k = t / 0.45;
    walking = true;
    charX = lerp(cur.x, cur.x + 96, k);
    charScale = lerp(0.68, 1, k); charLift = lerp(30, 0, k); charAlpha = lerp(0.9, 1, k);
    var ps2 = Math.floor(walkPhase / Math.PI);
    walkPhase += dt * 11;
    if(Math.floor(walkPhase / Math.PI) !== ps2) sndFootstep();
  } else {
    walking = false;
    charX = cur.x + 96; charScale = 1; charLift = 0; charAlpha = 1;
  }
  camX = lerp(camX, clamp(charX - W*0.38, 0, Math.max(0, worldW() - W)), Math.min(1, dt*5));
  if(exitT >= 1){
    bgCar = { e: cur, stage: "closing" };
    sndDoorMotor(false);
    nearElev = cur;
    hallPanel.classList.add("show");
    callBtn.classList.remove("lit"); callBtn.classList.add("ready");
    hallNote.textContent = "ポチッと おしてね";
    cur = null;
    mode = "walk";
    setMessage(scene === "alley"
      ? "ドアが しまったよ。あられと ぽんずと 遊んでいく？"
      : "ドアが しまって、エレベーターは 上へ もどっていくよ。電車で つぎの駅へ 行こうか、路線図で 選ぼうか");
    updateNear();
  }
}

/* ================= car operating panel ================= */
function buildFloorButtons(){
  floorsEl.innerHTML = "";
  var cols = cur.max <= 6 ? 2 : (cur.max <= 12 ? 3 : 4);
  var rows = Math.ceil(cur.max / cols);
  floorsEl.style.gridTemplateColumns = "repeat(" + cols + ", auto)";
  floorsEl.style.setProperty("--fbtn", cols === 2 ? "56px" : (cols === 3 ? "50px" : "42px"));
  for(var r = rows - 1; r >= 0; r--){
    for(var c = 0; c < cols; c++){
      var f = r * cols + c + 1;
      if(f > cur.max){ floorsEl.appendChild(document.createElement("span")); continue; }
      (function(floor){
        var b = document.createElement("button");
        b.className = "metal-btn floor"; b.dataset.floor = floor;
        b.innerHTML = floor + (floor === cur.max ? '<span class="star">★</span>' : "");
        b.setAttribute("aria-label", floor + "かいへ 行く");
        b.addEventListener("click", function(){ chooseFloor(floor, false); });
        floorsEl.appendChild(b);
      })(f);
    }
  }
}
function refreshPanel(){
  var btns = floorsEl.querySelectorAll(".floor");
  btns.forEach(function(b){
    var f = Number(b.dataset.floor);
    b.classList.toggle("lit", f === targetFloor);
    b.classList.toggle("now", f === curFloor && phase !== "moving");
    b.disabled = phase === "moving" || phase === "arriveOpening";
  });
  openBtn.disabled = phase === "moving" || phase === "arriveOpening";
  closeBtn.disabled = phase === "moving" || phase === "closing" || phase === "closedIdle";
  exitBtn.disabled = phase === "moving" || phase === "arriveOpening" || phase === "closing";
  exitBtn.innerHTML = curFloor === 1 ? "おりる" : "おりる<small>1かいへ もどるよ</small>";
}
function chooseFloor(f, viaExit){
  if(mode !== "inside") return;
  if(phase === "moving" || phase === "arriveOpening") return;
  audio(); sndButton(); setTimeout(sndRegister, 80);
  hideMiniPrompt();
  if(f === curFloor && phase !== "closedIdle"){
    setMessage("ここは " + f + "かいだよ。ほかの階のボタンを おしてね");
    return;
  }
  targetFloor = f;
  pendingExit = !!viaExit;
  exitTimer = -1;
  lampDir = f > curFloor ? 1 : -1;
  if(phase === "closedIdle"){
    beginMove();
  } else {
    phase = "preClose"; phaseT = 0; autoCloseT = -1;
    setMessage(f + "かいのボタンが 光ったよ。ドアが しまります");
  }
  refreshPanel();
}
function beginClose(){
  phase = "closing"; phaseT = 0; doorTarget = 0;
  sndDoorMotor(false);
  setMessage("ドアが しまります。ゆびを はさまないでね");
  speak("ドアが閉まります");
  refreshPanel();
}
function beginMove(){
  phase = "moving"; phaseT = 0;
  moveFrom = curFloor;
  var per = cur.kind === "fast" ? 0.34 : 0.8;
  moveDur = Math.max(0.9, Math.abs(targetFloor - curFloor) * per);
  lastBeepFloor = curFloor;
  motorStart(cur.kind === "fast" ? 0.03 : 0.022);
  setMessage(targetFloor + "かいへ " + (lampDir > 0 ? "のぼる" : "おりる") + "よ。電光表示を 見ててね");
  speak(lampDir > 0 ? "上へまいります" : "下へまいります");
  refreshPanel();
}
function arrive(){
  curFloor = targetFloor; dispFloor = curFloor;
  phase = "arriveOpening"; phaseT = 0; doorTarget = 1;
  motorStop(); sndChime(); sndDoorMotor(true);
  var isTop = curFloor === cur.max;
  var view = floorViewKind(cur, curFloor);
  if(curFloor > 1 && view === "dogs"){ sndBark(false); setTimeout(function(){ sndBark(true); }, 300); }
  if(isTop && !cur.alley && !visited[cur.station]){
    visited[cur.station] = true;
    var isSeibu = cur.line === "seibu";
    if(isSeibu) seibuStampCount++; else stampCount++;
    refreshHud(); burst(90); sndStamp();
    setMessage("ピンポーン！ " + curFloor + "かいです。" + VIEW_TEXT[view] +
      " ★" + station().name + "駅 スタンプ ゲット！（" +
      (isSeibu ? seibuStampCount + "/25" : stampCount + "/30") + "）");
    speak(curFloor + "階です。" + station().name + "駅のスタンプです");
    if(!isSeibu && stampCount === 30){
      setTimeout(function(){
        document.getElementById("complete").classList.remove("hidden");
        burst(180); sndFanfare();
      }, 1600);
    }
    if(isSeibu && seibuStampCount === 25){
      setTimeout(function(){
        burst(180); sndFanfare();
        setMessage("★ 西武池袋線 ぜんぶ制覇！ 椎名町から 飯能まで 25駅、ぜんぶ のぼれたよ！");
        speak("西武池袋線、全駅制覇です");
      }, 1600);
    }
  } else if(isTop && cur.alley){
    addHearts(3, W*0.35, H*0.4); burst(40);
    setMessage("ピンポーン！ 裏道の てっぺん " + curFloor + "かいです。" + VIEW_TEXT[view] + " ♥+3");
    speak(curFloor + "階です");
  } else if(isTop){
    setMessage("ピンポーン！ " + curFloor + "かいです。" + VIEW_TEXT[view]);
    speak(curFloor + "階です");
  } else if(curFloor === 1){
    setMessage("ピンポーン！ 1かいです。ドアが ひらきます");
    speak("1階です。ドアが開きます");
  } else {
    setMessage("ピンポーン！ " + curFloor + "かいです。" + VIEW_TEXT[view] +
      "（★いちばん上は " + cur.max + "かい）");
    speak(curFloor + "階です");
  }
  lampDir = 0;
  targetFloor = 0;
  refreshPanel();
}
function offerMiniGame(){
  if(curFloor <= 1 || pendingExit) return;
  miniOffered = true;
  document.getElementById("miniPlayBtn").textContent =
    curFloor + "かいの ミニゲーム あそぶ";
  document.getElementById("miniPrompt").classList.add("show");
}
function exitElevator(){
  if(mode !== "inside") return;
  hideMiniPrompt();
  if(curFloor === 1 && (phase === "choose" || phase === "opening" || phase === "preClose")){
    sndButton();
    targetFloor = 0;
    startExit();
  } else if(curFloor === 1 && phase === "closedIdle"){
    sndButton(); pendingExit = true;
    phase = "opening"; doorTarget = 1; sndDoorMotor(true);
    refreshPanel();
  } else if(curFloor !== 1){
    chooseFloor(1, true);
  }
}
function updateInside(dt){
  if(mini) return;               // mini game overlay pauses the cabin
  phaseT += dt;
  var prevDoor = doorOpen;
  doorOpen = clamp(doorOpen + (doorTarget > doorOpen ? dt/1.15 : -dt/1.15), 0, 1);
  if((prevDoor < 1 && doorOpen >= 1) || (prevDoor > 0 && doorOpen <= 0)) sndClunk();

  if(phase === "preClose"){
    if(phaseT >= 0.85) beginClose();
  } else if(phase === "closing"){
    if(doorOpen <= 0){
      if(targetFloor) beginMove();
      else { phase = "closedIdle"; setMessage("ドアが しまったよ。階のボタンか ◀▶あく を おしてね"); refreshPanel(); }
    }
  } else if(phase === "opening"){
    if(doorOpen >= 1){
      phase = "choose";
      if(pendingExit && curFloor === 1) exitTimer = 0.7;
      else if(targetFloor) autoCloseT = 1.6;
      refreshPanel();
    }
  } else if(phase === "moving"){
    var t = clamp(phaseT / moveDur, 0, 1);
    var ease = t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;
    dispFloor = lerp(moveFrom, targetFloor, ease);
    motorPitch(0.75 + Math.sin(Math.min(1, t) * Math.PI) * 0.55);
    var rf = Math.round(dispFloor);
    if(rf !== lastBeepFloor && rf !== targetFloor){ lastBeepFloor = rf; sndPassBeep(); }
    if(t >= 1) arrive();
  } else if(phase === "arriveOpening"){
    if(doorOpen >= 1){
      phase = "choose";
      targetFloor = 0;
      if(pendingExit && curFloor === 1) exitTimer = 1.0;
      else offerMiniGame();
      refreshPanel();
    }
  } else if(phase === "choose"){
    if(exitTimer > 0){
      exitTimer -= dt;
      if(exitTimer <= 0){ pendingExit = false; startExit(); return; }
    }
    if(autoCloseT > 0){
      autoCloseT -= dt;
      if(autoCloseT <= 0 && targetFloor) beginClose();
    }
  }
  cur.carFloor = dispFloor;
}

