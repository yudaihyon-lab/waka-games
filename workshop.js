if (location.hash.includes('access_token=')) history.replaceState(null, '', location.pathname + location.search);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./workshop-sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('更新確認を開始できませんでした', error));
}

const appMode = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (window === window.top && appMode) {
  document.body.replaceChildren();
  import('./entry.js?v=vip1').then(module => module.signIn()).then(async session => {
    const shell = await import('./landscape.js?v=vip1');
    shell.start(session);
  }).catch(() => {
    const retry = document.createElement('button');
    retry.textContent = 'ログイン画面を再読み込み';
    retry.onclick = () => location.reload();
    document.body.replaceChildren(retry);
  });
} else {
  setupCatalogue();
}

function setupCatalogue() {
const originalMain = document.querySelector("main").innerHTML;
const originalHead = document.head.innerHTML;
import('./entry.js?v=vip1').then(module => document.querySelector('main').append(module.backupButton()));
const install = document.querySelector('#install');
const guide = document.querySelector('#guide');
const standalone = matchMedia('(display-mode: standalone)');
let invitation;
function syncInstall() {
  install.hidden = window.parent !== window && window.parent === window.top && window.frameElement?.title === "ORIGAMI Games" || standalone.matches || navigator.standalone === true;
}
syncInstall();
standalone.addEventListener('change', syncInstall);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  invitation = event;
});
window.addEventListener('appinstalled', () => {
  invitation = null;
  install.hidden = true;
  guide.close();
});
install.onclick = async () => {
  if (invitation) {
    const promptEvent = invitation;
    invitation = null;
    try {
      await promptEvent.prompt();
      return;
    } catch (error) {
      console.warn(error);
    }
  }
  guide.showModal();
};

// Only the catalogue loads this script. Compare the original markup so
// opening the install guide or hiding the button cannot trigger a refresh.
let pendingCheck;
async function checkCatalogue() {
  if (document.hidden || pendingCheck || guide.open) return;
  const controller = new AbortController();
  pendingCheck = controller;
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(location.href, {
      cache: 'no-store', redirect: 'error', signal: controller.signal
    });
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return;
    const latest = new DOMParser().parseFromString(await response.text(), 'text/html');
    if (!latest.querySelector('main .games') || latest.title !== document.title) return;
    if (latest.querySelector('main').innerHTML !== originalMain ||
        latest.head.innerHTML !== originalHead) {
      if (!controller.signal.aborted && !document.hidden && !guide.open) {
        if (window.frameElement?.title === "ORIGAMI Games") window.parent.location.reload();
        else location.reload();
      }
    }
  } catch (error) {
    if (!controller.signal.aborted) console.warn('次の復帰時に更新を再確認します', error);
  } finally {
    clearTimeout(timeout);
    if (pendingCheck === controller) pendingCheck = null;
  }
}
function cancelCheck() {
  pendingCheck?.abort();
  pendingCheck = null;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelCheck();
  else checkCatalogue();
});
window.addEventListener('pagehide', cancelCheck);
window.addEventListener('pageshow', event => {
  if (event.persisted) checkCatalogue();
});
document.querySelector('.games').addEventListener('click', cancelCheck, true);

// LINE reads openExternalBrowser when the shared link is tapped in chat.
// A page already inside the webview cannot force Safari to launch.
const shareURL = new URL('./?openExternalBrowser=1', location.href);
const inLine = /\bLine\//i.test(navigator.userAgent);
const android = /Android/i.test(navigator.userAgent);
const note = document.querySelector('.install-note');
const copy = document.createElement('button');
copy.type = 'button';
copy.textContent = 'LINE用リンクをコピー';
copy.style.cssText = 'display:block;margin:10px auto 0;font-size:14px';
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(shareURL.href);
    copy.textContent = 'コピーしました';
  } catch {
    window.prompt('このリンクをコピーしてください', shareURL.href);
  }
};
if (inLine) {
  const browser = android ? 'Chrome' : 'Safari';
  note.textContent = 'LINEで表示中です。' + browser + 'で開いてホーム画面に追加できます。';
  guide.querySelector('h2').textContent = browser + 'で開く';
  guide.querySelector('p').textContent =
    'LINEのメニューから「ブラウザで開く」を選んでください。見つからない場合はリンクをコピーし、' +
    browser + 'のアドレス欄に貼り付けてください。';
  guide.querySelectorAll('p')[1].textContent =
    '開いたら「アプリをダウンロード」をタップしてください。';
  if (android) {
    const link = document.createElement('a');
    link.href = 'intent://' + shareURL.host + shareURL.pathname +
      '#Intent;scheme=https;package=com.android.chrome;end';
    link.textContent = 'Chromeで開く';
    link.className = 'play';
    guide.querySelector('h2').after(link);
  }
  guide.querySelector('form').before(copy);
  install.onclick = () => guide.showModal();
} else {
  note.append(copy);
}
}
