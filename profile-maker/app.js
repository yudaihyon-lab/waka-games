"use strict";

/* ============================================================
   プロフィールメーカー
   - 選択肢を選ぶたびにカードのプレビューが変わる
   - config.js に Supabase の設定があれば REST API で共有保存
   - 未設定なら localStorage に保存（この端末だけ）
   ユーザー入力はすべて textContent で描画する（XSS対策）。
   ============================================================ */

const LIMITS = { name: 20, favorite: 30, message: 60 };
const LOCAL_STORAGE_KEY = "waka-profile-maker-profiles-v1";
const GALLERY_LIMIT = 100;

const ICONS = ["🐹", "🐰", "🐱", "🐶", "🦊", "🐻", "🐼", "🐸", "🐥", "🦜", "🐢", "🦄", "🐷", "🐮", "🐵", "🦁", "🐯", "🐨", "🦋", "🐬", "🐳", "🦩", "🐧", "🦔", "🐙", "🦀", "🐠", "🦉", "🐺", "🦝", "🐴", "🦒", "🐘", "🦛", "🐊", "🦖", "🐲", "🦈", "🦕", "🦅", "🦇", "🦂", "🕷️", "🐍", "🦎", "🦍", "🦏", "🦓"];

/* 動物アイコン：絵文字じゃなく、まるくて可愛いイラスト風SVGで描く */
const ANIMAL_STYLE = {
  "🐹": ["#f2e3d5","round","#c9b8a6","#fff7ec",""],
  "🐰": ["#ffffff","long","#ffd9e2","#fff0f4",""],
  "🐱": ["#ffe3c2","point","#f4a259","#fff6ea","stripes"],
  "🐶": ["#f6e3c8","flop","#b08968","#fff6ea","patch"],
  "🦊": ["#ffb26b","point","#e07b39","#ffffff",""],
  "🐻": ["#c99b76","round","#a9763f","#f2e3d5",""],
  "🐼": ["#ffffff","round","#4a4038","#ffffff","eyepatch"],
  "🐸": ["#b8e6a0","frog","#8fce6e","#eaffdd",""],
  "🐥": ["#ffe98a","tuft","#f4c542","#fff6c9","beak"],
  "🦜": ["#a8e6b8","crest","#5dbb7a","#eaffef","beak2"],
  "🐢": ["#b8e6c9","none","#7cc79a","#eafff2","shell"],
  "🦄": ["#ffffff","point","#ffd9e2","#fff0f6","horn"],
  "🐷": ["#ffd9e2","point","#f2a7bb","#ffeef2","snout"],
  "🐮": ["#ffffff","round","#d9c7b8","#ffeef2","spots snout"],
  "🐵": ["#d9b48f","round","#b08968","#f7e3c8",""],
  "🦁": ["#ffe3a8","none","#f4a259","#fff3d9","mane"],
  "🐯": ["#ffcf87","round","#f4a259","#ffffff","stripes"],
  "🐨": ["#d9dee6","fluffy","#aeb8c6","#f2f5f9","bignose"],
  "🦋": ["#c9d8fb","wings","#a7bdf2","#eef3ff","antenna"],
  "🐬": ["#a8d8f0","fin","#6db3dd","#eaf6ff",""],
  "🐳": ["#a8c8ec","none","#6d9dd1","#eaf2ff","spout"],
  "🦩": ["#ffd0dc","crest","#f28bab","#fff0f4","beak2"],
  "🐧": ["#5b6b82","none","#42506a","#ffffff","beak"],
  "🦔": ["#e8d8c3","spikes","#b08968","#fff6ea",""],
  "🐙": ["#ffb8c9","bumps","#f28bab","#ffeef2",""],
  "🦀": ["#ffb59e","claws","#f28b6b","#fff0ea",""],
  "🐠": ["#ffd98a","fin","#f4a259","#fff6dd","stripes"],
  "🦉": ["#d9b48f","point","#b08968","#f7e3c8","beak bigeyes"],
  "🐺": ["#c9d2de","point","#8fa0b5","#eef3f9",""],
  "🦝": ["#d9dee6","point","#8fa0b5","#ffffff","mask"],
  "🐴": ["#e8c39a","point","#b08968","#f7e3c8","mane2"],
  "🦒": ["#ffe3a8","ossicone","#e0a458","#fff3d9","spots"],
  "🐘": ["#c9d2de","bigears","#a7b6c9","#eef3f9","trunk"],
  "🦛": ["#c9b8d9","round","#a58fc0","#f0eaf7","snout"],
  "🐊": ["#a8d8a8","none","#6db36d","#eaffea","teeth"],
  "🦖": ["#b8e0b0","spikes","#7cc77c","#eaffea","teeth"]
};
function animalSvg(icon) {
  const [face, ear, earColor, muzzle, extra] = ANIMAL_STYLE[icon] || ANIMAL_STYLE["🐹"];
  let back = "", front = "";
  if (ear === "round") back = `<circle cx="24" cy="30" r="13" fill="${earColor}"/><circle cx="76" cy="30" r="13" fill="${earColor}"/><circle cx="24" cy="30" r="6" fill="#ffd9e2"/><circle cx="76" cy="30" r="6" fill="#ffd9e2"/>`;
  if (ear === "point") back = `<path d="M22 42 L28 12 L46 30 Z" fill="${earColor}"/><path d="M78 42 L72 12 L54 30 Z" fill="${earColor}"/><path d="M27 36 L30 20 L40 29 Z" fill="#ffd9e2"/><path d="M73 36 L70 20 L60 29 Z" fill="#ffd9e2"/>`;
  if (ear === "long") back = `<ellipse cx="34" cy="18" rx="9" ry="20" fill="${face}" transform="rotate(-10 34 18)"/><ellipse cx="66" cy="18" rx="9" ry="20" fill="${face}" transform="rotate(10 66 18)"/><ellipse cx="34" cy="20" rx="4" ry="13" fill="${earColor}" transform="rotate(-10 34 20)"/><ellipse cx="66" cy="20" rx="4" ry="13" fill="${earColor}" transform="rotate(10 66 20)"/>`;
  if (ear === "flop") back = `<ellipse cx="18" cy="52" rx="11" ry="22" fill="${earColor}" transform="rotate(14 18 52)"/><ellipse cx="82" cy="52" rx="11" ry="22" fill="${earColor}" transform="rotate(-14 82 52)"/>`;
  if (ear === "frog") back = `<circle cx="30" cy="26" r="12" fill="${face}"/><circle cx="70" cy="26" r="12" fill="${face}"/>`;
  if (ear === "tuft" || ear === "crest") back = `<path d="M42 24 Q46 6 54 16 Q60 4 62 22 Q52 14 42 24Z" fill="${earColor}"/>`;
  if (ear === "fluffy" || ear === "bigears") back = `<circle cx="16" cy="46" r="16" fill="${earColor}"/><circle cx="84" cy="46" r="16" fill="${earColor}"/><circle cx="16" cy="46" r="8" fill="#ffffff88"/><circle cx="84" cy="46" r="8" fill="#ffffff88"/>`;
  if (ear === "wings") back = `<ellipse cx="16" cy="42" rx="15" ry="24" fill="${earColor}" transform="rotate(24 16 42)"/><ellipse cx="84" cy="42" rx="15" ry="24" fill="${earColor}" transform="rotate(-24 84 42)"/><ellipse cx="20" cy="72" rx="12" ry="17" fill="#ffd9e2" transform="rotate(-20 20 72)"/><ellipse cx="80" cy="72" rx="12" ry="17" fill="#ffd9e2" transform="rotate(20 80 72)"/>`;
  if (ear === "fin") back = `<path d="M50 20 Q62 4 70 16 Q58 18 54 26Z" fill="${earColor}"/><path d="M16 58 Q2 50 6 66 Q14 70 20 66Z" fill="${earColor}"/><path d="M84 58 Q98 50 94 66 Q86 70 80 66Z" fill="${earColor}"/>`;
  if (ear === "spikes") back = `<path d="M18 60 L10 40 L26 46 L22 24 L38 36 L44 14 L54 32 L68 14 L72 36 L88 26 L80 46 L92 44 L84 62 Q50 30 18 60Z" fill="${earColor}"/>`;
  if (ear === "bumps") back = `<circle cx="30" cy="84" r="9" fill="${face}"/><circle cx="50" cy="88" r="9" fill="${face}"/><circle cx="70" cy="84" r="9" fill="${face}"/>`;
  if (ear === "claws") back = `<circle cx="14" cy="36" r="13" fill="${earColor}"/><circle cx="86" cy="36" r="13" fill="${earColor}"/><path d="M14 24 L20 36 L8 36Z" fill="#fff0ea"/><path d="M86 24 L92 36 L80 36Z" fill="#fff0ea"/>`;
  if (ear === "ossicone") back = `<path d="M34 28 L32 12" stroke="${earColor}" stroke-width="6" stroke-linecap="round"/><path d="M66 28 L68 12" stroke="${earColor}" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="11" r="6" fill="${earColor}"/><circle cx="68" cy="11" r="6" fill="${earColor}"/>`;
  if (extra.includes("mane") && !extra.includes("mane2")) back += `<circle cx="50" cy="54" r="44" fill="${earColor}"/><circle cx="50" cy="54" r="44" fill="none" stroke="#e07b39" stroke-width="7" stroke-dasharray="4 9" stroke-linecap="round"/>`;
  if (extra.includes("shell")) back += `<circle cx="50" cy="56" r="42" fill="${earColor}"/><circle cx="50" cy="56" r="42" fill="none" stroke="#5da87e" stroke-width="5" stroke-dasharray="10 8"/>`;
  if (extra.includes("horn")) front += `<path d="M50 4 L57 26 L43 26Z" fill="#ffd166" stroke="#e0a458" stroke-width="2"/><path d="M30 26 Q50 12 70 26 L70 34 Q50 22 30 34Z" fill="#ffb8d1"/>`;
  if (extra.includes("mane2")) front += `<path d="M36 22 Q50 8 64 22 L60 36 Q50 26 40 36Z" fill="${earColor}"/>`;
  if (extra.includes("antenna")) front += `<path d="M42 26 Q34 10 26 12 M58 26 Q66 10 74 12" stroke="#7a8fc0" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="26" cy="12" r="4" fill="#ffb8d1"/><circle cx="74" cy="12" r="4" fill="#ffb8d1"/>`;
  if (extra.includes("spout")) front += `<path d="M50 18 Q44 6 36 8 M50 18 Q50 4 58 4 M50 18 Q58 8 64 12" stroke="#6db3dd" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  let faceExtra = "";
  if (extra.includes("stripes")) faceExtra = `<path d="M36 24 L38 34 M50 21 L50 32 M64 24 L62 34" stroke="${earColor}" stroke-width="4" stroke-linecap="round"/>`;
  if (extra.includes("spots")) faceExtra = `<circle cx="28" cy="42" r="6" fill="${earColor}" opacity=".65"/><circle cx="72" cy="36" r="5" fill="${earColor}" opacity=".65"/><circle cx="66" cy="74" r="5" fill="${earColor}" opacity=".5"/>`;
  if (extra.includes("eyepatch")) faceExtra = `<ellipse cx="37" cy="53" rx="10" ry="12" fill="#4a4038" transform="rotate(-18 37 53)"/><ellipse cx="63" cy="53" rx="10" ry="12" fill="#4a4038" transform="rotate(18 63 53)"/>`;
  if (extra.includes("mask")) faceExtra = `<path d="M20 46 Q50 34 80 46 Q80 62 64 62 Q50 54 36 62 Q20 62 20 46Z" fill="#5b6b82"/>`;
  if (extra.includes("patch")) faceExtra = `<circle cx="70" cy="42" r="13" fill="${earColor}" opacity=".55"/>`;
  const bigEyes = extra.includes("bigeyes");
  const eyes = ear === "frog"
    ? `<circle cx="30" cy="26" r="6" fill="#3a2e26"/><circle cx="70" cy="26" r="6" fill="#3a2e26"/><circle cx="32" cy="24" r="2" fill="#fff"/><circle cx="72" cy="24" r="2" fill="#fff"/>`
    : `<ellipse cx="38" cy="55" rx="${bigEyes ? 5 : 3.4}" ry="${bigEyes ? 7 : 5}" fill="#3a2e26"/><ellipse cx="62" cy="55" rx="${bigEyes ? 5 : 3.4}" ry="${bigEyes ? 7 : 5}" fill="#3a2e26"/><circle cx="39.5" cy="52.5" r="1.4" fill="#fff"/><circle cx="63.5" cy="52.5" r="1.4" fill="#fff"/>`;
  let mouth = `<ellipse cx="50" cy="69" rx="15" ry="10" fill="${muzzle}"/><ellipse cx="50" cy="65" rx="4" ry="3" fill="#8a5a4a"/><path d="M46 71 Q50 75 54 71" stroke="#8a5a4a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  if (extra.includes("beak2")) mouth = `<path d="M40 64 Q56 58 62 66 Q54 76 42 72Z" fill="#f4a259"/><path d="M44 74 Q50 78 56 74" stroke="#c97a3a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  else if (extra.includes("beak")) mouth = `<path d="M42 63 L58 63 L50 73Z" fill="#f4a259"/>`;
  if (extra.includes("snout")) mouth = `<ellipse cx="50" cy="69" rx="16" ry="11" fill="${muzzle}" stroke="#e8a7b8" stroke-width="2"/><circle cx="44" cy="69" r="3" fill="#c97a8a"/><circle cx="56" cy="69" r="3" fill="#c97a8a"/>`;
  if (extra.includes("bignose")) mouth = `<ellipse cx="50" cy="66" rx="8" ry="11" fill="#5b6b82"/><path d="M44 79 Q50 83 56 79" stroke="#8a5a4a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  if (extra.includes("trunk")) mouth = `<path d="M44 62 Q42 82 50 86 Q58 82 56 62Z" fill="${face}" stroke="${earColor}" stroke-width="2"/>`;
  if (extra.includes("teeth")) mouth = `<ellipse cx="50" cy="70" rx="17" ry="10" fill="${muzzle}"/><path d="M38 66 L42 73 L46 66 L50 73 L54 66 L58 73 L62 66" fill="#ffffff" stroke="#d9d9d9"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${back}<ellipse cx="50" cy="57" rx="40" ry="34" fill="${face}" stroke="#8a6a52" stroke-width="2.5"/>${faceExtra}${front}${eyes}<ellipse cx="25" cy="67" rx="8" ry="5" fill="#ffb8c9" opacity=".9"/><ellipse cx="75" cy="67" rx="8" ry="5" fill="#ffb8c9" opacity=".9"/>${mouth}</svg>`;
}

function animalHtml(icon) {
  const index = Math.max(0, ICONS.indexOf(icon));
  const x = (index % 6) * 20;
  const y = Math.floor(index / 6) * (100 / 7);
  return `<span class="animal-sprite" style="background-position:${x}% ${y}%"></span>`;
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

const state = {
  icon: ICONS[0],
  color: COLORS.find((c) => c.id === "sky"),
  favoriteChip: FAVORITES[0],
  pattern: PATTERNS[0]
};

const config = window.PROFILE_MAKER_CONFIG || {};
const supabaseUrl = String(config.supabaseUrl || "").trim().replace(/\/+$/, "");
const supabaseAnonKey = String(config.supabaseAnonKey || "").trim();
const useSupabase = Boolean(supabaseUrl && supabaseAnonKey);

const els = {
  name: document.getElementById("nameInput"),
  secret: document.getElementById("secretInput"),
  secretField: document.getElementById("secretField"),
  secretHint: document.getElementById("secretHint"),
  nameCount: document.getElementById("nameCount"),
  nameError: document.getElementById("nameError"),
  iconChoices: document.getElementById("iconChoices"),
  colorChoices: document.getElementById("colorChoices"),
  patternChoices: document.getElementById("patternChoices"),
  favoriteChoices: document.getElementById("favoriteChoices"),
  favorite: document.getElementById("favoriteInput"),
  favoriteCount: document.getElementById("favoriteCount"),
  message: document.getElementById("messageInput"),
  messageCount: document.getElementById("messageCount"),
  saveButton: document.getElementById("saveButton"),
  saveStatus: document.getElementById("saveStatus"),
  modeNote: document.getElementById("modeNote"),
  preview: document.getElementById("previewCard"),
  gallery: document.getElementById("gallery"),
  galleryStatus: document.getElementById("galleryStatus")
};

/* ---------- helpers ---------- */

function currentFavorite() {
  const custom = els.favorite.value.trim();
  return (custom || state.favoriteChip || "").slice(0, LIMITS.favorite);
}

function currentProfile() {
  return {
    name: els.name.value.trim().slice(0, LIMITS.name),
    icon: state.icon,
    color: state.pattern.id === "none" ? state.color.id : `${state.color.id}+${state.pattern.id}`,
    pattern: state.pattern.id,
    favorite: currentFavorite(),
    message: els.message.value.trim().slice(0, LIMITS.message)
  };
}

function colorById(id) {
  return COLORS.find((c) => c.id === id) || COLORS[0];
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ja-JP", { year: "numeric", month: "numeric", day: "numeric" });
}

/* カードDOMを作る。ユーザー入力は textContent のみで入れる。 */
function buildCard(profile, { placeholderName = false } = {}) {
  const [colorId, patternId] = String(profile.color || "").split("+");
  const color = colorById(colorId);
  const pattern = profile.pattern || patternId || "none";
  const card = document.createElement("article");
  card.className = "profile-card" + (PATTERNS.some((pt) => pt.id === pattern) && pattern !== "none" ? ` pattern-${pattern}` : "") + (color.dark ? " dark-card" : "");
  card.style.setProperty("--card", color.card);
  card.style.setProperty("--card-deep", color.deep);

  const icon = document.createElement("div");
  icon.className = "card-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = animalHtml(ICONS.includes(profile.icon) ? profile.icon : "🐹");
  card.appendChild(icon);

  const name = document.createElement("h3");
  name.className = "card-name" + (placeholderName && !profile.name ? " placeholder" : "");
  name.textContent = profile.name || "なまえ";
  card.appendChild(name);

  if (profile.favorite) {
    const favorite = document.createElement("p");
    favorite.className = "card-favorite";
    favorite.textContent = profile.favorite;
    card.appendChild(favorite);
  }

  if (profile.message) {
    const message = document.createElement("p");
    message.className = "card-message";
    message.textContent = profile.message;
    card.appendChild(message);
  }

  if (profile.created_at) {
    const date = document.createElement("p");
    date.className = "card-date";
    date.textContent = formatDate(profile.created_at);
    card.appendChild(date);
  }

  return card;
}

function renderPreview() {
  els.preview.replaceWith(buildCard(currentProfile(), { placeholderName: true }));
  els.preview = document.querySelector(".preview-panel .profile-card");
  els.preview.id = "previewCard";
}

function updateCount(input, countEl, limit) {
  countEl.textContent = `${input.value.length} / ${limit}`;
}

/* ---------- choice buttons ---------- */

function makeChoiceButton({ label, html, pressed, onSelect, title }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "choice";
  if (html) button.innerHTML = html; else button.textContent = label;
  if (title) button.title = title;
  button.setAttribute("aria-pressed", pressed ? "true" : "false");
  button.addEventListener("click", () => onSelect(button));
  return button;
}

function selectInGroup(container, selectedButton) {
  container.querySelectorAll(".choice").forEach((button) => {
    button.setAttribute("aria-pressed", button === selectedButton ? "true" : "false");
  });
}

function buildChoices() {
  ICONS.forEach((icon) => {
    els.iconChoices.appendChild(makeChoiceButton({
      html: animalHtml(icon),
      pressed: icon === state.icon,
      title: "アイコン",
      onSelect: (button) => {
        state.icon = icon;
        selectInGroup(els.iconChoices, button);
        renderPreview();
      }
    }));
  });

  COLORS.forEach((color) => {
    const button = makeChoiceButton({
      label: "",
      pressed: color.id === state.color.id,
      title: color.label,
      onSelect: (btn) => {
        state.color = color;
        selectInGroup(els.colorChoices, btn);
        renderPreview();
      }
    });
    button.style.background = color.card;
    button.dataset.colorId = color.id;
    button.setAttribute("aria-label", `色：${color.label}`);
    els.colorChoices.appendChild(button);
  });

  PATTERNS.forEach((pattern) => {
    const patternButton = makeChoiceButton({
      label: pattern.label,
      pressed: pattern.id === state.pattern.id,
      onSelect: (button) => {
        state.pattern = pattern;
        selectInGroup(els.patternChoices, button);
        renderPreview();
      }
    });
    patternButton.dataset.patternId = pattern.id;
    els.patternChoices.appendChild(patternButton);
  });

  FAVORITES.forEach((favorite) => {
    els.favoriteChoices.appendChild(makeChoiceButton({
      label: favorite,
      pressed: favorite === state.favoriteChip,
      onSelect: (button) => {
        state.favoriteChip = favorite;
        els.favorite.value = "";
        updateCount(els.favorite, els.favoriteCount, LIMITS.favorite);
        selectInGroup(els.favoriteChoices, button);
        renderPreview();
      }
    }));
  });
}

/* さくら（ピンク）はこはる専用：名前が「こはる」のときだけ選べる */
let ownerUnlocked = false;
async function checkSecret() {
  const value = els.secret.value.trim();
  if (!value) { ownerUnlocked = false; refreshColorLocks(); return; }
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  ownerUnlocked = hex === "64b1f69929a577faac5946fe1ca06305341e422ff0f375a65ebb3f301c5faf6c";
  els.secretHint.textContent = ownerUnlocked ? "やった！こはる専用が使えるよ🎀" : "合うとピンクとお菓子柄が使えるよ";
  refreshColorLocks(); renderPreview();
}
function refreshColorLocks() {
  const isKoharu = els.name.value.trim() === "こはる";
  els.secretField.hidden = !isKoharu;
  const isOwner = isKoharu && ownerUnlocked;
  els.colorChoices.querySelectorAll(".choice").forEach((button) => {
    const color = colorById(button.dataset.colorId);
    const locked = Boolean(color.ownerOnly) && !isOwner;
    button.disabled = locked;
    button.classList.toggle("locked", locked);
    button.title = locked ? "こはる専用の色だよ" : color.label;
  });
  els.patternChoices.querySelectorAll(".choice").forEach((button) => {
    const pattern = PATTERNS.find((pt) => pt.id === button.dataset.patternId);
    const locked = Boolean(pattern && pattern.ownerOnly) && !isOwner;
    button.disabled = locked;
    button.classList.toggle("locked", locked);
    button.title = locked ? "こはる専用の柄だよ" : (pattern ? pattern.label : "");
  });
  if (!isOwner && state.pattern.ownerOnly) {
    state.pattern = PATTERNS[0];
    els.patternChoices.querySelectorAll(".choice").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.patternId === state.pattern.id ? "true" : "false");
    });
  }
  if (!isOwner && state.color.ownerOnly) {
    state.color = COLORS.find((c) => c.id === "sky");
    els.colorChoices.querySelectorAll(".choice").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.colorId === state.color.id ? "true" : "false");
    });
  }
}

/* ---------- storage: localStorage ---------- */

function loadLocalProfiles() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalProfile(profile) {
  const profiles = loadLocalProfiles();
  const saved = {
    ...profile,
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
    created_at: new Date().toISOString()
  };
  profiles.unshift(saved);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profiles.slice(0, GALLERY_LIMIT)));
  return saved;
}

/* ---------- storage: Supabase REST ---------- */

function supabaseHeaders(extra = {}) {
  return {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${supabaseAnonKey}`,
    ...extra
  };
}

