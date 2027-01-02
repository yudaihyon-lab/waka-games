import {signIn} from '../entry.js?v=auto2'
import {rpc} from '../vip.js'

const $ = selector => document.querySelector(selector)
const status = $('#status'), form = $('form')
const storageKey = 'drum.live.key1'
let supplied = location.hash.slice(1)
if (supplied) history.replaceState(null, '', location.pathname)
$('#retry').onclick = () => location.reload()
addEventListener('pageshow', e => { if (e.persisted) location.reload() })

async function start() {
  const root = $('#login').attachShadow({mode:'closed'})
  root.innerHTML = '<link rel="stylesheet" href="../entry.css"><style>*{box-sizing:border-box}#entry{min-height:0}</style><div></div>'
  const session = await signIn({valleyMount:root.querySelector('div')})
  root.replaceChildren()
  const {role} = await rpc(session.access, 'origami_access')
  if (role !== 'master') {
    status.textContent = 'このゲームは管理者限定です。'
    return
  }
  try { supplied ||= localStorage.getItem(storageKey) } catch {}
  status.textContent = 'ドラムの達人　｜　管理者限定'
  form.hidden = false
  form.onsubmit = e => { e.preventDefault(); unlock(form.elements[0].value.trim()) }
  if (supplied) await unlock(supplied)
}

let file
async function unlock(code) {
  form.hidden = true
  status.textContent = 'ライブの準備中…'
  try {
    if (!file) {
      const res = await fetch('four.bin')
      if (!res.ok) throw Error()
      file = new Uint8Array(await res.arrayBuffer())
    }
    let data,key
    try {
      const raw = Uint8Array.from(atob(code.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0))
      key = await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
      data = new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:file.subarray(0,12)},key,file.subarray(12)))
    } catch {
      form.hidden = false
      status.textContent = '演奏キーを確認してください。'
      return
    }
    try { if ($('#save').checked) localStorage.setItem(storageKey,code) } catch {}
    const {init} = await import('./game.js?v=set1')
    const dataBuffer=data.buffer
    const view=new DataView(dataBuffer), samples=[]
    for(let pos=0;pos<view.byteLength;){
      const size=view.getUint32(pos)
      pos+=4
      if(!size||pos+size>view.byteLength)throw Error('Invalid drum sample')
      samples.push(dataBuffer.slice(pos,pos+size))
      pos+=size
    }
    if(samples.length!==5)throw Error('Incomplete drum set')
    async function loadSong(id){
      const response=await fetch(id+'.bin',{signal:AbortSignal.timeout(45000)})
      if(!response.ok)throw Error('Song download failed')
      const pack=new Uint8Array(await response.arrayBuffer())
      const bytes=new Uint8Array(await crypto.subtle.decrypt(
        {name:'AES-GCM',iv:pack.subarray(0,12)},key,pack.subarray(12)))
      const split=bytes.indexOf(0)
      const [chart,lyrics]=JSON.parse(new TextDecoder().decode(bytes.subarray(0,split)))
      return {chart,lyrics,audio:bytes.buffer.slice(split+1)}
    }
    await init(loadSong,samples)
    file = supplied = null
    $('#gate').remove()
    $('main').hidden = false
  } catch { fail() }
}
function fail() {
  status.textContent = '読み込めませんでした。通信とログイン状態を確認してください。'
  $('#retry').hidden = false
}
start().catch(fail)
