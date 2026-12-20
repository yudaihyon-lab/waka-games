"use strict";
  // ================= GAME: sound (flashy tiny synth) =================
  var audioCtx = null, masterGain = null, noiseBuf = null;
  function ensureAudio() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        var comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -18; comp.ratio.value = 8;
        masterGain = audioCtx.createGain();
        masterGain.gain.value = soundOn ? 0.9 : 0;
        masterGain.connect(comp); comp.connect(audioCtx.destination);
        noiseBuf = audioCtx.createBuffer(1, audioCtx.sampleRate * 1.2, audioCtx.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (e) { audioCtx = null; }
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!audioCtx || !masterGain) return;
    try {
      var t0 = audioCtx.currentTime + (delay || 0);
      var osc = audioCtx.createOscillator(), g = audioCtx.createGain();
      osc.type = type || "sine"; osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
      g.gain.setValueAtTime(.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || .08, t0 + Math.min(.012,dur*.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(masterGain);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  function noiseHit(dur, freqFrom, freqTo, vol, delay, q) {
    if (!audioCtx || !masterGain || !noiseBuf) return;
    try {
      var t0 = audioCtx.currentTime + (delay || 0);
      var src = audioCtx.createBufferSource(); src.buffer = noiseBuf;
      src.loop = true;
      var f = audioCtx.createBiquadFilter();
      f.type = "bandpass"; f.Q.value = q || 0.8;
      f.frequency.setValueAtTime(freqFrom, t0);
      f.frequency.exponentialRampToValueAtTime(Math.max(40, freqTo), t0 + dur);
      var g = audioCtx.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(t0); src.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  function sfx(name) {
    if (!soundOn) return;
    if (name === "jump") { tone(480, 0.18, "sine", 0.07, 920); noiseHit(0.12, 900, 2400, 0.03); }
    else if (name === "stomp") { tone(320, 0.16, "square", 0.07, 80); tone(720, 0.14, "sine", 0.07, 1280, 0.05); noiseHit(0.14, 700, 180, 0.09); }
    else if (name === "hurt") { tone(300, 0.3, "sawtooth", 0.07, 90); tone(150, 0.3, "square", 0.05, 70, 0.03); noiseHit(0.2, 1200, 300, 0.06); }
    else if (name === "coin") { tone(988, 0.09, "sine", 0.06); tone(1319, 0.16, "sine", 0.06, null, 0.07); tone(1976, 0.2, "sine", 0.035, null, 0.14); }
    else if (name === "gun") {
      noiseHit(0.13, 3200, 500, 0.16, 0, 0.5);
      tone(190, 0.1, "square", 0.09, 55);
      tone(1250, 0.06, "sawtooth", 0.035, 300);
    }
    else if (name === "magic") {
      [880, 1175, 1568, 2093].forEach(function (f, i) { tone(f, 0.22, "sine", 0.055, f * 1.4, i * 0.045); });
      noiseHit(0.3, 2400, 5200, 0.035, 0, 2.5);
    }
    else if (name === "boom") {
      noiseHit(0.45, 900, 90, 0.2, 0, 0.6);
      tone(120, 0.42, "sine", 0.16, 38);
      [1568, 2093, 2637].forEach(function (f, i) { tone(f, 0.25, "triangle", 0.05, null, 0.03 + i * 0.05); });
    }
    else if (name === "pop") { tone(520, 0.12, "square", 0.06, 140); noiseHit(0.12, 1500, 400, 0.07); }
    else if (name === "spring") { tone(220, 0.34, "sine", 0.1, 1180); tone(440, 0.3, "triangle", 0.06, 1760, 0.04); }
    else if (name === "slide") { noiseHit(0.7, 600, 2600, 0.07, 0, 1.6); tone(500, 0.6, "sine", 0.03, 1150); }
    else if (name === "elevator") {
      noiseHit(0.3, 900, 300, 0.05, 0.42, 1); // doors closing
      tone(98, 1.5, "sine", 0.07, 82, 0.55); noiseHit(1.4, 220, 160, 0.035, 0.55, 1);
      tone(784, 0.35, "sine", 0.07, null, 1.95); tone(1175, 0.45, "sine", 0.06, null, 2.12);
    }
    else if (name === "spin") {
      tone(520, 0.85, "sine", 0.06, 1560);
      noiseHit(0.8, 700, 3400, 0.045, 0, 1.6);
      tone(1568, 0.3, "triangle", 0.06, null, 0.82);
    }
    else if (name === "fall") { tone(900, 0.55, "sine", 0.07, 180); }
    else if (name === "pickup") {
      [659, 880, 1109, 1319, 1760].forEach(function (f, i) { tone(f, 0.24, "triangle", 0.07, null, i * 0.06); });
    }
    else if (name === "switch") { tone(700, 0.09, "square", 0.045, 1050); tone(1050, 0.12, "square", 0.045, 1400, 0.07); }
    else if (name === "enemyShoot") { tone(340, 0.16, "square", 0.04, 180); }
    else if (name === "goal") {
      [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach(function (f, i) {
        tone(f, 0.36, "triangle", 0.09, null, i * 0.12);
        tone(f * 2, 0.24, "sine", 0.03, null, i * 0.12);
      });
      noiseHit(0.8, 3000, 6000, 0.04, 0.2, 1.2);
    }
  }
  // Original acoustic-inspired plucks; different motifs for each chapter.
  var DELUXE_BGM=[
    {tempo:.245,notes:[72,76,79,0,81,79,76,74,72,0,76,79,83,81,79,0,69,72,76,0,79,76,72,69,67,71,74,0,76,74,71,0],bass:[48,55,45,43]},
    {tempo:.255,notes:[69,72,76,0,74,72,69,0,67,71,74,76,74,71,67,0,65,69,72,0,76,72,69,65,67,71,74,0,72,71,67,0],bass:[45,43,41,43]},
    {tempo:.28,notes:[69,0,76,72,71,0,67,0,65,69,72,0,76,0,72,0,64,67,71,0,74,71,67,0,69,72,76,0,72,69,64,0],bass:[45,41,40,45]},
    {tempo:.30,notes:[57,64,60,0,62,0,55,0,57,60,64,0,67,64,60,0],bass:[33,41]}
  ];
  function midiFreq(m){return 440*Math.pow(2,(m-69)/12);}
  function updateBgm() {
    if (!audioCtx || !soundOn || (gameState!=="playing" && gameState!=="wipein")) return;
    var now=audioCtx.currentTime;
    if(now<bgmNextAt)return;
    var tune=DELUXE_BGM[layer===1?3:[0,1,2,0,1,0,2,3,0,2][stageIndex]], n=bgmStep%tune.notes.length;
    bgmNextAt=now+tune.tempo;
    var note=tune.notes[n], bass=tune.bass[Math.floor(n/8)%tune.bass.length];
    if(note){ var f=midiFreq(note); tone(f,.32,"triangle",.026); tone(f*2,.11,"sine",.009); }
    if(n%4===0){var bf=midiFreq(bass+(n%8===4?7:0));tone(bf,.57,"sine",.038);tone(bf*2,.24,"triangle",.012);}
    if(n%8===2||n%8===6)tone(midiFreq(bass+19),.31,"sine",.014);
    if(n%2===1)noiseHit(.045,2100,3600,.006,0,1.8);
    bgmStep++;
  }

