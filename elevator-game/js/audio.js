"use strict";
/* ================= audio ================= */
var AC = null, noiseBuf = null;
function audio(){
  if(!AC){
    try{
      AC = new (window.AudioContext || window.webkitAudioContext)();
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for(var i=0;i<d.length;i++) d[i] = Math.random()*2-1;
    }catch(e){}
  }
  if(AC && AC.state === "suspended") { try{ var resumed=AC.resume(); if(resumed && resumed.catch)resumed.catch(function(){}); }catch(e){} }
  return AC;
}
function tone(freq, t0, dur, vol, type, glideTo){
  if(!soundOn) return;
  var ac = audio(); if(!ac) return;
  var o = ac.createOscillator(), g = ac.createGain();
  o.type = type || "sine";
  var s = ac.currentTime + t0;
  o.frequency.setValueAtTime(freq, s);
  if(glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, s + dur);
  g.gain.setValueAtTime(0, s);
  g.gain.linearRampToValueAtTime(vol, s + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(s); o.stop(s + dur + 0.05);
}
function noise(t0, dur, vol, filterType, f0, f1){
  if(!soundOn) return;
  var ac = audio(); if(!ac || !noiseBuf) return;
  var src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  var flt = ac.createBiquadFilter(); flt.type = filterType; flt.Q.value = 1.1;
  var g = ac.createGain();
  var s = ac.currentTime + t0;
  flt.frequency.setValueAtTime(f0, s);
  if(f1) flt.frequency.exponentialRampToValueAtTime(f1, s + dur);
  g.gain.setValueAtTime(0, s);
  g.gain.linearRampToValueAtTime(vol, s + 0.03);
  g.gain.linearRampToValueAtTime(0.0001, s + Math.max(.031,dur));
  src.connect(flt); flt.connect(g); g.connect(ac.destination);
  src.start(s); src.stop(s + dur + 0.05);
}
function sndButton(){
  noise(0, 0.045, 0.20, "highpass", 1800);
  tone(1500, 0, 0.035, 0.05, "square");
  noise(0.055, 0.03, 0.10, "highpass", 2400);
  buzz(12);
}
function sndRegister(){ tone(1568, 0, 0.11, 0.09); }
function sndPassBeep(){ tone(1046, 0, 0.07, 0.045); }
function sndChime(){ tone(1318, 0, 0.6, 0.16); tone(1046, 0.24, 0.9, 0.16); }
function sndDoorMotor(opening){
  noise(0, 1.05, 0.055, "bandpass", opening ? 260 : 420, opening ? 430 : 240);
  tone(opening ? 98 : 87, 0, 1.0, 0.028, "triangle", opening ? 110 : 78);
}
function sndClunk(){ tone(82, 0, 0.16, 0.12, "sine", 55); noise(0, 0.06, 0.06, "lowpass", 500); }
function sndBell(){ [2093,2637,3136].forEach(function(f){ tone(f, 0, 0.7, 0.05); tone(f, 0.35, 0.7, 0.045); }); }
function sndStamp(){ [659,880,1046,1319].forEach(function(f,i){tone(f,i*.105,.35,.085,"triangle");tone(f*2,i*.105,.15,.018,"sine");});tone(440,.315,.52,.045,"sine");tone(659,.315,.5,.031,"sine"); }
function sndFanfare(){ [523,659,784,1046,784,1046].forEach(function(f,i){ tone(f, i*0.16, 0.5, 0.15, "triangle"); }); }
function sndBark(high){
  var f = high ? 720 : 520;
  tone(f, 0, 0.09, 0.14, "square", f*0.55);
  tone(f*1.05, 0.14, 0.09, 0.12, "square", f*0.6);
  noise(0, 0.06, 0.05, "bandpass", 900);
}
function sndCoin(){ tone(1568, 0, 0.09, 0.12, "square"); tone(2093, 0.09, 0.28, 0.12, "square"); }
function sndTrainDoor(){ tone(880, 0, 0.22, 0.12); tone(659, 0.24, 0.34, 0.12); }  // ドア閉 chime
function sndTrainArrive(){ noise(0, 1.6, 0.05, "bandpass", 300, 140); tone(196, 0, 1.2, 0.03, "triangle", 130); }

var motor = null;
function motorStart(vol){
  if(!soundOn || motor) return;
  var ac = audio(); if(!ac) return;
  var o1 = ac.createOscillator(), o2 = ac.createOscillator();
  var flt = ac.createBiquadFilter(), g = ac.createGain();
  o1.type = "sawtooth"; o1.frequency.value = 46;
  o2.type = "sine"; o2.frequency.value = 92;
  flt.type = "lowpass"; flt.frequency.value = 230;
  g.gain.setValueAtTime(0, ac.currentTime);
  g.gain.linearRampToValueAtTime(vol, ac.currentTime + 0.45);
  o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(ac.destination);
  o1.start(); o2.start();
  motor = { o1:o1, o2:o2, g:g };
}
function motorPitch(mult){
  if(!motor || !AC) return;
  motor.o1.frequency.setTargetAtTime(46*mult, AC.currentTime, 0.15);
  motor.o2.frequency.setTargetAtTime(92*mult, AC.currentTime, 0.15);
}
function motorStop(){
  if(!motor || !AC) { motor = null; return; }
  var m = motor; motor = null;
  m.g.gain.setTargetAtTime(0, AC.currentTime, 0.18);
  setTimeout(function(){ try{ m.o1.stop(); m.o2.stop(); }catch(e){} }, 700);
}
/* ---- 車内放送: speech queue + LCD subtitle ---- */
var speechQ = [], speakingNow = false, speechToken = 0, activeUtterance=null, voiceTestActive=false;
var lcdEl = document.getElementById("lcd");
var lcdTextEl = document.getElementById("lcdText");
var lcdHeadEl = document.getElementById("lcdHead");
var lcdHideT = null;
function showLcd(head, text){
  lcdHeadEl.textContent = head;
  lcdTextEl.textContent = text;
  lcdEl.classList.add("show");
  if(lcdHideT){ clearTimeout(lcdHideT); lcdHideT = null; }
}
function hideLcd(delay){
  if(lcdHideT) clearTimeout(lcdHideT);
  lcdHideT = setTimeout(function(){ lcdEl.classList.remove("show"); }, delay || 0);
}
function pickVoice(lang){
  try{
    var vs = window.speechSynthesis.getVoices() || [];
    var pref = lang === "en"
      ? ["Samantha","Google US English","Microsoft Aria","Microsoft Jenny"]
      : ["Kyoko","Google 日本語","Microsoft Nanami","Microsoft Haruka","Otoya"];
    for(var i=0;i<pref.length;i++)
      for(var j=0;j<vs.length;j++)
        if(vs[j].name.indexOf(pref[i]) >= 0) return vs[j];
    for(var k=0;k<vs.length;k++)
      if(vs[k].lang && vs[k].lang.toLowerCase().indexOf(lang) === 0) return vs[k];
  }catch(e){}
  return null;
}
if("speechSynthesis" in window){
  try{ window.speechSynthesis.getVoices(); }catch(e){}
}
function speakNext(){
  if(speakingNow) return;
  var item = speechQ.shift();
  if(!item) return;
  showLcd(item.head, item.display);
  if(!voiceOn || !("speechSynthesis" in window)){
    hideLcd(2600);
    return;
  }
  speakingNow = true;
  var token = ++speechToken;
  try{
    var u = new SpeechSynthesisUtterance(item.text);activeUtterance=u;
    u.lang = item.lang === "en" ? "en-US" : "ja-JP";
    u.rate = item.lang === "en" ? 1.0 : 1.12;
    u.pitch = 1.0;u.volume=1;
    var v = pickVoice(item.lang);
    if(v && v.localService) u.voice = v;
    var done = function(){
      if(token !== speechToken) return;
      speakingNow = false;activeUtterance=null;
      if(speechQ.length) speakNext();
      else hideLcd(2400);
    };
    u.onstart=function(){
      if(token!==speechToken)return;
      if(voiceTestActive)setMessage("音声再生を開始しました。聞こえるかな？");
    };
    u.onend=function(){if(token!==speechToken)return;if(voiceTestActive){voiceTestActive=false;setMessage("音声テスト終了。聞こえない場合はChromeで開いて試してね。");}done();};
    u.onerror=function(ev){if(token!==speechToken)return;if(voiceTestActive){voiceTestActive=false;setMessage("音声を再生できませんでした。Chromeで開いて音声テストを試してね。");}done();};
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(u);
    // fallback if onend never fires
    var est = 1400 + item.text.length * (item.lang === "en" ? 62 : 118);
    setTimeout(function(){ if(token === speechToken && speakingNow){if(voiceTestActive){voiceTestActive=false;setMessage("音声応答なし。Chromeの音声読み上げ設定を確認してね。");}done();} }, est + 2500);
  }catch(e){ speakingNow=false;activeUtterance=null;if(voiceTestActive){voiceTestActive=false;setMessage("このブラウザで音声が利用できません。Chromeで試してね。");} }
}
function announce(text, head, enText){
  if(!voiceOn || !("speechSynthesis" in window)){
    speechQ = [];
    showLcd(head || "山手線 車内放送", text);
    hideLcd(3400);
    return;
  }
  speechQ.push({ text:text, display:text, head:head || "山手線 車内放送", lang:"ja" });
  if(enText) speechQ.push({ text:enText, display:enText, head:"Yamanote Line", lang:"en" });
  speakNext();
}
function clearAnnouncements(){
  speechQ = []; speakingNow = false; speechToken++;activeUtterance=null;voiceTestActive=false;
  try{ if("speechSynthesis" in window) window.speechSynthesis.cancel(); }catch(e){}
  hideLcd(0);
}
function speak(text){ if(mode !== "train") clearAnnouncements(); announce(text, "アナウンス"); }

/* ---- realistic train sounds ---- */
function sndDoorHiss(){ noise(0, 0.85, 0.05, "highpass", 3200); noise(0.05, 0.6, 0.03, "bandpass", 1400); }
function sndBrakeHiss(){ noise(0, 1.1, 0.055, "highpass", 2600); }
function sndBrakeSqueal(){
  tone(3400, 0, 0.9, 0.012, "sine", 2950);
  tone(4250, 0.1, 0.7, 0.007, "sine", 3700);
}
function sndJointClick(vol){
  // ガタン・ゴトン
  noise(0, 0.05, vol, "lowpass", 900);
  tone(105, 0, 0.07, vol*0.8, "sine", 70);
  noise(0.11, 0.05, vol*0.9, "lowpass", 850);
  tone(95, 0.11, 0.07, vol*0.7, "sine", 65);
}
function sndApproachTrain(){
  noise(0, 2.6, 0.012, "bandpass", 500, 900);
  noise(0.6, 2.0, 0.03, "bandpass", 700, 1100);
  noise(1.4, 1.4, 0.045, "lowpass", 1600, 700);
}
var trainSnd = null;
function trainSoundStart(){
  if(!soundOn || trainSnd) return;
  var ac = audio(); if(!ac || !noiseBuf) return;
  var src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  var flt = ac.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 620; flt.Q.value = 0.55;
  var g = ac.createGain(); g.gain.value = 0;
  src.connect(flt); flt.connect(g); g.connect(ac.destination); src.start();
  var inv = ac.createOscillator(); inv.type = "sawtooth"; inv.frequency.value = 180;
  var invF = ac.createBiquadFilter(); invF.type = "bandpass"; invF.frequency.value = 900; invF.Q.value = 2.2;
  var invG = ac.createGain(); invG.gain.value = 0;
  inv.connect(invF); invF.connect(invG); invG.connect(ac.destination); inv.start();
  var rumble = ac.createOscillator(); rumble.type = "sine"; rumble.frequency.value = 52;
  var rumG = ac.createGain(); rumG.gain.value = 0;
  rumble.connect(rumG); rumG.connect(ac.destination); rumble.start();
  trainSnd = { src:src, flt:flt, g:g, inv:inv, invF:invF, invG:invG, rumble:rumble, rumG:rumG };
}
function trainSoundSpeed(sp){  // sp 0..1
  if(!trainSnd || !AC) return;
  var t = AC.currentTime;
  trainSnd.g.gain.setTargetAtTime(0.005 + sp*0.075, t, 0.25);
  trainSnd.flt.frequency.setTargetAtTime(420 + sp*780, t, 0.3);
  // VVVF inverter whine rises with speed, fades at cruise
  var whine = sp < 0.06 ? 0 : (sp < 0.75 ? 0.016 : 0.008);
  trainSnd.invG.gain.setTargetAtTime(whine, t, 0.2);
  trainSnd.inv.frequency.setTargetAtTime(160 + sp*1250, t, 0.18);
  trainSnd.invF.frequency.setTargetAtTime(650 + sp*1500, t, 0.18);
  trainSnd.rumG.gain.setTargetAtTime(sp*0.035, t, 0.3);
  trainSnd.rumble.frequency.setTargetAtTime(44 + sp*34, t, 0.3);
}
function trainSoundStop(){
  if(!trainSnd || !AC){ trainSnd = null; return; }
  var m = trainSnd; trainSnd = null;
  var t = AC.currentTime;
  [m.g, m.invG, m.rumG].forEach(function(g){ g.gain.setTargetAtTime(0, t, 0.22); });
  setTimeout(function(){
    try{ m.src.stop(); m.inv.stop(); m.rumble.stop(); }catch(e){}
  }, 900);
}
/* ---- footsteps ---- */
var stepAlt = false;
function sndFootstep(){
  if(!soundOn) return;
  stepAlt = !stepAlt;
  var alley = scene === "alley";
  // Distinct heel + sole on a phone speaker; no overlapping long sounds.
  noise(0,.085,.20,"bandpass",alley?1250:980,alley?820:590);
  noise(.018,.045,.10,"highpass",alley?1850:1350);
  tone(stepAlt?190:165,0,.085,.095,"triangle",95);
  tone(stepAlt?460:395,.018,.05,.038,"sine",210);
}

/* ---- 駅メロ: station melodies (synthesized jingles, one per station) ---- */
var NOTE = { C4:261.6,D4:293.7,E4:329.6,F4:349.2,G4:392,A4:440,B4:493.9,
             C5:523.3,D5:587.3,E5:659.3,F5:698.5,G5:784,A5:880,B5:987.8,C6:1046.5 };
var MELODY_SPECIAL = {
  "恵比寿": ["F4","A4","C5","D5","A4","G4","C5","F4"],
  "高田馬場": ["D5","F5","A5","G5","E5","F5","D5","C5"],
  "渋谷": ["E5","G5","A5","G5","E5","D5","E5","G5"],
  "新宿": ["A4","C5","E5","A5","G5","E5","F5","E5"],
  "東京": ["C5","G4","A4","C5","E5","D5","C5","G4"],
  "池袋": ["G5","E5","C5","E5","G5","A5","G5","E5"],
  "上野": ["E5","D5","C5","D5","E5","E5","G5","E5"],
  "秋葉原": ["C6","A5","G5","A5","C6","B5","A5","G5"],
  "品川": ["D5","F5","A5","F5","D5","E5","F5","A5"],
  "原宿": ["A5","G5","E5","G5","A5","C6","A5","G5"],
  "保谷": ["C5","E5","G5","E5","A5","G5","E5","C5"],
  "練馬": ["E5","G5","C6","G5","A5","G5","E5","D5"],
  "石神井公園": ["G4","C5","D5","E5","G5","E5","D5","C5"],
  "所沢": ["D5","G5","A5","G5","F5","E5","D5","E5"],
  "飯能": ["G4","C5","E5","G5","C6","G5","E5","C5"]
};
function stationMelody(idx, name){
  var stName = name || STATIONS[idx].name;
  if(MELODY_SPECIAL[stName]) return MELODY_SPECIAL[stName];
  var scale = ["C5","D5","E5","G5","A5","C6","A5","G5"];
  var rnd = seededRand(idx*31 + 5), out = [];
  var pos = 2 + Math.floor(rnd()*3);
  for(var i=0;i<8;i++){
    out.push(scale[clamp(pos,0,scale.length-1)]);
    pos += Math.floor(rnd()*5) - 2;
    pos = clamp(pos, 0, scale.length-1);
  }
  out[7] = "C5";
  return out;
}
function playMelody(idx, name){
  if(!soundOn) return;
  var notes = stationMelody(idx, name);
  notes.forEach(function(n, i){
    var f=NOTE[n], t=i*.205;
    tone(f,t,.39,.079,"triangle");
    tone(f*2,t,.17,.018,"sine");
    if(i%2===0)tone(f/2,t,.44,.035,"sine");
    if(i===7)tone(f*.75,t,.6,.027,"sine");
  });
}

