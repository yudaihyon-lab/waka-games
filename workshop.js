if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./workshop-sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('更新確認を開始できませんでした', error));
}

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
