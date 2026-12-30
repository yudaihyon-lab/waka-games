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
 openBox('カードをもらう','<p>知っている友だちの交換コードを貼ってね。<br>前の8けたの数字も使えるよ</p><textarea maxlength="24000" aria-label="交換コード"></textarea><p id="error" role="alert"></p><button class="gold" id="add">受けとる</button><p><button id="import">元のカードを読みこむ</button></p>')
 $('#import').onclick=importCards
 $('#add').onclick=()=>{
  const c=decodeCard($('textarea').value.trim())
  if(c)receive(c)
  else $('#error').textContent='読みこめなかったよ。コードや言葉をたしかめてね'
 }
}
function permitted(i,v){return questions[i][1].includes(v)}
function share(c){
 openBox('わたす内容をえらぶ',`<p>本名や連絡先が入っていないか見てね。<br>コピーしたカードは相手の手元に残るよ。</p>
 <div class="fields">${c.a.map((s,i)=>s?`<label><input type="checkbox" data-index="${i}" ${permitted(i,s)?'checked':''}>${questions[i][0]}　${esc(s)}</label>`:'').join('')}</div>
 <p>名前をはずすと「ほしのこ」になるよ</p>
 <button id="copyCode">交換コードをつくる</button>
 <div id="output"></div>`)
 function selected(){
  const out=clean(c)
  out.a=c.a.map((v,i)=>v&&$('[data-index="'+i+'"]').checked?v:'')
  if(!out.a[0])out.a[0]='ほしのこ'
  return out
 }
 $('#copyCode').onclick=()=>{
  $('#output').innerHTML='<textarea readonly aria-label="わたすコード"></textarea><button id="copy">コピー</button>'
  const field=$('textarea')
  field.value=encodeCard(selected())
  field.select()
  $('#copy').onclick=async()=>{
   field.select()
   try{await navigator.clipboard.writeText(field.value);$('#copy').textContent='コピーしたよ！'}
   catch{$('#copy').textContent='長押しでコピーしてね'}
  }
  modal.scrollTop=modal.scrollHeight
 }
 modal.querySelectorAll('input').forEach(el=>el.onchange=()=>$('#output').replaceChildren())
}

const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')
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
