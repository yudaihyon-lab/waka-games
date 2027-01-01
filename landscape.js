export function start(session) {
const viewport = document.createElement('iframe');
viewport.title = 'ORIGAMI Games';
viewport.dataset.layout = "wide";
viewport.allow = "autoplay; fullscreen 'none'";
viewport.src = location.href;
const layout = document.createElement('style');
layout.textContent = `
  html, body { overflow:hidden; padding:0; margin:0 }
  iframe { position:fixed; inset:0; width:100%; height:100%; border:0; }
  @media (orientation:portrait) {
    iframe[data-layout="wide"] {
      inset:0 auto auto 0; width:100vh; width:100dvh; height:100vw;
      transform-origin:0 0; transform:translateX(100vw) rotate(90deg);
    }
  }
  @media (orientation:landscape) {
    iframe[data-layout="tall"] {
      inset:0 auto auto 0; width:100vh; width:100dvh; height:100vw;
      transform-origin:0 0; transform:rotate(-90deg) translateX(-100%);
    }
  }
`;
document.head.append(layout);

function configureFrame(frame) {
  const doc = frame.contentDocument;
  if (!doc || doc.URL === 'about:blank') return;
  if (frame === viewport && doc.querySelector('main .games')) {
    session.addVipManager(doc).catch(()=>{});
    const leave = doc.createElement('button');
    leave.id = 'leave';
    leave.textContent = 'ログアウト';
    leave.onclick = () => {
      session.logout().catch(() => {});
      location.reload();
    };
    doc.querySelector('header').append(leave);
  }
  const style = doc.createElement('style');
  style.textContent = `
    button:is(#full,#fullView,#screen,#fsBtn,#fsCta,#fullscreen,#fullscreenBtn),
    button[aria-label*="全画面"], button[title*="全画面"],
    button[aria-label*="fullscreen" i], button[title*="fullscreen" i],
    #screenNote, #screenInfo {display:none !important}
  `;
  doc.head.append(style);
  // Windvale and Origami Hime navigate inside their own child frames.
  doc.addEventListener('load', event => {
    if (event.target.tagName === 'IFRAME') configureFrame(event.target);
  }, true);
  doc.querySelectorAll('iframe').forEach(configureFrame);
}

// Keep the catalogue and games wide except for DX. Rotate the whole game frame so
// pointer coordinates and the game's viewport always use the same axes.
const starsPath = new URL('./profile-stars/', location.href).pathname;
function checkDirection() {
  const doc = viewport.contentDocument;
  if (!doc || doc.URL === 'about:blank') {
    viewport.dataset.layout = "wide";
    return;
  }
  viewport.dataset.layout = doc.location.pathname.startsWith(starsPath) ? 'tall' : 'wide';
}
window.addEventListener('pageshow', checkDirection);
viewport.addEventListener('load', () => {
  checkDirection();
  configureFrame(viewport);
  viewport.contentWindow?.addEventListener('pageshow', checkDirection);
});
document.body.replaceChildren(viewport);
}
