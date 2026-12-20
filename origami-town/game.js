
(function () {
  "use strict";
  var canvas = document.getElementById("scene");
  var mainCtx = canvas.getContext("2d");
  var ctx = mainCtx;
  var stateLabel = document.getElementById("stateLabel");
  var stateSub = document.getElementById("stateSub");
  var meterFill = document.getElementById("meterFill");
  var coinCountEl = document.getElementById("coinCount");
  var autoBtn = document.getElementById("autoBtn");

  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  // Stage 3 is the night stage; stages 1/2 keep their own daylight/sunset
  // regardless of the system theme, so all the "lit window / stars" logic
  // keys off the stage instead.
  var darkQuery = { get matches() { return stageIndex === 2 || stageIndex === 6; } };
  var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Offscreen layers rendered at half resolution and upscaled:
  // far scenery and near foreground come out soft (depth of field),
  // while the town + hero plane stays tack sharp.
  var bgCanvas = document.createElement("canvas");
  var fgCanvas = document.createElement("canvas");
  var bgCtx = bgCanvas.getContext("2d");
  var fgCtx = fgCanvas.getContext("2d");
  var LAYER_SCALE = 0.5;

  var W = 0, H = 0, DPR = 1;
  function resize() {
    // Cap pixel ratio harder on phones: the full-screen blur passes are
    // the heaviest part of a frame, and a saturated main thread can
    // starve DOM painting (blank screen) and tap handling on slower
    // devices. Judge "phone" by the short side, so a landscape phone
    // (wide but short) gets the cap too instead of rendering at DPR 2.
    DPR = Math.min(window.devicePixelRatio || 1,
      Math.min(window.innerWidth, window.innerHeight) < 700 ? 1.5 : 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    bgCanvas.width = Math.max(2, Math.round(W * DPR * LAYER_SCALE));
    bgCanvas.height = Math.max(2, Math.round(H * DPR * LAYER_SCALE));
    fgCanvas.width = bgCanvas.width;
    fgCanvas.height = bgCanvas.height;
  }
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", function () { setTimeout(resize, 60); setTimeout(resize, 350); });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
  resize();

  // ---------- state ----------
  var WALK_SPEED = 155, RUN_SPEED = 470, WALK_TIME = 1.5, SWITCH_TIME = 0.5;
  // Jump height halved (was jumpV 845, ~183px): height scales with v^2,
  // so 845/sqrt(2) ~= 598 gives ~91px at the same gravity.
  var JUMP_V = 598, STOMP_V = 417, HURT_V = 235;
  var worldX = 0, dir = 1, autoDir = 1;
  var auto = !reducedQuery.matches;
  var heldLeft = false, heldRight = false; // touch buttons (both modes)
  var controlMode = "one"; // "one" 片手 | "two" 両手 (kept across stages)
  var keyLeft = false, keyRight = false;   // keyboard
  var moveTime = 0, speed = 0, runBlend = 0, stepPhase = 0;
  // Paper Adventurer, approved motions used exactly as supplied:
  // walk V5 (16 frames x 70ms) + run V6 (16 frames x 40ms), 512x512 cells,
  // ground line 489px from cell top, anchor X 277 (walk) / 255 (run).
  // Playback/drawing is the bundled paper-adventurer.js component.
  var motion = null;
  if (window.PaperAdventurerMotion) {
    window.PaperAdventurerMotion.create("assets/").then(function (m) {
      motion = m;
      motion.setFrame(4); // feet-together passing pose until movement starts
    }).catch(function () { motion = null; });
  }
  function heroScale() { return unit() * 0.62; }
  var charXRatio = 0.38, displayDir = 1;
  var jumpY = 0, jumpV = 0, grounded = true, landTimer = 0, airBlend = 0;
  var particles = [], sparkles = [];
  var coinsCollected = {}, coinTotal = 0;

  // ---------- game / stages ----------
  // Terrain segments: [x1, x2, h1, h2, kind, layer]
  // h = elevation in px above the base ground line; a gap between
  // segments is a hole. layer 0 = surface, 1 = underground (reached
  // by elevator). Platforms: [x, w, h, layer, kind, moveRange, axis, speed]
  // Enemies: [x, type, layer]. Pickups: [x, kind, layer].
  var STAGES = [
    { name: "はじまりの森",
      desc: "切り絵の森を冒険！段差・浮遊足場・谷と橋を越えて、大きな木のゴールへ。",
      // Deluxe: a shorter opening route, a safe upper path, bridge and final ascent.
      length: 14300, enemySpeed: 57,
      segments: [
        [0,1600,0,0,"ground",0],[1600,2000,0,44,"hill",0],[2000,2660,44,44,"step",0],
        [2660,3020,44,0,"slope",0],[3020,3480,0,0,"ground",0],
        [3555,4600,0,0,"ground",0],[4600,4950,0,44,"hill",0],[4950,5380,44,44,"step",0],
        [5380,5670,44,0,"slope",0],[5670,6800,0,0,"ground",0],
        [6900,7620,0,55,"hill",0],[7620,8240,55,55,"step",0],[8240,8650,55,0,"slope",0],
        [8650,9190,0,0,"ground",0],[9430,10140,0,0,"ground",0],[10140,10530,0,52,"hill",0],
        [10530,11120,52,52,"step",0],[11120,11680,52,12,"slope",0],[11680,12400,12,12,"step",0],
        [12490,13180,12,12,"step",0],[13180,13650,12,50,"hill",0],[13650,14500,50,50,"step",0]
      ],
      platforms: [
        [3730,260,54,0,"branch"],[4070,280,100,0,"leaf"],[4420,255,146,0,"branch"],
        [4740,490,170,0,"bridge"],[5300,290,118,0,"leaf"],[5660,330,65,0,"branch"],
        [9080,440,24,0,"bridge"],[10250,310,98,0,"leaf"],[10630,340,144,0,"leaf"],[11040,290,96,0,"branch"]
      ],
      elevators: [], springs: [], climbs: [],
      pickups: [[650,"gun",0],[4210,"star",0],[7550,"ammo",0],[10000,"magic",0]],
      enemies: [[1000,"walker",0,130],[2240,"walker",0,110],[3890,"walker",0,130],
        [5930,"hopper",0,100],[7910,"hopper",0,90],[9770,"walker",0,100],
        [10850,"walker",0,105],[11950,"hopper",0,100],[12820,"walker",0,100]]
    },
    { name: "夕焼けの坂道",
      desc: "屋根を登って大滑り台！トゲ・空の敵・大砲植物が待ち受ける。",
      length: 8800, enemySpeed: 70,
      segments: [
        [0, 1250, 0, 0, "ground", 0], [1390, 2050, 0, 130, "hill", 0],
        [2050, 2400, 130, 130, "roof", 0], [2520, 3050, 190, 190, "roof", 0],
        [3050, 3600, 190, 0, "slide", 0], [3600, 4500, 0, 0, "ground", 0],
        [4050, 5000, 0, 0, "cave", 1], [5180, 6100, 0, 90, "cave", 1],
        [5750, 6800, 0, 0, "ground", 0], [6950, 7700, 0, 120, "hill", 0],
        [7700, 8000, 120, 120, "roof", 0], [8000, 8520, 120, 0, "slide", 0],
        [8520, 9100, 0, 0, "ground", 0]
      ],
      platforms: [
        [1260, 160, 64, 0, "plank"], [2410, 150, 168, 0, "plank"],
        [5005, 200, 30, 1, "plank", 80, "x", 1.1],
        [6810, 170, 68, 0, "plank"], [7350, 190, 215, 0, "cloud", 0, "y", 1.2]
      ],
      elevators: [{ x: 4300, from: 0, to: 1 }, { x: 5900, from: 1, to: 0 }],
      springs: [[3720, 0, 0]],
      climbs: [{ x1: 2440, x2: 2540, top: 190, layer: 0 }],
      pickups: [[600, "gun", 0], [2760, "ammo", 0], [4620, "star", 1], [6400, "magic", 0], [7820, "ammo", 0]],
      enemies: [
        [900, "walker", 0], [1750, "hopper", 0], [2220, "spiky", 0], [2800, "flyer", 0],
        [3820, "speedy", 0], [4080, "shooter", 0],
        [4400, "mole", 1], [4720, "ghost", 1], [4920, "walker", 1],
        [5450, "shooter", 1], [5720, "mole", 1],
        [6150, "speedy", 0], [6550, "flyer", 0], [7250, "hopper", 0],
        [7850, "spiky", 0], [8680, "tank", 0]
      ] },
    { name: "星空の屋根町",
      desc: "地下へ2回、動く足場と幽霊…最後はどんぐりの守護者！",
      length: 10600, enemySpeed: 86,
      segments: [
        [0, 1150, 0, 0, "ground", 0], [1300, 1950, 0, 140, "hill", 0],
        [1950, 2280, 140, 140, "roof", 0], [2280, 2850, 140, 0, "slide", 0],
        [2850, 3750, 0, 0, "ground", 0],
        [3300, 4250, 0, 0, "cave", 1], [4430, 5250, 0, 80, "cave", 1],
        [4900, 6000, 0, 0, "ground", 0], [6150, 6800, 0, 150, "hill", 0],
        [6800, 7150, 150, 150, "roof", 0], [7270, 7850, 210, 210, "roof", 0],
        [7850, 8450, 210, 0, "slide", 0], [8450, 9250, 0, 0, "ground", 0],
        [8850, 9750, 0, 0, "cave", 1], [9930, 10900, 0, 0, "cave", 1],
        [10050, 10900, 0, 0, "ground", 0]
      ],
      platforms: [
        [1160, 170, 66, 0, "plank"], [4260, 200, 30, 1, "plank", 80, "x", 1.3],
        [6010, 170, 70, 0, "plank"], [7160, 150, 188, 0, "plank"],
        [9760, 200, 30, 1, "plank", 80, "x", 1.5]
      ],
      elevators: [
        { x: 3560, from: 0, to: 1 }, { x: 5050, from: 1, to: 0 },
        { x: 9050, from: 0, to: 1 }, { x: 10200, from: 1, to: 0 }
      ],
      springs: [[2960, 0, 0], [8560, 0, 0]],
      climbs: [{ x1: 7190, x2: 7290, top: 210, layer: 0 }],
      pickups: [[560, "gun", 0], [2100, "ammo", 0], [3900, "star", 1], [5550, "magic", 0],
                [7500, "ammo", 0], [9400, "star", 1]],
      enemies: [
        [820, "speedy", 0], [1620, "hopper", 0], [2100, "flyer", 0], [3120, "spiky", 0],
        [3380, "shooter", 0],
        [3750, "mole", 1], [4050, "ghost", 1], [4680, "shooter", 1], [4920, "speedy", 1],
        [5300, "flyer", 0], [5720, "spiky", 0], [6450, "hopper", 0], [6980, "speedy", 0],
        [7560, "flyer", 0], [8150, "spiky", 0], [8680, "shooter", 0],
        [9150, "mole", 1], [9500, "ghost", 1], [10080, "speedy", 1], [10400, "tank", 0]
      ] }
  ];
  STAGES.push(...[{"name":"水辺の小径","desc":"川を渡る木の橋と木の葉の足場。風の実と飛ぶ敵に注意。","length":9400,"enemySpeed":70,"segments":[[0,1100,0,0,"ground",0],[1100,1450,0,35,"hill",0],[1450,2200,35,35,"step",0],[2200,2550,35,0,"slope",0],[2550,3000,0,0,"ground",0],[3250,4100,0,0,"ground",0],[4100,4600,0,65,"hill",0],[4600,5100,65,65,"step",0],[5100,5480,65,0,"slope",0],[5480,6000,0,0,"ground",0],[6080,7100,0,0,"ground",0],[7100,7650,0,55,"hill",0],[7650,8150,55,55,"step",0],[8150,8500,55,0,"slope",0],[8500,9600,0,0,"ground",0]],"platforms":[[2900,460,15,0,"bridge"],[1630,240,83,0,"leaf"],[1910,205,127,0,"branch"],[3680,310,48,0,"leaf"],[4750,210,114,0,"branch"],[5150,240,95,0,"leaf"],[7350,270,100,0,"branch"]],"elevators":[],"springs":[],"climbs":[],"pickups":[[600,"magic",0],[3800,"star",0],[7200,"magic",0]],"enemies":[[820,"walker",0,100],[1750,"hopper",0,90],[2580,"speedy",0,100],[3550,"flyer",0,80],[3950,"walker",0,115],[4750,"shooter",0,70],[5350,"hopper",0,85],[6500,"spiky",0,85],[7180,"speedy",0,90],[7950,"flyer",0,80],[8790,"tank",0,60]]},{"name":"紅葉の山道","desc":"赤い木々の間で坂を駆け上がろう。長い滑り台とジャンプ台。","length":9800,"enemySpeed":78,"segments":[[0,1000,0,0,"ground",0],[1000,1700,0,110,"hill",0],[1700,2280,110,110,"step",0],[2280,2850,110,0,"slide",0],[2850,3660,0,0,"ground",0],[3750,4300,0,65,"hill",0],[4300,4850,65,65,"step",0],[4850,5400,65,0,"slide",0],[5400,6200,0,0,"ground",0],[6330,7100,0,120,"hill",0],[7100,7700,120,120,"roof",0],[7700,8400,120,0,"slide",0],[8400,10000,0,0,"ground",0]],"platforms":[[3570,300,25,0,"bridge"],[1800,260,156,0,"branch"],[4440,250,112,0,"leaf"],[6100,380,18,0,"bridge"],[7200,260,165,0,"branch"],[8560,240,64,0,"leaf"]],"elevators":[],"springs":[[2940,0,0]],"climbs":[],"pickups":[[600,"magic",0],[3100,"star",0],[5700,"magic",0],[8100,"magic",0]],"enemies":[[800,"hopper",0,95],[1460,"speedy",0,90],[2040,"spiky",0,70],[3060,"shooter",0,85],[3980,"walker",0,90],[4560,"flyer",0,110],[5520,"speedy",0,90],[6040,"walker",0,75],[6700,"hopper",0,90],[7430,"spiky",0,65],[8280,"flyer",0,110],[8870,"shooter",0,90],[9500,"tank",0,50]]},{"name":"雪の灯り町","desc":"雪の坂を滑って、凍った谷を越える。屋根の上にも敵がいるよ。","length":10200,"enemySpeed":80,"segments":[[0,1300,0,0,"ground",0],[1300,1900,0,105,"hill",0],[1900,2350,105,105,"roof",0],[2350,3040,105,0,"slide",0],[3040,3820,0,0,"ground",0],[4120,4750,0,55,"hill",0],[4750,5340,55,55,"step",0],[5340,5750,55,0,"slide",0],[5750,6650,0,0,"ground",0],[6750,7500,0,135,"hill",0],[7500,8110,135,135,"roof",0],[8110,8760,135,0,"slide",0],[8760,10350,0,0,"ground",0]],"platforms":[[3690,555,22,0,"bridge"],[1840,260,151,0,"cloud"],[2130,230,192,0,"cloud"],[4950,210,111,0,"plank"],[6570,290,18,0,"bridge"],[7570,260,180,0,"cloud"],[9020,260,55,0,"plank"]],"elevators":[],"springs":[],"climbs":[],"pickups":[[750,"magic",0],[3300,"star",0],[5300,"magic",0],[8350,"magic",0]],"enemies":[[900,"walker",0,100],[1620,"hopper",0,90],[2220,"flyer",0,90],[3130,"speedy",0,90],[3540,"spiky",0,80],[4450,"shooter",0,65],[5070,"ghost",0,90],[5880,"speedy",0,110],[6360,"spiky",0,80],[7080,"hopper",0,95],[7880,"flyer",0,100],[8840,"shooter",0,90],[9470,"ghost",0,85],[9880,"tank",0,60]]},{"name":"星灯りの花丘","desc":"花灯りの奥へ。高い丘、動く足場、幽霊と最後の守護者。","length":11200,"enemySpeed":88,"segments":[[0,1050,0,0,"ground",0],[1050,1660,0,70,"hill",0],[1660,2300,70,70,"step",0],[2300,2770,70,0,"slope",0],[2770,3350,0,0,"ground",0],[3650,4400,0,0,"ground",0],[4400,5120,0,110,"hill",0],[5120,5680,110,110,"roof",0],[5680,6350,110,0,"slide",0],[6350,7270,0,0,"ground",0],[7380,8150,0,85,"hill",0],[8150,8600,85,85,"step",0],[8600,9050,85,0,"slope",0],[9050,9700,0,0,"ground",0],[10000,11400,0,0,"ground",0]],"platforms":[[3220,550,22,0,"bridge"],[1800,260,117,0,"branch"],[4040,230,62,0,"cloud",90,"x",1.3],[5330,220,158,0,"leaf"],[7160,360,22,0,"bridge"],[8300,250,132,0,"branch"],[9570,570,22,0,"bridge"]],"elevators":[],"springs":[],"climbs":[],"pickups":[[600,"magic",0],[4000,"star",0],[6500,"magic",0],[9200,"magic",0]],"enemies":[[850,"speedy",0,100],[1500,"hopper",0,90],[2050,"ghost",0,100],[2900,"spiky",0,80],[3900,"flyer",0,80],[4600,"shooter",0,90],[5400,"spiky",0,65],[6120,"speedy",0,95],[6820,"ghost",0,90],[7560,"hopper",0,90],[8280,"flyer",0,90],[9170,"shooter",0,70],[9510,"spiky",0,65],[10300,"ghost",0,85],[10850,"tank",0,50]]}]);
  // V3: each chapter has a distinct traversal mechanic.
  STAGES[0].springs.push([2920,0,0],[5850,0,0]);
  STAGES[0].segments.find(s=>s[0]===3555)[0]=3690;
  STAGES[0].segments.find(s=>s[0]===6900)[0]=7035;
  STAGES[0].segments.find(s=>s[0]===12490)[0]=12585;
  STAGES[0].desc="バネで大ジャンプ！谷をジャンプで越え、回復ハートを集めよう。";
  STAGES[1].gimmicks=[{kind:"cannon",x:1100,to:1650}];
  STAGES[1].desc="大砲で屋根へひとっ飛び！地下へ潜って大滑り台を突破。";
  STAGES[2].platforms.push([5650,210,62,0,"cloud",95,"x",1.2]);
  STAGES[2].desc="動く足場と地下の幽霊。タイミングよくジャンプ！";
  STAGES[3].platforms=STAGES[3].platforms.filter(p=>p[4]!=="bridge");
  STAGES[3].gimmicks=[{kind:"rope",x:2900,to:3380}];
  STAGES[3].segments.find(s=>s[0]===6080)[0]=6210;
  STAGES[3].desc="ターザンロープで川を越えよう。飛び移る木の葉の足場も。";
  STAGES[4].gimmicks=[{kind:"cart",x:5420,to:6060,obstacles:[5735]}];
  STAGES[4].desc="紅葉を抜けてトロッコに乗ろう。障害物をジャンプ！";
  STAGES[5].desc="雪の坂道はよく滑る！動く足場で凍った谷を越えよう。";
  STAGES[5].platforms.push([6100,230,60,0,"cloud",85,"x",1.1]);
  STAGES[6].platforms.forEach(p=>{if(p[4]==="bridge")p[4]="crumble";});
  STAGES[6].desc="花灯りの丘。崩れる橋、動く足場を駆け抜けよう。";
  var gameState = "home"; // home | wipein | playing | goal | wipeout | clear
  var stageIndex = 0;
  var playerX = 220;              // hero position in world px
  var enemies = [], confetti = [];
  var hurtTimer = 0, invulnTimer = 0, knockVx = 0, hitCount = 0, stompedCount = 0;
  var goalTimer = 0, wipeT = 0, tapeCut = false, tapeFall = 0;
  var fadeA = 0;      // full-screen black fade (elevator / goal)
  var heroDepth = 0;  // 0 = front plane, 1 = stepped into the back
  var goalSpinSfx = false;
  STAGES.push(...[{"name":"水晶の鉱山","desc":"トロッコで水晶の洞窟へ！木箱をジャンプでかわそう。","length":10400,"enemySpeed":88,"segments":[[0,1250,0,0,"ground",0],[1250,1800,0,45,"hill",0],[1800,2500,45,45,"step",0],[2500,2900,45,0,"slope",0],[2900,5400,0,0,"ground",0],[5600,6500,0,0,"ground",0],[6500,7000,0,70,"hill",0],[7000,7600,70,70,"roof",0],[7600,8100,70,0,"slope",0],[8100,8600,0,0,"ground",0],[8800,10600,0,0,"ground",0]],"platforms":[[5320,380,20,0,"crumble"],[1880,250,100,0,"plank"],[7110,260,120,0,"cloud",75,"x",1.2]],"elevators":[],"springs":[[6800,0,0]],"climbs":[],"pickups":[[1350,"heart",0],[5860,"heart",0],[7900,"heart",0],[9700,"heart",0]],"enemies":[[820,"walker",0,100],[1600,"hopper",0,90],[2240,"shooter",0,85],[2700,"spiky",0,65],[5900,"mole",0,95],[6330,"speedy",0,90],[6900,"ghost",0,80],[7350,"flyer",0,100],[8000,"shooter",0,85],[8340,"spiky",0,65],[9120,"hopper",0,70],[10010,"tank",0,40]],"gimmicks":[{"kind":"cart","x":3010,"to":5030,"obstacles":[3400,3960,4490]}]},{"name":"雲の上の島","desc":"大砲で天空を飛び、ロープと浮かぶ足場で島を渡る。","length":11000,"enemySpeed":90,"segments":[[0,1350,0,0,"ground",0],[1720,2720,35,35,"step",0],[2720,3120,35,80,"hill",0],[3120,3850,80,80,"step",0],[4290,5300,0,0,"ground",0],[5300,5950,0,90,"hill",0],[5950,6510,90,90,"step",0],[6510,7090,90,0,"slide",0],[7090,7750,0,0,"ground",0],[8170,9270,40,40,"roof",0],[9270,9780,40,0,"slope",0],[9780,11200,0,0,"ground",0]],"platforms":[[2220,250,90,0,"cloud",85,"x",1.1],[3330,245,131,0,"cloud",0,"y",1.3],[4750,260,49,0,"cloud"],[6150,230,139,0,"cloud"],[8660,260,92,0,"leaf"]],"elevators":[],"springs":[[2800,0,0]],"climbs":[],"pickups":[[650,"heart",0],[2450,"heart",0],[4950,"heart",0],[6700,"star",0],[9600,"heart",0]],"enemies":[[900,"hopper",0,75],[2180,"flyer",0,95],[2960,"shooter",0,70],[3520,"spiky",0,60],[4650,"speedy",0,90],[5100,"ghost",0,80],[5750,"hopper",0,65],[6300,"flyer",0,90],[7250,"shooter",0,65],[8650,"ghost",0,100],[9280,"spiky",0,65],[9930,"speedy",0,85],[10600,"tank",0,60]],"gimmicks":[{"kind":"cannon","x":1180,"to":1830},{"kind":"rope","x":3710,"to":4430},{"kind":"cannon","x":7590,"to":8330}]},{"name":"紙王国の古城","desc":"最後の城。動く床と崩れる橋を突破し、守護者を倒そう！","length":12300,"enemySpeed":94,"segments":[[0,1300,0,0,"ground",0],[1300,2050,0,95,"hill",0],[2050,2600,95,95,"roof",0],[2600,3000,95,0,"slide",0],[3000,3820,0,0,"ground",0],[4040,4850,0,0,"ground",0],[4850,5520,0,110,"hill",0],[5520,6060,110,110,"roof",0],[6060,6650,110,0,"slide",0],[6650,7500,0,0,"ground",0],[7730,8510,0,0,"ground",0],[8510,9250,0,80,"hill",0],[9250,9850,80,80,"roof",0],[9850,10300,80,0,"slope",0],[10300,12500,0,0,"ground",0]],"platforms":[[3700,455,22,0,"crumble"],[7380,480,20,0,"crumble"],[2320,230,143,0,"cloud",75,"x",1.3],[5700,245,158,0,"branch"],[8070,245,60,0,"cloud",0,"y",1.2],[9470,210,125,0,"plank"]],"elevators":[],"springs":[[8750,0,0]],"climbs":[],"pickups":[[600,"heart",0],[3370,"heart",0],[6400,"heart",0],[9270,"heart",0],[10950,"heart",0]],"enemies":[[880,"speedy",0,90],[1700,"hopper",0,75],[2310,"ghost",0,90],[3130,"spiky",0,60],[4200,"shooter",0,60],[4690,"speedy",0,90],[5310,"flyer",0,95],[5800,"spiky",0,65],[6780,"shooter",0,70],[7140,"ghost",0,80],[8180,"speedy",0,80],[8840,"hopper",0,80],[9520,"flyer",0,95],[10200,"spiky",0,60],[11620,"tank",0,160]],"gimmicks":[{"kind":"cannon","x":3500,"to":4200}]}]);
  var clearedStages = Array(STAGES.length).fill(false);
  // --- terrain / weapons / effects state ---
  var layer = 0;                    // 0 surface, 1 underground
  var extraVx = 0;                  // knockback / slide / recoil velocity
  var coyoteT = 0, jumpBufferT = 0, climbing = false, onPlatform = null;
  var respawnX = 220, respawnLayer = 0, safeT = 0, slideSfxT = 0;
  var elevators = [], elevatorRide = null, elevatorArmed = true;
  var platformsLive = [], pickupsLive = [], springsLive = [];
  var weapon = "magic", gunUnlocked = false, ammo = 0;
  var fireCd = 0, attackHeld = false, keyAttack = false;
  var starT = 0, lives=3, rideGimmick=null, gimmicksLive=[], gameOverReason="";
  var shots = [], enemyShots = [], popups = [], rings = [];
  var shake = 0, flashA = 0, flashCol = "255,240,200", hitstopT = 0;
  var soundOn = true, bgmStep = 0, bgmNextAt = 0;
  // --- companions (one at a time, bought with coins on the home screen) ---
  var walletCoins = 0;
  var ownedCompanions = {rabbit:true};
  var companionId = null; // "arare" | "ponzu" | "koharu" | "nonchan"
  var COMPANIONS = [
    { id: "arare", name: "あられ", price: 15, role: "戦う犬",
      desc: "白くて耳が立ったポメビション。たまに突進して敵をかじるよ！" },
    { id: "ponzu", name: "ぽんず", price: 25, role: "飛ぶ犬",
      desc: "耳が垂れたチワマル。飛び回ってコインを取ってきてくれるよ！" },
    { id: "koharu", name: "こはる", price: 40, role: "ダンス攻撃",
      desc: "可愛く踊って、音符の衝撃波で敵をやっつけるよ！" },
    { id: "nonchan", name: "のんちゃん", price: 55, role: "側転攻撃",
      desc: "くるくる側転しながら敵を倒すよ！" }
  ];
  COMPANIONS.push(
    {id:"rabbit",name:"こむぎ",price:0,role:"うさぎ・側転",desc:"ぴょんっと回って敵を攻撃する。最初から仲間にできるよ。",base:"nonchan"},
    {id:"fox",name:"こん",price:28,role:"きつね・突進",desc:"すばやい突進で敵を攻撃。",base:"arare"},
    {id:"owl",name:"ほー",price:38,role:"ふくろう・収集",desc:"空を飛んでコインを拾う。",base:"ponzu"},
    {id:"turtle",name:"まる",price:48,role:"かめ・衝撃波",desc:"地面を踏んで衝撃波で応援する。",base:"koharu"});
  var petSpritePaths={rabbit:"art/rabbit.webp",fox:"art/fox.webp",owl:"art/owl.webp",turtle:"art/turtle.webp",arare:"art/arare.webp",ponzu:"art/ponzu.webp"};
  var petImages={};
  Object.entries(petSpritePaths).forEach(function(a){var im=new Image();im.src=a[1];petImages[a[0]]=im;});
  var WEAPONS=[
    {id:"magic",name:"星の杖",price:0,icon:"✦",role:"追尾・爆発",desc:"敵を追いかけて小さな爆発。",color:"#d4a0ff",cd:.48,v:580,dmg:2},
    {id:"gun",name:"紙てっぽう",price:12,icon:"●",role:"連射",desc:"すばやい弾を連射。弾数制限なし。",color:"#ffc55b",cd:.20,v:1020,dmg:1},
    {id:"fan",name:"花びら扇",price:20,icon:"❀",role:"3方向",desc:"広がる花びらでまとめて攻撃。",color:"#fa88b2",cd:.52,v:660,dmg:1},
    {id:"fire",name:"火のランタン",price:28,icon:"♨",role:"範囲爆発",desc:"火の玉が周囲の敵に当たる。",color:"#ff7951",cd:.76,v:540,dmg:2},
    {id:"ice",name:"氷のロッド",price:35,icon:"❄",role:"足止め",desc:"当たった敵の動きを遅くする。",color:"#78d4ed",cd:.46,v:790,dmg:1},
    {id:"bow",name:"木の実弓",price:42,icon:"➶",role:"長距離・貫通",desc:"遠くまで届き、敵2体に当たる。",color:"#a7ce75",cd:.62,v:1200,dmg:2},
    {id:"boom",name:"ブーメラン",price:48,icon:"↶",role:"往復",desc:"行きと帰りで敵に当たる。",color:"#f4bf76",cd:.84,v:720,dmg:1},
    {id:"hammer",name:"木槌",price:60,icon:"▰",role:"近距離・強力",desc:"近くの敵にまとめて3ダメージ。",color:"#b77a55",cd:.64,v:0,dmg:3}];
  var ownedWeapons={magic:true}, selectedWeapon="magic", pendingStage=null, shopTab="weapon";
  function weaponSpec(id){return WEAPONS.find(function(w){return w.id===id;})||WEAPONS[0];}
  function petSpec(id){return COMPANIONS.find(function(c){return c.id===id;});}
  function saveProgress(){try{localStorage.setItem("origami-adventure-v2",JSON.stringify({walletCoins:walletCoins,ownedWeapons:ownedWeapons,selectedWeapon:selectedWeapon,ownedCompanions:ownedCompanions,companionId:companionId,clearedStages:clearedStages}));}catch(e){}}
  try{var saved=JSON.parse(localStorage.getItem("origami-adventure-v2")||"null");if(saved){
    walletCoins=Math.max(0,Math.floor(Number(saved.walletCoins)||0));
    WEAPONS.forEach(function(w){if(saved.ownedWeapons&&saved.ownedWeapons[w.id])ownedWeapons[w.id]=true;});
    COMPANIONS.forEach(function(c){if(saved.ownedCompanions&&saved.ownedCompanions[c.id])ownedCompanions[c.id]=true;});
    if(ownedWeapons[saved.selectedWeapon])selectedWeapon=saved.selectedWeapon;
    if(ownedCompanions[saved.companionId])companionId=saved.companionId;
    if(Array.isArray(saved.clearedStages))clearedStages=STAGES.map(function(_,i){return !!saved.clearedStages[i];});
  }}catch(e){}
  window.addEventListener("pagehide",saveProgress);
  var comp = null; // live companion entity while playing
  function stage() { return STAGES[stageIndex]; }
  function goalX() { return stage().length; }
  function feetBaseY() { return groundY() + 31 * unit(); }
  function setBodyState() {
    document.body.className =
      (gameState === "home" ? "state-home" :
       (gameState === "clear" || gameState === "over") ? "state-clear" : "state-playing") +
      " mode-" + controlMode;
  }
  var lastStateText = "", camY = 0, timeNow = 0, camElev = 0;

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

  // ================= BACKGROUND (soft / out of focus) =================
  function drawSky(p) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, p.skyTop); g.addColorStop(0.55, p.skyMid); g.addColorStop(1, p.skyBot);
    ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);

    var u = unit();
    var sx = W * 0.83, sy = H * 0.17, sr = 46 * u;

    // rainbow of paper strips, far left, drifting very slowly
    if (!darkQuery.matches) {
      var rx = W * 0.1 - (worldX * 0.03 % 60), ry = groundY() + 30;
      var bands = ["#ff8a7a", "#ffb03a", "#ffd94d", "#7cc46a", "#5ab5d6", "#b58ae0"];
      ctx.save(); ctx.globalAlpha = 0.5; ctx.lineCap = "butt";
      for (var b = 0; b < bands.length; b++) {
        ctx.beginPath();
        ctx.arc(rx, ry, (300 - b * 17) * u, Math.PI * 1.02, Math.PI * 1.98);
        ctx.strokeStyle = bands[b]; ctx.lineWidth = 16 * u; ctx.stroke();
      }
      ctx.restore();
    } else {
      // stars
      for (var s = 0; s < 110; s++) {
        var stx = (hash(s * 3) * (W + 200) - worldX * 0.02 % (W + 200) + W + 200) % (W + 200) - 100;
        var sty = hash(s * 7) * H * 0.55;
        var tw = 0.4 + 0.6 * Math.abs(Math.sin(timeNow / 900 + s));
        ctx.save(); ctx.globalAlpha = tw * 0.9;
        circ(stx, sty, (hash(s * 11) * 1.6 + 0.7), "#fff6da");
        ctx.restore();
      }
    }

    // sun / moon bloom
    var bloom = ctx.createRadialGradient(sx, sy, sr * 0.4, sx, sy, sr * 5.2);
    bloom.addColorStop(0, "rgba(" + p.glow + ",.55)");
    bloom.addColorStop(0.35, "rgba(" + p.glow + ",.18)");
    bloom.addColorStop(1, "rgba(" + p.glow + ",0)");
    ctx.fillStyle = bloom;
    ctx.fillRect(sx - sr * 5.2, sy - sr * 5.2, sr * 10.4, sr * 10.4);

    // god rays
    if (!darkQuery.matches) {
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(timeNow / 90000);
      ctx.fillStyle = "rgba(255,244,190,.10)";
      for (var r2 = 0; r2 < 6; r2++) {
        ctx.rotate(Math.PI / 3);
        poly([[0, 0], [H * 1.15, -H * 0.07], [H * 1.15, H * 0.07]], "rgba(255,244,190,.055)");
      }
      ctx.restore();
    }

    // origami sun with folded triangular rays
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(timeNow / 26000 + worldX * 0.0001);
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      poly([
        [Math.cos(a) * sr * 1.02, Math.sin(a) * sr * 1.02],
        [Math.cos(a + Math.PI / 12) * sr * (i % 2 ? 1.42 : 1.66), Math.sin(a + Math.PI / 12) * sr * (i % 2 ? 1.42 : 1.66)],
        [Math.cos(a + Math.PI / 6) * sr * 1.02, Math.sin(a + Math.PI / 6) * sr * 1.02]
      ], i % 2 ? p.sunShade : p.sun);
    }
    ctx.restore();
    circ(sx, sy, sr, p.sun);
    poly([[sx - sr, sy + sr * 0.1], [sx + sr, sy - sr * 0.25], [sx + sr * 0.2, sy + sr]], "rgba(0,0,0,.07)");
    crease(sx - sr * 0.7, sy - sr * 0.7, sx + sr * 0.55, sy + sr * 0.8, 0.1);
    if (darkQuery.matches) {
      circ(sx + sr * 0.48, sy - sr * 0.28, sr * 0.8, p.skyTop);
      circ(sx - sr * 0.35, sy + sr * 0.3, sr * 0.13, "rgba(0,0,0,.08)");
      circ(sx - sr * 0.1, sy - sr * 0.45, sr * 0.09, "rgba(0,0,0,.08)");
    } else {
      // sleepy happy face on the sun
      ctx.strokeStyle = "rgba(150,90,20,.55)"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(sx - sr * 0.34, sy - sr * 0.08, sr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx + sr * 0.34, sy - sr * 0.08, sr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy + sr * 0.12, sr * 0.3, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.save(); ctx.globalAlpha = 0.45;
      ell(sx - sr * 0.55, sy + sr * 0.22, sr * 0.17, sr * 0.11, "#ff9d5c");
      ell(sx + sr * 0.55, sy + sr * 0.22, sr * 0.17, sr * 0.11, "#ff9d5c");
      ctx.restore();
    }

    drawClouds(p);
    drawBirds(p);
    drawBalloon(p);
  }

  function cloudShape(x, y, s, p, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alpha;
    var puffs = [[-56, 10, 27], [-28, -8, 35], [6, -15, 40], [40, -6, 33], [66, 10, 24]];
    function silhouette(fill, dy) {
      for (var i = 0; i < puffs.length; i++) circ(puffs[i][0], puffs[i][1] + dy, puffs[i][2], fill);
      poly([[-72, 12 + dy], [78, 12 + dy], [62, 30 + dy], [-54, 30 + dy]], fill);
    }
    // cast shadow copy, offset down-right (paper floating over sky)
    ctx.save(); ctx.translate(11, 15); ctx.globalAlpha = alpha * 0.15;
    silhouette("#3a5a78", 0);
    ctx.restore();
    silhouette(p.cloudShade, 8);       // shaded underside peeking out
    silhouette(p.cloud, 0);
    // fold facets on the puffs
    poly([[-28, -43], [6, -55], [2, 18], [-34, 18]], "rgba(255,255,255,.45)");
    poly([[40, -39], [66, -14], [58, 18], [34, 18]], "rgba(0,0,0,.05)");
    crease(-28, -40, -18, 20, 0.07); crease(38, -36, 30, 20, 0.07);
    ctx.restore();
  }
  function drawClouds(p) {
    var u = unit();
    var layers = [
      { f: 0.1, spacing: 520, yBase: 0.06, yVar: 0.1, s: 0.75, a: 0.75 },
      { f: 0.2, spacing: 380, yBase: 0.1, yVar: 0.18, s: 1.05, a: 0.95 }
    ];
    for (var L = 0; L < layers.length; L++) {
      var lay = layers[L];
      var start = Math.floor((worldX * lay.f) / lay.spacing) - 1;
      var count = Math.ceil(W / lay.spacing) + 3;
      for (var i = 0; i < count; i++) {
        var idx = start + i;
        var cx = idx * lay.spacing - worldX * lay.f + hash(idx * 3 + L * 40) * 150
               + Math.sin(timeNow / 6000 + idx) * 6;
        var cy = H * (lay.yBase + hash(idx * 5 + L * 40) * lay.yVar);
        cloudShape(cx, cy, lay.s * (0.75 + hash(idx * 7 + L) * 0.7) * u, p, lay.a);
      }
    }
  }

  function drawBirds(p) {
    // little origami cranes gliding across
    var u = unit();
    for (var i = 0; i < 5; i++) {
      var span = W + 500;
      var bx = ((hash(i * 13) * span + timeNow / (26 + i * 7) - worldX * 0.06) % span + span) % span - 250;
      var by = H * (0.14 + hash(i * 17) * 0.2) + Math.sin(timeNow / 700 + i * 2) * 9;
      var flap = Math.sin(timeNow / 180 + i * 1.7) * 0.55;
      ctx.save(); ctx.translate(bx, by); ctx.scale(u * (0.8 + hash(i) * 0.5), u * (0.8 + hash(i) * 0.5));
      var col = darkQuery.matches ? "#cdd6f2" : "#ffffff";
      var colS = darkQuery.matches ? "#9aa6cc" : "#d8e8f0";
      poly([[-16, 2], [0, -3 - flap * 9], [4, 3]], col);            // far wing
      poly([[0, -2], [20, 1], [2, 5], [-12, 4]], colS);            // body
      poly([[-2, 2], [8, -14 - flap * 12], [12, 2]], col);         // near wing
      poly([[18, 0], [27, -4], [21, 3]], col);                     // head+beak
      poly([[-11, 3], [-24, -3 - flap * 4], [-13, 6]], colS);      // tail
      ctx.restore();
    }
  }

  function drawBalloon(p) {
    var u = unit();
    var span = 2600;
    var bx = ((900 - worldX * 0.08 + timeNow / 90) % span + span) % span - 300;
    bx = bx / span * (W + 400) - 200;
    var by = H * 0.2 + Math.sin(timeNow / 2400) * 14 * u;
    ctx.save(); ctx.translate(bx, by); ctx.scale(u, u);
    ctx.rotate(Math.sin(timeNow / 3000) * 0.04);
    var stripes = ["#e8402f", "#fff6e8", "#ffb03a", "#fff6e8", "#4a7ab5"];
    for (var i = 0; i < stripes.length; i++) {
      var x0 = -44 + i * 17.6;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 46, 54, 0, 0, 6.283); ctx.clip();
      ctx.fillStyle = stripes[i]; ctx.fillRect(x0, -56, 17.6, 112);
      ctx.restore();
    }
    poly([[0, -54], [46, 0], [20, 50], [0, 54]], "rgba(0,0,0,.08)");
    ell(0, 52, 20, 7, "#c23325");
    ctx.strokeStyle = "rgba(90,60,30,.6)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, 54); ctx.lineTo(-11, 78); ctx.moveTo(16, 54); ctx.lineTo(11, 78);
    ctx.moveTo(0, 56); ctx.lineTo(0, 78); ctx.stroke();
    rr(-14, 78, 28, 20, 3, "#a06a38", "rgba(90,60,30,.4)");
    crease(-14, 88, 14, 88, 0.25);
    ctx.restore();
  }

  function drawFar(p) {
    if (isForest()) { drawForestFar(p); return; }
    var u = unit(), base = groundY() + 8;
    // two mountain ranges
    var ranges = [
      { f: 0.07, spacing: 560, hMin: 210, hVar: 190, col: p.mtnFar, shadeCol: shade(p.mtnFar.charAt(0) === "#" ? p.mtnFar : "#a8cfe0", 0.88), snow: true },
      { f: 0.15, spacing: 440, hMin: 150, hVar: 160, col: p.mtnNear, shadeCol: p.mtnShade, snow: true }
    ];
    for (var R = 0; R < ranges.length; R++) {
      var rg = ranges[R];
      var start = Math.floor((worldX * rg.f) / rg.spacing) - 1;
      var count = Math.ceil(W / rg.spacing) + 3;
      for (var i = 0; i < count; i++) {
        var idx = start + i + R * 100;
        var x = idx * rg.spacing - worldX * rg.f - R * 100 * rg.spacing;
        var hgt = (rg.hMin + hash(idx * 11) * rg.hVar) * u;
        var wdt = rg.spacing * (1.05 + hash(idx * 13) * 0.35);
        var peakX = x + wdt * (0.36 + hash(idx * 17) * 0.26);
        poly([[x, base], [peakX, base - hgt], [x + wdt, base]], rg.col);
        poly([[peakX, base - hgt], [x + wdt, base], [peakX + wdt * 0.1, base]], rg.shadeCol);
        // facet lines
        crease(peakX, base - hgt, x + wdt * 0.3, base, 0.07);
        crease(peakX, base - hgt, x + wdt * 0.72, base, 0.07);
        var sw = wdt * 0.12, sh = hgt * 0.2;
        poly([[peakX - sw, base - hgt + sh], [peakX, base - hgt], [peakX + sw, base - hgt + sh],
              [peakX + sw * 0.4, base - hgt + sh * 0.7], [peakX, base - hgt + sh * 1.08],
              [peakX - sw * 0.45, base - hgt + sh * 0.68]], p.snow);
      }
    }

    drawCastleAndMill(p);

    // rolling patterned hills
    var f = 0.27, spacing = 460;
    var hStart = Math.floor((worldX * f) / spacing) - 1;
    var hCount = Math.ceil(W / spacing) + 3;
    for (var h = 0; h < hCount; h++) {
      var hi = hStart + h;
      var hx = hi * spacing - worldX * f;
      var hh = (120 + hash(hi * 23) * 90) * u;
      var col = hi % 2 ? p.hillA : p.hillB;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(hx + spacing / 2, base + hh * 0.55, spacing * 0.72, hh, 0, Math.PI, 6.283);
      ctx.lineTo(hx + spacing * 1.2, base + 4); ctx.lineTo(hx - spacing * 0.2, base + 4);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.clip();
      // polka-dot paper pattern
      ctx.fillStyle = p.hillDot;
      for (var dy = 0; dy < 5; dy++) for (var dx = 0; dx < 9; dx++) {
        circ(hx + dx * 56 + (dy % 2) * 28, base - hh + 26 + dy * 34, 7, p.hillDot);
      }
      // fold shading on the right flank
      poly([[hx + spacing * 0.55, base - hh], [hx + spacing * 1.2, base], [hx + spacing * 0.55, base]], "rgba(0,0,0,.07)");
      ctx.restore();
      // tiny pine trees + a cottage silhouette on some hills
      for (var t = 0; t < 3; t++) {
        if (hash(hi * 29 + t * 7) < 0.35) continue;
        var tx = hx + 70 + hash(hi * 31 + t) * (spacing - 140);
        var ty = base - hh * (0.55 + hash(hi * 37 + t) * 0.3);
        var ts = (0.5 + hash(hi * 41 + t) * 0.4) * u;
        poly([[tx - 16 * ts, ty], [tx, ty - 44 * ts], [tx + 16 * ts, ty]], shade(p.leaf, 0.8));
        poly([[tx, ty - 44 * ts], [tx + 16 * ts, ty], [tx, ty]], shade(p.leafShade, 0.8));
      }
    }

    // atmospheric haze settling over the distance
    var hz = ctx.createLinearGradient(0, groundY() - 190 * u, 0, groundY() + 10);
    hz.addColorStop(0, "rgba(255,255,255,0)");
    hz.addColorStop(1, p.haze);
    ctx.fillStyle = hz;
    ctx.fillRect(-20, groundY() - 190 * u, W + 40, 200 * u);
  }

  // Stage 1 far background: two paper forest ridges (pine silhouettes)
  // over rolling hills. Pale and hazy so it never reads as terrain.
  function drawForestFar(p) {
    var u = unit(), base = groundY() + 8;
    var ridges = [
      { f: 0.06, hBase: 350, hVar: 100, col: p.mtnFar, pine: "#8fc9a4" },
      { f: 0.14, hBase: 248, hVar: 82, col: p.mtnNear, pine: "#4c9a68" }
    ];
    for (var R = 0; R < ridges.length; R++) {
      var rg = ridges[R], step = 110;
      var start = Math.floor((worldX * rg.f) / step) - 1;
      var count = Math.ceil(W / step) + 3;
      ctx.beginPath(); ctx.moveTo(-30, base + 4);
      var pts = [];
      for (var i = 0; i < count; i++) {
        var idx = start + i;
        var x = idx * step - worldX * rg.f;
        var y = base - (rg.hBase + Math.sin(idx * 0.9 + R * 2.4) * rg.hVar * 0.55
                        + hash(idx * 13 + R * 40) * rg.hVar * 0.45) * u;
        pts.push([x, y]); ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 30, base + 4); ctx.closePath();
      ctx.fillStyle = rg.col; ctx.fill();
      // pine silhouettes standing on the ridge line
      for (var j = 0; j < pts.length; j++) {
        var pidx = start + j;
        if (hash(pidx * 29 + R * 7) < 0.3) continue;
        var tx = pts[j][0] + hash(pidx * 31) * 60, ty = pts[j][1] + 6 * u;
        var th = (46 + hash(pidx * 37) * 42) * u, tw = th * 0.34;
        poly([[tx - tw, ty], [tx, ty - th], [tx + tw, ty]], rg.pine);
        poly([[tx, ty - th], [tx + tw, ty], [tx, ty]], "rgba(0,0,0,.13)");
        poly([[tx - tw * 0.72, ty - th * 0.42], [tx, ty - th * 1.24], [tx + tw * 0.72, ty - th * 0.42]], rg.pine);
      }
    }
    // rolling patterned hills with pine clusters
    var f = 0.27, spacing = 460;
    var hStart = Math.floor((worldX * f) / spacing) - 1;
    var hCount = Math.ceil(W / spacing) + 3;
    for (var h = 0; h < hCount; h++) {
      var hi = hStart + h;
      var hx = hi * spacing - worldX * f;
      var hh = (118 + hash(hi * 23) * 88) * u;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(hx + spacing / 2, base + hh * 0.55, spacing * 0.72, hh, 0, Math.PI, 6.283);
      ctx.lineTo(hx + spacing * 1.2, base + 4); ctx.lineTo(hx - spacing * 0.2, base + 4);
      ctx.closePath(); ctx.fillStyle = hi % 2 ? p.hillA : p.hillB; ctx.fill(); ctx.clip();
      ctx.fillStyle = p.hillDot;
      for (var dy = 0; dy < 5; dy++) for (var dx = 0; dx < 9; dx++)
        circ(hx + dx * 56 + (dy % 2) * 28, base - hh + 26 + dy * 34, 7, p.hillDot);
      poly([[hx + spacing * 0.55, base - hh], [hx + spacing * 1.2, base], [hx + spacing * 0.55, base]], "rgba(0,0,0,.07)");
      ctx.restore();
      for (var t = 0; t < 4; t++) {
        if (hash(hi * 29 + t * 7) < 0.3) continue;
        var px = hx + 60 + hash(hi * 31 + t) * (spacing - 120);
        var py = base - hh * (0.5 + hash(hi * 37 + t) * 0.34);
        var ps = (0.55 + hash(hi * 41 + t) * 0.45) * u;
        poly([[px - 17 * ps, py], [px, py - 48 * ps], [px + 17 * ps, py]], shade(p.leaf, 0.82));
        poly([[px, py - 48 * ps], [px + 17 * ps, py], [px, py]], shade(p.leafShade, 0.82));
      }
    }
    var hz = ctx.createLinearGradient(0, groundY() - 190 * u, 0, groundY() + 10);
    hz.addColorStop(0, "rgba(255,255,255,0)");
    hz.addColorStop(1, p.haze);
    ctx.fillStyle = hz;
    ctx.fillRect(-20, groundY() - 190 * u, W + 40, 200 * u);
  }

  function drawCastleAndMill(p) {
    var u = unit(), base = groundY() + 6, f = 0.11, spacing = 1900;
    var start = Math.floor((worldX * f) / spacing) - 1;
    var count = Math.ceil(W / spacing) + 3;
    for (var i = 0; i < count; i++) {
      var idx = start + i;
      var x = idx * spacing - worldX * f + 260;
      if (((idx % 2) + 2) % 2 === 0) {
        // paper castle on its own knoll
        ctx.save(); ctx.translate(x, base); ctx.scale(u, u);
        ell(0, 4, 190, 34, p.hillB);
        var wall = darkQuery.matches ? "#8a90b8" : "#f2e6ce";
        var wallS = darkQuery.matches ? "#6e749c" : "#dcc9a4";
        var roofC = darkQuery.matches ? "#5a4a8a" : "#e0644a";
        function tower(tx, tw, th) {
          ctx.fillStyle = wall; ctx.fillRect(tx - tw / 2, -th, tw, th);
          poly([[tx, -th], [tx + tw / 2, -th], [tx + tw / 2, 0], [tx, 0]], wallS);
          poly([[tx - tw / 2 - 8, -th], [tx, -th - tw * 1.15], [tx + tw / 2 + 8, -th]], roofC);
          poly([[tx, -th - tw * 1.15], [tx + tw / 2 + 8, -th], [tx, -th]], "rgba(0,0,0,.15)");
          // flag
          ctx.strokeStyle = "rgba(90,60,30,.7)"; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(tx, -th - tw * 1.15); ctx.lineTo(tx, -th - tw * 1.15 - 26); ctx.stroke();
          var wv = Math.sin(timeNow / 240 + tx) * 4;
          poly([[tx, -th - tw * 1.15 - 26], [tx + 30, -th - tw * 1.15 - 19 + wv], [tx, -th - tw * 1.15 - 11]], "#ffd94d");
          // window
          rr(tx - 7, -th + 26, 14, 22, 7, darkQuery.matches ? "#ffd98a" : "#7ab5cc");
        }
        tower(-95, 62, 190); tower(95, 62, 215); tower(0, 84, 265);
        ctx.fillStyle = wall; ctx.fillRect(-95, -130, 190, 130);
        poly([[0, -130], [95, -130], [95, 0], [0, 0]], wallS);
        for (var cr = 0; cr < 7; cr++) ctx.fillRect(-92 + cr * 28, -146, 16, 18);
        // gate + windows
        rr(-24, -72, 48, 72, 22, darkQuery.matches ? "#3a3f66" : "#8a5a38");
        rr(-70, -105, 16, 24, 8, darkQuery.matches ? "#ffd98a" : "#7ab5cc");
        rr(54, -105, 16, 24, 8, darkQuery.matches ? "#ffd98a" : "#7ab5cc");
        ctx.restore();
      } else {
        // windmill with slowly turning paper sails
        ctx.save(); ctx.translate(x, base); ctx.scale(u, u);
        ell(0, 4, 150, 28, p.hillA);
        var bodyC = darkQuery.matches ? "#a89a7e" : "#fff3da";
        poly([[-42, 0], [-26, -215], [26, -215], [42, 0]], bodyC);
        poly([[0, -215], [26, -215], [42, 0], [0, 0]], "rgba(0,0,0,.09)");
        poly([[-34, -215], [0, -262], [34, -215]], darkQuery.matches ? "#6e3a3a" : "#b55a3c");
        rr(-13, -58, 26, 58, 12, "#8a5a38");
        rr(-9, -160, 18, 24, 8, darkQuery.matches ? "#ffd98a" : "#7ab5cc");
        ctx.save(); ctx.translate(0, -228); ctx.rotate(timeNow / 5200);
        for (var b2 = 0; b2 < 4; b2++) {
          ctx.rotate(Math.PI / 2);
          poly([[0, 0], [13, -16], [16, -118], [2, -118]], darkQuery.matches ? "#c9c2ae" : "#ffffff");
          poly([[2, -118], [16, -118], [13, -16], [6, -60]], "rgba(0,0,0,.08)");
          crease(4, -20, 8, -112, 0.12);
        }
        ctx.restore();
        circ(0, -228, 11, "#e0644a"); circ(0, -228, 5, "#ffd94d");
        ctx.restore();
      }
    }
  }

  // ================= TOWN (focal plane, sharp) =================
  var TOWN_SPACING = 222, TOWN_F = 0.58;
  function houseGeom(idx) {
    var u = unit();
    var tower = ((idx % 9) + 9) % 9 === 4;
    return {
      w: (tower ? 118 : 146 + hash(idx * 29) * 52) * u,
      h: (tower ? 330 : 168 + hash(idx * 37) * 178) * u,
      tower: tower
    };
  }

  function drawTown(p) {
    var base = groundY() + 2;
    var start = Math.floor((worldX * TOWN_F) / TOWN_SPACING) - 1;
    var count = Math.ceil(W / TOWN_SPACING) + 3;
    var i, idx, x;
    // bunting + string lights strung between rooftops (behind houses' fronts)
    for (i = 0; i < count; i++) {
      idx = start + i;
      x = idx * TOWN_SPACING - worldX * TOWN_F + 16;
      var g1 = houseGeom(idx), g2 = houseGeom(idx + 1);
      var x1 = x + g1.w - 6, y1 = base - g1.h + 26 * unit();
      var x2 = x + TOWN_SPACING + 22, y2 = base - g2.h + 26 * unit();
      drawBunting(x1, y1, x2, y2, idx, p);
    }
    for (i = 0; i < count; i++) {
      idx = start + i;
      x = idx * TOWN_SPACING - worldX * TOWN_F + 16;
      drawHouse(p, x, base, idx);
      var gx = x + houseGeom(idx).w + (TOWN_SPACING - houseGeom(idx).w) / 2 + 8;
      drawGapObject(p, gx, base + 4, idx);
      drawFloatingBlocks(p, x + houseGeom(idx).w / 2, base - houseGeom(idx).h - 74 * unit(), idx);
    }
  }

  // Stage 1 mid background: paper trees, bushes, stumps and mushrooms
  // at town-plane parallax, slightly hazed so the solid terrain (with
  // its bright grass lip and outline) stays clearly readable.
  function drawForestMid(p) {
    var u=unit(),base=groundY()+4;
    if(premiumArt.tree && premiumArt.tree.naturalWidth && premiumArt.bush.naturalWidth){
      var z=Math.floor(worldX*.48/490)-1;
      for(var i=z;i<z+Math.ceil(W/490)+3;i++){
        var h=(360+hash(i*23)*190)*u;
        scenerySprite("tree",i*490-worldX*.48+hash(i*71)*110,base,h*1.04,h,.72,i%2===0);
      }
      z=Math.floor(worldX*.82/330)-1;
      for(var i=z;i<z+Math.ceil(W/330)+3;i++){
        var xx=i*330-worldX*.82+hash(i*17)*65;
        var bh=(95+hash(i*37)*75)*u;
        scenerySprite("bush",xx,base+3,bh*1.58,bh,.88,i%2===0);
      }
      return;
    }
    // taller, hazier back row so the canopy fills the portrait sky
    var backSpacing = 310, backF = 0.42;
    var backStart = Math.floor((worldX * backF) / backSpacing) - 1;
    for (var bi = 0; bi < Math.ceil(W / backSpacing) + 3; bi++) {
      var bidx = backStart + bi;
      var bx3 = bidx * backSpacing - worldX * backF + hash(bidx * 43) * 90;
      ctx.save(); ctx.globalAlpha = 0.5;
      drawTree(p, bx3, base, 2.3 + hash(bidx * 47) * 0.8, bidx + 900, true);
      ctx.restore();
    }
    var spacing = 208;
    var start = Math.floor((worldX * TOWN_F) / spacing) - 1;
    var count = Math.ceil(W / spacing) + 3;
    for (var i = 0; i < count; i++) {
      var idx = start + i;
      var x = idx * spacing - worldX * TOWN_F + hash(idx * 17) * 70;
      var pick = hash(idx * 71);
      ctx.save(); ctx.globalAlpha = 0.92;
      if (pick > 0.22) {
        drawTree(p, x, base, 1.58 + hash(idx * 19) * 0.68, idx, false);
      } else {
        // stump with a sprout + mushrooms
        poly([[x - 30 * u, base], [x - 24 * u, base - 44 * u], [x + 26 * u, base - 44 * u], [x + 32 * u, base]], "#a06a42");
        ell(x, base - 44 * u, 26 * u, 8 * u, "#e8c898");
        ell(x, base - 44 * u, 15 * u, 4.5 * u, "#d9b078");
        ctx.strokeStyle = p.leafShade; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x, base - 46 * u);
        ctx.quadraticCurveTo(x + 4 * u, base - 66 * u, x + 12 * u, base - 76 * u); ctx.stroke();
        ell(x + 20 * u, base - 80 * u, 13 * u, 7 * u, p.leafLight, -0.5);
        ell(x - 4 * u, base - 74 * u, 11 * u, 6 * u, p.leaf, 0.5);
      }
      // bush between the trees
      var bx = x + spacing * 0.52, bw = (150 + hash(idx * 23) * 70) * u, bh = (68 + hash(idx * 29) * 34) * u;
      poly([[bx - bw / 2, base], [bx - bw * 0.34, base - bh], [bx - bw * 0.08, base - bh * 0.72],
            [bx + bw * 0.16, base - bh * 1.08], [bx + bw * 0.4, base - bh * 0.8], [bx + bw / 2, base]],
           shade(p.leaf, 0.88));
      poly([[bx - bw * 0.08, base - bh * 0.72], [bx + bw * 0.16, base - bh * 1.08],
            [bx + bw * 0.4, base - bh * 0.8], [bx + bw / 2, base], [bx, base]], shade(p.leafShade, 0.88));
      var bcols = ["#ff8fab", "#ffd94d", "#ffffff"];
      for (var fl = 0; fl < 6; fl++)
        circ(bx - bw * 0.36 + hash(idx * 31 + fl * 3) * bw * 0.72,
             base - 12 * u - hash(idx * 37 + fl * 5) * bh * 0.55, 4.6 * u, bcols[fl % 3]);
      if (hash(idx * 41) > 0.55) { // little mushroom pair
        var mx = bx + bw * 0.62;
        ctx.fillStyle = "#fff3da"; ctx.fillRect(mx - 5 * u, base - 20 * u, 10 * u, 20 * u);
        poly([[mx - 20 * u, base - 18 * u], [mx, base - 42 * u], [mx + 20 * u, base - 18 * u]], "#e0644a");
        circ(mx - 7 * u, base - 28 * u, 3.6 * u, "#fff8ea");
        circ(mx + 8 * u, base - 24 * u, 2.8 * u, "#fff8ea");
      }
      ctx.restore();
    }
  }

  function drawBunting(x1, y1, x2, y2, idx, p) {
    var u = unit(), sag = 34 * u;
    var mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my + sag * 0.6, x2, y2);
    ctx.strokeStyle = "rgba(90,60,30,.45)"; ctx.lineWidth = 1.8; ctx.stroke();
    var cols = ["#e8402f", "#ffb03a", "#ffd94d", "#5aa464", "#4a7ab5", "#f58ac0"];
    var n = 7;
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n;
      var px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      var py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (my + sag * 0.6) + t * t * y2;
      var sway = Math.sin(timeNow / 500 + idx * 3 + i) * 2.2 * u;
      if (darkQuery.matches) {
        var gl = ctx.createRadialGradient(px, py + 8 * u, 1, px, py + 8 * u, 20 * u);
        gl.addColorStop(0, "rgba(255,217,138,.8)"); gl.addColorStop(1, "rgba(255,217,138,0)");
        ctx.fillStyle = gl;
        ctx.beginPath(); ctx.arc(px, py + 8 * u, 20 * u, 0, 6.283); ctx.fill();
        circ(px, py + 8 * u, 4.4 * u, "#ffe2a0");
      } else {
        poly([[px - 9 * u, py], [px + 9 * u, py], [px + sway, py + 20 * u]], cols[(i + idx) % 6 < 0 ? (i + idx) % 6 + 6 : (i + idx) % 6]);
        poly([[px, py], [px + 9 * u, py], [px + sway, py + 20 * u]], "rgba(0,0,0,.1)");
      }
    }
  }

  function drawHouse(p, x, base, idx) {
    var u = unit(), geom = houseGeom(idx);
    var wdt = geom.w, hgt = geom.h, top = base - hgt;
    if(!geom.tower && premiumArt.shop && premiumArt.shop.naturalWidth){
      var alpha=darkQuery.matches?.68:.91;
      if(scenerySprite("shop",x+wdt*.5,base,wdt*1.12,hgt*1.14,alpha,idx%2===0)){
        if(darkQuery.matches){
          var glow=ctx.createRadialGradient(x+wdt*.52,base-hgt*.28,2,x+wdt*.52,base-hgt*.28,wdt*.5);
          glow.addColorStop(0,"rgba(255,214,121,.25)");glow.addColorStop(1,"rgba(255,205,98,0)");ctx.fillStyle=glow;
          ctx.fillRect(x,base-hgt*.7,wdt,hgt*.7);
        }
        return;
      }
    }
    var body = p.houses[Math.floor(hash(idx * 41) * p.houses.length)];
    var roof = p.roofs[Math.floor(hash(idx * 43) * p.roofs.length)];
    var isShop = !geom.tower && hash(idx * 47) > 0.58;

    // ambient occlusion + cast shadow of the paper house
    softShadow(x + wdt / 2 + 14 * u, base + 6 * u, wdt * 0.62, 20 * u, 0.3);
    ctx.fillStyle = "rgba(50,36,20,.14)";
    ctx.fillRect(x + 9 * u, top + 11 * u, wdt, hgt);

    // body: vertical paper gradient, fold facets, edge light
    var bg = ctx.createLinearGradient(x, top, x + wdt, base);
    bg.addColorStop(0, shade(body, 1.1)); bg.addColorStop(0.55, body); bg.addColorStop(1, shade(body, 0.86));
    ctx.fillStyle = bg; ctx.fillRect(x, top, wdt, hgt);
    poly([[x, top], [x + wdt, top], [x + wdt, base]], "rgba(255,255,255,.13)");
    poly([[x, base], [x + wdt, base], [x, top + hgt * 0.5]], "rgba(0,0,0,.05)");
    // wallpaper stripes / dots on some houses
    var pattern = Math.floor(hash(idx * 97) * 3);
    ctx.save();
    ctx.beginPath(); ctx.rect(x, top, wdt, hgt); ctx.clip();
    if (pattern === 0) {
      ctx.fillStyle = "rgba(255,255,255,.14)";
      for (var sx2 = x + 10 * u; sx2 < x + wdt; sx2 += 26 * u) ctx.fillRect(sx2, top, 9 * u, hgt);
    } else if (pattern === 1) {
      ctx.fillStyle = "rgba(255,255,255,.2)";
      for (var py2 = top + 16 * u; py2 < base; py2 += 34 * u)
        for (var px2 = x + 14 * u; px2 < x + wdt; px2 += 34 * u) circ(px2, py2, 4.4 * u, "rgba(255,255,255,.2)");
    }
    // horizontal floor creases
    for (var fl = 1; fl < 4; fl++) crease(x, top + hgt * fl / 4, x + wdt, top + hgt * fl / 4, 0.07);
    ctx.restore();
    crease(x, top, x + wdt, base, 0.1);
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.2; ctx.strokeRect(x, top, wdt, hgt);
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(x, top, wdt, 2.4); // top edge light

    // roof
    var rh = (38 + hash(idx * 53) * 34) * u;
    var roofType = geom.tower ? 0 : Math.floor(hash(idx * 59) * 3);
    ctx.fillStyle = "rgba(50,36,20,.16)";
    if (roofType === 0) {
      poly([[x - 12 * u + 7, top + 8], [x + wdt / 2 + 7, top - rh + 8], [x + wdt + 12 * u + 7, top + 8]], "rgba(50,36,20,.16)");
      var rg2 = ctx.createLinearGradient(x, top - rh, x + wdt, top);
      rg2.addColorStop(0, shade(roof, 1.12)); rg2.addColorStop(1, shade(roof, 0.82));
      poly([[x - 12 * u, top], [x + wdt / 2, top - rh], [x + wdt + 12 * u, top]], rg2, p.outline);
      poly([[x + wdt / 2, top - rh], [x + wdt + 12 * u, top], [x + wdt / 2, top]], "rgba(0,0,0,.15)");
      // roof tiles
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x - 12 * u, top); ctx.lineTo(x + wdt / 2, top - rh); ctx.lineTo(x + wdt + 12 * u, top);
      ctx.closePath(); ctx.clip();
      ctx.strokeStyle = "rgba(0,0,0,.13)"; ctx.lineWidth = 2;
      for (var tl = 1; tl < 4; tl++) {
        ctx.beginPath();
        ctx.moveTo(x - 14 * u, top - rh * tl / 4 + 6 * u);
        ctx.lineTo(x + wdt + 14 * u, top - rh * tl / 4 + 6 * u);
        ctx.stroke();
      }
      ctx.restore();
      circ(x + wdt / 2, top - rh, 5 * u, "#ffd94d");
    } else if (roofType === 1) {
      poly([[x - 10 * u, top], [x + wdt * 0.2, top - rh], [x + wdt * 0.8, top - rh], [x + wdt + 10 * u, top]], roof, p.outline);
      poly([[x + wdt / 2, top - rh], [x + wdt * 0.8, top - rh], [x + wdt + 10 * u, top], [x + wdt / 2, top]], "rgba(0,0,0,.15)");
      poly([[x + wdt * 0.2, top - rh], [x + wdt * 0.8, top - rh], [x + wdt * 0.8, top - rh + 7 * u], [x + wdt * 0.2, top - rh + 7 * u]], "rgba(255,255,255,.35)");
    } else {
      ctx.fillStyle = roof; ctx.fillRect(x - 7 * u, top - 15 * u, wdt + 14 * u, 17 * u);
      ctx.strokeStyle = p.outline; ctx.strokeRect(x - 7 * u, top - 15 * u, wdt + 14 * u, 17 * u);
      // chimney with drifting paper smoke
      var chx = x + wdt * 0.68;
      ctx.fillStyle = shade(roof, 0.9); ctx.fillRect(chx, top - 48 * u, 20 * u, 36 * u);
      ctx.strokeRect(chx, top - 48 * u, 20 * u, 36 * u);
      for (var sm = 0; sm < 4; sm++) {
        var prog = ((timeNow / 2600 + hash(idx * 3) + sm / 4) % 1);
        var smx = chx + 10 * u + prog * 34 * u + Math.sin(timeNow / 700 + sm * 2) * 4 * u;
        var smy = top - 54 * u - prog * 62 * u;
        ctx.save(); ctx.globalAlpha = 0.5 * (1 - prog);
        circ(smx, smy, (7 + prog * 13) * u, darkQuery.matches ? "#cdd6f2" : "#ffffff");
        circ(smx + 8 * u, smy + 3 * u, (5 + prog * 9) * u, darkQuery.matches ? "#aab6dc" : "#e4f0f6");
        ctx.restore();
      }
    }
    if (hash(idx * 103) > 0.55) tape(x + wdt - 16 * u, top + 12 * u, 52 * u, 0.7);

    if (geom.tower) { drawClockTower(p, x, base, wdt, hgt, top, roof, u); return; }

    // windows with frames, curtains, flower boxes
    var cols = Math.max(2, Math.floor(wdt / (46 * u)));
    var rows = Math.max(2, Math.floor(hgt / (64 * u)));
    var shopTop = isShop ? base - 82 * u : base;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var wx = x + 15 * u + c * ((wdt - 30 * u) / cols);
        var wy = top + 20 * u + r * ((shopTop - top - 34 * u) / Math.max(rows, 1));
        if (wy + 34 * u > shopTop - 8 * u) continue;
        var lit = darkQuery.matches ? hash(idx * 61 + r * 13 + c * 7) > 0.32
                                    : hash(idx * 61 + r * 13 + c * 7) > 0.78;
        if (lit && darkQuery.matches) {
          var wg = ctx.createRadialGradient(wx + 13 * u, wy + 17 * u, 2, wx + 13 * u, wy + 17 * u, 44 * u);
          wg.addColorStop(0, "rgba(255,217,138,.5)"); wg.addColorStop(1, "rgba(255,217,138,0)");
          ctx.fillStyle = wg; ctx.fillRect(wx - 32 * u, wy - 28 * u, 90 * u, 90 * u);
        }
        rr(wx - 3 * u, wy - 3 * u, 32 * u, 40 * u, 4 * u, "#fff8ea", p.outline);
        var glass = ctx.createLinearGradient(wx, wy, wx + 26 * u, wy + 34 * u);
        glass.addColorStop(0, lit ? "#ffe9a8" : shade(p.windowDark.charAt(0) === "#" ? p.windowDark : "#6faecb", 1.25));
        glass.addColorStop(1, lit ? p.windowLit : p.windowDark);
        ctx.fillStyle = glass; ctx.fillRect(wx, wy, 26 * u, 34 * u);
        // curtains
        poly([[wx, wy], [wx + 9 * u, wy], [wx + 5 * u, wy + 20 * u], [wx, wy + 24 * u]], "rgba(255,140,160,.75)");
        poly([[wx + 26 * u, wy], [wx + 17 * u, wy], [wx + 21 * u, wy + 20 * u], [wx + 26 * u, wy + 24 * u]], "rgba(255,140,160,.75)");
        poly([[wx, wy], [wx + 26 * u, wy], [wx, wy + 34 * u]], "rgba(255,255,255,.32)");
        crease(wx + 13 * u, wy, wx + 13 * u, wy + 34 * u, 0.2);
        // flower box on some windows
        if (hash(idx * 71 + r * 5 + c) > 0.55) {
          rr(wx - 4 * u, wy + 36 * u, 34 * u, 10 * u, 3 * u, "#a06a38", p.outline);
          var fcols = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c"];
          for (var fb = 0; fb < 5; fb++) {
            circ(wx + (2 + fb * 6) * u, wy + 35 * u, 4.6 * u, p.leaf);
            circ(wx + (2 + fb * 6) * u, wy + 32 * u, 3.4 * u, fcols[(fb + c) % 4]);
          }
        }
      }
    }

    if (isShop) drawShopfront(p, x, base, wdt, roof, idx, u);
    else {
      var dx = x + wdt * (0.14 + hash(idx * 67) * 0.52);
      softShadow(dx + 18 * u, base + 3 * u, 30 * u, 8 * u, 0.25);
      rr(dx - 4 * u, base - 64 * u, 40 * u, 64 * u, 5 * u, "#fff8ea", p.outline);
      rr(dx, base - 60 * u, 32 * u, 60 * u, 4 * u, roof, p.outline);
      poly([[dx, base - 60 * u], [dx + 32 * u, base - 60 * u], [dx + 16 * u, base - 76 * u]], roof, p.outline);
      rr(dx + 7 * u, base - 52 * u, 18 * u, 20 * u, 8 * u, darkQuery.matches ? "#ffd98a" : "#cdeef7");
      circ(dx + 25 * u, base - 28 * u, 3.4 * u, "#ffd94d");
      // welcome mat + potted plant
      poly([[dx - 6 * u, base], [dx + 38 * u, base], [dx + 44 * u, base + 8 * u], [dx - 12 * u, base + 8 * u]], shade(roof, 0.75));
      drawPotPlant(p, dx + 52 * u, base, 0.8 * u, idx);
    }
  }

  function drawClockTower(p, x, base, wdt, hgt, top, roof, u) {
    var cx = x + wdt / 2;
    circ(cx, top + 74 * u, 42 * u, "#fff8ea");
    ctx.beginPath(); ctx.arc(cx, top + 74 * u, 42 * u, 0, 6.283);
    ctx.strokeStyle = roof; ctx.lineWidth = 7 * u; ctx.stroke();
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      circ(cx + Math.cos(a) * 33 * u, top + 74 * u + Math.sin(a) * 33 * u, i % 3 ? 2.2 * u : 3.6 * u, "#8a6a4a");
    }
    var now = new Date();
    var ha = ((now.getHours() % 12) + now.getMinutes() / 60) * Math.PI / 6 - Math.PI / 2;
    var ma = (now.getMinutes() + now.getSeconds() / 60) * Math.PI / 30 - Math.PI / 2;
    ctx.strokeStyle = "#4a3421"; ctx.lineCap = "round";
    ctx.lineWidth = 6 * u;
    ctx.beginPath(); ctx.moveTo(cx, top + 74 * u);
    ctx.lineTo(cx + Math.cos(ha) * 20 * u, top + 74 * u + Math.sin(ha) * 20 * u); ctx.stroke();
    ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(cx, top + 74 * u);
    ctx.lineTo(cx + Math.cos(ma) * 30 * u, top + 74 * u + Math.sin(ma) * 30 * u); ctx.stroke();
    circ(cx, top + 74 * u, 5 * u, "#e8402f");
    // arched windows + door
    for (var w2 = 0; w2 < 3; w2++)
      rr(cx - 13 * u, top + 150 * u + w2 * 62 * u, 26 * u, 38 * u, 13 * u,
         darkQuery.matches ? "#ffd98a" : "#7ab5cc", p.outline);
    rr(cx - 20 * u, base - 66 * u, 40 * u, 66 * u, 20 * u, roof, p.outline);
    circ(cx + 12 * u, base - 32 * u, 3.4 * u, "#ffd94d");
  }

  function drawShopfront(p, x, base, wdt, roof, idx, u) {
    // big glowing window with goods silhouettes
    var wx = x + 13 * u, ww = wdt * 0.54;
    if (darkQuery.matches) {
      var sg = ctx.createRadialGradient(wx + ww / 2, base - 38 * u, 4, wx + ww / 2, base - 38 * u, ww);
      sg.addColorStop(0, "rgba(255,220,150,.55)"); sg.addColorStop(1, "rgba(255,220,150,0)");
      ctx.fillStyle = sg; ctx.fillRect(wx - ww / 2, base - 38 * u - ww / 2, ww * 2, ww);
    }
    rr(wx - 4 * u, base - 70 * u, ww + 8 * u, 62 * u, 5 * u, "#fff8ea", p.outline);
    var glass = ctx.createLinearGradient(wx, base - 66 * u, wx + ww, base - 8 * u);
    glass.addColorStop(0, darkQuery.matches ? "#ffe2a0" : "#d8f2fa");
    glass.addColorStop(1, darkQuery.matches ? "#f5b95c" : "#a8d8ec");
    ctx.fillStyle = glass; ctx.fillRect(wx, base - 66 * u, ww, 54 * u);
    // shelves of little jars / cakes
    var jarCols = ["#e8402f", "#ffb03a", "#5aa464", "#f58ac0", "#4a7ab5"];
    for (var shelf = 0; shelf < 2; shelf++) {
      var sy3 = base - (44 - shelf * 24) * u;
      ctx.fillStyle = "rgba(120,80,45,.75)"; ctx.fillRect(wx + 5 * u, sy3, ww - 10 * u, 3.4 * u);
      for (var j = 0; j < 4; j++) {
        var jx = wx + (10 + j * (ww / u - 24) / 3.4) * u;
        rr(jx, sy3 - 15 * u, 11 * u, 15 * u, 3 * u, jarCols[(j + shelf + idx) % 5 < 0 ? 0 : (j + shelf + Math.abs(idx)) % 5]);
        circ(jx + 5.5 * u, sy3 - 16 * u, 3.4 * u, "#fff6e8");
      }
    }
    poly([[wx, base - 66 * u], [wx + ww * 0.6, base - 66 * u], [wx, base - 12 * u]], "rgba(255,255,255,.35)");
    // scalloped striped awning
    var aw = ww + 22 * u, stripes = 7, ax0 = x + 4 * u;
    for (var s2 = 0; s2 < stripes; s2++) {
      var ax = ax0 + (aw / stripes) * s2;
      poly([[ax, base - 96 * u], [ax + aw / stripes, base - 96 * u],
            [ax + aw / stripes + 5 * u, base - 72 * u], [ax + 5 * u, base - 72 * u]],
           s2 % 2 ? "#fff6e8" : roof);
      ctx.beginPath();
      ctx.arc(ax + aw / stripes / 2 + 5 * u, base - 72 * u, aw / stripes / 2, 0, Math.PI);
      ctx.fillStyle = s2 % 2 ? "#fff6e8" : roof; ctx.fill();
    }
    ctx.strokeStyle = p.outline; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(ax0, base - 96 * u); ctx.lineTo(ax0 + aw + 5 * u, base - 96 * u); ctx.stroke();
    // round hanging sign with an icon
    var signX = x + wdt - 26 * u, signY = base - 104 * u;
    ctx.strokeStyle = "rgba(90,60,30,.6)"; ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.moveTo(signX, signY - 26 * u); ctx.lineTo(signX, signY - 15 * u); ctx.stroke();
    circ(signX + 3, signY + 4, 19 * u, "rgba(50,36,20,.18)");
    circ(signX, signY, 19 * u, "#fff8ea");
    ctx.beginPath(); ctx.arc(signX, signY, 19 * u, 0, 6.283);
    ctx.strokeStyle = roof; ctx.lineWidth = 4 * u; ctx.stroke();
    drawIcon(signX, signY, 11 * u, Math.floor(hash(idx * 83) * 4));
    // door + pots
    rr(x + wdt * 0.74, base - 62 * u, 34 * u, 62 * u, 5 * u, roof, p.outline);
    rr(x + wdt * 0.74 + 7 * u, base - 54 * u, 20 * u, 24 * u, 9 * u, darkQuery.matches ? "#ffd98a" : "#cdeef7");
    circ(x + wdt * 0.74 + 27 * u, base - 28 * u, 3.4 * u, "#ffd94d");
    drawPotPlant(p, x + wdt * 0.7, base, 0.85 * u, idx + 3);
  }

  function drawIcon(cx, cy, r, kind) {
    if (kind === 0) { // star
      starPath(cx, cy, r); ctx.fillStyle = "#ffb03a"; ctx.fill();
      ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 1.6; ctx.stroke();
      circ(cx - r * 0.25, cy - r * 0.1, r * 0.11, "#4a3421");
      circ(cx + r * 0.25, cy - r * 0.1, r * 0.11, "#4a3421");
    } else if (kind === 1) { // mushroom
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.15, r, Math.PI, 6.283); ctx.closePath();
      ctx.fillStyle = "#e8402f"; ctx.fill();
      circ(cx - r * 0.45, cy - r * 0.35, r * 0.24, "#ffffff");
      circ(cx + r * 0.4, cy - r * 0.5, r * 0.3, "#ffffff");
      rr(cx - r * 0.42, cy + r * 0.12, r * 0.84, r * 0.78, r * 0.3, "#ffe8c8");
      circ(cx - r * 0.18, cy + r * 0.45, r * 0.1, "#4a3421");
      circ(cx + r * 0.18, cy + r * 0.45, r * 0.1, "#4a3421");
    } else if (kind === 2) { // flower
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        ell(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.44, r * 0.3, "#ff8fab", a);
      }
      circ(cx, cy, r * 0.42, "#ffd94d");
      circ(cx - r * 0.14, cy - r * 0.05, r * 0.09, "#4a3421");
      circ(cx + r * 0.14, cy - r * 0.05, r * 0.09, "#4a3421");
    } else { // coin
      ell(cx, cy, r * 0.78, r, "#ffd94d");
      ell(cx, cy, r * 0.52, r * 0.74, "#ffe98a");
      starPath(cx, cy, r * 0.4); ctx.fillStyle = "#e8a81c"; ctx.fill();
    }
  }

  function drawPotPlant(p, x, base, s, seed) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    poly([[-11, -16], [11, -16], [8, 0], [-8, 0]], "#c96a45");
    poly([[0, -16], [11, -16], [8, 0], [0, 0]], "rgba(0,0,0,.12)");
    rr(-13, -21, 26, 7, 2, "#b55a38");
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + (i - 2) * 0.42;
      ell(Math.cos(a) * 13, -21 + Math.sin(a) * 13, 11, 5.5, i % 2 ? p.leaf : p.leafLight, a);
    }
    circ(0, -34, 5, ["#ff8fab", "#ffd94d", "#ffffff"][Math.abs(seed) % 3]);
    ctx.restore();
  }

  function drawTree(p, x, base, s, seed, dark) {
    var u = unit() * s;
    if(premiumArt.tree && scenerySprite("tree",x,base,185*u,176*u,dark?.65:1,seed%2===0))return;
    softShadow(x + 10 * u, base + 4 * u, 52 * u, 13 * u, 0.28);
    var trunk = dark ? shade(p.trunk, 0.62) : p.trunk;
    var leaf = dark ? shade(p.leaf, 0.6) : p.leaf;
    var leafS = dark ? shade(p.leafShade, 0.6) : p.leafShade;
    var leafL = dark ? shade(p.leafLight, 0.6) : p.leafLight;
    var kind = Math.floor(hash(seed * 13) * 3);
    var sway = Math.sin(timeNow / 1400 + seed) * 0.02;
    ctx.save(); ctx.translate(x, base); ctx.rotate(sway);
    if (kind === 0) { // origami pine
      poly([[-7 * u, 0], [-4 * u, -54 * u], [5 * u, -54 * u], [9 * u, 0]], trunk);
      var tiers = [[52, -44], [42, -86], [31, -124]];
      for (var t = 0; t < 3; t++) {
        var tw = tiers[t][0] * u, ty = tiers[t][1] * u;
        poly([[-tw, ty], [0, ty - 58 * u], [tw, ty]], leaf);
        poly([[0, ty - 58 * u], [tw, ty], [0, ty]], leafS);
        poly([[-tw, ty], [0, ty - 58 * u], [-tw * 0.3, ty]], "rgba(255,255,255,.12)");
      }
      crease(0, -182 * u, 0, -44 * u, 0.12);
      starPath(0, -186 * u, 9 * u); ctx.fillStyle = "#ffd94d"; ctx.fill();
    } else if (kind === 1) { // round lollipop tree with fruit
      poly([[-6 * u, 0], [-3 * u, -66 * u], [4 * u, -66 * u], [8 * u, 0]], trunk);
      poly([[0, -52 * u], [-30 * u, -84 * u], [-22 * u, -90 * u], [2 * u, -62 * u]], trunk);
      poly([[0, -56 * u], [32 * u, -88 * u], [24 * u, -94 * u], [-2 * u, -66 * u]], trunk);
      var blobs = [[0, -118, 52], [-42, -92, 36], [42, -94, 38], [-16, -140, 34], [24, -136, 32]];
      for (var b = 0; b < blobs.length; b++) {
        circ(blobs[b][0] * u + 5, blobs[b][1] * u + 7, blobs[b][2] * u, leafS);
        circ(blobs[b][0] * u, blobs[b][1] * u, blobs[b][2] * u, b % 2 ? leaf : leafL);
        poly([[blobs[b][0] * u - blobs[b][2] * u * 0.7, blobs[b][1] * u - blobs[b][2] * u * 0.5],
              [blobs[b][0] * u, blobs[b][1] * u - blobs[b][2] * u],
              [blobs[b][0] * u + blobs[b][2] * u * 0.4, blobs[b][1] * u - blobs[b][2] * u * 0.3]],
             "rgba(255,255,255,.16)");
      }
      for (var fr = 0; fr < 7; fr++) {
        var fa = hash(seed * 17 + fr) * 6.283, frad = (18 + hash(seed * 19 + fr) * 40) * u;
        circ(Math.cos(fa) * frad, -112 * u + Math.sin(fa) * frad * 0.8, 6 * u, "#e8402f");
        circ(Math.cos(fa) * frad - 2 * u, -114 * u + Math.sin(fa) * frad * 0.8, 2 * u, "#ffb3a0");
      }
    } else { // cherry blossom
      poly([[-7 * u, 0], [-2 * u, -70 * u], [6 * u, -70 * u], [10 * u, 0]], trunk);
      poly([[0, -58 * u], [-38 * u, -96 * u], [-30 * u, -102 * u], [3 * u, -68 * u]], trunk);
      poly([[2 * u, -62 * u], [40 * u, -100 * u], [32 * u, -106 * u], [-1 * u, -72 * u]], trunk);
      var pink = dark ? "#a86a8a" : "#ffb8d4", pinkS = dark ? "#8a5472" : "#f58ac0", pinkL = dark ? "#c084a4" : "#ffd4e6";
      var bl2 = [[0, -126, 50], [-46, -100, 34], [46, -102, 36], [-14, -148, 32], [26, -144, 30]];
      for (var b3 = 0; b3 < bl2.length; b3++) {
        circ(bl2[b3][0] * u + 5, bl2[b3][1] * u + 7, bl2[b3][2] * u, pinkS);
        circ(bl2[b3][0] * u, bl2[b3][1] * u, bl2[b3][2] * u, b3 % 2 ? pink : pinkL);
      }
      for (var pt = 0; pt < 8; pt++)
        circ((hash(seed * 23 + pt) - 0.5) * 110 * u, (-90 - hash(seed * 29 + pt) * 70) * u, 3.4 * u, "#ffffff");
    }
    ctx.restore();
  }

  function drawLamp(p, x, base, s) {
    var u = unit() * s;
    softShadow(x + 16 * u, base + 3 * u, 30 * u, 8 * u, 0.25);
    ctx.strokeStyle = p.lamp; ctx.lineWidth = 6 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - 122 * u);
    ctx.quadraticCurveTo(x, base - 140 * u, x + 28 * u, base - 140 * u); ctx.stroke();
    poly([[x - 10 * u, base], [x + 10 * u, base], [x + 6 * u, base - 16 * u], [x - 6 * u, base - 16 * u]], p.lamp);
    if (darkQuery.matches) {
      var g = ctx.createRadialGradient(x + 32 * u, base - 132 * u, 2, x + 32 * u, base - 132 * u, 78 * u);
      g.addColorStop(0, "rgba(255,217,138,.6)"); g.addColorStop(1, "rgba(255,217,138,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x + 32 * u, base - 132 * u, 78 * u, 0, 6.283); ctx.fill();
      // cone of light
      poly([[x + 32 * u, base - 132 * u], [x - 26 * u, base], [x + 92 * u, base]], "rgba(255,217,138,.09)");
    }
    circ(x + 32 * u, base - 132 * u, 10 * u, p.lampGlow);
    circ(x + 29 * u, base - 136 * u, 3.4 * u, "#ffffff");
    poly([[x + 18 * u, base - 138 * u], [x + 46 * u, base - 138 * u], [x + 32 * u, base - 152 * u]], p.lamp);
  }

  function drawPipe(p, x, base, s) {
    var u = unit() * s;
    softShadow(x + 12 * u, base + 4 * u, 48 * u, 12 * u, 0.3);
    var green = darkQuery.matches ? "#2f7a44" : "#3fae4e";
    var greenD = darkQuery.matches ? "#256636" : "#2f8f3e";
    var greenL = darkQuery.matches ? "#3f9a58" : "#62c46e";
    ctx.fillStyle = green; ctx.fillRect(x - 30 * u, base - 74 * u, 60 * u, 74 * u);
    poly([[x + 8 * u, base - 74 * u], [x + 30 * u, base - 74 * u], [x + 30 * u, base], [x + 8 * u, base]], greenD);
    ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.fillRect(x - 22 * u, base - 74 * u, 10 * u, 74 * u);
    rr(x - 38 * u, base - 98 * u, 76 * u, 28 * u, 6 * u, greenL, "rgba(20,70,30,.45)");
    poly([[x + 10 * u, base - 98 * u], [x + 38 * u, base - 98 * u], [x + 38 * u, base - 70 * u], [x + 10 * u, base - 70 * u]], "rgba(0,0,0,.14)");
    ell(x, base - 96 * u, 30 * u, 8 * u, "#1d5c2a");
    ell(x, base - 97 * u, 24 * u, 5.5 * u, "#123d1c");
    // a paper flower sprouting from the pipe
    var sway = Math.sin(timeNow / 600 + x) * 3 * u;
    ctx.strokeStyle = greenD; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, base - 96 * u);
    ctx.quadraticCurveTo(x + sway, base - 118 * u, x + sway * 1.6, base - 132 * u); ctx.stroke();
    drawIcon(x + sway * 1.6, base - 142 * u, 13 * u, 2);
  }

  function drawGapObject(p, x, base, idx) {
    var pick = hash(idx * 71);
    if (pick > 0.62) drawTree(p, x, base, 0.92, idx, false);
    else if (pick > 0.34) drawLamp(p, x - 14 * unit(), base, 0.95);
    else if (pick > 0.16) drawPipe(p, x, base, 0.9);
    else {
      drawTree(p, x - 16 * unit(), base, 0.7, idx + 50, false);
      drawPotPlant(p, x + 30 * unit(), base, 1.05 * unit(), idx);
    }
  }

  function drawFloatingBlocks(p, cx, cy, idx) {
    if (hash(idx * 107) < 0.45) return;
    var u = unit();
    var bob = Math.sin(timeNow / 640 + idx * 2.1) * 5 * u;
    var kind = Math.floor(hash(idx * 109) * 3);
    softShadow(cx + 8 * u, cy + 52 * u, 44 * u, 10 * u, 0.16);
    ctx.save(); ctx.translate(cx, cy + bob);
    if (kind === 0) { // ? block
      rr(-25 * u, -25 * u, 50 * u, 50 * u, 7 * u, "#f5a623", "rgba(140,80,10,.55)");
      poly([[0, -25 * u], [25 * u, -25 * u], [25 * u, 25 * u], [0, 25 * u]], "rgba(0,0,0,.1)");
      poly([[-25 * u, -25 * u], [25 * u, -25 * u], [25 * u, -17 * u], [-25 * u, -17 * u]], "rgba(255,255,255,.4)");
      var rivets = [[-17, -17], [17, -17], [-17, 17], [17, 17]];
      for (var i = 0; i < 4; i++) circ(rivets[i][0] * u, rivets[i][1] * u, 3 * u, "#c97a12");
      ctx.fillStyle = "#fff6e8";
      ctx.font = "800 " + Math.round(36 * u) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("?", 1, 3 * u);
      ctx.fillStyle = "rgba(160,90,10,.5)";
      ctx.fillText("?", 2.5, 4.5 * u);
    } else if (kind === 1) { // brick row
      for (var b = -1; b <= 1; b++) {
        var bx = b * 52 * u;
        rr(bx - 25 * u, -22 * u, 50 * u, 44 * u, 5 * u, "#c96a45", "rgba(110,50,25,.55)");
        ctx.strokeStyle = "rgba(110,50,25,.5)"; ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        ctx.moveTo(bx - 25 * u, -7 * u); ctx.lineTo(bx + 25 * u, -7 * u);
        ctx.moveTo(bx - 25 * u, 8 * u); ctx.lineTo(bx + 25 * u, 8 * u);
        ctx.moveTo(bx, -22 * u); ctx.lineTo(bx, -7 * u);
        ctx.moveTo(bx - 13 * u, -7 * u); ctx.lineTo(bx - 13 * u, 8 * u);
        ctx.moveTo(bx + 13 * u, -7 * u); ctx.lineTo(bx + 13 * u, 8 * u);
        ctx.moveTo(bx, 8 * u); ctx.lineTo(bx, 22 * u);
        ctx.stroke();
        poly([[bx - 25 * u, -22 * u], [bx + 25 * u, -22 * u], [bx + 25 * u, -15 * u], [bx - 25 * u, -15 * u]], "rgba(255,255,255,.28)");
      }
    } else { // cloud block with a star
      cloudShape(0, 6 * u, 0.62 * u, p, 1);
      starPath(0, -16 * u + Math.sin(timeNow / 420 + idx) * 4 * u, 17 * u, timeNow / 1600);
      ctx.fillStyle = "#ffd94d"; ctx.fill();
      ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2; ctx.stroke();
      circ(-4 * u, -18 * u, 2.2 * u, "#4a3421");
      circ(4 * u, -18 * u, 2.2 * u, "#4a3421");
    }
    ctx.restore();
  }

  // ================= GROUND PLANE =================
  function drawGround(p) {
    if (isForest() && layer === 0) { drawForestFloor(p); return; }
    var u = unit(), gy = groundY();
    var walkTop = gy + 14 * u, walkH = H * 0.072;
    var roadY = walkTop + walkH;

    // grass verge with torn-paper scalloped edge
    var gg = ctx.createLinearGradient(0, gy - 26 * u, 0, walkTop + 6);
    gg.addColorStop(0, p.grassLight); gg.addColorStop(1, p.grassShade);
    ctx.fillStyle = gg; ctx.fillRect(-10, gy - 16 * u, W + 20, walkTop - gy + 22 * u);
    ctx.fillStyle = p.grass;
    var sc = 34 * u, scOff = -(worldX * 0.92 % sc);
    for (var sx3 = scOff - sc; sx3 < W + sc; sx3 += sc) {
      ctx.beginPath(); ctx.arc(sx3 + sc / 2, gy - 14 * u, sc / 2, Math.PI, 6.283); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-10, gy - 16 * u, W + 20, 2);
    // grass tufts + flowers in the verge (plane speed)
    var tSpacing = 74, tStart = Math.floor(worldX / tSpacing) - 1;
    var tCount = Math.ceil(W / tSpacing) + 3;
    var fcols = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c", "#c9a0e8"];
    for (var i = 0; i < tCount; i++) {
      var idx = tStart + i;
      var tx = idx * tSpacing - worldX + hash(idx * 3) * 40;
      var ty = gy + 8 * u + hash(idx * 5) * 6 * u;
      var sway = Math.sin(timeNow / 700 + idx * 1.7) * 2.4 * u;
      ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.6 * u; ctx.lineCap = "round";
      for (var bl = -1; bl <= 1; bl++) {
        ctx.beginPath(); ctx.moveTo(tx + bl * 5 * u, ty);
        ctx.quadraticCurveTo(tx + bl * 7 * u + sway, ty - 11 * u, tx + bl * 10 * u + sway * 1.6, ty - 17 * u);
        ctx.stroke();
      }
      if (hash(idx * 7) > 0.42) {
        var fx = tx + 16 * u, fy = ty - 13 * u;
        ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.2 * u;
        ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx + sway, fy); ctx.stroke();
        for (var pt2 = 0; pt2 < 5; pt2++) {
          var pa = pt2 * 6.283 / 5;
          circ(fx + sway + Math.cos(pa) * 5 * u, fy + Math.sin(pa) * 5 * u, 4.2 * u,
               fcols[Math.abs(idx) % 5]);
        }
        circ(fx + sway, fy, 3.4 * u, "#ffd94d");
      }
    }

    // sidewalk: warm paper tiles with perspective seams
    var wg = ctx.createLinearGradient(0, walkTop, 0, roadY);
    wg.addColorStop(0, shade(p.walk.charAt(0) === "#" ? p.walk : "#f4e4c0", 1.04));
    wg.addColorStop(1, p.walkShade);
    ctx.fillStyle = wg; ctx.fillRect(-10, walkTop, W + 20, walkH);
    ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(-10, walkTop, W + 20, 2.4);
    var tile = 96, tileOff = -(worldX % tile);
    ctx.strokeStyle = "rgba(90,60,30,.24)"; ctx.lineWidth = 2;
    for (var vx = tileOff - tile; vx < W + tile; vx += tile) {
      ctx.beginPath(); ctx.moveTo(vx, walkTop); ctx.lineTo(vx - 16, roadY); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-10, walkTop + walkH * 0.52); ctx.lineTo(W + 10, walkTop + walkH * 0.52);
    ctx.strokeStyle = "rgba(90,60,30,.15)"; ctx.stroke();
    // scattered paper confetti on the walk
    var cSpacing = 130, cStart = Math.floor(worldX / cSpacing) - 1;
    for (var ci = 0; ci < Math.ceil(W / cSpacing) + 3; ci++) {
      var cidx = cStart + ci;
      for (var cf = 0; cf < 3; cf++) {
        var cfx = cidx * cSpacing - worldX + hash(cidx * 11 + cf) * 110;
        var cfy = walkTop + 8 + hash(cidx * 13 + cf) * (walkH - 14);
        ctx.save(); ctx.translate(cfx, cfy); ctx.rotate(hash(cidx * 17 + cf) * 3.14);
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = fcols[Math.abs(cidx + cf) % 5];
        ctx.fillRect(-5 * u, -2 * u, 10 * u, 4 * u);
        ctx.restore();
      }
    }

    // curb with painted stripes
    ctx.fillStyle = p.curb; ctx.fillRect(-10, roadY, W + 20, 11 * u);
    var curbOff = -(worldX * 1.04 % (64 * u));
    for (var cbx = curbOff - 64 * u; cbx < W + 64 * u; cbx += 64 * u) {
      poly([[cbx, roadY], [cbx + 32 * u, roadY], [cbx + 26 * u, roadY + 11 * u], [cbx - 6 * u, roadY + 11 * u]],
           darkQuery.matches ? "#8a7a5c" : "#fff6e8");
    }

    // road
    var rdg = ctx.createLinearGradient(0, roadY, 0, H);
    rdg.addColorStop(0, shade(p.road.charAt(0) === "#" ? p.road : "#82889c", 1.06));
    rdg.addColorStop(1, shade(p.road.charAt(0) === "#" ? p.road : "#82889c", 0.8));
    ctx.fillStyle = rdg; ctx.fillRect(-10, roadY + 11 * u, W + 20, H - roadY);
    // crosswalk every so often
    var cwSpacing = 1150, cwStart = Math.floor((worldX * 1.08) / cwSpacing) - 1;
    for (var cw = 0; cw < Math.ceil(W / cwSpacing) + 3; cw++) {
      var cwx = (cwStart + cw) * cwSpacing - worldX * 1.08 + 200;
      ctx.save(); ctx.globalAlpha = 0.85;
      for (var stripe = 0; stripe < 5; stripe++) {
        var sy4 = roadY + 26 * u + stripe * ((H - roadY - 34 * u) / 5);
        poly([[cwx, sy4], [cwx + 120 * u, sy4], [cwx + 108 * u, sy4 + (H - roadY) / 9], [cwx - 12 * u, sy4 + (H - roadY) / 9]],
             "#fffaf0");
      }
      ctx.restore();
    }
    // centre dashes
    var dSpacing = 138, dOff = -(worldX * 1.1 % dSpacing);
    var dashY = roadY + 11 * u + (H - roadY - 11 * u) * 0.42;
    for (var dx2 = dOff - dSpacing; dx2 < W + dSpacing; dx2 += dSpacing) {
      poly([[dx2, dashY], [dx2 + 64 * u, dashY], [dx2 + 55 * u, dashY + 10 * u], [dx2 - 9 * u, dashY + 10 * u]],
           p.roadLine);
    }
    // manhole + puddle sheen
    var mSpacing = 720, mStart = Math.floor((worldX * 1.1) / mSpacing) - 1;
    for (var mi = 0; mi < Math.ceil(W / mSpacing) + 3; mi++) {
      var midx = mStart + mi;
      var mx2 = midx * mSpacing - worldX * 1.1 + 320;
      var my2 = roadY + (H - roadY) * 0.72;
      ell(mx2, my2, 34 * u, 11 * u, "rgba(40,42,60,.55)");
      ell(mx2, my2 - 2 * u, 30 * u, 9 * u, "rgba(255,255,255,.14)");
      ell(mx2 + 260 * u, my2 - 26 * u, 66 * u, 13 * u,
          darkQuery.matches ? "rgba(160,180,240,.2)" : "rgba(190,230,250,.4)");
      ell(mx2 + 240 * u, my2 - 29 * u, 26 * u, 5 * u, "rgba(255,255,255,.5)");
    }
    // fold sheen sweeping the road
    poly([[W * 0.1, roadY], [W * 0.62, roadY], [W * 0.95, H], [W * 0.4, H]], "rgba(255,255,255,.05)");
  }

  // Stage 1 ground plane: grass verge, a dirt path with stepping
  // stones, then leaf-littered forest floor to the bottom edge.
  function drawForestFloor(p) {
    var u = unit(), gy = groundY();
    var pathTop = gy + 16 * u, pathH = H * 0.075, floorY = pathTop + pathH;
    // grass verge with torn-paper scalloped edge
    var gg = ctx.createLinearGradient(0, gy - 26 * u, 0, pathTop + 6);
    gg.addColorStop(0, p.grassLight); gg.addColorStop(1, p.grassShade);
    ctx.fillStyle = gg; ctx.fillRect(-10, gy - 16 * u, W + 20, pathTop - gy + 22 * u);
    ctx.fillStyle = p.grass;
    var sc = 34 * u, scOff = -(worldX * 0.92 % sc);
    for (var sx3 = scOff - sc; sx3 < W + sc; sx3 += sc) {
      ctx.beginPath(); ctx.arc(sx3 + sc / 2, gy - 14 * u, sc / 2, Math.PI, 6.283); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-10, gy - 16 * u, W + 20, 2);
    // grass tufts, flowers and small stones in the verge
    var tSpacing = 74, tStart = Math.floor(worldX / tSpacing) - 1;
    var fcols = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c", "#c9a0e8"];
    for (var i = 0; i < Math.ceil(W / tSpacing) + 3; i++) {
      var idx = tStart + i;
      var tx = idx * tSpacing - worldX + hash(idx * 3) * 40;
      var ty = gy + 9 * u + hash(idx * 5) * 6 * u;
      var sway = Math.sin(timeNow / 700 + idx * 1.7) * 2.4 * u;
      ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.6 * u; ctx.lineCap = "round";
      for (var bl = -1; bl <= 1; bl++) {
        ctx.beginPath(); ctx.moveTo(tx + bl * 5 * u, ty);
        ctx.quadraticCurveTo(tx + bl * 7 * u + sway, ty - 11 * u, tx + bl * 10 * u + sway * 1.6, ty - 17 * u);
        ctx.stroke();
      }
      if (hash(idx * 7) > 0.42) {
        var fx = tx + 16 * u, fy = ty - 13 * u;
        ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.2 * u;
        ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx + sway, fy); ctx.stroke();
        for (var pt2 = 0; pt2 < 5; pt2++) {
          var pa = pt2 * 6.283 / 5;
          circ(fx + sway + Math.cos(pa) * 5 * u, fy + Math.sin(pa) * 5 * u, 4.2 * u, fcols[Math.abs(idx) % 5]);
        }
        circ(fx + sway, fy, 3.4 * u, "#ffd94d");
      } else if (hash(idx * 11) > 0.5) {
        ell(tx + 22 * u, ty - 2 * u, 10 * u, 6 * u, "#b8b0a0");
        ell(tx + 19 * u, ty - 5 * u, 6 * u, 4 * u, "#d4ccbc");
      }
    }
    // dirt path
    var pg = ctx.createLinearGradient(0, pathTop, 0, floorY);
    pg.addColorStop(0, "#e8cf9e"); pg.addColorStop(1, "#cfa96e");
    ctx.fillStyle = pg; ctx.fillRect(-10, pathTop, W + 20, pathH);
    ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(-10, pathTop, W + 20, 2.4);
    // stepping stones + leaf litter on the path
    var sSpacing = 158, sStart = Math.floor(worldX / sSpacing) - 1;
    for (var si = 0; si < Math.ceil(W / sSpacing) + 3; si++) {
      var sidx = sStart + si;
      var stx = sidx * sSpacing - worldX + hash(sidx * 13) * 60;
      var sty = pathTop + pathH * (0.34 + hash(sidx * 17) * 0.34);
      ell(stx, sty, 34 * u, 10 * u, "rgba(120,95,60,.35)");
      ell(stx, sty - 3 * u, 32 * u, 9.5 * u, "#cfc4ae");
      ell(stx - 8 * u, sty - 5 * u, 18 * u, 5.5 * u, "#e6dcc4");
      for (var lf = 0; lf < 3; lf++) {
        var lfx = stx + 44 * u + hash(sidx * 19 + lf) * 70;
        var lfy = pathTop + 8 + hash(sidx * 23 + lf) * (pathH - 14);
        ctx.save(); ctx.translate(lfx, lfy); ctx.rotate(hash(sidx * 29 + lf) * 3.14);
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = ["#e8a83c", "#c97a3c", "#7cc46a"][lf % 3];
        ell(0, 0, 8 * u, 4 * u, ctx.fillStyle);
        ctx.restore();
      }
    }
    // forest floor below the path: deep grass into shadowed earth
    var fg2 = ctx.createLinearGradient(0, floorY, 0, H);
    fg2.addColorStop(0, shade(p.grassShade, 0.92));
    fg2.addColorStop(0.45, "#3d7a3c"); fg2.addColorStop(1, "#2c5c34");
    ctx.fillStyle = fg2; ctx.fillRect(-10, floorY, W + 20, H - floorY + 10);
    ctx.fillStyle = "rgba(255,246,200,.28)"; ctx.fillRect(-10, floorY, W + 20, 2.4);
    // near grass blades + roots sweeping past (faster than the path)
    var bSpacing = 96, bStart = Math.floor((worldX * 1.12) / bSpacing) - 1;
    for (var bi = 0; bi < Math.ceil(W / bSpacing) + 3; bi++) {
      var bidx = bStart + bi;
      var bx2 = bidx * bSpacing - worldX * 1.12 + hash(bidx * 7) * 44;
      var by2 = floorY + 16 * u + hash(bidx * 11) * (H - floorY - 30 * u);
      var bsway = Math.sin(timeNow / 620 + bidx * 2.1) * 3 * u;
      ctx.strokeStyle = "rgba(30,80,36,.75)"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
      for (var bb = -1; bb <= 1; bb++) {
        ctx.beginPath(); ctx.moveTo(bx2 + bb * 6 * u, by2);
        ctx.quadraticCurveTo(bx2 + bb * 8 * u + bsway, by2 - 14 * u, bx2 + bb * 12 * u + bsway * 1.7, by2 - 22 * u);
        ctx.stroke();
      }
      if (hash(bidx * 13) > 0.62) ell(bx2 + 26 * u, by2 - 3 * u, 13 * u, 7 * u, "rgba(190,180,160,.8)");
    }
    poly([[W * 0.08, floorY], [W * 0.55, floorY], [W * 0.9, H], [W * 0.36, H]], "rgba(255,250,200,.06)");
  }

  // collectible spinning coins on the hero plane
  var COIN_SPACING = 470;
  function coinLayerAt(worldCoinX) {
    if (gameState === "home") return 0;
    var els = stage().elevators;
    for (var i = 0; i + 1 < els.length; i += 2) {
      if (worldCoinX > els[i].x + 80 && worldCoinX < els[i + 1].x - 40) return 1;
    }
    return 0;
  }
  function coinPos(idx) {
    var u = unit();
    var high = ((idx % 3) + 3) % 3 === 2;
    var wx = idx * COIN_SPACING + 240;
    var lay = coinLayerAt(wx);
    var gh = gameState === "home" ? 0 : groundHAt(wx, lay);
    if (gh === null) gh = 40; // coin arc over a hole
    return {
      x: wx - worldX, wx: wx, layer: lay,
      y: feetBaseY() - gh - (high ? 150 : 78) * Math.max(u, 0.55)
         + Math.sin(timeNow / 480 + idx * 1.3) * 6 * u,
      high: high
    };
  }
  function drawCoins(p) {
    var u = unit();
    var start = Math.floor(worldX / COIN_SPACING) - 1;
    var count = Math.ceil(W / COIN_SPACING) + 3;
    for (var i = 0; i < count; i++) {
      var idx = start + i;
      if (coinsCollected[idx]) continue;
      if (gameState !== "home" && (idx < 1 || idx * COIN_SPACING + 240 > goalX() - 160)) continue;
      var pos = coinPos(idx);
      if (gameState !== "home" && pos.layer !== layer) continue;
      if (pos.x < -60 || pos.x > W + 60) continue;
      var spin = Math.abs(Math.cos(timeNow / 380 + idx * 0.9));
      var rx = (5 + spin * 15) * u, ry = 21 * u;
      // bloom
      var g = ctx.createRadialGradient(pos.x, pos.y, 2, pos.x, pos.y, 46 * u);
      g.addColorStop(0, "rgba(255,217,77,.45)"); g.addColorStop(1, "rgba(255,217,77,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 46 * u, 0, 6.283); ctx.fill();
      softShadow(pos.x + 4, pos.y + (pos.high ? 150 : 78) * Math.max(u, 0.55) + 6, 20 * u, 6 * u, pos.high ? 0.1 : 0.22);
      ell(pos.x, pos.y, rx, ry, "#e8a81c");
      ell(pos.x, pos.y, rx * 0.78, ry * 0.82, "#ffd94d");
      ell(pos.x, pos.y, rx * 0.52, ry * 0.6, "#ffe98a");
      if (spin > 0.35) {
        starPath(pos.x, pos.y, 9 * u * spin);
        ctx.fillStyle = "#e8a81c"; ctx.fill();
      }
      ell(pos.x - rx * 0.35, pos.y - ry * 0.45, rx * 0.22, ry * 0.16, "rgba(255,255,255,.85)");
    }
  }

  // ================= FOREGROUND (near camera, blurred) =================
  function drawForeground(p) {
    var u = unit(), spacing = 640, f = 1.68;
    var start = Math.floor((worldX * f) / spacing) - 1;
    var count = Math.ceil(W / spacing) + 3;
    var base = H + 14;
    for (var i = 0; i < count; i++) {
      var idx = start + i;
      var x = idx * spacing - worldX * f + hash(idx * 83) * 150;
      var type = ((idx % 5) + 5) % 5;
      if (type === 0 && premiumArt.tree && premiumArt.tree.naturalWidth) {
        scenerySprite("tree",x,base+H*.24,H*.85,H*1.15,.75,idx%2===0);
      } else if (type === 2 && premiumArt.bush && premiumArt.bush.naturalWidth){
        scenerySprite("bush",x,base+25,270*u,170*u,.92,idx%2===0);
      } else if (type === 0) {
        // huge tree sweeping past, canopy overhead
        var trunk = shade(p.trunk, 0.55);
        poly([[x - 34 * u, base], [x - 15 * u, H * 0.14], [x + 20 * u, H * 0.14], [x + 44 * u, base]], trunk);
        poly([[x + 4 * u, H * 0.14], [x + 20 * u, H * 0.14], [x + 44 * u, base], [x + 16 * u, base]], "rgba(0,0,0,.22)");
        crease(x - 6 * u, base, x - 2 * u, H * 0.3, 0.2);
        var leaf = shade(p.leaf, 0.58), leafS = shade(p.leafShade, 0.55), leafL = shade(p.leafLight, 0.6);
        var sway = Math.sin(timeNow / 1600 + idx) * 6 * u;
        var blobs = [[0, -30, 175], [-140, 60, 115], [140, 55, 120], [-60, -95, 120], [80, -90, 110]];
        for (var b = 0; b < blobs.length; b++) {
          circ(x + blobs[b][0] * u + sway + 8, blobs[b][1] * u + H * 0.1 + 10, blobs[b][2] * u, leafS);
          circ(x + blobs[b][0] * u + sway, blobs[b][1] * u + H * 0.1, blobs[b][2] * u, b % 2 ? leaf : leafL);
        }
        // hanging paper lanterns in the branches
        for (var ln = 0; ln < 3; ln++) {
          var lx = x + (-110 + ln * 105) * u + sway;
          var ly = H * 0.1 + (95 + hash(idx * 7 + ln) * 40) * u;
          ctx.strokeStyle = "rgba(40,30,20,.6)"; ctx.lineWidth = 2.4 * u;
          ctx.beginPath(); ctx.moveTo(lx, ly - 46 * u); ctx.lineTo(lx, ly - 16 * u); ctx.stroke();
          if (darkQuery.matches) {
            var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 56 * u);
            lg.addColorStop(0, "rgba(255,190,110,.75)"); lg.addColorStop(1, "rgba(255,190,110,0)");
            ctx.fillStyle = lg;
            ctx.beginPath(); ctx.arc(lx, ly, 56 * u, 0, 6.283); ctx.fill();
          }
          ell(lx, ly, 19 * u, 16 * u, ["#ff8a5c", "#ffd94d", "#ff8fab"][ln]);
          ell(lx, ly, 19 * u, 16 * u, "rgba(0,0,0,0)");
          ctx.strokeStyle = "rgba(120,60,30,.4)"; ctx.lineWidth = 1.6 * u;
          for (var rib = -1; rib <= 1; rib++) {
            ctx.beginPath(); ctx.ellipse(lx, ly, Math.abs(rib) * 11 * u + 4 * u, 16 * u, 0, 0, 6.283); ctx.stroke();
          }
          ctx.fillStyle = "#8a5a38"; ctx.fillRect(lx - 7 * u, ly - 19 * u, 14 * u, 5 * u);
          ctx.fillRect(lx - 7 * u, ly + 14 * u, 14 * u, 5 * u);
        }
      } else if (type === 1 && isForest()) {
        // giant fern fronds + mossy rocks rushing past
        for (var fr = -2; fr <= 2; fr++) {
          var fsway = Math.sin(timeNow / 900 + idx + fr) * 7 * u;
          ctx.strokeStyle = shade(p.leafShade, 0.62); ctx.lineWidth = 7 * u; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(x, base);
          ctx.quadraticCurveTo(x + fr * 46 * u + fsway, base - 150 * u,
                               x + fr * 96 * u + fsway * 1.8, base - 196 * u + Math.abs(fr) * 34 * u);
          ctx.stroke();
          ctx.fillStyle = shade(p.leaf, 0.66);
          for (var lf2 = 1; lf2 <= 5; lf2++) {
            var lt = lf2 / 6;
            var lx2 = x + fr * 96 * u * lt * lt + fsway * lt;
            var ly2 = base - (196 - Math.abs(fr) * 34) * u * (2 * lt - lt * lt);
            ell(lx2 - 20 * u * (1 - lt * 0.5), ly2, 22 * u * (1 - lt * 0.45), 7 * u, shade(p.leaf, 0.66), -0.55);
            ell(lx2 + 20 * u * (1 - lt * 0.5), ly2, 22 * u * (1 - lt * 0.45), 7 * u, shade(p.leafLight, 0.6), 0.55);
          }
        }
        ell(x + 120 * u, base - 16 * u, 62 * u, 30 * u, "#8f968c");
        ell(x + 104 * u, base - 34 * u, 40 * u, 20 * u, "#a9b2a4");
        ell(x + 96 * u, base - 44 * u, 30 * u, 11 * u, shade(p.leaf, 0.7));
        ell(x - 128 * u, base - 10 * u, 44 * u, 20 * u, "#7e877c");
        ell(x - 138 * u, base - 22 * u, 24 * u, 9 * u, shade(p.leafShade, 0.72));
      } else if (type === 1) {
        drawLamp(p, x, base, 2.15);
      } else if (type === 2) {
        // flowering bush along the bottom
        var bw = 300 * u, bh = 118 * u;
        poly([[x - bw / 2, base], [x - bw * 0.36, base - bh], [x - bw * 0.1, base - bh * 0.74],
              [x + bw * 0.14, base - bh * 1.1], [x + bw * 0.4, base - bh * 0.82], [x + bw / 2, base]],
             shade(p.leaf, 0.62));
        poly([[x - bw * 0.1, base - bh * 0.74], [x + bw * 0.14, base - bh * 1.1],
              [x + bw * 0.4, base - bh * 0.82], [x + bw / 2, base], [x, base]], shade(p.leafShade, 0.6));
        var cols = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c", "#c9a0e8"];
        for (var fl = 0; fl < 13; fl++) {
          var fx2 = x - bw * 0.42 + hash(idx * 89 + fl * 3) * bw * 0.84;
          var fy2 = base - 18 * u - hash(idx * 97 + fl * 5) * bh * 0.68;
          for (var pp = 0; pp < 5; pp++) {
            var pa2 = pp * 6.283 / 5;
            circ(fx2 + Math.cos(pa2) * 6 * u, fy2 + Math.sin(pa2) * 6 * u, 5.4 * u, cols[fl % 5]);
          }
          circ(fx2, fy2, 4 * u, "#ffd94d");
        }
      } else if (type === 3 && isForest()) {
        // fallen mossy log with mushrooms rushing by
        var lw = 400 * u, lh = 74 * u;
        rr(x - lw / 2, base - lh, lw, lh, 30 * u, shade(p.trunk, 0.66), "rgba(50,32,18,.4)");
        rr(x - lw / 2, base - lh, lw, lh * 0.42, 26 * u, shade(p.trunk, 0.82));
        ctx.strokeStyle = "rgba(50,32,18,.4)"; ctx.lineWidth = 3.4 * u; ctx.lineCap = "round";
        for (var bk = 0; bk < 4; bk++) {
          ctx.beginPath();
          ctx.moveTo(x - lw / 2 + 26 * u, base - lh + (14 + bk * 16) * u);
          ctx.quadraticCurveTo(x, base - lh + (8 + bk * 16) * u, x + lw / 2 - 30 * u, base - lh + (16 + bk * 15) * u);
          ctx.stroke();
        }
        ell(x + lw / 2 - 6 * u, base - lh / 2, 20 * u, lh / 2 - 4 * u, "#e8c898");
        ell(x + lw / 2 - 6 * u, base - lh / 2, 12 * u, lh / 3, "#d9b078");
        ell(x + lw / 2 - 6 * u, base - lh / 2, 5.5 * u, lh / 6, "#c49a62");
        for (var ms = 0; ms < 5; ms++) {
          var msx = x - lw * 0.36 + ms * lw * 0.17 + hash(idx * 43 + ms) * 22 * u;
          var msy = base - lh + 4 * u;
          ctx.fillStyle = "#fff3da"; ctx.fillRect(msx - 5 * u, msy - 18 * u, 10 * u, 20 * u);
          poly([[msx - 21 * u, msy - 16 * u], [msx, msy - 42 * u], [msx + 21 * u, msy - 16 * u]],
               ms % 2 ? "#e8a83c" : "#e0644a");
          circ(msx - 7 * u, msy - 27 * u, 3.6 * u, "#fff8ea");
          circ(msx + 8 * u, msy - 23 * u, 2.8 * u, "#fff8ea");
        }
        ell(x - lw * 0.28, base - lh - 2 * u, 52 * u, 13 * u, shade(p.leaf, 0.68));
        ell(x + lw * 0.22, base - lh - 2 * u, 64 * u, 15 * u, shade(p.leafShade, 0.68));
      } else if (type === 3) {
        // picket fence rushing by
        var fw = 380 * u, fh = 132 * u;
        var wood = darkQuery.matches ? "#4a3f5e" : "#c98d5f";
        var woodL = darkQuery.matches ? "#584a70" : "#dda26e";
        ctx.fillStyle = shade(wood.charAt(0) === "#" ? wood : "#c98d5f", 0.85);
        ctx.fillRect(x - fw / 2, base - fh * 0.74, fw, 15 * u);
        ctx.fillRect(x - fw / 2, base - fh * 0.36, fw, 15 * u);
        for (var pk = 0; pk < 9; pk++) {
          var px3 = x - fw / 2 + pk * (fw / 8.3);
          poly([[px3, base], [px3, base - fh], [px3 + 14 * u, base - fh - 20 * u],
                [px3 + 28 * u, base - fh], [px3 + 28 * u, base]], pk % 2 ? woodL : wood);
          poly([[px3 + 14 * u, base - fh - 20 * u], [px3 + 28 * u, base - fh], [px3 + 28 * u, base], [px3 + 14 * u, base]],
               "rgba(0,0,0,.12)");
          circ(px3 + 14 * u, base - fh * 0.68, 3 * u, "rgba(60,40,25,.6)");
        }
        // vine + flowers on the fence
        ctx.strokeStyle = shade(p.leafShade, 0.7); ctx.lineWidth = 4 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x - fw / 2, base - fh * 0.5);
        for (var vn = 1; vn <= 6; vn++)
          ctx.quadraticCurveTo(x - fw / 2 + fw * (vn - 0.5) / 6, base - fh * (vn % 2 ? 0.78 : 0.34),
                               x - fw / 2 + fw * vn / 6, base - fh * 0.52);
        ctx.stroke();
        for (var vf = 0; vf < 8; vf++)
          circ(x - fw / 2 + hash(idx * 31 + vf) * fw, base - fh * (0.4 + hash(idx * 37 + vf) * 0.42),
               6 * u, ["#ff8fab", "#ffffff", "#ffd94d"][vf % 3]);
      } else {
        // signpost with icon boards + tape
        var post = shade(p.trunk, 0.6);
        ctx.fillStyle = post; ctx.fillRect(x - 9 * u, base - 320 * u, 18 * u, 320 * u);
        poly([[x, base - 320 * u], [x + 9 * u, base - 320 * u], [x + 9 * u, base], [x, base]], "rgba(0,0,0,.2)");
        var boards = [["#e0644a", 1, 0], ["#4a7ab5", -1, 1], ["#5aa464", 1, 2]];
        for (var bd = 0; bd < 3; bd++) {
          var by2 = base - (300 - bd * 66) * u;
          var dirB = boards[bd][1];
          poly([[x, by2], [x + dirB * 150 * u, by2], [x + dirB * 182 * u, by2 + 22 * u],
                [x + dirB * 150 * u, by2 + 44 * u], [x, by2 + 44 * u]], boards[bd][0]);
          poly([[x, by2 + 30 * u], [x + dirB * 162 * u, by2 + 30 * u], [x + dirB * 150 * u, by2 + 44 * u], [x, by2 + 44 * u]],
               "rgba(0,0,0,.14)");
          circ(x + dirB * 42 * u, by2 + 22 * u, 15 * u, "#fff6e8");
          drawIcon(x + dirB * 42 * u, by2 + 22 * u, 10 * u, boards[bd][2]);
          poly([[x + dirB * 72 * u, by2 + 13 * u], [x + dirB * 138 * u, by2 + 13 * u],
                [x + dirB * 138 * u, by2 + 20 * u], [x + dirB * 72 * u, by2 + 20 * u]], "rgba(255,246,232,.8)");
          poly([[x + dirB * 72 * u, by2 + 26 * u], [x + dirB * 118 * u, by2 + 26 * u],
                [x + dirB * 118 * u, by2 + 32 * u], [x + dirB * 72 * u, by2 + 32 * u]], "rgba(255,246,232,.55)");
        }
        tape(x, base - 322 * u, 64 * u, 0.5);
        starPath(x, base - 338 * u, 15 * u, timeNow / 2000);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
        ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2; ctx.stroke();
      }
    }

    // leafy canopy framing the top corners (very near camera)
    var sway2 = Math.sin(timeNow / 1800) * 8 * u;
    var leafD = shade(p.leaf, 0.5), leafDL = shade(p.leafLight, 0.52);
    var corners = [[-30, -46], [120, -70], [250, -96], [W + 30, -46], [W - 120, -70], [W - 250, -96]];
    for (var ci2 = 0; ci2 < corners.length; ci2++) {
      circ(corners[ci2][0] * (W > 700 ? 1 : 0.72) + (ci2 < 3 ? sway2 : -sway2) + (ci2 >= 3 ? W * 0.28 : 0),
           corners[ci2][1] * u, (95 - (ci2 % 3) * 16) * u, ci2 % 2 ? leafD : leafDL);
    }
  }

  // ================= HERO (paper sticker, focal plane) =================
  function drawCharacter(p) {
    var u = unit() * 1.04;
    var cx = W * charXRatio;
    var feetBase = groundY() + 30 * u;
    var feetY = feetBase - jumpY - heroDepth * 30 * u;
    var depthScale = 1 - heroDepth * 0.36;
    // goal celebration: stop, then one full paper spin with a hop
    var spinT = gameState === "goal" ? clamp((goalTimer - 0.45) / 0.95, 0, 1) : 0;
    var spinAngle = spinT > 0 && spinT < 1 ? easeInOut(spinT) * Math.PI * 2 : 0;
    var spinHop = spinT > 0 && spinT < 1 ? Math.sin(spinT * Math.PI) * 48 * u : 0;
    var ghShadow = gameState === "home" ? 0 : groundHAt(playerX, layer);
    var shadowElev = ghShadow === null ? jumpY - 160 : ghShadow;
    var shadowY = feetBase - shadowElev;
    var airH = Math.max(0, jumpY - shadowElev);
    var shScale = clamp(1 - airH / (320 * Math.max(u, 0.6)), 0.3, 1);
    softShadow(cx + 12 * u, shadowY + 6 * u, 74 * u * shScale * depthScale, 15 * u * shScale, 0.34 * shScale * (1 - heroDepth * 0.5));
    ell(cx + 4 * u, shadowY + 5 * u, 44 * u * shScale, 8 * u * shScale, "rgba(45,32,18," + 0.3 * shScale + ")");
    if (starT > 0) {
      var aura = ctx.createRadialGradient(cx, feetY - 120 * u, 6, cx, feetY - 120 * u, 150 * u);
      aura.addColorStop(0, "rgba(255,240,170,.75)");
      aura.addColorStop(0.55, "rgba(255,200,90,.32)");
      aura.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(cx, feetY - 120 * u, 150 * u, 0, 6.283); ctx.fill();
      starPath(cx, feetY - 252 * u + Math.sin(timeNow / 240) * 7 * u, 21 * u, timeNow / 500);
      ctx.fillStyle = "#ffd94d"; ctx.fill();
      ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2.4; ctx.stroke();
    }

    if (runBlend > 0.5 && grounded) {
      ctx.save(); ctx.lineCap = "round";
      for (var sl = 0; sl < 5; sl++) {
        var ly = feetY - (30 + sl * 34) * u + Math.sin(timeNow / 55 + sl * 2.4) * 4;
        var lx = cx - dir * (78 + hash(sl * 7 + Math.floor(timeNow / 95)) * 50) * u;
        ctx.strokeStyle = "rgba(255,255,255," + (0.65 - sl * 0.09) + ")";
        ctx.lineWidth = (3.6 - sl * 0.4) * u;
        ctx.beginPath(); ctx.moveTo(lx, ly);
        ctx.lineTo(lx - dir * (44 + runBlend * 46) * u, ly); ctx.stroke();
      }
      ctx.restore();
    }

    // Approved sprite sheets, drawn untouched: bob, forward lean and
    // arm/leg swing are already baked into the frames, so nothing is
    // added on top. The component anchors on (body X, ground Y) with
    // per-motion anchorX, keeping feet planted across walk/run switches.
    // displayDir squeezes through 0 on a turn (paper flip); the flip
    // itself is the component's left/right mirroring.
    if (motion) {
      ctx.save();
      // blink while knocked back / invulnerable
      if (invulnTimer > 0 && Math.floor(timeNow / 95) % 2 === 0) ctx.globalAlpha = 0.22;
      // stepped into the back of the elevator: smaller, higher, dimmer
      ctx.globalAlpha *= 1 - heroDepth * 0.28;
      ctx.translate(cx, feetY - 118 * u * depthScale - spinHop);
      if (spinAngle) ctx.rotate(spinAngle);
      ctx.scale(displayDir * depthScale, depthScale);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      motion.draw(ctx, 0, 118 * u, heroScale(), 1);
      ctx.restore();
    }
    // weapon in hand (only while playing a stage)
    if (gameState !== "home" && gameState !== "clear" && heroDepth < 0.55 && !spinAngle) {
      var wu = Math.max(u, 0.6) * depthScale;
      var handX = cx + dir * 54 * wu, handY = feetY - 118 * wu;
      var recoil = fireCd > 0.08 && weapon === "gun" ? -dir * 7 * wu : 0;
      drawEquippedWeapon(handX+recoil,handY,wu,dir);
    }
  }

  function drawEquippedWeapon(x,y,u,d){
    if(weapon==="gun"){drawGunIcon(x,y,u,d);return;}
    if(weapon==="magic"){drawWandIcon(x,y-6*u,u*.95);return;}
    var w=weaponSpec(weapon);ctx.save();ctx.translate(x,y);ctx.scale(u*d,u);ctx.rotate(weapon==="hammer"&&fireCd>.4?-.5:0);
    if(weapon==="hammer"){rr(-7,-38,14,73,6,"#91643f");rr(-28,-46,56,32,8,"#b77a55");rr(-25,-44,50,6,3,"#e8b57f");}
    else if(weapon==="bow"){ctx.strokeStyle="#a27d48";ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,32,-1.5,1.5);ctx.stroke();ctx.strokeStyle="#f5dec1";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(2,-32);ctx.lineTo(2,32);ctx.stroke();}
    else if(weapon==="boom")poly([[-33,-25],[35,-7],[17,26],[4,10],[11,0],[-20,-4]],w.color);
    else if(weapon==="fan"){rr(-7,-8,12,43,5,"#8f613d");for(var i=0;i<5;i++){ctx.save();ctx.rotate((i-2)*.25);ell(0,-22,12,27,i%2?"#f5b3ce":"#e981aa");ctx.restore();}}
    else if(weapon==="fire"){rr(-7,-32,14,65,5,"#795236");rr(-24,-40,48,43,9,"#ab6d40");rr(-18,-34,36,31,7,"#ffdc83");circ(0,-19,11,"#ff8350");}
    else{rr(-6,-30,12,64,5,"#967d55");poly([[0,-50],[18,-29],[0,-9],[-18,-29]],"#78d4ed");poly([[0,-50],[0,-9],[-18,-29]],"#d2f6ff");}
    ctx.restore();
  }
  // ================= ATMOSPHERE: dust, petals, bokeh =================
  function drawDust(front) {
    var u = unit();
    var span = W + 240;
    for (var i = 0; i < 85; i++) {
      var depth = 0.22 + hash(i * 3 + 7) * 1.45;
      if (front ? depth < 1.05 : depth >= 1.05) continue;
      var drift = timeNow / (90 + hash(i * 5) * 160) * (hash(i * 11) > 0.5 ? 1 : -0.6);
      var x = ((hash(i * 13) * span - worldX * depth + drift) % span + span) % span - 120;
      var y = hash(i * 17) * H * 0.88 + Math.sin(timeNow / (900 + hash(i * 19) * 1400) + i * 2.3) * 16 * u;
      var r = (0.8 + depth * 1.7) * u;
      var tw = 0.55 + 0.45 * Math.sin(timeNow / 700 + i * 3.1);
      ctx.save();
      ctx.globalAlpha = (front ? 0.34 : 0.5) * tw * clamp(depth, 0.3, 1);
      circ(x, y, r, darkQuery.matches ? "#ffe9bb" : "#fff8e2");
      ctx.restore();
    }
    if (front) {
      // big soft bokeh orbs very near the lens
      for (var b = 0; b < 13; b++) {
        var bspan = W + 500;
        var bx = ((hash(b * 23 + 3) * bspan - worldX * 1.9 + timeNow / 130) % bspan + bspan) % bspan - 250;
        var by = hash(b * 29) * H * 0.92 + Math.sin(timeNow / 2100 + b * 1.9) * 22 * u;
        var br = (17 + hash(b * 31) * 38) * u;
        var g = ctx.createRadialGradient(bx, by, 1, bx, by, br);
        var tone = darkQuery.matches ? "255,205,140" : "255,244,205";
        g.addColorStop(0, "rgba(" + tone + ",.13)");
        g.addColorStop(0.75, "rgba(" + tone + ",.06)");
        g.addColorStop(1, "rgba(" + tone + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.283); ctx.fill();
      }
    }
  }

  function drawPetals() {
    var u = unit();
    var spanX = W + 260, spanY = H + 160;
    var cols = ["#ffd4e6", "#ffb8d4", "#ffffff", "#ffe9a8"];
    for (var i = 0; i < 26; i++) {
      var depth = 0.55 + hash(i * 7) * 0.85;
      var x = ((hash(i * 11) * spanX - worldX * depth + timeNow / (34 + hash(i * 3) * 40)) % spanX + spanX) % spanX - 130;
      var y = ((hash(i * 13) * spanY + timeNow / (46 + hash(i * 5) * 60)) % spanY + spanY) % spanY - 80;
      x += Math.sin(timeNow / 800 + i * 2.7) * 20 * u;
      var s = (4.5 + hash(i * 17) * 5.5) * u * depth;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(timeNow / (700 + hash(i * 19) * 900) + i);
      ctx.globalAlpha = 0.55 + hash(i * 23) * 0.4;
      poly([[-s, 0], [0, -s * 0.55], [s, 0], [0, s * 0.55]], cols[i % 4]);
      poly([[0, -s * 0.55], [s, 0], [0, s * 0.55]], "rgba(0,0,0,.07)");
      ctx.restore();
    }
  }

  // footstep paper bits + coin sparkles
  function spawnParticles(dt) {
    var u = unit();
    if (speed > 40 && grounded && Math.random() < dt * (7 + runBlend * 30)) {
      particles.push({
        x: W * charXRatio - dir * 30 * u + (Math.random() - 0.5) * 26 * u,
        y: groundY() + 30 * u - Math.random() * 8,
        vx: -dir * (36 + Math.random() * 84) * (0.4 + runBlend),
        vy: -(30 + Math.random() * 86) * (0.5 + runBlend),
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 10,
        life: 0, maxLife: 0.55 + Math.random() * 0.55,
        size: (4 + Math.random() * 6.5) * u,
        color: ["#ffffff", "#ffd9e2", "#ffe9a8", "#cdeecf", "#cde4f7"][Math.floor(Math.random() * 5)]
      });
    }
    var i, pt;
    for (i = particles.length - 1; i >= 0; i--) {
      pt = particles[i]; pt.life += dt;
      if (pt.life > pt.maxLife) { particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vy += 150 * dt; pt.rot += pt.vr * dt;
    }
    for (i = sparkles.length - 1; i >= 0; i--) {
      pt = sparkles[i]; pt.life += dt;
      if (pt.life > pt.maxLife) { sparkles.splice(i, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vy += 60 * dt; pt.rot += pt.vr * dt;
    }
  }
  function burst(x, y) {
    var u = unit();
    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * 6.283 + Math.random() * 0.4;
      var sp = (60 + Math.random() * 130) * u;
      sparkles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40 * u,
        rot: Math.random() * 3, vr: (Math.random() - 0.5) * 12,
        life: 0, maxLife: 0.5 + Math.random() * 0.4,
        size: (5 + Math.random() * 6) * u,
        color: ["#ffd94d", "#fff3b0", "#ffb03a", "#ffffff"][i % 4]
      });
    }
  }
  function drawParticles() {
    var i, pt;
    for (i = 0; i < particles.length; i++) {
      pt = particles[i];
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
      ctx.globalAlpha = 0.9 * (1 - pt.life / pt.maxLife);
      poly([[-pt.size, 0], [0, -pt.size * 0.55], [pt.size, 0], [0, pt.size * 0.55]], pt.color);
      ctx.restore();
    }
    for (i = 0; i < sparkles.length; i++) {
      pt = sparkles[i];
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
      ctx.globalAlpha = 1 - pt.life / pt.maxLife;
      starPath(0, 0, pt.size);
      ctx.fillStyle = pt.color; ctx.fill();
      ctx.restore();
    }
  }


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

  // ================= GAME: enemies =================
  var ENEMY_STYLE = {
    walker:  { cap: "#e8402f", capShade: "#c23325", label: "どんぐり虫", hp: 1, h: 136 },
    hopper:  { cap: "#2fae8a", capShade: "#22856a", label: "はっぱの精", hp: 1, h: 136 },
    speedy:  { cap: "#7a5ab5", capShade: "#5e4394", label: "風の実", hp: 1, h: 136 },
    tank:    { cap: "#8a3a2a", capShade: "#6e2c20", label: "どんぐりの守護者", hp: 6, h: 205 },
    spiky:   { cap: "#3a6b35", capShade: "#2c5228", label: "トゲまる", hp: 2, h: 104 },
    flyer:   { cap: "#4a5aa8", capShade: "#38457f", label: "紙コウモリ", hp: 1, h: 92 },
    shooter: { cap: "#e0643c", capShade: "#b54a2a", label: "大砲植物", hp: 2, h: 150 },
    ghost:   { cap: "#eef2ff", capShade: "#c9d4f2", label: "紙おばけ", hp: 2, h: 128 },
    mole:    { cap: "#8a5a38", capShade: "#6e452a", label: "もぐら", hp: 1, h: 104 }
  };
  function spawnEnemies() {
    var st = stage();
    enemies = st.enemies.map(function (spec, i) {
      var x = spec[0], type = spec[1], lay = spec[2] || 0;
      var mult = type === "speedy" ? 1.65 : type === "hopper" ? 0.82 :
                 type === "flyer" ? 1.25 : type === "tank" ? 0.42 :
                 type === "shooter" ? 0 : type === "ghost" ? 0.62 :
                 type === "mole" ? 0.7 : 1;
      var range = spec[3] !== undefined ? spec[3] :
                  type === "shooter" ? 0 : type === "flyer" ? 190 :
                  type === "tank" ? 150 : type === "ghost" ? 150 :
                  120 + hash(i * 37 + stageIndex) * 95;
      var gh = terrainH(x, lay);
      return {
        homeX: x, x: x, dir: -1, type: type, layer: lay,
        speed: st.enemySpeed * mult * (0.9 + hash(i * 31 + stageIndex * 7) * 0.25),
        range: range, phase: hash(i * 41) * 6.28, hopY: 0,
        elev: gh === null ? 0 : gh, homeElev: gh === null ? 0 : gh,
        state: "alive", squashT: 0, flashT: 0,
        hp: stageIndex===9&&type==="tank"?14:ENEMY_STYLE[type].hp, maxHp:stageIndex===9&&type==="tank"?14:ENEMY_STYLE[type].hp,
        shootT: 1.2 + hash(i * 53) * 1.6, moleUp: 1
      };
    });
  }
  function enemyTop(e) {
    var u = unit();
    return e.elev + e.hopY + ENEMY_STYLE[e.type].h * u;
  }
  function updateEnemies(dt) {
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.flashT > 0) e.flashT -= dt;
      if (e.state === "squash") { e.squashT -= dt; if (e.squashT <= 0) e.state = "dead"; continue; }
      if (e.state !== "alive") continue;
      if (e.range > 0) {
        if(e.freezeT>0)e.freezeT-=dt;
        e.x += e.dir * e.speed * dt * (e.freezeT>0?.24:1);
        if (e.x < e.homeX - e.range) { e.x = e.homeX - e.range; e.dir = 1; }
        if (e.x > e.homeX + e.range) { e.x = e.homeX + e.range; e.dir = -1; }
      }
      e.phase += dt * (e.speed / 13 + 2);
      var gh = terrainH(e.x, e.layer);
      e.elev = gh === null ? e.homeElev : gh;
      if (e.type === "hopper")
        e.hopY = Math.abs(Math.sin(timeNow / 300 + e.phase)) * 58 * unit() + 4;
      else if (e.type === "flyer")
        e.hopY = 178 + Math.sin(timeNow / 420 + e.phase * 2) * 34;
      else if (e.type === "ghost")
        e.hopY = 64 + Math.sin(timeNow / 560 + e.phase * 2) * 20;
      else if (e.type === "mole") {
        var cyc = (timeNow / 1000 + e.phase) % 2.6;
        e.moleUp = cyc < 0.35 ? cyc / 0.35 : cyc < 1.7 ? 1 : cyc < 2.05 ? 1 - (cyc - 1.7) / 0.35 : 0;
        e.hopY = -78 * (1 - e.moleUp);
      } else e.hopY = 0;
      // shooters (and stage-3 ghosts) spit paper balls at the hero
      if ((e.type === "shooter" || (e.type === "ghost" && (stageIndex === 2 || stageIndex>=6) || (stageIndex===9&&e.type==="tank"))) &&
          gameState === "playing" && e.layer === layer &&
          Math.abs(e.x - playerX) < 660 && Math.abs(e.x - playerX) > 90) {
        e.shootT -= dt;
        e.dir = playerX < e.x ? -1 : 1;
        if (e.shootT <= 0) {
          e.shootT = e.type === "ghost" ? 2.8 : 2.15;
          var fromElev = e.elev + e.hopY + 118 * unit();
          var dx = playerX - e.x, dy = (jumpY + 105 * unit()) - fromElev;
          var dist = Math.max(80, Math.hypot(dx, dy));
          var spd = e.type === "ghost" ? 235 : 315;
          enemyShots.push({
            x: e.x + e.dir * 44, elev: fromElev,
            vx: dx / dist * spd, vy: dy / dist * spd + 46,
            life: 0, ghost: e.type === "ghost", layer: e.layer
          });
          burst(e.x - worldX + e.dir * 44, elevToScreenY(fromElev));
          sfx("enemyShoot");
        }
      }
    }
  }
  function popup(worldX2, elev, text, color, big) {
    popups.push({ x: worldX2, elev: elev, text: text, color: color || "#fff3b0",
                  life: 0, maxLife: big ? 1.15 : 0.85, big: !!big });
    if (popups.length > 24) popups.shift();
  }
  function ring(worldX2, elev, color, maxR) {
    rings.push({ x: worldX2, elev: elev, color: color, life: 0, maxLife: 0.42, maxR: maxR || 90 });
  }
  function addShake(n) {
    if (reducedQuery.matches) n *= 0.3;
    shake = Math.min(16, shake + n);
  }
  function addFlash(color, a) {
    if (reducedQuery.matches) a *= 0.35;
    flashCol = color; flashA = Math.max(flashA, a);
  }
  function defeatEnemy(e, byStomp) {
    if (e.state !== "alive") return;
    e.state = "squash"; e.squashT = 0.55; e.hopY = Math.min(e.hopY, 0);
    stompedCount++;
    walletCoins += e.type === "tank" ? 10 : 1; saveProgress();
    var cy = e.elev + 70 * unit();
    burst(e.x - worldX, elevToScreenY(cy));
    ring(e.x, cy, "255,217,77", e.type === "tank" ? 190 : 105);
    spawnConfetti(e.type === "tank" ? 90 : 22, e.x, elevToScreenY(cy));
    popup(e.x, cy + 80, e.type === "tank" ? "やったー！ +500" : "+100",
          e.type === "tank" ? "#ffd94d" : "#fff3b0", e.type === "tank");
    addShake(e.type === "tank" ? 10 : 2.5);
    if(byStomp && e.type!=="tank") hitstopT=Math.max(hitstopT,.035);
    if (e.type === "tank") { addFlash("255,220,150", 0.5); hitstopT = Math.max(hitstopT, 0.09); }
    sfx(e.type === "tank" ? "boom" : byStomp ? "stomp" : "pop");
  }
  function damageEnemy(e, dmg, kind, fromDir) {
    if (e.state !== "alive") return;
    if (e.type === "mole" && e.moleUp < 0.35) return;
    var real = dmg;
    if (e.type === "ghost" && kind === "magic") real = dmg * 2;
    e.hp -= real; e.flashT = 0.14;
    if (e.range > 0) e.x = clamp(e.x + (fromDir || 1) * 16, e.homeX - e.range - 30, e.homeX + e.range + 30);
    if (e.hp <= 0) defeatEnemy(e, kind === "stomp");
    else {
      burst(e.x - worldX, elevToScreenY(e.elev + e.hopY + 80 * unit()));
      popup(e.x, e.elev + e.hopY + 150 * unit(), "ヒット！", "#ffffff");
      sfx("pop");
    }
  }
  function hurtPlayer(sourceX) {
    if (gameState !== "playing" || invulnTimer > 0 || starT > 0 || elevatorRide) return false;
    lives=Math.max(0,lives-1);hitCount++;updateLifeHud();
    if(!lives){endGame("ライフがなくなった！");return true;}
    hurtTimer = .65; invulnTimer = 1.5;
    knockVx = (playerX < sourceX ? -1 : 1) * 420;
    extraVx = knockVx;
    grounded = false; onPlatform = null; climbing = false;
    jumpV = Math.max(jumpV, HURT_V);
    speed = 0; moveTime = 0;
    burst(W * charXRatio, elevToScreenY(jumpY + 120 * unit()));
    popup(playerX, jumpY + 230, "いたっ！", "#ff9d8a", true);
    addShake(7); addFlash("255,90,70", 0.32);
    sfx("hurt");
    return true;
  }
  function drawMushroom(p, e, u, squash) {
    var st = ENEMY_STYLE[e.type];
    var sc = e.type === "tank" ? 1.52 : 1;
    ctx.scale(sc, sc * squash);
    var bob = e.type === "hopper" ? 0 : Math.abs(Math.sin(e.phase)) * 5 * u;
    ctx.translate(0, -bob / sc);
    var step = e.type === "hopper" ? 10 * u : Math.sin(e.phase) * 20 * u;
    ell(-24 * u + step, -6 * u, 21 * u, 10 * u, "#8a5a38");
    ell(24 * u - step, -6 * u, 21 * u, 10 * u, "#75502f");
    poly([[-38 * u, -8 * u], [-30 * u, -72 * u], [30 * u, -72 * u], [38 * u, -8 * u]], "#fff3da", p.outline);
    poly([[0, -72 * u], [30 * u, -72 * u], [38 * u, -8 * u], [0, -8 * u]], "rgba(160,110,60,.14)");
    crease(0, -70 * u, 0, -12 * u, 0.14);
    if (e.type === "tank") { // angry arms
      ctx.strokeStyle = "#fff3da"; ctx.lineWidth = 13 * u; ctx.lineCap = "round";
      var wave = Math.sin(timeNow / 200 + e.phase) * 12 * u;
      ctx.beginPath(); ctx.moveTo(-34 * u, -52 * u); ctx.lineTo(-62 * u, -84 * u + wave); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(34 * u, -52 * u); ctx.lineTo(62 * u, -84 * u - wave); ctx.stroke();
      circ(-64 * u, -86 * u + wave, 11 * u, "#fff3da");
      circ(64 * u, -86 * u - wave, 11 * u, "#fff3da");
    }
    var capTop = -136 * u, capY = -68 * u;
    poly([[-58 * u, capY], [-42 * u, capTop + 22 * u], [0, capTop], [42 * u, capTop + 22 * u], [58 * u, capY]], st.cap, p.outline);
    poly([[0, capTop], [42 * u, capTop + 22 * u], [58 * u, capY], [14 * u, capY]], st.capShade);
    poly([[-58 * u, capY], [-42 * u, capTop + 22 * u], [-14 * u, capY]], "rgba(255,255,255,.2)");
    crease(-42 * u, capTop + 22 * u, -14 * u, capY, 0.18);
    crease(42 * u, capTop + 22 * u, 14 * u, capY, 0.18);
    crease(0, capTop, 0, capY, 0.12);
    circ(-30 * u, capTop + 34 * u, 9 * u, "rgba(255,248,234,.92)");
    circ(26 * u, capTop + 26 * u, 7 * u, "rgba(255,248,234,.92)");
    circ(2 * u, capTop + 46 * u, 6 * u, "rgba(255,248,234,.85)");
    if (e.type === "speedy") { // headband + speed lines
      ctx.fillStyle = "#ffd94d"; ctx.fillRect(-40 * u, -66 * u, 80 * u, 11 * u);
      poly([[-40 * u, -60 * u], [-72 * u, -48 * u + Math.sin(timeNow / 120) * 5 * u], [-40 * u, -50 * u]], "#ffd94d");
    }
    if (e.state === "squash") {
      ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
      [[-16, -46], [16, -46]].forEach(function (eye) {
        ctx.beginPath();
        ctx.moveTo((eye[0] - 7) * u, (eye[1] - 7) * u); ctx.lineTo((eye[0] + 7) * u, (eye[1] + 7) * u);
        ctx.moveTo((eye[0] + 7) * u, (eye[1] - 7) * u); ctx.lineTo((eye[0] - 7) * u, (eye[1] + 7) * u);
        ctx.stroke();
      });
      ell(0, -24 * u, 9 * u, 6 * u, "#a04a3a");
    } else {
      ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 5 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-26 * u, -58 * u); ctx.lineTo(-7 * u, -50 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26 * u, -58 * u); ctx.lineTo(7 * u, -50 * u); ctx.stroke();
      ell(-15 * u, -40 * u, 7.5 * u, 10 * u, "#33241a");
      ell(15 * u, -40 * u, 7.5 * u, 10 * u, "#33241a");
      circ(-12 * u, -44 * u, 2.6 * u, "#ffffff");
      circ(18 * u, -44 * u, 2.6 * u, "#ffffff");
      ctx.strokeStyle = "#a04a3a"; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.arc(0, -16 * u, 10 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      if (e.type === "tank") { // fangs
        poly([[-12 * u, -24 * u], [-5 * u, -24 * u], [-8 * u, -12 * u]], "#ffffff");
        poly([[5 * u, -24 * u], [12 * u, -24 * u], [8 * u, -12 * u]], "#ffffff");
      }
      ctx.save(); ctx.globalAlpha = 0.4;
      ell(-30 * u, -30 * u, 8 * u, 5 * u, "#ff9d8a");
      ell(30 * u, -30 * u, 8 * u, 5 * u, "#ff9d8a");
      ctx.restore();
    }
  }
var premiumArt = {};
Object.entries({"walker": "assets/walker.webp", "hopper": "assets/hopper.webp", "speedy": "assets/speedy.webp", "tank": "assets/tank.webp", "spiky": "assets/spiky.webp", "flyer": "assets/flyer.webp", "shooter": "assets/shooter.webp", "ghost": "assets/ghost.webp", "mole": "assets/mole.webp", "forest": "assets/band-1.webp", "sunset": "assets/band-2.webp", "night": "assets/band-3.webp"}).forEach(function(pair){ var im = new Image(); im.src=pair[1]; premiumArt[pair[0]]=im; });

Object.entries({"tree": "assets/tree.webp", "bush": "assets/bush.webp", "shop": "assets/shop.webp"}).forEach(function(pair){var im=new Image();im.src=pair[1];premiumArt[pair[0]]=im;});

  function scenerySprite(name,x,base,w,h,alpha,flip){
    var im=premiumArt[name];if(!im || !im.complete || !im.naturalWidth)return false;
    ctx.save();ctx.globalAlpha*=alpha==null?1:alpha;
    ctx.translate(x,base);if(flip)ctx.scale(-1,1);
    ctx.drawImage(im,-w*.5,-h,w,h);ctx.restore();return true;
  }
  ["river","autumn","snow","twilight","mine","skyislands","castle"].forEach(function(n){var im=new Image();im.src="art/"+n+".webp";premiumArt[n]=im;});
  function drawPremiumBackdrop(p) {
    var im=premiumArt[["forest","sunset","night","river","autumn","snow","twilight","mine","skyislands","castle"][stageIndex] || "forest"];
    if(!im || !im.complete || !im.naturalWidth) return false;
    var h=H+140, w=Math.max(W, h*im.naturalWidth/im.naturalHeight);
    var scroll=stageIndex>=7?clamp(worldX/Math.max(1,goalX()-W),0,1)*Math.max(0,w-W):worldX*.14, index=Math.floor(scroll/w), off=scroll-index*w;
    ctx.save();
    // Mirror at seams, creating a continuous slowly scrolling panorama.
    for(var i=-1;i<=2;i++){
      var x=i*w-off;
      ctx.save(); ctx.translate(x, -70);
      if(Math.abs(index+i)%2){ctx.translate(w,0);ctx.scale(-1,1);}
      ctx.drawImage(im,0,0,w+1,h); ctx.restore();
    }
    var wash=ctx.createLinearGradient(0,0,0,H);
    wash.addColorStop(0,"rgba(255,247,216,.035)");
    wash.addColorStop(1,"rgba(255,244,216,.13)");
    ctx.fillStyle=wash;ctx.fillRect(-40,-40,W+80,H+80);
    ctx.restore(); return true;
  }
  function drawPremiumEnemy(e,u,squash) {
    var im=premiumArt[e.type];
    if(!im || !im.complete || !im.naturalWidth) return false;
    var h=ENEMY_STYLE[e.type].h*u, w=h*im.naturalWidth/im.naturalHeight;
    var wave=Math.sin(timeNow/(e.type==="speedy"?52:115)+e.phase);
    var stretch=e.state==="alive" ? wave*.032 : 0;
    if(e.type==="flyer") stretch=wave*.11;
    var rise=e.type==="mole"?clamp(e.moleUp,0,1):1;
    ctx.save();
    if(e.type==="mole"){ctx.beginPath();ctx.rect(-w,-h*1.5,w*2,h*1.5);ctx.clip();ctx.translate(0,h*(1-rise));}
    ctx.scale(1+stretch, squash*(1-stretch));
    if(e.state==="alive" && e.type!=="mole" && e.type!=="shooter") ctx.rotate(wave*(e.type==="flyer"?.06:.035));
    ctx.drawImage(im,-w/2,-h,w,h);
    if(e.flashT>0 && e.state==="alive"){
      ctx.globalAlpha=.32*clamp(e.flashT/.14,0,1);
      ctx.filter="brightness(1.65)";
      ctx.drawImage(im,-w/2,-h,w,h);
      ctx.filter="none";
    }
    ctx.restore();return true;
  }
  function drawEnemies(p) {
    var u = unit();
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.state === "dead" || e.layer !== layer) continue;
      var x = e.x - worldX;
      if (x < -170 || x > W + 170) continue;
      var groundScreenY = elevToScreenY(e.elev);
      var baseY = elevToScreenY(e.elev + e.hopY);
      var airH = e.hopY;
      softShadow(x + 6 * u, groundScreenY + 6 * u, 52 * u, 11 * u,
                 airH > 60 ? 0.13 : airH > 8 ? 0.2 : 0.3);
      ctx.save();
      ctx.translate(x, baseY);
      ctx.scale(e.dir >= 0 ? 1 : -1, 1);
      if (e.state === "squash") ctx.globalAlpha = clamp(e.squashT / 0.55, 0, 1);
      var squash = e.state === "squash" ? 0.22 : 1;
      var premiumDrawn = drawPremiumEnemy(e,u,squash);
      if (premiumDrawn) { /* illustrated enemy */ } else if (e.type === "walker" || e.type === "hopper" || e.type === "speedy" || e.type === "tank") {
        drawMushroom(p, e, u, squash);
      } else if (e.type === "spiky") {
        ctx.scale(1, squash);
        var roll = e.x / (44 * u);
        ctx.save(); ctx.translate(0, -48 * u); ctx.rotate(roll * (e.dir >= 0 ? 1 : -1) * 0.4);
        for (var sp = 0; sp < 12; sp++) {
          var a = sp * Math.PI / 6;
          poly([[Math.cos(a - 0.16) * 38 * u, Math.sin(a - 0.16) * 38 * u],
                [Math.cos(a) * 62 * u, Math.sin(a) * 62 * u],
                [Math.cos(a + 0.16) * 38 * u, Math.sin(a + 0.16) * 38 * u]],
               sp % 2 ? "#4a8a42" : "#5aa464", p.outline);
        }
        circ(0, 0, 42 * u, "#3a6b35");
        circ(-12 * u, -14 * u, 20 * u, "rgba(255,255,255,.18)");
        ctx.restore();
        ell(-14 * u, -52 * u, 8 * u, 11 * u, "#ffffff");
        ell(14 * u, -52 * u, 8 * u, 11 * u, "#ffffff");
        circ(-11 * u, -50 * u, 4 * u, "#33241a");
        circ(17 * u, -50 * u, 4 * u, "#33241a");
        ctx.strokeStyle = "#33241a"; ctx.lineWidth = 4.5 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-24 * u, -68 * u); ctx.lineTo(-6 * u, -60 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(24 * u, -68 * u); ctx.lineTo(6 * u, -60 * u); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -28 * u, 11 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      } else if (e.type === "flyer") {
        ctx.scale(1, squash);
        var flap = Math.sin(timeNow / 90 + e.phase * 3) * 0.75;
        [-1, 1].forEach(function (side) {
          ctx.save(); ctx.scale(side, 1); ctx.rotate(-flap * 0.55);
          poly([[8 * u, -52 * u], [58 * u, -92 * u], [72 * u, -58 * u], [52 * u, -66 * u],
                [58 * u, -34 * u], [30 * u, -42 * u], [12 * u, -30 * u]], "#5a6bc0", p.outline);
          poly([[8 * u, -52 * u], [58 * u, -92 * u], [40 * u, -44 * u]], "rgba(255,255,255,.2)");
          ctx.restore();
        });
        ell(0, -48 * u, 30 * u, 36 * u, "#4a5aa8");
        ell(0, -38 * u, 19 * u, 24 * u, "#c9d4f2");
        poly([[-24 * u, -76 * u], [-14 * u, -104 * u], [-4 * u, -78 * u]], "#4a5aa8", p.outline);
        poly([[24 * u, -76 * u], [14 * u, -104 * u], [4 * u, -78 * u]], "#4a5aa8", p.outline);
        circ(-11 * u, -58 * u, 6.5 * u, "#ffd94d");
        circ(11 * u, -58 * u, 6.5 * u, "#ffd94d");
        circ(-10 * u, -58 * u, 3 * u, "#33241a");
        circ(12 * u, -58 * u, 3 * u, "#33241a");
        poly([[-8 * u, -40 * u], [-3 * u, -40 * u], [-5 * u, -29 * u]], "#ffffff");
        poly([[3 * u, -40 * u], [8 * u, -40 * u], [5 * u, -29 * u]], "#ffffff");
        ell(-13 * u, -10 * u, 9 * u, 6 * u, "#38457f");
        ell(13 * u, -10 * u, 9 * u, 6 * u, "#38457f");
      } else if (e.type === "shooter") {
        ctx.scale(1, squash);
        // pot + stem
        poly([[-34 * u, 0], [-26 * u, -44 * u], [26 * u, -44 * u], [34 * u, 0]], "#c96a45", p.outline);
        rr(-38 * u, -54 * u, 76 * u, 14 * u, 4 * u, "#b55a38", p.outline);
        ctx.strokeStyle = "#3a8a4a"; ctx.lineWidth = 11 * u; ctx.lineCap = "round";
        var lean = Math.sin(timeNow / 700 + e.phase) * 5 * u;
        ctx.beginPath(); ctx.moveTo(0, -50 * u);
        ctx.quadraticCurveTo(lean, -84 * u, 10 * u + lean, -108 * u); ctx.stroke();
        ell(-24 * u, -62 * u, 22 * u, 10 * u, "#45a857", -0.5);
        ell(26 * u, -70 * u, 22 * u, 10 * u, "#358544", 0.5);
        // cannon head: open mouth grows before firing
        var open = e.shootT < 0.45 ? 1 - e.shootT / 0.45 : 0;
        ctx.save(); ctx.translate(16 * u + lean, -118 * u);
        for (var pt = 0; pt < 8; pt++) {
          var pa = pt * Math.PI / 4 + 0.4;
          ell(Math.cos(pa) * 34 * u, Math.sin(pa) * 34 * u, 17 * u, 10 * u,
              pt % 2 ? "#ff8fab" : "#f58ac0", pa);
        }
        circ(0, 0, 34 * u, "#e0643c");
        circ(-10 * u, -12 * u, 15 * u, "rgba(255,255,255,.22)");
        ell(18 * u, 2 * u, (13 + open * 9) * u, (11 + open * 13) * u, "#6e2418");
        ell(18 * u, 2 * u, (8 + open * 6) * u, (7 + open * 9) * u, "#a03a28");
        circ(-14 * u, -16 * u, 6 * u, "#ffffff");
        circ(-12 * u, -16 * u, 3 * u, "#33241a");
        ctx.restore();
      } else if (e.type === "ghost") {
        var wob = Math.sin(timeNow / 300 + e.phase * 2) * 4 * u;
        ctx.save(); ctx.globalAlpha *= 0.88;
        var gg = ctx.createRadialGradient(0, -70 * u, 4, 0, -70 * u, 86 * u);
        gg.addColorStop(0, "rgba(190,210,255,.5)"); gg.addColorStop(1, "rgba(190,210,255,0)");
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.arc(0, -70 * u, 86 * u, 0, 6.283); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-42 * u, -6 * u + wob);
        ctx.lineTo(-42 * u, -78 * u);
        ctx.quadraticCurveTo(-42 * u, -128 * u, 0, -128 * u);
        ctx.quadraticCurveTo(42 * u, -128 * u, 42 * u, -78 * u);
        ctx.lineTo(42 * u, -6 * u - wob);
        for (var gw = 0; gw < 4; gw++) {
          var gx2 = 42 * u - (gw + 0.5) * 21 * u;
          ctx.quadraticCurveTo(gx2, -22 * u + (gw % 2 ? wob : -wob), 42 * u - (gw + 1) * 21 * u, -6 * u + (gw % 2 ? -wob : wob));
        }
        ctx.closePath();
        ctx.fillStyle = "#eef2ff"; ctx.fill();
        ctx.strokeStyle = "rgba(120,140,200,.55)"; ctx.lineWidth = 2.4; ctx.stroke();
        poly([[8 * u, -126 * u], [40 * u, -90 * u], [40 * u, -10 * u], [8 * u, -10 * u]], "rgba(160,180,230,.25)");
        ell(-15 * u, -84 * u, 7 * u, 12 * u, "#2c3468");
        ell(15 * u, -84 * u, 7 * u, 12 * u, "#2c3468");
        ell(0, -56 * u, 9 * u, 13 * u, "#2c3468");
        ctx.save(); ctx.globalAlpha = 0.45;
        ell(-28 * u, -64 * u, 9 * u, 6 * u, "#a8c8f0");
        ell(28 * u, -64 * u, 9 * u, 6 * u, "#a8c8f0");
        ctx.restore();
        // little arms
        ell(-48 * u, -66 * u + wob, 13 * u, 8 * u, "#eef2ff", -0.5);
        ell(48 * u, -66 * u - wob, 13 * u, 8 * u, "#eef2ff", 0.5);
        ctx.restore();
      } else if (e.type === "mole") {
        // dirt mound always visible; body pops out of it
        ell(0, 2 * u, 56 * u, 17 * u, "#6e4a30");
        ell(-18 * u, -4 * u, 30 * u, 12 * u, "#7d5638");
        circ(-34 * u, -8 * u, 5 * u, "#8a6a4a"); circ(28 * u, -6 * u, 4 * u, "#8a6a4a");
        if (e.moleUp > 0.03 || e.state === "squash") {
          ctx.save();
          ctx.beginPath(); ctx.rect(-70 * u, -190 * u, 140 * u, 192 * u); ctx.clip();
          ctx.translate(0, (1 - e.moleUp) * 84 * u);
          ctx.scale(1, squash);
          ell(0, -52 * u, 40 * u, 52 * u, "#8a5a38");
          ell(0, -38 * u, 26 * u, 34 * u, "#d8b48c");
          // helmet + lamp
          ctx.beginPath(); ctx.arc(0, -92 * u, 36 * u, Math.PI, 6.283); ctx.closePath();
          ctx.fillStyle = "#ffd94d"; ctx.fill();
          ctx.strokeStyle = p.outline; ctx.lineWidth = 2; ctx.stroke();
          rr(-40 * u, -96 * u, 80 * u, 10 * u, 4 * u, "#f5b93c", p.outline);
          var lg = ctx.createRadialGradient(0, -112 * u, 2, 0, -112 * u, 52 * u);
          lg.addColorStop(0, "rgba(255,240,180,.85)"); lg.addColorStop(1, "rgba(255,240,180,0)");
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(0, -112 * u, 52 * u, 0, 6.283); ctx.fill();
          circ(0, -112 * u, 9 * u, "#fff6da");
          ctx.beginPath(); ctx.arc(0, -112 * u, 9 * u, 0, 6.283);
          ctx.strokeStyle = "#c97a12"; ctx.stroke();
          circ(-14 * u, -74 * u, 5.5 * u, "#33241a");
          circ(14 * u, -74 * u, 5.5 * u, "#33241a");
          ell(0, -58 * u, 11 * u, 8 * u, "#f58ac0");
          rr(-7 * u, -48 * u, 14 * u, 13 * u, 3 * u, "#ffffff", p.outline);
          crease(0, -48 * u, 0, -35 * u, 0.3);
          ell(-42 * u, -44 * u, 14 * u, 9 * u, "#f0c8a0", -0.6);
          ell(42 * u, -44 * u, 14 * u, 9 * u, "#f0c8a0", 0.6);
          ctx.restore();
        }
      }
      ctx.restore();
      // hit flash + HP bar
      if (!premiumDrawn && e.flashT > 0 && e.state === "alive") {
        ctx.save(); ctx.globalAlpha = clamp(e.flashT / 0.14, 0, 1) * 0.65;
        circ(x, baseY - 66 * u, 58 * u, "#ffffff");
        ctx.restore();
      }
      if (e.maxHp > 1 && e.hp < e.maxHp && e.state === "alive") {
        var bw = 74 * u, bx = x - bw / 2, by = baseY - ENEMY_STYLE[e.type].h * u - 20 * u;
        rr(bx - 2, by - 2, bw + 4, 11 * u + 4, 6 * u, "rgba(40,28,20,.55)");
        rr(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 11 * u, 5 * u,
           e.hp / e.maxHp > 0.4 ? "#7cc46a" : "#e8402f");
      }
    }
  }

  var prevJumpY = 0;
  function collideEnemies() {
    if (gameState !== "playing" || elevatorRide) return;
    var u = unit();
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.state !== "alive" || e.layer !== layer) continue;
      if (e.type === "mole" && e.moleUp < 0.35) continue;
      var halfW = (e.type === "tank" ? 82 : 58) * u + 26;
      if (Math.abs(e.x - playerX) > halfW) continue;
      var eBottom = e.elev + e.hopY;
      var eTop = enemyTop(e);
      var heroBottom = jumpY, heroTop = jumpY + 225 * u;
      if (heroBottom > eTop - 6 || heroTop < eBottom + 10 * u) continue;
      if (starT > 0) { defeatEnemy(e, false); continue; }
      var stomping = jumpV < 80 && prevJumpY >= eTop - 62 && heroBottom >= eTop - 46;
      if (stomping && e.type !== "spiky" && e.type !== "ghost") {
        grounded = false; onPlatform = null; climbing = false;
        jumpV = e.type === "tank" ? STOMP_V * 1.25 : STOMP_V;
        damageEnemy(e, 1, "stomp", dir);
        addShake(3);
        return;
      }
      if (hurtPlayer(e.x)) return;
    }
  }

  // ================= GAME: terrain / cave / elevator =================
  function drawCave(p) {
    var u = unit();
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#17142b"); g.addColorStop(0.55, "#2a2340"); g.addColorStop(1, "#3d2f3a");
    ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    // layered rock silhouettes (slow parallax)
    [0.16, 0.34].forEach(function (f, li) {
      var spacing = 340, start = Math.floor((worldX * f) / spacing) - 1;
      ctx.fillStyle = li === 0 ? "#241d38" : "#31284a";
      for (var i = 0; i < Math.ceil(W / spacing) + 3; i++) {
        var idx = start + i;
        var x = idx * spacing - worldX * f;
        var hh = (120 + hash(idx * 13 + li * 40) * 150) * u;
        poly([[x, H], [x + spacing * 0.3, H - hh - groundY() * 0.32],
              [x + spacing * 0.62, H - hh * 0.6 - groundY() * 0.3], [x + spacing, H]],
             li === 0 ? "#241d38" : "#31284a");
        // stalactites
        var sl = (70 + hash(idx * 17 + li) * 110) * u;
        poly([[x + 30 * u, 0], [x + 62 * u, 0], [x + 46 * u, sl]], li === 0 ? "#201a33" : "#2c2344");
        var sl2 = (50 + hash(idx * 19 + li) * 90) * u;
        poly([[x + 190 * u, 0], [x + 214 * u, 0], [x + 202 * u, sl2]], li === 0 ? "#201a33" : "#2c2344");
      }
    });
    // glowing crystals + fireflies
    var cSpacing = 260, cStart = Math.floor((worldX * 0.55) / cSpacing) - 1;
    for (var ci = 0; ci < Math.ceil(W / cSpacing) + 3; ci++) {
      var cidx = cStart + ci;
      var cx = cidx * cSpacing - worldX * 0.55 + hash(cidx * 23) * 120;
      var cy = groundY() - (30 + hash(cidx * 29) * 130) * u;
      var cols = ["#7ae0d4", "#c99aff", "#8ab8ff", "#ffb8d4"];
      var col = cols[Math.abs(cidx) % 4];
      var glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 62 * u);
      glow.addColorStop(0, "rgba(170,220,255,.35)"); glow.addColorStop(1, "rgba(170,220,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, 62 * u, 0, 6.283); ctx.fill();
      for (var k = -1; k <= 1; k++) {
        var kh = (34 - Math.abs(k) * 10 + hash(cidx * 31 + k) * 16) * u;
        poly([[cx + k * 16 * u - 8 * u, cy + 16 * u], [cx + k * 20 * u, cy + 16 * u - kh],
              [cx + k * 16 * u + 8 * u, cy + 16 * u]], col);
        poly([[cx + k * 20 * u, cy + 16 * u - kh], [cx + k * 16 * u + 8 * u, cy + 16 * u],
              [cx + k * 16 * u, cy + 16 * u]], "rgba(255,255,255,.45)");
      }
    }
    for (var ff = 0; ff < 34; ff++) {
      var span = W + 200;
      var fx = ((hash(ff * 37) * span - worldX * 0.7 + Math.sin(timeNow / 900 + ff) * 30) % span + span) % span - 100;
      var fy = H * 0.2 + hash(ff * 41) * H * 0.55 + Math.cos(timeNow / 1100 + ff * 2) * 14;
      var tw = 0.35 + 0.65 * Math.abs(Math.sin(timeNow / 650 + ff * 2.4));
      ctx.save(); ctx.globalAlpha = tw * 0.85;
      circ(fx, fy, 2.6 * u + 1, "#ffe9a8");
      ctx.restore();
    }
  }
  function drawTerrain(p) {
    var u = unit(), feet = feetBaseY();
    var segs = stage().segments;
    // holes first (dark pits over the flat ground plane)
    var mine = segs.filter(function (s) { return s[5] === layer; })
                   .slice().sort(function (a, b) { return a[0] - b[0]; });
    for (var hi = 0; hi + 1 < mine.length; hi++) {
      var gapL = mine[hi][1], gapR = mine[hi + 1][0];
      if (gapR - gapL < 25) continue;
      var gx1 = gapL - worldX, gx2 = gapR - worldX;
      if (gx2 < -60 || gx1 > W + 60) continue;
      var topY = feet - Math.min(mine[hi][3], mine[hi + 1][2]) + 4;
      var pit = ctx.createLinearGradient(0, topY, 0, H);
      if (layer === 1) {
        pit.addColorStop(0, "#4a1608"); pit.addColorStop(0.4, "#8a2c0c"); pit.addColorStop(1, "#ff7a2a");
      } else if (isForest()) {
        pit.addColorStop(0, "#2c4630"); pit.addColorStop(0.5, "#1c3022"); pit.addColorStop(1, "#101f16");
      } else {
        pit.addColorStop(0, "#241a30"); pit.addColorStop(1, "#0d0a18");
      }
      ctx.fillStyle = pit;
      ctx.beginPath();
      ctx.moveTo(gx1, topY);
      var jag = 7;
      for (var j = 1; j < jag; j++)
        ctx.lineTo(gx1 + (gx2 - gx1) * j / jag, topY + (hash(hi * 13 + j) - 0.3) * 14 * u);
      ctx.lineTo(gx2, topY); ctx.lineTo(gx2 + 16, H + 10); ctx.lineTo(gx1 - 16, H + 10);
      ctx.closePath(); ctx.fill();
      if (layer === 1) { // lava bubbles
        for (var lb = 0; lb < 5; lb++) {
          var lx = gx1 + (gx2 - gx1) * (0.15 + hash(hi * 17 + lb) * 0.7);
          var ly = H - 26 - hash(hi * 19 + lb) * 40 + Math.sin(timeNow / 380 + lb * 2) * 5;
          ell(lx, ly, (12 + hash(lb * 7 + hi) * 16) * u, 7 * u, "rgba(255,190,80,.85)");
        }
        var lg = ctx.createRadialGradient((gx1 + gx2) / 2, H - 30, 4, (gx1 + gx2) / 2, H - 30, (gx2 - gx1) * 0.8);
        lg.addColorStop(0, "rgba(255,130,50,.4)"); lg.addColorStop(1, "rgba(255,130,50,0)");
        ctx.fillStyle = lg; ctx.fillRect(gx1 - 60, topY, gx2 - gx1 + 120, H - topY);
      } else { // warning sign at the edge
        var sx = gx1 - 34 * u;
        ctx.fillStyle = "#8a5a38"; ctx.fillRect(sx - 3 * u, topY - 58 * u, 6 * u, 58 * u);
        ctx.save(); ctx.translate(sx, topY - 72 * u); ctx.rotate(Math.sin(timeNow / 700 + hi) * 0.05);
        poly([[0, -20 * u], [20 * u, 14 * u], [-20 * u, 14 * u]], "#ffd94d", "rgba(120,80,10,.6)");
        ctx.fillStyle = "#4a3421";
        ctx.font = "800 " + Math.round(24 * u) + "px 'M PLUS Rounded 1c', sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("!", 0, 3 * u);
        ctx.restore();
      }
    }
    // segments as paper earth blocks
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s[5] !== layer) continue;
      var x1 = s[0] - worldX, x2 = s[1] - worldX;
      if (x2 < -80 || x1 > W + 80) continue;
      var y1 = feet - s[2], y2 = feet - s[3];
      var kind = s[4];
      if (Math.max(s[2], s[3]) <= 2 && kind !== "cave") continue; // flat base ground already drawn
      var bodyCol = kind === "cave" ? "#4a3a52" : kind === "roof" ? "#9a6a52" : "#8a6242";
      var bodyShade = kind === "cave" ? "#382c40" : kind === "roof" ? "#7d5540" : "#71502f";
      poly([[x1, y1], [x2, y2], [x2, H + 12], [x1, H + 12]], bodyCol);
      poly([[x1 + (x2 - x1) * 0.55, lerp(y1, y2, 0.55)], [x2, y2], [x2, H + 12],
            [x1 + (x2 - x1) * 0.55, H + 12]], "rgba(0,0,0,.13)");
      // strata / brick lines
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x2, H + 12); ctx.lineTo(x1, H + 12);
      ctx.closePath(); ctx.clip();
      ctx.strokeStyle = "rgba(0,0,0,.16)"; ctx.lineWidth = 3;
      for (var ly = 34; ly < 320; ly += 38) {
        ctx.beginPath();
        ctx.moveTo(x1 - 10, Math.min(y1, y2) + ly * u + 22);
        ctx.lineTo(x2 + 10, Math.min(y1, y2) + ly * u + 22);
        ctx.stroke();
      }
      for (var st2 = 0; st2 < 26; st2++) {
        var stx = x1 + hash(i * 43 + st2 * 3) * (x2 - x1);
        var sty = Math.min(y1, y2) + 30 + hash(i * 47 + st2) * 190;
        if (sty < H) ell(stx, sty, (6 + hash(st2 * 7) * 12) * u, 5 * u, "rgba(255,255,255,.10)");
      }
      ctx.restore();
      // top surface strip
      var topCol = kind === "slide" ? "#ff8a5c" : kind === "roof" ? "#c2543c" :
                   kind === "cave" ? "#6a5578" : p.grass;
      var topLight = kind === "slide" ? "#ffb03a" : kind === "roof" ? "#e0644a" :
                     kind === "cave" ? "#8a74a0" : p.grassLight;
      var th = 20 * u + 6;
      poly([[x1 - 4, y1], [x2 + 4, y2], [x2 + 4, y2 + th], [x1 - 4, y1 + th]], topCol, p.outline);
      poly([[x1 - 4, y1], [x2 + 4, y2], [x2 + 4, y2 + th * 0.42], [x1 - 4, y1 + th * 0.42]], topLight);
      if (kind === "slide") {
        // rainbow slide rails + speed stripes
        var cols = ["#e8402f", "#ffb03a", "#ffd94d", "#5aa464", "#4a7ab5"];
        for (var rb = 0; rb < 5; rb++) {
          var t0 = rb / 5, t1 = (rb + 0.55) / 5;
          poly([[lerp(x1, x2, t0), lerp(y1, y2, t0) + 2],
                [lerp(x1, x2, t1), lerp(y1, y2, t1) + 2],
                [lerp(x1, x2, t1), lerp(y1, y2, t1) + th * 0.8],
                [lerp(x1, x2, t0), lerp(y1, y2, t0) + th * 0.8]], cols[rb]);
        }
        ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
        for (var ar = 0; ar < 3; ar++) {
          var at = 0.22 + ar * 0.28;
          var ax = lerp(x1, x2, at), ay = lerp(y1, y2, at) - 16 * u;
          ctx.beginPath();
          ctx.moveTo(ax - 14 * u, ay - 8 * u); ctx.lineTo(ax + 12 * u, ay + 8 * u);
          ctx.lineTo(ax - 2 * u, ay + 12 * u); ctx.stroke();
        }
        // slide entrance arch sign
        ctx.fillStyle = "#fff8ea";
        ctx.font = "800 " + Math.round(21 * u + 6) + "px 'M PLUS Rounded 1c', sans-serif";
        ctx.textAlign = "center";
        ctx.save();
        ctx.translate(x1 + 52, y1 - 30 * u); ctx.rotate(-0.06);
        rr(-58 * u - 14, -20 * u - 8, 116 * u + 28, 34 * u + 14, 10, "#e8407a", "rgba(120,30,70,.5)");
        ctx.fillStyle = "#fff8ea";
        ctx.fillText("すべり台！", 0, 8 * u + 4);
        ctx.restore();
      }
      if (kind === "roof") { // roof tiles along the top
        ctx.strokeStyle = "rgba(90,30,20,.4)"; ctx.lineWidth = 2.4;
        for (var tx = x1 + 22; tx < x2; tx += 44) {
          var tt = (tx - x1) / Math.max(1, x2 - x1);
          ctx.beginPath(); ctx.moveTo(tx, lerp(y1, y2, tt) + 2);
          ctx.lineTo(tx, lerp(y1, y2, tt) + th); ctx.stroke();
        }
      }
      if (isForest() && kind !== "cave") {
        // roots curling through the earth face
        ctx.strokeStyle = "rgba(70,44,24,.5)"; ctx.lineWidth = 4.5 * u; ctx.lineCap = "round";
        for (var rt = 0; rt < 4; rt++) {
          var rtx = x1 + (0.12 + hash(i * 53 + rt * 7) * 0.76) * (x2 - x1);
          var rtt = (rtx - x1) / Math.max(1, x2 - x1);
          var rty = lerp(y1, y2, rtt) + th;
          if (rty > H - 30) continue;
          ctx.beginPath(); ctx.moveTo(rtx, rty);
          ctx.quadraticCurveTo(rtx + 26 * u, rty + 44 * u, rtx + 6 * u, rty + 86 * u);
          ctx.quadraticCurveTo(rtx - 10 * u, rty + 118 * u, rtx + 18 * u, rty + 148 * u);
          ctx.stroke();
        }
        // grass tufts, flowers and stones along the top edge
        var tStep = 118;
        var tFrom = Math.ceil(s[0] / tStep) * tStep;
        for (var twx = tFrom; twx < s[1] - 24; twx += tStep) {
          var tIdx = Math.round(twx / tStep);
          if (hash(tIdx * 61 + i) < 0.24) continue;
          var tx2 = twx - worldX + hash(tIdx * 67) * 44;
          var tt2 = (twx - s[0]) / Math.max(1, s[1] - s[0]);
          var ty2 = lerp(y1, y2, tt2) + 3;
          var tsway = Math.sin(timeNow / 680 + tIdx * 1.9) * 2.2 * u;
          ctx.strokeStyle = p.grassShade; ctx.lineWidth = 2.6 * u;
          for (var tb = -1; tb <= 1; tb++) {
            ctx.beginPath(); ctx.moveTo(tx2 + tb * 5 * u, ty2);
            ctx.quadraticCurveTo(tx2 + tb * 7 * u + tsway, ty2 - 11 * u,
                                 tx2 + tb * 10 * u + tsway * 1.6, ty2 - 17 * u);
            ctx.stroke();
          }
          if (hash(tIdx * 71) > 0.58) {
            var fcols2 = ["#ff8fab", "#ffd94d", "#ffffff", "#ff9d5c"];
            for (var fp = 0; fp < 5; fp++) {
              var fpa = fp * 6.283 / 5;
              circ(tx2 + 15 * u + tsway + Math.cos(fpa) * 4.6 * u,
                   ty2 - 14 * u + Math.sin(fpa) * 4.6 * u, 3.9 * u, fcols2[Math.abs(tIdx) % 4]);
            }
            circ(tx2 + 15 * u + tsway, ty2 - 14 * u, 3.1 * u, "#ffd94d");
          } else if (hash(tIdx * 73) > 0.6) {
            ell(tx2 + 24 * u, ty2 - 2 * u, 9 * u, 5.5 * u, "#b8b0a0");
            ell(tx2 + 21 * u, ty2 - 5 * u, 5.5 * u, 3.6 * u, "#d4ccbc");
          }
        }
      }
      if (kind === "cave" && Math.max(s[2], s[3]) > 2) {
        // torches on raised cave floors
        for (var tcx = x1 + 130; tcx < x2 - 40; tcx += 330) {
          var tct = (tcx - x1) / Math.max(1, x2 - x1);
          drawTorch(tcx, lerp(y1, y2, tct), u);
        }
      }
    }
    // torches along flat cave floor too
    if (layer === 1) {
      var tSpacing = 420, tStart = Math.floor(worldX / tSpacing) - 1;
      for (var ti = 0; ti < Math.ceil(W / tSpacing) + 3; ti++) {
        var twx = (tStart + ti) * tSpacing + 180;
        var tgh = terrainH(twx, 1);
        if (tgh === null) continue;
        drawTorch(twx - worldX, feet - tgh, u);
      }
    }
    drawPlatforms(p);
    drawSprings(p);
    drawGimmicks(p);
    drawClimbs(p);
    drawElevators(p);
    drawPickups(p);
  }
  function drawTorch(x, baseY, u) {
    var flick = Math.sin(timeNow / 90 + x) * 2.4 * u;
    var g = ctx.createRadialGradient(x, baseY - 74 * u, 2, x, baseY - 74 * u, 92 * u);
    g.addColorStop(0, "rgba(255,180,90,.5)"); g.addColorStop(1, "rgba(255,180,90,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, baseY - 74 * u, 92 * u, 0, 6.283); ctx.fill();
    ctx.strokeStyle = "#6e452a"; ctx.lineWidth = 7 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - 56 * u); ctx.stroke();
    poly([[x - 11 * u, baseY - 52 * u], [x + 11 * u, baseY - 52 * u],
          [x + 6 * u, baseY - 38 * u], [x - 6 * u, baseY - 38 * u]], "#4a3421");
    poly([[x, baseY - 96 * u + flick], [x + 13 * u, baseY - 58 * u], [x - 13 * u, baseY - 58 * u]], "#ff8a3c");
    poly([[x, baseY - 82 * u + flick], [x + 8 * u, baseY - 58 * u], [x - 8 * u, baseY - 58 * u]], "#ffd94d");
    circ(x, baseY - 64 * u, 4.5 * u, "#fff6da");
  }
  function drawPlatforms(p) {
    var u = unit();
    for (var i = 0; i < platformsLive.length; i++) {
      var pl = platformsLive[i];
      if (pl.layer !== layer || pl.broken) continue;
      var x = pl.x - worldX, y = elevToScreenY(pl.h);
      if (x + pl.w < -60 || x > W + 60) continue;
      softShadow(x + pl.w / 2, y + 64 * u, pl.w * 0.42, 10 * u, 0.16);
      if (pl.kind === "branch" || pl.kind === "leaf" || pl.kind === "bridge" || pl.kind === "crumble") {
        var swayP = Math.sin(timeNow / 900 + i * 1.7) * 2.4 * u;
        if (pl.kind === "bridge" || pl.kind==="crumble") {
          // rope rails above a plank deck
          ctx.strokeStyle = "rgba(110,76,40,.85)"; ctx.lineWidth = 4 * u; ctx.lineCap = "round";
          [-1, 0, 1].forEach(function (post) {
            var postX = x + pl.w / 2 + post * (pl.w / 2 - 14);
            ctx.beginPath(); ctx.moveTo(postX, y + 8 * u); ctx.lineTo(postX, y - 52 * u); ctx.stroke();
            circ(postX, y - 55 * u, 5.5 * u, "#8a5a38");
          });
          ctx.strokeStyle = "rgba(150,110,64,.95)"; ctx.lineWidth = 3.6 * u;
          ctx.beginPath();
          ctx.moveTo(x + 14, y - 50 * u);
          ctx.quadraticCurveTo(x + pl.w / 2, y - 34 * u + swayP, x + pl.w - 14, y - 50 * u);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + 14, y - 26 * u);
          ctx.quadraticCurveTo(x + pl.w / 2, y - 14 * u + swayP, x + pl.w - 14, y - 26 * u);
          ctx.stroke();
          rr(x, y, pl.w, 18 * u + 5, 6, "#b57e4e", p.outline);
          rr(x, y, pl.w, 7 * u + 3, 4, "#d9a868");
          ctx.strokeStyle = "rgba(110,70,35,.55)"; ctx.lineWidth = 2.4;
          for (var bp = x + 26; bp < x + pl.w - 6; bp += 34) {
            ctx.beginPath(); ctx.moveTo(bp, y + 2); ctx.lineTo(bp, y + 16 * u + 4); ctx.stroke();
          }
          if(pl.kind==="crumble"){
            ctx.strokeStyle=pl.standT>.42?"#ee7652":"#755147";ctx.lineWidth=3;
            for(var cr=x+35;cr<x+pl.w-24;cr+=43){ctx.beginPath();ctx.moveTo(cr,y);ctx.lineTo(cr-5,y+8);ctx.lineTo(cr+4,y+16);ctx.stroke();}
            if(pl.standT>.42){ctx.fillStyle="#ffe8a6";ctx.font="900 17px sans-serif";ctx.textAlign="center";ctx.fillText("はやく！",x+pl.w/2,y-66*u);}
          }
          // support ropes dropping into the ravine
          ctx.strokeStyle = "rgba(110,76,40,.5)"; ctx.lineWidth = 3 * u;
          ctx.beginPath();
          ctx.moveTo(x + 18, y + 16 * u); ctx.lineTo(x - 8, y + 92 * u);
          ctx.moveTo(x + pl.w - 18, y + 16 * u); ctx.lineTo(x + pl.w + 8, y + 92 * u);
          ctx.stroke();
        } else if (pl.kind === "leaf") {
          // one big paper leaf, gently bobbing
          var bobL = Math.sin(timeNow / 640 + i * 2.1) * 3.5 * u;
          ctx.save(); ctx.translate(x + pl.w / 2, y + bobL);
          ctx.rotate(Math.sin(timeNow / 1100 + i) * 0.03);
          poly([[-pl.w / 2, 4 * u], [-pl.w * 0.3, -15 * u], [0, -19 * u],
                [pl.w * 0.34, -13 * u], [pl.w / 2 + 16 * u, 2 * u],
                [pl.w * 0.3, 15 * u], [0, 19 * u], [-pl.w * 0.32, 14 * u]],
               p.leaf, p.outline);
          poly([[0, -19 * u], [pl.w * 0.34, -13 * u], [pl.w / 2 + 16 * u, 2 * u],
                [pl.w * 0.3, 15 * u], [0, 19 * u]], "rgba(0,0,0,.13)");
          ctx.strokeStyle = "rgba(255,255,240,.55)"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(-pl.w / 2 + 8, 2 * u);
          ctx.quadraticCurveTo(0, -4 * u, pl.w / 2 + 8 * u, 1 * u); ctx.stroke();
          for (var vn2 = -2; vn2 <= 2; vn2++) {
            if (!vn2) continue;
            ctx.beginPath(); ctx.moveTo(vn2 * pl.w * 0.16, -2 * u);
            ctx.lineTo(vn2 * pl.w * 0.16 + 14 * u, -13 * u); ctx.stroke();
          }
          ctx.strokeStyle = p.leafShade; ctx.lineWidth = 5 * u;
          ctx.beginPath(); ctx.moveTo(-pl.w / 2, 4 * u);
          ctx.quadraticCurveTo(-pl.w / 2 - 22 * u, 14 * u, -pl.w / 2 - 30 * u, 34 * u); ctx.stroke();
          circ(-pl.w * 0.28, -8 * u, 5 * u, "rgba(255,255,255,.5)");
          ctx.restore();
        } else {
          // thick branch log with leafy ends and a hanging vine
          rr(x - 6, y - 4 * u, pl.w + 12, 24 * u + 6, 12 * u, "#8a5a38", p.outline);
          rr(x - 6, y - 4 * u, pl.w + 12, 10 * u + 3, 8 * u, "#a87448");
          ctx.strokeStyle = "rgba(80,50,26,.55)"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
          for (var bk2 = 0; bk2 < 3; bk2++) {
            ctx.beginPath();
            ctx.moveTo(x + 14, y + (8 + bk2 * 7) * u);
            ctx.quadraticCurveTo(x + pl.w / 2, y + (4 + bk2 * 7) * u, x + pl.w - 14, y + (9 + bk2 * 7) * u);
            ctx.stroke();
          }
          ell(x + pl.w - 2, y + 8 * u, 9 * u, 12 * u, "#e8c898");
          ell(x + pl.w - 2, y + 8 * u, 5 * u, 7 * u, "#d9b078");
          circ(x + 6, y - 12 * u, 21 * u, p.leafShade);
          circ(x + 22 * u, y - 20 * u, 17 * u, p.leaf);
          circ(x + pl.w - 16 * u, y - 14 * u, 19 * u, p.leaf);
          circ(x + pl.w - 34 * u, y - 22 * u, 14 * u, p.leafLight);
          ctx.strokeStyle = p.leafShade; ctx.lineWidth = 4 * u;
          ctx.beginPath(); ctx.moveTo(x + pl.w * 0.42, y + 20 * u);
          ctx.quadraticCurveTo(x + pl.w * 0.42 + swayP, y + 52 * u, x + pl.w * 0.42 - swayP, y + 78 * u);
          ctx.stroke();
          ell(x + pl.w * 0.42 + 10 * u, y + 58 * u, 11 * u, 6 * u, p.leaf, -0.5);
          ell(x + pl.w * 0.42 - 10 * u, y + 74 * u, 10 * u, 5.5 * u, p.leafLight, 0.5);
        }
      } else if (pl.kind === "cloud") {
        cloudShape(x + pl.w / 2, y - 6 * u, (pl.w / 190) * Math.max(u, 0.6), p, 0.98);
        starPath(x + pl.w / 2, y - 44 * u + Math.sin(timeNow / 420 + i) * 4 * u, 15 * u, timeNow / 1600);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
        ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2; ctx.stroke();
      } else {
        var moving = pl.moveRange > 0 || pl.axis === "y";
        // support struts for fixed planks
        if (!moving) {
          ctx.strokeStyle = "rgba(90,60,30,.55)"; ctx.lineWidth = 6 * u;
          ctx.beginPath();
          ctx.moveTo(x + 18, y + 16 * u); ctx.lineTo(x + 4, y + 74 * u);
          ctx.moveTo(x + pl.w - 18, y + 16 * u); ctx.lineTo(x + pl.w - 4, y + 74 * u);
          ctx.stroke();
        } else { // balloon ropes for moving platforms
          ctx.strokeStyle = "rgba(90,60,30,.6)"; ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(x + 16, y); ctx.lineTo(x + pl.w / 2 - 14 * u, y - 74 * u);
          ctx.moveTo(x + pl.w - 16, y); ctx.lineTo(x + pl.w / 2 + 14 * u, y - 74 * u);
          ctx.stroke();
          ell(x + pl.w / 2, y - 96 * u, 30 * u, 26 * u, "#e8407a");
          ell(x + pl.w / 2 - 10 * u, y - 104 * u, 11 * u, 8 * u, "rgba(255,255,255,.55)");
          poly([[x + pl.w / 2 - 8 * u, y - 72 * u], [x + pl.w / 2 + 8 * u, y - 72 * u],
                [x + pl.w / 2, y - 60 * u]], "#b54a2a");
        }
        rr(x, y, pl.w, 20 * u + 6, 7, "#c98d5f", p.outline);
        rr(x, y, pl.w, 8 * u + 3, 5, "#e8b57e");
        ctx.strokeStyle = "rgba(110,70,35,.5)"; ctx.lineWidth = 2.2;
        for (var px2 = x + 30; px2 < x + pl.w - 8; px2 += 42) {
          ctx.beginPath(); ctx.moveTo(px2, y + 3); ctx.lineTo(px2, y + 18 * u + 4); ctx.stroke();
        }
        circ(x + 12, y + 10 * u, 3.4, "#8a5a38");
        circ(x + pl.w - 12, y + 10 * u, 3.4, "#8a5a38");
      }
    }
  }
  function drawSprings(p) {
    var u = unit();
    for (var i = 0; i < springsLive.length; i++) {
      var sp = springsLive[i];
      if (sp.layer !== layer) continue;
      var x = sp.x - worldX;
      if (x < -90 || x > W + 90) continue;
      var gh = terrainH(sp.x, sp.layer);
      var baseY = elevToScreenY(gh === null ? 0 : gh);
      var squash = sp.squashT > 0 ? 0.45 : 1 + Math.sin(timeNow / 500 + i * 2) * 0.05;
      softShadow(x + 5, baseY + 5, 46 * u, 10 * u, 0.28);
      ctx.save(); ctx.translate(x, baseY); ctx.scale(1, squash);
      // spring coil
      ctx.strokeStyle = "#8a93a8"; ctx.lineWidth = 6 * u; ctx.lineCap = "round";
      ctx.beginPath();
      for (var c = 0; c <= 4; c++) {
        var cy = -8 * u - c * 11 * u;
        if (c === 0) ctx.moveTo(-24 * u, cy);
        ctx.lineTo(c % 2 ? -24 * u : 24 * u, cy - 5 * u);
        ctx.lineTo(c % 2 ? 24 * u : -24 * u, cy - 11 * u);
      }
      ctx.stroke();
      // mushroom cap trampoline
      poly([[-52 * u, -52 * u], [-38 * u, -86 * u], [0, -96 * u], [38 * u, -86 * u], [52 * u, -52 * u]],
           "#e8407a", p.outline);
      poly([[0, -96 * u], [38 * u, -86 * u], [52 * u, -52 * u], [12 * u, -52 * u]], "#c2335f");
      circ(-24 * u, -76 * u, 8 * u, "rgba(255,248,234,.92)");
      circ(20 * u, -82 * u, 6.5 * u, "rgba(255,248,234,.92)");
      circ(2 * u, -64 * u, 5.5 * u, "rgba(255,248,234,.85)");
      ctx.restore();
      // bounce arrows
      var bob = Math.sin(timeNow / 320 + i) * 6 * u;
      ctx.fillStyle = "rgba(255,217,77,.95)";
      ctx.font = "800 " + Math.round(26 * u + 8) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("↑↑", x, baseY - 112 * u + bob);
    }
  }
  function drawClimbs(p) {
    var u = unit();
    var climbs = stage().climbs || [];
    for (var i = 0; i < climbs.length; i++) {
      var cl = climbs[i];
      if (cl.layer !== layer) continue;
      var x = (cl.x1 + cl.x2) / 2 - worldX;
      if (x < -120 || x > W + 120) continue;
      var baseGh = terrainH(cl.x1 - 30, cl.layer);
      var baseY = elevToScreenY(baseGh === null ? 0 : baseGh);
      var topY = elevToScreenY(cl.top);
      // vine ropes + leaves + flowers
      [-26, 0, 26].forEach(function (off, vi) {
        ctx.strokeStyle = vi === 1 ? "#3a8a4a" : "#2f7a3e";
        ctx.lineWidth = 6 * u; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + off * u, baseY);
        for (var seg = 1; seg <= 5; seg++) {
          var sy = lerp(baseY, topY, seg / 5);
          ctx.quadraticCurveTo(x + off * u + (seg % 2 ? 13 : -13) * u, sy + (baseY - topY) / 10,
                               x + off * u, sy);
        }
        ctx.stroke();
        for (var lf = 0; lf < 6; lf++) {
          var ly = lerp(baseY - 18 * u, topY + 14 * u, lf / 5);
          ell(x + off * u + (lf % 2 ? 16 : -16) * u, ly, 15 * u, 8 * u,
              lf % 2 ? "#45a857" : "#62c46e", lf % 2 ? -0.5 : 0.5);
          if (lf % 2 === 0) circ(x + off * u + (lf % 4 ? 20 : -20) * u, ly - 8 * u, 6 * u, "#ff8fab");
        }
      });
      // rungs
      ctx.strokeStyle = "rgba(138,90,56,.85)"; ctx.lineWidth = 5 * u;
      for (var ry = baseY - 30 * u; ry > topY + 16 * u; ry -= 42 * u) {
        ctx.beginPath(); ctx.moveTo(x - 34 * u, ry); ctx.lineTo(x + 34 * u, ry); ctx.stroke();
      }
      ctx.fillStyle = "#fff8ea";
      ctx.font = "800 " + Math.round(19 * u + 6) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center";
      ctx.save(); ctx.translate(x, topY - 34 * u);
      rr(-52 * u - 12, -18 * u - 7, 104 * u + 24, 30 * u + 12, 9, "#5aa464", "rgba(40,90,50,.5)");
      ctx.fillStyle = "#fff8ea";
      ctx.fillText("のぼれるよ↑", 0, 7 * u + 3);
      ctx.restore();
    }
  }
  function drawElevators(p) {
    var u = unit();
    for (var i = 0; i < elevators.length; i++) {
      var el = elevators[i];
      // while riding, the cabin is only drawn before the black fade;
      // after the switch the hero emerges from the dark at the far end
      if (elevatorRide && elevatorRide.el === el && elevatorRide.switched) continue;
      if (el.from !== layer && !(elevatorRide && elevatorRide.el === el)) continue;
      var x = el.x - worldX;
      if (x < -220 || x > W + 220) continue;
      var gh = terrainH(el.x, el.from);
      var baseY = elevToScreenY(gh === null ? 0 : gh);
      var shaftH = 300 * u + 90;
      var topY = baseY - shaftH;
      var riding = elevatorRide && elevatorRide.el === el;
      var cabinOff = 0; // cabin stays put: hero steps in, screen fades
      // shaft frame
      ctx.fillStyle = layer === 1 ? "rgba(30,24,48,.55)" : "rgba(90,70,50,.20)";
      ctx.fillRect(x - 74 * u - 16, topY - 16, 148 * u + 32, shaftH + 16);
      ctx.strokeStyle = layer === 1 ? "#8a74a0" : "#8a6a4a";
      ctx.lineWidth = 7 * u;
      ctx.strokeRect(x - 74 * u - 16, topY - 16, 148 * u + 32, shaftH + 16);
      // cables
      ctx.strokeStyle = "rgba(60,50,45,.7)"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 34 * u, topY - 16); ctx.lineTo(x - 34 * u, topY + cabinOff);
      ctx.moveTo(x + 34 * u, topY - 16); ctx.lineTo(x + 34 * u, topY + cabinOff);
      ctx.stroke();
      // cabin
      var cabY = baseY - 196 * u - 46 + cabinOff;
      var cabW = 132 * u + 24, cabH = 196 * u + 46;
      softShadow(x + 8, baseY + 6, 76 * u, 12 * u, 0.3);
      var cabGrad = ctx.createLinearGradient(x - cabW / 2, cabY, x + cabW / 2, cabY + cabH);
      cabGrad.addColorStop(0, "#ffe9bd"); cabGrad.addColorStop(1, "#f5c96e");
      rr(x - cabW / 2, cabY, cabW, cabH, 14, cabGrad, "rgba(120,80,30,.6)");
      // roof sign
      rr(x - cabW / 2 - 6, cabY - 40 * u - 12, cabW + 12, 40 * u + 12, 10, "#4a7ab5", "rgba(30,60,110,.55)");
      ctx.fillStyle = "#fff8ea";
      ctx.font = "800 " + Math.round(24 * u + 7) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(el.to === 1 ? "▼ 地下へ" : "▲ 地上へ", x, cabY - 20 * u - 6);
      // doors (open when idle & hero near, closed while riding)
      var near = Math.abs(playerX - el.x) < 190 && layer === el.from;
      // doors stay open while the hero steps into the back, then close
      var openAmt = riding ? 1 - easeInOut(clamp((elevatorRide.t - 0.42) / 0.36, 0, 1))
                           : near ? 1 : 0.25;
      var doorW = cabW / 2 - 8;
      var slide = openAmt * doorW * 0.82;
      ctx.save();
      ctx.beginPath(); ctx.rect(x - cabW / 2 + 8, cabY + 12, cabW - 16, cabH - 24); ctx.clip();
      ctx.fillStyle = "#3a2c4a";
      ctx.fillRect(x - cabW / 2 + 8, cabY + 12, cabW - 16, cabH - 24);
      var innerGlow = ctx.createRadialGradient(x, cabY + 60 * u, 4, x, cabY + 60 * u, cabW * 0.7);
      innerGlow.addColorStop(0, "rgba(255,230,170,.75)"); innerGlow.addColorStop(1, "rgba(255,230,170,0)");
      ctx.fillStyle = innerGlow;
      ctx.fillRect(x - cabW / 2, cabY, cabW, cabH);
      [-1, 1].forEach(function (side) {
        var dx = side < 0 ? x - doorW + -slide + 4 : x + slide - 4;
        var dg = ctx.createLinearGradient(dx, cabY, dx + doorW, cabY);
        dg.addColorStop(0, "#d8b48c"); dg.addColorStop(0.5, "#f0d0a0"); dg.addColorStop(1, "#c49a6a");
        ctx.fillStyle = dg;
        ctx.fillRect(dx, cabY + 12, doorW, cabH - 24);
        ctx.strokeStyle = "rgba(120,80,30,.5)"; ctx.lineWidth = 2.4;
        ctx.strokeRect(dx + 8, cabY + 30, doorW - 16, cabH * 0.42);
        ctx.strokeRect(dx + 8, cabY + cabH * 0.56, doorW - 16, cabH * 0.34);
        circ(dx + doorW / 2, cabY + 58 * u, 13 * u, "#bfe6f5");
        ctx.beginPath(); ctx.arc(dx + doorW / 2, cabY + 58 * u, 13 * u, 0, 6.283);
        ctx.strokeStyle = "#8a6a4a"; ctx.stroke();
      });
      ctx.restore();
      // floor indicator lights
      for (var li = 0; li < 3; li++) {
        var lit = riding ? Math.floor(timeNow / 260) % 3 === li : li === (el.from === 0 ? 2 : 0);
        circ(x - 30 * u + li * 30 * u, cabY + cabH + 14, 7 * u, lit ? "#ffd94d" : "rgba(120,100,80,.45)");
      }
      if (!riding && near) {
        var bob = Math.sin(timeNow / 300) * 6 * u;
        ctx.fillStyle = "#fff8ea";
        ctx.font = "800 " + Math.round(20 * u + 7) + "px 'M PLUS Rounded 1c', sans-serif";
        ctx.textAlign = "center";
        ctx.save(); ctx.translate(x, topY - 58 * u + bob);
        rr(-66 * u - 14, -20 * u - 8, 132 * u + 28, 34 * u + 14, 11, "#e8407a", "rgba(120,30,70,.5)");
        ctx.fillStyle = "#fff8ea";
        ctx.fillText(el.to === 1 ? "のると地下！" : "のると地上！", 0, 8 * u + 4);
        ctx.restore();
      }
    }
  }
  function drawPickups(p) {
    var u = unit();
    for (var i = 0; i < pickupsLive.length; i++) {
      var pk = pickupsLive[i];
      if (pk.taken || pk.layer !== layer) continue;
      var x = pk.x - worldX;
      if (x < -90 || x > W + 90) continue;
      var gh = groundHAt(pk.x, pk.layer);
      var baseElev = (gh === null ? 0 : gh) + 104 + Math.sin(timeNow / 460 + i * 1.8) * 10;
      var y = elevToScreenY(baseElev);
      var cols = { heart:"#e75a67",star:"#ffd94d" };
      var col = cols[pk.kind] || "#ffd94d";
      var glow = ctx.createRadialGradient(x, y, 2, x, y, 66 * u + 18);
      glow.addColorStop(0, "rgba(255,240,190,.75)"); glow.addColorStop(1, "rgba(255,240,190,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, 66 * u + 18, 0, 6.283); ctx.fill();
      ctx.save();
      ctx.translate(x, y); ctx.rotate(Math.sin(timeNow / 620 + i) * 0.09);
      circ(0, 0, 40 * u + 10, "rgba(255,252,244,.92)");
      ctx.beginPath(); ctx.arc(0, 0, 40 * u + 10, 0, 6.283);
      ctx.strokeStyle = col; ctx.lineWidth = 5 * u + 1.5; ctx.stroke();
      circ(-15 * u, -18 * u, 11 * u, "rgba(255,255,255,.8)");
      if(pk.kind==="heart"){
        var h=32*u+7;ctx.fillStyle="#e95665";ctx.beginPath();ctx.moveTo(0,h*.69);
        ctx.bezierCurveTo(-h*1.4,-h*.15,-h*.84,-h*1.13,0,-h*.42);
        ctx.bezierCurveTo(h*.84,-h*1.13,h*1.4,-h*.15,0,h*.69);ctx.fill();
        ctx.fillStyle="#ffb6bb";ctx.beginPath();ctx.ellipse(-h*.35,-h*.29,h*.18,h*.11,-.7,0,Math.PI*2);ctx.fill();
      }else if (pk.kind === "gun") drawGunIcon(0, 2 * u, u * 1.15, 1);
      else if (pk.kind === "magic") drawWandIcon(0, 0, u * 1.15);
      else if (pk.kind === "ammo") {
        for (var ab = -1; ab <= 1; ab++) {
          rr(ab * 17 * u - 6 * u, -18 * u, 12 * u, 34 * u, 4 * u, "#f5b93c", "rgba(140,90,10,.55)");
          poly([[ab * 17 * u - 6 * u, -18 * u], [ab * 17 * u, -30 * u], [ab * 17 * u + 6 * u, -18 * u]], "#e8402f");
        }
      } else {
        starPath(0, 0, 27 * u + 6, Math.sin(timeNow / 500) * 0.25);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
        ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2.6; ctx.stroke();
        circ(-8 * u, -3 * u, 3.4 * u, "#4a3421");
        circ(8 * u, -3 * u, 3.4 * u, "#4a3421");
        ctx.strokeStyle = "#a04a3a"; ctx.lineWidth = 3.4 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(0, 4 * u, 9 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      }
      ctx.restore();
      var labels = {heart:"回復 ♥",star:"スター！"};
      ctx.font = "800 " + Math.round(17 * u + 6) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(74,52,33,.75)";
      ctx.strokeText(labels[pk.kind], x, y + 62 * u + 16);
      ctx.fillStyle = "#fff8ea";
      ctx.fillText(labels[pk.kind], x, y + 62 * u + 16);
    }
  }
  function drawGunIcon(x, y, u, dirSign) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dirSign, 1);
    rr(-26 * u, -9 * u, 44 * u, 17 * u, 5 * u, "#5a6274", "rgba(30,34,48,.6)");
    rr(14 * u, -6 * u, 20 * u, 10 * u, 3 * u, "#39404f");
    poly([[-16 * u, 7 * u], [-2 * u, 7 * u], [-6 * u, 30 * u], [-20 * u, 28 * u]], "#8a5a38", "rgba(80,50,25,.55)");
    circ(-8 * u, 0, 5.5 * u, "#ffd94d");
    starPath(38 * u, -1 * u, 9 * u, timeNow / 300);
    ctx.fillStyle = "#ffb03a"; ctx.fill();
    ctx.restore();
  }
  function drawWandIcon(x, y, u) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5);
    ctx.strokeStyle = "#8a5a38"; ctx.lineWidth = 7 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 30 * u); ctx.lineTo(0, -16 * u); ctx.stroke();
    starPath(0, -28 * u, 19 * u, timeNow / 700);
    ctx.fillStyle = "#ffd94d"; ctx.fill();
    ctx.strokeStyle = "#c97a12"; ctx.lineWidth = 2.4; ctx.stroke();
    circ(-5 * u, -30 * u, 2.6 * u, "#4a3421");
    circ(5 * u, -30 * u, 2.6 * u, "#4a3421");
    [-1, 1].forEach(function (side) {
      starPath(side * 24 * u, -8 * u + Math.sin(timeNow / 340 + side) * 4 * u, 7 * u, timeNow / 500);
      ctx.fillStyle = "#f58ac0"; ctx.fill();
    });
    ctx.restore();
  }

  // ================= GAME: weapons & projectiles =================
  function updateWeaponHud(){
    var w=weaponSpec(weapon), hud=document.getElementById("weaponHud");
    if(!hud)return;
    hud.textContent=w.icon+" "+w.name+(starT>0?" ★ "+Math.ceil(starT):"");
    document.getElementById("attackMain").textContent="攻撃 "+w.icon;
    document.getElementById("attackSub").textContent=w.role;
  }
  function switchWeapon(){/* loadout is locked until the next departure */}

  function nearestEnemy(maxDist, fromX, fromElev) {
    var best = null, bestD = maxDist;
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.state !== "alive" || e.layer !== layer) continue;
      if (e.type === "mole" && e.moleUp < 0.35) continue;
      var d = Math.hypot(e.x - fromX, (e.elev + e.hopY + 70) - fromElev);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }
  function fireWeapon(){
    if(gameState!=="playing"||hurtTimer>0||elevatorRide||climbing)return;
    var w=weaponSpec(weapon),u=unit(),mx=playerX+dir*62,me=jumpY+92*u;
    fireCd=w.cd;
    if(weapon==="hammer"){
      ring(playerX+dir*80,jumpY+60,"250,182,100",185);
      burst(mx-worldX,elevToScreenY(me));addShake(5);sfx("stomp");
      enemies.forEach(function(e){if(e.state==="alive"&&e.layer===layer&&Math.abs(e.elev+e.hopY-jumpY)<155&&(e.x-playerX)*dir>=-65&&(e.x-playerX)*dir<190)damageEnemy(e,w.dmg,"hammer",dir);});
      return;
    }
    var angles=weapon==="fan"?[-.23,0,.23]:[0];
    angles.forEach(function(a){shots.push({kind:weapon,x:mx,elev:me,vx:Math.cos(a)*dir*w.v,vy:Math.sin(a)*w.v+(weapon==="magic"?30:0),life:0,maxLife:weapon==="magic"?1.7:weapon==="boom"?1.0:weapon==="bow"?1.2:.95,layer:layer,target:weapon==="magic"?nearestEnemy(760,playerX,jumpY+110):null,damage:w.dmg,hitDone:{},pierce:weapon==="bow"?1:0});});
    ring(mx,me,weapon==="gun"?"255,200,90":"201,154,255",55);burst(mx-worldX,elevToScreenY(me));
    if(weapon==="gun"){extraVx-=dir*22;addShake(1.8);sfx("gun");}
    else if(weapon==="fire"){noiseHit(.18,750,160,.09);tone(260,.19,"triangle",.07,100);}
    else if(weapon==="ice"){tone(1450,.19,"sine",.07,2050);tone(2130,.15,"sine",.035);}
    else if(weapon==="bow"||weapon==="boom"||weapon==="fan"){noiseHit(.12,1800,400,.07);tone(weapon==="fan"?940:530,.14,"triangle",.06,730);}
    else sfx("magic");
    updateWeaponHud();
  }

  function explodeMagic(shot) {
    var u = unit();
    ring(shot.x, shot.elev, shot.kind==="fire"?"255,125,45":"230,180,255", 150);
    ring(shot.x, shot.elev, "255,150,210", 100);
    burst(shot.x - worldX, elevToScreenY(shot.elev));
    spawnConfetti(14, shot.x, elevToScreenY(shot.elev));
    addShake(5); addFlash("220,180,255", 0.22);
    sfx("boom");
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.state !== "alive" || e.layer !== shot.layer) continue;
      var d = Math.hypot(e.x - shot.x, (e.elev + e.hopY + 66 * u) - shot.elev);
      if (d < (shot.kind==="fire"?163:138)) damageEnemy(e, shot.damage||2, shot.kind, shot.vx >= 0 ? 1 : -1);
    }
  }
  function updateShots(dt) {
    var u = unit(), i, s, e;
    if (fireCd > 0) fireCd -= dt;
    if ((attackHeld || keyAttack) && fireCd <= 0) fireWeapon();
    for (i = shots.length - 1; i >= 0; i--) {
      s = shots[i]; s.life += dt;
      if(s.kind==="boom" && s.life>.43 && !s.returned){s.vx=-s.vx;s.returned=true;s.hitDone={};}
      if (s.kind === "magic") {
        if (!s.target || s.target.state !== "alive")
          s.target = nearestEnemy(700, s.x, s.elev);
        if (s.target) {
          var tx = s.target.x, te = s.target.elev + s.target.hopY + 70 * u;
          var dx = tx - s.x, dy = te - s.elev;
          var dist = Math.max(30, Math.hypot(dx, dy));
          var steer = 1500 * dt;
          s.vx += dx / dist * steer; s.vy += dy / dist * steer;
          var spd = Math.hypot(s.vx, s.vy), maxSpd = 640;
          if (spd > maxSpd) { s.vx *= maxSpd / spd; s.vy *= maxSpd / spd; }
        }
        if (Math.random() < dt * 46) {
          sparkles.push({ x: s.x - worldX, y: elevToScreenY(s.elev),
            vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 70,
            rot: Math.random() * 3, vr: 8, life: 0, maxLife: 0.42,
            size: (4 + Math.random() * 6) * u + 2,
            color: ["#e3c8ff", "#f58ac0", "#ffd94d", "#ffffff"][Math.floor(Math.random() * 4)] });
        }
      }
      s.x += s.vx * dt; s.elev += s.vy * dt;
      var dead = s.life > s.maxLife;
      // hit enemies
      if (!dead && s.layer === layer) {
        for (var j = 0; j < enemies.length; j++) {
          e = enemies[j];
          if (e.state !== "alive" || e.layer !== s.layer || (s.hitDone && s.hitDone[j])) continue;
          if (e.type === "mole" && e.moleUp < 0.35) continue;
          var halfW = (e.type === "tank" ? 86 : 60) * u + 14;
          if (Math.abs(e.x - s.x) < halfW &&
              s.elev > e.elev + e.hopY - 12 && s.elev < enemyTop(e) + 12) {
            if (s.kind === "magic" || s.kind==="fire") explodeMagic(s);
            else {
              burst(s.x - worldX, elevToScreenY(s.elev));
              ring(s.x, s.elev, "255,210,120", 58);
              if(s.kind==="ice"){e.freezeT=1.8;ring(e.x,e.elev+70,"110,220,255",70);}
              damageEnemy(e,s.damage||1,s.kind,s.vx>=0?1:-1);
              if(s.kind==="boom"||s.pierce>0){s.hitDone[j]=true;if(s.pierce>0)s.pierce--;continue;}
            }
            dead = true;
            break;
          }
        }
      }
      // hit terrain
      if (!dead) {
        var gh = terrainH(s.x, s.layer);
        if (gh !== null && s.elev < gh + 4 && s.vy <= 40) {
          if (s.kind === "magic" || s.kind==="fire") explodeMagic(s);
          else burst(s.x - worldX, elevToScreenY(s.elev));
          dead = true;
        }
      }
      if (dead) shots.splice(i, 1);
    }
    // enemy shots
    for (i = enemyShots.length - 1; i >= 0; i--) {
      s = enemyShots[i]; s.life += dt;
      s.x += s.vx * dt; s.elev += s.vy * dt;
      s.vy -= (s.ghost ? 60 : 300) * dt;
      var gone = s.life > 3.2;
      if (!gone && s.layer === layer && gameState === "playing" &&
          Math.abs(s.x - playerX) < 52 && s.elev > jumpY + 18 && s.elev < jumpY + 225 * u) {
        if (starT > 0 || invulnTimer > 0) {
          burst(s.x - worldX, elevToScreenY(s.elev));
        } else hurtPlayer(s.x - s.vx * 0.1);
        gone = true;
      }
      var egh = terrainH(s.x, s.layer);
      if (!gone && egh !== null && s.elev < egh + 4) {
        burst(s.x - worldX, elevToScreenY(s.elev));
        gone = true;
      }
      if (gone) enemyShots.splice(i, 1);
    }
    // popups + rings
    for (i = popups.length - 1; i >= 0; i--) {
      popups[i].life += dt;
      popups[i].elev += 56 * dt;
      if (popups[i].life > popups[i].maxLife) popups.splice(i, 1);
    }
    for (i = rings.length - 1; i >= 0; i--) {
      rings[i].life += dt;
      if (rings[i].life > rings[i].maxLife) rings.splice(i, 1);
    }
  }
  function drawShots() {
    var u = unit(), i, s;
    for (i = 0; i < shots.length; i++) {
      s = shots[i];
      if (s.layer !== layer) continue;
      var x = s.x - worldX, y = elevToScreenY(s.elev);
      if (x < -80 || x > W + 80) continue;
      if (s.kind === "gun") {
        var ang = Math.atan2(-s.vy, s.vx);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        var tg = ctx.createLinearGradient(-74, 0, 16, 0);
        tg.addColorStop(0, "rgba(255,190,80,0)");
        tg.addColorStop(1, "rgba(255,220,140,.95)");
        ctx.fillStyle = tg;
        ctx.fillRect(-74, -3.2, 90, 6.4);
        ell(10, 0, 15, 5.5, "#fff3b0");
        ell(16, 0, 8, 3.6, "#ffffff");
        ctx.restore();
      } else if(s.kind!=="magic"){
        var w=weaponSpec(s.kind), ang=Math.atan2(-s.vy,s.vx);ctx.save();ctx.translate(x,y);ctx.rotate(s.kind==="boom"?timeNow/85:ang);
        ctx.globalAlpha=.25;ell(-18*u,0,31*u,10*u,w.color);ctx.globalAlpha=1;
        if(s.kind==="bow")poly([[-24*u,-3*u],[10*u,-3*u],[22*u,0],[10*u,3*u],[-24*u,3*u]],w.color);
        else if(s.kind==="boom")poly([[-19*u,-16*u],[18*u,-7*u],[11*u,18*u],[1*u,5*u],[1*u,-1*u]],w.color);
        else if(s.kind==="ice")poly([[0,-16*u],[12*u,0],[0,16*u],[-12*u,0]],w.color);
        else if(s.kind==="fan")ell(0,0,13*u,7*u,w.color,.5);
        else{circ(0,0,17*u,w.color);circ(-4*u,-5*u,9*u,"#ffe8a2");}
        ctx.restore();
      } else {
        var pulse = 1 + Math.sin(timeNow / 70 + i * 2) * 0.22;
        var g = ctx.createRadialGradient(x, y, 2, x, y, 52 * u * pulse);
        g.addColorStop(0, "rgba(255,240,255,.95)");
        g.addColorStop(0.3, "rgba(220,160,255,.75)");
        g.addColorStop(0.65, "rgba(245,138,192,.35)");
        g.addColorStop(1, "rgba(245,138,192,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 52 * u * pulse, 0, 6.283); ctx.fill();
        starPath(x, y, 19 * u * pulse, timeNow / 260);
        ctx.fillStyle = "#ffffff"; ctx.fill();
        starPath(x, y, 12 * u * pulse, -timeNow / 200);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
      }
    }
    for (i = 0; i < enemyShots.length; i++) {
      s = enemyShots[i];
      if (s.layer !== layer) continue;
      var ex = s.x - worldX, ey = elevToScreenY(s.elev);
      if (ex < -60 || ex > W + 60) continue;
      if (s.ghost) {
        var gg2 = ctx.createRadialGradient(ex, ey, 2, ex, ey, 40 * u);
        gg2.addColorStop(0, "rgba(220,235,255,.9)"); gg2.addColorStop(1, "rgba(160,190,255,0)");
        ctx.fillStyle = gg2;
        ctx.beginPath(); ctx.arc(ex, ey, 40 * u, 0, 6.283); ctx.fill();
        circ(ex, ey, 13 * u, "#dbe8ff");
        circ(ex - 4 * u, ey - 3 * u, 2.6 * u, "#2c3468");
        circ(ex + 4 * u, ey - 3 * u, 2.6 * u, "#2c3468");
      } else {
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(timeNow / 160);
        circ(0, 0, 15 * u, "#e0643c");
        circ(-5 * u, -5 * u, 6 * u, "rgba(255,255,255,.5)");
        poly([[-15 * u, 0], [0, -15 * u], [0, 0]], "rgba(0,0,0,.14)");
        ctx.restore();
      }
    }
    // shockwave rings
    for (i = 0; i < rings.length; i++) {
      var r = rings[i];
      var t = r.life / r.maxLife;
      var rx = r.x - worldX, ry = elevToScreenY(r.elev);
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.strokeStyle = "rgba(" + r.color + ",1)";
      ctx.lineWidth = (1 - t) * 9 + 2;
      ctx.beginPath(); ctx.arc(rx, ry, 8 + easeInOut(t) * r.maxR, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = (1 - t) * 0.4;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rx, ry, 4 + easeInOut(t) * r.maxR * 0.66, 0, 6.283); ctx.stroke();
      ctx.restore();
    }
    // floating popups
    for (i = 0; i < popups.length; i++) {
      var pp = popups[i];
      var px = pp.x - worldX, py = elevToScreenY(pp.elev);
      var pt2 = pp.life / pp.maxLife;
      var scale = pp.big ? (pt2 < 0.18 ? 0.6 + pt2 / 0.18 * 0.55 : 1.15 - pt2 * 0.15) : 1;
      ctx.save();
      ctx.translate(px, py); ctx.scale(scale, scale);
      ctx.globalAlpha = pt2 > 0.7 ? 1 - (pt2 - 0.7) / 0.3 : 1;
      ctx.font = "800 " + Math.round((pp.big ? 34 : 23) * Math.max(u, 0.62)) +
                 "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 6; ctx.strokeStyle = "rgba(74,52,33,.85)"; ctx.lineJoin = "round";
      ctx.strokeText(pp.text, 0, 0);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, 0, 0);
      ctx.restore();
    }
  }
  function collectPickups() {
    if (gameState !== "playing") return;
    var u = unit();
    for (var i = 0; i < pickupsLive.length; i++) {
      var pk = pickupsLive[i];
      if (pk.taken || pk.layer !== layer || (pk.kind==="heart"&&lives>=3)) continue;
      if (Math.abs(pk.x - playerX) > 74) continue;
      var gh = groundHAt(pk.x, pk.layer);
      var pkElev = (gh === null ? 0 : gh) + 104;
      if (Math.abs(pkElev - (jumpY + 110 * u)) > 128) continue;
      pk.taken = true;
      burst(pk.x - worldX, elevToScreenY(pkElev));
      ring(pk.x, pkElev, "255,230,160", 120);
      spawnConfetti(26, pk.x, elevToScreenY(pkElev));
      if(pk.kind==="star"){starT=7;popup(pk.x,pkElev+110,"スター！無敵ダッシュ","#ffd94d",true);}
      else{lives=Math.min(3,lives+1);updateLifeHud();popup(pk.x,pkElev+110,"ライフ +1 ♥","#ff9d9f",true);}
      addFlash("255,240,190", 0.25);
      sfx("pickup");
      updateWeaponHud();
    }
  }

  // ================= GAME: companion =================
  // One companion at a time. They help *sometimes* (long cooldowns,
  // 1 damage) and otherwise follow, beg ("ちょうだい"), spin or sleep,
  // so they never clear the stage for you.
  function resetCompanion() {
    if (!companionId) { comp = null; return; }
    comp = {
      id: companionId, roleId:petSpec(companionId).base||companionId, x: playerX - 110, elev: 0, vx: 0, vy: 0,
      dir: 1, mode: "follow", t: 0, idleT: 2.5 + Math.random() * 3,
      assistCd: 3.5, target: null, coinTarget: null, hitDone: {},
      phase: Math.random() * 6.28, spinA: 0, zzzT: 0
    };
  }
  function compGroundElev() {
    var gh = groundHAt(comp.x, layer);
    return gh === null ? jumpY : gh;
  }
  function compSay(text, color) {
    popup(comp.x, comp.elev + 185, text, color || "#ffffff");
  }
  function updateCompanion(dt) {
    if (!comp || gameState === "home") return;
    var u = unit();
    comp.phase += dt * 6;
    if (comp.assistCd > 0) comp.assistCd -= dt;
    var followX = elevatorRide ? playerX + 44 : playerX - dir * 104;
    var isPonzu = comp.roleId === "ponzu";
    var followElev = elevatorRide ? jumpY + (isPonzu ? 56 : 0)
                     : isPonzu ? jumpY + 168 + Math.sin(timeNow / 380) * 26
                              : compGroundElev();

    if (comp.mode === "follow") {
      comp.idleT -= dt;
      // spring toward the follow point
      var dx = followX - comp.x;
      comp.vx += dx * dt * 7;
      comp.vx *= Math.max(0, 1 - dt * 4.2);
      comp.x += comp.vx * dt;
      if (Math.abs(comp.vx) > 24) comp.dir = comp.vx > 0 ? 1 : -1;
      else comp.dir = dir;
      if (isPonzu) {
        comp.elev += (followElev - comp.elev) * Math.min(1, dt * 3.4);
      } else {
        var ge = compGroundElev();
        if (comp.elev > ge + 4) { comp.vy -= 1500 * dt; comp.elev += comp.vy * dt; if (comp.elev < ge) { comp.elev = ge; comp.vy = 0; } }
        else { comp.elev = ge; comp.vy = 0; }
        // hop after the hero over holes / up steps
        if (Math.abs(playerX - comp.x) > 300 && comp.elev <= ge + 2) comp.vy = 560;
        if (Math.abs(playerX - comp.x) > 760 || Math.abs(jumpY - comp.elev) > 420) {
          comp.x = followX; comp.elev = followElev; // catch up (off-screen teleport)
        }
      }
      // decide: assist sometimes, idle antics sometimes
      if (gameState === "playing" && !elevatorRide) {
        if (comp.assistCd <= 0 && comp.idleT <= 0) {
          var acted = compTryAssist();
          if (!acted) compStartIdle();
        } else if (comp.idleT <= 0) {
          if (Math.random() < 0.55) compStartIdle();
          else comp.idleT = 2 + Math.random() * 3;
        }
      }
    } else if (comp.mode === "beg" || comp.mode === "spin" || comp.mode === "sleep") {
      comp.t -= dt;
      comp.x += (followX - comp.x) * Math.min(1, dt * 1.6);
      if (!isPonzu) comp.elev = compGroundElev();
      else comp.elev += ((jumpY + 120) - comp.elev) * Math.min(1, dt * 2);
      if (comp.mode === "spin") comp.spinA += dt * 11;
      if (comp.mode === "sleep") {
        comp.zzzT -= dt;
        if (comp.zzzT <= 0) { comp.zzzT = 0.85; compSay("Zzz…", "#c9d4f2"); }
      }
      if (comp.t <= 0) {
        comp.mode = "follow"; comp.spinA = 0;
        comp.idleT = 3.5 + Math.random() * 4;
      }
    } else if (comp.mode === "attack") {
      // arare: dash-bite / nonchan: cartwheel through the target
      comp.t -= dt;
      var tgt = comp.target;
      var speedC = comp.roleId === "nonchan" ? 560 : 720;
      comp.x += comp.dir * speedC * dt;
      if (comp.roleId === "nonchan") comp.spinA -= comp.dir * dt * 13;
      if (!isPonzu) {
        var ge2 = compGroundElev();
        comp.elev += (ge2 - comp.elev) * Math.min(1, dt * 10);
      }
      if (Math.random() < dt * 30) {
        sparkles.push({ x: comp.x - worldX, y: elevToScreenY(comp.elev + 60 * u),
          vx: -comp.dir * 90, vy: 40, rot: Math.random() * 3, vr: 9,
          life: 0, maxLife: 0.4, size: 6 * u + 2,
          color: comp.roleId === "nonchan" ? "#a8e6d4" : "#ffffff" });
      }
      // hit enemies we pass through (once each per action)
      for (var i = 0; i < enemies.length; i++) {
        var e = enemies[i];
        if (e.state !== "alive" || e.layer !== layer || comp.hitDone[i]) continue;
        if (Math.abs(e.x - comp.x) < 72 &&
            comp.elev + 130 * u > e.elev + e.hopY &&
            comp.elev < enemyTop(e)) {
          comp.hitDone[i] = true;
          damageEnemy(e, 1, "companion", comp.dir);
          ring(e.x, e.elev + e.hopY + 70 * u, "255,220,160", 80);
          if (comp.roleId === "arare") compSay("ワン！", "#ffe9bd");
        }
      }
      if (comp.t <= 0 || (tgt && tgt.state !== "alive" && comp.roleId === "arare")) {
        comp.mode = "follow"; comp.spinA = 0;
        comp.assistCd = 6.5 + Math.random() * 3.5;
        comp.idleT = 3 + Math.random() * 3;
      }
    } else if (comp.mode === "dance") {
      // koharu: dance, then a musical shockwave
      comp.t -= dt;
      comp.x += (followX - comp.x) * Math.min(1, dt * 3);
      comp.elev = compGroundElev();
      if (Math.random() < dt * 9) {
        sparkles.push({ x: comp.x - worldX + (Math.random() - 0.5) * 90,
          y: elevToScreenY(comp.elev + 150 * u),
          vx: (Math.random() - 0.5) * 60, vy: -120 - Math.random() * 70,
          rot: 0, vr: 3, life: 0, maxLife: 0.8, size: 8 * u + 3,
          color: ["#f58ac0", "#ffd94d", "#c99aff", "#7ae0d4"][Math.floor(Math.random() * 4)] });
      }
      if (!comp.hitDone.fired && comp.t < 0.55) {
        comp.hitDone.fired = true;
        ring(comp.x, comp.elev + 90 * u, "245,138,192", 300);
        ring(comp.x, comp.elev + 90 * u, "255,217,77", 210);
        compSay("♪ らんらん ♪", "#ffd4e6");
        sfx("magic");
        var hitAny = false;
        for (var j = 0; j < enemies.length; j++) {
          var e2 = enemies[j];
          if (e2.state !== "alive" || e2.layer !== layer) continue;
          if (Math.abs(e2.x - comp.x) < 305 &&
              Math.abs((e2.elev + e2.hopY) - comp.elev) < 230) {
            damageEnemy(e2, 1, "companion", e2.x >= comp.x ? 1 : -1);
            hitAny = true;
          }
        }
        if (hitAny) addShake(3);
      }
      if (comp.t <= 0) {
        comp.mode = "follow";
        comp.assistCd = 8 + Math.random() * 4;
        comp.idleT = 3 + Math.random() * 3;
      }
    } else if (comp.mode === "fetch") {
      // ponzu: fly to a coin, grab it, bring the sparkle back
      comp.t -= dt;
      var ct = comp.coinTarget;
      if (!ct || coinsCollected[ct.idx]) {
        comp.mode = "follow";
        comp.assistCd = 4.5 + Math.random() * 3;
        comp.idleT = 2.5 + Math.random() * 3;
      } else {
        var pos = coinPos(ct.idx);
        var coinElev = feetBaseY() - pos.y;
        var ddx = ct.wx - comp.x, ddy = coinElev - comp.elev;
        var dist = Math.max(24, Math.hypot(ddx, ddy));
        var spd = 620;
        comp.vx = ddx / dist * spd;
        comp.x += comp.vx * dt;
        comp.elev += ddy / dist * spd * dt;
        comp.dir = comp.vx >= 0 ? 1 : -1;
        if (Math.random() < dt * 26) {
          sparkles.push({ x: comp.x - worldX, y: elevToScreenY(comp.elev + 40 * u),
            vx: -comp.dir * 70, vy: 30, rot: Math.random() * 3, vr: 8,
            life: 0, maxLife: 0.38, size: 5 * u + 2, color: "#ffe9a8" });
        }
        if (dist < 56) {
          coinsCollected[ct.idx] = true;
          coinTotal++; walletCoins++; saveProgress();
          coinCountEl.textContent = "× " + coinTotal;
          burst(pos.x, pos.y);
          compSay("とったよ！★", "#ffe9a8");
          sfx("coin");
          comp.mode = "follow";
          comp.assistCd = 5 + Math.random() * 3.5;
          comp.idleT = 2.5 + Math.random() * 3;
        } else if (comp.t <= 0) {
          comp.mode = "follow";
          comp.assistCd = 4 + Math.random() * 3;
          comp.idleT = 2 + Math.random() * 3;
        }
      }
    }
  }
  function compStartIdle() {
    var r = Math.random();
    if (r < 0.38) {
      comp.mode = "beg"; comp.t = 1.7;
      compSay("ちょうだい ちょうだい！", "#ffd4e6");
      sfx("pickup");
    } else if (r < 0.68) {
      comp.mode = "spin"; comp.t = 1.15; comp.spinA = 0;
      compSay("くるくる〜♪", "#c9f2e4");
      tone(760, 0.3, "sine", 0.045, 1240);
    } else {
      comp.mode = "sleep"; comp.t = 2.6; comp.zzzT = 0.1;
      compSay("ねむねむ…", "#c9d4f2");
    }
  }
  function compTryAssist() {
    var u = unit();
    if (comp.roleId === "ponzu") {
      // nearest visible uncollected coin on this layer
      var best = null, bestD = 980;
      var nearIdx = Math.round((playerX - 240) / COIN_SPACING);
      for (var ci = nearIdx - 2; ci <= nearIdx + 3; ci++) {
        if (ci < 1 || coinsCollected[ci]) continue;
        var wx = ci * COIN_SPACING + 240;
        if (wx > goalX() - 160 || coinLayerAt(wx) !== layer) continue;
        var d = Math.abs(wx - comp.x);
        if (d < bestD) { bestD = d; best = { idx: ci, wx: wx }; }
      }
      if (!best) return false;
      comp.coinTarget = best;
      comp.mode = "fetch"; comp.t = 3.2;
      compSay("コインみっけ！", "#ffe9a8");
      return true;
    }
    var range = comp.roleId === "koharu" ? 330 : 560;
    var tgt = nearestEnemy(range, comp.x, comp.elev + 80);
    if (!tgt) return false;
    // sometimes they just watch / beg instead of helping
    if (Math.random() < 0.3) { compStartIdle(); return true; }
    comp.target = tgt;
    comp.hitDone = {};
    comp.dir = tgt.x >= comp.x ? 1 : -1;
    if (comp.roleId === "koharu") {
      comp.mode = "dance"; comp.t = 1.65;
      compSay("おどるよ〜♪", "#ffd4e6");
      [784, 880, 1047, 880].forEach(function (f, i) {
        tone(f, 0.22, "triangle", 0.05, null, i * 0.16);
      });
    } else {
      comp.mode = "attack";
      comp.t = comp.roleId === "nonchan" ? 0.95 : 0.72;
      comp.spinA = 0;
      if (comp.roleId === "arare") { compSay("まかせて！ワン！", "#ffe9bd"); sfx("pop"); }
      else { compSay("側転いくよ！", "#c9f2e4"); noiseHit(0.4, 900, 2400, 0.05, 0, 1.5); }
    }
    return true;
  }
  function drawCompanion(p) {
    if (!comp || gameState === "home") return;
    var u = unit();
    var x = comp.x - worldX;
    if (x < -180 || x > W + 180) return;
    var baseY = elevToScreenY(comp.elev) - heroDepth * 26 * u;
    var compDepthScale = 1 - heroDepth * 0.36;
    var groundGh = groundHAt(comp.x, layer);
    var shadowY = elevToScreenY(groundGh === null ? comp.elev : groundGh);
    var airGap = clamp((shadowY - baseY) / 220, 0, 1);
    softShadow(x + 6 * u, shadowY + 6 * u, 46 * u * (1 - airGap * 0.45), 10 * u, 0.3 - airGap * 0.16);
    ctx.save();
    ctx.globalAlpha *= 1 - heroDepth * 0.28;
    ctx.translate(x, baseY);
    ctx.scale((comp.dir >= 0 ? 1 : -1) * compDepthScale, compDepthScale);
    if (comp.mode === "spin") ctx.rotate(Math.sin(comp.spinA) * 0.9);
    if (comp.mode === "attack" && comp.roleId === "nonchan") {
      ctx.translate(0, -62 * u); ctx.rotate(comp.spinA); ctx.translate(0, 62 * u);
    }
    var cu = Math.max(u, 0.58);
    var im=petImages[comp.id];
    if(im&&im.complete&&im.naturalWidth){
      var h=(comp.id==="rabbit"?142:comp.id==="owl"?115:120)*cu, ww=h*im.naturalWidth/im.naturalHeight;
      var bob=comp.mode==="sleep"?0:Math.abs(Math.sin(comp.phase*1.5))*5*cu;
      ctx.drawImage(im,-ww/2,-h-bob,ww,h);
    } else if (comp.roleId === "arare") drawDog(p, cu, true);
    else if (comp.roleId === "ponzu") drawDog(p, cu, false);
    else if (comp.roleId === "koharu") drawGirl(p, cu, true);
    else drawGirl(p, cu, false);
    ctx.restore();
    // name tag (hidden once inside the elevator)
    if (heroDepth > 0.4) return;
    var names = { arare: "あられ", ponzu: "ぽんず", koharu: "こはる", nonchan: "のんちゃん" };
    ctx.font = "800 " + Math.round(15 * Math.max(u, 0.62) + 3) + "px 'M PLUS Rounded 1c', sans-serif";
    ctx.textAlign = "center";
    var tagY = baseY - (comp.roleId === "ponzu" ? 118 : 178) * Math.max(u, 0.58);
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(74,52,33,.65)"; ctx.lineJoin = "round";
    ctx.strokeText((petSpec(comp.id)||{}).name||names[comp.id], x, tagY);
    ctx.fillStyle = "#fff8ea";
    ctx.fillText((petSpec(comp.id)||{}).name||names[comp.id], x, tagY);
    if (comp.mode === "beg") {
      ctx.save(); ctx.globalAlpha = 0.9;
      var hy = tagY - 26 + Math.sin(timeNow / 220) * 5;
      ctx.fillStyle = "#ff8fab";
      ctx.beginPath();
      ctx.moveTo(x, hy + 12);
      ctx.bezierCurveTo(x - 16, hy - 2, x - 8, hy - 16, x, hy - 6);
      ctx.bezierCurveTo(x + 8, hy - 16, x + 16, hy - 2, x, hy + 12);
      ctx.fill();
      ctx.restore();
    }
  }
  function drawDog(p, u, isArare) {
    // arare: fluffy white Pomebichon, upright ears. ponzu: smaller
    // Chihuahua-Maltese, floppy ears, paper wings (he flies).
    var sleeping = comp.mode === "sleep";
    var begging = comp.mode === "beg";
    var running = comp.mode === "attack" || Math.abs(comp.vx) > 130;
    var bob = sleeping ? Math.sin(timeNow / 900) * 2 * u
            : begging ? Math.abs(Math.sin(timeNow / 180)) * 9 * u
            : running ? Math.abs(Math.sin(comp.phase * 1.7)) * 7 * u
            : Math.abs(Math.sin(comp.phase)) * 3.5 * u;
    var sc = isArare ? 1 : 0.84;
    ctx.save();
    ctx.scale(sc, sc);
    ctx.translate(0, -bob);
    if (sleeping) ctx.scale(1.12, 0.72);
    if (begging) { ctx.translate(-6 * u, -16 * u); ctx.rotate(-0.42); }
    var cream = "#fffaf0", shadeC = "#f0ddc4", pink = "#ffb8c8";
    // tail (curled fluffy for arare, wagging plume for ponzu)
    var wag = Math.sin(timeNow / (running || begging ? 90 : 240)) * 0.35;
    ctx.save(); ctx.translate(-40 * u, -52 * u); ctx.rotate(-0.7 + wag);
    ell(-12 * u, -14 * u, 20 * u, 13 * u, cream, -0.7);
    ell(-20 * u, -26 * u, 14 * u, 10 * u, shadeC, -0.7);
    ctx.restore();
    // legs
    var step = running ? Math.sin(comp.phase * 1.9) * 17 * u
             : begging ? 0 : Math.sin(comp.phase) * 8 * u;
    if (begging) {
      // front paws up, begging
      var pawBob = Math.sin(timeNow / 150) * 7 * u;
      ell(38 * u, -72 * u + pawBob, 10 * u, 17 * u, cream, 0.5);
      ell(24 * u, -80 * u - pawBob, 10 * u, 17 * u, shadeC, 0.7);
      circ(44 * u, -86 * u + pawBob, 8 * u, pink);
      circ(30 * u, -94 * u - pawBob, 8 * u, pink);
      ell(-16 * u, -8 * u, 17 * u, 9 * u, shadeC);
      ell(8 * u, -8 * u, 17 * u, 9 * u, cream);
    } else if (sleeping) {
      ell(-26 * u, -7 * u, 18 * u, 8 * u, shadeC);
      ell(24 * u, -7 * u, 18 * u, 8 * u, cream);
    } else {
      ell(-26 * u + step, -10 * u, 11 * u, 15 * u, shadeC, 0.2);
      ell(-8 * u - step, -10 * u, 11 * u, 15 * u, cream, -0.2);
      ell(20 * u - step, -10 * u, 11 * u, 15 * u, shadeC, -0.2);
      ell(36 * u + step, -10 * u, 11 * u, 15 * u, cream, 0.2);
    }
    // fluffy body: overlapping paper puffs
    var puffs = [[-30, -44, 27], [-8, -54, 31], [16, -52, 30], [34, -42, 24], [0, -34, 30]];
    for (var i = 0; i < puffs.length; i++) {
      circ(puffs[i][0] * u + 3, puffs[i][1] * u + 5, puffs[i][2] * u, shadeC);
      circ(puffs[i][0] * u, puffs[i][1] * u, puffs[i][2] * u, cream);
    }
    // bandana / collar
    poly([[22 * u, -58 * u], [48 * u, -50 * u], [34 * u, -30 * u]],
         isArare ? "#4a9ad6" : "#e8407a");
    circ(38 * u, -46 * u, 5.5 * u, "#ffd94d");
    // head
    var hx = 46 * u, hy = -78 * u;
    if (!isArare) {
      // ponzu's paper wings, flapping
      var flap = Math.sin(timeNow / 80) * 0.65;
      [-1, 1].forEach(function (side) {
        ctx.save(); ctx.translate(-6 * u, -72 * u);
        ctx.scale(side, 1); ctx.rotate(-0.5 - flap * side * 0.4);
        poly([[0, 0], [-52 * u, -30 * u], [-60 * u, -4 * u], [-38 * u, -8 * u], [-42 * u, 12 * u], [-14 * u, 8 * u]],
             "rgba(205,235,250,.92)", "rgba(110,170,210,.6)");
        ctx.restore();
      });
    }
    if (isArare) {
      // upright triangular ears
      poly([[hx - 26 * u, hy - 18 * u], [hx - 30 * u, hy - 52 * u], [hx - 4 * u, hy - 32 * u]], cream, p.outline);
      poly([[hx - 23 * u, hy - 26 * u], [hx - 25 * u, hy - 44 * u], [hx - 10 * u, hy - 31 * u]], pink);
      poly([[hx + 8 * u, hy - 32 * u], [hx + 24 * u, hy - 54 * u], [hx + 30 * u, hy - 16 * u]], cream, p.outline);
      poly([[hx + 15 * u, hy - 31 * u], [hx + 23 * u, hy - 45 * u], [hx + 25 * u, hy - 24 * u]], pink);
    } else {
      // floppy ears
      var flop = Math.sin(timeNow / 300) * 4 * u;
      ell(hx - 27 * u, hy - 2 * u + flop, 13 * u, 27 * u, "#f5e2c8", 0.35);
      ell(hx + 27 * u, hy - 2 * u - flop, 13 * u, 27 * u, "#f5e2c8", -0.35);
      ell(hx - 27 * u, hy + 8 * u + flop, 8 * u, 17 * u, pink, 0.35);
      ell(hx + 27 * u, hy + 8 * u - flop, 8 * u, 17 * u, pink, -0.35);
    }
    circ(hx + 3, hy + 4, 31 * u, shadeC);
    circ(hx, hy, 31 * u, cream);
    circ(hx - 12 * u, hy - 20 * u, 15 * u, cream);
    circ(hx + 13 * u, hy - 21 * u, 14 * u, cream);
    // muzzle + nose + tongue
    ell(hx + 17 * u, hy + 10 * u, 17 * u, 12 * u, "#fff2e2");
    ell(hx + 29 * u, hy + 4 * u, 7.5 * u, 5.5 * u, "#4a3421");
    circ(hx + 26 * u, hy + 2 * u, 2.2 * u, "#ffffff");
    if (running || begging) {
      ell(hx + 22 * u, hy + 20 * u, 8 * u, 11 * u, "#ff8fab", 0.25);
      ctx.strokeStyle = "rgba(190,80,110,.6)"; ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.moveTo(hx + 22 * u, hy + 12 * u); ctx.lineTo(hx + 24 * u, hy + 28 * u); ctx.stroke();
    } else {
      ctx.strokeStyle = "#a06a5a"; ctx.lineWidth = 3 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(hx + 18 * u, hy + 10 * u, 8 * u, Math.PI * 0.1, Math.PI * 0.75); ctx.stroke();
    }
    // eyes
    if (sleeping) {
      ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3.6 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(hx - 4 * u, hy - 6 * u, 7 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx + 18 * u, hy - 6 * u, 7 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    } else {
      var blink = (timeNow / 1000 + comp.phase) % 3.4 > 3.28;
      if (blink) {
        ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3.6 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(hx - 11 * u, hy - 6 * u); ctx.lineTo(hx + 3 * u, hy - 6 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx + 11 * u, hy - 6 * u); ctx.lineTo(hx + 25 * u, hy - 6 * u); ctx.stroke();
      } else {
        ell(hx - 4 * u, hy - 6 * u, 6.5 * u, 8.5 * u, "#33241a");
        ell(hx + 18 * u, hy - 6 * u, 6.5 * u, 8.5 * u, "#33241a");
        circ(hx - 2 * u, hy - 9 * u, 2.4 * u, "#ffffff");
        circ(hx + 20 * u, hy - 9 * u, 2.4 * u, "#ffffff");
      }
    }
    ctx.save(); ctx.globalAlpha = 0.5;
    ell(hx - 18 * u, hy + 8 * u, 9 * u, 6 * u, "#ffb8c8");
    ell(hx + 27 * u, hy + 13 * u, 7 * u, 5 * u, "#ffb8c8");
    ctx.restore();
    ctx.restore();
  }
  function drawGirl(p, u, isKoharu) {
    // koharu: brown twin-tails + pink dress, dances.
    // nonchan: black ponytail + mint outfit, cartwheels.
    var sleeping = comp.mode === "sleep";
    var begging = comp.mode === "beg";
    var dancing = comp.mode === "dance";
    var cartwheel = comp.mode === "attack" && !isKoharu;
    var running = Math.abs(comp.vx) > 130 || cartwheel;
    var bob = sleeping ? Math.sin(timeNow / 900) * 2 * u
            : dancing ? Math.abs(Math.sin(timeNow / 190)) * 13 * u
            : begging ? Math.abs(Math.sin(timeNow / 200)) * 8 * u
            : running ? Math.abs(Math.sin(comp.phase * 1.6)) * 6 * u
            : Math.abs(Math.sin(comp.phase)) * 3 * u;
    var sway = dancing ? Math.sin(timeNow / 240) * 0.16
             : begging ? Math.sin(timeNow / 260) * 0.07 : 0;
    ctx.save();
    ctx.translate(0, -bob);
    ctx.rotate(sway);
    if (sleeping) { ctx.translate(6 * u, 4 * u); ctx.rotate(0.5); ctx.scale(1.05, 0.8); }
    var skin = "#ffe3c8", skinShade = "#f5cba4";
    var hair = isKoharu ? "#7a4a2e" : "#33303e";
    var hairLight = isKoharu ? "#9a6540" : "#4c4860";
    var dress = isKoharu ? "#ff8fab" : "#4fc4a8";
    var dressShade = isKoharu ? "#e86a90" : "#38a488";
    var accent = isKoharu ? "#ffd94d" : "#ff8a5c";
    // legs + shoes
    var step = dancing ? Math.sin(timeNow / 190) * 15 * u
             : running && !cartwheel ? Math.sin(comp.phase * 1.8) * 17 * u
             : Math.sin(comp.phase) * 7 * u;
    if (cartwheel) {
      // limbs spread like a star while rotating
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (limb, li) {
        var isArm = li < 2;
        ctx.strokeStyle = isArm ? skin : skinShade;
        ctx.lineWidth = 11 * u; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, isArm ? -96 * u : -58 * u);
        ctx.lineTo(limb[0] * 46 * u, (isArm ? -96 : -58) * u + limb[1] * 42 * u);
        ctx.stroke();
        circ(limb[0] * 48 * u, (isArm ? -96 : -58) * u + limb[1] * 44 * u,
             isArm ? 8 * u : 10 * u, isArm ? skin : accent);
      });
    } else if (sleeping) {
      ell(-20 * u, -7 * u, 17 * u, 8 * u, accent);
      ell(18 * u, -7 * u, 17 * u, 8 * u, accent);
    } else {
      ctx.strokeStyle = skinShade; ctx.lineWidth = 12 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-9 * u, -52 * u); ctx.lineTo(-11 * u + step, -12 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9 * u, -52 * u); ctx.lineTo(11 * u - step, -12 * u); ctx.stroke();
      ell(-11 * u + step + 5 * u, -8 * u, 13 * u, 8 * u, accent);
      ell(11 * u - step + 5 * u, -8 * u, 13 * u, 8 * u, accent);
      circ(-11 * u + step + 12 * u, -12 * u, 4.5 * u, "#ffffff");
      circ(11 * u - step + 12 * u, -12 * u, 4.5 * u, "#ffffff");
    }
    // dress / outfit (flares when dancing or spinning)
    var flare = dancing || comp.mode === "spin" ? 20 * u : 0;
    poly([[-17 * u, -104 * u], [17 * u, -104 * u],
          [34 * u + flare, -48 * u], [-34 * u - flare, -48 * u]], dress, p.outline);
    poly([[0, -104 * u], [17 * u, -104 * u], [34 * u + flare, -48 * u], [0, -48 * u]], dressShade);
    // scalloped hem + polka dots
    for (var hd = 0; hd < 5; hd++) {
      var hx2 = -28 * u - flare * 0.8 + hd * (14 * u + flare * 0.4);
      circ(hx2, -48 * u, 8 * u, hd % 2 ? "#ffffff" : accent);
    }
    circ(-12 * u, -82 * u, 5 * u, "rgba(255,255,255,.75)");
    circ(13 * u, -70 * u, 5 * u, "rgba(255,255,255,.75)");
    circ(0, -94 * u, 5 * u, "rgba(255,255,255,.75)");
    // collar + ribbon
    poly([[-15 * u, -106 * u], [0, -92 * u], [15 * u, -106 * u], [8 * u, -112 * u], [-8 * u, -112 * u]], "#ffffff");
    poly([[0, -100 * u], [-15 * u, -108 * u], [-13 * u, -92 * u]], accent);
    poly([[0, -100 * u], [15 * u, -108 * u], [13 * u, -92 * u]], accent);
    circ(0, -100 * u, 5.5 * u, accent);
    // arms
    if (!cartwheel) {
      ctx.strokeStyle = skin; ctx.lineWidth = 11 * u; ctx.lineCap = "round";
      var armSwing = Math.sin(comp.phase * 1.6) * 12 * u;
      if (dancing) {
        var wave = Math.sin(timeNow / 170) * 13 * u;
        ctx.beginPath(); ctx.moveTo(-15 * u, -98 * u);
        ctx.quadraticCurveTo(-40 * u, -122 * u, -34 * u, -148 * u + wave); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(15 * u, -98 * u);
        ctx.quadraticCurveTo(40 * u, -122 * u, 34 * u, -148 * u - wave); ctx.stroke();
        circ(-34 * u, -150 * u + wave, 8 * u, skin);
        circ(34 * u, -150 * u - wave, 8 * u, skin);
        starPath(-44 * u, -158 * u + wave, 9 * u, timeNow / 400);
        ctx.fillStyle = "#ffd94d"; ctx.fill();
        starPath(44 * u, -158 * u - wave, 9 * u, -timeNow / 400);
        ctx.fillStyle = "#f58ac0"; ctx.fill();
      } else if (begging) {
        var paw = Math.sin(timeNow / 160) * 8 * u;
        ctx.beginPath(); ctx.moveTo(-14 * u, -96 * u);
        ctx.quadraticCurveTo(-30 * u, -116 * u, -20 * u, -134 * u + paw); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14 * u, -96 * u);
        ctx.quadraticCurveTo(30 * u, -116 * u, 20 * u, -134 * u - paw); ctx.stroke();
        circ(-20 * u, -136 * u + paw, 8.5 * u, skin);
        circ(20 * u, -136 * u - paw, 8.5 * u, skin);
      } else if (sleeping) {
        ctx.beginPath(); ctx.moveTo(-14 * u, -94 * u); ctx.lineTo(-26 * u, -66 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14 * u, -94 * u); ctx.lineTo(26 * u, -66 * u); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-15 * u, -98 * u);
        ctx.quadraticCurveTo(-32 * u, -82 * u, -28 * u + armSwing, -60 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(15 * u, -98 * u);
        ctx.quadraticCurveTo(32 * u, -82 * u, 28 * u - armSwing, -60 * u); ctx.stroke();
        circ(-28 * u + armSwing, -58 * u, 8 * u, skin);
        circ(28 * u - armSwing, -58 * u, 8 * u, skin);
      }
      // puff sleeves
      circ(-17 * u, -100 * u, 12 * u, dress);
      circ(17 * u, -100 * u, 12 * u, dressShade);
    }
    // head + hair
    var hy = -134 * u;
    if (isKoharu) {
      // twin-tails bouncing
      [-1, 1].forEach(function (side) {
        var bounce = Math.sin(timeNow / (dancing ? 190 : 420) + side) * (dancing ? 9 : 4) * u;
        ctx.save(); ctx.translate(side * 27 * u, hy - 12 * u);
        ctx.rotate(side * (0.32 + bounce * 0.008));
        ell(side * 8 * u, 34 * u + bounce * 0.4, 15 * u, 38 * u, hair, side * 0.16);
        ell(side * 4 * u, 26 * u + bounce * 0.4, 9 * u, 28 * u, hairLight, side * 0.16);
        circ(0, 0, 10 * u, "#ff5a7a");
        starPath(0, 0, 7 * u); ctx.fillStyle = "#ffd94d"; ctx.fill();
        ctx.restore();
      });
    } else {
      // high ponytail swinging
      var swing = Math.sin(timeNow / (cartwheel ? 150 : 460)) * (cartwheel ? 16 : 7) * u;
      ctx.save(); ctx.translate(-6 * u, hy - 28 * u); ctx.rotate(0.5 + swing * 0.01);
      ell(-16 * u, 36 * u, 14 * u, 42 * u, hair, 0.3);
      ell(-11 * u, 28 * u, 8 * u, 30 * u, hairLight, 0.3);
      ctx.restore();
      circ(-6 * u, hy - 29 * u, 9 * u, "#ff8a5c");
      starPath(-6 * u, hy - 29 * u, 6.5 * u); ctx.fillStyle = "#ffd94d"; ctx.fill();
    }
    circ(3, hy + 4, 30 * u, skinShade);
    circ(0, hy, 30 * u, skin);
    // fringe
    ctx.beginPath();
    ctx.arc(0, hy - 4 * u, 30 * u, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(16 * u, hy - 16 * u, 8 * u, hy - 8 * u);
    ctx.quadraticCurveTo(0, hy - 18 * u, -8 * u, hy - 8 * u);
    ctx.quadraticCurveTo(-16 * u, hy - 16 * u, -30 * u, hy - 4 * u);
    ctx.closePath();
    ctx.fillStyle = hair; ctx.fill();
    ell(-14 * u, hy - 22 * u, 13 * u, 8 * u, hairLight, -0.4);
    if (!isKoharu) { // side hair strands
      ell(-28 * u, hy + 12 * u, 8 * u, 20 * u, hair, 0.12);
      ell(28 * u, hy + 12 * u, 8 * u, 20 * u, hair, -0.12);
    }
    // face
    if (sleeping) {
      ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3.4 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-11 * u, hy + 2 * u, 6.5 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(11 * u, hy + 2 * u, 6.5 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ell(0, hy + 14 * u, 5 * u, 6.5 * u, "#e88aa0");
    } else {
      var blink = (timeNow / 1000 + comp.phase * 0.7) % 3.1 > 2.98;
      if (blink || dancing) {
        ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 3.8 * u; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(-11 * u, hy + (dancing ? 4 : 0) * u, 6.5 * u,
                                dancing ? Math.PI * 1.1 : Math.PI * 0.1,
                                dancing ? Math.PI * 1.9 : Math.PI * 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(11 * u, hy + (dancing ? 4 : 0) * u, 6.5 * u,
                                dancing ? Math.PI * 1.1 : Math.PI * 0.1,
                                dancing ? Math.PI * 1.9 : Math.PI * 0.9); ctx.stroke();
      } else {
        ell(-11 * u, hy + 1 * u, 5.5 * u, 8 * u, "#33241a");
        ell(11 * u, hy + 1 * u, 5.5 * u, 8 * u, "#33241a");
        circ(-9.5 * u, hy - 2 * u, 2.2 * u, "#ffffff");
        circ(12.5 * u, hy - 2 * u, 2.2 * u, "#ffffff");
        circ(-12.5 * u, hy + 4 * u, 1.4 * u, "#ffffff");
        circ(9.5 * u, hy + 4 * u, 1.4 * u, "#ffffff");
      }
      // brows + mouth
      ctx.strokeStyle = "rgba(90,60,40,.75)"; ctx.lineWidth = 2.8 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-11 * u, hy - 9 * u, 6 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(11 * u, hy - 9 * u, 6 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      if (dancing || begging || cartwheel) {
        ell(0, hy + 14 * u, 7.5 * u, 9 * u, "#a04a5a");
        ell(0, hy + 18 * u, 5 * u, 4.5 * u, "#ff8fab");
      } else {
        ctx.strokeStyle = "#c25a72"; ctx.lineWidth = 3.6 * u;
        ctx.beginPath(); ctx.arc(0, hy + 9 * u, 8 * u, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      }
    }
    ctx.save(); ctx.globalAlpha = 0.55;
    ell(-20 * u, hy + 10 * u, 8.5 * u, 5.5 * u, "#ffb8c8");
    ell(20 * u, hy + 10 * u, 8.5 * u, 5.5 * u, "#ffb8c8");
    ctx.restore();
    ctx.restore();
  }

  // ================= GAME: goal tape =================
  function drawGoal(p, front) {
    if (layer !== 0) return;
    var u = unit(), feet = elevToScreenY(terrainH(goalX(), 0) || 0);
    var gx = goalX() - worldX;
    if (gx < -320 || gx > W + 320) return;
    var backX = gx + 40, frontX = gx - 44;
    var backTop = feet - 268 * u, frontTop = feet + 16 - 300 * u;
    function pole(x, top, base, big) {
      softShadow(x + 8 * u, base + 4 * u, 30 * u, 8 * u, 0.28);
      ctx.fillStyle = "#fff8ea"; ctx.fillRect(x - 6 * u, top, 12 * u, base - top);
      ctx.fillStyle = "#e8402f";
      for (var yy = top + 14 * u; yy < base - 12 * u; yy += 44 * u)
        poly([[x - 6 * u, yy], [x + 6 * u, yy + 16 * u], [x + 6 * u, yy + 30 * u], [x - 6 * u, yy + 14 * u]], "#e8402f");
      ctx.strokeStyle = p.outline; ctx.lineWidth = 2;
      ctx.strokeRect(x - 6 * u, top, 12 * u, base - top);
      circ(x, top - 4 * u, (big ? 13 : 11) * u, "#ffd94d");
      ctx.beginPath(); ctx.arc(x, top - 4 * u, (big ? 13 : 11) * u, 0, 6.283);
      ctx.strokeStyle = "#c97a12"; ctx.stroke();
      // little pennant
      var wv = Math.sin(timeNow / 220 + x) * 5 * u;
      poly([[x + 6 * u, top + 8 * u], [x + 52 * u, top + 18 * u + wv], [x + 6 * u, top + 32 * u]], "#ffb03a");
    }
    function tapeBand(x1, y1, x2, y2, droop) {
      var segs = 9, th = 24 * u;
      for (var i2 = 0; i2 < segs; i2++) {
        var t1 = i2 / segs, t2 = (i2 + 1) / segs;
        function pt(t) {
          return [lerp(x1, x2, t),
                  lerp(y1, y2, t) + Math.sin(t * Math.PI) * droop +
                  Math.sin(timeNow / 300 + t * 7) * 2.5 * u];
        }
        var a = pt(t1), b = pt(t2);
        poly([[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + th], [a[0], a[1] + th]],
             i2 % 2 ? "#fff8ea" : "#e8402f", "rgba(120,50,30,.35)");
      }
    }
    if (!front) {
      if (isForest()) {
        // the great tree past the tape, light pouring through its canopy
        var treeX = gx + 360, treeBase = feet + 26 * u;
        var rays = [[-210, 0.16], [-70, 0.22], [90, 0.14]];
        for (var ry = 0; ry < rays.length; ry++) {
          var rayTopX = treeX + rays[ry][0] * u;
          poly([[rayTopX - 26 * u, treeBase - 560 * u], [rayTopX + 30 * u, treeBase - 560 * u],
                [gx + rays[ry][0] * 0.4 * u + 74 * u, feet + 10],
                [gx + rays[ry][0] * 0.4 * u - 84 * u, feet + 10]],
               "rgba(255,240,180," + rays[ry][1] + ")");
        }
        var glowG = ctx.createRadialGradient(gx, feet - 130 * u, 8, gx, feet - 130 * u, 330 * u);
        glowG.addColorStop(0, "rgba(255,242,190,.5)");
        glowG.addColorStop(1, "rgba(255,242,190,0)");
        ctx.fillStyle = glowG;
        ctx.beginPath(); ctx.arc(gx, feet - 130 * u, 330 * u, 0, 6.283); ctx.fill();
        softShadow(treeX + 16 * u, treeBase + 4 * u, 150 * u, 22 * u, 0.3);
        // trunk with roots and a hollow
        poly([[treeX - 64 * u, treeBase], [treeX - 34 * u, treeBase - 330 * u],
              [treeX + 40 * u, treeBase - 330 * u], [treeX + 72 * u, treeBase]], p.trunk, p.outline);
        poly([[treeX + 4 * u, treeBase - 330 * u], [treeX + 40 * u, treeBase - 330 * u],
              [treeX + 72 * u, treeBase], [treeX + 22 * u, treeBase]], "rgba(0,0,0,.16)");
        poly([[treeX - 64 * u, treeBase], [treeX - 128 * u, treeBase + 8 * u], [treeX - 40 * u, treeBase - 44 * u]], shade(p.trunk, 0.9));
        poly([[treeX + 72 * u, treeBase], [treeX + 140 * u, treeBase + 8 * u], [treeX + 44 * u, treeBase - 40 * u]], shade(p.trunk, 0.85));
        poly([[treeX - 30 * u, treeBase - 300 * u], [treeX - 150 * u, treeBase - 408 * u],
              [treeX - 128 * u, treeBase - 428 * u], [treeX - 8 * u, treeBase - 330 * u]], p.trunk);
        poly([[treeX + 34 * u, treeBase - 310 * u], [treeX + 158 * u, treeBase - 420 * u],
              [treeX + 136 * u, treeBase - 442 * u], [treeX + 12 * u, treeBase - 338 * u]], shade(p.trunk, 0.92));
        ell(treeX + 2 * u, treeBase - 118 * u, 27 * u, 40 * u, "#4a2e1a");
        ell(treeX + 2 * u, treeBase - 118 * u, 19 * u, 31 * u, "#33200f");
        circ(treeX - 4 * u, treeBase - 128 * u, 4 * u, "#ffd98a");
        circ(treeX + 9 * u, treeBase - 128 * u, 4 * u, "#ffd98a");
        crease(treeX - 26 * u, treeBase - 40 * u, treeX - 18 * u, treeBase - 280 * u, 0.18);
        // canopy: layered paper blobs with fruit and hanging vines
        var swayT = Math.sin(timeNow / 1700) * 5 * u;
        var canopy = [[0, -470, 168], [-150, -408, 116], [152, -414, 120],
                      [-72, -540, 118], [84, -536, 112], [0, -392, 104]];
        for (var cb = 0; cb < canopy.length; cb++) {
          circ(treeX + canopy[cb][0] * u + swayT + 9, treeBase + canopy[cb][1] * u + 11, canopy[cb][2] * u, p.leafShade);
          circ(treeX + canopy[cb][0] * u + swayT, treeBase + canopy[cb][1] * u, canopy[cb][2] * u,
               cb % 2 ? p.leaf : p.leafLight);
          poly([[treeX + (canopy[cb][0] - canopy[cb][2] * 0.62) * u + swayT, treeBase + (canopy[cb][1] - canopy[cb][2] * 0.42) * u],
                [treeX + canopy[cb][0] * u + swayT, treeBase + (canopy[cb][1] - canopy[cb][2]) * u],
                [treeX + (canopy[cb][0] + canopy[cb][2] * 0.4) * u + swayT, treeBase + (canopy[cb][1] - canopy[cb][2] * 0.3) * u]],
               "rgba(255,255,255,.17)");
        }
        for (var fr3 = 0; fr3 < 11; fr3++) {
          var fax = treeX + (hash(fr3 * 17 + 3) - 0.5) * 430 * u + swayT;
          var fay = treeBase - (392 + hash(fr3 * 19 + 5) * 190) * u;
          circ(fax, fay, 8 * u, "#e8402f");
          circ(fax - 2.6 * u, fay - 2.6 * u, 2.6 * u, "#ffb3a0");
        }
        ctx.strokeStyle = p.leafShade; ctx.lineWidth = 4.5 * u; ctx.lineCap = "round";
        [-170, -60, 120, 205].forEach(function (off, vi) {
          var vx2 = treeX + off * u + swayT;
          var vlen = (120 + hash(vi * 23) * 90) * u;
          ctx.beginPath(); ctx.moveTo(vx2, treeBase - 372 * u);
          ctx.quadraticCurveTo(vx2 + Math.sin(timeNow / 900 + vi * 2) * 9 * u,
                               treeBase - 372 * u + vlen * 0.6, vx2, treeBase - 372 * u + vlen);
          ctx.stroke();
          ell(vx2 + 11 * u, treeBase - 372 * u + vlen * 0.55, 12 * u, 6.5 * u, p.leaf, -0.5);
          ell(vx2 - 11 * u, treeBase - 372 * u + vlen * 0.85, 11 * u, 6 * u, p.leafLight, 0.5);
        });
        // dappled light spots on the ground around the tape
        for (var dp = 0; dp < 7; dp++) {
          ell(gx - 190 + dp * 62 + hash(dp * 29) * 30, feet + 14 * u + hash(dp * 31) * 26 * u,
              (26 + hash(dp * 37) * 22) * u, 7 * u, "rgba(255,244,190,.4)");
        }
      }
      // checkered finish strip on the ground
      for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 2; c2++) {
        var fx = gx - 26 + c2 * 26, fy = feet + 2 + r2 * 13 * u;
        poly([[fx, fy], [fx + 26, fy], [fx + 20, fy + 13 * u], [fx - 6, fy + 13 * u]],
             (r2 + c2) % 2 ? "#3a3040" : "#fff8ea");
      }
      pole(backX, backTop, feet, false);
      // GOAL banner strung between the pole tops
      var bx1 = frontX, bx2 = backX, by = Math.min(frontTop, backTop) + 26 * u;
      ctx.save();
      ctx.translate((bx1 + bx2) / 2, by + 34 * u);
      ctx.rotate(Math.sin(timeNow / 900) * 0.02);
      var bw = 196 * u, bh = 62 * u;
      ctx.fillStyle = "rgba(50,36,20,.2)"; ctx.fillRect(-bw / 2 + 6, -bh / 2 + 8, bw, bh);
      rr(-bw / 2, -bh / 2, bw, bh, 10 * u, "#fff8ea", p.outline);
      for (var sq = 0; sq < 8; sq++) {
        ctx.fillStyle = sq % 2 ? "#3a3040" : "#e8402f";
        ctx.fillRect(-bw / 2 + sq * bw / 8, -bh / 2, bw / 8, 11 * u);
        ctx.fillStyle = sq % 2 ? "#e8402f" : "#3a3040";
        ctx.fillRect(-bw / 2 + sq * bw / 8, bh / 2 - 11 * u, bw / 8, 11 * u);
      }
      ctx.fillStyle = "#c23325";
      ctx.font = "800 " + Math.round(38 * u) + "px 'M PLUS Rounded 1c', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("GOAL", 0, 3 * u);
      ctx.restore();
      ctx.strokeStyle = "rgba(90,60,30,.55)"; ctx.lineWidth = 2.4 * u;
      ctx.beginPath();
      ctx.moveTo(frontX, frontTop + 6 * u); ctx.lineTo((bx1 + bx2) / 2 - 80 * u, by + 8 * u);
      ctx.moveTo(backX, backTop + 6 * u); ctx.lineTo((bx1 + bx2) / 2 + 80 * u, by + 8 * u);
      ctx.stroke();
      var tapeYBack = feet - 152 * u, tapeYFront = feet + 16 - 172 * u;
      if (!tapeCut) tapeBand(frontX, tapeYFront, backX, tapeYBack, 13 * u);
      else {
        var fall = easeInOut(clamp(tapeFall, 0, 1));
        tapeBand(backX, tapeYBack, backX - 66 * u, tapeYBack + fall * 120 * u, 30 * u * fall);
      }
    } else {
      pole(frontX, frontTop, feet + 16, true);
      var tyF = feet + 16 - 172 * u, tyB = feet - 152 * u;
      if (tapeCut) {
        var fall2 = easeInOut(clamp(tapeFall, 0, 1));
        var flutter = Math.sin(timeNow / 160) * 8 * u * (1 - fall2);
        tapeBand(frontX, tyF, frontX + 72 * u, tyF + fall2 * 138 * u + flutter, 34 * u * fall2);
      }
    }
  }
  function drawStartSign(p) {
    if (layer !== 0) return;
    var u = unit(), feet = elevToScreenY(terrainH(150, 0) || 0);
    var x = 150 - worldX;
    if (x < -160 || x > W + 160) return;
    softShadow(x + 6 * u, feet + 4 * u, 34 * u, 8 * u, 0.25);
    ctx.fillStyle = "#8a5a38"; ctx.fillRect(x - 5 * u, feet - 150 * u, 10 * u, 150 * u);
    ctx.save(); ctx.translate(x + 4 * u, feet - 150 * u);
    ctx.rotate(Math.sin(timeNow / 800) * 0.03);
    poly([[0, 0], [118 * u, 14 * u], [0, 52 * u]], "#5aa464", p.outline);
    poly([[0, 26 * u], [62 * u, 20 * u], [0, 52 * u]], "rgba(0,0,0,.12)");
    ctx.fillStyle = "#fff8ea";
    ctx.font = "800 " + Math.round(25 * u) + "px 'M PLUS Rounded 1c', sans-serif";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("START", 10 * u, 25 * u);
    ctx.restore();
  }

  // ================= GAME: confetti =================
  var CONFETTI_COLS = ["#e8402f", "#ffb03a", "#ffd94d", "#5aa464", "#4a7ab5", "#f58ac0", "#ffffff"];
  function spawnConfetti(n, worldCx, screenY) {
    var u = unit();
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      var sp = (260 + Math.random() * 460) * (0.55 + u * 0.6);
      confetti.push({
        x: worldCx + (Math.random() - 0.5) * 90, y: screenY,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 16,
        w: (7 + Math.random() * 9) * u + 3, h: (4 + Math.random() * 6) * u + 2,
        color: CONFETTI_COLS[Math.floor(Math.random() * CONFETTI_COLS.length)],
        life: 0, maxLife: 2.6 + Math.random() * 1.8, seed: Math.random() * 6.28
      });
    }
    if (confetti.length > 420) confetti.splice(0, confetti.length - 420);
  }
  function updateConfetti(dt) {
    for (var i = confetti.length - 1; i >= 0; i--) {
      var c = confetti[i]; c.life += dt;
      if (c.life > c.maxLife) { confetti.splice(i, 1); continue; }
      c.vy += 520 * dt; c.vy *= (1 - dt * 1.1); c.vx *= (1 - dt * 0.9);
      c.x += (c.vx + Math.sin(timeNow / 240 + c.seed) * 46) * dt;
      c.y += c.vy * dt; c.rot += c.vr * dt;
    }
  }
  function drawConfetti() {
    for (var i = 0; i < confetti.length; i++) {
      var c = confetti[i];
      var x = c.x - worldX;
      if (x < -40 || x > W + 40) continue;
      ctx.save(); ctx.translate(x, c.y); ctx.rotate(c.rot);
      ctx.globalAlpha = clamp((c.maxLife - c.life) / 0.6, 0, 1);
      var flip = Math.abs(Math.sin(timeNow / 190 + c.seed * 3));
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2 * (0.25 + flip * 0.75), c.w, c.h * (0.25 + flip * 0.75));
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.fillRect(-c.w / 2, -c.h / 2 * (0.25 + flip * 0.75), c.w / 2, c.h * (0.25 + flip * 0.75));
      ctx.restore();
    }
  }

  // ================= GAME: black circle wipe =================
  function drawWipe() {
    if (gameState !== "wipein" && gameState !== "wipeout") return;
    var u = unit();
    var cx = W * charXRatio, cy = elevToScreenY(jumpY + 140 * u) + camElev;
    var maxR = Math.hypot(W, H) * 0.78;
    var t = clamp(wipeT, 0, 1);
    var r = gameState === "wipein" ? easeInOut(t) * maxR : (1 - easeInOut(t)) * maxR;
    ctx.save();
    ctx.fillStyle = "#14101c";
    if (r < 2) { ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(cx, cy, r, 0, 6.283, true);
    ctx.fill("evenodd");
    // paper-thin rim around the circle
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283);
    ctx.strokeStyle = "rgba(255,246,232,.85)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, 6.283);
    ctx.strokeStyle = "rgba(20,16,28,.5)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // ================= GAME: flow =================
  function buildStageButtons() {
    var row = document.getElementById("stageRow");
    row.innerHTML = "";
    STAGES.forEach(function (st, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.stage = i;
      btn.className = "stage-btn" + (clearedStages[i] ? " cleared" : "");
      btn.innerHTML =
        '<div class="stage-band band-' + (i + 1) + '">' +
          '<span class="stage-num">STAGE ' + (i + 1) + '</span>' +
          '<span class="sun-dot"></span>' +
          '<span class="hill" style="left:-30px;width:170px;height:80px;background:rgba(90,160,90,.55)"></span>' +
          '<span class="hill" style="right:-40px;width:190px;height:95px;background:rgba(70,140,80,.5)"></span>' +
        '</div>' +
        '<div class="stage-name">' + st.name + '</div>' +
        '<p class="stage-desc">' + st.desc + '</p>' +
        '<div class="stage-meta">敵 ' + st.enemies.length + '匹 ・ ゴールまで ' +
          Math.round(st.length / 50) + 'm</div>' +
        '<span class="clear-stamp">クリア！</span>';
      // No per-button listener: taps are handled by delegation on
      // #stageRow (see CONTROLS), which also covers the static
      // fallback buttons and survives rebuilds.
      row.appendChild(btn);
    });
  }
  // Fullscreen as early as the browser allows: browsers refuse
  // requestFullscreen without a user gesture, so we try on load, then
  // again on stage start / the fullscreen buttons. No orientation
  // lock: the game is played portrait, and fullscreen must not rotate
  // the phone. iOS Safari has no element fullscreen, so there the
  // 100dvh layout is the fallback.
  var lastFsAttempt = 0;
  function tryFullscreen(force) {
    var now = Date.now();
    if (!force && now - lastFsAttempt < 4000) return;
    lastFsAttempt = now;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      var el = document.documentElement;
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) return;
      var pr;
      try { pr = req.call(el, { navigationUI: "hide" }); }
      catch (e) { pr = req.call(el); }
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }
  function setupStageObjects() {
    var st = stage();
    platformsLive = (st.platforms || []).map(function (pl, i) {
      return { x: pl[0], baseX: pl[0], w: pl[1], h: pl[2], baseH: pl[2],
               layer: pl[3], kind: pl[4], moveRange: pl[5] || 0,
               axis: pl[6] || "x", speed: pl[7] || 1, phase: i * 1.7, dx: 0, dh: 0, broken:false,standT:0,repair:0 };
    });
    elevators = (st.elevators || []).map(function (el) {
      return { x: el.x, from: el.from, to: el.to };
    });
    pickupsLive = (st.pickups || []).map(function (pk) {
      return { x: pk[0], kind: pk[1] === "star" ? "star" : "heart", layer: pk[2] || 0, taken: false };
    });
    gimmicksLive=(st.gimmicks||[]).map(g=>Object.assign({},g,{used:false}));rideGimmick=null;
    springsLive = (st.springs || []).map(function (sp) {
      return { x: sp[0], layer: sp[2] || 0, squashT: 0, cd: 0 };
    });
  }
  function startStage(i, fromClick) {
    stageIndex = i;
    playerX = 220; dir = 1; displayDir = 1; charXRatio = 0.37;
    speed = 0; moveTime = 0; runBlend = 0; extraVx = 0;
    jumpY = 0; jumpV = 0; grounded = true; onPlatform = null; climbing = false;
    coyoteT = 0; jumpBufferT = 0;
    layer = 0; respawnX = 220; respawnLayer = 0; safeT = 0;
    elevatorRide = null; elevatorArmed = true;
    fadeA = 0; heroDepth = 0; goalSpinSfx = false;
    hurtTimer = 0; invulnTimer = 0; knockVx = 0;
    hitCount = 0; stompedCount = 0;
    coinTotal = 0; coinsCollected = {};
    coinCountEl.textContent = "× 0";
    tapeCut = false; tapeFall = 0; goalTimer = 0;
    confetti = []; particles = []; sparkles = [];
    shots = []; enemyShots = []; popups = []; rings = [];
    shake = 0; flashA = 0; hitstopT = 0; camElev = 0;
    starT = 0; lives = 3; rideGimmick=null; gameOverReason="";fireCd = 0;updateLifeHud();
    attackHeld = false; keyAttack = false;
    weapon = selectedWeapon; gunUnlocked = weapon==="gun";
    setupStageObjects();
    spawnEnemies();
    resetCompanion();
    heldLeft = heldRight = false;
    auto = false;
    worldX = playerX - W * charXRatio;
    gameState = "wipein"; wipeT = 0;
    lastStateText = "";
    setBodyState();
    updateWeaponHud();
    updateLifeHud();
    if (companionId) {
      var cname = COMPANIONS.filter(function (c) { return c.id === companionId; })[0].name;
      setTimeout(function () {
        if (gameState === "playing" || gameState === "wipein")
          popup(playerX, 300, cname + "と一緒だよ！", "#ffd4e6", true);
      }, 650);
    }
    if (fromClick) tryFullscreen(true);
  }
  function goHome() {
    gameState = "home";
    heldLeft = heldRight = false; attackHeld = false; keyAttack = false;
    stageIndex = 0; layer = 0; jumpY = 0; jumpV = 0; grounded = true;
    elevatorRide = null; comp = null; fadeA = 0; heroDepth = 0;
    shots = []; enemyShots = []; popups = []; rings = [];
    auto = !reducedQuery.matches; autoDir = 1; dir = 1;
    hurtTimer = 0; invulnTimer = 0; confetti = [];
    setupStageObjects();
    buildStageButtons();
    updateWalletUI();
    setBodyState();
  }
  function startGoal() {
    gameState = "goal"; goalTimer = 0; goalSpinSfx = false;
    dir = 1; // face the tape, brake to a stop, then one full spin
    tapeCut = true; tapeFall = 0;
    clearedStages[stageIndex] = true;
    var bonus = 8 + stageIndex * 4;
    walletCoins += bonus; saveProgress();
    var u = unit();
    var goalElev = terrainH(goalX(), 0) || 0;
    spawnConfetti(150, goalX(), elevToScreenY(goalElev + 190 * u));
    spawnConfetti(70, goalX() - 170, elevToScreenY(goalElev + 70 * u));
    spawnConfetti(70, goalX() + 170, elevToScreenY(goalElev + 70 * u));
    burst(goalX() - worldX, elevToScreenY(goalElev + 170 * u));
    ring(goalX(), goalElev + 150, "255,217,77", 240);
    popup(goalX(), goalElev + 330, "クリアボーナス ★+" + bonus, "#ffd94d", true);
    if (comp) {
      compSay("やったね！", "#ffd4e6");
      comp.mode = "spin"; comp.t = 1.7; comp.spinA = 0; // spin along!
    }
    addShake(6); addFlash("255,240,190", 0.35);
    sfx("goal");
    updateWalletUI();
    setBodyState();
  }
  function showClear() {
    gameState = "clear";
    document.getElementById("gameOverReason").hidden=true;
    var last = stageIndex >= STAGES.length - 1;
    document.getElementById("clearTitle").innerHTML = last
      ? '全ステージ<span class="accent">クリア！！</span>'
      : 'ステージ<span class="accent">クリア！</span>';
    document.getElementById("clearCoins").textContent = coinTotal + "（★合計 " + walletCoins + "）";
    document.getElementById("clearStomped").textContent = stompedCount + " / " + stage().enemies.length;
    document.getElementById("clearHits").textContent = hitCount;
    var nextBtn = document.getElementById("nextBtn");
    nextBtn.style.display = last ? "none" : "";
    nextBtn.textContent = "つぎの面へ ▶";
    setBodyState();
  }

  // ================= UPDATE =================
  function updatePlatforms(dt) {
    for (var i = 0; i < platformsLive.length; i++) {
      var pl = platformsLive[i];
      if(pl.kind==="crumble"){
        if(pl.broken){pl.repair-=dt;if(pl.repair<=0){pl.broken=false;pl.standT=0;}continue;}
        if(onPlatform===pl&&grounded){
          pl.standT+=dt;
          if(pl.standT>=.88){pl.broken=true;pl.repair=3.0;onPlatform=null;grounded=false;jumpV=0;coyoteT=.10;burst(pl.x+pl.w/2-worldX,elevToScreenY(pl.h));sfx("pop");}
        }else pl.standT=Math.max(0,pl.standT-dt*.4);
      }
      var oldX = pl.x, oldH = pl.h;
      if (pl.axis === "y") {
        pl.h = pl.baseH + Math.sin(timeNow / 1000 * pl.speed + pl.phase) * 44;
      } else if (pl.moveRange > 0) {
        pl.x = pl.baseX + Math.sin(timeNow / 1000 * pl.speed + pl.phase) * pl.moveRange;
      }
      pl.dx = pl.x - oldX; pl.dh = pl.h - oldH;
    }
    if (onPlatform && grounded) {
      playerX += onPlatform.dx;
      jumpY = onPlatform.h;
    }
  }
  function updateLifeHud(){var el=document.getElementById("lifeHud");el.textContent="♥".repeat(lives)+"♡".repeat(3-lives);el.setAttribute("aria-label","ライフ "+lives+"/3");}
  function endGame(reason){
    if(gameState!=="playing")return;
    gameOverReason=reason;lives=0;updateLifeHud();gameState="over";heldLeft=heldRight=keyLeft=keyRight=attackHeld=keyAttack=false;speed=extraVx=0;rideGimmick=null;
    document.getElementById("clearTitle").innerHTML='ゲーム<span class="accent">オーバー</span>';
    var el=document.getElementById("gameOverReason");el.hidden=false;el.textContent=reason;
    document.getElementById("nextBtn").style.display="none";
    document.getElementById("clearCoins").textContent=coinTotal+"（★合計 "+walletCoins+"）";
    document.getElementById("clearStomped").textContent=stompedCount+" / "+stage().enemies.length;
    document.getElementById("clearHits").textContent=hitCount;
    setBodyState();saveProgress();sfx("fall");
  }
  function respawnFromFall(){hitCount++;endGame("谷に落ちてしまった！");}

  function tryGimmick(){
    if(layer!==0||hurtTimer>0||!grounded||dir!==1||speed<35)return;
    for(var g of gimmicksLive){
      if(g.used||Math.abs(playerX-g.x)>52)continue;
      g.used=true;rideGimmick={g:g,t:0,air:0,passed:{},hurt:0};playerX=g.x;rideGimmick.startY=terrainH(g.x,0)||0;
      grounded=false;onPlatform=null;extraVx=0;speed=0;dir=1;
      if(g.kind==="cannon"){sfx("boom");addShake(8);ring(g.x,rideGimmick.startY+50,"255,184,96",160);}
      else if(g.kind==="rope"){sfx("jump");popup(g.x,jumpY+200,"ロープにつかまった！","#ffe1ad",true);}
      else{rideGimmick.air=0;sfx("switch");popup(g.x,jumpY+210,"トロッコ！木箱はジャンプ","#ffe1ad",true);}
      break;
    }
  }
  function advanceGimmick(dt){
    var ride=rideGimmick,g=ride.g;ride.t+=dt;
    var duration=g.kind==="cart"?(g.to-g.x)/440:g.kind==="rope"?1.45:1.12;
    var t=clamp(ride.t/duration,0,1),end=terrainH(g.to,0)||0;
    if(g.kind==="cannon"){
      playerX=lerp(g.x,g.to,t);jumpY=lerp(ride.startY,end,t)+Math.sin(Math.PI*t)*285;
      if(Math.random()<dt*28)ring(playerX-30,jumpY+35,"255,212,155",33);
    }else if(g.kind==="rope"){
      var half=(g.to-g.x)/2,theta=lerp(-1.02,1.02,easeInOut(t));
      playerX=(g.x+g.to)/2+Math.sin(theta)/Math.sin(1.02)*half;
      jumpY=lerp(ride.startY,end,t)+32+Math.min(105,half*.42)*(1-Math.sin(Math.PI*t));
    }else{
      playerX=lerp(g.x,g.to,t);var h=terrainH(playerX,0)||ride.startY;
      if(ride.air>0){ride.air+=dt;if(ride.air>=.70)ride.air=0;}
      jumpY=h+23+(ride.air?Math.sin(Math.PI*ride.air/.70)*120:0);
      (g.obstacles||[]).forEach(function(o){
        if(!ride.passed[o]&&playerX>=o-43){
          ride.passed[o]=true;
          if(jumpY-h<70){
            hitCount++;lives=Math.max(0,lives-1);updateLifeHud();addShake(6);sfx("hurt");addFlash("255,90,65",.25);
            if(!lives)endGame("トロッコが木箱にぶつかった！");
          }else{walletCoins++;coinTotal++;saveProgress();coinCountEl.textContent="× "+coinTotal;sfx("coin");}
        }
      });
      if(!rideGimmick)return;
      if(Math.floor(ride.t*10)!==Math.floor((ride.t-dt)*10))noiseHit(.05,650,250,.055,0,1);
    }
    worldX=playerX-W*charXRatio;camElev+=(clamp(jumpY*.45,0,185)-camElev)*Math.min(1,dt*5);
    if(comp){comp.x=playerX-80;comp.elev=jumpY;}
    if(motion){motion.setMode("run",false);motion.setFrame(g.kind==="cart"?4:8);}
    updateConfetti(dt);updateShots(dt);spawnParticles(dt);
    if(gameState!=="playing")return;
    document.getElementById("stateLabel").textContent=g.kind==="cart"?"トロッコ！ジャンプで木箱を回避":g.kind==="rope"?"ターザンロープ！":"大砲でひとっ飛び！";
    if(t>=1){rideGimmick=null;playerX=g.to;jumpY=end;grounded=true;jumpV=0;speed=110;invulnTimer=.75;addShake(3);sfx("pop");}
  }
  function drawGimmicks(p){
    var u=unit();
    for(var g of gimmicksLive){
      var x=g.x-worldX, y=elevToScreenY(terrainH(g.x,0)||0), tx=g.to-worldX;
      if(layer!==0||tx < -200||x>W+200)continue;
      if(g.kind==="cannon"){
        ctx.save();ctx.translate(x,y);ctx.rotate(-.45);
        rr(-52*u,-37*u,104*u,37*u,13*u,"#a44e38",p.outline);rr(-42*u,-73*u,95*u,45*u,9*u,"#b8b9c2","#555460");
        rr(25*u,-77*u,22*u,53*u,8*u,"#e4bf70","#6c573b");circ(-28*u,-14*u,20*u,"#765039");circ(-28*u,-14*u,8*u,"#e1ad67");ctx.restore();
        ctx.font="900 "+Math.round(15+8*u)+"px sans-serif";ctx.textAlign="center";ctx.fillStyle="#fff1b6";ctx.strokeStyle="#61432b";ctx.lineWidth=3;ctx.strokeText(g.used?"発射済み":"大砲",x,y-95*u);ctx.fillText(g.used?"発射済み":"大砲",x,y-95*u);
      }else if(g.kind==="rope"){
        var mid=(g.x+g.to)/2-worldX, pivotY=y-276, rx=x, ry=y-85;
        if(rideGimmick&&rideGimmick.g===g){rx=playerX-worldX;ry=elevToScreenY(jumpY+125*u);}
        else if(g.used){rx=tx;ry=elevToScreenY((terrainH(g.to,0)||0)+90);}
        ctx.strokeStyle="#6d4d2d";ctx.lineWidth=10*u;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(mid,pivotY);ctx.lineTo(rx,ry);ctx.stroke();
        ctx.strokeStyle="#c19d61";ctx.lineWidth=4*u;ctx.beginPath();ctx.moveTo(mid,pivotY);ctx.lineTo(rx,ry);ctx.stroke();
        rr(mid-45,pivotY-12,90,18,7,"#8d6742",p.outline);circ(rx,ry,10*u,"#d4b47a","#63462f");
        for(var l=0;l<5;l++){ell(mid+(l-2)*18,pivotY-13,20*u,11*u,p.leaf,l*.3);}
      }else{
        ctx.strokeStyle="#6b6464";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y+3);ctx.lineTo(tx,y+3);ctx.stroke();
        for(var xx=x;xx<tx;xx+=34){if(xx<-50||xx>W+50)continue;rr(xx-5,y-7,14,10,2,"#926b48");}
        (g.obstacles||[]).forEach(function(o){var ox=o-worldX;if(ox<-60||ox>W+60)return;rr(ox-27,y-46,54,46,5,"#b57d4f","#6b4328");ctx.strokeStyle="#e2b477";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(ox-24,y-43);ctx.lineTo(ox+24,y-4);ctx.moveTo(ox+24,y-43);ctx.lineTo(ox-24,y-4);ctx.stroke();});
        var cx=rideGimmick&&rideGimmick.g===g?playerX-worldX:g.used?tx:x;
        var cy=rideGimmick&&rideGimmick.g===g?elevToScreenY(jumpY-23):y;
        rr(cx-47,cy-27,94,24,6,"#9e683e",p.outline);rr(cx-39,cy-23,78,9,4,"#d5a469");circ(cx-28,cy,13,"#434044");circ(cx+28,cy,13,"#434044");
      }
    }
  }
  function update(dtRaw) {
    var dt = dtRaw;
    if (hitstopT > 0) { hitstopT -= dtRaw; dt = dtRaw * 0.22; }
    prevJumpY = jumpY;
    if (hurtTimer > 0) hurtTimer = Math.max(0, hurtTimer - dt);
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (starT > 0) { starT = Math.max(0, starT - dt); if (starT === 0) updateWeaponHud(); }

    if (shake > 0) shake = Math.max(0, shake - dtRaw * 42);
    if (flashA > 0) flashA = Math.max(0, flashA - dtRaw * 2.4);
    if (slideSfxT > 0) slideSfxT -= dt;
    for (var spi = 0; spi < springsLive.length; spi++) {
      if (springsLive[spi].squashT > 0) springsLive[spi].squashT -= dt;
      if (springsLive[spi].cd > 0) springsLive[spi].cd -= dt;
    }
    updateBgm();

    // wipe transitions
    if (gameState === "wipein") {
      wipeT += dt / 0.75;
      if (wipeT >= 1) { wipeT = 1; gameState = "playing"; setBodyState(); }
    } else if (gameState === "wipeout") {
      wipeT += dt / 0.85;
      updateConfetti(dt); updateShots(dt); updateCompanion(dt);
      if (wipeT >= 1) showClear();
      return;
    } else if (gameState === "clear" || gameState === "over") {
      updateConfetti(dt);
      spawnParticles(dt);
      return;
    }

    var inGame = gameState !== "home";
    if (inGame) updatePlatforms(dt);
    if(gameState==="playing" && !elevatorRide){
      if(!rideGimmick)tryGimmick();
      if(rideGimmick){advanceGimmick(dt);return;}
    }


    // --- elevator ride (locks movement) ---
    // 0-0.55s hero steps into the back of the cabin, doors close,
    // 0.7-1.15s fade to black, layer switches in the dark,
    // 1.45-1.9s fade back in, hero steps out of the depth by 2.2s.
    if (elevatorRide) {
      elevatorRide.t += dt;
      var et = elevatorRide.t;
      var rt = et / elevatorRide.dur;
      heroDepth = et < 1.55 ? easeInOut(clamp(et / 0.55, 0, 1))
                            : 1 - easeInOut(clamp((et - 1.55) / 0.65, 0, 1));
      fadeA = et < 0.7 ? 0
            : et < 1.15 ? easeInOut((et - 0.7) / 0.45)
            : et < 1.45 ? 1
            : et < 1.9 ? 1 - easeInOut((et - 1.45) / 0.45) : 0;
      if (!elevatorRide.switched && et >= 1.3) {
        elevatorRide.switched = true;
        layer = elevatorRide.el.to;
        var egh = terrainH(playerX, layer);
        jumpY = egh === null ? 0 : egh;
        if (comp) { comp.x = playerX + 44; comp.elev = jumpY; }
        ring(playerX, jumpY + 110, "255,230,170", 150);
      }
      if (rt >= 1) {
        fadeA = 0; heroDepth = 0;
        var arrived = elevatorRide.el;
        elevatorRide = null;
        elevatorArmed = false;
        grounded = true; jumpV = 0; extraVx = 0; speed = 0;
        respawnX = playerX + (arrived.to === 1 ? 150 : 150);
        respawnLayer = layer;
        var rgh = groundHAt(respawnX, layer);
        if (rgh === null) respawnX = playerX;
        popup(playerX, jumpY + 320,
              layer === 1 ? "地下に着いた！" : "地上に戻った！",
              layer === 1 ? "#c9d4f2" : "#ffe9bd", true);
        ring(playerX, jumpY + 110, "255,230,170", 150);
        burst(W * charXRatio, elevToScreenY(jumpY + 120));
        if (comp) compSay(layer === 1 ? "地下だ〜！" : "まぶしい！", "#ffffff");
      }
    }

    var wantDir = 0;
    if (gameState === "goal") {
      // stop at the tape, spin once (0.45-1.4s), then fade to black
      wantDir = 0;
      goalTimer += dt;
      tapeFall = clamp(goalTimer / 0.9, 0, 1);
      if (goalTimer >= 0.45 && !goalSpinSfx) {
        goalSpinSfx = true; sfx("spin");
        ring(playerX, jumpY + 130, "255,217,77", 190);
        popup(playerX, jumpY + 330, "くるっと一回転！", "#ffd94d", true);
      }
      fadeA = goalTimer < 1.55 ? 0 : easeInOut(clamp((goalTimer - 1.55) / 0.7, 0, 1));
      if (Math.random() < dt * 8 && goalTimer < 1.7)
        spawnConfetti(18, goalX() + (Math.random() - 0.5) * 460,
                      elevToScreenY((terrainH(goalX(), 0) || 0) + 250));
      if (goalTimer > 2.35) { fadeA = 1; showClear(); }
    } else if (gameState === "playing" && hurtTimer <= 0 && !elevatorRide) {
      var wantRight = heldRight || keyRight, wantLeft = heldLeft || keyLeft;
      if (wantRight && !wantLeft) wantDir = 1;
      else if (wantLeft && !wantRight) wantDir = -1;
    } else if (gameState === "home" && auto) {
      wantDir = autoDir;
    }

    if (wantDir !== 0 && wantDir !== dir && !climbing) { dir = wantDir; moveTime = 0; }

    // --- climbable vines ---
    var climbZone = null;
    if (inGame && gameState === "playing") {
      var climbs = stage().climbs || [];
      for (var cli = 0; cli < climbs.length; cli++) {
        var cl = climbs[cli];
        if (cl.layer === layer && playerX >= cl.x1 - 16 && playerX <= cl.x2 + 16 &&
            jumpY < cl.top - 6) { climbZone = cl; break; }
      }
    }
    if (climbZone && wantDir > 0 && hurtTimer <= 0 && !elevatorRide &&
        (grounded || climbing)) {
      if (!climbing) {
        climbing = true; grounded = false; onPlatform = null; jumpV = 0;
        popup(playerX, jumpY + 280, "のぼるよ！", "#b8e6a0");
        sfx("pop");
      }
    }
    if (climbing) {
      if (!climbZone || wantDir < 0 || hurtTimer > 0) {
        climbing = false; grounded = false; jumpV = 0;
      } else {
        jumpY += 168 * dt;
        playerX += 26 * dt;
        speed = 95; runBlend += (0 - runBlend) * Math.min(1, dt * 8);
        if (Math.random() < dt * 12)
          burst(W * charXRatio + (Math.random() - 0.5) * 50, elevToScreenY(jumpY + 60));
        if (jumpY >= climbZone.top) {
          jumpY = climbZone.top;
          playerX = climbZone.x2 + 34;
          climbing = false; grounded = true;
          popup(playerX, jumpY + 270, "のぼれた！", "#b8e6a0", true);
          sfx("pickup");
        }
      }
    }

    var onSlide = inGame && grounded && !onPlatform &&
                  terrainKind(playerX, layer) === "slide";
    var moving = wantDir !== 0 || onSlide;

    if (!climbing) {
      if (moving && !elevatorRide) {
        moveTime += dt;
        var target, blend;
        if (gameState === "goal") { target = 215; blend = 0; }
        else if (moveTime < WALK_TIME) { target = WALK_SPEED; blend = 0; }
        else if (moveTime < WALK_TIME + SWITCH_TIME) {
          var tt = easeInOut((moveTime - WALK_TIME) / SWITCH_TIME);
          target = lerp(WALK_SPEED, RUN_SPEED, tt); blend = tt;
        } else { target = RUN_SPEED; blend = 1; }
        if (inGame && grounded && !onPlatform) {
          var slope = terrainSlope(playerX, layer);
          if (slope * dir > 0.1) target *= 0.7;        // uphill
          else if (slope * dir < -0.1) target *= 1.22; // downhill
        }
        if (starT > 0) target *= 1.18;
        speed += (target - speed) * Math.min(1, dt * (target > speed ? 5.5 : 7));
        runBlend += (blend - runBlend) * Math.min(1, dt * 14);
      } else {
        moveTime = 0;
        speed += (0 - speed) * Math.min(1, dt * 7);
        if (speed < 2) speed = 0;
        runBlend += (0 - runBlend) * Math.min(1, dt * 8);
      }
    }

    // --- slide boost ---
    if (onSlide && gameState === "playing") {
      var slideDir = terrainSlope(playerX, layer) < 0 ? 1 : -1;
      extraVx += (slideDir * 660 - extraVx) * Math.min(1, dt * 2.6);
      dir = slideDir;
      if (slideSfxT <= 0) { slideSfxT = 0.85; sfx("slide"); }
      if (Math.random() < dt * 42) {
        sparkles.push({ x: W * charXRatio - slideDir * 40, y: elevToScreenY(jumpY + 26),
          vx: -slideDir * (160 + Math.random() * 160), vy: 60 + Math.random() * 90,
          rot: Math.random() * 3, vr: 10, life: 0, maxLife: 0.45,
          size: 6 * unit() + 3,
          color: CONFETTI_COLS[Math.floor(Math.random() * CONFETTI_COLS.length)] });
      }
      if (Math.random() < dt * 3) addShake(1.2);
    }

    // --- horizontal movement with terrain collision ---
    var vx = 0;
    if (!inGame) {
      worldX += dir * speed * dt;
      playerX = worldX + W * charXRatio;
      jumpY = 0; grounded = true;
    } else if (!elevatorRide && !climbing) {
      vx = (hurtTimer > 0 ? 0 : dir * speed) + extraVx;
      var totalDx = vx * dt;
      var steps = Math.max(1, Math.ceil(Math.abs(totalDx) / 22));
      for (var stp = 0; stp < steps; stp++) {
        var newX = clamp(playerX + totalDx / steps, 120, goalX() + 560);
        var th = terrainH(newX, layer);
        var pl = platformAt(newX, layer);
        if (grounded) {
          if (onPlatform) {
            if (newX >= onPlatform.x && newX <= onPlatform.x + onPlatform.w) {
              playerX = newX; jumpY = onPlatform.h;
            } else if (th !== null && th >= jumpY - 56 && th <= jumpY + 54) {
              playerX = newX; jumpY = th; onPlatform = null;
            } else if (pl && Math.abs(pl.h - jumpY) <= 54) {
              playerX = newX; onPlatform = pl; jumpY = pl.h;
            } else {
              playerX = newX; onPlatform = null; grounded = false; jumpV = 0; coyoteT = 0.11;
            }
          } else if (th === null) {
            if (pl && Math.abs(pl.h - jumpY) <= 56) {
              playerX = newX; onPlatform = pl; jumpY = pl.h;
            } else {
              playerX = newX; grounded = false; jumpV = 0; coyoteT = 0.11;
            }
          } else if (th > jumpY + 56) {
            // wall: stop (climb zones / springs / jumps get you up)
            speed = Math.min(speed, 60);
            break;
          } else if (th < jumpY - 78) {
            playerX = newX; grounded = false; jumpV = 0; coyoteT = 0.11;
          } else {
            playerX = newX; jumpY = th;
          }
        } else {
          // airborne: block entering a cliff face sideways
          var curTh = terrainH(playerX, layer);
          if (th !== null && th > jumpY + 58 && (curTh === null || curTh < th - 58)) {
            extraVx *= 0.25;
            break;
          }
          playerX = newX;
        }
      }
      // extra velocity friction
      var friction = grounded && !onSlide ? 3.4 : grounded ? 0.4 : 0.55;
      extraVx *= Math.max(0, 1 - dt * friction);
      if (Math.abs(extraVx) < 4 && !onSlide) extraVx = 0;
      knockVx = extraVx;
    }
    var effSpeed = inGame ? Math.abs((hurtTimer > 0 ? 0 : dir * speed) + extraVx) : speed;
    if (climbing) effSpeed = 95;
    var beforeStep=Math.floor(stepPhase/1.57);
    stepPhase += dt * (effSpeed / 44) * (1 + runBlend * 0.32);
    if(soundOn && inGame && gameState==="playing" && grounded && effSpeed>35 &&
      Math.floor(stepPhase/1.57)!==beforeStep){
      noiseHit(.09,layer===1?1120:1620,layer===1?380:640,.092+runBlend*.038,0,1.0); tone(360,.045,"triangle",.047,170);
      tone(110,.065,"sine",.014,65);
    }

    // --- jumping (coyote + buffer) ---
    if (coyoteT > 0) coyoteT -= dt;
    if (jumpBufferT > 0) {
      jumpBufferT -= dt;
      if ((grounded || coyoteT > 0) && gameState === "playing" &&
          hurtTimer <= 0 && !elevatorRide && !climbing) {
        jumpBufferT = 0;
        doJump();
      }
    }

    // --- vertical physics ---
    if (inGame && !grounded && !climbing && !elevatorRide) {
      var prevY = jumpY;
      jumpY += jumpV * dt;
      jumpV -= 1950 * dt;
      if (jumpV <= 0) {
        var th2 = terrainH(playerX, layer);
        var pl2 = platformAt(playerX, layer);
        var cand = null, candPlat = null;
        if (th2 !== null && th2 <= prevY + 3 && jumpY <= th2) cand = th2;
        if (pl2 && pl2.h <= prevY + 8 && jumpY <= pl2.h &&
            (cand === null || pl2.h > cand)) { cand = pl2.h; candPlat = pl2; }
        if (cand !== null) {
          var hardLand = jumpV < -620;
          jumpY = cand; jumpV = 0; grounded = true; onPlatform = candPlat;
          landTimer = 0.22;
          burst(W * charXRatio, elevToScreenY(jumpY + 8));
          if(soundOn){ noiseHit(.10,850,220,hardLand?.06:.027); tone(105,.095,"sine",.024,62); }
          if (hardLand) { addShake(3.5); }
        }
      }
      if (jumpY < -165 && gameState === "playing"){respawnFromFall();return;}
    }
    if (landTimer > 0) landTimer = Math.max(0, landTimer - dt);
    airBlend += ((grounded ? 0 : 1) - airBlend) * Math.min(1, dt * 9);

    // --- springs ---
    if (inGame && gameState === "playing" && !elevatorRide) {
      for (var sgi = 0; sgi < springsLive.length; sgi++) {
        var spr = springsLive[sgi];
        if (spr.layer !== layer || spr.cd > 0) continue;
        var sgh = terrainH(spr.x, layer);
        var sElev = sgh === null ? 0 : sgh;
        if (Math.abs(playerX - spr.x) < 54 && jumpY <= sElev + 34 && jumpV < 320) {
          spr.cd = 0.55; spr.squashT = 0.38;
          grounded = false; onPlatform = null; climbing = false;
          jumpY = sElev + 30;
          jumpV = 1050;
          burst(W * charXRatio, elevToScreenY(sElev + 60));
          ring(spr.x, sElev + 70, "245,138,192", 120);
          popup(spr.x, sElev + 300, "ぽーーん！", "#ffd4e6", true);
          addShake(3);
          sfx("spring");
          break;
        }
      }
    }

    // --- elevator trigger ---
    if (inGame && gameState === "playing" && !elevatorRide) {
      var nearElevator = false;
      for (var eli = 0; eli < elevators.length; eli++) {
        var el = elevators[eli];
        if (Math.abs(playerX - el.x) < 135) nearElevator = true;
        if (elevatorArmed && el.from === layer && grounded &&
            Math.abs(playerX - el.x) < 50 && hurtTimer <= 0) {
          elevatorRide = { el: el, t: 0, dur: 2.35, switched: false };
          playerX = el.x;
          speed = 0; extraVx = 0; moveTime = 0;
          popup(el.x, jumpY + 340, el.to === 1 ? "地下へ行くよ▼" : "地上へ行くよ▲",
                "#ffe9bd", true);
          sfx("elevator");
          break;
        }
      }
      if (!nearElevator) elevatorArmed = true;
    }

    // --- safe respawn point ---
    if (inGame && gameState === "playing" && grounded && !onPlatform &&
        !onSlide && !elevatorRide && hurtTimer <= 0) {
      var seg = segmentAt(playerX, layer);
      if (seg && playerX - seg[0] > 115 && seg[1] - playerX > 115 &&
          Math.abs(terrainSlope(playerX, layer)) < 0.09) {
        var enemyNear = false;
        for (var eni = 0; eni < enemies.length; eni++) {
          if (enemies[eni].state === "alive" && enemies[eni].layer === layer &&
              Math.abs(enemies[eni].x - playerX) < 190) { enemyNear = true; break; }
        }
        if (!enemyNear) {
          safeT += dt;
          if (safeT > 0.45) { respawnX = playerX; respawnLayer = layer; safeT = 0; }
        } else safeT = 0;
      } else safeT = 0;
    } else safeT = 0;

    // --- star trail ---
    if (starT > 0 && inGame && Math.random() < dt * 40) {
      sparkles.push({ x: W * charXRatio + (Math.random() - 0.5) * 60,
        y: elevToScreenY(jumpY + 40 + Math.random() * 150),
        vx: -dir * 120, vy: 30, rot: Math.random() * 3, vr: 10,
        life: 0, maxLife: 0.5, size: 7 * unit() + 3,
        color: CONFETTI_COLS[Math.floor(Math.random() * CONFETTI_COLS.length)] });
    }

    // --- motion playback (approved walk/run cycles) ---
    if (motion) {
      if (!grounded && !climbing) {
        motion.setMode("run", false);
        motion.setFrame(8);
      } else if (effSpeed > 8) {
        var mode = (runBlend > 0.5 || onSlide || starT > 0) ? "run" : "walk";
        motion.setMode(mode, false);
        var cruise = mode === "run" ? RUN_SPEED : WALK_SPEED;
        motion.update(dt, clamp(effSpeed / cruise, 0, 1.3));
      } else {
        motion.setMode("walk", false);
        motion.setFrame(4);
      }
    }

    var dd = dir - displayDir;
    displayDir += clamp(dd, -dt * 6.5, dt * 6.5);
    var targetRatio = dir > 0 ? 0.37 : 0.63;
    if (W < 560) targetRatio = dir > 0 ? 0.41 : 0.59;
    charXRatio += (targetRatio - charXRatio) * Math.min(1, dt * 2.2);
    if (inGame) worldX = playerX - W * charXRatio;

    // camera: bob + follow elevation so climbs/slides stay framed
    var camTarget = (moving && grounded) ? Math.abs(Math.sin(stepPhase)) * runBlend * 3.2 : 0;
    camY += (camTarget - camY) * Math.min(1, dt * 9);
    var camElevTarget = inGame ? clamp(jumpY * 0.52, 0, 200) : 0;
    camElev += (camElevTarget - camElev) * Math.min(1, dt * 3.2);

    if (inGame) {
      updateEnemies(dt);
      collideEnemies();
      if(gameState==="over")return;
      updateShots(dt);
      if(gameState==="over")return;
      collectPickups();
      updateCompanion(dt);
      if(gameState==="playing" && layer===0 && playerX>=goalX()){
        var boss=stageIndex===9&&enemies.find(e=>e.type==="tank"&&e.state==="alive");
        if(boss){playerX=goalX()-60;speed=0;worldX=playerX-W*charXRatio;if(timeNow%1000<50)popup(playerX,jumpY+220,"守護者を倒そう！","#ffe1ae",true);}
        else startGoal();
      }
    }
    updateConfetti(dt);

    // coin pickup
    if (inGame && gameState !== "goal") {
      var u = unit();
      var charCx = W * charXRatio, charCy = elevToScreenY(jumpY + 118 * u);
      var nearIdx = Math.round((worldX + charCx - 240) / COIN_SPACING);
      for (var ci = nearIdx - 1; ci <= nearIdx + 1; ci++) {
        if (ci < 1 || coinsCollected[ci]) continue;
        if (ci * COIN_SPACING + 240 > goalX() - 160) continue;
        var pos = coinPos(ci);
        if (pos.layer !== layer) continue;
        var dx = pos.x - charCx, dy = pos.y - charCy;
        if (dx * dx + dy * dy < Math.pow(68 * u + 16, 2)) {
          coinsCollected[ci] = true;
          coinTotal++; walletCoins++; saveProgress();
          coinCountEl.textContent = "× " + coinTotal;
          burst(pos.x, pos.y);
          popup(pos.wx, jumpY + 240, "★+1", "#ffe9a8");
          sfx("coin");
        }
      }
    }

    spawnParticles(dt);
    if (inGame) updateHud(moving, onSlide);
  }
  function doJump() {
    if(rideGimmick){if(rideGimmick.g.kind==="cart"&&rideGimmick.air<=0){rideGimmick.air=.001;sfx("jump");}return;}

    grounded = false; onPlatform = null; coyoteT = 0;
    jumpV = JUMP_V;
    ensureAudio(); sfx("jump");
    burst(W * charXRatio, elevToScreenY(jumpY + 10));
  }


  function updateHud(moving, onSlide) {
    var label, sub;
    var progress = clamp((playerX - 220) / (goalX() - 220), 0, 1);
    var remainM = Math.max(0, Math.round((goalX() - playerX) / 50));
    var place = layer === 1 ? "地下" : "地上";
    if (gameState === "goal" || gameState === "wipeout") {
      label = "ゴール！！"; sub = "止まって一回転！テープを切ったよ！";
    } else if (elevatorRide) {
      label = elevatorRide.el.to === 1 ? "▼ 地下へ…" : "▲ 地上へ…";
      sub = (elevatorRide.t < 0.7 ? "奥に入るよ…" :
             elevatorRide.t < 1.45 ? "暗転中…" : "出てくるよ…") +
            " ・ ゴールまで " + remainM + "m";
    } else if (hurtTimer > 0) {
      label = "いたっ！"; sub = "吹っ飛んだ…あと " + hurtTimer.toFixed(1) + " 秒動けない";
    } else if (starT > 0) {
      label = "★ スター無敵！"; sub = place + " ・ 残り " + Math.ceil(starT) + " 秒 ・ ゴールまで " + remainM + "m";
    } else if (climbing) {
      label = "のぼってるよ！"; sub = "そのまま進んで登りきろう ・ ゴールまで " + remainM + "m";
    } else if (onSlide) {
      label = "すべり台〜〜！！"; sub = "ジャンプで飛び出せるよ ・ ゴールまで " + remainM + "m";
    } else if (!moving && speed < 8) {
      label = "STAGE " + (stageIndex + 1) + " " + stage().name;
      sub = place + (controlMode === "two"
        ? " ・ 左の◀▶長押しで歩く／ジャンプ・攻撃で戦う ・ ゴールまで "
        : " ・ 右ボタン長押しで歩く／攻撃で戦う ・ ゴールまで ") + remainM + "m";
    } else if (moveTime < WALK_TIME) {
      label = "てくてく歩くよ";
      sub = place + " ・ あと " + Math.max(0, WALK_TIME - moveTime).toFixed(1) + " 秒でダッシュ！ ・ ゴールまで " + remainM + "m";
    } else if (moveTime < WALK_TIME + SWITCH_TIME) {
      label = "腕を振って…"; sub = place + " ・ 走りモーションに切り替え中！ ・ ゴールまで " + remainM + "m";
    } else {
      label = "ダッシュ！！"; sub = place + " ・ ゴールまで " + remainM + "m";
    }
    if (label !== lastStateText) {
      lastStateText = label;
      stateLabel.textContent = label;
    }
    stateSub.textContent = sub;
    meterFill.style.transform = "scaleX(" + progress + ")";
  }

  // ================= FRAME: depth-of-field compositing =================
  function renderLayer(offCtx, drawFn) {
    ctx = offCtx;
    ctx.setTransform(DPR * LAYER_SCALE, 0, 0, DPR * LAYER_SCALE,
                     0, (camY + camElev * 0.35) * DPR * LAYER_SCALE);
    ctx.clearRect(-40, -40, W + 80, H + 80);
    drawFn();
    ctx = mainCtx;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    timeNow = now;
    var dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    update(dt);
    var p = palette();
    var underground = gameState !== "home" && layer === 1;
    var shakeX = shake > 0 ? (Math.random() - 0.5) * 2 * shake : 0;
    var shakeY = shake > 0 ? (Math.random() - 0.5) * 2 * shake : 0;

    if (!underground) {
      renderLayer(bgCtx, function () { if (!drawPremiumBackdrop(p)) { drawSky(p); drawFar(p); } });
      renderLayer(fgCtx, function () { drawForeground(p); });
    }

    ctx = mainCtx;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if (underground) {
      drawCave(p);
    } else {
      try { ctx.filter = "blur(0.65px) saturate(1.04)"; } catch (e) {}
      ctx.drawImage(bgCanvas, -14 + shakeX * 0.4, -14 + shakeY * 0.4, W + 28, H + 28);
      try { ctx.filter = "none"; } catch (e) {}
    }

    ctx.save();
    ctx.translate(shakeX, camY + camElev + shakeY);
    if (!underground && stageIndex<8 && stageIndex!==7) { ctx.save(); ctx.globalAlpha = isForest() ? .56 : .78; if (isForest()) drawForestMid(p); else drawTown(p); ctx.restore(); }
    drawGround(p);
    // stepping into the elevator: hero + companion go behind the cabin
    // doors (drawn with the terrain), never left standing in front
    var heroBehind = !!(elevatorRide && !elevatorRide.switched);
    if (heroBehind) { drawCompanion(p); drawCharacter(p); }
    if (gameState !== "home") {
      drawTerrain(p);
      drawStartSign(p);
      drawGoal(p, false);
    }
    drawCoins(p);
    if (gameState !== "home") {
      drawEnemies(p);
      if (!heroBehind) drawCompanion(p);
    }
    if(stageIndex===9&&gameState==="playing"){
      var boss=enemies.find(e=>e.type==="tank"&&e.state==="alive");
      if(boss&&Math.abs(boss.x-playerX)<1100){
        var bw=Math.min(W*.62,360),bx=(W-bw)/2,by=H*.19;
        rr(bx,by,bw,16,7,"#402939","#f7deab");rr(bx+3,by+3,Math.max(0,(bw-6)*boss.hp/boss.maxHp),10,4,"#de6559");
        ctx.font="800 15px sans-serif";ctx.textAlign="center";ctx.fillStyle="#fff2d4";ctx.strokeStyle="#433";ctx.lineWidth=3;ctx.strokeText("古城の守護者",W/2,by-7);ctx.fillText("古城の守護者",W/2,by-7);
      }
    }
    drawDust(false);
    drawParticles();
    if (!heroBehind) drawCharacter(p);
    if (gameState !== "home") {
      drawGoal(p, true);
      drawShots();
    }
    drawConfetti();
    ctx.restore();

    if (!underground) {
      try { ctx.filter = "blur(3.2px) saturate(1.08)"; } catch (e) {}
      ctx.save(); ctx.globalAlpha = darkQuery.matches ? .25 : .38;
      ctx.drawImage(fgCanvas, -18 + shakeX * 1.4, -18 + shakeY * 1.4, W + 36, H + 36);
      ctx.restore();
      try { ctx.filter = "none"; } catch (e) {}
      drawPetals();
    }
    drawDust(true);

    if (paperPattern) {
      ctx.save();
      ctx.globalAlpha = underground ? 0.32 : 0.5;
      ctx.translate(-((worldX * 0.02) % 512), -((worldX * 0.008) % 512));
      ctx.fillStyle = paperPattern;
      ctx.fillRect(-512, -512, W + 1024, H + 1024);
      ctx.restore();
    }

    var grade = ctx.createRadialGradient(W * 0.82, H * 0.14, 10, W * 0.82, H * 0.14, Math.max(W, H) * 0.95);
    grade.addColorStop(0, underground ? "rgba(255,190,120,.08)" :
                       darkQuery.matches ? "rgba(255,214,150,.10)" : "rgba(255,226,160,.16)");
    grade.addColorStop(0.55, "rgba(255,226,160,0)");
    grade.addColorStop(1, underground ? "rgba(5,4,18,.5)" :
                       darkQuery.matches ? "rgba(8,10,34,.42)" : "rgba(70,42,16,.26)");
    ctx.fillStyle = grade;
    ctx.fillRect(0, 0, W, H);

    // black fade: elevator rides and the goal celebration end in 暗転
    if (fadeA > 0) {
      ctx.fillStyle = "rgba(8,6,16," + clamp(fadeA, 0, 1) + ")";
      ctx.fillRect(0, 0, W, H);
    }
    if (flashA > 0) {
      ctx.fillStyle = "rgba(" + flashCol + "," + clamp(flashA, 0, 0.65) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    drawWipe();
  }

  // ================= COMPANION SHOP =================
  function companionArt(id) {
    if(petSpritePaths[id])return '<img alt="" src="'+petSpritePaths[id]+'" />';
    if (id === "arare" || id === "ponzu") {
      var ears = id === "arare"
        ? '<polygon points="30,34 24,6 46,24" fill="#fffaf0" stroke="#d8bfa4" stroke-width="2"/>' +
          '<polygon points="32,28 29,14 42,24" fill="#ffb8c8"/>' +
          '<polygon points="74,34 80,6 58,24" fill="#fffaf0" stroke="#d8bfa4" stroke-width="2"/>' +
          '<polygon points="72,28 75,14 62,24" fill="#ffb8c8"/>'
        : '<ellipse cx="22" cy="52" rx="11" ry="26" fill="#f5e2c8" transform="rotate(14 22 52)"/>' +
          '<ellipse cx="82" cy="52" rx="11" ry="26" fill="#f5e2c8" transform="rotate(-14 82 52)"/>' +
          '<ellipse cx="24" cy="60" rx="6" ry="16" fill="#ffb8c8" transform="rotate(14 24 60)"/>' +
          '<ellipse cx="80" cy="60" rx="6" ry="16" fill="#ffb8c8" transform="rotate(-14 80 60)"/>' +
          '<polygon points="18,58 -6,38 2,66" fill="rgba(205,235,250,.95)" stroke="#8fc4e0" stroke-width="2"/>' +
          '<polygon points="86,58 110,38 102,66" fill="rgba(205,235,250,.95)" stroke="#8fc4e0" stroke-width="2"/>';
      var collar = id === "arare" ? "#4a9ad6" : "#e8407a";
      return '<svg viewBox="0 0 104 104" aria-hidden="true">' + ears +
        '<circle cx="52" cy="82" r="20" fill="#f0ddc4"/>' +
        '<circle cx="34" cy="78" r="16" fill="#fffaf0"/><circle cx="70" cy="78" r="16" fill="#fffaf0"/>' +
        '<circle cx="52" cy="76" r="19" fill="#fffaf0"/>' +
        '<polygon points="38,72 66,72 52,90" fill="' + collar + '"/>' +
        '<circle cx="52" cy="80" r="4.5" fill="#ffd94d"/>' +
        '<circle cx="52" cy="46" r="27" fill="#fffaf0"/>' +
        '<circle cx="38" cy="30" r="12" fill="#fffaf0"/><circle cx="66" cy="30" r="12" fill="#fffaf0"/>' +
        '<ellipse cx="52" cy="56" rx="14" ry="10" fill="#fff2e2"/>' +
        '<ellipse cx="52" cy="51" rx="6" ry="4.5" fill="#4a3421"/>' +
        '<ellipse cx="52" cy="63" rx="6" ry="8" fill="#ff8fab"/>' +
        '<ellipse cx="40" cy="44" rx="4.6" ry="6.4" fill="#33241a"/>' +
        '<ellipse cx="64" cy="44" rx="4.6" ry="6.4" fill="#33241a"/>' +
        '<circle cx="41.6" cy="41.6" r="1.8" fill="#fff"/><circle cx="65.6" cy="41.6" r="1.8" fill="#fff"/>' +
        '<ellipse cx="31" cy="54" rx="7" ry="4.6" fill="#ffb8c8" opacity=".65"/>' +
        '<ellipse cx="73" cy="54" rx="7" ry="4.6" fill="#ffb8c8" opacity=".65"/></svg>';
    }
    var isK = id === "koharu";
    var hair = isK ? "#7a4a2e" : "#33303e";
    var dress = isK ? "#ff8fab" : "#4fc4a8";
    var accent = isK ? "#ffd94d" : "#ff8a5c";
    var hairBack = isK
      ? '<ellipse cx="18" cy="58" rx="12" ry="30" fill="' + hair + '" transform="rotate(10 18 58)"/>' +
        '<ellipse cx="86" cy="58" rx="12" ry="30" fill="' + hair + '" transform="rotate(-10 86 58)"/>' +
        '<circle cx="24" cy="30" r="8" fill="#ff5a7a"/><circle cx="80" cy="30" r="8" fill="#ff5a7a"/>'
      : '<ellipse cx="24" cy="52" rx="11" ry="34" fill="' + hair + '" transform="rotate(16 24 52)"/>' +
        '<circle cx="38" cy="16" r="8" fill="#ff8a5c"/>';
    return '<svg viewBox="0 0 104 104" aria-hidden="true">' + hairBack +
      '<polygon points="38,58 66,58 80,96 24,96" fill="' + dress + '"/>' +
      '<polygon points="52,58 66,58 80,96 52,96" fill="rgba(0,0,0,.12)"/>' +
      '<circle cx="34" cy="96" r="6" fill="#fff"/><circle cx="48" cy="98" r="6" fill="' + accent + '"/>' +
      '<circle cx="62" cy="98" r="6" fill="#fff"/><circle cx="74" cy="96" r="6" fill="' + accent + '"/>' +
      '<polygon points="42,56 52,66 62,56 58,50 46,50" fill="#fff"/>' +
      '<polygon points="52,60 40,54 42,66" fill="' + accent + '"/>' +
      '<polygon points="52,60 64,54 62,66" fill="' + accent + '"/>' +
      '<circle cx="52" cy="60" r="4" fill="' + accent + '"/>' +
      '<circle cx="52" cy="36" r="24" fill="#ffe3c8"/>' +
      '<path d="M28,34 A24,24 0 0 1 76,34 L66,24 L58,32 L52,23 L46,32 L38,24 Z" fill="' + hair + '"/>' +
      '<ellipse cx="43" cy="40" rx="4" ry="6" fill="#33241a"/>' +
      '<ellipse cx="61" cy="40" rx="4" ry="6" fill="#33241a"/>' +
      '<circle cx="44.4" cy="37.6" r="1.6" fill="#fff"/><circle cx="62.4" cy="37.6" r="1.6" fill="#fff"/>' +
      '<ellipse cx="52" cy="50" rx="5.4" ry="6.4" fill="#a04a5a"/>' +
      '<ellipse cx="52" cy="53.4" rx="3.6" ry="3" fill="#ff8fab"/>' +
      '<ellipse cx="35" cy="48" rx="6.4" ry="4.2" fill="#ffb8c8" opacity=".7"/>' +
      '<ellipse cx="69" cy="48" rx="6.4" ry="4.2" fill="#ffb8c8" opacity=".7"/></svg>';
  }
  function updateWalletUI(){
    ["walletCount","shopWalletCount"].forEach(function(id){var el=document.getElementById(id);if(el)el.textContent=walletCoins;});
    var pet=petSpec(companionId),label="武器："+weaponSpec(selectedWeapon).name+" ／ 仲間："+(pet?pet.name:"なし");
    document.getElementById("companionNote").textContent=label;
    document.getElementById("loadoutSummary").textContent=label;
  }
  function buildShop(){
    function cards(items,rowId,ownedMap,isPet){
      var row=document.getElementById(rowId);row.innerHTML="";
      items.forEach(function(c){
        var owned=!!ownedMap[c.id],selected=(isPet?companionId:selectedWeapon)===c.id, card=document.createElement("div");
        card.className="comp-card"+(owned?"":" locked")+(selected?" selected":"");
        var art=isPet?companionArt(c.id):'<span class="gear-icon" style="color:'+c.color+'">'+c.icon+'</span>';
        var btnLabel=selected?"選択中":owned?"選ぶ":"★ "+c.price+" で購入";
        var disabled=!owned&&walletCoins<c.price;
        if(disabled)btnLabel+="（あと"+(c.price-walletCoins)+"）";
        card.innerHTML='<div class="comp-art">'+art+'</div><div class="comp-name">'+c.name+'</div><div class="comp-role">'+c.role+'</div><p class="comp-desc">'+c.desc+'</p><button type="button" class="comp-btn '+(selected?"selected-btn":owned?"select":"")+'"'+(disabled?" disabled":"")+'>'+btnLabel+'</button>';
        card.querySelector("button").addEventListener("click",function(){
          ensureAudio();
          if(!ownedMap[c.id]){if(walletCoins<c.price)return;walletCoins-=c.price;ownedMap[c.id]=true;sfx("pickup");}
          else sfx("switch");
          if(isPet)companionId=c.id;else selectedWeapon=c.id;
          saveProgress();buildShop();
        });
        row.appendChild(card);
      });
    }
    cards(WEAPONS,"weaponRow",ownedWeapons,false);cards(COMPANIONS,"compRow",ownedCompanions,true);
    document.getElementById("weaponRow").hidden=shopTab!=="weapon";
    document.getElementById("compRow").hidden=shopTab!=="pet";
    document.getElementById("weaponTab").setAttribute("aria-pressed",String(shopTab==="weapon"));
    document.getElementById("petTab").setAttribute("aria-pressed",String(shopTab==="pet"));
    document.getElementById("compNoneBtn").hidden=shopTab!=="pet";
    document.getElementById("departBtn").hidden=pendingStage===null;
    updateWalletUI();
  }
  function showLoadout(){ensureAudio();shopTab="weapon";buildShop();document.getElementById("loadoutTitle").textContent=pendingStage===null?"武器・ペット工房":"出発準備："+STAGES[pendingStage].name;var el=document.getElementById("shopScreen");el.classList.add("open");el.scrollTop=0;}
  function openShop(){pendingStage=null;showLoadout();}
  function openStagePrep(i){if(!STAGES[i])return;pendingStage=i;showLoadout();}
  function closeShop(){pendingStage=null;document.getElementById("shopScreen").classList.remove("open");saveProgress();updateWalletUI();}
  function depart(){if(pendingStage===null)return;var i=pendingStage;closeShop();ensureAudio();startStage(i,true);}

  // ================= CONTROLS =================
  // Wire up the home screen first, then start the canvas loop after the
  // browser has had a chance to paint it.
  buildStageButtons();
  setupStageObjects();
  updateWalletUI();
  buildShop();
  updateWeaponHud();
  setBodyState();

  // Stage select: start on the tap itself, not only on "click".
  // On the shared page in landscape Chrome a tap on a stage card could
  // produce no click at all (the old first-tap-anywhere fullscreen
  // request fired on pointerdown and the resulting viewport change
  // swallowed the click), leaving the home screen looking dead.
  // Delegation on the row covers both the static fallback buttons and
  // the rebuilt ones. Landscape starts on pointerdown (the three
  // cards sit side by side, no scrolling to protect, and pointerdown
  // carries the user activation fullscreen needs); portrait starts on
  // a short, near-stationary pointerup so scrolling the stacked cards
  // still works. "click" stays as a fallback for keyboard / mouse /
  // assistive tech, and as a second fullscreen chance after a
  // pointer-started stage (activateStage is safe to call twice).
  var stageRowEl = document.getElementById("stageRow");
  var stageTap = null;
  function activateStage(i) {
    ensureAudio();
    if(gameState==="home" && pendingStage===null)openStagePrep(i);
  }
  function stageBtnFromEvent(e) {
    var el = e.target;
    while (el && el !== stageRowEl) {
      if (el.classList && el.classList.contains("stage-btn")) return el;
      el = el.parentNode;
    }
    return null;
  }
  stageRowEl.addEventListener("pointerdown", function (e) {
    var btn = stageBtnFromEvent(e);
    if (!btn) return;
    var i = parseInt(btn.dataset.stage, 10);

    stageTap = { i: i, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  });
  stageRowEl.addEventListener("pointerup", function (e) {
    if (!stageTap || e.pointerId !== stageTap.id) return;
    var tap = stageTap; stageTap = null;
    if (performance.now() - tap.t < 700 &&
        Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24) activateStage(tap.i);
  });
  stageRowEl.addEventListener("pointercancel", function () { stageTap = null; });
  stageRowEl.addEventListener("click", function (e) {
    var btn = stageBtnFromEvent(e);
    if (btn) activateStage(parseInt(btn.dataset.stage, 10));
  });

  requestAnimationFrame(function () { requestAnimationFrame(frame); });
  autoBtn.addEventListener("click", function () { ensureAudio(); goHome(); });
  document.getElementById("homeBtn").addEventListener("click", function () { ensureAudio(); goHome(); });
  document.getElementById("retryBtn").addEventListener("click", function () {
    ensureAudio(); openStagePrep(stageIndex);
  });
  document.getElementById("nextBtn").addEventListener("click", function () {
    ensureAudio();
    if (stageIndex < STAGES.length - 1) openStagePrep(stageIndex + 1);
    else goHome();
  });
  function jump() {
    if(rideGimmick){doJump();return;}

    if (gameState !== "playing" || hurtTimer > 0 || elevatorRide) return;
    ensureAudio();
    if (climbing) {
      climbing = false; grounded = false; jumpV = JUMP_V * 0.92; sfx("jump");
      return;
    }
    if (grounded || coyoteT > 0) doJump();
    else jumpBufferT = 0.13;
  }

  // One-thumb move+jump button: hold to move (walk, then dash after
  // 1.5s). While holding, swipe up to jump without letting go, so the
  // hero keeps moving through the jump and after landing. A quick
  // double-tap also jumps, and the second press keeps moving.
  function bindMoveButton(el, sign) {
    var activeId = null, startY = 0, lastDownAt = 0;
    function setHeld(v) {
      if (sign > 0) heldRight = v; else heldLeft = v;
      if (v) autoDir = sign;
      el.classList.toggle("held", v);
    }
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (activeId !== null) return;
      activeId = e.pointerId;
      startY = e.clientY;
      ensureAudio();
      var now = performance.now();
      var doubleTap = now - lastDownAt < 380;
      lastDownAt = now;
      setHeld(true);
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      if (doubleTap) jump();
    });
    el.addEventListener("pointermove", function (e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      if (startY - e.clientY > 44) { // swiped up: jump, keep holding to move
        jump();
        startY = e.clientY; // re-arm: another 44px up jumps again
        el.classList.add("swipe-flash");
        setTimeout(function () { el.classList.remove("swipe-flash"); }, 160);
      }
    });
    function off(e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      activeId = null;
      setHeld(false);
    }
    el.addEventListener("pointerup", off);
    el.addEventListener("pointercancel", off);
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }
  bindMoveButton(document.getElementById("leftBtn"), -1);
  bindMoveButton(document.getElementById("rightBtn"), 1);

  // Attack button: tap or hold to fire, same right thumb.
  (function bindAttack() {
    var el = document.getElementById("attackBtn");
    var activeId = null;
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (activeId !== null) return;
      activeId = e.pointerId;
      ensureAudio();
      attackHeld = true;
      el.classList.add("held");
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      if (fireCd <= 0) fireWeapon();
    });
    function off(e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      activeId = null;
      attackHeld = false;
      el.classList.remove("held");
    }
    el.addEventListener("pointerup", off);
    el.addEventListener("pointercancel", off);
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  })();
  document.getElementById("switchBtn").addEventListener("pointerdown", function (e) {
    e.preventDefault();
    switchWeapon();
  });

  // Dedicated jump button (両手モード only; hidden in 片手モード,
  // where jump is swipe-up / double-tap on the move button).
  (function bindJump() {
    var el = document.getElementById("jumpBtn");
    var activeId = null;
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (activeId !== null) return;
      activeId = e.pointerId;
      ensureAudio();
      el.classList.add("held");
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      jump();
    });
    function off(e) {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      activeId = null;
      el.classList.remove("held");
    }
    el.addEventListener("pointerup", off);
    el.addEventListener("pointercancel", off);
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  })();

  // 片手 / 両手 mode switch: home picker + in-game top button.
  // The buttons themselves are shared; CSS grid areas rearrange them.
  function setControlMode(mode, announce) {
    controlMode = mode === "two" ? "two" : "one";
    var two = controlMode === "two";
    // Never carry a held button across the rearrangement.
    heldLeft = heldRight = false; attackHeld = false;
    var held = document.querySelectorAll(".controls button.held");
    for (var i = 0; i < held.length; i++) held[i].classList.remove("held");
    setBodyState();
    var oneBtn = document.getElementById("modeOneBtn");
    var twoBtn = document.getElementById("modeTwoBtn");
    oneBtn.classList.toggle("selected", !two);
    twoBtn.classList.toggle("selected", two);
    oneBtn.setAttribute("aria-pressed", String(!two));
    twoBtn.setAttribute("aria-pressed", String(two));
    var modeBtn = document.getElementById("modeBtn");
    modeBtn.textContent = two ? "操作：両手" : "操作：片手";
    modeBtn.setAttribute("aria-label",
      "操作方法を切り替える（いま" + (two ? "両手" : "片手") + "モード）");
    document.getElementById("moveMain").textContent = two ? "▶" : "▶ 進む";
    document.getElementById("rightBtn").setAttribute("aria-label", two
      ? "右へ進む（長押し）"
      : "右へ進む（長押し、上にスワイプか二度押しでジャンプ）");
    document.getElementById("leftBtn").setAttribute("aria-label", two
      ? "左へ進む（長押し）"
      : "左へ進む（長押し、上にスワイプでジャンプ）");
    document.getElementById("hintText").textContent = two
      ? "左の◀▶長押しで移動／右のジャンプ・攻撃ボタン"
      : "右ボタン長押しで進む／↑スワイプでジャンプ／攻撃ボタンで装備した武器";
    document.getElementById("howtoMove").innerHTML = two
      ? "<b>左の◀▶長押し</b> 歩く → 1.5秒でダッシュ"
      : "<b>右の大きなボタン長押し</b> 歩く → 1.5秒でダッシュ";
    document.getElementById("howtoJump").innerHTML = two
      ? "<b>右のジャンプボタン</b> 進みながらジャンプして敵を踏む"
      : "<b>↑スワイプ／二度押し</b> 進みながらジャンプして敵を踏む";
    document.getElementById("howtoMode").innerHTML = two
      ? "<b>両手OK</b> 左手で移動、右手でジャンプ・攻撃"
      : "<b>片手OK</b> 右手の親指だけで遊べるよ";
    if (announce) { ensureAudio(); sfx("switch"); }
  }
  document.getElementById("modeOneBtn").addEventListener("click", function () {
    setControlMode("one", true);
  });
  document.getElementById("modeTwoBtn").addEventListener("click", function () {
    setControlMode("two", true);
  });
  document.getElementById("modeBtn").addEventListener("click", function () {
    setControlMode(controlMode === "two" ? "one" : "two", true);
  });
  setControlMode(controlMode, false);
  var soundBtn = document.getElementById("soundBtn");
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    ensureAudio();
    if (masterGain) masterGain.gain.value = soundOn ? 0.9 : 0;
    soundBtn.textContent = soundOn ? "♪ 音" : "♪ 消音";
    if (soundOn) sfx("switch");
  });
  document.getElementById("weaponTab").addEventListener("click",function(){shopTab="weapon";buildShop();});
  document.getElementById("petTab").addEventListener("click",function(){shopTab="pet";buildShop();});
  document.getElementById("departBtn").addEventListener("click",depart);
  document.getElementById("shopOpenBtn").addEventListener("click", openShop);
  document.getElementById("shopCloseBtn").addEventListener("click", closeShop);
  document.getElementById("compNoneBtn").addEventListener("click", function () {
    ensureAudio();
    companionId = null;
    saveProgress();
    sfx("switch");
    buildShop();
  });
  document.getElementById("shopScreen").addEventListener("pointerdown", function (e) {
    if (e.target === this) closeShop();
  });

  // Fullscreen: try immediately on access (browsers usually block this
  // without a gesture), then from the stage tap itself (startStage)
  // and the explicit fullscreen buttons. Deliberately NOT on every
  // pointerdown anywhere: requesting fullscreen mid-tap resizes the
  // viewport before pointerup, which can swallow the tap's click and
  // made stage cards look unresponsive on the shared page.
  // The fullscreen buttons also answer pointerup, not just click, for
  // the same reason; repeating the request is harmless.
  tryFullscreen(true);
  ["fsBtn", "fsCta"].forEach(function (id) {
    var el = document.getElementById(id);
    var go = function () { ensureAudio(); tryFullscreen(true); };
    el.addEventListener("pointerup", go);
    el.addEventListener("click", go);
  });

  window.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { keyRight = true; autoDir = 1; }
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { keyLeft = true; autoDir = -1; }
    else if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") { e.preventDefault(); jump(); }
    else if (e.key === "x" || e.key === "X" || e.key === "j" || e.key === "J" || e.key === "f" || e.key === "F") {
      ensureAudio(); keyAttack = true; if (fireCd <= 0) fireWeapon();
    }
    else if (e.key === "c" || e.key === "C" || e.key === "k" || e.key === "K") switchWeapon();
    else if (e.key === "Escape" || e.key === "h" || e.key === "H") { if(document.getElementById("shopScreen").classList.contains("open"))closeShop();else if (gameState !== "home") goHome(); }
    else if (e.key === "Enter" && gameState === "home") { ensureAudio(); if(pendingStage===null)openStagePrep(0); }
    else if(e.key==="Enter" && gameState==="over"){openStagePrep(stageIndex);}
    else if (e.key === "Enter" && gameState === "clear") {
      ensureAudio();
      if (stageIndex < STAGES.length - 1) openStagePrep(stageIndex + 1); else goHome();
    }
  });
  window.addEventListener("keyup", function (e) {
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keyRight = false;
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keyLeft = false;
    else if (["x","X","j","J","f","F"].indexOf(e.key) >= 0) keyAttack = false;
  });
})();
