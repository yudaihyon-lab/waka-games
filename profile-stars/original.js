// profile-maker のイラスト、配色、柄、好きなものと専用色の設定
const ICONS = ["🐹", "🐰", "🐱", "🐶", "🦊", "🐻", "🐼", "🐸", "🐥", "🦜", "🐢", "🦄", "🐷", "🐮", "🐵", "🦁", "🐯", "🐨", "🦋", "🐬", "🐳", "🦩", "🐧", "🦔", "🐙", "🦀", "🐠", "🦉", "🐺", "🦝", "🐴", "🦒", "🐘", "🦛", "🐊", "🦖", "🐲", "🦈", "🦕", "🦅", "🦇", "🦂", "🕷️", "🐍", "🦎", "🦍", "🦏", "🦓"];

function animalHtml(icon) {
  const index = Math.max(0, ICONS.indexOf(icon));
  // Keep pointed ears and the flamingo crest inside the rounded frame.
  const radius = ({4:41,21:35,27:43,30:41,33:47,40:42,41:45,47:47})[index] ?? 48;
  const x = (index % 6) * 20;
  const y = Math.floor(index / 6) * (100 / 7);
  return `<span class="animal-sprite" style="border-radius:${radius}%;background-position:${x}% ${y}%"></span>`;
}
const COLORS = [
  { id: "sakura", label: "さくら（こはる専用）", card: "#ffd9e2", deep: "#e56b8c", ownerOnly: true },
  { id: "peach", label: "みかん", card: "#ffe3ba", deep: "#e07b1f" },
  { id: "lemon", label: "レモン", card: "#fff3b8", deep: "#d9a514" },
  { id: "matcha", label: "まっちゃ", card: "#d8ecc4", deep: "#6d9c4f" },
  { id: "mint", label: "ミント", card: "#c9efe2", deep: "#2f9e7e" },
  { id: "sky", label: "そら", card: "#cfe6fb", deep: "#4a86c5" },
  { id: "lavender", label: "ラベンダー", card: "#e4dcfb", deep: "#7d63c7" },
  { id: "milktea", label: "ミルクティー", card: "#f0e0cc", deep: "#a9763f" },
  { id: "umi", label: "うみ", card: "#bcd8f5", deep: "#3a6ea5" },
  { id: "wakaba", label: "わかば", card: "#cdeac0", deep: "#5d9248" },
  { id: "yuzu", label: "ゆず", card: "#ffe9a8", deep: "#c79400" },
  { id: "grape", label: "ぶどう", card: "#d9c7f2", deep: "#7a4fa3" },
  { id: "choco", label: "チョコ", card: "#e3cbb8", deep: "#8a5a3b" },
  { id: "sora2", label: "ゆうやけ", card: "#ffd9ae", deep: "#d96c1e" },
  { id: "aozora", label: "あおぞら", card: "#cfeeff", deep: "#2f8fc4" },
  { id: "himawari", label: "ひまわり", card: "#fff0a6", deep: "#d9a400" },
  { id: "mori", label: "もり", card: "#c8e6c9", deep: "#3e7d44" },
  { id: "yozora", label: "よぞら", card: "#c5cbe8", deep: "#4a5590" },
  { id: "shiro", label: "しろ", card: "#ffffff", deep: "#b08968" },
  { id: "soda", label: "ソーダ", card: "#c9f2f0", deep: "#2a9d8f" },
  { id: "kuro", label: "くろ", card: "#4a4038", deep: "#241d18", dark: true },
  { id: "haiiro", label: "はいいろ", card: "#e3e6ea", deep: "#7a8494" },
  { id: "aka", label: "あか", card: "#ffc9b8", deep: "#d94f30" },
  { id: "ao", label: "あお", card: "#bcd8fb", deep: "#2f6fd0" },
  { id: "midori", label: "みどり", card: "#bfe8c0", deep: "#2f9e44" },
  { id: "kiiro", label: "きいろ", card: "#fff0a6", deep: "#d9a400" },
  { id: "kon", label: "こんいろ", card: "#3a4a7a", deep: "#1f2a4d", dark: true },
  { id: "gin", label: "ぎんいろ", card: "#eef1f4", deep: "#8a94a6" },
  { id: "kin", label: "きんいろ", card: "#ffe9a8", deep: "#c79400" },
  { id: "orenji", label: "オレンジ", card: "#ffd3a8", deep: "#e07b1f" },
  { id: "murasaki", label: "むらさき", card: "#d5c2f0", deep: "#6d3fb8" },
  { id: "chairo", label: "ちゃいろ", card: "#e8d3b8", deep: "#8a5a2b" },
  { id: "beju", label: "ベージュ", card: "#f2e8d8", deep: "#a98d68" },
  { id: "emerald", label: "エメラルド", card: "#b8ecd8", deep: "#0f9d76" },
  { id: "navy2", label: "よるのそら", card: "#2e3a5c", deep: "#141c33", dark: true },
  { id: "koipink", label: "こいピンク", card: "#ff9ebb", deep: "#d6336c" }
];
const PATTERNS = [
  { id: "none", label: "なし" },
  { id: "hiragana", label: "ひらがな" },
  { id: "fuwafuwa", label: "ふわふわ" },
  { id: "hoshi", label: "ほし" },
  { id: "hana", label: "おはな" },
  { id: "mizutama", label: "みずたま" },
  { id: "heart", label: "ハート" },
  { id: "check", label: "チェック" },
  { id: "sakura", label: "さくら" },
  { id: "yuki", label: "ゆき" },
  { id: "onpu", label: "おんぷ" },
  { id: "kumo", label: "くも" },
  { id: "niji", label: "にじ" },
  { id: "shimashima", label: "しましま" },
  { id: "nikukyu", label: "にくきゅう" },
  { id: "kirakira", label: "きらきら" },
  { id: "hyou", label: "ひょう柄" },
  { id: "okashi", label: "お菓子（こはる専用）", ownerOnly: true }
];
const FAVORITES = ["音楽", "ゲーム", "映画", "本", "スポーツ", "料理", "動物", "旅行", "お絵描き", "ダンス", "お菓子", "アイス", "パン", "お花", "星", "海", "山", "電車", "ロボット", "魔法", "歌", "ピアノ", "サッカー", "プール", "キャンプ", "宇宙", "恐竜", "プリンセス", "ヒーロー", "お昼寝"];

const ownerHash="64b1f69929a577faac5946fe1ca06305341e422ff0f375a65ebb3f301c5faf6c";
const gateHash="60eca785f85078773dea4c5390b5d239db9807bece4bbc6041ffb57ed091989d";
