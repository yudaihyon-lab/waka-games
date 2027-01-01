// One landscape viewport for both the catalogue and every game it opens.
// Rotating the frame keeps canvas sizes and input coordinates aligned.
const viewport = document.createElement('iframe');
viewport.title = 'ORIGAMI Games';
viewport.allow = "autoplay; fullscreen 'none'";
viewport.src = location.href;
const layout = document.createElement('style');
layout.textContent = `
  html, body { overflow:hidden; padding:0; margin:0 }
  iframe { position:fixed; inset:0; width:100%; height:100%; border:0; transform-origin:0 0 }
  @media (orientation:portrait) {
    iframe { width:100vh; width:100dvh; height:100vw; transform:translateX(100vw) rotate(90deg) }
  }
`;
document.head.append(layout);

function configureFrame(frame) {
  const doc = frame.contentDocument;
  if (!doc || doc.URL === 'about:blank') return;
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
viewport.addEventListener('load', () => configureFrame(viewport));
document.body.replaceChildren(viewport);
try {
  await screen.orientation?.lock?.('landscape');
} catch {
  // iOS and devices with rotation lock use the CSS transform above.
}
