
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

