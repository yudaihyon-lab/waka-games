"use strict";
/* ================= route map ================= */
var mapSvg = document.getElementById("mapSvg");
function buildMap(){
  var NS = "http://www.w3.org/2000/svg";
  mapSvg.innerHTML = "";
  var cx = 400, cy = 300, rx = 298, ry = 222;
  function pt(i){
    var a = -Math.PI/2 + i/30 * Math.PI*2;
    return { x:cx + Math.cos(a)*rx, y:cy + Math.sin(a)*ry, a:a };
  }
  var ring = document.createElementNS(NS, "ellipse");
  ring.setAttribute("cx", cx); ring.setAttribute("cy", cy);
  ring.setAttribute("rx", rx); ring.setAttribute("ry", ry);
  ring.setAttribute("fill", "none");
  ring.setAttribute("stroke", "#80c241"); ring.setAttribute("stroke-width", "13");
  mapSvg.appendChild(ring);
  var center = document.createElementNS(NS, "text");
  center.setAttribute("x", cx); center.setAttribute("y", cy - 16);
  center.setAttribute("text-anchor", "middle");
  center.setAttribute("font-size", "34"); center.setAttribute("font-weight", "800");
  center.setAttribute("fill", "#173a4d");
  center.setAttribute("font-family", "'M PLUS Rounded 1c',sans-serif");
  center.textContent = "山手線";
  mapSvg.appendChild(center);
  var center2 = document.createElementNS(NS, "text");
  center2.setAttribute("x", cx); center2.setAttribute("y", cy + 20);
  center2.setAttribute("text-anchor", "middle");
  center2.setAttribute("font-size", "19"); center2.setAttribute("font-weight", "700");
  center2.setAttribute("fill", "#5a7a8c");
  center2.setAttribute("font-family", "'M PLUS Rounded 1c',sans-serif");
  center2.textContent = "★ " + stampCount + " / 30駅";
  mapSvg.appendChild(center2);
  var center3 = document.createElementNS(NS, "text");
  center3.setAttribute("x", cx); center3.setAttribute("y", cy + 50);
  center3.setAttribute("text-anchor", "middle");
  center3.setAttribute("font-size", "16"); center3.setAttribute("font-weight", "700");
  center3.setAttribute("fill", "#5a7a8c");
  center3.setAttribute("font-family", "'M PLUS Rounded 1c',sans-serif");
  center3.textContent = direction > 0 ? "外回り" : "内回り";
  mapSvg.appendChild(center3);

  STATIONS.forEach(function(st, i){
    var p = pt(i);
    var g = document.createElementNS(NS, "g");
    g.setAttribute("class", "stn");
    var hit = document.createElementNS(NS, "circle");
    hit.setAttribute("cx", p.x); hit.setAttribute("cy", p.y); hit.setAttribute("r", "27");
    hit.setAttribute("fill", "transparent");
    g.appendChild(hit);
    if(i === mapSel){
      var halo = document.createElementNS(NS, "circle");
      halo.setAttribute("cx", p.x); halo.setAttribute("cy", p.y); halo.setAttribute("r", "21");
      halo.setAttribute("fill", "rgba(255,122,26,.35)");
      g.appendChild(halo);
    }
    var dot = document.createElementNS(NS, "circle");
    dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y);
    dot.setAttribute("r", i === stationIdx ? "14" : "11");
    dot.setAttribute("fill", visited[i] ? "#ffb020" : "#ffffff");
    dot.setAttribute("stroke", i === stationIdx ? "#ff7a1a" : "#3a6a2a");
    dot.setAttribute("stroke-width", i === stationIdx ? "5" : "3.5");
    g.appendChild(dot);
    if(visited[i]){
      var st2 = document.createElementNS(NS, "text");
      st2.setAttribute("x", p.x); st2.setAttribute("y", p.y + 5);
      st2.setAttribute("text-anchor", "middle");
      st2.setAttribute("font-size", "14"); st2.setAttribute("fill", "#fff");
      st2.textContent = "★";
      g.appendChild(st2);
    }
    var lx = cx + Math.cos(p.a)*(rx+30), ly = cy + Math.sin(p.a)*(ry+30);
    var label = document.createElementNS(NS, "text");
    label.setAttribute("x", lx); label.setAttribute("y", ly + 5);
    label.setAttribute("text-anchor", Math.cos(p.a) > 0.35 ? "start" : (Math.cos(p.a) < -0.35 ? "end" : "middle"));
    label.setAttribute("font-size", st.name.length > 5 ? "13" : "16.5");
    if(i === mapSel) label.setAttribute("fill", "#ff7a1a");
    label.textContent = st.name;
    g.appendChild(label);
    g.addEventListener("click", function(){
      audio(); sndButton();
      mapSel = i;
      buildMap(); updateMapSel();
    });
    mapSvg.appendChild(g);
  });
}
function updateMapSel(){
  var st = STATIONS[mapSel];
  var stops = mapSel === stationIdx ? 0 : stopsBetween(stationIdx, mapSel, direction);
  document.getElementById("mapSel").innerHTML =
    st.jy + " " + st.name + "駅" + (visited[mapSel] ? " ★" : "") +
    "<small>" + st.sign + " ・ エレベーター " + st.max + "かい" +
    (mapSel === stationIdx ? " ・ いまここ！" :
      " ・ " + (direction > 0 ? "外回り" : "内回り") + "で " + stops + "駅") + "</small>";
  document.getElementById("dirOut").setAttribute("aria-pressed", String(direction > 0));
  document.getElementById("dirIn").setAttribute("aria-pressed", String(direction < 0));
  document.getElementById("mapGo").textContent =
    mapSel === stationIdx ? "ここに いるよ" : st.name + "へ 行く";
}
function openMap(){
  if(mode !== "walk" && mode !== "title") return;
  audio(); sndButton();
  mapSel = stationIdx;
  mapOpen = true;
  buildMap(); updateMapSel();
  document.getElementById("mapOverlay").classList.remove("hidden");
}
function closeMap(){
  mapOpen = false;
  document.getElementById("mapOverlay").classList.add("hidden");
}

