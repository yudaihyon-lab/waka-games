import {signIn} from '../entry.js?v=auto2'
import {rpc} from '../vip.js'

const find=id=>document.getElementById(id)
const status=find('status')
find('retry').onclick=()=>location.reload()
function fail(message){
 status.textContent=message
 find('retry').hidden=false
}
function requestKart(access){
 return new Promise((resolve,reject)=>{
  const ws=new WebSocket('wss://tk2-230-24730.vs.sakura.ne.jp/windvale')
  const timer=setTimeout(()=>ws.close(),16000)
  ws.onopen=()=>ws.send(JSON.stringify({mode:'kart',access}))
  ws.onmessage=e=>{
   try{
    const data=JSON.parse(e.data)
    if(data.kart===1&&typeof data.module==='string')resolve(data.module)
    else reject(Error('denied'))
   }catch(err){reject(err)}
   ws.close()
  }
  ws.onclose=()=>{clearTimeout(timer);reject(Error('closed'))}
 })
}
async function start(){
 if(top===window){location.replace('./');return}
 const root=find('login').attachShadow({mode:'closed'})
 root.innerHTML='<link rel="stylesheet" href="../entry.css"><style>*{box-sizing:border-box}#entry{min-height:0}</style><div></div>'
 const session=await signIn({valleyMount:root.querySelector('div')})
 root.replaceChildren()
 find('exit').hidden=false
 find('exit').onclick=async()=>{try{await session.logout()}finally{location.reload()}}
 const {role}=await rpc(session.access,'origami_access')
 if(!['master','vip'].includes(role))return fail('ピヨカートは管理者とVIP限定です。')
 status.textContent='夕凪の大地を読み込み中…'
 const code=await requestKart(session.access)
 const blob=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
 try{
  await import(blob)
  find('gate').remove()
  document.querySelector('main').hidden=false
  document.querySelector('nav').hidden=false
 }finally{URL.revokeObjectURL(blob)}
}
addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
start().catch(()=>fail('読み込めませんでした。通信とログイン状態をご確認ください。'))
