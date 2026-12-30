// The passphrase stays in memory. Each browser owns its exhibits independently.
let galleryPass='',exhibits=[],galleryIndex=0,totalSparks=0
function galleryDevice(){
 const key='waka.dx.exhibitor'
 let device=localStorage.getItem(key)
 if(!device){device=token()+token()+token()+token();localStorage.setItem(key,device)}
 return device
}
async function galleryRPC(action,target=null,design_data=null){
 const cfg=window.PROFILE_MAKER_CONFIG
 const r=await fetch(cfg.supabaseUrl+'/rest/v1/rpc/stars_gallery_v1',{
  method:'POST',cache:'no-store',headers:{apikey:cfg.supabaseAnonKey,'Content-Type':'application/json'},
  body:JSON.stringify({pass:galleryPass,device:galleryDevice(),action,target,design_data}),
  signal:AbortSignal.timeout(12000)
 })
 if(!r.ok)throw Error((await r.json()).message==='limit'?'limit':'failed')
 return r.json()
}
function packExhibit(c){
 return [c.icon,c.color,c.pat,c.hat,c.foil,...c.a.map((v,i)=>questions[i][1].indexOf(v)+1),...c.stickers.flat()]
}
function unpackExhibit({design:d,id,own}){
 if(!Array.isArray(d)||!d.every(Number.isSafeInteger)||d.length<31||(d.length-31)%3)return null
 const [icon,color,pat,hat,foil]=d
 const a=questions.map(([,options],i)=>options[d[i+5]-1]||'')
 if(!a[0])a[0]='ほしのこ'
 const stickers=[]
 for(let i=31;i<d.length;i+=3)stickers.push(d.slice(i,i+3))
 const c=clean({icon,color,pat,hat,foil,a,stickers})
 return c?{...c,gallery:id,own}:null
}
async function loadGallery(){
 const {cards,sky}=await galleryRPC('list')
 exhibits=shuffle(cards.map(unpackExhibit).filter(Boolean))
 totalSparks=sky
}
function enterGallery(next=galleryGrid){
 if(galleryPass)return next()
 openBox('みんなの展示室','<p>元のプロフィールメーカーと同じ<br>あいことばを入れてね</p><input type="password" aria-label="展示室のあいことば" maxlength="64"><button id="goGallery">入る</button><p id="gStatus" role="status"></p>')
 const input=$('dialog input'),btn=$('#goGallery'),status=$('#gStatus')
 btn.onclick=async()=>{
  btn.disabled=true;status.textContent='たしかめているよ…'
  galleryPass=input.value.trim().toLowerCase()
  try{
   await loadGallery()
   if(btn.isConnected&&modal.open)next()
  }catch{
   galleryPass='';btn.disabled=false;status.textContent='あいことばと通信をたしかめてね'
  }
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)btn.click()}
 input.focus()
}
function skyLabel(){
 const n=totalSparks?1+(totalSparks-1)%10:0
 return 'みんなの星座　'+'★'.repeat(n)+'☆'.repeat(10-n)
}
function galleryGrid(){
 openBox('みんなの展示室',`<p id="sharedSky">${skyLabel()}</p>
 <button id="chooseMine">みんなに見せる</button><button id="reloadGallery">更新</button>
 <div class="wall"></div><p id="gStatus" role="status">${exhibits.length?'カードをタップしてね':'まだ展示はないよ。最初の１枚をかざろう！'}</p>
 <button id="lockGallery">展示室を出る</button>`)
 const wall=$('.wall')
 // Build thumbnails in batches for large galleries.
 let offset=0
 function more(){
  const end=Math.min(offset+18,exhibits.length)
  while(offset<end){
   const i=offset++,c=exhibits[i],wrap=document.createElement('div')
   wrap.innerHTML=card(c)+(c.own?'<small>このブラウザの展示</small>':'')
   wrap.firstElementChild.onclick=()=>{galleryIndex=i;view(c)}
   wall.append(wrap)
  }
  if(offset<exhibits.length){
   const btn=document.createElement('button')
   btn.textContent='もっと見る';btn.onclick=()=>{btn.remove();more()};wall.append(btn)
  }
 }
 more()
 $('#lockGallery').onclick=()=>{galleryPass='';exhibits=[];modal.close()}
 $('#chooseMine').onclick=()=>{
  openBox('かざるカードをえらんでね','<div class="wall"></div><button id="newPiece">新しくつくる</button><button id="wallBack">もどる</button>')
  for(const c of album.filter(m=>m.mine)){
   $('.wall').insertAdjacentHTML('beforeend','<div>'+card(c)+'</div>')
   $('.wall').lastElementChild.firstElementChild.onclick=()=>prepareExhibit(c)
  }
  $('#newPiece').onclick=()=>editor(null,0,c=>prepareExhibit(c))
  $('#wallBack').onclick=galleryGrid
 }
 $('#reloadGallery').onclick=()=>refreshGallery()
}
async function refreshGallery(){
 openBox('みんなの展示室','<p id="gStatus">星を集めているよ…</p>')
 const status=$('#gStatus')
 try{await loadGallery();if(status.isConnected&&modal.open)galleryGrid()}
 catch{status.textContent='読みこめなかったよ。もう一度開いてね';galleryPass=''}
}
function prepareExhibit(c,id=null){
 const data=packExhibit(c),preview=unpackExhibit({design:data})
 openBox('みんなに見せる？',`<div class="proof">${card(preview)}</div>
 <p>あいことばを知る人がいつでも見られるよ。<br>候補にない名前は「ほしのこ」になるよ。<br>候補にない答えは送らないよ。</p>
 <div class="fields"></div>
 <p>編集・削除はこのブラウザだけ。<br>ブラウザのデータを消す前に展示をはずしてね。</p>
 <button class="gold" id="postPiece">${id?'展示を更新する':'みんなに見せる'}</button><p id="gStatus" role="status"></p>`)
 $('.proof button').disabled=true
 preview.a.forEach((v,i)=>{
  if(!v||!data[i+5])return
  const row=document.createElement('label')
  row.innerHTML='<input type="checkbox" checked>'+esc(questions[i][0]+'　'+v)
  row.firstChild.onchange=e=>{
   data[i+5]=e.target.checked?questions[i][1].indexOf(v)+1:0
   $('.proof').innerHTML=card(unpackExhibit({design:data}))
   $('.proof button').disabled=true
  }
  $('.fields').append(row)
 })
 $('#postPiece').onclick=e=>changeExhibit(e.currentTarget,'save',id,data)
}
async function changeExhibit(btn,action,id,data=null){
 btn.disabled=true
 const status=$('#gStatus')
 status.textContent='通信中…'
 try{
  await galleryRPC(action,id,data)
  if(btn.isConnected&&modal.open){burst('✦');refreshGallery()}
 }catch(e){
  status.textContent=e.message==='limit'?'展示は30枚までだよ':'通信を確認して、展示室を更新してね'
  btn.disabled=false
 }
}
function galleryControls(c){
 return '<button id="galleryBack">展示室へ</button>'+(c.own?'<button id="editPiece">展示を編集</button><button id="dropPiece">展示をはずす</button>':'')
}
function bindGallery(c){
 $('#galleryBack').onclick=galleryGrid
 $('#progress').textContent=skyLabel()
 $('#reply').textContent='みんなで星座をつくろう！'
 if(!c.own)return
 $('#editPiece').onclick=()=>editor(c,0,updated=>prepareExhibit(updated,c.gallery))
 $('#dropPiece').onclick=()=>{
  openBox('展示をはずす？','<p>手元のカードは残るよ</p><button id="removePiece">展示からはずす</button><p id="gStatus"></p>')
  $('#removePiece').onclick=e=>changeExhibit(e.currentTarget,'remove',c.gallery)
 }
}
function browseGallery(d){
 galleryIndex=(galleryIndex+d+exhibits.length)%exhibits.length
 view(exhibits[galleryIndex])
}
async function galleryReaction(c,i){
 const reply=$('#reply'),progress=$('#progress')
 burst(Array.from(reactions[i])[0])
 try{
  totalSparks=await galleryRPC('react',c.gallery)
  progress.textContent=skyLabel()
  reply.textContent=totalSparks%10?'みんなの星が光ったよ！':'星座が完成したよ！'
 }catch{reply.textContent='展示室を更新してね'}
}
$('#gallery').onclick=()=>galleryPass?refreshGallery():enterGallery()
