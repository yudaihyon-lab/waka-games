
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

