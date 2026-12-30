// Each backup is a separate snapshot. Only an access token goes to PostgREST.
// The AES key stays in the recovery code held by the parent.
;(()=>{
 const cfg=window.PROFILE_MAKER_CONFIG
 if(!cfg?.supabaseUrl||!cfg.supabaseAnonKey||!window.crypto?.subtle)return
 const endpoint=cfg.supabaseUrl+'/rest/v1/profile_stars_backups'
 const headers={apikey:cfg.supabaseAnonKey}
 const button=$('#backup')
 const b64=bytes=>{
  let binary=''
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 const bytes=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const keyFor=secret=>crypto.subtle.importKey('raw',secret.slice(32),'AES-GCM',false,['encrypt','decrypt'])
 async function request(method,secret,payload,id){
  const token=Array.from(secret.slice(0,32),n=>n.toString(16).padStart(2,'0')).join('')
  const url=endpoint+'?select=id,payload'+(id?'&id=eq.'+encodeURIComponent(id):'')
  const response=await fetch(url,{method,cache:'no-store',
   headers:{...headers,'x-stars-key':token,'Content-Type':'application/json',Prefer:'return=representation'},
   body:payload?JSON.stringify({payload}):undefined,signal:AbortSignal.timeout(15000)})
  if(!response.ok)throw Error()
  const rows=await response.json()
  if(rows.length!==1)throw Error()
  return rows[0]
 }
 function menu(){
  openBox('おとなとバックアップ',`
   <p>保護者の方と一緒に使ってください。<br>自分で作ったカードの自由入力も含めて暗号化し、Supabase に保存します。もらったカードは送りません。</p>
   <p>保存ごとに新しい復元コードができます。コードを持つ人は復元・削除できます。友だちに渡さず、大人が保管してください。</p>
   <button id="uploadStars">自分のカードを保存</button>
   <textarea id="restoreCode" maxlength="90" aria-label="復元コード" placeholder="復元コードをここに貼り付け" autocomplete="off" spellcheck="false"></textarea>
   <button id="restoreStars">この端末に追加</button><button id="eraseStars">バックアップを削除</button>
   <p role="status" id="backupStatus"></p>`)
  const input=$('#restoreCode'), status=$('#backupStatus')
  function bind(selector,action){
   $(selector).onclick=async()=>{
    const controls=Array.from(modal.querySelectorAll('button,textarea'))
    controls.forEach(b=>b.disabled=true)
    modal.oncancel=e=>e.preventDefault()
    status.textContent='通信中…'
    try{await action()}
    catch{status.textContent='完了できませんでした。通信状態と復元コードを確認してください。'}
    finally{
     modal.oncancel=null
     controls.forEach(b=>b.disabled=false)
    }
   }
  }
  function readCode(){
   const s=input.value.trim()
   if(!/^WKS-[A-Za-z0-9_-]{86}$/.test(s))throw Error()
   const secret=bytes(s.slice(4))
   if('WKS-'+b64(secret)!==s)throw Error()
   return secret
  }
  bind('#uploadStars',async()=>{
   const cards=album.filter(c=>c.mine).map(clean)
   if(!cards.length){status.textContent='自分で作ったカードがありません';return}
   const data=new TextEncoder().encode(JSON.stringify(cards))
   if(data.length>260000){status.textContent='カードの量が保存上限を超えています';return}
   const secret=crypto.getRandomValues(new Uint8Array(64))
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFor(secret),data)
   const body=new Uint8Array(12+encrypted.byteLength)
   body.set(iv);body.set(new Uint8Array(encrypted),12)
   input.value='WKS-'+b64(secret)
   await request('POST',secret,b64(body))
   status.textContent='保存しました。次の保存は別のコピーになります。復元コードを必ず控えてください。'
   input.disabled=false;input.select()
   if(!$('#copyStars')){
    const copy=document.createElement('button')
    copy.id='copyStars';copy.textContent='復元コードをコピー'
    input.after(copy)
    copy.onclick=async()=>{
     input.select()
     try{await navigator.clipboard.writeText(input.value);status.textContent='コピーしました。安全な場所に保管してください。'}
     catch{status.textContent='長押ししてコピーしてください'}
    }
   }
  })
  async function snapshot(){
   const secret=readCode()
   const {payload,id}=await request('GET',secret)
   const data=bytes(payload)
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},await keyFor(secret),data.slice(12))
   const cards=JSON.parse(new TextDecoder().decode(raw)).map(clean)
   if(!cards.length||cards.some(c=>!c))throw Error()
   return {secret,cards,id}
  }
  bind('#restoreStars',async()=>{
   const {cards}=await snapshot()
   const cardKey=c=>JSON.stringify(clean(c))
   const known=new Set(album.filter(c=>c.mine).map(cardKey))
   const fresh=cards.filter(c=>!known.has(cardKey(c))).map(c=>({...c,mine:true}))
   const next=[...fresh,...album]
   localStorage.setItem(storageKey,JSON.stringify({album:next,stars}))
   album=next;pos=0;show()
   status.textContent=fresh.length?fresh.length+'枚を追加しました':'すでにこの端末にあります'
  })
  bind('#eraseStars',async()=>{
   const {secret,id}=await snapshot()
   if(!confirm('この復元コードのバックアップを完全に削除しますか？ 端末のカードは残ります。')){status.textContent='キャンセルしました';return}
   await request('DELETE',secret,null,id)
   input.value='';status.textContent='このバックアップを削除しました'
  })
 }
 button.onclick=menu
 // A schema check with no recovery token returns no card data.
 fetch(endpoint+'?select=id&limit=0',{headers,cache:'no-store'})
  .then(r=>{if(r.ok)button.hidden=false}).catch(()=>{})
})()
