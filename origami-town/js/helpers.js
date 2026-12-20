"use strict";
  // ---------- terrain queries ----------
  function segmentAt(x, lay) {
    var segs = stage().segments;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s[5] === lay && x >= s[0] && x <= s[1]) return s;
    }
    return null;
  }
  function terrainH(x, lay) {
    var s = segmentAt(x, lay);
    if (!s) return null;
    var t = s[1] === s[0] ? 0 : (x - s[0]) / (s[1] - s[0]);
    return lerp(s[2], s[3], clamp(t, 0, 1));
  }
  function terrainKind(x, lay) {
    var s = segmentAt(x, lay);
    return s ? s[4] : null;
  }
  function terrainSlope(x, lay) {
    var s = segmentAt(x, lay);
    if (!s || s[1] === s[0]) return 0;
    return (s[3] - s[2]) / (s[1] - s[0]);
  }
  function platformAt(x, lay) {
    for (var i = 0; i < platformsLive.length; i++) {
      var pl = platformsLive[i];
      if (!pl.broken && pl.layer === lay && x >= pl.x && x <= pl.x + pl.w) return pl;
    }
    return null;
  }
  function groundHAt(x, lay) {
    var h = terrainH(x, lay);
    var pl = platformAt(x, lay);
    if (pl && (h === null || pl.h > h)) return pl.h;
    return h;
  }
  function elevToScreenY(elev) { return feetBaseY() - elev; }
  function heroElev() { return jumpY; }

  function groundY() { return H * (W < H ? 0.71 : 0.795); }
  function unit() { return clamp(Math.min(H / 1000, W / 1500), 0.34, 0.88); }
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = clamp(Math.round(((n >> 16) & 255) * f), 0, 255);
    var g = clamp(Math.round(((n >> 8) & 255) * f), 0, 255);
    var b = clamp(Math.round((n & 255) * (f + (1 - f) * 0.12)), 0, 255);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  // ---------- realistic paper grain texture ----------
  var paperPattern = null;
  (function makePaper() {
    var c = document.createElement("canvas"); c.width = c.height = 512;
    var g = c.getContext("2d");
    var i, x, y;
    // soft blotches (uneven pulp density)
    for (i = 0; i < 90; i++) {
      x = Math.random() * 512; y = Math.random() * 512;
      var r = 30 + Math.random() * 110;
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      var tone = Math.random() > 0.5 ? "255,252,240" : "120,95,60";
      gr.addColorStop(0, "rgba(" + tone + "," + (0.025 + Math.random() * 0.04) + ")");
      gr.addColorStop(1, "rgba(" + tone + ",0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    }
    // fibres
    for (i = 0; i < 5200; i++) {
      x = Math.random() * 512; y = Math.random() * 512;
      var a = Math.random() * Math.PI, len = 2 + Math.random() * 7;
      g.strokeStyle = Math.random() > 0.45
        ? "rgba(255,255,250," + (0.05 + Math.random() * 0.13) + ")"
        : "rgba(105,80,50," + (0.04 + Math.random() * 0.1) + ")";
      g.lineWidth = Math.random() < 0.85 ? 0.7 : 1.3;
      g.beginPath(); g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
    }
    // speckles / flecks
    for (i = 0; i < 2600; i++) {
      g.fillStyle = Math.random() > 0.5
        ? "rgba(255,255,248," + (0.06 + Math.random() * 0.16) + ")"
        : "rgba(90,65,40," + (0.05 + Math.random() * 0.13) + ")";
      g.fillRect(Math.random() * 512, Math.random() * 512, 1.2, 1.2);
    }
    paperPattern = mainCtx.createPattern(c, "repeat");
  })();

  // ---------- palette ----------
  function isForest() { return stageIndex === 0 || stageIndex===3 || stageIndex===4; }
  function basePalette() {
    if (isForest()) return {
      skyTop: "#6fcbe8", skyMid: "#b8ecd8", skyBot: "#fdf3c4",
      sun: "#ffd94d", sunShade: "#f5b93c", glow: "255,230,140",
      mtnFar: "#a5d8ba", mtnNear: "#74b98c", mtnShade: "#5da174", snow: "#ffffff",
      cloud: "#ffffff", cloudShade: "#cdeadd",
      hillA: "#7cc46a", hillB: "#5da854", hillDot: "rgba(255,255,240,.16)",
      grass: "#58b04c", grassShade: "#43903a", grassLight: "#7cc96a",
      walk: "#ecd9ae", walkShade: "#d9bd84", curb: "#b08d58",
      road: "#8a6a48", roadLine: "#fff6d8",
      trunk: "#7a4a2c", leaf: "#2f9450", leafShade: "#22703c", leafLight: "#4cb468",
      lamp: "#44445a", lampGlow: "#fff2b0",
      houses: ["#ffb3a0", "#ffe08a", "#a8dcb0", "#a0c8f0", "#f5b8d8", "#ffd0a0", "#b8e0e8", "#f0a8a8"],
      roofs: ["#e0644a", "#4a7ab5", "#e09a3c", "#5aa464", "#b55a8a", "#7a5ab5"],
      windowLit: "#fff7d6", windowDark: "#6faecb", haze: "rgba(220,248,225,.42)",
      outline: "rgba(50,80,40,.3)"
    };
    if (stageIndex === 1) return {
      skyTop: "#5a447e", skyMid: "#d96a4e", skyBot: "#ffd9a0",
      sun: "#ffb03a", sunShade: "#f07f3c", glow: "255,150,70",
      mtnFar: "#9a6a8a", mtnNear: "#7a5a72", mtnShade: "#644a62", snow: "#ffe4d0",
      cloud: "#ffd9c4", cloudShade: "#e8a88a",
      hillA: "#7a9a52", hillB: "#688544", hillDot: "rgba(255,220,170,.16)",
      grass: "#7ab54e", grassShade: "#5f9440", grassLight: "#94cc66",
      walk: "#f7dcb0", walkShade: "#e8c48c", curb: "#c49a6a",
      road: "#6a5a72", roadLine: "#ffe9b8",
      trunk: "#6e4230", leaf: "#4a9450", leafShade: "#3a7a42", leafLight: "#62b468",
      lamp: "#3c3048", lampGlow: "#ffd98a",
      houses: ["#ffb08a", "#ffd98a", "#c8d89a", "#c8a8d8", "#f5a8b8", "#ffce9a", "#a8c8d8", "#f0b8a0"],
      roofs: ["#c24a3a", "#6a4a7a", "#d87a30", "#4a7a52", "#a04a6e", "#5a4a8a"],
      windowLit: "#ffe2a0", windowDark: "#8a6a8a", haze: "rgba(255,190,140,.35)",
      outline: "rgba(80,40,30,.3)"
    };
    if (darkQuery.matches) return {
      skyTop: "#141a3d", skyMid: "#232c5c", skyBot: "#4c4478",
      sun: "#f6ecd2", sunShade: "#dcc79c", glow: "246,236,210",
      mtnFar: "#2c3468", mtnNear: "#39427a", mtnShade: "#2a3160", snow: "#dfe6f5",
      cloud: "rgba(205,214,242,.9)", cloudShade: "rgba(150,162,210,.9)",
      hillA: "#2c5a4c", hillB: "#24493e", hillDot: "rgba(255,255,255,.07)",
      grass: "#2e6b4e", grassShade: "#25573f", grassLight: "#3a7d5c",
      walk: "#9a8d76", walkShade: "#857761", curb: "#6e6350",
      road: "#383c52", roadLine: "#e8d9a0",
      trunk: "#4a3626", leaf: "#2f7350", leafShade: "#265c40", leafLight: "#3c8a62",
      lamp: "#26263a", lampGlow: "#ffd98a",
      houses: ["#7a5a72", "#5d6b8f", "#8f6b52", "#527a6e", "#77648f", "#8f5d5d", "#5d7a8f", "#6e7a52"],
      roofs: ["#4a3a5e", "#3a4a6e", "#6e3a3a", "#2f5245", "#5e4a3a", "#463a6e"],
      windowLit: "#ffd98a", windowDark: "#2c3358", haze: "rgba(90,100,170,.28)",
      outline: "rgba(30,22,40,.35)"
    };
    return {
      skyTop: "#6ec8ee", skyMid: "#aee4f7", skyBot: "#fdf0cd",
      sun: "#ffd94d", sunShade: "#f5b93c", glow: "255,217,77",
      mtnFar: "#a8cfe0", mtnNear: "#8fc7a4", mtnShade: "#74ab88", snow: "#ffffff",
      cloud: "#ffffff", cloudShade: "#d4eaf4",
      hillA: "#8fd07a", hillB: "#74bc62", hillDot: "rgba(255,255,255,.16)",
      grass: "#6fbf57", grassShade: "#57a344", grassLight: "#8bd46e",
      walk: "#f4e4c0", walkShade: "#e4cd9c", curb: "#c4a878",
      road: "#82889c", roadLine: "#fff6d8",
      trunk: "#8a5a38", leaf: "#45a857", leafShade: "#358544", leafLight: "#62c46e",
      lamp: "#44445a", lampGlow: "#fff2b0",
      houses: ["#ffb3a0", "#ffe08a", "#a8dcb0", "#a0c8f0", "#f5b8d8", "#ffd0a0", "#b8e0e8", "#f0a8a8"],
      roofs: ["#e0644a", "#4a7ab5", "#e09a3c", "#5aa464", "#b55a8a", "#7a5ab5"],
      windowLit: "#fff7d6", windowDark: "#6faecb", haze: "rgba(220,242,250,.4)",
      outline: "rgba(90,60,30,.28)"
    };
  }

  // ---------- drawing helpers ----------
  function palette(){
    var p=basePalette();
    if(stageIndex===3)Object.assign(p,{grass:"#6da39b",grassShade:"#477e75",grassLight:"#9ac2a4",walk:"#e4d6a5",walkShade:"#c4ad7f"});
    if(stageIndex===4)Object.assign(p,{grass:"#bc8145",grassShade:"#92532c",grassLight:"#e4b365",walk:"#efd3a0",walkShade:"#c69559",leaf:"#c87335",leafShade:"#94462e",leafLight:"#e3a148"});
    if(stageIndex===5)Object.assign(p,{grass:"#e3efff",grassShade:"#9ebbdc",grassLight:"#f5faff",walk:"#dce9f6",walkShade:"#aac1dc",curb:"#809dbb",leaf:"#8cb6ce",leafShade:"#5c83a2"});
    if(stageIndex===6)Object.assign(p,{grass:"#7870a1",grassShade:"#52466f",grassLight:"#a99acd",walk:"#d5b8cc",walkShade:"#9e819f",leaf:"#c38dbb",leafShade:"#845e94"});
    if(stageIndex===7)Object.assign(p,{grass:"#77848f",grassShade:"#394751",grassLight:"#bbc0cb",walk:"#b3a187",walkShade:"#826d58",leaf:"#658fa0"});
    if(stageIndex===8)Object.assign(p,{grass:"#e8f7e9",grassShade:"#82b5b9",grassLight:"#fff8e6",walk:"#f3e4ce",walkShade:"#c9b4aa"});
    if(stageIndex===9)Object.assign(p,{grass:"#a28cba",grassShade:"#685780",grassLight:"#dbc5d6",walk:"#b9a7aa",walkShade:"#887082"});
    return p;
  }

  function poly(pts, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke(); }
  }
  function circ(x, y, r, fill) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283);
    ctx.fillStyle = fill; ctx.fill();
  }
  function ell(x, y, rx, ry, fill, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 6.283);
    ctx.fillStyle = fill; ctx.fill();
  }
  function rr(x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function crease(x1, y1, x2, y2, alpha) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = "rgba(90,60,30," + (alpha || 0.16) + ")"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1 + 1.2, y1 + 1.2); ctx.lineTo(x2 + 1.2, y2 + 1.2);
    ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.stroke();
  }
  // soft drop shadow of a paper cut-out floating above the layer behind
  function softShadow(x, y, rx, ry, alpha) {
    var g = ctx.createRadialGradient(x, y, 1, x, y, rx);
    g.addColorStop(0, "rgba(45,32,18," + alpha + ")");
    g.addColorStop(0.7, "rgba(45,32,18," + alpha * 0.45 + ")");
    g.addColorStop(1, "rgba(45,32,18,0)");
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function tape(x, y, w, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = "rgba(250,232,175,.72)";
    ctx.fillRect(-w / 2, -8, w, 16);
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-w / 2, -8, w, 5);
    ctx.strokeStyle = "rgba(140,110,60,.3)"; ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]); ctx.strokeRect(-w / 2, -8, w, 16); ctx.setLineDash([]);
    ctx.restore();
  }
  function starPath(cx, cy, r, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = (rot || -Math.PI / 2) + i * Math.PI / 5;
      var rad = i % 2 ? r * 0.48 : r;
      var x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