/* ================= mini games (each floor) ================= */
var MINI_KINDS = [
  { id:"dogs", title:"あられと ぽんず キャッチ", msg:"まんなかの ゾーンに 犬が 来たら ポチッ！" },
  { id:"star", title:"ほしキャッチ", msg:"まんなかの ゾーンに ★が 来たら ポチッ！" },
  { id:"door", title:"ドアボタン チャレンジ", msg:"まんなかの ゾーンで ポチッ！ ドアを 止めよう" },
  { id:"train", title:"でんしゃ ストップ", msg:"ホームの まんなかで ポチッ！ ぴったり 止めよう" }
];
var miniCanvas = document.getElementById("miniCanvas");
var mctx = miniCanvas.getContext("2d");
function startMiniGame(){
  if(mini || mode !== "inside" || !cur || phase !== "choose") return;
  var n=Number(String(cur.station == null ? "" : cur.station).match(/\d+$/)?.[0] || 0);
  var idx=((Math.floor(Number(curFloor)||1)+n)%MINI_KINDS.length+MINI_KINDS.length)%MINI_KINDS.length;
  var kind=MINI_KINDS[idx] || MINI_KINDS[0];
  hideMiniPrompt();
  mini = { kind:kind, round:1, score:0, perfect:0, target:.5, window:.145, pos:0, dir:1, speed:.70, state:"play", t:0 };
  document.getElementById("miniTitle").textContent =
    curFloor + "かい " + kind.title;
  document.getElementById("miniMsg").textContent = kind.msg + "（3回 チャレンジ）";
  document.getElementById("miniOverlay").classList.remove("hidden");
  // Never leave an invisible paused state if sound or graphics fail.
  try{drawMini();sndRegister();}catch(err){console.warn("mini start",err);cancelMiniGame();}

}
function cancelMiniGame(){
  mini=null;
  document.getElementById("miniOverlay").classList.add("hidden");
  setMessage("ミニゲームをやめたよ。ほかの階に行けるよ");
}
function endMiniGame(){
  var score = mini ? mini.score : 0;
  var bonus=mini && mini.perfect===3 ? 2 : 0;
  mini = null;
  document.getElementById("miniOverlay").classList.add("hidden");
  if(score > 0){
    addHearts(score+bonus, W*0.35, H*0.4);
    if(bonus)sndFanfare();
    burst(30 + score*20);
    setMessage("ミニゲーム おわり！ " + score + "/3 成功で ♥+" + (score+bonus) + (bonus?"！ 全部ぴったりボーナス！":"。ほかの階も 行ってみよう"));
  } else {
    setMessage("ミニゲーム おわり。また チャレンジしてね");
  }
}
function miniTap(){
  if(!mini || mini.state !== "play") return;
  audio(); sndButton();
  var d = Math.abs(mini.pos-mini.target);
  var hit=d<mini.window, perfect=d<.047;
  if(hit){
    mini.score++;
    if(perfect){ mini.perfect++; sndStamp(); document.getElementById("miniMsg").textContent = "★ ぴったり！ すごい！"; }
    else { sndCoin(); document.getElementById("miniMsg").textContent = "やった！ 成功！"; }
    if(mini.kind.id === "dogs"){ sndBark(false); setTimeout(function(){ sndBark(true); }, 200); }
  } else {
    tone(220, 0, 0.25, 0.1, "triangle", 160);
    document.getElementById("miniMsg").textContent =
      (mini.pos-mini.target)*mini.dir < 0 ? "もう少し 待ってね！" : "おしい！ つぎは はやく";
  }
  mini.state = "pause"; mini.t = 0;
}
function updateMini(dt){
  if(!mini) return;
  if(mini.state === "play"){
    mini.pos += mini.dir * mini.speed * dt;
    if(mini.pos > 1){ mini.pos = 1; mini.dir = -1; }
    if(mini.pos < 0){ mini.pos = 0; mini.dir = 1; }
  } else {
    mini.t += dt;
    if(mini.t > 1.0){
      if(mini.round >= 3){ endMiniGame(); return; }
      mini.round++;
      mini.speed += .20;
      mini.target = mini.round===2?.64:.37;
      mini.window = mini.round===2?.13:.115;
      mini.pos = Math.random() * 0.15;
      mini.dir = 1;
      mini.state = "play";
      document.getElementById("miniMsg").textContent =
        mini.round + "回目！ " + mini.kind.msg;
    }
  }
  drawMini();
}
function drawMini(){
  var w = miniCanvas.width, h = miniCanvas.height;
  mctx.clearRect(0,0,w,h);
  var g = mctx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,"#fff9e9"); g.addColorStop(1,"#efe5ce");
  mctx.fillStyle = g; mctx.fillRect(0,0,w,h);
  // track + target zone
  var tx = 36, tw = w - 72, ty = h - 52;
  mctx.fillStyle = "#e8d8e2"; mctx.fillRect(tx, ty, tw, 16);
  mctx.fillStyle = "#82bb83";
  mctx.fillRect(tx+tw*(mini.target-mini.window),ty-8,tw*mini.window*2,32);
  mctx.fillStyle="#dfaf55"; mctx.fillRect(tx+tw*(mini.target-.047),ty-9,tw*.094,34);
  mctx.fillStyle="#376b50";mctx.fillRect(tx+tw*mini.target-2,ty-14,4,44);
  mctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
  mctx.textAlign = "center"; mctx.fillStyle = "#0b6e36";
  mctx.fillText("ここ！", tx + tw*mini.target, ty - 22);
  // rounds / score
  mctx.fillStyle = "#173a4d"; mctx.font = "800 19px 'M PLUS Rounded 1c',sans-serif";
  mctx.textAlign = "left";
  mctx.fillText(mini.round + " / 3 回目", 16, 30);
  mctx.textAlign = "right";
  mctx.fillText("♥ " + mini.score, w - 16, 30);
  for(var r=0;r<3;r++){mctx.beginPath();mctx.arc(w*.5+(r-1)*16,22,5,0,Math.PI*2);
    mctx.fillStyle=r<mini.round-1?"#79a46f":r===mini.round-1?"#d9a344":"#c7c2b3";mctx.fill();}
  // moving actor (drawn with main ctx helpers by swapping context)
  var ax = tx + tw * mini.pos, ay = ty - 6;
  var saved = ctx;
  ctx = mctx;
  try {
  if(mini.kind.id === "dogs"){
    drawDog(ax, ay, 0.95, mini.round % 2 === 0, mini.dir, true,
            mini.round % 2 === 0 ? "ぽんず" : "あられ", "#ff5252");
  } else if(mini.kind.id === "star"){
    star(ax, ay - 44 + Math.sin(timeNow*6)*7, 30, "#ffb020");
  } else if(mini.kind.id === "door"){
    mctx.fillStyle = "#aebfc7";
    mctx.fillRect(ax - 34, ay - 92, 32, 92);
    mctx.fillRect(ax + 2, ay - 92, 32, 92);
    mctx.fillStyle = "#39434b"; mctx.fillRect(ax - 3, ay - 92, 6, 92);
    mctx.fillStyle = "#ffb020";
    mctx.beginPath(); mctx.arc(ax, ay - 104, 10, 0, Math.PI*2); mctx.fill();
    mctx.fillStyle = "#fff"; mctx.font = "800 14px sans-serif"; mctx.textAlign = "center";
    mctx.fillText("▲", ax, ay - 99);
  } else {
    drawTrainCar(ax - 95, ay, 0.37, 0, true);
  }
  } finally { ctx = saved; }
}

