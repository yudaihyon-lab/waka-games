export function start(session) {
const viewport = document.createElement('iframe');
viewport.title = 'ORIGAMI Games';
viewport.allow = "autoplay; fullscreen 'none'";
viewport.src = location.href;
const layout = document.createElement('style');
layout.textContent = `
  html, body { overflow:hidden; padding:0; margin:0 }
  iframe { position:fixed; inset:0; width:100%; height:100%; border:0; }
  #turn:not([hidden]) {
    position:fixed; inset:0; display:grid; place-content:center; justify-items:center;
    gap:14px; background:rgba(50,52,55,.93); color:white; text-align:center;
    padding:18px; font-size:clamp(18px,4vmin,24px);
  }
  #turn small {font-size:14px;color:#eee}
  #turn i {width:72px;height:40px;border:3px solid white;border-radius:9px;
    box-shadow:inset 7px 0 #fff4}
  #turn.vertical i {transform:rotate(90deg)}
  #turn i {margin:18px}
  iframe[inert] {filter:grayscale(1);pointer-events:none}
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

// Keep both orientations available so turning the device clears the notice.
const turn = document.createElement('div');
turn.id = 'turn';
turn.setAttribute('role', 'status');
turn.innerHTML = '<i aria-hidden="true"></i><strong></strong><small>切り替わらないときは、端末の画面回転ロックを解除してください。</small>';
const portrait = matchMedia('(orientation: portrait)');
const starsPath = new URL('./profile-stars/', location.href).pathname;
function checkDirection() {
  const path = viewport.contentDocument?.location.pathname || '';
  const vertical = path.startsWith(starsPath);
  turn.classList.toggle('vertical', vertical);
  turn.querySelector('strong').textContent = vertical
    ? 'スマホを縦向きにしてください' : 'スマホを横向きにしてください';
  turn.hidden = portrait.matches === vertical;
  viewport.inert = !turn.hidden;
}
portrait.addEventListener('change', checkDirection);
window.addEventListener('pageshow', checkDirection);
viewport.addEventListener('load', () => {
  configureFrame(viewport);
  viewport.contentWindow.addEventListener('pageshow', checkDirection);
  checkDirection();
});
document.body.replaceChildren(viewport, turn);
checkDirection();
screen.orientation?.lock?.('any').catch(() => {});

}
