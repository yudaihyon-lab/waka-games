// GitHub Pages republishes the whole site, including unchanged HTML, on each build.
// Compare against the loaded document, so even a cached first visit can catch up.
;(() => {
  if (!/^https?:$/.test(location.protocol)) return
  if (window.frameElement?.id === 'opsViewport') return
  // Direct game links may have skipped the catalogue's cache-refresh worker.
  const worker = document.currentScript?.src && new URL('./workshop-sw.js', document.currentScript.src)
  const catalogue = !!document.querySelector('main .games')
  if (catalogue && document.documentElement.classList.contains('app-launch')) return

  const loaded = Date.parse(document.lastModified)
  if (!Number.isFinite(loaded)) return
  const checkURL = new URL(location.pathname, location.origin)
  let checking = false
  let snoozeUntil = 0
  let notice

  function offerUpdate(version) {
    notice = document.createElement('div')
    notice.id = 'waka-update'
    const root = notice.attachShadow({mode:'open'})
    root.innerHTML = `
      <style>
        :host{position:fixed;z-index:2147483647;left:50%;top:max(8px,env(safe-area-inset-top));
          transform:translateX(-50%);display:flex;border:2px solid #fff9e5;border-radius:30px;
          background:#163e39;color:white;box-shadow:0 3px 14px #001d2566;white-space:nowrap}
        @media (orientation:portrait) and (any-pointer:coarse){
          :host([rotated]){left:auto;right:8px;top:50%;transform:translate(50%,-50%) translateX(-24px) rotate(90deg)}
        }
        button{font:700 14px system-ui;color:inherit;background:none;border:0;cursor:pointer;
          min-height:44px;min-width:44px;padding:0 12px;touch-action:manipulation;border-radius:24px}
        button:first-child{background:#ffda79;color:#28342b;padding:0 16px}
        button:active{filter:brightness(.85)}
      </style>
      <button type="button" aria-label="新版があります。ページを更新する">↻ 更新する</button>
      <button type="button" aria-label="10分後に再通知">あとで</button>`
    if (document.querySelector('#opsViewport,iframe[data-src^="islands62"]')) {
      notice.setAttribute('rotated','')
    }
    const [refresh, later] = root.querySelectorAll('button')
    refresh.onclick = async () => {
      refresh.disabled = later.disabled = true
      refresh.textContent = '更新中…'
      if (worker && worker.origin === location.origin && 'serviceWorker' in navigator && !navigator.serviceWorker.controller) {
        try {
          const sw = navigator.serviceWorker
          await Promise.race([
            sw.register(worker, {updateViaCache:'none'}).then(() => sw.ready),
            new Promise(resolve => setTimeout(resolve, 2000))
          ])
        } catch { /* A fresh document still works without service workers. */ }
      }
      const target = catalogue && window.frameElement?.title === 'ORIGAMI Games' ? parent : window
      const url = new URL(target.location.href)
      url.searchParams.set('v', String(version))
      target.location.replace(url.href)
    }
    later.onclick = () => {
      snoozeUntil = Date.now() + 600000
      notice.remove()
      notice = null
    }
    document.body.append(notice)
  }

  async function check() {
    if (document.hidden || checking || notice || Date.now() < snoozeUntil) return
    checking = true
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    try {
      checkURL.searchParams.set('check', String(Math.floor(Date.now()/60000)))
      const response = await fetch(checkURL, {
        method:'HEAD', cache:'no-store', redirect:'error', signal:controller.signal
      })
      if (!response.ok || !response.headers.get('Content-Type')?.startsWith('text/html')) return
      const version = Date.parse(response.headers.get('Last-Modified'))
      // Pages replicas can stamp the same release several seconds apart.
      if (version > loaded + 30000 && !document.hidden) offerUpdate(version)
    } catch {
      // Offline or between deployments. Leave the current game running.
    } finally {
      clearTimeout(timer)
      checking = false
    }
  }
  document.addEventListener('visibilitychange', check)
  window.addEventListener('pageshow', check)
  window.addEventListener('online', check)
  setInterval(check, 60000)
})()
