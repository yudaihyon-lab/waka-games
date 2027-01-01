if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./workshop-sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('更新確認を開始できませんでした', error));
}

const originalMain = document.querySelector("main").innerHTML;
const originalHead = document.head.innerHTML;
const install = document.querySelector('#install');
const guide = document.querySelector('#guide');
const standalone = matchMedia('(display-mode: standalone)');
let invitation;
function syncInstall() {
  install.hidden = standalone.matches || navigator.standalone === true;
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
      if (!controller.signal.aborted && !document.hidden && !guide.open) location.reload();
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
