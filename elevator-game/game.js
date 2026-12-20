
"use strict";
/* ================= 山手線 30駅データ =================
   [駅名, よみ, エレベーター階数, 色, 街の看板, ながめ] */
var STATION_DATA = [
  ["東京","とうきょう",12,"#c94f38","東京駅 丸の内","city"],
  ["神田","かんだ",5,"#2e7fb8","古本の街","books"],
  ["秋葉原","あきはばら",8,"#e65c9e","電気街","toys"],
  ["御徒町","おかちまち",4,"#39a86a","アメ横","food"],
  ["上野","うえの",7,"#5c9e4a","上野動物園","garden"],
  ["鶯谷","うぐいすだに",3,"#8a9a3a","鶯谷","garden"],
  ["日暮里","にっぽり",5,"#b07a45","谷中銀座","food"],
  ["西日暮里","にしにっぽり",4,"#7a8a99","西日暮里","city"],
  ["田端","たばた",4,"#4a9e8f","田端文士村","books"],
  ["駒込","こまごめ",3,"#e68aa8","六義園","garden"],
  ["巣鴨","すがも",4,"#c95c5c","とげぬき地蔵","food"],
  ["大塚","おおつか",5,"#5c7ab8","都電荒川線","train"],
  ["池袋","いけぶくろ",12,"#e8842e","いけふくろう","city"],
  ["目白","めじろ",3,"#7ab85c","目白庭園","garden"],
  ["高田馬場","たかだのばば",6,"#2e9be6","鉄腕アトムの街","toys"],
  ["新大久保","しんおおくぼ",4,"#e65c5c","コリアンタウン","food"],
  ["新宿","しんじゅく",20,"#3a6ad8","新宿 高層ビル","city"],
  ["代々木","よよぎ",5,"#39b8a6","代々木","garden"],
  ["原宿","はらじゅく",5,"#e65c9e","竹下通り","toys"],
  ["渋谷","しぶや",12,"#2eb8a6","スクランブル交差点","city"],
  ["恵比寿","えびす",7,"#b8862e","恵比寿ガーデンプレイス","city"],
  ["目黒","めぐろ",6,"#5ca85c","目黒川 さくら","garden"],
  ["五反田","ごたんだ",6,"#7a6ad8","五反田","city"],
  ["大崎","おおさき",8,"#4a8ab8","大崎 ゲートシティ","city"],
  ["品川","しながわ",10,"#2e7fb8","品川 高輪口","train"],
  ["高輪ゲートウェイ","たかなわげーとうぇい",6,"#8ab83a","高輪ゲートウェイ","city"],
  ["田町","たまち",5,"#b85c7a","田町 慶應仲通り","food"],
  ["浜松町","はままつちょう",6,"#3a9e7a","東京モノレール","train"],
  ["新橋","しんばし",7,"#c9862e","SL広場","train"],
  ["有楽町","ゆうらくちょう",6,"#8a5cb8","有楽町 ガード下","food"]
];
/* 乗り換え案内 (実際に使われている案内に準拠) と ローマ字 */
var TRANSFERS = [
  "東海道線、中央線、京浜東北線、横須賀線、総武線快速、京葉線、丸ノ内線",
  "京浜東北線、中央線、銀座線",
  "京浜東北線、総武線各駅停車、日比谷線、つくばエクスプレス",
  "京浜東北線、銀座線、大江戸線",
  "京浜東北線、宇都宮線、高崎線、常磐線、銀座線、日比谷線",
  "京浜東北線",
  "京浜東北線、常磐線、京成線、日暮里・舎人ライナー",
  "千代田線、日暮里・舎人ライナー",
  "京浜東北線",
  "南北線",
  "三田線",
  "都電荒川線",
  "埼京線、湘南新宿ライン、東武東上線、西武池袋線、丸ノ内線、有楽町線、副都心線",
  "",
  "西武新宿線、東西線",
  "",
  "中央線、埼京線、湘南新宿ライン、小田急線、京王線、丸ノ内線、都営新宿線、都営大江戸線",
  "中央線・総武線各駅停車、都営大江戸線",
  "千代田線",
  "埼京線、湘南新宿ライン、東急東横線、東急田園都市線、京王井の頭線、銀座線、半蔵門線、副都心線",
  "埼京線、湘南新宿ライン、日比谷線",
  "東急目黒線、南北線、三田線",
  "東急池上線、浅草線",
  "埼京線、湘南新宿ライン、りんかい線",
  "東海道線、京浜東北線、横須賀線、京急線",
  "京浜東北線",
  "京浜東北線、三田線、浅草線",
  "京浜東北線、東京モノレール、大江戸線、浅草線",
  "東海道線、京浜東北線、横須賀線、銀座線、浅草線、ゆりかもめ",
  "京浜東北線、有楽町線、丸ノ内線、銀座線、日比谷線、千代田線"
];
var ROMAJI = ["Tokyo","Kanda","Akihabara","Okachimachi","Ueno","Uguisudani","Nippori",
  "Nishi-Nippori","Tabata","Komagome","Sugamo","Otsuka","Ikebukuro","Mejiro","Takadanobaba",
  "Shin-Okubo","Shinjuku","Yoyogi","Harajuku","Shibuya","Ebisu","Meguro","Gotanda","Osaki",
  "Shinagawa","Takanawa Gateway","Tamachi","Hamamatsucho","Shinbashi","Yurakucho"];
var HUBS = [12,16,19,24,0,4];  // 池袋・新宿・渋谷・品川・東京・上野 (方面表示用)
var SHOP_KINDS = [
  ["ラーメン","#e65c5c"],["パン屋","#e8a812"],["本屋","#2e7fb8"],["花屋","#e65c9e"],
  ["カフェ","#b07a45"],["ゲーム","#7a5ce0"],["薬局","#39b8a6"],["そば","#8a9a3a"],
  ["ケーキ","#e68aa8"],["おもちゃ","#ff8c1a"],["寿司","#2e9be6"],["コンビニ","#12a150"],
  ["たこ焼き","#c94f38"],["文房具","#5c7ab8"],["時計屋","#8a6a3a"],["くつ屋","#4a9e8f"]
];
var VIEW_KINDS = ["dogs","books","toys","garden","food","city","train"];
var VIEW_TEXT = {
  dogs:"あられと ぽんずの へやだ！ わんわん！",
  books:"本が いっぱい！ えほんの へやだよ",
  toys:"おもちゃ売り場！ くまさんが いるよ",
  garden:"おにわが 見える。お花が さいているよ",
  food:"フードコートだ！ いい におい",
  city:"まちが ぜんぶ 見える！ すごい ながめだ",
  train:"ホームに でんしゃが 来たよ！"
};

