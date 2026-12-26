// Only the two derived keys live for this play session. The service sees neither
// the password nor the readable bookmark. A stale revision cannot replace a newer one.
const CloudBookmark=(()=>{
 const endpoint='https://origami-hime-bookmark.waka-3097.chatgpt.site/v1/bookmark';
 const enc=new TextEncoder(),mark='origami-town-1';
 let session=null,pending=false;
 const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
 const hash=data=>crypto.subtle.digest('SHA-256',data).then(hex);
 const pack=data=>btoa(Array.from(data,b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 const unpack=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),v=>v.charCodeAt(0));
 async function derive(name,password){
  name=name.normalize('NFKC').trim().toLowerCase();
  if(!/^[\p{L}\p{M}\p{N}_ー-]{1,24}$/u.test(name))throw Error('名前は24文字以内で、文字・数字・「_」「-」が使えます。');
  if([...password].length<12||password.length>128)throw Error('パスワードは12〜128文字にしてください。');
  const account=await hash(enc.encode('origami-name-v1:'+name));
  const secret=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const seed=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('origami-v1:'+account),iterations:600000,hash:'SHA-256'},secret,256);
  const key=await crypto.subtle.importKey('raw',seed,'AES-GCM',false,['encrypt','decrypt']);
  const proof=await hash(new Uint8Array([...enc.encode('login-v1:'),...new Uint8Array(seed)]));
  return {account,proof,key,name}
 }
 async function request(keys,action,record){
  const {account,proof,key,revision}=keys;
  let payload;
  if(record){
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(account)},key,enc.encode(record));
   payload=pack(new Uint8Array([...iv,...new Uint8Array(sealed)]));
   if(payload.length>96000)throw Error('しおりが大きすぎます。この端末の記録は残っています。')
  }
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
   const r=await fetch(endpoint,{method:'POST',signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({action,account,proof,payload,revision})});
   if(r.status===401)throw Error('名前かパスワードが違います。');
   if(r.status===409)throw Error(action==='create'?'その名前は登録済みです。':'別の保存があります。上書きせずに止めました。タイトルで読み直してください。');
   if(r.status===429)throw Error('少し時間をおいて試してください。');
   if(!r.ok)throw Error('保存先に接続できません。');
   const result=await r.json();
   if(!Number.isSafeInteger(result.revision))throw Error('保存結果を確認できません。');
   keys.revision=result.revision;
   if(action!=='read')return;
   const data=unpack(result.payload);
   const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12),additionalData:enc.encode(account)},key,data.slice(12));
   return JSON.parse(new TextDecoder().decode(plain))
  }finally{clearTimeout(timer)}
 }
 function local(){
  const value=JSON.parse(gameStore.getItem(mark)||'null');
  if(value&&!('arena' in value))value.arena=gameStore.getItem('origami-hime-arena-v1');
  return value
 }
 function summary(v){
  if(!v||!Number.isFinite(v.hour)||v.hour<0||v.hour>=24||!Number.isFinite(v.x)||v.x<70||v.x>=2304||!Number.isSafeInteger(v.dayIndex??0)||(v.dayIndex??0)<0)throw Error('しおりを読み取れません。');
  const p=JSON.parse(v.arena||'{}');
  if(!p||typeof p!=='object'||Array.isArray(p))throw Error('記録の形式が違います。');
  return (v.place?.label||(v.room?'アッシュの部屋':'パン屋通り'))+'　'+WorldTime.dateLabel(v.dayIndex||0)+'　'+(p.lint||0)+' リント'
 }
 async function sync(){
  if(!session)return;
  if(pending)throw Error('前の保存が終わるまでお待ちください。');
  pending=true;
  try{await request(session,'write',JSON.stringify(local()))}finally{pending=false}
 }
 function show(resume){
  if(pending||document.querySelector('.cloudBook'))return;
  const dialog=document.createElement('dialog');
  dialog.className='cloudBook';
  dialog.innerHTML=`<form>
   <header><strong>雲のしおり</strong><button type="button" class="back">閉じる</button></header>
   <section><button type="button" class="load">読み込む</button><button type="button" class="create">新規登録</button></section>
   <label>名前<input name="username" autocomplete="username" required maxlength="48" placeholder="引き継ぎ用の名前"></label>
   <label>パスワード<input name="password" type="password" required maxlength="128" placeholder="12文字以上"></label>
   <div class="helpers"><button type="button" class="reveal">表示</button><button type="button" class="generate">自動生成</button><button type="button" class="copy">コピー</button></div>
   <p role="status"></p><button class="submit" type="submit"></button>
  </form>`;
  document.body.append(dialog);
  const el=q=>dialog.querySelector(q),form=el('form'),pass=form.elements.password,user=form.elements.username,msg=el('p');
  let create=false,busy=false,selected;
  const hint=text=>{msg.textContent=text};
  function tab(register){
   create=register;
   el('.create').classList.toggle('active',create);el('.load').classList.toggle('active',!create);
   el('.generate').hidden=el('.copy').hidden=!create;
   pass.autocomplete=create?'new-password':'current-password';
   el('.submit').textContent=create?'このしおりを登録':'しおりを確認';
   el('.submit').disabled=false;
   if(create){
    let v;try{v=local()}catch{}
    if(!v){hint('先に手帳でしおりを挟んでください。');el('.submit').disabled=true;return}
    hint(summary(v)+' を登録。専用のパスワードを保管してください。再発行はできません。')
   }else hint('毎回ここから再開すると、しおりを挟むたびに雲にも保存されます。')
  }
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  dialog.onclose=()=>dialog.remove();
  el('.back').onclick=()=>{if(!busy)dialog.close()};
  el('.create').onclick=()=>tab(true);el('.load').onclick=()=>tab(false);
  el('.reveal').onclick=()=>{pass.type=pass.type==='password'?'text':'password';el('.reveal').textContent=pass.type==='text'?'隠す':'表示'};
  el('.generate').onclick=()=>{pass.value=pack(crypto.getRandomValues(new Uint8Array(18)));pass.type='text';el('.reveal').textContent='隠す';pass.select()};
  el('.copy').onclick=async()=>{if(!pass.value)return;try{await navigator.clipboard.writeText(pass.value);hint('コピーしました。名前と一緒に保管してください。')}catch{pass.type='text';pass.select();hint('選択したパスワードをコピーしてください。')}};
  form.onsubmit=async e=>{
   e.preventDefault();if(busy)return;
   if(selected){
    session=selected.keys;
    if(resume){gameStore.loadBookmark(selected.value);dialog.close();resume()}
    else dialog.close();
    return
   }
   busy=true;form.inert=true;hint('しおりを確認中…');
   try{
    const keys=await derive(user.value,pass.value);
    const value=create?local():await request(keys,'read');
    const details=summary(value);
    if(create){await request(keys,'create',JSON.stringify(value));if(!resume)session=keys}
    selected={keys,value};
    el('section').hidden=true;el('.helpers').hidden=true;pass.value='';pass.disabled=user.disabled=true;
    for(const l of dialog.querySelectorAll('label'))l.hidden=true;
    hint((create?'登録しました。':'')+keys.name+'　'+details+'。次にしおりを挟むと、この端末とクラウドの両方を更新します。');
    el('.submit').textContent=resume?'このしおりから再開':'冒険に戻る'
   }catch(err){hint(err.name==='Error'?err.message:'通信か読み込みに失敗しました。記録は変更していません。')}
   finally{busy=false;form.inert=false}
  };
  el('section').hidden=!resume;
  tab(!resume);dialog.showModal()
 }
 return {show,sync,get linked(){return !!session},get busy(){return pending}}
})();
