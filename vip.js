export async function rpc(access, name, args={}) {
  const {supabaseUrl,supabaseAnonKey}=window.PROFILE_MAKER_CONFIG
  const res=await fetch(supabaseUrl+'/rest/v1/rpc/'+name,{
    method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),
    headers:{apikey:supabaseAnonKey,Authorization:'Bearer '+access,'Content-Type':'application/json'},
    body:JSON.stringify(args)
  })
  if(!res.ok) throw Error('Access check failed')
  return res.json()
}

export function manage(access, doc=document) {
  const dialog=doc.createElement('dialog')
  dialog.setAttribute('aria-label','VIP管理')
  const root=doc.createElement('div')
  dialog.append(root)
  const ui=root.attachShadow({mode:'open'})
  dialog.style.cssText='border:0;border-radius:22px;padding:0;width:min(94vw,420px);max-height:90dvh;overflow:auto;touch-action:pan-y;background:#fffbef;color:#173d37;letter-spacing:normal'
  ui.innerHTML=`<style>
  *{box-sizing:border-box;touch-action:pan-y}
  section{padding:22px;font:15px/1.5 system-ui}
  header,li,form,h3{display:flex;align-items:center;gap:8px;justify-content:space-between}
  small{color:#84621b;font-weight:700;letter-spacing:2px}
  h2,h3,p{margin:0}h3{font-size:15px;border-bottom:1px solid #ccd6c8;padding-bottom:9px}
  p{margin:10px 0 16px}ul{margin:0;padding:0}
  button,input{font:inherit;border:0;border-radius:12px;padding:11px;min-height:44px}
  input{width:0;flex:1;border:1px solid #91aaa0;font-size:16px;user-select:text}
  button{background:#e5ecdf;color:#173d37;cursor:pointer;font-weight:700}
  form button{background:#15554c;color:white}li{border-bottom:1px solid #dae0d8;padding:8px 0;overflow-wrap:anywhere}
  li button{color:#923d29;flex-shrink:0;background:#f9e8dc}
  output{display:block;min-height:44px;padding:8px 0;color:#774420;font-size:14px}
  </style><section><header><div><small>ORIGAMI GAMES</small><h2>VIP管理</h2></div><button>閉じる</button></header>
  <p>VIPは開発中のゲームを遊べます。権限を変更できるのはマスターだけです。</p>
  <form><input required aria-label="共通ユーザー名" autocomplete="off" autocapitalize="none" placeholder="共通ユーザー名"><button>VIPを付与</button></form>
  <output role="status"></output><h3>VIPメンバー<span></span></h3><ul></ul></section>`
  const find=s=>ui.querySelector(s), input=find('input'),status=find('output')
  let busy=false
  async function run(operation,target_name=''){
    if(busy)return
    busy=true
    status.textContent='確認中…'
    try{
      const result=await rpc(access,'origami_vip',{operation,target_name})
      if(result.error){status.textContent=result.error==='self'?'マスターの権限は変更できません。':'登録済みの共通ユーザー名を確認してください。';return}
      find('span').textContent=result.names.length+'人'
      find('ul').replaceChildren(...result.names.map(name=>{
        const li=doc.createElement('li'),button=doc.createElement('button')
        button.textContent='解除'
        button.onclick=()=>{if(confirm(name+' のVIPを解除しますか？'))run('revoke',name)}
        li.append(name,button)
        return li
      }))
      status.textContent=operation==='list'?'':target_name+(operation==='grant'?' にVIPを付与しました。':' のVIPを解除しました。')
      input.value=''
    }catch{status.textContent='権限と通信状態を確認し、開き直してください。'}
    finally{busy=false}
  }
  find('form').onsubmit=e=>{
    e.preventDefault()
    const name=input.value.normalize('NFKC').trim().toLowerCase()
    if(!/^[a-z0-9_ぁ-ゖァ-ヺー一-龯]{3,20}$/u.test(name)){status.textContent='共通ユーザー名を3〜20文字で入力してください。';return}
    if(confirm(name+' にVIPを付与しますか？'))run('grant',name)
  }
  find('button').onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  doc.body.append(dialog)
  dialog.showModal()
  run('list')
}
