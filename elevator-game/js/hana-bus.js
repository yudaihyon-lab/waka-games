"use strict";
/* ================= はなバス (保谷駅北口から ぐるっと) ================= */
var BUS_STOPS = ["保谷駅北口", "さくら公園前", "としょかん前",
                 "ちーちゃんち前", "保谷駅北口"];
var busBtn = document.getElementById("busBtn");
function sndBusChime(){ tone(1318, 0, 0.28, 0.13, "sine"); tone(1046, 0.22, 0.42, 0.13, "sine"); buzz(25); }
function startBus(){
  if(mode !== "walk") return;
  audio();
  clearAnnouncements();
  bus = { phase:"arrive", t:0, seg:0, speed:0, scroll:0,
          pressed:false, said:false, dogsSaid:false };
  mode = "bus";
  walking = false;
  hallPanel.classList.remove("show");
  controlsEl.classList.add("wait");
  cancelBtn.textContent = "スキップ";
  busBtn.classList.remove("hidden");
  busBtn.classList.remove("lit");
  charX = 215; facing = 1;
  var plat = "まもなく、はなバスが参ります。保谷駅北口発、行き先は、ちーちゃんち前、うちです。" +
             "お乗りになる方は、バスが止まってからお乗りください。";
  setMessage("♪ " + plat);
  announce(plat, "はなバス 保谷駅北口");
  noise(0, 2.2, 0.02, "bandpass", 300, 520);
}
function busTarget(){ return BUS_STOPS[bus.seg + 1]; }
function beginBusSegment(){
  bus.phase = "ride"; bus.t = 0; bus.pressed = false; bus.said = false;
  busBtn.classList.remove("lit");
  trainSoundStart();
}
function pressBusButton(){
  if(mode !== "bus" || !bus) return;
  audio();
  sndBusChime();
  if(bus.phase === "ride" && !bus.pressed){
    bus.pressed = true;
    busBtn.classList.add("lit");
    addHearts(1, W*0.62, H*0.42);
    setMessage("ピンポーン！ 降車ボタンが 押されました。つぎは " + busTarget() + " で 止まるよ ♥+1");
    announce("降車ボタンが押されました。次は、" + busTarget() + "です。", "はなバス 車内放送");
  } else if(bus.phase === "party"){
    [659,659,659,659,659,659,659,784,523,587,659].forEach(function(f,i){
      tone(f, i*0.17, 0.3, 0.11, "triangle");
    });
    addHearts(3, W*0.5, H*0.4); burst(60);
    sndBark(true);
    setMessage("ジングルベール♪ みんなで うたって おどろう！ ♥+3");
  } else if(bus.phase === "ride"){
    setMessage("ピンポーン！ もう 押してあるよ。つぎは " + busTarget() + " だよ");
  } else {
    setMessage("ピンポーン！ バスが 走り出したら、降りるバス停の 前で 押してね");
  }
}
function finishBus(){
  if(!bus) return;
  bus = null;
  trainSoundStop();
  clearAnnouncements();
  busBtn.classList.add("hidden");
  controlsEl.classList.remove("wait");
  mode = "walk"; scene = "street";
  charX = 310; facing = 1; nearElev = null; ignoreAuto = false;
  camX = clamp(charX - W*0.38, 0, Math.max(0, STREET_W - W));
  refreshHud();
  setMessage("保谷駅北口に もどったよ。はなバス、たのしかったね！" +
    "また 乗りたくなったら バス乗り場で ポチッと してね");
  updateNear();
}
function updateBus(dt){
  if(!bus) return;
  bus.t += dt;
  if(bus.phase === "arrive"){
    bus.speed = clamp(1 - bus.t / 2.6, 0, 1);
    if(bus.t > 2.6){
      bus.phase = "doors"; bus.t = 0;
      sndDoorHiss();
      setMessage("プシュー。ドアが開きます。はなバスに のろう！");
    }
  } else if(bus.phase === "doors"){
    bus.speed = 0;
    if(bus.t > 2.4){
      sndDoorHiss(); sndBusChime();
      var dep = "発車します。次は、" + busTarget() + "、" + busTarget() +
        "です。お降りの方は、ボタンを押してください。";
      setMessage("♪ " + dep);
      announce(dep, "はなバス 車内放送");
      beginBusSegment();
    }
  } else if(bus.phase === "ride"){
    var p = clamp(bus.t / 4.4, 0, 1);
    bus.speed = Math.pow(Math.sin(Math.PI * clamp(p, 0.02, 0.98)), 0.7);
    bus.scroll += bus.speed * dt * 520;
    trainSoundSpeed(bus.speed * 0.45);
    if(!bus.said && p > 0.55){
      bus.said = true;
      setMessage("♪ まもなく、" + busTarget() + "、" + busTarget() + "です。" +
        (bus.pressed ? "降車ボタンが 押されています。" : "降りる人は ピンポンボタンを 押してね！"));
      showLcd("はなバス 車内放送", "まもなく、" + busTarget() + "です。");
    }
    if(p >= 1){
      trainSoundSpeed(0);
      sndDoorHiss();
      var isFinal = bus.seg >= BUS_STOPS.length - 2;
      if(isFinal){
        bus.phase = "dest"; bus.t = 0;
        setMessage("♪ 保谷駅北口、保谷駅北口です。終点です。ご乗車ありがとうございました。ドアが開きます");
        announce("保谷駅北口、保谷駅北口です。終点です。ご乗車ありがとうございました。",
                 "はなバス 車内放送");
      } else {
        var nm = busTarget();
        if(nm.indexOf("ちーちゃん") >= 0 && !bus.dogsSaid){
          bus.dogsSaid = true;
          bus.phase = "party"; bus.t = 0;
          setMessage("♪ ちーちゃんち前、ちーちゃんち前です。うちに 着いたよ！" +
            "中では あられと ぽんず、こはる、のんちゃん、ちーちゃん、ママ、" +
            "じーじ、ばーば、ひょんが クリスマスパーティを してるよ！");
          announce("ちーちゃんち前、ちーちゃんち前です。" +
            "みんなでクリスマスパーティをしています。", "はなバス 車内放送");
          sndBark(false); setTimeout(function(){ sndBark(true); }, 300);
          setTimeout(function(){ sndBark(false); }, 600);
          sndFanfare();
          addHearts(8, W*0.5, H*0.45); burst(110);
        } else {
          bus.phase = "stop"; bus.t = 0;
          setMessage("♪ " + nm + "、" + nm + "です。ドアが開きます");
          showLcd("はなバス 車内放送", nm + "、" + nm + "です。");
        }
      }
    }
  } else if(bus.phase === "party"){
    bus.speed = 0;
    if(bus.t > 11){
      bus.phase = "stop"; bus.t = 0;
      setMessage("クリスマスパーティ、たのしかったね！ はなバスに もどろう");
    }
  } else if(bus.phase === "stop"){
    bus.speed = 0;
    if(bus.t > 2.6){
      sndDoorHiss(); sndBusChime();
      bus.seg++;
      var dep2 = "発車します。次は、" + busTarget() + "、" + busTarget() +
        "です。お降りの方は、ボタンを押してください。";
      setMessage("♪ " + dep2);
      announce(dep2, "はなバス 車内放送");
      beginBusSegment();
    }
  } else if(bus.phase === "dest"){
    bus.speed = 0;
    var speechDone = !speakingNow && speechQ.length === 0;
    if((bus.t > 3.2 && speechDone) || bus.t > 7.5) finishBus();
  }
}
function drawBus(x, gy, s, doorAmt){
  // pink community bus, side view; gy = road surface
  var w = 560*s, h = 190*s, top = gy - h - 26*s;
  ctx.fillStyle = "rgba(60,40,55,.25)";
  ctx.beginPath(); ctx.ellipse(x + w/2, gy + 6*s, w*0.48, 13*s, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#fff5f9"; rr(x, top, w, h, 42*s); ctx.fill();
  ctx.strokeStyle = "rgba(180,90,130,.55)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#f7a8c4"; rr(x, top + h*0.58, w, h*0.42, 42*s); ctx.fill();
  ctx.fillRect(x, top + h*0.58, w, h*0.2);
  ctx.fillStyle = "#e65c9e"; ctx.fillRect(x, top + h*0.55, w, 7*s);
  // flowers along the side
  for(var fi=0; fi<6; fi++){
    var fx = x + (60 + fi*82)*s, fy = top + h*0.82 + Math.sin(fi*2.1)*8*s;
    for(var pt=0; pt<5; pt++){
      var pa = pt/5*Math.PI*2;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(fx + Math.cos(pa)*9*s, fy + Math.sin(pa)*9*s, 8*s, 0, Math.PI*2); ctx.fill();
    }
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath(); ctx.arc(fx, fy, 6*s, 0, Math.PI*2); ctx.fill();
  }
  // windows
  ctx.fillStyle = "#bfe6f7";
  for(var wi=0; wi<4; wi++){
    rr(x + (36 + wi*96)*s, top + 26*s, 80*s, 66*s, 14*s); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.fillRect(x + (46 + wi*96)*s, top + 32*s, 16*s, 54*s);
    ctx.fillStyle = "#bfe6f7";
  }
  // destination display + name
  ctx.fillStyle = "#14181c"; rr(x + w*0.36, top + 8*s, w*0.30, 30*s, 7*s); ctx.fill();
  ctx.fillStyle = "#ffb3d1"; ctx.font = "800 " + Math.round(19*s) + "px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("はなバス", x + w*0.51, top + 24*s);
  ctx.fillStyle = "#c93a7d"; ctx.font = "800 " + Math.round(30*s) + "px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText("はなバス", x + w*0.34, top + h*0.70);
  // front door (right side)
  var dx = x + w - 92*s, dw = 72*s, dy = top + 22*s, dh = h - 30*s;
  ctx.fillStyle = "#5a3a4a"; rr(dx-4, dy-4, dw+8, dh+4, 10*s); ctx.fill();
  ctx.fillStyle = "#fff3da"; ctx.fillRect(dx, dy, dw, dh);
  var op = dw/2 * doorAmt;
  ctx.fillStyle = "#f7a8c4";
  ctx.fillRect(dx - op, dy, dw/2, dh);
  ctx.fillRect(dx + dw/2 + op, dy, dw/2, dh);
  ctx.fillStyle = "#bfe6f7";
  rr(dx + 8*s - op, dy + 10*s, dw/2 - 16*s, dh*0.42, 6*s); ctx.fill();
  rr(dx + dw/2 + 8*s + op, dy + 10*s, dw/2 - 16*s, dh*0.42, 6*s); ctx.fill();
  // headlight + bumper
  ctx.fillStyle = "#fff6c9";
  ctx.beginPath(); ctx.arc(x + w - 16*s, top + h*0.62, 11*s, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#8a6a7a"; rr(x + w - 26*s, gy - 34*s, 30*s, 20*s, 8*s); ctx.fill();
  rr(x - 4*s, gy - 34*s, 24*s, 20*s, 8*s); ctx.fill();
  // wheels (spin with scroll)
  [x + 105*s, x + w - 125*s].forEach(function(wx){
    ctx.fillStyle = "#2c343b";
    ctx.beginPath(); ctx.arc(wx, gy - 16*s, 34*s, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#d7dee2";
    ctx.beginPath(); ctx.arc(wx, gy - 16*s, 17*s, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#8d9aa2"; ctx.lineWidth = 4*s;
    for(var sp2=0; sp2<3; sp2++){
      var ang = bus.scroll*0.02 + sp2*Math.PI/3;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(ang)*15*s, gy - 16*s - Math.sin(ang)*15*s);
      ctx.lineTo(wx + Math.cos(ang)*15*s, gy - 16*s + Math.sin(ang)*15*s);
      ctx.stroke();
    }
  });
  // character face in a window while riding
  if(bus.phase === "ride" || bus.phase === "stop"){
    var fxp = x + 36*s + 96*s + 40*s, fyp = top + 62*s;
    ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(fxp, fyp, 20*s, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#2e9be6"; ctx.beginPath(); ctx.arc(fxp, fyp - 5*s, 21*s, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(fxp + 8*s, fyp + 2*s, 3*s, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#b35c2e"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(fxp + 7*s, fyp + 9*s, 6*s, 0.15*Math.PI, 0.75*Math.PI); ctx.stroke();
  }
}
