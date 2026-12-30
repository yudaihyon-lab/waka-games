// Exchange cards offline. Only selected fields are included in the portable copy.
function encodeCard(c){
 return 'DX-'+btoa(encodeURIComponent(JSON.stringify(clean(c))))
}
function decodeCard(s){
 if(s.length===8&&valid(s.slice(0,7))&&code(s.slice(0,7))===s)return legacy(s.slice(0,7))
 if(s.startsWith('DX-')&&s.length<24000){
  try{return clean(JSON.parse(decodeURIComponent(atob(s.slice(3)))))}catch{}
 }
 return null
}
function receive(c){
 const data=clean(c)
 if(!data)return
 const same=album.find(x=>!x.mine&&encodeCard(x)===encodeCard(data))
 if(!same){album.unshift({...data,mine:false});save()}
 pos=same?album.indexOf(same):0
 modal.close();show();burst('♥')
}
$('#receive').onclick=()=>{
 openBox('カードをもらう','<p>知っている友だちの交換コードを貼ってね。<br>前の8けたの数字も使えるよ</p><textarea maxlength="24000" aria-label="交換コード"></textarea><p id="error" role="alert"></p><button class="gold" id="add">展示する！</button><p><button id="import">元のカードを読みこむ</button></p>')
 $('#import').onclick=()=>gate(importCards)
 $('#add').onclick=()=>{
  const c=decodeCard($('textarea').value.trim())
  if(c)receive(c)
  else $('#error').textContent='読みこめなかったよ。コードや言葉をたしかめてね'
 }
}
function permitted(i,v){return questions[i][1].includes(v)}
function share(c){
 const live=connected
 openBox('わたす内容をえらぶ',`<p>本名や連絡先が入っていないか見てね。<br>コピーしたカードは相手の手元に残るよ。</p>
 <div class="fields">${c.a.map((s,i)=>s?`<label><input type="checkbox" data-index="${i}" ${permitted(i,s)?'checked':''}>${questions[i][0]}　${esc(s)}</label>`:'').join('')}</div>
 <p>名前をはずすと「ほしのこ」になるよ</p>
 <button id="copyCode">交換コードをつくる</button>
 ${live?'<button id="publish">へやに展示</button><p>へやには候補から選んだ答えだけ届くよ。<br>自分が前に展示したカードは入れかわるよ。</p>':''}
 <div id="output"></div>`)
 function selected(room){
  const out=clean(c)
  out.a=c.a.map((v,i)=>v&&$('[data-index="'+i+'"]').checked&&(!room||permitted(i,v))?v:'')
  if(!out.a[0])out.a[0]='ほしのこ'
  return out
 }
 $('#copyCode').onclick=()=>{
  $('#output').innerHTML='<textarea readonly aria-label="わたすコード"></textarea><button id="copy">コピー</button>'
  const field=$('textarea')
  field.value=encodeCard(selected(false))
  field.select()
  $('#copy').onclick=async()=>{
   field.select()
   try{await navigator.clipboard.writeText(field.value);$('#copy').textContent='コピーしたよ！'}
   catch{$('#copy').textContent='長押しでコピーしてね'}
  }
  modal.scrollTop=modal.scrollHeight
 }
 modal.querySelectorAll('input').forEach(el=>el.onchange=()=>$('#output').replaceChildren())
 if(live)$('#publish').onclick=()=>{
  if(!connected)return roomMenu()
  shared={source:c,data:selected(true)}
  announce()
  modal.close()
  $('.small').textContent='へやに展示したよ。へやを出ると展示がおわるよ'
 }
}

