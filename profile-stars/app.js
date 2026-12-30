const $=s=>document.querySelector(s), modal=$('dialog')
const choices=[
 ['うさぎ','ねこ','くま','いぬ'],
 ['すみれ','ソーダ','もも','ミント','レモン'],
 ['ルナ','そら','ココ','モカ','ひなた','ラムネ','ゆず','ミルク','リク','ニコ'],
 ['おえかき','ゲーム','サッカー','ダンス','どくしょ','うた','むしとり','こうさく','おにごっこ','ほしをみる'],
 ['いちご','カレー','アイス','おすし','プリン','パン','メロン','からあげ','チョコ','ぶどう'],
 ['いっしょにあそぼう！','のんびりがすき','まいにちがぼうけん！','きみのすきもおしえて','いつかそらをとびたい','えがおでハイタッチ！'],
 ['★','♥','♫','☀','☁']
]
const valid=s=>typeof s==='string' && /^[0-9]{7}$/.test(s) && [...s].every((v,i)=>v<choices[i].length)
function rock(b){b.style.animation='none';void b.offsetWidth;b.style.animation='rock .8s'}
$('#prev').onclick=()=>move(-1)
$('#next').onclick=()=>move(1)
document.onkeydown=e=>{
 if(!modal.open && ['ArrowLeft','ArrowRight'].includes(e.key)) move(e.key==='ArrowLeft'?-1:1)
}
function openBox(title,html,edit=false){
 modal.className=edit?'edit':''
 modal.innerHTML='<button class="close" aria-label="とじる">×</button><h2>'+title+'</h2>'+html
 $('.close').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function code(id){return id+[...id].reduce((a,v)=>a+Number(v),0)%10}

const names='ハムスター うさぎ ねこ いぬ きつね くま パンダ かえる ひよこ インコ かめ ユニコーン ぶた うし さる ライオン とら コアラ ちょう イルカ くじら フラミンゴ ペンギン ハリネズミ タコ カニ さかな ふくろう おおかみ アライグマ うま キリン ぞう カバ ワニ ティラノサウルス ドラゴン サメ ブラキオサウルス ワシ コウモリ サソリ クモ ヘビ トカゲ ゴリラ サイ シマウマ'.split(' ')
const specials=[
 ['レインボー','#ffabc5,#ffdf85,#8aebcb,#9285ec'],
 ['クリスタル','#d9ffff,#6da7e6,#eeedff,#72ddea'],
 ['ギャラクシー','#251655,#6452d5,#ef9fd5'],
 ['オーロラ','#49e8da,#7563db,#a0f4b6'],
 ['コットンキャンディ','#ffaccd,#c1abff,#93ecff'],
 ['ホログラム','#c4ceff,#fcf2ae,#f0aeff,#8bf4f1'],
 ['ファイヤー','#b31944,#ff7034,#ffdf65'],
 ['アイスブルー','#3bb4fa,#ceffff,#7a8aec']
]
specials.forEach(([label,gradient],i)=>COLORS.push({label,gradient,id:'dx'+i}))
const motifs=['🪐','○','💎','🦕','👾','ϟ','🐠','✡','❖','🧁','🎆','◈','🌷','🍉','🍁','⛄']
const season=Math.floor((new Date().getMonth()+10)%12/3)
'宇宙 シャボン玉 宝石 恐竜 ゲームドット 稲妻 海の世界 魔法陣 和柄 スイーツ 花火 ステンドグラス 春の花園 夏やすみ 秋もみじ 冬の雪だるま'.split(' ').forEach((label,i)=>PATTERNS.push({id:'dx'+i,label,motif:motifs[i]}))
const questions=[
 ['ニックネーム',choices[2]],
 ['好きなもの',FAVORITES],
 ['好きな食べ物',choices[4]],
 ['好きなお菓子','グミ ポテトチップス チョコ クッキー'],
 ['好きな飲み物','お茶 牛乳 メロンソーダ ココア'],
 ['好きな動物',names],
 ['好きな色',COLORS.map(x=>x.label.split('（')[0])],
 ['好きな遊び',choices[3]],
 ['好きなゲーム','パズル リズムゲーム マイクラ レース'],
 ['好きなキャラクター','ヒーロー プリンセス ドラゴン'],
 ['好きな教科','図工 体育 算数 音楽 国語 理科 社会'],
 ['好きな本','絵本 図かん まんが 物語'],
 ['好きな歌','アニメの歌 校歌 どうよう'],
 ['好きな季節','春 夏 秋 冬'],
 ['好きなスポーツ','サッカー バスケ 水泳 野球'],
 ['得意なこと','二重とび お絵描き 早起き 折り紙'],
 ['最近ハマっているもの','シール集め ダンス 工作 ゲーム'],
 ['将来の夢','パティシエ 宇宙飛行士 先生 発明家'],
 ['行ってみたいところ','宇宙 ハワイ 海の中 未来'],
 ['飼ってみたい生き物','イルカ ねこ ドラゴン うさぎ'],
 ['魔法が使えたら？','空を飛ぶ 変身する 時間を止める'],
 ['100万円あったら？','旅行する お菓子の家を作る 貯金する'],
 ['生まれ変わるなら？','ねこ 鳥 自分 星'],
 ['自分を動物に例えると？',names],
 ['自分の性格','マイペース 元気 のんびり 好奇心いっぱい'],
 ['みんなにひとこと',choices[5]]
].map(([q,a])=>[q,typeof a==='string'?a.split(' '):a])
const today=new Date(),daily=1+Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000)%24
const pick=n=>Math.floor(Math.random()*n)
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{Cf}]/gu,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
function risky(s){
 return /死ね|しね|きえろ|消えろ|ばか|あほ|きもい|ぶす|ころす|殺す|うざい|きらい|嫌い|仲間外れ|なかまはずれ|いじめ|ざこ|くず|住所|電話番号|小学校|中学校|丁目|番地|https?|www|lineid|\d{5}/.test(norm(s))||/[@＠<>\p{Cc}\p{Cf}]/u.test(s)
}
const limit=i=>i===0?20:i===25?60:30
function clean(c){
 if(!c||!Array.isArray(c.a)||c.a.length!==questions.length)return null
 const foil=c.foil??0
 if(!Number.isInteger(foil)||foil<0||foil>=finishes.length)return null
 const out={foil}
 for(const [k,n] of Object.entries({icon:48+cast.length,color:COLORS.length,pat:PATTERNS.length,hat:hats.length})){
  if(!Number.isInteger(c[k])||c[k]<0||c[k]>=n)return null
  out[k]=c[k]
 }
 for(const [i,s] of c.a.entries())if(typeof s!=='string'||s.length>limit(i)||risky(s))return null
 if(!c.a[0].trim()||!Array.isArray(c.stickers)||c.stickers.length>16)return null
 for(const t of c.stickers)if(!Array.isArray(t)||t.length!==3||!t.every(Number.isInteger)||!seals[t[0]]||t[1]<5||t[1]>95||t[2]<5||t[2]>95)return null
 return {...out,a:c.a,stickers:c.stickers}
}
function blank(){
 return {icon:48,color:40,pat:3,hat:0,foil:1,stickers:[],a:questions.map(()=>'')}
}
function legacy(id){
 const [animal,,name,hobby,food,line]=[...id].map((v,i)=>choices[i][v])
 const c=blank();c.foil=0
 c.icon=names.indexOf(animal);c.color=[6,19,35,4,2][id[1]]
 c.a[0]=name;c.a[7]=hobby;c.a[2]=food;c.a[25]=line
 c.stickers=[[+id[6]+1,86,18]]
 return c
}
const demos=['0000200','1213451','2324522','3141133'].map((id,i)=>({
 ...legacy(id),demo:true,icon:[60,100,81,119][i],foil:[1,6,3,2][i],stickers:[],color:[40,38,36,39][i],pat:[3,18,4,27][i],hat:[0,0,0,0][i]
}))
let album=[],pos=0,stars=0,visitors=[],skyCount=0
const storageKey='waka.stars.dx'
function shuffle(arr){
 for(let i=arr.length-1;i>0;i--){
  const j=pick(i+1)
  ;[arr[i],arr[j]]=[arr[j],arr[i]]
 }
 return arr
}
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)||localStorage.getItem('waka.stars.v1')||'{}')
 for(const item of saved.album||[]){
  const c=clean(valid(item.id)?legacy(item.id):item)
  if(c)album.push({...c,mine:!!item.mine})
 }
 stars=Number.isSafeInteger(saved.stars)?Math.max(0,saved.stars):0
 shuffle(album)
}catch{}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify({album,stars}))}
 catch{$('.small').textContent='保存できなかったよ。ブラウザの空き容量をたしかめてね'}
}
const list=()=>[...album,...visitors,...demos]
function paint(i){
 const c=COLORS[i]
 return 'linear-gradient(145deg,'+(c.gradient||[c.card,c.deep,c.card].join(','))+')'
}
function pet(c){
 if(c.icon>=48)return `<span class="pet friend species${c.icon%4}" style="--delay:-${c.icon*.37}s">${friendArt(c.icon)}${headwear(c)}</span>`
 const sprite=animalHtml(ICONS[c.icon])
 const tail={2:'#ffaf5c',3:'#ca7c42',4:'#ef8039',16:'#f69231',24:'#fc9385',28:'#85839d',29:'#977b67',31:'#ffb748',35:'#91cd7a',36:'#ff6932',38:'#6dcc84',43:'#69c778'}[c.icon]
 return `<span class="pet ${c.icon>=36?"cool":""} species${c.icon%4}" style="--lid:${["#ffeed8","#fff5ed","#ffcf8f","#cfa072","#f89a57","#cf9a6c","#352b2b","#9be684","#ffe274","#7acf9d","#a5d773","#ffeafd"][c.icon]||"#f9dfbb"};--delay:-${c.icon*.37}s">
 ${tail?`<svg class="tail" viewBox="0 0 90 90"><path d="M10 73Q63 84 62 41T80 12" fill="none" stroke="${tail}" stroke-width="16" stroke-linecap="round"/></svg>`:''}
 <span class="ear">${sprite}</span><span class="middle">${sprite}</span>
 ${headwear(c)}</span>`
}
function entries(c){
 return c.a.flatMap((v,i)=>i&&v?[[questions[i][0],v]]:[])
}
function card(c,side=0){
 const items=entries(c)
 const first=items.slice(0,2)
 return `<button class="card ${side?'side':''}" style="--paint:${paint(c.color)};--dir:${side}" aria-label="${esc(c.a[0])}のカードをみる">
 ${finish(c.foil)}${scenery(c.pat)}
 <span class="portrait">${pet(c)}</span>
 <span class="info"><strong>${esc(c.a[0])}</strong>
 ${first.map(([q,v])=>`<span class="line"><small>${q}</small><b>${esc(v)}</b></span>`).join('')||'<span class="line">✦ よろしくね！ ✦</span>'}
 </span>${c.stickers.map(stickerMarkup).join("")}
 </button>`
}
function show(){
 const all=list(),n=all.length
 pos=(pos+n)%n
 $('#ring').innerHTML=[-1,1,0].map(i=>card(all[(pos+i+n)%n],i)).join('')
 $('#ring').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>i===2?view():move(i?1:-1))
 const c=all[pos]
 $('#dots').textContent=(c.demo?'おてほん':c.mine?'じぶんのカード':c.live?'へやのカード':'もらったカード')+'　'+(pos+1)+' / '+n
}
function move(d){pos+=d;show();rock($('#ring .card:last-child'))}
function drawSky(){
 const count=connected?skyCount:stars
 const stage=Math.max(0,Math.floor((count-1)/10))%3
 const pts=[[[6,35],[20,10],[32,44],[50,16],[63,42],[79,10],[94,34],[71,76],[50,93],[28,77],[6,35]],
 [[50,26],[72,6],[92,13],[96,42],[80,67],[50,96],[20,67],[4,42],[8,13],[28,6],[50,26]],
 [[50,5],[63,34],[96,38],[70,59],[78,94],[50,77],[22,94],[30,59],[4,38],[37,34],[50,5]]][stage]
 const lit=count?1+(count-1)%10:0
 const title=['おうかん','ハート','おほしさま'][stage]+'座'
 $('#sky').innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts.slice(0,lit===10?11:lit).join(' ')}" stroke="#ffec9d" stroke-width=".35" fill="none"/></svg>`+
 pts.slice(0,10).map(([x,y],i)=>`<span style="left:${x}%;top:${y}%;opacity:${i<lit?1:.25}">✦</span>`).join('')
 $('#sky').title=title
 if($('#progress'))$('#progress').textContent=title+'　'+ '★'.repeat(lit)+'☆'.repeat(10-lit)
 $('#constellation').textContent='✦ '+title+'　'+lit+' / 10'
}
function burst(symbol='✦'){
 for(let i=0;i<21;i++){
  const el=document.createElement('i')
  el.textContent=i%2?symbol:'✦'
  el.style.cssText=`--x:${Math.sin(i*2.4)*190}px;--y:${Math.cos(i*2.4)*230}px;color:${i%2?'#ff9ac6':'#ffe47c'};font-size:${12+i}px`
  ;(modal.open?modal:document.body).append(el)
  setTimeout(()=>el.remove(),1050)
 }
}
const reactions=['♥ いいね！','🙌 わたしも！','✨ すてき！','♫ たのしそう！','🌈 いっしょだ！','🎉 すごい！']
function celebrate(i,remote=false){
 if(connected)skyCount++
 if(!connected){stars++;save()}
 drawSky()
 if(!remote||!modal.open||$('#turn'))burst(Array.from(reactions[i])[0])
 if($('#reply'))$('#reply').textContent=(connected?skyCount:stars)%10?'星座に星がともったよ！':'星座がかんせい！ 次の空へ ✦'
}
function view(exhibit){
 const c=exhibit?.gallery?exhibit:list()[pos]
 const matches=new Set()
 for(const mine of album.filter(m=>!c.mine&&m.mine)){
  c.a.forEach((v,i)=>{if(i&&i<25&&v&&norm(v)&&norm(v)===norm(mine.a[i]))matches.add(v)})
 }
 openBox(c.demo?'おてほん':c.mine?'じぶんのカード':'ともだちのカード',`
 <div id="turn">${card(c)}</div>${c.icon>=48?'<p class="story">'+cast[c.icon-48].join(' ・ ')+'</p>':''}<button id="flip">↻　うらを見る</button>
 <p id="common">${matches.size?'いっしょだね！ '+esc([...matches].join('・')):'タップすると、よろこぶよ'}</p>
 <div id="reactions">${reactions.map(r=>'<button>'+r+'</button>').join('')}</div>
 <div id="progress"></div><p id="reply" role="status">${connected?'へやのみんなで星座をつくろう':'リアクションで星座をつくろう'}</p>
 ${c.gallery?galleryControls(c):c.mine?'<button id="expose">みんなに見せる</button><button id="give">こうかん</button><button id="edit">つくりなおす</button>':''}
 ${c.live?'<button id="keep">手元に保存</button>':''}
 ${c.demo||c.gallery?'':'<button id="remove">しまう</button>'}`)
 drawSky()
 let back=false
 function bind(){
  const b=$('#turn .card')
  b.onclick=()=>{
   rock(b)
   const p=b.querySelector('.pet')
   p.classList.remove('happy');void p.offsetHeight;p.classList.add('happy')
   burst(['♥','♫','✦','☀'][c.icon%4])
  }
  b.onpointermove=e=>{
   if(b.getAnimations().some(a=>a.animationName==='rock'))return
   if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
   const x=e.offsetX/b.clientWidth-.5,y=e.offsetY/b.clientHeight-.5
   b.style.transform=`perspective(680px) rotateY(${x*32}deg) rotateX(${-y*32}deg)`
   b.style.setProperty('--glow',50+x*95+'%');b.style.setProperty('--shineY',50+y*95+'%')
  }
  b.onpointerleave=b.onpointerup=()=>{b.style.transform='';b.style.removeProperty('--glow');b.style.removeProperty('--shineY')}
 }
 bind()
 $('#flip').onclick=()=>{
  back=!back
  $('#turn').innerHTML=back?`<div class="card back" tabindex="0" style="--paint:${paint(c.color)}"><article><h3>${esc(c.a[0])}</h3>${entries(c).map(([q,v])=>'<small>'+q+'</small><div>'+esc(v)+'</div>').join('')||'✦ よろしくね！'}</article></div>`:card(c)
  if(!back)bind()
  $('#turn .card').style.animation='turn .5s'
  $('#flip').textContent=back?'↻　おもてを見る':'↻　うらを見る'
 }
 $('#reactions').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  if(c.gallery)galleryReaction(c,i)
  else celebrate(i)
  if(!c.gallery&&connected)send({type:'star',i})
  if(i===1){
   const pair=document.createElement('div')
   pair.className='pair'
   pair.innerHTML=pet(album.find(m=>m.mine&&m!==c)||demos[2])+pet(c)
   modal.append(pair);setTimeout(()=>pair.remove(),1300)
  }
 })
 if(c.gallery)bindGallery(c)
 if(c.mine){
  $("#expose").onclick=()=>enterGallery(()=>prepareExhibit(c))
  $('#give').onclick=()=>share(c)
  $('#edit').onclick=()=>editor(c)
 }
 if(c.live)$('#keep').onclick=()=>receive(c)
 if(!c.demo&&!c.gallery)$('#remove').onclick=()=>{
  openBox('展示からはずす？','<p>この画面からカードが消えるよ</p><button id="yes">はずす</button><button id="no">やめる</button>')
  $('#no').onclick=view
  $('#yes').onclick=()=>{
   if(c.live){hiddenIds.add(c.live);visitors=visitors.filter(v=>v!==c)}
   else{unpublish(c);album=album.filter(v=>v!==c);save()}
   modal.close();show()
  }
 }
}
$('#constellation').onclick=()=>{
 openBox($('#sky').title,'<div id="map"></div><div id="progress"></div><p>リアクションで星が光るよ！<br>おうかん、ハート、おほしさまの順に線をつなごう。</p><p id="total"></p>')
 drawSky()
 $('#map').innerHTML=$('#sky').innerHTML
 $('#total').textContent=(connected?'このへや':'このブラウザ')+'で完成した星座　'+Math.floor((connected?skyCount:stars)/10)+'こ'
}