function seededRand(seed){
  var s = seed * 2654435761 % 4294967296;
  return function(){
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
function darken(hex, f){
  var n = parseInt(hex.slice(1), 16);
  var r = Math.round(((n>>16)&255)*f), g = Math.round(((n>>8)&255)*f), b = Math.round((n&255)*f);
  return "rgb(" + r + "," + g + "," + b + ")";
}

var DISTRICTS={
  heritage:{name:"れんがと歴史の街",art:"station-heritage",wall:"#ab5f48",roof:"#42666a",road:"#8e776d",shops:[["喫茶店","#966446"],["本屋","#697590"],["洋菓子","#bf7a83"],["駅弁","#b77248"]],height:1.04,trees:1},
  downtown:{name:"にぎやかな繁華街",art:"station-downtown",wall:"#dcc1b2",roof:"#514e7e",road:"#555767",shops:[["ファッション","#b96188"],["カフェ","#976748"],["映画館","#7664ad"],["百貨店","#367d86"]],height:1.16,trees:0},
  park:{name:"緑と公園の街",art:"station-park",wall:"#eee2c3",roof:"#5a8460",road:"#968b70",shops:[["花屋","#d9879b"],["和菓子","#b58755"],["パン屋","#ce983e"],["絵本","#6d9775"]],height:.73,trees:3},
  tech:{name:"電気とカルチャーの街",art:"station-tech",wall:"#d1dce4",roof:"#426c9d",road:"#5d6477",shops:[["ゲーム","#8c62ae"],["電気店","#399ca7"],["模型店","#db8555"],["おもちゃ","#d99538"]],height:1.17,trees:0},
  waterfront:{name:"水辺と鉄道の街",art:"station-waterfront",wall:"#e2e7de",roof:"#428496",road:"#738c91",shops:[["駅弁","#d3894f"],["海風カフェ","#438f9a"],["寿司","#4b91af"],["鉄道の本","#6f829b"]],height:.9,trees:1},
  suburb:{name:"小さな商店街",art:"station-suburb",wall:"#d9ceb5",roof:"#996d54",road:"#8b8274",shops:[["パン屋","#ce943e"],["おそば","#849858"],["八百屋","#6c9a63"],["小さな本屋","#6586a4"]],height:.67,trees:2}
};
var Y_THEME=["heritage","heritage","tech","downtown","park","suburb","suburb","suburb","heritage","park","suburb","waterfront","downtown","park","tech","downtown","downtown","park","downtown","downtown","heritage","park","waterfront","waterfront","waterfront","tech","suburb","waterfront","heritage","downtown"];
var S_THEME=["downtown","suburb","suburb","heritage","park","park","suburb","suburb","park","park","tech","suburb","downtown","park","park","suburb","downtown","suburb","suburb","park","suburb","park","downtown","park","suburb","park"];
var SPECIAL_ART={"新宿":"station-shinjuku","原宿":"station-harajuku","日暮里":"station-yanaka","新橋":"station-shimbashi","池袋":"station-ikebukuro","飯能":"station-hanno"};
function makeStation(d, i, line, code){
  var rnd = seededRand(i + 7 + (line === "seibu" ? 101 : 0));
  var theme=(line==="seibu"?S_THEME:Y_THEME)[i]||"suburb",district=DISTRICTS[theme];
  var shops = [];
  var sx = 1070;
  while(sx < 1480){
    var w = 140 + Math.floor(rnd()*55);
    shops.push({ x:sx, w:w, kind:district.shops[(i+shops.length)%district.shops.length],
                 h:Math.round((160 + Math.floor(rnd()*110))*district.height), awn:rnd() > 0.3,theme:theme });
    sx += w + 8;
  }
  var key = (line === "seibu" ? "s" : "y") + i;
  return {
    idx:i, line:line, seed:i + (line === "seibu" ? 40 : 0),
    name:d[0], kana:d[1], max:d[2], color:d[3], dark:darken(d[3],0.62),
    sign:d[4], topView:d[5], shops:shops, jy:code,theme:theme,district:district,art:SPECIAL_ART[d[0]]||district.art,
    elev:{ id:key, station:key, seed:i + (line === "seibu" ? 40 : 0), line:line,
           alley:false, x:820, max:d[2], color:d[3], dark:darken(d[3],0.62),
           kind: d[2] >= 12 ? "fast" : (i%3===0 ? "glass" : (i%3===1 ? "gold" : "wide")),
           name:d[0]+"駅", place:d[0]+"駅の エレベーター",
           carFloor:d[2], hallDoor:0, lantern:0, lanternFlash:0 },
    alleyElev:{ id:key+"a", station:key, seed:i + (line === "seibu" ? 40 : 0), line:line,
           alley:true, x:1180, max:3, color:"#e8842e", dark:"#a85a14",
           kind:"wood", name:"裏道", place:d[0]+" 裏道の エレベーター",
           carFloor:3, hallDoor:0, lantern:0, lanternFlash:0 }
  };
}
var STATIONS = STATION_DATA.map(function(d, i){
  return makeStation(d, i, "yamanote", "JY" + (i+1 < 10 ? "0" : "") + (i+1));
});

/* ================= 西武池袋線 (池袋 -> 保谷) ================= */
var SEIBU_DATA = [
  ["池袋","いけぶくろ",12,"#0072bc","西武池袋線","city"],
  ["椎名町","しいなまち",3,"#7ab85c","椎名町","garden"],
  ["東長崎","ひがしながさき",3,"#e8a812","東長崎","food"],
  ["江古田","えこだ",4,"#2e9be6","大学の街","books"],
  ["桜台","さくらだい",3,"#e68aa8","さくら並木","garden"],
  ["練馬","ねりま",8,"#39a86a","練馬城址公園","garden"],
  ["中村橋","なかむらばし",4,"#5c7ab8","中村橋","city"],
  ["富士見台","ふじみだい",3,"#7a6ad8","富士山が 見えるかも","city"],
  ["練馬高野台","ねりまたかのだい",4,"#39b8a6","練馬高野台","garden"],
  ["石神井公園","しゃくじいこうえん",6,"#2e9e6a","石神井公園の 池","garden"],
  ["大泉学園","おおいずみがくえん",6,"#e65c9e","アニメの街","toys"],
  ["保谷","ほうや",5,"#ff7a9e","うちへ はなバス","dogs"],
  ["ひばりヶ丘","ひばりがおか",6,"#39a8d8","ひばりヶ丘","city"],
  ["東久留米","ひがしくるめ",5,"#2e9e6a","黒目川","garden"],
  ["清瀬","きよせ",5,"#7ab85c","清瀬","garden"],
  ["秋津","あきつ",4,"#e8a812","秋津","food"],
  ["所沢","ところざわ",10,"#2e7fb8","所沢","city"],
  ["西所沢","にしところざわ",4,"#5c9e4a","西所沢","garden"],
  ["小手指","こてさし",6,"#e8842e","小手指","city"],
  ["狭山ヶ丘","さやまがおか",5,"#39b8a6","狭山ヶ丘","garden"],
  ["武蔵藤沢","むさしふじさわ",4,"#7a6ad8","武蔵藤沢","city"],
  ["稲荷山公園","いなりやまこうえん",3,"#4fae4a","稲荷山公園","garden"],
  ["入間市","いるまし",6,"#c95c5c","入間市","city"],
  ["仏子","ぶし",3,"#8a9a3a","仏子","garden"],
  ["元加治","もとかじ",3,"#b07a45","元加治","garden"],
  ["飯能","はんのう",8,"#2e9e8f","ムーミンバレーパーク方面","garden"]
];
var SEIBU = SEIBU_DATA.map(function(d, i){
  return makeStation(d, i, "seibu", "SI" + (i+1 < 10 ? "0" : "") + (i+1));
});
var SEIBU_ROMAJI = ["Ikebukuro","Shiinamachi","Higashi-Nagasaki","Ekoda","Sakuradai",
  "Nerima","Nakamura-bashi","Fujimidai","Nerima-Takanodai","Shakujii-koen",
  "Oizumi-gakuen","Hoya","Hibarigaoka","Higashi-Kurume","Kiyose","Akitsu",
  "Tokorozawa","Nishi-Tokorozawa","Kotesashi","Sayamagaoka","Musashi-Fujisawa",
  "Inariyama-koen","Irumashi","Bushi","Motokaji","Hanno"];
var SEIBU_TRANSFERS = [
  "山手線、埼京線、湘南新宿ライン、東武東上線、丸ノ内線、有楽町線、副都心線",
  "", "", "", "",
  "都営大江戸線", "", "", "", "", "",
  "はなバス", "", "", "",
  "武蔵野線", "西武新宿線", "西武狭山線", "", "", "", "", "", "", "", "",
  "西武秩父線、JR八高線"
];
var SEIBU_DOOR_OUT = ["右側","右側","左側","右側","左側","右側","左側","右側","左側","右側","左側","右側",
  "左側","右側","左側","右側","左側","右側","左側","右側","左側","右側","左側","右側","左側","右側"];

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

/* ================= resize / draw helpers ================= */
function resize(){
  var r = canvas.parentElement.getBoundingClientRect();
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(320, r.width); H = Math.max(260, r.height);
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
}
window.addEventListener("resize", resize);

function rr(x,y,w,h,r){
  r = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
function star(x,y,r,color){
  ctx.fillStyle = color; ctx.beginPath();
  for(var i=0;i<10;i++){
    var ang = -Math.PI/2 + i*Math.PI/5, rad = i%2 ? r*0.45 : r;
    var px = x + Math.cos(ang)*rad, py = y + Math.sin(ang)*rad;
    if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.stroke();
}
function heart(x,y,s,color){
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y + s*0.9);
  ctx.bezierCurveTo(x - s*1.3, y, x - s*0.7, y - s*1.1, x, y - s*0.35);
  ctx.bezierCurveTo(x + s*0.7, y - s*1.1, x + s*1.3, y, x, y + s*0.9);
  ctx.fill();
}
function signPlate(x, y, text, bg, fontPx){
  ctx.font = "800 " + (fontPx||21) + "px 'M PLUS Rounded 1c', sans-serif";
  var w = ctx.measureText(text).width + 34;
  if(bg){ ctx.fillStyle = bg; rr(x-w/2, y-19, w, 38, 12); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y+1);
  return w;
}
function cloud(x,y,s){
  ctx.beginPath();
  ctx.arc(x,y,26*s,0,Math.PI*2); ctx.arc(x+30*s,y+4*s,20*s,0,Math.PI*2);
  ctx.arc(x-30*s,y+6*s,19*s,0,Math.PI*2); ctx.arc(x+4*s,y-12*s,20*s,0,Math.PI*2);
  ctx.fill();
}
function drawTree(x, gy, s){
  if(travelArt && travelFacade("tree",x-67*s,gy-126*s,134*s,126*s,false))return;
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(x-5*s, gy-52*s, 10*s, 52*s);
  ctx.fillStyle = "#4fae4a";
  ctx.beginPath();
  ctx.arc(x, gy-86*s, 36*s, 0, Math.PI*2);
  ctx.arc(x-30*s, gy-62*s, 26*s, 0, Math.PI*2);
  ctx.arc(x+30*s, gy-62*s, 26*s, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = "#63c25c";
  ctx.beginPath(); ctx.arc(x-12*s, gy-96*s, 20*s, 0, Math.PI*2); ctx.fill();
}

/* ---- あられ (pointy ears) & ぽんず (floppy ears): white dogs ---- */
var travelArt = {};
Object.entries({"kid1": "assets/kid1.webp", "kid2": "assets/kid2.webp", "kididle": "assets/kididle.webp", "arare": "assets/arare.webp", "ponzu": "assets/ponzu.webp", "pigeon": "assets/pigeon.webp", "city": "assets/city.webp"}).forEach(function(pair){ var im = new Image(); im.src=pair[1]; travelArt[pair[0]]=im; });

Object.entries({"station": "assets/station.webp", "shop": "assets/shop.webp", "lift": "assets/lift.webp", "tree": "assets/tree.webp", "bush": "assets/bush.webp", "commuter1": "assets/commuter1.webp", "commuter2": "assets/commuter2.webp"}).forEach(function(pair){var im=new Image();im.src=pair[1];travelArt[pair[0]]=im;});

function travelFacade(name,x,y,w,h,flip){
  var im=travelArt[name];if(!im || !im.naturalWidth)return false;
  ctx.save();ctx.translate(x,y);if(flip){ctx.translate(w,0);ctx.scale(-1,1);}
  ctx.drawImage(im,0,0,w,h);ctx.restore();return true;
}
function paintTravelSprite(name,x,gy,h,face,bob,alpha,tilt){
  var im=travelArt[name];
  if(!im || !im.complete || !im.naturalWidth)return false;
  var w=h*im.naturalWidth/im.naturalHeight;
  ctx.save();ctx.globalAlpha=alpha==null?1:alpha;
  ctx.fillStyle="rgba(47,54,40,.17)";ctx.beginPath();ctx.ellipse(x,gy+2,w*.42,Math.max(3,h*.035),0,0,Math.PI*2);ctx.fill();
  ctx.translate(x,gy-(bob||0));ctx.scale(face||1,1);ctx.rotate(tilt||0);
  ctx.drawImage(im,-w*.5,-h,w,h);ctx.restore();return true;
}
function drawDog(x, gy, s, floppy, face, run, label, collar){
  var bob = run ? Math.abs(Math.sin(timeNow*13 + x*0.05))*7*s : Math.sin(timeNow*3 + x)*1.5*s;
  if(paintTravelSprite(floppy?"ponzu":"arare",x,gy,96*s,face,bob,1,run?Math.sin(timeNow*13+x*.05)*.045:0)){
    if(label){ctx.save();ctx.font="800 15px sans-serif";var lw=ctx.measureText(label).width+18;
      ctx.fillStyle="rgba(255,249,235,.96)";rr(x-lw/2,gy-119*s-bob,lw,24,12);ctx.fill();
      ctx.fillStyle="#534635";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(label,x,gy-107*s-bob);ctx.restore();}
    return;
  }
  var wag = Math.sin(timeNow*10 + x)*0.5;
  ctx.save();
  ctx.translate(x, gy - bob);
  ctx.scale((face||1)*s, s);
  ctx.fillStyle = "rgba(60,80,60,.22)";
  ctx.beginPath(); ctx.ellipse(0, bob/s + 2, 30, 6, 0, 0, Math.PI*2); ctx.fill();
  // tail
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-30,-34);
  ctx.quadraticCurveTo(-46,-48 + wag*8, -42,-62 + wag*10); ctx.stroke();
  ctx.strokeStyle = "rgba(180,190,200,.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-30,-34);
  ctx.quadraticCurveTo(-46,-48 + wag*8, -42,-62 + wag*10); ctx.stroke();
  // legs
  var sw = run ? Math.sin(timeNow*13 + x*0.05)*13 : 0;
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-20,-18); ctx.lineTo(-20+sw,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20,-18); ctx.lineTo(20-sw,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8,-18); ctx.lineTo(-8-sw,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30,-18); ctx.lineTo(30+sw,-2); ctx.stroke();
  // fluffy body
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.ellipse(2,-36,38,24,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(-24,-44,17,0,Math.PI*2); ctx.arc(24,-46,18,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "rgba(180,190,200,.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(2,-36,38,24,0,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  // head
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(40,-58,21,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(56,-50,13,10,0,0,Math.PI*2); ctx.fill();   // muzzle
  if(floppy){
    ctx.fillStyle = "#f3e2c8";
    ctx.beginPath(); ctx.ellipse(28,-58,9,17,0.35,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(46,-72,8,14,-0.3,0,Math.PI*2); ctx.fill();
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(26,-72); ctx.lineTo(30,-94); ctx.lineTo(40,-76); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(44,-76); ctx.lineTo(54,-94); ctx.lineTo(58,-72); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffc9d6";
    ctx.beginPath(); ctx.moveTo(30,-76); ctx.lineTo(32,-88); ctx.lineTo(37,-77); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(48,-78); ctx.lineTo(53,-88); ctx.lineTo(55,-76); ctx.closePath(); ctx.fill();
  }
  // collar
  ctx.strokeStyle = collar; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(34,-44,15,0.2*Math.PI,0.95*Math.PI); ctx.stroke();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(30,-30,4.5,0,Math.PI*2); ctx.fill();
  // face
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.arc(46,-60,3.4,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(67,-53,4.5,3.6,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#b35c2e"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(58,-44,6,0.1*Math.PI,0.7*Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(255,140,150,.75)";
  ctx.beginPath(); ctx.arc(52,-48,5,0,Math.PI*2); ctx.fill();
  ctx.restore();
  if(label){
    ctx.font = "800 15px 'M PLUS Rounded 1c', sans-serif";
    var w = ctx.measureText(label).width + 18;
    ctx.fillStyle = "rgba(255,255,255,.92)";
    rr(x-w/2, gy-118*s-bob, w, 24, 12); ctx.fill();
    ctx.fillStyle = "#173a4d"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, x, gy-106*s-bob);
  }
}
function drawDogsPair(cx, gy, s, run){
  var t = timeNow;
  var a = run ? Math.sin(t*1.6)*70 : Math.sin(t*1.2)*16;
  var p = run ? Math.sin(t*1.6 + 2.4)*70 : Math.sin(t*1.2 + 2.4)*16;
  drawDog(cx + a - 46, gy, s, false, Math.cos(t*1.6) >= 0 ? 1 : -1, run, "あられ", "#2e9be6");
  drawDog(cx + p + 52, gy, s*0.82, true, Math.cos(t*1.6 + 2.4) >= 0 ? 1 : -1, run, "ぽんず", "#ff5252");
}

/* ---- character ---- */
function drawChar(x, gy, scale, opts){
  opts = opts || {};
  var s = scale || 1;
  var bob = walking && !opts.still ? Math.abs(Math.sin(walkPhase))*5*s : Math.sin(timeNow*2.2)*1.6*s;
  var legSwing = walking && !opts.still ? Math.sin(walkPhase)*16*s : 0;
  var f = opts.face || facing;
  // Contact/stance poses rather than exposed stick joints.
  var stride=walking&&!opts.still, gait=(walkPhase/(Math.PI/2))%4;
  var pose=!stride?"kididle":(gait<1?"kid1":gait<2?"kididle":gait<3?"kid2":"kididle");
  if(paintTravelSprite(pose,x,gy,158*s,f,bob,opts.alpha,stride?Math.sin(walkPhase)*.023:0))return;
  ctx.save();
  if(opts.alpha != null) ctx.globalAlpha = opts.alpha;
  ctx.translate(x, gy - bob);
  ctx.scale(f*s, s);
  ctx.fillStyle = "rgba(60,80,60,.25)";
  ctx.beginPath(); ctx.ellipse(0, bob/s + 2, 26, 7, 0, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#2b4a8f"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4,-46); ctx.lineTo(-4+legSwing,-8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6,-46); ctx.lineTo(6-legSwing,-8); ctx.stroke();
  ctx.fillStyle = "#ff5252";
  rr(-14+legSwing, -12, 22, 10, 5); ctx.fill();
  rr(-4-legSwing, -12, 22, 10, 5); ctx.fill();
  ctx.fillStyle = "#ff8c1a"; rr(-21,-98,44,56,16); ctx.fill();
  ctx.fillStyle = "#ffb020"; rr(-21,-98,44,16,8); ctx.fill();
  ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(14,-88); ctx.lineTo(26 - legSwing*0.7, -56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14,-88); ctx.lineTo(-24 + legSwing*0.5, -58); ctx.stroke();
  ctx.fillStyle = "#f2b183";
  ctx.beginPath(); ctx.arc(26-legSwing*0.7,-54,7,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(-24+legSwing*0.5,-56,7,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(2,-122,25,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#2e9be6";
  ctx.beginPath(); ctx.arc(2,-128,26,Math.PI,0); ctx.closePath(); ctx.fill();
  rr(16,-134,26,9,4); ctx.fill();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(2,-152,6,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.arc(13,-120,3.2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#b35c2e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(13,-110,7,0.15*Math.PI,0.75*Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(255,140,150,.7)";
  ctx.beginPath(); ctx.arc(20,-110,5.5,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
function drawPerson(x, gy, s, shirt, face, ph){
  var sw = Math.sin(timeNow*8 + ph)*10*s;
  if(paintTravelSprite(Math.floor(Math.abs(ph))%2?"commuter1":"commuter2",x,gy,118*s,face,Math.abs(sw)*.12,1,Math.sin(timeNow*5+ph)*.018))return;
  ctx.save(); ctx.translate(x, gy); ctx.scale(face*s, s);
  ctx.strokeStyle = "#445"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0,-42); ctx.lineTo(sw,-4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-42); ctx.lineTo(-sw,-4); ctx.stroke();
  ctx.fillStyle = shirt; rr(-15,-88,30,50,12); ctx.fill();
  ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(10,-80); ctx.lineTo(18-sw*0.6,-50); ctx.stroke();
  ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(2,-104,17,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#4a3525"; ctx.beginPath(); ctx.arc(0,-112,17,Math.PI,0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/* ================= drawing: street (ごちゃごちゃ) ================= */
Object.values(DISTRICTS).map(function(d){return d.art;}).concat(Object.values(SPECIAL_ART)).forEach(function(a){var im=new Image();im.src="art/"+a+".webp";travelArt[a]=im;});
function drawSky(){
  var im=travelArt[station().art]||travelArt.city;
  if(!im.complete||!im.naturalWidth)im=travelArt.city;
  if(im && im.complete && im.naturalWidth){
    var ih=H*.97, iw=Math.max(W,ih*im.naturalWidth/im.naturalHeight), scroll=camX*.25+(station().seed%9)*58;
    var tile=Math.floor(scroll/iw), off=scroll-tile*iw;
    ctx.fillStyle="#ecedda";ctx.fillRect(0,0,W,H);
    for(var i=-1;i<=1;i++){
      ctx.save();ctx.translate(i*iw-off,0);if(Math.abs(i+tile)%2){ctx.translate(iw,0);ctx.scale(-1,1);}
      ctx.drawImage(im,0,0,iw+1,ih);ctx.restore();
    }
    ctx.fillStyle=station().theme==="tech"?"rgba(37,42,82,.07)":station().theme==="park"?"rgba(242,247,198,.055)":"rgba(255,248,222,.06)";ctx.fillRect(0,0,W,H);return;
  }
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#7ecdf2"); g.addColorStop(0.55,"#c4ecfb"); g.addColorStop(1,"#eaf9ff");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.arc(W-84, 66, 34, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "rgba(255,217,77,.35)";
  ctx.beginPath(); ctx.arc(W-84, 66, 50, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.92)";
  for(var i=0;i<8;i++){
    var cx = ((i*560 + 120 - camX*0.16) % (W+420) + W+420) % (W+420) - 210;
    cloud(cx, 40 + (i%3)*36, 0.75 + (i%3)*0.2);
  }
  // distant towers
  for(var j=0;j<12;j++){
    var bx = ((j*390 + station().seed*97 - camX*0.38) % (W+480) + W+480) % (W+480) - 240;
    var bh = 130 + ((j*67 + station().seed*31) % 170);
    ctx.fillStyle = j%2 ? "rgba(150,195,220,.5)" : "rgba(170,210,232,.5)";
    ctx.fillRect(bx, groundY()-bh, 140, bh);
    ctx.fillStyle = "rgba(255,255,255,.45)";
    for(var wy=groundY()-bh+16; wy<groundY()-18; wy+=30)
      for(var wx=bx+14; wx<bx+122; wx+=34) ctx.fillRect(wx, wy, 18, 16);
  }
}
function drawElevatedTrain(){
  // Yamanote line on a viaduct behind the shops; a train passes now and then
  var gy = groundY(), ty = gy - 268;
  if(ty < 30) return;
  ctx.fillStyle = "rgba(120,140,155,.85)";
  ctx.fillRect(0, ty+44, W, 10);
  for(var px = -(camX*0.7 % 260); px < W; px += 260) ctx.fillRect(px, ty+54, 16, gy-ty-54);
  ctx.strokeStyle = "rgba(90,110,125,.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, ty-16); ctx.lineTo(W, ty-16); ctx.stroke();
  var cycle = (timeNow*160 + station().seed*700) % (W + 2600);
  var tx = cycle - 1300;
  if(tx > -700 && tx < W + 100)
    drawTrainCar(tx, ty, 0.62, 0, false,
      line === "seibu" ? "#0072bc" : "#80c241",
      line === "seibu" ? "西武池袋線" : "山手線");
}
function drawTrainCar(x, y, s, doorOpenAmt, front, stripe, label){
  stripe = stripe || "#80c241"; label = label || "山手線";
  // silver body, Yamanote green stripe (E235 style), y = rail level
  var w = 520*s, h = 118*s, top = y - h;
  ctx.fillStyle = "#e8ecee"; rr(x, top, w, h, 16*s); ctx.fill();
  ctx.strokeStyle = "rgba(90,110,125,.5)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = stripe; ctx.fillRect(x, top + h*0.52, w, h*0.20);
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x, top + h*0.52, w, 4*s);
  // windows
  ctx.fillStyle = "#bfe0f2";
  for(var wx = x + 26*s; wx < x + w - 60*s; wx += 62*s){
    rr(wx, top + h*0.16, 46*s, h*0.28, 6*s); ctx.fill();
  }
  // doors (4 per car)
  for(var d=0; d<4; d++){
    var dx = x + (52 + d*122)*s, dw = 56*s, dy = top + h*0.14, dh = h*0.78;
    ctx.fillStyle = "#39434b"; rr(dx-3, dy-3, dw+6, dh+3, 6*s); ctx.fill();
    ctx.fillStyle = "#fff6dd"; ctx.fillRect(dx, dy, dw, dh);
    var op = dw/2 * doorOpenAmt;
    ctx.fillStyle = "#cfd8dd";
    ctx.fillRect(dx - op, dy, dw/2, dh);
    ctx.fillRect(dx + dw/2 + op, dy, dw/2, dh);
    ctx.fillStyle = stripe;
    ctx.fillRect(dx - op, dy + dh*0.49, dw/2, dh*0.20);
    ctx.fillRect(dx + dw/2 + op, dy + dh*0.49, dw/2, dh*0.20);
    ctx.fillStyle = "#9fc6dd";
    rr(dx+7*s-op, dy+8*s, dw/2-14*s, dh*0.3, 4*s); ctx.fill();
    rr(dx+dw/2+7*s+op, dy+8*s, dw/2-14*s, dh*0.3, 4*s); ctx.fill();
  }
  // destination display
  ctx.fillStyle = "#14181c"; rr(x + w*0.42, top + 6*s, w*0.16, 16*s, 4*s); ctx.fill();
  ctx.fillStyle = "#ffb020"; ctx.font = "800 " + Math.round(12*s) + "px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, x + w*0.5, top + 15*s);
  // wheels / skirt
  ctx.fillStyle = "#39434b"; ctx.fillRect(x + 10*s, y - 8*s, w - 20*s, 10*s);
  ctx.beginPath();
  ctx.arc(x+70*s, y+2, 13*s, 0, Math.PI*2); ctx.arc(x+150*s, y+2, 13*s, 0, Math.PI*2);
  ctx.arc(x+w-150*s, y+2, 13*s, 0, Math.PI*2); ctx.arc(x+w-70*s, y+2, 13*s, 0, Math.PI*2);
  ctx.fill();
  if(front){
    ctx.fillStyle = stripe; rr(x + w - 26*s, top + 8*s, 24*s, h - 16*s, 10*s); ctx.fill();
    ctx.fillStyle = "#fff6c9";
    ctx.beginPath(); ctx.arc(x+w-14*s, top+h*0.34, 7*s, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w-14*s, top+h*0.66, 7*s, 0, Math.PI*2); ctx.fill();
  }
}
function drawGroundStreet(){
  var gy = groundY();
  ctx.fillStyle = "#cfd8dd"; ctx.fillRect(0, gy-8, W, 12);            // sidewalk
  ctx.fillStyle = "#aebfc7";
  var off = -(camX % 72);
  for(var x=off; x<W; x+=72) ctx.fillRect(x, gy-8, 3, 12);
  var asphalt=ctx.createLinearGradient(0,gy+4,0,H);asphalt.addColorStop(0,station().district.road);asphalt.addColorStop(1,"#4b5755");
  ctx.fillStyle=asphalt;ctx.fillRect(0,gy+4,W,H-gy);
  ctx.fillStyle="rgba(35,49,44,.20)";ctx.fillRect(0,gy+4,W,5);          // road
  ctx.fillStyle = "#ffd94d";
  var off2 = -(camX % 120);
  for(var x2=off2; x2<W; x2+=120) ctx.fillRect(x2, gy + (H-gy)*0.55, 56, 6);
  // tactile paving strip
  ctx.fillStyle = "#f2c94c"; ctx.fillRect(0, gy+16, W, 7);
  ctx.fillStyle = "rgba(160,110,0,.5)";
  var off3 = -(camX % 26);
  for(var x3=off3; x3<W; x3+=26){ ctx.beginPath(); ctx.arc(x3, gy+19.5, 2.6, 0, Math.PI*2); ctx.fill(); }
}
function drawShop(shop){
  var gy = groundY(), x = shop.x - camX;
  if(x + shop.w < -60 || x > W + 60) return;
  var bh = Math.min(shop.h, gy - 40), by = gy - bh;
  var kind = shop.kind;
  if((shop.theme==="suburb"||shop.theme==="heritage"||shop.theme==="park")&&travelFacade("shop",x,by,shop.w,bh,Math.round(shop.x)%2===0)){
    var sy=gy-bh*.51;
    ctx.save();ctx.fillStyle="#4c3726";ctx.font="800 "+Math.min(19,Math.max(12,shop.w/(kind[0].length+1)*.75))+"px sans-serif";ctx.textBaseline="middle";ctx.textAlign="center";
    ctx.fillText(kind[0],x+shop.w*.5,sy,shop.w*.48);
    ctx.restore();
    // Color-coded shop flag, retaining useful storefront identification.
    ctx.save();ctx.fillStyle=kind[1];rr(x+shop.w-12,by+bh*.26,22,64,5);ctx.fill();
    ctx.fillStyle="#fff8e8";ctx.font="700 12px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
    for(var k=0;k<Math.min(4,kind[0].length);k++)ctx.fillText(kind[0][k],x+shop.w-1,by+bh*.26+12+k*13);
    ctx.restore();return;
  }
  ctx.fillStyle = station().theme==="tech"?"#bbc9dc":station().theme==="downtown"?"#ead8d5":["#fdf3e0","#fdeef3","#eef7f4","#fff6dd","#eef3fb"][(shop.x/10|0) % 5];
  rr(x, by, shop.w, bh, 8); ctx.fill();
  ctx.strokeStyle = "rgba(90,120,140,.3)"; ctx.lineWidth = 2.5; ctx.stroke();
  // upper windows
  for(var wy=by+16; wy<gy-128; wy+=46)
    for(var wx=x+14; wx<x+shop.w-40; wx+=48){
      ctx.fillStyle = "#bfe6f7"; rr(wx, wy, 34, 28, 5); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect(wx+4, wy+4, 10, 20);
    }
  // sign band
  ctx.fillStyle = kind[1]; rr(x-4, gy-122, shop.w+8, 40, 9); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 24px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(kind[0], x + shop.w/2, gy-101);
  // vertical sign (ごちゃごちゃ)
  ctx.fillStyle = kind[1]; rr(x + shop.w - 8, by + 26, 30, 96, 8); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "800 19px 'M PLUS Rounded 1c',sans-serif";
  var label = kind[0];
  for(var i=0;i<Math.min(4,label.length);i++) ctx.fillText(label[i], x + shop.w + 7, by + 48 + i*23);
  // awning
  if(shop.awn){
    for(var a=0;a<6;a++){
      ctx.fillStyle = a%2 ? "#ffffff" : kind[1];
      ctx.beginPath();
      var ax = x + 6 + a*(shop.w-12)/6;
      ctx.moveTo(ax, gy-82); ctx.lineTo(ax+(shop.w-12)/6, gy-82);
      ctx.lineTo(ax+(shop.w-12)/6-4, gy-62); ctx.lineTo(ax+4, gy-62);
      ctx.closePath(); ctx.fill();
    }
  }
  // storefront glass + door + noren
  ctx.fillStyle = "#cdeffb"; rr(x+12, gy-78, shop.w-76, 70, 6); ctx.fill();
  ctx.strokeStyle = "rgba(90,120,140,.45)"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath(); ctx.moveTo(x+26, gy-8); ctx.lineTo(x+58, gy-78); ctx.lineTo(x+78, gy-78); ctx.lineTo(x+46, gy-8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = kind[1];
  for(var n=0;n<3;n++) ctx.fillRect(x + shop.w - 58 + n*17, gy-78, 15, 34);
  ctx.fillStyle = "#8a5a33"; rr(x + shop.w - 60, gy-44, 48, 36, 4); ctx.fill();
  // crates / menu board
  ctx.fillStyle = "#c98a54"; ctx.fillRect(x+8, gy-24, 26, 24); ctx.fillRect(x+14, gy-44, 22, 20);
  ctx.fillStyle = "#fff"; rr(x + shop.w - 96, gy-40, 30, 40, 4); ctx.fill();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = kind[1]; ctx.font = "800 13px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText("おすすめ", x + shop.w - 81, gy-28);
  ctx.fillStyle = "#173a4d"; ctx.fillText("★", x + shop.w - 81, gy-12);
}
function drawStationBuilding(){
  var st = station(), gy = groundY();
  var x = 380 - camX;
  var lineColor = line === "seibu" ? "#0072bc" : "#80c241";
  if(x < -420 || x > W + 420) return;
  var d=st.district,bw=st.theme==="suburb"?360:st.theme==="park"?384:430,bx=x-bw/2,bh=Math.min(300*d.height,gy-45),by=gy-bh;
  var brick = st.theme==="heritage";
  if(st.theme==="suburb"&&travelFacade("station",bx,by-12,bw,bh+12,st.seed%2===1)){
    // The blank entrance plaque receives the current real station name dynamically.
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#503b2c";
    ctx.font="800 18px sans-serif";ctx.fillText(st.name+"駅",x,gy-(bh+12)*.435,98);
    ctx.restore();
    signPlate(x,by-27,st.jy+"  "+st.name+"駅",lineColor,20);
    signPlate(x,gy-65, line==="seibu"?(seibuIdx<25?"飯能方面":"池袋方面"):"かいさつ・でんしゃ",line==="seibu"?"#33749d":"#54835a",16);
    return;
  }
  ctx.fillStyle = d.wall;
  rr(bx, by, bw, bh, 14); ctx.fill();
  ctx.strokeStyle = "rgba(90,120,140,.35)"; ctx.lineWidth = 3; ctx.stroke();
  if(brick){
    ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 2;
    for(var ly=by+18; ly<gy-10; ly+=18){ ctx.beginPath(); ctx.moveTo(bx+6,ly); ctx.lineTo(bx+bw-6,ly); ctx.stroke(); }
    ctx.fillStyle = d.roof;
    ctx.beginPath(); ctx.moveTo(bx-14, by+6); ctx.lineTo(x, by-58); ctx.lineTo(bx+bw+14, by+6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, by+34, 24, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#333"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, by+34); ctx.lineTo(x, by+18);
    ctx.moveTo(x, by+34); ctx.lineTo(x+12, by+40); ctx.stroke();
  } else {
    ctx.fillStyle=d.roof;rr(bx-9,by-9,bw+18,42,9);ctx.fill();
    if(st.theme==="park"){ctx.beginPath();ctx.moveTo(bx-20,by+18);ctx.lineTo(x,by-61);ctx.lineTo(bx+bw+20,by+18);ctx.closePath();ctx.fill();}
    else if(st.theme==="tech"||st.theme==="downtown"){
      for(var tower=0;tower<3;tower++){var xx=bx+15+tower*(bw/3),hh=30+(st.seed+tower*19)%55;ctx.fillStyle=tower%2?"#a0b9c5":"#7d9cb3";rr(xx,by-hh,bw/3-14,hh+28,4);ctx.fill();ctx.strokeStyle="#e2ebee";ctx.lineWidth=3;for(var ll=xx+12;ll<xx+bw/3-17;ll+=21)ctx.strokeRect(ll,by-hh+8,11,hh-5);}
    }else{ctx.fillStyle="#bed4d9";rr(bx+10,by-22,bw-20,30,8);ctx.fill();}
    ctx.fillStyle=lineColor;ctx.fillRect(bx,by+20,bw,13);
    for(var wy=by+58; wy<gy-120; wy+=50)
      for(var wx=bx+24; wx<bx+bw-56; wx+=62){
        if(Math.abs(wx+20-x) < 96) continue;
        ctx.fillStyle = "#bfe6f7"; rr(wx, wy, 42, 32, 6); ctx.fill();
      }
  }
  // station name sign (JR style)
  ctx.fillStyle = "#ffffff"; rr(x-150, gy-212, 300, 58, 10); ctx.fill();
  ctx.strokeStyle = "#333"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = lineColor; ctx.fillRect(x-150, gy-212, 300, 12);
  ctx.fillStyle = "#173a4d"; ctx.font = "800 34px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(st.name + "駅", x + 18, gy-178);
  ctx.fillStyle = lineColor; rr(x-140, gy-202, 52, 38, 8); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 19px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText(st.jy, x-114, gy-182);
  // entrance + ticket gates
  ctx.fillStyle = "#2c3942"; rr(x-108, gy-132, 216, 132, 10); ctx.fill();
  ctx.fillStyle = "#fff3da"; rr(x-98, gy-122, 196, 122, 8); ctx.fill();
  for(var gI=0; gI<3; gI++){
    var gx = x - 78 + gI*62;
    ctx.fillStyle = "#d7dee2"; rr(gx, gy-58, 34, 58, 7); ctx.fill();
    ctx.strokeStyle = "#8d9aa2"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lineColor; ctx.beginPath(); ctx.arc(gx+17, gy-46, 8, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 11px sans-serif"; ctx.fillText("IC", gx+17, gy-45);
    ctx.fillStyle = "#39434b"; ctx.fillRect(gx+30, gy-40, 5, 26);
  }
  signPlate(x, gy-146,
    line === "seibu" ? (seibuIdx < 25 ? "かいさつ ・ 飯能方面" : "かいさつ ・ 池袋方面")
                     : "かいさつ ・ でんしゃ",
    line === "seibu" ? "#0072bc" : "#12a150", 18);
  // landmark sign
  signPlate(x, by + (brick ? 84 : 62), st.sign, st.color, 19);
}

function drawTransferGate(){
  var gy = groundY(), x = 215 - camX;
  if(x < -200 || x > W + 200) return;
  if(line === "seibu" && seibuIdx === 11){
    // はなバス乗り場 (保谷駅北口)
    ctx.fillStyle = "#8a6a7a"; ctx.fillRect(x-4, gy-190, 8, 190);
    ctx.fillStyle = "#fff"; rr(x-58, gy-252, 116, 66, 14); ctx.fill();
    ctx.strokeStyle = "#e65c9e"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#e65c9e"; ctx.font = "800 24px 'M PLUS Rounded 1c',sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("はなバス", x, gy-230);
    ctx.fillStyle = "#7a4a63"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
    ctx.fillText("保谷駅北口", x, gy-204);
    // little flower on the sign
    for(var fi=0; fi<5; fi++){
      var fa = fi/5*Math.PI*2;
      ctx.fillStyle = "#ffb3d1";
      ctx.beginPath(); ctx.arc(x-44+Math.cos(fa)*7, gy-242+Math.sin(fa)*7, 6, 0, Math.PI*2); ctx.fill();
    }
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x-44, gy-242, 5, 0, Math.PI*2); ctx.fill();
    signPlate(x, gy-272, "バスのりば", "#e65c9e", 18);
    return;
  }
  var isIkebukuro = line === "yamanote" && stationIdx === 12;
  if(!isIkebukuro && line !== "seibu") return;
  // blue Seibu entrance arch in the station facade
  ctx.fillStyle = "#0a4a7a"; rr(x-62, gy-168, 124, 168, 12); ctx.fill();
  ctx.fillStyle = "#eaf6ff"; rr(x-50, gy-128, 100, 128, 8); ctx.fill();
  ctx.fillStyle = "#bfe0f2";
  for(var stp=0; stp<4; stp++) ctx.fillRect(x-50, gy-24-stp*22, 100, 9);
  signPlate(x, gy-188, isIkebukuro ? "西武池袋線" : "池袋方面", "#0072bc", 21);
  ctx.fillStyle = "#fff"; ctx.font = "800 14px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(isIkebukuro ? "のりかえ" : "西武池袋線", x, gy-150);
  ctx.fillStyle = "#0072bc"; rr(x-24, gy-146, 48, 26, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText("SI01", x, gy-132);
}

function drawAlleyEntrance(){
  var gy = groundY(), x = 1740 - camX;
  if(x < -260 || x > W + 260) return;
  ctx.fillStyle = "#6a4a3a"; rr(x-118, gy-252, 236, 252, 10); ctx.fill();
  ctx.fillStyle = "#3a2c26"; rr(x-84, gy-216, 168, 216, 60); ctx.fill();
  var g = ctx.createLinearGradient(0, gy-216, 0, gy);
  g.addColorStop(0,"rgba(255,190,90,.0)"); g.addColorStop(1,"rgba(255,190,90,.55)");
  ctx.fillStyle = g; rr(x-84, gy-216, 168, 216, 60); ctx.fill();
  // lanterns
  [-58, 0, 58].forEach(function(off, i){
    var ly = gy - 196 + Math.sin(timeNow*2 + i)*3;
    ctx.strokeStyle = "#2c2018"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x+off, gy-216); ctx.lineTo(x+off, ly-16); ctx.stroke();
    ctx.fillStyle = ["#ff8a5c","#ffd94d","#ff8fb2"][i];
    ctx.beginPath(); ctx.ellipse(x+off, ly, 17, 21, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(120,50,0,.8)"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("裏", x+off, ly+1);
  });
  signPlate(x, gy-268, "うらみち", "#c94f38", 22);
  ctx.fillStyle = "#fff"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("あられと ぽんずが いるかも", x, gy-236);
}
function drawVending(x, gy, color){
  ctx.fillStyle = color; rr(x-34, gy-118, 68, 118, 9); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#eaf7ff"; rr(x-26, gy-108, 40, 66, 5); ctx.fill();
  var cols = ["#ff5252","#ffb020","#2e9be6","#39b86a","#e65c9e","#7a5ce0"];
  for(var r=0;r<3;r++) for(var c=0;c<3;c++){
    ctx.fillStyle = cols[(r*3+c)%6];
    rr(x-21+c*13, gy-102+r*21, 9, 15, 3); ctx.fill();
  }
  ctx.fillStyle = "#39434b"; rr(x+18, gy-100, 10, 26, 3); ctx.fill();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x+23, gy-64, 6, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#2c3942"; rr(x-26, gy-34, 52, 24, 5); ctx.fill();
}
function drawDistrictFeature(){
  var st=station(), x=1580-camX, y=groundY(), d=st.district;
  if(x<-180||x>W+180)return;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#594a3c38";ctx.beginPath();ctx.ellipse(0,1,100,10,0,0,Math.PI*2);ctx.fill();
  if(st.theme==="park"){
    drawTree(-45,0,.80);drawTree(52,0,.62);
    ctx.fillStyle="#aacdd1";rr(-68,-22,136,24,12);ctx.fill();
    ctx.fillStyle="#e8ebe1";rr(-7,-78,14,65,4);ctx.fill();ctx.fillStyle="#74bbc2";ctx.fillRect(-3,-92,6,34);
  }else if(st.theme==="waterfront"){
    ctx.fillStyle="#d6e2db";rr(-76,-106,152,105,6);ctx.fill();
    ctx.fillStyle="#428496";rr(-68,-92,136,53,6);ctx.fill();
    ctx.strokeStyle="#fff7e5";ctx.lineWidth=5;for(var i=-55;i<65;i+=36){ctx.beginPath();ctx.moveTo(i,-87);ctx.lineTo(i,-42);ctx.stroke();}
    ctx.fillStyle="#d9ac63";rr(-65,-34,130,32,4);ctx.fill();
  }else if(st.theme==="tech"){
    ctx.fillStyle="#586281";rr(-62,-153,124,153,8);ctx.fill();
    for(var j=0;j<5;j++){ctx.fillStyle=["#e8a7aa","#78cad3","#f6d78b","#a8a3e4","#b0daa1"][j];rr(-52,-143+j*25,104,18,4);ctx.fill();}
  }else if(st.theme==="downtown"){
    ctx.fillStyle="#7c687e";rr(-61,-132,122,132,7);ctx.fill();
    ctx.fillStyle="#dcb5b3";rr(-52,-124,104,54,5);ctx.fill();
    ctx.fillStyle="#ecdba5";for(var k=0;k<4;k++)rr(-48+k*25,-65,20,48,4),ctx.fill();
    ctx.fillStyle="#d6dce4";ctx.fillRect(-62,-12,124,11);
  }else{
    ctx.fillStyle=d.wall;rr(-64,-108,128,108,6);ctx.fill();
    ctx.fillStyle=d.roof;ctx.beginPath();ctx.moveTo(-78,-105);ctx.lineTo(0,-158);ctx.lineTo(78,-105);ctx.closePath();ctx.fill();
    ctx.fillStyle="#d4e6d6";rr(-46,-93,29,39,4);ctx.fill();rr(18,-93,29,39,4);ctx.fill();ctx.fillStyle="#917055";rr(-13,-58,26,58,5);ctx.fill();
  }
  ctx.restore();
  signPlate(x,y-165,st.sign,st.color,Math.min(19,Math.max(12,180/(st.sign.length||1))));
  if(discovered[st.elev.station])star(x+76,y-151,14,"#ffd36b");
}
function drawStreetProps(){
  var gy = groundY(), st = station();
  var count=st.district.trees;
  for(var tr=0;tr<count;tr++){var treeX=80+tr*470+st.seed%4*22-camX;if(treeX>-110&&treeX<W+110)drawTree(treeX,gy,.69+tr*.07);}
  // utility poles + wires (ごちゃごちゃ)
  ctx.strokeStyle = "rgba(70,85,95,.75)"; ctx.lineWidth = 2;
  for(var wI=0; wI<3; wI++){
    ctx.beginPath();
    for(var px=-40; px<=W+40; px+=40){
      var wy = 58 + wI*17 + Math.sin((px + camX)*0.012 + wI)*7;
      if(px === -40) ctx.moveTo(px, wy); else ctx.lineTo(px, wy);
    }
    ctx.stroke();
  }
  for(var p=140; p<STREET_W; p+=520){
    var x = p - camX;
    if(x < -60 || x > W+60) continue;
    ctx.fillStyle = "#7a8a94"; ctx.fillRect(x-5, gy-300, 10, 300);
    ctx.fillRect(x-44, gy-292, 88, 7); ctx.fillRect(x-34, gy-262, 68, 6);
    ctx.fillStyle = "#5a6a75"; rr(x+16, gy-250, 30, 42, 5); ctx.fill();
  }
  // traffic light
  var tx = 985 - camX;
  if(tx > -80 && tx < W+80){
    ctx.fillStyle = "#5a6a75"; ctx.fillRect(tx-4, gy-210, 8, 210);
    ctx.fillRect(tx, gy-210, 76, 8);
    ctx.fillStyle = "#2c3942"; rr(tx+44, gy-204, 62, 26, 8); ctx.fill();
    var cyc = Math.floor(timeNow/2.4) % 3;
    ["#ff5252","#ffd94d","#39e07a"].forEach(function(c, i){
      ctx.fillStyle = i === cyc ? c : "rgba(255,255,255,.18)";
      ctx.beginPath(); ctx.arc(tx+58+i*18, gy-191, 7.5, 0, Math.PI*2); ctx.fill();
    });
  }
  // vending machines, bench, bike, post box, sign boards
  drawVending(640 - camX, gy, "#e65c5c");
  var bx = 1900 - camX;
  if(bx > -120 && bx < W+120){
    ctx.fillStyle = "#8a5a33";
    ctx.fillRect(bx-52, gy-38, 104, 10); ctx.fillRect(bx-52, gy-64, 104, 9);
    ctx.fillRect(bx-44, gy-28, 9, 28); ctx.fillRect(bx+35, gy-28, 9, 28);
    drawTree(bx+96, gy, 1.0);
  }
  var px2 = 105 - camX;
  if(px2 > -80 && px2 < W+80){
    ctx.fillStyle = "#d8382e"; rr(px2-24, gy-86, 48, 86, 10); ctx.fill();
    ctx.fillStyle = "#2c2018"; rr(px2-15, gy-74, 30, 7, 3); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 15px 'M PLUS Rounded 1c',sans-serif";
    ctx.textAlign = "center"; ctx.fillText("〒", px2, gy-44);
  }
  // pedestrians
  var shirts = ["#2e9be6","#e65c9e","#39b86a","#ffb020"];
  for(var i=0;i<(st.theme==="downtown"||st.theme==="tech"?7:st.theme==="park"?2:4);i++){
    var speed = i%2 ? -46 : 52;
    var wx2 = ((i*760 + 300 + timeNow*speed) % (STREET_W+200) + STREET_W+200) % (STREET_W+200) - 100;
    var sxp = wx2 - camX;
    if(sxp > -60 && sxp < W+60)
      drawPerson(sxp, gy+8, 0.92, shirts[i], speed > 0 ? 1 : -1, i*2.1);
  }
  // occasional car on the road
  var carCycle = (timeNow*330 + station().seed*900) % (W + 3400);
  var carX = carCycle - 1700;
  if(carX > -240 && carX < W+60){
    var cy = H - 26;
    ctx.fillStyle = ["#2e9be6","#ffb020","#e65c9e"][station().seed%3];
    rr(carX, cy-44, 150, 40, 14); ctx.fill();
    rr(carX+28, cy-70, 88, 34, 14); ctx.fill();
    ctx.fillStyle = "#cdeffb"; rr(carX+38, cy-64, 30, 22, 6); ctx.fill(); rr(carX+74, cy-64, 30, 22, 6); ctx.fill();
    ctx.fillStyle = "#2c3942";
    ctx.beginPath(); ctx.arc(carX+34, cy-4, 15, 0, Math.PI*2); ctx.arc(carX+116, cy-4, 15, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#d7dee2";
    ctx.beginPath(); ctx.arc(carX+34, cy-4, 7, 0, Math.PI*2); ctx.arc(carX+116, cy-4, 7, 0, Math.PI*2); ctx.fill();
  }
  if(visited[station().elev.station]) star(820 - camX + 92, groundY() - 292, 17, "#ffb020");
}

/* ================= drawing: alley (裏道) ================= */
function drawAlley(){
  var gy = groundY();
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#5a7a9e"); g.addColorStop(0.5,"#a8c4dc"); g.addColorStop(1,"#e8dcc8");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  // close walls both sides, brick + plaster, pipes, AC units, posters
  var rnd = seededRand(station().seed*13 + 3);
  var segs = [];
  var wx = 0;
  while(wx < ALLEY_W){ var w = 240 + rnd()*180; segs.push({x:wx, w:w, h:300+rnd()*160, c:rnd()}); wx += w; }
  segs.forEach(function(sg, i){
    var x = sg.x - camX;
    if(x + sg.w < -40 || x > W+40) return;
    var bh = Math.min(sg.h, gy - 16), by = gy - bh;
    ctx.fillStyle = ["#c9a888","#b88a72","#d8c4a8","#a89890"][i%4];
    ctx.fillRect(x, by, sg.w, bh);
    ctx.strokeStyle = "rgba(90,70,50,.35)"; ctx.lineWidth = 2;
    for(var ly=by+22; ly<gy-8; ly+=24){ ctx.beginPath(); ctx.moveTo(x,ly); ctx.lineTo(x+sg.w,ly); ctx.stroke(); }
    for(var wy2=by+30; wy2<gy-130; wy2+=74){
      ctx.fillStyle = "#ffe9b0"; rr(x+30, wy2, 52, 62, 5); ctx.fill();
      ctx.strokeStyle = "#6a5a48"; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x+56, wy2); ctx.lineTo(x+56, wy2+62); ctx.stroke();
      ctx.fillStyle = "#d7dee2"; rr(x+96, wy2+34, 44, 34, 5); ctx.fill();   // AC unit
      ctx.strokeStyle = "#8d9aa2"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x+118, wy2+51, 11, 0, Math.PI*2); ctx.stroke();
    }
    // pipe
    ctx.fillStyle = "#7a8a94"; ctx.fillRect(x + sg.w - 26, by, 11, bh);
    ctx.fillStyle = "#5a6a75"; ctx.fillRect(x + sg.w - 26, gy-60, 30, 11);
    // poster
    ctx.save();
    ctx.translate(x + sg.w*0.55, gy-128); ctx.rotate((i%3-1)*0.06);
    ctx.fillStyle = ["#fff","#ffe9f3","#eaf7ff"][i%3]; ctx.fillRect(-30,-42,60,84);
    ctx.fillStyle = ["#e65c5c","#2e9be6","#39b86a"][i%3];
    ctx.font = "800 17px 'M PLUS Rounded 1c',sans-serif"; ctx.textAlign = "center";
    ctx.fillText(["まつり","セール","ライブ"][i%3], 0, -14);
    star(0, 16, 13, "#ffb020");
    ctx.restore();
  });
  // string lanterns overhead
  for(var lx = 120; lx < ALLEY_W; lx += 300){
    var x0 = lx - camX, x1 = lx + 300 - camX;
    if(x1 < -40 || x0 > W+40) continue;
    ctx.strokeStyle = "rgba(60,45,35,.8)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x0, 66);
    ctx.quadraticCurveTo((x0+x1)/2, 118, x1, 66); ctx.stroke();
    for(var li=1; li<6; li++){
      var t = li/6;
      var px3 = lerp(x0, x1, t), py3 = 66 + Math.sin(t*Math.PI)*38;
      ctx.fillStyle = ["#ff8a5c","#ffd94d","#ff8fb2","#7ad6a8","#8ac6ff"][li%5];
      ctx.beginPath(); ctx.ellipse(px3, py3+16, 13, 16, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,220,.5)";
      ctx.beginPath(); ctx.ellipse(px3, py3+16, 20, 23, 0, 0, Math.PI*2); ctx.fill();
    }
  }
  // stone pavement
  ctx.fillStyle = "#b8a890"; ctx.fillRect(0, gy-6, W, H-gy+6);
  ctx.strokeStyle = "rgba(120,100,75,.55)"; ctx.lineWidth = 2.5;
  var off = -(camX % 92);
  for(var sx2=off; sx2<W; sx2+=92){
    ctx.beginPath(); ctx.moveTo(sx2, gy-6); ctx.lineTo(sx2-16, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, gy+22); ctx.lineTo(W, gy+22); ctx.stroke();
  // crates, barrels, plants, cat
  [[420,"crate"],[560,"barrel"],[1040,"crate"],[1310,"plant"]].forEach(function(p){
    var x = p[0] - camX;
    if(x < -90 || x > W+90) return;
    if(p[1] === "crate"){
      ctx.fillStyle = "#c98a54"; ctx.fillRect(x-30, gy-46, 60, 46); ctx.fillRect(x-22, gy-86, 46, 40);
      ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 3;
      ctx.strokeRect(x-30, gy-46, 60, 46); ctx.strokeRect(x-22, gy-86, 46, 40);
      ctx.beginPath(); ctx.moveTo(x-30,gy-46); ctx.lineTo(x+30,gy); ctx.moveTo(x+30,gy-46); ctx.lineTo(x-30,gy); ctx.stroke();
    } else if(p[1] === "barrel"){
      ctx.fillStyle = "#5c8ab8"; rr(x-24, gy-66, 48, 66, 9); ctx.fill();
      ctx.fillStyle = "#3a6a96"; ctx.fillRect(x-24, gy-48, 48, 7); ctx.fillRect(x-24, gy-24, 48, 7);
    } else {
      ctx.fillStyle = "#c95c48"; ctx.beginPath();
      ctx.moveTo(x-22, gy-34); ctx.lineTo(x+22, gy-34); ctx.lineTo(x+15, gy); ctx.lineTo(x-15, gy); ctx.closePath(); ctx.fill();
      drawTree(x, gy-30, 0.55);
    }
  });
  var catX = 920 - camX;
  if(catX > -70 && catX < W+70){
    ctx.fillStyle = "#f2a65c";
    ctx.beginPath(); ctx.ellipse(catX, gy-66, 26, 15, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(catX+24, gy-76, 13, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(catX+15,gy-86); ctx.lineTo(catX+18,gy-100); ctx.lineTo(catX+25,gy-87); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(catX+27,gy-87); ctx.lineTo(catX+34,gy-100); ctx.lineTo(catX+36,gy-85); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#f2a65c"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(catX-24, gy-70);
    ctx.quadraticCurveTo(catX-44, gy-86 + Math.sin(timeNow*2.4)*6, catX-40, gy-104); ctx.stroke();
    ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(catX+29, gy-77, 2.2, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 13px 'M PLUS Rounded 1c',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("ねこ", catX, gy-112);
  }
  // exit arch back to street
  var ex = 190 - camX;
  if(ex > -220 && ex < W+220){
    ctx.fillStyle = "#6a4a3a"; rr(ex-86, gy-226, 172, 226, 10); ctx.fill();
    ctx.fillStyle = "#bfe6f7"; rr(ex-58, gy-192, 116, 192, 52); ctx.fill();
    signPlate(ex, gy-244, "おもて通りへ", "#12a150", 19);
  }
  signPlate(760 - camX, 128, station().name + "の うらみち", "#c94f38", 20);
}

/* ================= drawing: elevator shaft + indicator ================= */
function drawIndicator(cx, cy, floor, lantern, flash, scale){
  var w = 104*scale, h = 34*scale;
  ctx.fillStyle = "#14181c"; rr(cx-w/2, cy-h/2, w, h, 9*scale); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  var flashOn = flash > 0 && Math.sin(timeNow*14) > -0.2;
  ctx.font = "800 " + Math.round(19*scale) + "px 'M PLUS Rounded 1c', sans-serif";
  ctx.fillStyle = (lantern < 0 || flashOn) ? "#ffb020" : "rgba(255,176,32,.16)";
  if(lantern < 0 || flashOn){ ctx.shadowColor = "rgba(255,176,32,.9)"; ctx.shadowBlur = 9; }
  ctx.fillText("▼", cx-w/2+17*scale, cy+1);
  ctx.shadowBlur = 0;
  ctx.fillStyle = (lantern > 0 || flashOn) ? "#7dff9a" : "rgba(125,255,154,.16)";
  if(lantern > 0 || flashOn){ ctx.shadowColor = "rgba(125,255,154,.9)"; ctx.shadowBlur = 9; }
  ctx.fillText("▲", cx+w/2-17*scale, cy+1);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffb020";
  ctx.shadowColor = "rgba(255,150,0,.85)"; ctx.shadowBlur = 8;
  ctx.font = "700 " + Math.round(25*scale) + "px 'Courier New', monospace";
  ctx.fillText(String(Math.round(floor)), cx, cy+2);
  ctx.shadowBlur = 0;
}
function drawShaft(e){
  var gy = groundY(), x = e.x - camX;
  if(x < -320 || x > W + 320) return;
  var sw = e.kind === "wide" ? 158 : 130;
  var sh = Math.min(gy - 74, e.alley ? 240 : 300);
  var sx = x - sw/2, sy = gy - sh;
  // building behind (street) / wall frame (alley)
  if(!e.alley && travelFacade("lift",sx-55,sy-26,sw+110,sh+26,false)){
    // Illustrated building shell. Live lift car, doors, LED and signs drawn below.
  } else if(!e.alley){
    ctx.fillStyle = "#fdf6ea"; rr(sx-64, sy-26, sw+128, sh+26, 14); ctx.fill();
    ctx.strokeStyle = "rgba(90,120,140,.3)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = e.color; rr(sx-64, sy-26, sw+128, 42, 14); ctx.fill();
    ctx.fillRect(sx-64, sy+2, sw+128, 14);
    for(var wy=sy+34; wy<gy-150; wy+=48){
      ctx.fillStyle = "#bfe6f7";
      rr(sx-50, wy, 34, 30, 5); ctx.fill();
      rr(sx+sw+16, wy, 34, 30, 5); ctx.fill();
    }
  }
  ctx.fillStyle = e.dark; rr(sx-8, sy-8, sw+16, sh+8, 16); ctx.fill();
  ctx.fillStyle = e.kind === "glass" ? "rgba(190,235,255,.88)" : "#f4ead8";
  rr(sx, sy, sw, sh, 10); ctx.fill();
  if(e.kind === "glass"){
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3;
    for(var i=1;i<4;i++){ ctx.beginPath(); ctx.moveTo(sx, sy+sh*i/4); ctx.lineTo(sx+sw, sy+sh*i/4); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.moveTo(sx+16, sy+sh); ctx.lineTo(sx+58, sy); ctx.lineTo(sx+84, sy); ctx.lineTo(sx+42, sy+sh); ctx.closePath(); ctx.fill();
    // car visible through glass, moving with carFloor
    var carY = gy - 40 - (e.carFloor-1)/Math.max(1,e.max-1) * (sh-170);
    ctx.fillStyle = "rgba(255,170,60,.85)"; rr(sx+18, carY-52, sw-36, 56, 8); ctx.fill();
    ctx.fillStyle = "#fff6dd"; rr(sx+26, carY-44, sw-52, 34, 6); ctx.fill();
  }
  if(e.kind === "gold"){
    for(var s2=0;s2<8;s2++)
      star(sx + 14 + ((s2*47) % (sw-28)), sy + 20 + ((s2*61) % Math.max(40,sh-150)), 7, "#ffcf3f");
  }
  if(e.kind === "wood"){
    ctx.strokeStyle = "rgba(160,110,60,.45)"; ctx.lineWidth = 3;
    for(var wx2=sx+18; wx2<sx+sw-6; wx2+=20){ ctx.beginPath(); ctx.moveTo(wx2, sy+6); ctx.lineTo(wx2, sy+sh-6); ctx.stroke(); }
  }
  /* doorway */
  var cabH = 136, cabY = gy - cabH;
  var dx = sx + 12, dw = sw - 24;
  ctx.fillStyle = "#3c4a54"; rr(dx-6, cabY-6, dw+12, cabH+6, 8); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.rect(dx, cabY, dw, cabH); ctx.clip();
  var ig = ctx.createLinearGradient(0, cabY, 0, gy);
  ig.addColorStop(0, "#fff6dd"); ig.addColorStop(1, "#f3dfba");
  ctx.fillStyle = ig; ctx.fillRect(dx, cabY, dw, cabH);
  ctx.fillStyle = e.color; ctx.fillRect(dx, cabY, dw, 12);
  ctx.fillStyle = "rgba(255,255,255,.95)"; rr(dx+dw*0.25, cabY+3, dw*0.5, 6, 3); ctx.fill();
  ctx.strokeStyle = "#b08968"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(dx+8, cabY+cabH*0.55); ctx.lineTo(dx+dw-8, cabY+cabH*0.55); ctx.stroke();
  ctx.fillStyle = "#d9c39a"; ctx.fillRect(dx, gy-10, dw, 10);
  var openPx = (dw/2) * e.hallDoor;
  var grad = ctx.createLinearGradient(dx,0,dx+dw,0);
  grad.addColorStop(0,"#aebfc7"); grad.addColorStop(0.5,"#eef4f6"); grad.addColorStop(1,"#a4b6bf");
  ctx.fillStyle = grad;
  ctx.fillRect(dx - openPx, cabY, dw/2, cabH);
  ctx.fillRect(dx + dw/2 + openPx, cabY, dw/2, cabH);
  ctx.strokeStyle = "rgba(110,135,150,.35)"; ctx.lineWidth = 1.5;
  for(var bl=6; bl<dw/2; bl+=9){
    ctx.beginPath(); ctx.moveTo(dx-openPx+bl, cabY+4); ctx.lineTo(dx-openPx+bl, gy-4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx+dw/2+openPx+bl, cabY+4); ctx.lineTo(dx+dw/2+openPx+bl, gy-4); ctx.stroke();
  }
  ctx.fillStyle = "#7e939f";
  ctx.fillRect(dx + dw/2 - openPx - 2, cabY, 3, cabH);
  ctx.fillRect(dx + dw/2 + openPx - 1, cabY, 3, cabH);
  if(e.kind === "glass"){
    ctx.fillStyle = "rgba(170,225,250,.6)";
    rr(dx+14-openPx, cabY+22, dw/2-28, cabH-58, 8); ctx.fill();
    rr(dx+dw/2+14+openPx, cabY+22, dw/2-28, cabH-58, 8); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "#8fa5b0"; ctx.fillRect(dx-6, gy-4, dw+12, 5);
  drawIndicator(x, cabY - 30, e.carFloor, e.lantern, e.lanternFlash, 1);
  signPlate(x, sy - (e.alley ? 30 : 52), e.name + " " + e.max + "かい", e.color, 19);
  if(!e.alley && visited[e.station]) star(sx+sw+30, sy-52, 15, "#ffb020");
  if(nearElev === e && mode === "walk"){
    var bob = Math.sin(timeNow*5)*7;
    ctx.fillStyle = "#ff7a1a";
    ctx.beginPath();
    ctx.moveTo(x-20, sy-96+bob); ctx.lineTo(x+20, sy-96+bob); ctx.lineTo(x, sy-68+bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke();
  }
}

/* ================= drawing: views through cabin doors ================= */
function floorViewKind(e, floor){
  if(floor >= e.max) return e.alley ? "dogs" : station().topView;
  return VIEW_KINDS[(floor + e.seed) % VIEW_KINDS.length];
}
function drawView(kind, x, y, w, h, floor, max){
  if(w < 320 && !drawView._scaled){
    // design views at 400px wide; scale down for narrow cabins
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w/400, w/400);
    drawView._scaled = true;
    drawView(kind, 0, 0, 400, h*400/w, floor, max);
    drawView._scaled = false;
    ctx.restore();
    return;
  }
  ctx.save();
  rr(x,y,w,h,6); ctx.clip();
  var t = max > 1 ? (floor-1)/(max-1) : 0;
  if(floor <= 1){
    var g0 = ctx.createLinearGradient(0,y,0,y+h);
    g0.addColorStop(0,"#8fd4f5"); g0.addColorStop(1,"#e8f9ff");
    ctx.fillStyle = g0; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x+w-56, y+52, 25, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.9)"; cloud(x+76, y+56, 0.7);
    ctx.fillStyle = "rgba(150,195,220,.7)";
    ctx.fillRect(x+18, y+h-210, 84, 130); ctx.fillRect(x+w-108, y+h-240, 90, 160);
    drawTree(x+w*0.3, y+h-58, 1.0); drawTree(x+w*0.74, y+h-52, 0.85);
    ctx.fillStyle = "#9ad67e"; ctx.fillRect(x, y+h-72, w, 16);
    ctx.fillStyle = "#f2d8a7"; ctx.fillRect(x, y+h-56, w, 56);
    signPlate(x+w/2, y+44, "でぐち", "#12a150");
    ctx.restore(); return;
  }
  if(kind === "city" || kind === "garden" || kind === "train"){
    var g = ctx.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,"#8fd4f5"); g.addColorStop(1,"#e8f9ff");
    ctx.fillStyle = g; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x+w-52, y+48, 24, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.9)"; cloud(x+70, y+52, 0.7); cloud(x+w*0.55, y+36, 0.55);
  }
  if(kind === "dogs"){
    ctx.fillStyle = "#fff3e0"; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = "#ffd9a0"; ctx.fillRect(x, y+h-64, w, 64);
    ctx.fillStyle = "#ff8fb2";
    ctx.beginPath(); ctx.ellipse(x+w/2, y+h-40, w*0.34, 26, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x+w/2, y+h-40, w*0.24, 17, 0, 0, Math.PI*2); ctx.fill();
    // toy balls + bone
    ctx.fillStyle = "#ff5252"; ctx.beginPath(); ctx.arc(x+52, y+h-34, 17, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#2e9be6"; ctx.beginPath(); ctx.arc(x+w-52, y+h-30, 14, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#e8dcc8"; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x+w*0.72, y+h-88); ctx.lineTo(x+w*0.82, y+h-70); ctx.stroke();
    ctx.fillStyle = "#fff6ea";
    [[0.70,-92],[0.74,-82],[0.80,-76],[0.84,-66]].forEach(function(p){
      ctx.beginPath(); ctx.arc(x+w*p[0], y+h+p[1], 9, 0, Math.PI*2); ctx.fill();
    });
    signPlate(x+w/2, y+42, "あられと ぽんずの へや", "#e65c9e", 19);
    drawDogsPair(x+w/2, y+h-26, clamp(w/430,0.62,1), true);
    for(var hi=0;hi<3;hi++)
      heart(x+w*(0.3+hi*0.2), y+86+Math.sin(timeNow*3+hi*2)*8, 11, "#ff6a9e");
  }
  if(kind === "city"){
    var base = y + h - t*h*0.45;
    for(var i=0;i<9;i++){
      var bw2 = w/8, bh2 = 50 + ((i*53)%110) * (1-t*0.55);
      ctx.fillStyle = ["#7fb2d9","#a8cbe8","#8fc7a8","#d9b8e0"][i%4];
      ctx.fillRect(x+i*bw2+3, base-bh2, bw2-6, bh2 + h*0.5);
      ctx.fillStyle = "rgba(255,255,255,.75)";
      for(var wy=base-bh2+12; wy<base-8; wy+=22)
        for(var wx=x+i*bw2+10; wx<x+(i+1)*bw2-14; wx+=20) ctx.fillRect(wx,wy,10,12);
    }
    ctx.fillStyle = "#8fd67e"; ctx.fillRect(x, base + (h-(base-y))*0.35, w, h);
    if(floor >= max) star(x+w/2, y+58, 20, "#ffb020");
  }
  if(kind === "train"){
    ctx.fillStyle = "#cfe3ee"; ctx.fillRect(x, y+h-86, w, 86);
    ctx.fillStyle = "#5b7d92"; rr(x+10, y+34, w-20, 16, 8); ctx.fill();
    var slide = Math.sin(timeNow*0.7)*14;
    drawTrainCar(x+16+slide, y+h-62, clamp(w/560,0.55,0.85), 0.4+0.3*Math.sin(timeNow*1.4), false);
    signPlate(x+w/2, y+78, "ホーム", "#1668a3");
  }
  if(kind === "books"){
    ctx.fillStyle = "#f6e3c8"; ctx.fillRect(x,y,w,h);
    for(var sh=0; sh<3; sh++){
      var sy2 = y + 34 + sh*(h-60)/3;
      ctx.fillStyle = "#8a5a33"; ctx.fillRect(x+18, sy2+(h-60)/3-14, w-36, 10);
      for(var bx2=x+26; bx2<x+w-50; bx2+=26){
        var bh3 = 44 + ((bx2*7+sh*31)%26);
        ctx.fillStyle = ["#e65c5c","#2e9be6","#39b86a","#ffb020","#9b6dd6","#e65c9e"][(bx2+sh)%6];
        rr(bx2, sy2+(h-60)/3-14-bh3, 20, bh3, 3); ctx.fill();
      }
    }
  }
  if(kind === "toys"){
    ctx.fillStyle = "#fff3da"; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = "#ffd9a0"; ctx.fillRect(x, y+h-70, w, 70);
    var tx2 = x+w*0.3, ty2 = y+h-118;
    ctx.fillStyle = "#c98a54";
    ctx.beginPath(); ctx.arc(tx2-30,ty2-52,17,0,Math.PI*2); ctx.arc(tx2+30,ty2-52,17,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(tx2,ty2-34,36,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(tx2,ty2+26,40,44,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#f0d3ae"; ctx.beginPath(); ctx.ellipse(tx2,ty2+32,24,30,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#333";
    ctx.beginPath(); ctx.arc(tx2-13,ty2-40,4,0,Math.PI*2); ctx.arc(tx2+13,ty2-40,4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(tx2,ty2-24,7,5,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#ff5252"; ctx.beginPath(); ctx.arc(x+w*0.66, y+h-52, 34, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x+w*0.66-11, y+h-64, 11, 0, Math.PI*2); ctx.fill();
    [["#2e9be6","A"],["#39b86a","B"],["#ffb020","C"]].forEach(function(b,i){
      ctx.fillStyle = b[0]; rr(x+w*0.8, y+h-58-i*52, 50, 50, 8); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 28px 'M PLUS Rounded 1c',sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText(b[1], x+w*0.8+25, y+h-32-i*52);
    });
    for(var i2=0;i2<6;i2++) star(x+40+i2*(w-80)/5, y+34, 10, "#ffcf3f");
  }
  if(kind === "garden"){
    ctx.fillStyle = "#9ad67e"; ctx.fillRect(x, y+h-110, w, 110);
    drawTree(x+w*0.22, y+h-40, 1.15); drawTree(x+w*0.8, y+h-34, 0.95);
    for(var f2=0; f2<26; f2++){
      ctx.fillStyle = ["#ff8fb2","#ffd94d","#ffffff","#ff7a5c"][f2%4];
      ctx.beginPath();
      ctx.arc(x+24+((f2*67)%(w-48)), y+h-88+((f2*37)%70), 6, 0, Math.PI*2); ctx.fill();
    }
    ctx.fillStyle = "#f2d8a7";
    ctx.beginPath(); ctx.moveTo(x+w*0.42,y+h); ctx.lineTo(x+w*0.52,y+h-104); ctx.lineTo(x+w*0.6,y+h-104); ctx.lineTo(x+w*0.72,y+h); ctx.closePath(); ctx.fill();
    drawDogsPair(x+w*0.52, y+h-16, 0.62, true);
  }
  if(kind === "food"){
    ctx.fillStyle = "#ffe9f3"; ctx.fillRect(x,y,w,h*0.62);
    ctx.fillStyle = "#f2d8a7"; ctx.fillRect(x, y+h*0.62, w, h*0.38);
    for(var s3=0;s3<3;s3++){
      var sx3 = x + 26 + s3*(w-52)/3, sw3 = (w-52)/3 - 14;
      ctx.fillStyle = ["#e65c9e","#ffb020","#39b8a6"][s3];
      rr(sx3, y+58, sw3, 44, 10); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 20px 'M PLUS Rounded 1c',sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText(["ラーメン","カレー","アイス"][s3], sx3+sw3/2, y+81);
      ctx.fillStyle = "#c98a54"; rr(sx3+8, y+150, sw3-16, 16, 6); ctx.fill();
      ctx.fillRect(sx3+18, y+166, 10, 52); ctx.fillRect(sx3+sw3-28, y+166, 10, 52);
    }
    [0.3,0.68].forEach(function(p){
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x+w*p, y+h-74, 54, 16, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#b08968"; ctx.fillRect(x+w*p-6, y+h-74, 12, 48);
    });
  }
  ctx.restore();
}

/* ================= drawing: inside the cabin ================= */
function drawInside(){
  var e = cur;
  var copW = copPanel.classList.contains("show") ? copPanel.offsetWidth + 16 : 0;
  var areaW = W - copW;
  var cx = areaW / 2;
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0, e.color); g.addColorStop(1, e.dark);
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 3;
  for(var i=1;i<6;i++){ ctx.beginPath(); ctx.moveTo(areaW*i/6, 0); ctx.lineTo(areaW*i/6, H); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,255,240,.95)"; rr(cx-areaW*0.2, 10, areaW*0.4, 16, 8); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.24)"; ctx.fillRect(0, H-46, W, 46);
  ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(0, H-46, W, 5);
  ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 2;
  for(var fx=40; fx<W; fx+=64){ ctx.beginPath(); ctx.moveTo(fx, H-46); ctx.lineTo(fx-14, H); ctx.stroke(); }
  if(phase === "moving" && e.kind === "fast"){
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 4; ctx.lineCap = "round";
    for(var s=0;s<9;s++){
      var lx = (s*149)%Math.max(120,areaW-40), ly = ((s*211 + timeNow*900*(lampDir>0?1:-1)) % (H+160) + H+160) % (H+160) - 80;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly+54); ctx.stroke();
    }
  }
  var shake = phase === "moving" ? Math.sin(timeNow*38)*1.2 : 0;
  var dw = Math.min(areaW*0.8, 440), dh = H - 122;
  var dx = cx - dw/2, dy = 76;
  ctx.fillStyle = "#2c3942"; rr(dx-13, dy-13, dw+26, dh+13, 16); ctx.fill();
  drawView(floorViewKind(e, Math.round(dispFloor)), dx, dy, dw, dh, Math.round(dispFloor), e.max);
  var openPx = (dw/2) * doorOpen;
  ctx.save();
  ctx.beginPath(); ctx.rect(dx-13, dy-13, dw+26, dh+13); ctx.clip();
  var grad = ctx.createLinearGradient(dx,0,dx+dw,0);
  grad.addColorStop(0,"#aebfc7"); grad.addColorStop(0.5,"#f0f5f7"); grad.addColorStop(1,"#a4b6bf");
  ctx.fillStyle = grad;
  rr(dx - openPx + shake*0.3, dy, dw/2, dh, 5); ctx.fill();
  rr(dx + dw/2 + openPx + shake*0.3, dy, dw/2, dh, 5); ctx.fill();
  ctx.strokeStyle = "rgba(110,135,150,.30)"; ctx.lineWidth = 1.5;
  for(var bl=8; bl<dw/2-4; bl+=10){
    ctx.beginPath(); ctx.moveTo(dx-openPx+bl, dy+6); ctx.lineTo(dx-openPx+bl, dy+dh-6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx+dw/2+openPx+bl, dy+6); ctx.lineTo(dx+dw/2+openPx+bl, dy+dh-6); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(90,120,140,.55)"; ctx.lineWidth = 3;
  rr(dx - openPx, dy, dw/2, dh, 5); ctx.stroke();
  rr(dx + dw/2 + openPx, dy, dw/2, dh, 5); ctx.stroke();
  if(e.kind === "glass"){
    ctx.fillStyle = "rgba(170,225,250,.5)";
    rr(dx+26-openPx, dy+42, dw/2-52, dh-150, 10); ctx.fill();
    rr(dx+dw/2+26+openPx, dy+42, dw/2-52, dh-150, 10); ctx.fill();
  }
  if(e.kind === "gold"){
    star(dx+dw/4-openPx, dy+dh*0.38, 16, "#ffcf3f");
    star(dx+dw*0.75+openPx, dy+dh*0.38, 16, "#ffcf3f");
  }
  ctx.restore();
  ctx.fillStyle = "#8fa5b0"; ctx.fillRect(dx-13, dy+dh, dw+26, 7);
  ctx.fillStyle = "#6d828e";
  for(var sg=dx-6; sg<dx+dw+6; sg+=14) ctx.fillRect(sg, dy+dh+1, 3, 5);
  if(phase === "closing"){
    ctx.fillStyle = "#ff5252";
    for(var d=0; d<5; d++){ ctx.beginPath(); ctx.arc(cx, dy+44+d*(dh-88)/4, 4, 0, Math.PI*2); ctx.fill(); }
  }
  drawIndicator(cx, 46, dispFloor, lampDir, 0, 1.25);
  if(areaW > 560) signPlate(Math.max(104, areaW*0.15), 46, e.place, "rgba(0,0,0,.28)", 17);
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(24, H*0.64); ctx.lineTo(Math.max(56, dx-40), H*0.64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(Math.min(areaW-56, dx+dw+40), H*0.64); ctx.lineTo(areaW-24, H*0.64); ctx.stroke();
  var cs = clamp(dh/310, 0.8, 1.2) * clamp(areaW/540, 0.6, 1);
  drawChar(clamp(dx - 58, 54, Math.max(54, areaW - 40)), H - 40, cs, { still:true, face:1 });
}

/* ================= confetti / hearts ================= */
function burst(n){
  var colors = ["#ff7a1a","#ffb020","#2e9be6","#39b86a","#e65c9e","#80c241"];
  for(var i=0;i<n;i++){
    confetti.push({
      x: W/2 + (Math.random()-0.5)*W*0.5, y: H*0.32,
      vx: (Math.random()-0.5)*360, vy: -160 - Math.random()*260,
      r: 5 + Math.random()*7, rot: Math.random()*Math.PI,
      vr: (Math.random()-0.5)*10, c: colors[i%colors.length], life: 2.4
    });
  }
}
function drawFx(dt){
  confetti = confetti.filter(function(p){ return p.life > 0; });
  confetti.forEach(function(p){
    p.life -= dt; p.vy += 520*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.c; ctx.fillRect(-p.r/2, -p.r/3, p.r, p.r*0.66);
    ctx.restore();
  });
  heartFx = heartFx.filter(function(p){ return p.life > 0; });
  heartFx.forEach(function(p){
    p.life -= dt; p.y += p.vy*dt;
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.save();ctx.shadowColor="rgba(215,97,125,.38)";ctx.shadowBlur=10;
    heart(p.x,p.y,14,"#e56587");ctx.shadowBlur=0;heart(p.x-3,p.y-4,4.3,"#ffd0d9");ctx.restore();
    ctx.globalAlpha = 1;
  });
}

/* ================= LED sync ================= */
var lastHallLed = "", lastCopLed = "";
function ledHtml(floor, lantern){
  var up = lantern > 0 ? "▲" : '<span class="dim">▲</span>';
  var dn = lantern < 0 ? "▼" : '<span class="dim">▼</span>';
  return dn + " " + Math.round(floor) + " " + up;
}
function syncLeds(){
  if(hallPanel.classList.contains("show")){
    var e = (mode === "wait" || mode === "boarding") ? cur : nearElev;
    if(e){
      var h = ledHtml(e.carFloor, e.lantern);
      if(h !== lastHallLed){ hallLed.innerHTML = h; lastHallLed = h; }
    }
  }
  if(mode === "inside"){
    var c = ledHtml(dispFloor, lampDir);
    if(c !== lastCopLed){ copLed.innerHTML = c; lastCopLed = c; }
  }
}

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
/* ---- ちーちゃんちの中: クリスマスパーティ ---- */
function drawPartyPerson(x, gy, s, shirt, hair, label, kind, ph){
  var bob = Math.abs(Math.sin(timeNow*4.2 + ph))*5*s;
  ctx.save();
  ctx.translate(x, gy - bob);
  ctx.scale(s, s);
  // legs / skirt
  if(kind === "dress"){
    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.moveTo(-13,-86); ctx.lineTo(13,-86); ctx.lineTo(24,-8); ctx.lineTo(-24,-8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-9,-10); ctx.lineTo(-9,0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9,-10); ctx.lineTo(9,0); ctx.stroke();
  } else {
    ctx.strokeStyle = kind === "kid" ? "#5c7ab8" : "#44546a";
    ctx.lineWidth = 10; ctx.lineCap = "round";
    var sw = Math.sin(timeNow*4.2 + ph)*7;
    ctx.beginPath(); ctx.moveTo(0,-44); ctx.lineTo(sw,-2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,-44); ctx.lineTo(-sw,-2); ctx.stroke();
    ctx.fillStyle = shirt; rr(-16,-92,32,54,13); ctx.fill();
  }
  // waving arm
  var wave = Math.sin(timeNow*7 + ph)*0.55;
  ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(13,-82);
  ctx.lineTo(13 + Math.cos(-1.15 + wave)*30, -82 + Math.sin(-1.15 + wave)*30);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13,-82); ctx.lineTo(-26,-52); ctx.stroke();
  // head + hair
  ctx.fillStyle = "#ffd9b3";
  ctx.beginPath(); ctx.arc(0,-108,18,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = hair;
  if(kind === "long" || kind === "dress"){
    ctx.beginPath(); ctx.arc(0,-112,19,Math.PI,0); ctx.closePath(); ctx.fill();
    ctx.fillRect(-19,-112,8,42); ctx.fillRect(11,-112,8,42);
  } else if(kind === "bun"){
    ctx.beginPath(); ctx.arc(0,-112,18,Math.PI,0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0,-130,9,0,Math.PI*2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0,-112,18,Math.PI,0); ctx.closePath(); ctx.fill();
  }
  if(kind === "glasses"){
    ctx.strokeStyle = "#333"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(-7,-107,6,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(8,-107,6,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1,-107); ctx.lineTo(2,-107); ctx.stroke();
  }
  // santa hat for こはる
  if(kind === "kid"){
    ctx.fillStyle = "#e8382e";
    ctx.beginPath();
    ctx.moveTo(-17,-118); ctx.quadraticCurveTo(4,-148,26,-132);
    ctx.quadraticCurveTo(10,-122,17,-116); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; rr(-18,-121,36,9,4); ctx.fill();
    ctx.beginPath(); ctx.arc(27,-131,7,0,Math.PI*2); ctx.fill();
  }
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.arc(-6,-107,2.3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(7,-107,2.3,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#b35c2e"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(1,-100,6,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(255,150,170,.65)";
  ctx.beginPath(); ctx.arc(-12,-99,4.5,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(14,-99,4.5,0,Math.PI*2); ctx.fill();
  ctx.restore();
  // name label
  ctx.font = "800 " + Math.max(12, Math.round(15*s)) + "px 'M PLUS Rounded 1c',sans-serif";
  var lw = ctx.measureText(label).width + 18;
  ctx.fillStyle = "rgba(255,255,255,.94)";
  rr(x - lw/2, gy + 6, lw, 24, 12); ctx.fill();
  ctx.strokeStyle = "#f2a8c4"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#7a3a56"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, x, gy + 19);
}
function drawPartyScene(){
  // warm room
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#7a3a4e"); g.addColorStop(0.55,"#a85a6a"); g.addColorStop(1,"#e8c4a8");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = "#8a5a3a"; ctx.fillRect(0, H*0.86, W, H*0.14);
  ctx.strokeStyle = "rgba(90,50,25,.5)"; ctx.lineWidth = 2;
  for(var fx=0; fx<W; fx+=72){ ctx.beginPath(); ctx.moveTo(fx,H*0.86); ctx.lineTo(fx-24,H); ctx.stroke(); }
  // window with snow
  var wx = W*0.80, wy = H*0.10, ww = Math.min(190, W*0.30), wh = H*0.34;
  ctx.fillStyle = "#1d2c4e"; rr(wx-ww/2, wy, ww, wh, 12); ctx.fill();
  ctx.strokeStyle = "#f2d8b0"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, wy+wh); ctx.stroke();
  ctx.fillStyle = "#fff";
  for(var sn=0; sn<26; sn++){
    var sxp = wx-ww/2 + ((sn*67 + timeNow*22) % ww);
    var syp = wy + ((sn*43 + timeNow*34) % wh);
    ctx.globalAlpha = 0.5 + (sn%3)*0.22;
    ctx.beginPath(); ctx.arc(sxp, syp, 2.6, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#ffeeb0";
  ctx.beginPath(); ctx.arc(wx+ww*0.28, wy+wh*0.24, 15, 0, Math.PI*2); ctx.fill();
  // garland + lights across the top
  for(var gi=0; gi<3; gi++){
    var gx0 = W*(gi/3), gx1 = W*((gi+1)/3);
    ctx.strokeStyle = "#2e7a4a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(gx0, 26);
    ctx.quadraticCurveTo((gx0+gx1)/2, 84, gx1, 26); ctx.stroke();
    for(var li=1; li<8; li++){
      var lt = li/8;
      var lx = lerp(gx0, gx1, lt), ly = 26 + Math.sin(lt*Math.PI)*40;
      var cols = ["#ff5252","#ffd94d","#39e07a","#4dc3ff","#ff8fb2"];
      var on = Math.sin(timeNow*5 + li*1.7 + gi*2) > -0.25;
      ctx.fillStyle = cols[(li+gi)%5];
      ctx.globalAlpha = on ? 1 : 0.3;
      if(on){ ctx.shadowColor = cols[(li+gi)%5]; ctx.shadowBlur = 12; }
      ctx.beginPath(); ctx.arc(lx, ly+8, 6, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
  }
  // Christmas tree (left)
  var tx = W*0.14, tBase = H*0.84, tH = Math.min(H*0.62, 380);
  ctx.fillStyle = "#7a4a28"; ctx.fillRect(tx-13, tBase-34, 26, 36);
  for(var tier=0; tier<3; tier++){
    var tw = (150 - tier*36) * clamp(W/760, 0.55, 1);
    var tyTop = tBase - tH + tier*(tH*0.24);
    var tyBot = tyTop + tH*0.42;
    ctx.fillStyle = ["#1e7a46","#249152","#2ea862"][tier];
    ctx.beginPath();
    ctx.moveTo(tx, tyTop); ctx.lineTo(tx+tw/2, tyBot); ctx.lineTo(tx-tw/2, tyBot);
    ctx.closePath(); ctx.fill();
  }
  var ornCols = ["#ff5252","#ffd94d","#4dc3ff","#ff8fb2","#ffffff"];
  for(var oi=0; oi<22; oi++){
    var ornd = seededRand(oi*7+3)();
    var oy = tBase - tH*0.12 - ornd*tH*0.72;
    var oSpread = (tBase - oy)/tH * 62 * clamp(W/760, 0.55, 1);
    var ox = tx + (seededRand(oi*13+5)()*2-1) * oSpread;
    ctx.fillStyle = ornCols[oi%5];
    if(Math.sin(timeNow*4 + oi*2.3) > 0){ ctx.shadowColor = ornCols[oi%5]; ctx.shadowBlur = 10; }
    ctx.beginPath(); ctx.arc(ox, oy, 6, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  star(tx, tBase - tH - 8, 17, "#ffd94d");
  // presents under the tree
  [[-52,"#e65c9e"],[6,"#2e9be6"],[56,"#ffb020"]].forEach(function(pr){
    var px = tx + pr[0]*clamp(W/760,0.55,1);
    ctx.fillStyle = pr[1]; rr(px-24, tBase-30, 48, 32, 5); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.fillRect(px-4, tBase-30, 8, 32);
    ctx.fillRect(px-24, tBase-18, 48, 7);
  });
  // table with cake (center front)
  var tblY = H*0.80, tblW = Math.min(330, W*0.44);
  ctx.fillStyle = "#ffffff"; rr(W/2-tblW/2, tblY, tblW, 20, 9); ctx.fill();
  ctx.fillStyle = "#c9283e"; rr(W/2-tblW/2, tblY+14, tblW, 9, 4); ctx.fill();
  ctx.fillStyle = "#8a5a3a";
  ctx.fillRect(W/2-tblW/2+18, tblY+20, 12, H*0.86-tblY-18);
  ctx.fillRect(W/2+tblW/2-30, tblY+20, 12, H*0.86-tblY-18);
  // cake
  var cakeY = tblY;
  ctx.fillStyle = "#fff5f9"; rr(W/2-52, cakeY-40, 104, 40, 9); ctx.fill();
  ctx.fillStyle = "#ffb3d1"; rr(W/2-52, cakeY-40, 104, 15, 7); ctx.fill();
  ctx.fillStyle = "#fff5f9"; rr(W/2-36, cakeY-66, 72, 28, 8); ctx.fill();
  ctx.fillStyle = "#ff8fb2"; rr(W/2-36, cakeY-66, 72, 12, 6); ctx.fill();
  for(var ci=-1; ci<=1; ci++){
    var cxp = W/2 + ci*24;
    ctx.fillStyle = "#e8382e";
    ctx.beginPath(); ctx.arc(cxp, cakeY-72, 8, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#2e7a4a"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cxp, cakeY-78); ctx.quadraticCurveTo(cxp+5, cakeY-88, cxp+10, cakeY-88); ctx.stroke();
  }
  // party food plates
  [-0.34, 0.34].forEach(function(off){
    var px2 = W/2 + off*tblW;
    ctx.fillStyle = "#eef3f7";
    ctx.beginPath(); ctx.ellipse(px2, tblY-3, 34, 9, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#e8842e";
    ctx.beginPath(); ctx.ellipse(px2, tblY-9, 24, 9, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#39b86a";
    ctx.beginPath(); ctx.arc(px2-10, tblY-13, 6, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(px2+11, tblY-13, 6, 0, Math.PI*2); ctx.fill();
  });
  // everyone! back row then front row
  var ps = clamp(W/900, 0.62, 1.02);
  var backY = H*0.66, frontY = H*0.90;
  drawPartyPerson(W*0.34, backY, ps, "#7a5ce0", "#c9c9c9", "じーじ", "glasses", 0.4);
  drawPartyPerson(W*0.50, backY, ps, "#c95c7a", "#e8e8e8", "ばーば", "bun", 1.6);
  drawPartyPerson(W*0.66, backY, ps, "#2e9be6", "#3a2a20", "ひょん", "short", 2.8);
  drawPartyPerson(W*0.86, backY, ps, "#e65c5c", "#4a2c20", "ママ", "dress", 4.0);
  drawPartyPerson(W*0.30, frontY, ps*0.72, "#ff8c1a", "#3a2a20", "こはる", "kid", 0.9);
  drawPartyPerson(W*0.70, frontY, ps, "#39b86a", "#5a3a28", "のんちゃん", "long", 2.1);
  drawPartyPerson(W*0.88, frontY, ps, "#e65c9e", "#3a2a20", "ちーちゃん", "long", 3.3);
  // あられ & ぽんず in front, wearing the party mood
  drawDogsPair(W*0.50, frontY + 16, ps*0.85, true);
  // music notes
  ctx.fillStyle = "#ffe9b0"; ctx.font = "800 30px sans-serif"; ctx.textAlign = "center";
  for(var ni=0; ni<6; ni++){
    var nx = W*0.12 + ni*W*0.15, ny = H*0.30 + Math.sin(timeNow*3.4 + ni*1.5)*15;
    ctx.globalAlpha = 0.55 + 0.45*Math.sin(timeNow*3.4 + ni);
    ctx.fillText(ni%2 ? "♪" : "♫", nx, ny);
  }
  ctx.globalAlpha = 1;
}
function drawBusScene(){
  if(bus.phase === "party"){ drawPartyScene(); return; }
  var gy = groundY();
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#8fd4f5"); g.addColorStop(0.6,"#d8f2fd"); g.addColorStop(1,"#fff3f8");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = "rgba(255,255,255,.92)";
  cloud(110, 50, 0.8); cloud(W*0.62, 38, 0.6); cloud(W-110, 66, 0.7);
  // houses / trees scrolling
  var scroll = bus.phase === "ride" ? bus.scroll : 0;
  for(var j=0;j<8;j++){
    var bx = ((j*330 - scroll*0.7) % (W+460) + W+460) % (W+460) - 230;
    if(j % 3 === 2){ drawTree(bx + 70, gy + 6, 1.15); continue; }
    var bh = 120 + ((j*53) % 80);
    ctx.fillStyle = ["#fdf3e0","#fdeef3","#eef7f4","#fff6dd"][j%4];
    rr(bx, gy - bh, 190, bh, 8); ctx.fill();
    ctx.fillStyle = ["#c95c5c","#5c8ab8","#7ab85c"][j%3];
    ctx.beginPath();
    ctx.moveTo(bx - 12, gy - bh); ctx.lineTo(bx + 95, gy - bh - 52); ctx.lineTo(bx + 202, gy - bh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#bfe6f7";
    rr(bx + 26, gy - bh + 34, 42, 40, 6); ctx.fill();
    rr(bx + 118, gy - bh + 34, 42, 40, 6); ctx.fill();
    ctx.fillStyle = "#8a5a33"; rr(bx + 74, gy - 64, 42, 64, 6); ctx.fill();
  }
  // road
  ctx.fillStyle = "#cfd8dd"; ctx.fillRect(0, gy - 6, W, 12);
  ctx.fillStyle = "#5a6a75"; ctx.fillRect(0, gy + 6, W, H - gy);
  ctx.fillStyle = "#ffffff";
  var off = -(scroll % 130);
  for(var rx = off; rx < W; rx += 130) ctx.fillRect(rx, gy + (H-gy)*0.58, 64, 7);
  // bus stop sign (current stop)
  var stopName = (bus.phase === "ride" || bus.phase === "party") ? busTarget()
               : bus.phase === "dest" ? BUS_STOPS[BUS_STOPS.length-1]
               : BUS_STOPS[bus.seg];
  var signX = W - 92;
  ctx.fillStyle = "#8a6a7a"; ctx.fillRect(signX - 4, gy - 196, 8, 196);
  ctx.fillStyle = "#fff"; rr(signX - 76, gy - 262, 152, 70, 14); ctx.fill();
  ctx.strokeStyle = "#e65c9e"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#e65c9e"; ctx.font = "800 21px 'M PLUS Rounded 1c',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("はなバス", signX, gy - 240);
  ctx.fillStyle = "#7a4a63";
  ctx.font = "800 " + (stopName.length > 8 ? 15 : 18) + "px 'M PLUS Rounded 1c',sans-serif";
  ctx.fillText(stopName, signX, gy - 212);
  // bus position
  var busW = Math.min(600, W*0.94), bs = busW/560;
  var bx2, doorAmt = 0;
  if(bus.phase === "arrive"){
    var k = clamp(bus.t/2.6, 0, 1), e = 1 - Math.pow(1-k,3);
    bx2 = lerp(W + 80, W/2 - busW/2 - 30, e);
  } else if(bus.phase === "doors"){
    bx2 = W/2 - busW/2 - 30;
    doorAmt = clamp(bus.t/0.8, 0, 1) * (bus.t > 1.9 ? clamp((2.4-bus.t)/0.5,0,1) : 1);
  } else if(bus.phase === "ride"){
    bx2 = W/2 - busW/2 - 30 + Math.sin(timeNow*10)*1.4*bus.speed;
  } else if(bus.phase === "stop"){
    bx2 = W/2 - busW/2 - 30;
    doorAmt = clamp(bus.t/0.7, 0, 1) * (bus.t > 2.15 ? clamp((2.6-bus.t)/0.45,0,1) : 1);
  } else {
    bx2 = W/2 - busW/2 - 30;
    doorAmt = clamp(bus.t/0.8, 0, 1);
  }
  var bounce = bus.phase === "ride" ? Math.abs(Math.sin(timeNow*9))*3*bus.speed : 0;
  drawBus(bx2, gy + 26 - bounce, bs, doorAmt);
  // ちーちゃん + dogs waiting at ちーちゃんち前
  if(bus.phase === "stop" && busTarget().indexOf("ちーちゃん") >= 0){
    var waitX = Math.min(W - 130, bx2 + busW + 30);
    // little house behind them
    ctx.fillStyle = "#fff3e0"; rr(waitX - 78, gy - 128, 156, 128, 8); ctx.fill();
    ctx.fillStyle = "#e65c9e";
    ctx.beginPath();
    ctx.moveTo(waitX - 92, gy - 128); ctx.lineTo(waitX, gy - 186); ctx.lineTo(waitX + 92, gy - 128);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5a33"; rr(waitX - 20, gy - 74, 40, 74, 6); ctx.fill();
    ctx.fillStyle = "#ffe9b0"; rr(waitX - 62, gy - 104, 34, 34, 5); ctx.fill();
    rr(waitX + 28, gy - 104, 34, 34, 5); ctx.fill();
    signPlate(waitX, gy - 204, "ちーちゃんち（うち）", "#e65c9e", 18);
    drawPerson(waitX - 52, gy + 40, 0.95, "#e65c9e", -1, 0);
    drawDogsPair(waitX + 36, gy + 42, 0.72, true);
  }
  // character waiting / getting off
  if(bus.phase === "arrive" || bus.phase === "doors"){
    drawChar(Math.max(60, bx2 + busW - 40), gy + 52, clamp(H/560,0.8,1.05), { still:true, face:-1 });
  } else if(bus.phase === "dest" && bus.t > 1.1){
    drawChar(Math.max(60, bx2 + busW - 40), gy + 52, clamp(H/560,0.8,1.05), { still:true, face:1 });
  }
  // floating flowers while riding
  if(bus.phase === "ride"){
    for(var ni=0; ni<5; ni++){
      var nx = W*0.16 + ni*W*0.17, ny = 120 + Math.sin(timeNow*3 + ni*1.4)*14;
      ctx.globalAlpha = 0.5 + 0.5*Math.sin(timeNow*3 + ni);
      for(var pt2=0; pt2<5; pt2++){
        var pa2 = pt2/5*Math.PI*2;
        ctx.fillStyle = "#ffb3d1";
        ctx.beginPath(); ctx.arc(nx + Math.cos(pa2)*8, ny + Math.sin(pa2)*8, 7, 0, Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = "#ffd94d";
      ctx.beginPath(); ctx.arc(nx, ny, 5, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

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
