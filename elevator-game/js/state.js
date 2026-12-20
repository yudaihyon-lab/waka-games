"use strict";
/* ================= state ================= */
var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");
var W = 800, H = 500, DPR = 1;

var mode = "title";   // title | walk | wait | boarding | inside | exiting | train
var stationIdx = 0;
var line = "yamanote";   // yamanote | seibu
var seibuIdx = 0;
var scene = "street"; // street | alley
var STREET_W = 2000, ALLEY_W = 1400;
var charX = 345, facing = 1, walkPhase = 0, walking = false;
var charScale = 1, charAlpha = 1, charLift = 0;
var camX = 0;
var held = { left:false, right:false };
var autoWalk = false, ignoreAuto = false;
var nearElev = null, nearSpot = null;
var discovered={}, visited = {}, stampCount = 0, seibuStampCount = 0, hearts = 0;
var lastProgressSave="";
function loadTravelProgress(){
  try{
    var p=JSON.parse(localStorage.getItem("paper-travel-deluxe-v1")||"null");
    if(p && p.visited && typeof p.visited==="object"){
      discovered=(p.discovered&&typeof p.discovered==="object")?p.discovered:{};visited=p.visited; stampCount=clamp(Number(p.stamps)||0,0,30);
      seibuStampCount=clamp(Number(p.seibu)||0,0,25);hearts=Math.max(0,Number(p.hearts)||0);
    }
  }catch(e){}
}
function saveTravelProgress(){
  try{
    var v=JSON.stringify({visited:visited,discovered:discovered,stamps:stampCount,seibu:seibuStampCount,hearts:hearts});
    if(v!==lastProgressSave){localStorage.setItem("paper-travel-deluxe-v1",v);lastProgressSave=v;}
  }catch(e){}
}
var direction = 1;    // 1 外回り (Tokyo->Kanda->Akihabara->Ueno->Ikebukuro->Shinjuku->Shibuya->Shinagawa...), -1 内回り (Tokyo->Yurakucho...)

var cur = null;                       // elevator called / riding
var waitPhase = "";
var boardT = 0, boardFromX = 0, exitT = 0;
var bgCar = null;

var curFloor = 1, targetFloor = 0, dispFloor = 1;
var doorOpen = 0, doorTarget = 0;
var phase = "choose";
var phaseT = 0, moveFrom = 1, moveDur = 1, lastBeepFloor = 1;
var pendingExit = false, exitTimer = -1, autoCloseT = -1;
var lampDir = 0;

var train = null;     // {from,to,phase,t,stops,dir}
var bus = null;       // はなバス ride
var mapOpen = false, mapSel = 0;
var mini = null;      // active mini game
var miniOffered = false;

var soundOn = true, voiceOn = true;
var confetti = [], heartFx = [];
var timeNow = 0;

var msgEl = document.getElementById("message");
var controlsEl = document.getElementById("controls");
var hallPanel = document.getElementById("hallPanel");
var hallLed = document.getElementById("hallLed");
var hallNote = document.getElementById("hallNote");
var callBtn = document.getElementById("callBtn");
var copPanel = document.getElementById("copPanel");
var copLed = document.getElementById("copLed");
var floorsEl = document.getElementById("floors");
var exitBtn = document.getElementById("exitBtn");
var openBtn = document.getElementById("openBtn");
var closeBtn = document.getElementById("closeBtn");
var actionBtn = document.getElementById("actionBtn");
var cancelBtn = document.getElementById("cancelBtn");

function station(){ return line === "seibu" ? SEIBU[seibuIdx] : STATIONS[stationIdx]; }
function worldW(){ return scene === "alley" ? ALLEY_W : STREET_W; }
function sceneElev(){ return scene === "alley" ? station().alleyElev : station().elev; }
function setMessage(t){ msgEl.textContent = t || ""; }
function buzz(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} }
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
function lerp(a,b,t){ return a + (b-a)*t; }
function groundY(){ return H * 0.82; }

function refreshHud(){
  var st = station();
  var badge = document.getElementById("jyCode");
  badge.textContent = st.jy;
  badge.style.background = line === "seibu" ? "#0072bc" : "#80c241";
  document.getElementById("stationName").textContent = st.name + (scene === "alley" ? " 裏道" : "");
  if(line === "seibu"){
    document.getElementById("stationSub").textContent =
      "西武池袋線 ・ " + (seibuIdx < 25
        ? "つぎは " + SEIBU[seibuIdx+1].name + "（飯能方面）"
        : "つぎは 元加治（池袋方面）");
    document.getElementById("stampStat").textContent = "★ " + seibuStampCount + "/25";
  } else {
    document.getElementById("stationSub").textContent =
      "山手線 " + (direction > 0 ? "外回り" : "内回り") + " ・ つぎは " +
      STATIONS[(stationIdx + direction + 30) % 30].name;
    document.getElementById("stampStat").textContent = "★ " + stampCount + "/30";
  }
  document.getElementById("heartStat").textContent = "♥ " + hearts;
  document.getElementById("discoveryStat").textContent="名所 "+Object.keys(discovered).length+"/56";
  saveTravelProgress();
}
function addHearts(n, x, y){
  hearts += n; refreshHud();
  for(var i=0;i<n;i++)
    heartFx.push({ x:(x||W/2)+(Math.random()-0.5)*90, y:(y||H*0.5), vy:-55-Math.random()*40, life:1.4 });
}

