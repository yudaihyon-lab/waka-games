import { Hub } from './rooms.js?v=kitten2'
// Same protocol on a dedicated server and the static Pages fallback.
export function connect(receive, waiting) {
  const hosted = location.hostname === 'yudaihyon-lab.github.io'
  const direct = hosted || document.documentElement.dataset.mode === 'socket'
  let failures = 0
  let stopped = false,
    cleanup,
    write
  async function start() {
    let closed = false,
      seen = Date.now(),
      sock,
      peer,
      link,
      interval
    const deliver = (m) => {
      if (!closed) {
        seen = Date.now()
        failures = 0
        receive(m)
      }
    }
    const timer = setInterval(() => {
      if (Date.now() - seen > (direct ? 6000 : 13000)) retry()
    }, 1000)
    cleanup = () => {
      closed = true
      write = null
      clearInterval(timer)
      clearInterval(interval)
      sock?.close()
      peer?.destroy()
    }
    function retry() {
      if (closed || stopped) return
      cleanup()
      waiting(++failures)
      setTimeout(
        () => {
          if (!stopped) start()
        },
        (direct ? Math.min(8000, 350 * 2 ** Math.min(5, failures - 1)) : 1000) +
          Math.random() * (direct ? 250 : 1200),
      )
    }
    if (direct) {
      sock = new WebSocket(
        hosted ? 'wss://tk2-230-24730.vs.sakura.ne.jp/arena' :
          (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/arena',
      )
      sock.onmessage = (e) => deliver(JSON.parse(e.data))
      sock.onclose = retry
      write = (m) => {
        if (sock.readyState === 1 && (m.type !== 'move' || sock.bufferedAmount < 8192))
          sock.send(JSON.stringify(m))
      }
      return
    }
    if (!window.Peer) {
      try { await import('./peerjs.min.js') } catch { retry(); return }
      if (closed || stopped) return
    }
    const key = 'waka-piyo-v4-' + location.hostname.replace(/[^a-z0-9]/gi, '')
    function join() {
      peer = new Peer()
      peer.on('error', retry)
      peer.on('open', () => {
        link = peer.connect(key, { reliable: true, serialization: 'json' })
        link.on('data', deliver)
        link.on('close', retry)
        link.on('error', retry)
        write = (m) => {
          if (link.open) link.send(m)
        }
      })
    }
    const leader = (peer = new Peer(key))
    leader.on('error', (e) => {
      if (!closed && e.type === 'unavailable-id') {
        leader.destroy()
        join()
      } else if (e.type !== 'peer-unavailable') retry()
    })
    leader.on('open', () => {
      const hub = new Hub()
      let seq = 1
      hub.add(1, deliver)
      write = (m) => hub.input(1, m)
      leader.on('connection', (c) => {
        const id = ++seq
        c.on('open', () => {
          if (hub.clients.size >= 24) return c.close()
          hub.add(id, (m) => {
            if (c.open && c.dataChannel.bufferedAmount < 65536) c.send(m)
          })
        })
        c.on('data', (m) => hub.input(id, m))
        c.on('close', () => hub.drop(id))
        c.on('error', () => hub.drop(id))
      })
      interval = setInterval(() => hub.tick(), 60)
    })
  }
  start()
  return {
    send: (m) => write?.(m),
    close() {
      stopped = true
      cleanup()
    },
  }
}
