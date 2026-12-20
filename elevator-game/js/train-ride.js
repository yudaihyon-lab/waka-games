"use strict";
/* ================= train ride (リアルな車内放送) ================= */
function stopsBetween(from, to, dir){
  var n = 0, i = from;
  while(i !== to && n < 30){ i = (i + dir + 30) % 30; n++; }
  return n;
}
function dirName(dir){ return dir > 0 ? "外回り" : "内回り"; }
function doorSide(dir){ return dir > 0 ? "左側" : "右側"; }
function hubDirectionText(fromIdx, dir){
  var found = [], i = fromIdx;
  for(var k=0;k<30 && found.length<2;k++){
    i = (i + dir + 30) % 30;
    if(HUBS.indexOf(i) >= 0) found.push(STATIONS[i].name);
  }
  return found.join("・") + "方面";
}
function transferAnnounce(idx){
  var t = (train && train.line === "seibu" ? SEIBU_TRANSFERS : TRANSFERS)[idx];
  return t ? t + "は、お乗り換えです。" : "";
}
function trainDoorSide(targetIdx){
  if(train.line === "seibu"){
    var out = SEIBU_DOOR_OUT[targetIdx];
    return train.dir > 0 ? out : (out === "右側" ? "左側" : "右側");
  }
  return doorSide(train.dir);
}
function beginTrainRide(t, platformText, destName){
  train = t;
  mode = "train";
  walking = false;
  hallPanel.classList.remove("show");
  controlsEl.classList.add("wait");
  cancelBtn.textContent = t.line === "seibu" ? "ここで おりる" : "スキップ";
  charX = 380; facing = 1;
  setMessage("♪ " + platformText + "（" + destName + "まで " + t.stops + "駅）");
  announce(platformText, t.list[t.from].name + "駅 ホーム放送");
  sndApproachTrain();
}
function startTrain(destIdx){
  if(mode !== "walk" || destIdx === stationIdx) return;
  audio();
  clearAnnouncements();
  var stops = stopsBetween(stationIdx, destIdx, direction);
  var itinerary = [stationIdx];
  var i = stationIdx;
  while(i !== destIdx){ i = (i + direction + 30) % 30; itinerary.push(i); }
  var segDur = stops <= 1 ? 6.2 : stops <= 5 ? 5.0 : stops <= 8 ? 3.4
             : Math.max(1.35, 16 / stops);
  var plat = "まもなく、山手線" + dirName(direction) + "、" +
    hubDirectionText(stationIdx, direction) +
    "行きが参ります。黄色い線の内側までお下がりください。電車が参ります。ご注意ください。";
  beginTrainRide({ line:"yamanote", list:STATIONS, romaji:ROMAJI,
            from:stationIdx, to:destIdx, phase:"arrive", t:0, stops:stops,
            dir:direction, itinerary:itinerary, seg:0, segDur:segDur,
            dwell: stops <= 5 ? 1.6 : stops <= 8 ? 1.1 : 0,
            cur:stationIdx, speed:0, scroll:0, jointAcc:0,
            depSaid:false, appSaid:false, melodySaid:false, brakeSaid:false },
            plat, STATIONS[destIdx].name);
}
/* 西武池袋線: 池袋 <-> 保谷 (途中駅で「ここで おりる」もできる) */
function startSeibu(destIdx){
  if(mode !== "walk") return;
  var from = line === "seibu" ? seibuIdx : 0;
  if(destIdx === from) return;
  audio();
  clearAnnouncements();
  var dir = destIdx > from ? 1 : -1;
  var itinerary = [from];
  var i = from;
  while(i !== destIdx){ i += dir; itinerary.push(i); }
  var stops = itinerary.length - 1;
  var plat = dir > 0
    ? "まもなく、1番線に、各駅停車、飯能行きが参ります。黄色い線の内側でお待ちください。電車が参ります。ご注意ください。"
    : "まもなく、各駅停車、池袋行きが参ります。黄色い線の内側でお待ちください。電車が参ります。ご注意ください。";
  beginTrainRide({ line:"seibu", list:SEIBU, romaji:SEIBU_ROMAJI,
            from:from, to:destIdx, phase:"arrive", t:0, stops:stops,
            dir:dir, itinerary:itinerary, seg:0,
            segDur: stops <= 1 ? 5.4 : stops <= 11 ? 2.9 : 2.2,
            dwell: stops <= 1 ? 0 : stops <= 11 ? 1.4 : 1.1, curDwell: 1.1,
            cur:from, speed:0, scroll:0, jointAcc:0,
            depSaid:false, appSaid:false, melodySaid:false, brakeSaid:false },
            plat, SEIBU[destIdx].name);
}
function trainTarget(){ return train.itinerary[train.seg + 1]; }
function beginSegment(){
  train.phase = "ride"; train.t = 0;
  train.depSaid = false; train.appSaid = false; train.brakeSaid = false;
  train.cur = train.itinerary[train.seg];
  trainSoundStart();
}
function arriveAtStation(idx, isFinal){
  train.cur = idx;
  trainSoundSpeed(0);
  sndBrakeHiss(); sndDoorHiss();
  setTimeout(sndTrainDoor, 250);
  playMelody(train.list[idx].seed, train.list[idx].name);
  var head = (train.line === "seibu" ? "西武池袋線" : "山手線") + " 車内放送";
  if(isFinal){
    train.phase = "dest"; train.t = 0;
    var st = train.list[idx];
    setMessage("♪ " + st.name + "、" + st.name + "です。お出口は" + trainDoorSide(idx) +
      "です。" + transferAnnounce(idx) + "ドアが開きます");
    var fin = st.name + "、" + st.name + "です。ご乗車ありがとうございました。";
    if(train.line === "seibu" && idx === 11)
      fin += "はなバス乗り場は、北口です。";
    if(train.line === "seibu" && idx === 25)
      fin += "終点、飯能です。西武秩父線はお乗り換えです。";
    if(train.line === "seibu" && idx === 0)
      fin += "山手線、東武東上線、丸ノ内線、有楽町線、副都心線はお乗り換えです。";
    announce(fin, head);
  } else {
    train.phase = "stop"; train.t = 0; train.melodySaid = false;
    train.curDwell = (train.line === "seibu" && idx === 11) ? 3.2 : train.dwell;
    var txt = train.list[idx].name + "、" + train.list[idx].name +
      "です。お出口は" + trainDoorSide(idx) + "です。" + transferAnnounce(idx);
    if(train.line === "seibu" && idx === 11 && train.dir > 0)
      txt += "はなバスに乗る人は、「ここで おりる」を押してね。";
    setMessage("♪ " + txt);
    showLcd(head, txt);
  }
}
function finishTrain(){
  if(!train) return;
  var wasSeibu = train.line === "seibu";
  var dest = train.to;
  train = null;
  trainSoundStop();
  clearAnnouncements();
  scene = "street";
  mode = "walk";
  charX = 520; facing = 1; nearElev = null; ignoreAuto = false;
  camX = clamp(charX - W*0.38, 0, Math.max(0, STREET_W - W));
  controlsEl.classList.remove("wait");
  if(wasSeibu && dest > 0){
    line = "seibu"; seibuIdx = dest;
    refreshHud();
    if(dest === 11){
      setMessage("保谷駅に 着いたよ！ ここから はなバスで ちーちゃんち（うち）へ 行けるよ。" +
        "左の方に はなバス乗り場（保谷駅北口）が あるよ。エレベーターは 右の方だよ");
      speak("保谷駅に着きました。はなバス乗り場は北口です");
    } else if(dest === 25){
      setMessage("飯能駅に 着いたよ！ 終点だよ。ムーミンバレーパーク方面の 駅だね。" +
        "エレベーターは 右の方、かいさつから 池袋方面へ もどれるよ");
      speak("飯能駅に着きました。終点です");
    } else {
      setMessage(SEIBU[dest].name + "駅に 着いたよ！" + SEIBU[dest].sign +
        "。エレベーターは 右の方、かいさつから 飯能方面・池袋方面へも 行けるよ");
    }
  } else {
    line = "yamanote";
    stationIdx = wasSeibu ? 12 : dest;
    seibuIdx = 0;
    refreshHud();
    if(wasSeibu){
      setMessage("池袋駅に もどったよ！ 山手線にも 乗れるし、西武池袋線で 保谷や 飯能へも 行けるよ");
    } else {
      setMessage(STATIONS[stationIdx].name + "駅に 着いたよ！" + STATIONS[stationIdx].sign +
        "。エレベーターは 右の方だよ" +
        (visited[STATIONS[stationIdx].elev.station] ? "（★済み）" : "") +
        (stationIdx === 12 ? " 左の方で 西武池袋線に のりかえできるよ！" : ""));
    }
  }
  updateNear();
}
function getOffTrain(){
  // 西武池袋線: 途中駅で降りる (走行中なら次の駅で)
  if(!train) return;
  sndButton();
  if(train.phase === "arrive" || train.phase === "doors") train.to = train.from;
  else if(train.phase === "ride") train.to = trainTarget();
  else train.to = train.cur;
  finishTrain();
}
function updateTrain(dt){
  if(!train) return;
  train.t += dt;
  var detailed = train.line === "seibu" ? true : train.stops <= 8;
  var head = (train.line === "seibu" ? "西武池袋線" : "山手線") + " 車内放送";
  if(train.phase === "arrive"){
    train.speed = clamp(1 - train.t / 3.0, 0, 1);
    if(train.t > 2.1 && !train.brakeSaid){
      train.brakeSaid = true; sndBrakeSqueal(); sndBrakeHiss();
    }
    if(train.t > 3.0){
      train.phase = "doors"; train.t = 0; train.melodySaid = false;
      sndDoorHiss(); setTimeout(sndTrainDoor, 300);
      setMessage("ドアが開きます。" + train.list[train.from].name + "駅の 駅メロが 鳴るよ ♪");
    }
  } else if(train.phase === "doors"){
    if(train.t > 1.15 && !train.melodySaid){
      train.melodySaid = true;
      playMelody(train.list[train.from].seed, train.list[train.from].name);   // 発車メロディ
    }
    if(train.t > 3.1){
      sndTrainDoor(); sndDoorHiss();   // ドア閉チャイム + エア音
      setMessage("ドアが閉まります。ご注意ください。");
      beginSegment();
    }
  } else if(train.phase === "ride"){
    var p = clamp(train.t / train.segDur, 0, 1);
    // accel -> cruise -> brake speed profile
    train.speed = Math.pow(Math.sin(Math.PI * clamp(p, 0.02, 0.98)), 0.65);
    train.scroll += train.speed * dt * 640;
    trainSoundSpeed(train.speed);
    // ガタンゴトン: rail joints, faster as speed rises
    train.jointAcc += train.speed * dt;
    if(train.jointAcc > 0.52 && train.speed > 0.18){
      train.jointAcc = 0;
      sndJointClick(0.028 + train.speed * 0.05);
    }
    var target = trainTarget();
    var isFinal = train.seg >= train.stops - 1;
    if(!train.depSaid && train.t > 0.35){
      train.depSaid = true;
      if(detailed || train.seg === 0){
        var dep = "次は" + train.list[target].name + "、" + train.list[target].name +
          "です。お出口は" + trainDoorSide(target) + "です。";
        if(train.line === "seibu" && train.seg === 0)
          dep = "この電車は、各駅停車、" + (train.dir > 0 ? "飯能" : "池袋") + "行きです。" + dep;
        setMessage("♪ " + dep + (train.stops > 1
          ? "（" + train.list[train.to].name + "まで あと" + (train.stops - train.seg) + "駅）" : ""));
        announce(dep, head,
          train.seg === 0 ? "The next station is " + train.romaji[target] + "." : null);
      }
    }
    if(!train.appSaid && p > 0.44){
      train.appSaid = true;
      if(detailed || isFinal){
        var app = "まもなく" + train.list[target].name + "、" + train.list[target].name +
          "。お出口は" + trainDoorSide(target) + "です。" + transferAnnounce(target);
        setMessage("♪ " + app);
        // 西武線は最終駅と保谷の接近放送だけ声で (駅間が短いため)
        if(train.line !== "seibu" || isFinal || target === 11)
          announce(app, head,
            isFinal ? "Arriving at " + train.romaji[target] + ". The doors on the " +
              (trainDoorSide(target) === "右側" ? "right" : "left") + " side will open." : null);
        else showLcd(head, app);
      }
    }
    if(p > 0.86 && !train.brakeSaid){
      train.brakeSaid = true;
      if(detailed || isFinal) sndBrakeSqueal();
    }
    if(p >= 1){
      if(isFinal){
        arriveAtStation(target, true);
      } else if(train.dwell > 0){
        arriveAtStation(target, false);
      } else {
        // long jump: pass through quickly, name on LCD
        train.seg++;
        showLcd(head, train.list[target].name + "です。次は" +
          train.list[trainTarget()].name + "です。");
        hideLcd(1800);
        beginSegment();
      }
    }
  } else if(train.phase === "stop"){
    train.speed = 0;
    if(train.t > (train.curDwell || train.dwell)){
      sndTrainDoor(); sndDoorHiss();
      train.seg++;
      beginSegment();
    }
  } else if(train.phase === "dest"){
    train.speed = 0;
    var speechDone = !speakingNow && speechQ.length === 0;
    if((train.t > 3.4 && speechDone) || train.t > 8) finishTrain();
  }
}
function drawTrainInterior(){
  var st=train.list[trainTarget()]||train.list[train.cur],d=st.district, color=train.line==="seibu"?"#4a8eb3":"#759c51";
  var bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#e4e9dd");bg.addColorStop(.62,"#f6efda");bg.addColorStop(1,"#b7b4a3");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  var winX=W*.07,winY=H*.20,winW=W*.86,winH=H*.42;
  ctx.save();rr(winX,winY,winW,winH,18);ctx.clip();
  ctx.fillStyle="#a1c3d2";ctx.fillRect(winX,winY,winW,winH);
  var im=travelArt[st.art];if(!im||!im.complete||!im.naturalWidth)im=travelArt.city;
  if(im&&im.complete&&im.naturalWidth){var iw=Math.max(winW,winH*im.naturalWidth/im.naturalHeight),scroll=train.scroll*.42,index=Math.floor(scroll/iw),off=scroll%iw;
    for(var k=-1;k<=2;k++){ctx.save();ctx.translate(winX+k*iw-off,winY);if(Math.abs(k+index)%2){ctx.translate(iw,0);ctx.scale(-1,1);}ctx.drawImage(im,0,0,iw+1,winH);ctx.restore();}
  }
  ctx.fillStyle="rgba(245,250,246,.15)";ctx.fillRect(winX,winY,winW,winH);
  ctx.fillStyle="rgba(255,255,255,.16)";ctx.beginPath();ctx.moveTo(winX+10,winY);ctx.lineTo(winX+80,winY);ctx.lineTo(winX+winW*.48,winY+winH);ctx.lineTo(winX+winW*.40,winY+winH);ctx.closePath();ctx.fill();
  ctx.restore();ctx.strokeStyle="#6a7673";ctx.lineWidth=9;rr(winX,winY,winW,winH,18);ctx.stroke();
  ctx.fillStyle="#697974";ctx.fillRect(W*.50-4,winY,8,winH);
  ctx.fillStyle="#d0d4c6";ctx.fillRect(0,H*.64,W,H*.36);
  // seats, rail, straps and soft specular seams
  ctx.fillStyle=color;rr(W*.08,H*.67,W*.84,H*.22,15);ctx.fill();
  var sw=W*.84/6;ctx.strokeStyle="rgba(0,0,0,.18)";ctx.lineWidth=2;
  for(var i=1;i<6;i++){ctx.beginPath();ctx.moveTo(W*.08+i*sw,H*.68);ctx.lineTo(W*.08+i*sw,H*.87);ctx.stroke();}
  ctx.fillStyle="#a2a6a0";rr(W*.07,H*.88,W*.86,H*.045,5);ctx.fill();
  ctx.strokeStyle="#a3aaa5";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(W*.04,H*.12);ctx.lineTo(W*.96,H*.12);ctx.stroke();
  for(var n=0;n<5;n++){var xx=W*(.13+n*.185),sway=Math.sin(timeNow*4+n)*2*train.speed;
    ctx.strokeStyle="#aaa79d";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(xx,H*.12);ctx.lineTo(xx+sway,H*.16);ctx.stroke();
    ctx.strokeStyle="#faf4df";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(xx+sway,H*.16);ctx.lineTo(xx+sway-9,H*.195);ctx.lineTo(xx+sway+9,H*.195);ctx.closePath();ctx.stroke();
  }
  var panelW=Math.min(390,W*.74),panelX=(W-panelW)/2;ctx.fillStyle="#243035";rr(panelX,H*.025,panelW,H*.09,8);ctx.fill();
  ctx.fillStyle="#d3eb9a";ctx.font="800 "+Math.min(23,W*.045)+"px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("つぎは　"+st.name,W/2,H*.07);
  drawChar(W*.27,H*.92,clamp(H/600,.6,.95),{still:true,face:1});
}
function drawTrainScene(){
  if(train.phase==="ride"){drawTrainInterior();return;}
  var gy = groundY();
  var lineColor = train.line === "seibu" ? "#0072bc" : "#80c241";
  var lineName = train.line === "seibu" ? "西武池袋線" : "山手線";
  // platform
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#a8d8f2"); g.addColorStop(1,"#eaf9ff");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = "rgba(255,255,255,.9)"; cloud(120, 52, 0.8); cloud(W*0.6, 40, 0.6);
  // station sign hanging
  var stName = (train.phase === "dest" || train.phase === "stop") ? train.list[train.cur] : train.list[train.from];
  ctx.fillStyle = "#5a6a75"; ctx.fillRect(W/2-3, 0, 6, 44);
  ctx.fillStyle = "#fff"; rr(W/2-170, 44, 340, 62, 12); ctx.fill();
  ctx.strokeStyle = "#333"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = lineColor; ctx.fillRect(W/2-170, 44, 340, 13);
  ctx.fillStyle = lineColor; rr(W/2-158, 64, 56, 34, 8); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 19px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(stName.jy, W/2-130, 82);
  ctx.fillStyle = "#173a4d"; ctx.font = "800 36px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText(stName.name, W/2+24, 82);
  ctx.font = "700 15px 'M PLUS Rounded 1c',sans-serif"; ctx.fillStyle = "#5a7a8c";
  var prevName, nextName;
  if(train.line === "seibu"){
    var pi = stName.idx - train.dir, ni = stName.idx + train.dir;
    prevName = pi >= 0 && pi < SEIBU.length ? SEIBU[pi].name : "—";
    nextName = ni >= 0 && ni < SEIBU.length ? SEIBU[ni].name : "終点";
  } else {
    prevName = STATIONS[(stName.idx - train.dir + 30) % 30].name;
    nextName = STATIONS[(stName.idx + train.dir + 30) % 30].name;
  }
  ctx.fillText(prevName + "  ◀   ▶  " + nextName, W/2+24, 128);
  // backdrop buildings + platform roof
  for(var bj=0;bj<6;bj++){
    var bbx = bj*(W/5) - 40, bbh = 150 + ((bj*67)%120);
    ctx.fillStyle = bj%2 ? "rgba(150,195,220,.45)" : "rgba(170,210,232,.45)";
    ctx.fillRect(bbx, gy-bbh, W/5-24, bbh);
    ctx.fillStyle = "rgba(255,255,255,.45)";
    for(var bwy=gy-bbh+16; bwy<gy-24; bwy+=30)
      for(var bwx=bbx+12; bwx<bbx+W/5-48; bwx+=32) ctx.fillRect(bwx, bwy, 17, 15);
  }
  ctx.fillStyle = "rgba(90,110,125,.85)";
  ctx.fillRect(0, 144, W, 10);
  for(var pp=30; pp<W; pp+=Math.max(120,W/3)) ctx.fillRect(pp, 144, 12, gy-144);
  // scrolling city during ride
  if(train.phase === "ride"){
    for(var j=0;j<10;j++){
      var bx = ((j*300 - train.scroll) % (W+420) + W+420) % (W+420) - 210;
      var bh = 110 + ((j*71) % 140);
      ctx.fillStyle = j%2 ? "rgba(150,195,220,.55)" : "rgba(170,210,232,.55)";
      ctx.fillRect(bx, gy-bh, 150, bh);
      ctx.fillStyle = "rgba(255,255,255,.5)";
      for(var wy=gy-bh+14; wy<gy-20; wy+=28)
        for(var wx=bx+14; wx<bx+128; wx+=32) ctx.fillRect(wx, wy, 17, 15);
    }
    // 車内表示器: next station
    ctx.fillStyle = "#14181c";
    rr(W/2-170, 150, 340, 46, 10); ctx.fill();
    ctx.strokeStyle = lineColor; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = train.line === "seibu" ? "#7ac6f2" : "#9fe870";
    ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("つぎは", W/2-118, 174);
    ctx.fillStyle = "#ffffff"; ctx.font = "800 27px 'M PLUS Rounded 1c',sans-serif";
    ctx.fillText(train.list[trainTarget()].name, W/2+16, 174);
    ctx.fillStyle = "#ffb020"; ctx.font = "800 14px 'M PLUS Rounded 1c',sans-serif";
    ctx.fillText(train.romaji[trainTarget()], W/2+118, 174);
  }
  // train position by phase
  var carW = Math.min(640, W*0.96), s = carW/520;
  var tx, doorAmt = 0;
  if(train.phase === "arrive"){
    var k = clamp(train.t/3.0, 0, 1), e = 1-Math.pow(1-k,3);
    tx = lerp(W + 60, W/2 - carW/2, e);
  } else if(train.phase === "doors"){
    tx = W/2 - carW/2;
    doorAmt = clamp(train.t/0.9, 0, 1) * (train.t > 2.6 ? clamp((3.1-train.t)/0.5,0,1) : 1);
  } else if(train.phase === "ride"){
    tx = W/2 - carW/2 + Math.sin(timeNow*9)*1.6*train.speed;
    doorAmt = 0;
  } else if(train.phase === "stop"){
    tx = W/2 - carW/2;
    doorAmt = clamp(train.t/0.7, 0, 1) * (train.t > (train.curDwell||train.dwell)-0.45 ? clamp(((train.curDwell||train.dwell)-train.t)/0.45,0,1) : 1);
  } else {
    tx = W/2 - carW/2;
    doorAmt = clamp(train.t/0.9, 0, 1);
  }
  var railY = gy + 6;
  ctx.fillStyle = "#8a9aa4"; ctx.fillRect(0, railY+8, W, 8);
  ctx.fillStyle = "#5a6a75";
  for(var rx = -(train.scroll % 64); rx < W; rx += 64)
    ctx.fillRect(rx, railY+16, 34, 7);
  drawTrainCar(tx, railY, s, doorAmt, true, lineColor, lineName);
  // platform floor + yellow line
  ctx.fillStyle = "#cfd8dd"; ctx.fillRect(0, gy+34, W, H-gy-34);
  ctx.fillStyle = "#f2c94c"; ctx.fillRect(0, gy+40, W, 8);
  ctx.fillStyle = "rgba(160,110,0,.5)";
  for(var dx2=10; dx2<W; dx2+=26){ ctx.beginPath(); ctx.arc(dx2, gy+44, 2.6, 0, Math.PI*2); ctx.fill(); }
  // character waits, then is inside (silhouette in window)
  if(train.phase === "arrive" || train.phase === "doors"){
    drawChar(W/2 - carW*0.28, gy + 66, clamp(H/560,0.8,1.05), { still:true, face:1 });
  } else if(train.phase === "dest" && train.t > 1.2){
    drawChar(W/2 - carW*0.28, gy + 66, clamp(H/560,0.8,1.05), { still:true, face:1 });
  } else {
    // face in the window
    var wxp = tx + carW*0.30, wyp = railY - 118*s + 118*s*0.30;
    ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(wxp, wyp, 17*s+6, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#2e9be6"; ctx.beginPath(); ctx.arc(wxp, wyp-4, 18*s+6, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(wxp+7, wyp+2, 2.6, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#b35c2e"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(wxp+6, wyp+8, 5.5, 0.15*Math.PI, 0.75*Math.PI); ctx.stroke();
  }
  // melody notes floating
  if(train.phase === "doors" || train.phase === "dest" || train.phase === "stop"){
    ctx.fillStyle = lineColor; ctx.font = "800 30px sans-serif"; ctx.textAlign = "center";
    for(var ni=0; ni<5; ni++){
      var nx = W*0.2 + ni*W*0.15, ny = 150 + Math.sin(timeNow*3 + ni*1.4)*16;
      ctx.globalAlpha = 0.55 + 0.45*Math.sin(timeNow*3 + ni);
      ctx.fillText("♪", nx, ny);
    }
    ctx.globalAlpha = 1;
  }
}

