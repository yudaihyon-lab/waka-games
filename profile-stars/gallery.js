// The passphrase stays in memory. Each browser owns its exhibits independently.
let galleryPass='',exhibits=[],galleryIndex=0,totalSparks=0
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')
function newDevice(){return token()+token()+token()+token()}
function galleryDevice(){
 const key='waka.dx.exhibitor'
 let device=localStorage.getItem(key)
 if(!/^[a-f0-9]{64}$/.test(device||'')){device=newDevice();localStorage.setItem(key,device)}
 return device
}
async function galleryRPC(action,target=null,design_data=null){
 const cfg=window.PROFILE_MAKER_CONFIG
 let device
 try{device=galleryDevice()}catch{
  // Viewing is safe without storage. Posting would lose the right to remove it.
  if(action!=='list')throw Error('storage')
  device=newDevice()
 }
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),12000)
 try{
  const r=await fetch(cfg.supabaseUrl+'/rest/v1/rpc/stars_gallery_v1',{
   method:'POST',cache:'no-store',headers:{apikey:cfg.supabaseAnonKey,'Content-Type':'application/json'},
   body:JSON.stringify({pass:galleryPass,device,action,target,design_data}),
   signal:controller.signal
  })
  if(!r.ok){
   const error=await r.json().catch(()=>({}))
   if(error.code==='22023'&&design_data&&(design_data.length>79||design_data.join(', ').length+2>650))throw Error('size')
   if(error.message==='limit')throw Error('limit')
   throw Error('HTTP '+r.status+(/^[A-Z0-9]{5,10}$/.test(error.code)?' / '+error.code:''))
  }
  return await r.json()
 }catch(e){
  if(controller.signal.aborted)throw Error('timeout')
  if(e instanceof TypeError)throw Error('network')
  throw e
 }finally{clearTimeout(timer)}
}
function galleryError(e){
 const messages={
  storage:'保存が制限されているよ。通常のブラウザで保存を許可してね（保存設定）',
  timeout:'展示室から返事がないよ（タイムアウト）',
  network:'展示室に接続できないよ。ネット接続を確認して、プレビューならブラウザで開いてね（通信）',
  size:'このカードは展示室の容量をこえているよ。手元のカードはそのままだよ。',
  limit:'展示は30枚までだよ'
 }
 if(e.message.startsWith('HTTP '))return '展示室でエラーが起きたよ（'+e.message+'）'
 return messages[e.message]||'展示室のデータを表示できなかったよ（表示）'
}
// Version 2 keeps the numeric array format. Custom answers use UTF-16
// lengths plus 100, with three code units per safe integer after the stickers.
function packExhibit(c){
 const text=[]
 const answers=c.a.map((v,i)=>{
  const index=questions[i][1].indexOf(v)
  if(!v||index>=0)return index+1
  for(let j=0;j<v.length;j++)text.push(v.charCodeAt(j))
  return 100+v.length
 })
 if(!text.length)return [c.icon,c.color,c.pat,c.hat,c.foil,...answers,...c.stickers.flat()]
 const d=[2002,c.icon,c.color,c.pat,c.hat,c.foil,...answers,c.stickers.length]
 for(const [id,x,y] of c.stickers)d.push(id*10000+x*100+y)
 for(let i=0;i<text.length;i+=3)d.push(text[i]*4294967296+(text[i+1]||0)*65536+(text[i+2]||0))
 while((d.length-31)%3)d.push(0)
 return d
}
function unpackExhibit({design:d,id,own}){
 if(!Array.isArray(d)||!d.every(Number.isSafeInteger)||d.length<31||(d.length-31)%3)return null
 const modern=d[0]===2002
 const [icon,color,pat,hat,foil]=d.slice(modern?1:0)
 const stickers=[],units=[]
 if(modern){
  const n=d[32]
  if(!(n>=0&&n<=16)||d.length<33+n)return null
  for(const v of d.slice(33,33+n))stickers.push([Math.floor(v/10000),Math.floor(v/100)%100,v%100])
  for(const v of d.slice(33+n))units.push(Math.floor(v/4294967296),v>>>16,v&65535)
 }else{
  for(let i=31;i<d.length;i+=3)stickers.push(d.slice(i,i+3))
 }
 let offset=0
 const a=questions.map(([,options],i)=>{
  const v=d[i+(modern?6:5)]
  if(!modern||v<=100)return options[v-1]||''
  const start=offset
  offset+=v-100
  return offset<=units.length?String.fromCharCode(...units.slice(start,offset)):null
 })
 if(!modern&&!a[0])a[0]='ほしのこ'
 const c=clean({icon,color,pat,hat,foil,a,stickers})
 return c?{...c,gallery:id,own}:null
}
async function loadGallery(){
 const {cards,sky}=await galleryRPC('list')
 exhibits=shuffle(cards.map(unpackExhibit).filter(Boolean))
 totalSparks=sky
}
function startGame(){
 openBox('ほしぞらプロフィール DX','<p>あいことばを入れてね</p><input type="password" autocomplete="off" aria-label="あいことば" maxlength="64"><button class="gold" id="unlock">はじめる</button><p role="status" id="gStatus"></p><a href="../">ゲーム一覧にもどる</a>')
 $('.close').remove()
 modal.setAttribute('closedby','none')
 modal.oncancel=e=>e.preventDefault()
 const input=$('dialog input'),btn=$('#unlock'),status=$('#gStatus')
 btn.onclick=async()=>{
  const pass=input.value.trim().toLowerCase()
  if(!crypto.subtle){status.textContent='HTTPSで開いてね';return}
  btn.disabled=true
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pass))
  if(Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')!==gateHash){
   status.textContent='あいことばをたしかめてね'
   btn.disabled=false
   input.select()
   return
  }
  galleryPass=pass
  modal.removeAttribute('closedby')
  modal.oncancel=null
  modal.close()
  modal.replaceChildren()
  for(const el of document.querySelectorAll('header,main')){
   el.inert=false
   el.style.visibility=''
  }
  drawSky();show()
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
 <button id="reloadGallery">更新</button>
 <div class="wall"></div><p id="gStatus" role="status">${exhibits.length?'カードをタップしてね':'まだ展示はないよ。ホームでじぶんのカードを選んで送ってね。'}</p>`)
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
 $('#reloadGallery').onclick=()=>refreshGallery()
}
async function refreshGallery(){
 openBox('みんなの展示室','<p id="gStatus">星を集めているよ…</p>')
 const status=$('#gStatus')
 try{await loadGallery();if(status.isConnected&&modal.open)galleryGrid()}
 catch(e){
  if(!status.isConnected||!modal.open)return
  status.textContent=galleryError(e)
  const retry=document.createElement('button')
  retry.textContent='もう一度読みこむ'
  retry.onclick=refreshGallery
  status.after(retry)
 }
}
function sendCard(btn,c,id=null){
 return changeExhibit(btn,'save',id,packExhibit(c))
}
async function changeExhibit(btn,action,id,data=null){
 btn.disabled=true
 const status=$('#gStatus')
 status.textContent='通信中…'
 try{
  await galleryRPC(action,id,data)
  if(btn.isConnected&&modal.open){burst('✦');refreshGallery()}
 }catch(e){
  status.textContent=galleryError(e)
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
 $('#editPiece').onclick=()=>editor(c,0,updated=>{
  sendCard($('#done'),updated,c.gallery)
 })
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
$('#gallery').onclick=refreshGallery
startGame()