async function loadSupabaseProfiles() {
  const url = `${supabaseUrl}/rest/v1/profiles?select=id,name,icon,color,favorite,message,created_at&order=created_at.desc&limit=${GALLERY_LIMIT}`;
  const response = await fetch(url, { headers: supabaseHeaders() });
  if (!response.ok) throw new Error(`読み込みに失敗しました (${response.status})`);
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

async function saveSupabaseProfile(profile) {
  const response = await fetch(`${supabaseUrl}/rest/v1/profiles`, {
    method: "POST",
    headers: supabaseHeaders({
      "Content-Type": "application/json",
      Prefer: "return=representation"
    }),
    body: JSON.stringify(profile)
  });
  if (!response.ok) throw new Error(`保存に失敗しました (${response.status})`);
  const data = await response.json();
  return Array.isArray(data) && data[0] ? data[0] : profile;
}

/* ---------- gallery ---------- */

function renderGallery(profiles) {
  els.gallery.replaceChildren();
  if (!profiles.length) {
    const empty = document.createElement("div");
    empty.className = "empty-card";
    empty.textContent = "まだプロフィールがないよ。最初のカードを作ってみよう！";
    els.gallery.appendChild(empty);
    return;
  }
  profiles.forEach((profile) => {
    els.gallery.appendChild(buildCard({
      name: String(profile.name || "").slice(0, LIMITS.name),
      icon: profile.icon,
      color: profile.color,
      favorite: String(profile.favorite || "").slice(0, LIMITS.favorite),
      message: String(profile.message || "").slice(0, LIMITS.message),
      created_at: profile.created_at
    }));
  });
}

async function refreshGallery() {
  els.galleryStatus.textContent = "読み込み中…";
  try {
    const profiles = useSupabase ? await loadSupabaseProfiles() : loadLocalProfiles();
    renderGallery(profiles);
    els.galleryStatus.textContent = profiles.length
      ? `${profiles.length}人のプロフィールがあるよ`
      : "";
  } catch (error) {
    console.error(error);
    els.gallery.replaceChildren();
    els.galleryStatus.textContent = "みんなのプロフィールを読み込めなかったよ。時間をおいて再読み込みしてね。";
  }
}

/* ---------- save ---------- */

function setSaveStatus(text, isError = false) {
  els.saveStatus.textContent = text;
  els.saveStatus.classList.toggle("error-text", isError);
}

async function handleSave() {
  const profile = currentProfile();
  delete profile.pattern;

  if (!profile.name) {
    els.nameError.hidden = false;
    els.name.classList.add("invalid", "shake");
    els.name.focus();
    setTimeout(() => els.name.classList.remove("shake"), 700);
    return;
  }
  els.nameError.hidden = true;
  els.name.classList.remove("invalid");

  els.saveButton.disabled = true;
  els.saveButton.textContent = "保存中…";
  setSaveStatus("");

  try {
    if (useSupabase) {
      await saveSupabaseProfile(profile);
      setSaveStatus("みんなに見せたよ！下の一覧にも出てくるよ 🎉");
    } else {
      saveLocalProfile(profile);
      setSaveStatus("この端末に保存したよ 🎉");
    }
    await refreshGallery();
    document.querySelector(".gallery-section").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    console.error(error);
    setSaveStatus("保存できなかったよ。もう一度ためしてね。", true);
  } finally {
    els.saveButton.disabled = false;
    els.saveButton.textContent = "みんなに見せる";
  }
}

/* ---------- init ---------- */

function bindInputs() {
  const bindings = [
    [els.name, els.nameCount, LIMITS.name],
    [els.favorite, els.favoriteCount, LIMITS.favorite],
    [els.message, els.messageCount, LIMITS.message]
  ];
  bindings.forEach(([input, countEl, limit]) => {
    updateCount(input, countEl, limit);
    input.addEventListener("input", () => {
      if (input.value.length > limit) input.value = input.value.slice(0, limit);
      updateCount(input, countEl, limit);
      if (input === els.name && input.value.trim()) {
        els.nameError.hidden = true;
        els.name.classList.remove("invalid");
      }
      if (input === els.favorite && input.value.trim()) {
        // 自由入力が優先されるので、チップの選択表示を外す
        els.favoriteChoices.querySelectorAll(".choice").forEach((button) => {
          button.setAttribute("aria-pressed", "false");
        });
      }
      refreshColorLocks();
      renderPreview();
    });
  });
  els.secret.addEventListener("input", checkSecret);
  els.saveButton.addEventListener("click", handleSave);
}

els.modeNote.textContent = useSupabase
  ? "保存すると、みんなのプロフィール一覧に表示されます。"
  : "※ いまはお試しモード：保存はこの端末の中だけです（Supabase未設定）。";

/* ---------- login gate ---------- */
(function setupLoginGate() {
  const gate = document.getElementById("loginGate");
  const input = document.getElementById("loginInput");
  const button = document.getElementById("loginButton");
  const error = document.getElementById("loginError");
  if (sessionStorage.getItem("waka-profile-login") === "ok") {
    gate.hidden = true;
    return;
  }
  document.body.style.overflow = "hidden";
  function tryLogin() {
    if (input.value.trim().toLowerCase() === "sakae52") {
      sessionStorage.setItem("waka-profile-login", "ok");
      gate.hidden = true;
      document.body.style.overflow = "";
    } else {
      error.hidden = false;
      input.select();
    }
  }
  button.addEventListener("click", tryLogin);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") tryLogin();
  });
})();

buildChoices();
bindInputs();
refreshColorLocks();
renderPreview();
refreshGallery();