// Supabase Realtime broadcast. No table writes or publicly searchable gallery.
let connected=false, socket=null, topic='', roomCode='', shared=null, clock,seq=0
const hiddenIds=new Set()
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')
const selfId=token()
function frame(event,payload,channel=topic){
 if(socket?.readyState===1)socket.send(JSON.stringify({topic:channel,event,payload,ref:String(++seq)}))
}
function send(data){
 if(connected)frame('broadcast',{type:'broadcast',event:'dx',payload:{...data,from:selfId}})
}
function announce(){
 if(shared)send({type:'card',card:shared.data})
}
function unpublish(c){
 if(shared?.source===c){shared=null;send({type:'gone'})}
}
function sync(msg){
 if(!msg||typeof msg.from!=='string'||!(/^[a-f0-9]{16}$/).test(msg.from)||msg.from===selfId)return
 const id=msg.from
 if(msg.type==='hello'){announce();send({type:'sky',count:skyCount})}
 if(msg.type==='sky'&&Number.isSafeInteger(msg.count)&&msg.count>skyCount){skyCount=msg.count;drawSky()}
 if(msg.type==='star'&&Number.isInteger(msg.i)&&reactions[msg.i])celebrate(msg.i,true)
 if(msg.type==='gone'||msg.type==='card'){
  const active=list()[pos]
  const old=visitors.find(c=>c.live===id)
  if(msg.type==='gone')visitors=visitors.filter(v=>v!==old)
  else{
   if(hiddenIds.has(id))return
   const c=clean(msg.card)
   if(!c||!c.a.every((s,i)=>!s||permitted(i,s)||(i===0&&s==='ほしのこ')))return
   if(old&&encodeCard(old)===encodeCard(c)){old.seen=Date.now();return}
   if(old)visitors=visitors.filter(v=>v!==old)
   if(visitors.length>=100)return
   visitors.splice(pick(visitors.length+1),0,{...c,live:id,seen:Date.now()})
  }
  pos=Math.max(0,list().indexOf(active));show()
 }
}
function leave(message='このブラウザに保存されるよ'){
 send({type:'gone'})
 clearInterval(clock)
 const prev=socket
 socket=null;connected=false;shared=null;visitors=[];hiddenIds.clear();skyCount=0
 prev?.close()
 $('#room').textContent='みんなのへや'
 $('.small').textContent=message
 drawSky();show()
}
function join(key){
 leave()
 roomCode=key
 const config=window.PROFILE_MAKER_CONFIG
 if(!config)return leave('へやの設定が見つからないよ')
 topic='realtime:profile-stars-'+key
 const ws=socket=new WebSocket(config.supabaseUrl.replace('https:','wss:')+'/realtime/v1/websocket?apikey='+encodeURIComponent(config.supabaseAnonKey)+'&vsn=1.0.0')
 const fail=()=>{if(ws===socket)leave('へやにつながらなかったよ。交換コードも使えるよ')}
 $('.small').textContent='へやにつないでいるよ…'
 setTimeout(()=>{if(!connected)fail()},12000)
 ws.onopen=()=>{if(ws===socket)frame('phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false},postgres_changes:[]}})}
 ws.onclose=fail
 ws.onmessage=e=>{
  if(socket!==ws||typeof e.data!=='string'||e.data.length>16000)return
  let m
  try{m=JSON.parse(e.data)}catch{return}
  if(m?.topic!==topic)return
  if(m.event==='phx_error'||m.event==='phx_close')return fail()
  if(m.event==='phx_reply'&&!connected){
   if(m.payload?.status!=='ok')return fail()
   connected=true
   if(!modal.open)roomMenu()
   $('#room').textContent='✦ 入室中'
   $('.small').textContent='自分のカードの「こうかん」から展示できるよ'
   drawSky();send({type:'hello'})
   clock=setInterval(()=>{
    frame('heartbeat',{},'phoenix');announce()
    for(const v of visitors)if(Date.now()-v.seen>75000)sync({from:v.live,type:'gone'})
   },20000)
  }
  if(connected&&m.event==='broadcast'&&m.payload?.event==='dx')sync(m.payload.payload)
 }
}
function roomMenu(){
 if(connected){
  openBox('みんなのへや','<p>いっしょに遊ぶ友だちだけに教えてね</p><input readonly aria-label="へや番号"><p>自分のカードの「こうかん」から展示してね。<br>リアクションはみんなの星座に届くよ。</p><button id="exit">へやを出る</button>')
  $('input').value=roomCode
  $('input').onclick=e=>e.target.select()
  $('#exit').onclick=()=>{leave();modal.close()}
  return
 }
 openBox('みんなのへや','<p>同じ時間にあそぶ友だちとカードを見せあおう。<br>番号を知っている人はだれでも入れるよ。<br>へやを出ても保存されたコピーは残るよ。</p><button id="create">へやをつくる</button><p>または、友だちのへや番号を入れてね</p><input aria-label="へや番号" maxlength="16" placeholder="16文字のへや番号"><button id="join">入る</button><p id="err"></p>')
 $('#create').onclick=()=>{modal.close();join(token())}
 $('#join').onclick=()=>{
  const k=$('input').value.trim().toLowerCase()
  if(!/^[a-f0-9]{16}$/.test(k)){$('#err').textContent='番号をたしかめてね';return}
  modal.close();join(k)
 }
}
$('#room').onclick=()=>gate(roomMenu)
window.addEventListener('pagehide',()=>{if(socket)leave()})
drawSky();show()

// Keep the original classroom gate for group features. The room number is
// separate and freshly generated. The browser gate alone is not authentication.
function gate(next){
 try{if(sessionStorage.getItem('waka-profile-login')==='ok')return next()}catch{}
 openBox('あいことば','<p>元のプロフィールメーカーと同じ<br>あいことばを入れてね</p><input type="password" autocomplete="off" aria-label="あいことば"><button id="unlock">すすむ</button><p id="err"></p>')
 const input=$('input')
 $('#unlock').onclick=async()=>{
  if(!crypto.subtle){$('#err').textContent='HTTPSで開いてね';return}
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input.value.trim().toLowerCase()))
  if(!input.isConnected)return
  if(Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')!==gateHash){$('#err').textContent='あいことばをたしかめてね';return}
  try{sessionStorage.setItem('waka-profile-login','ok')}catch{}
  next()
 }
 input.onkeydown=e=>{if(e.key==='Enter')$('#unlock').click()}
}
function importCards(){
 let rows=[]
 try{rows=JSON.parse(localStorage.getItem('waka-profile-maker-profiles-v1')||'[]')}catch{}
 const cards=[]
 for(const row of Array.isArray(rows)?rows:[]){
  if(!row||typeof row.color!=='string')continue
  const [key,pattern]=row.color.split('+')
  const c=blank()
  c.icon=ICONS.indexOf(row.icon)
  c.color=COLORS.findIndex(x=>x.id===key)
  c.pat=PATTERNS.findIndex(x=>x.id===(pattern||row.pattern||'none'))
  c.a[0]=row.name;c.a[1]=row.favorite||'';c.a[25]=row.message||''
  if(clean(c))cards.push(c)
 }
 openBox('元のカード',cards.length?'<p>このブラウザの元のカードをえらんでね</p><div id="saved"></div>':'<p>このブラウザに読みこめるカードがないよ。<br>元のゲームのお試しモードで保存したカードが対象だよ。</p>')
 if(cards.length)buttons($('#saved'),cards.map(c=>c.a[0]),-1,i=>receive(cards[i]))
}
