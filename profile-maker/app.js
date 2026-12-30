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

const ICONS = ["🐹", "🐰", "🐱", "🐶", "🦊", "🐻", "🐼", "🐸", "🐥", "🦜", "🐢", "🦄", "🐷", "🐮", "🐵", "🦁", "🐯", "🐨", "🦋", "🐬", "🐳", "🦩", "🐧", "🦔", "🐙", "🦀", "🐠", "🦉", "🐺", "🦝", "🐴", "🦒", "🐘", "🦛", "🐊", "🦖"];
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
  { id: "soda", label: "ソーダ", card: "#c9f2f0", deep: "#2a9d8f" }
];
const PATTERNS = [
  { id: "none", label: "なし" },
  { id: "hiragana", label: "ひらがな" },
  { id: "fuwafuwa", label: "ふわふわ" },
  { id: "hoshi", label: "ほし" },
  { id: "hana", label: "おはな" },
  { id: "mizutama", label: "みずたま" },
  { id: "heart", label: "ハート" },
  { id: "check", label: "チェック" }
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
  card.className = "profile-card" + (PATTERNS.some((pt) => pt.id === pattern) && pattern !== "none" ? ` pattern-${pattern}` : "");
  card.style.setProperty("--card", color.card);
  card.style.setProperty("--card-deep", color.deep);

  const icon = document.createElement("div");
  icon.className = "card-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = ICONS.includes(profile.icon) ? profile.icon : "🐹";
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

function makeChoiceButton({ label, pressed, onSelect, title }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "choice";
  button.textContent = label;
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
      label: icon,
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
    els.patternChoices.appendChild(makeChoiceButton({
      label: pattern.label,
      pressed: pattern.id === state.pattern.id,
      onSelect: (button) => {
        state.pattern = pattern;
        selectInGroup(els.patternChoices, button);
        renderPreview();
      }
    }));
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
function refreshColorLocks() {
  const isOwner = els.name.value.trim() === "こはる";
  els.colorChoices.querySelectorAll(".choice").forEach((button) => {
    const color = colorById(button.dataset.colorId);
    const locked = Boolean(color.ownerOnly) && !isOwner;
    button.disabled = locked;
    button.classList.toggle("locked", locked);
    button.title = locked ? "こはる専用の色だよ" : color.label;
  });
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
