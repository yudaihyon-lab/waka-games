import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { WebSocketServer } from 'ws'
import { Hub } from './rooms.js'
const mime = {
  css: 'text/css',
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  jpg: 'image/jpeg',
  png: 'image/png',
  wav: 'audio/wav',
  mp3: 'audio/mpeg',
  glb: 'model/gltf-binary',
  bin: 'application/octet-stream',
  json: 'application/json',
}
const server = http.createServer(async (req, res) => {
  const path =
    req.url.split('?')[0].replace(/^\/(piyo-ops\/)?/, '') || 'index.html'
  const type = mime[path.split('.').pop()]
  if (!type || (!/^[-.\w]+$/.test(path) && !/^audio\/sfx\/(shot-[a-f]\.wav|(reload|physical-impacts|waraji-steps)\.mp3)$/.test(path)) || /^(server|package)/.test(path))
    return res.writeHead(404).end()
  try {
    let file = await readFile(new URL(path, import.meta.url))
    if (path === 'index.html')
      file = file.toString().replace('data-mode="peer"', 'data-mode="socket"')
    res
      .writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' })
      .end(file)
  } catch {
    res.writeHead(404).end()
  }
})
const hub = new Hub(),
  io = new WebSocketServer({ server, path: '/arena', maxPayload: 1024 })
let seq = 0
io.on('connection', (ws, req) => {
  if (
    hub.clients.size >= 48 ||
    !URL.canParse(req.headers.origin) ||
    ![req.headers.host, process.env.PREVIEW_HOST].includes(
      new URL(req.headers.origin).host,
    )
  )
    return ws.close(1008)
  const id = ++seq
  hub.add(id, (m) => {
    if (ws.readyState === 1 && ws.bufferedAmount < 65536)
      ws.send(JSON.stringify(m))
  })
  ws.on('error', () => ws.terminate())
  ws.on('close', () => hub.drop(id))
  ws.on('message', (data) => {
    if (!hub.clients.has(id)) return ws.close()
    try {
      hub.input(id, JSON.parse(data))
    } catch {
      ws.close(1003)
    }
  })
})
setInterval(() => hub.tick(), 50)
server.listen(process.env.PORT || 3000, '0.0.0.0')
