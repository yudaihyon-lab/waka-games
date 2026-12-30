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
const labels=['どうぶつ','いろ','なまえ','すきなこと','すきな食べもの','ひとこと','バッジ']
const colors=[['#cbbfff','#8364e6'],['#affaff','#4588e6'],['#ffdada','#fa78a3'],['#bfffe0','#2bb8ac'],['#fff7a1','#ff9759']]
const valid=s=>typeof s==='string' && /^[0-9]{7}$/.test(s) && [...s].every((v,i)=>v<choices[i].length)
const samples=['0000200','1213451','2324522','3141133']
let album=[],stars=0,pos=0
try{
 const saved=JSON.parse(localStorage.getItem('waka.stars.v1'))
 if(saved && Array.isArray(saved.album)){
  album=saved.album.filter(c=>valid(c.id)&&typeof c.mine==='boolean')
  if(Number.isInteger(saved.stars)) stars=Math.max(0,Math.min(30,saved.stars))
 }
}catch{}
function save(){
 try{localStorage.setItem('waka.stars.v1',JSON.stringify({album,stars}))}
 catch{$('.small').textContent='保存できないので、このページを開いている間だけ遊べるよ'}
}
function list(){return album.concat(samples.map(id=>({id,demo:true})))}
function art(a,badge){
 const fur=['#fffbef','#ffbb67','#cb8961','#fff3d2'][a]
 const ear=[
 '<rect x="95" y="18" width="40" height="100" rx="21" transform="rotate(-13 115 85)"/><path d="M114 75L107 40" stroke="#ffa7b8" stroke-width="15"/>',
 '<path d="M77 112Q72 22 88 34L142 72" /><path fill="#ff9996" stroke="none" d="M87 84L87 49L115 70Z"/>',
 '<circle cx="92" cy="76" r="31"/><circle cx="92" cy="76" r="16" fill="#ffbf9a"/>',
 '<ellipse cx="78" cy="107" rx="25" ry="49" transform="rotate(25 78 107)" fill="#b77452"/>'
 ][a]
 return `<svg viewBox="0 0 300 220" aria-hidden="true">
 <circle cx="150" cy="120" r="102" fill="#fff" opacity=".22"/>
 <g fill="#fff9c2" font-size="30"><text x="22" y="62">✦</text><text x="248" y="135">✧</text><text x="49" y="93" font-size="15">✦</text></g>
 <g stroke="#48325a" stroke-width="5" stroke-linecap="round" fill="${fur}">
 ${ear}<g transform="translate(300) scale(-1 1)">${ear}</g>
 <path d="M67 133C67 36 233 36 233 133C239 216 61 216 67 133Z"/>
 <g fill="#432e54" stroke="none"><ellipse cx="116" cy="123" rx="8" ry="11"/><ellipse cx="184" cy="123" rx="8" ry="11"/>
 <g fill="white"><circle cx="114" cy="119" r="3"/><circle cx="182" cy="119" r="3"/></g>
 <g fill="#ff8e9e"><ellipse cx="97" cy="141" rx="14" ry="8"/><ellipse cx="203" cy="141" rx="14" ry="8"/></g></g>
 <path fill="none" d="M135 142q7 11 15 0q8 11 15 0"/><path d="M147 134h6l-3 3z"/>
 <path fill="#ffe381" stroke="#fff" d="M63 150C-82 210 210 251 278 166Q295 144 237 146Q281 160 214 179C124 204 -23 176 63 150Z"/>
 <ellipse cx="99" cy="187" rx="19" ry="15"/><ellipse cx="201" cy="187" rx="19" ry="15"/>
 </g><circle cx="251" cy="42" r="28" fill="#ffdc73" stroke="white" stroke-width="4"/>
 <text x="251" y="53" text-anchor="middle" font-size="32" fill="#723d71">${badge}</text></svg>`
}
function card(id,side=0){
 const [animal,,name,hobby,food,line,badge]=[...id].map((v,i)=>choices[i][v])
 const [light,deep]=colors[id[1]]
 return `<button class="card ${side?'side':''}" style="--light:${light};--deep:${deep};--dir:${side}" aria-label="${animal}の${name}、${hobby}と${food}がすき。${line}">
 ${art(id[0],badge)}<span class="info"><strong>${name}</strong><small>✦　すきなもの　✦</small><em>${hobby}　・　${food}</em>${line}</span></button>`
}
function show(){
 const all=list(),n=all.length
 pos=(pos+n)%n
 $('#ring').innerHTML=[-1,1,0].map(i=>card(all[(pos+i+n)%n].id,i)).join('')
 $('#ring').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>i===2?view():move(i?1:-1))
 $('#dots').textContent=(all[pos].demo?'おてほん':all[pos].mine?'じぶんのカード':'もらったカード')+'　'+(pos+1)+' / '+n
}
function move(d){pos+=d;show();rock($('#ring .card:last-child'))}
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
function star(i){
 const el=document.createElement('span')
 el.className='star'
 el.textContent='✦'
 el.style.cssText=`left:${(i*37+3)%98}%;top:${(i*73+15)%93}%;font-size:${10+i%5*4}px;animation-delay:-${i%3}s`
 document.body.append(el)
}
function burst(){
 for(let i=0;i<22;i++){
  const el=document.createElement('i')
  el.textContent=i%2?'✦':'♥'
  el.style.cssText=`--x:${Math.sin(i*2.4)*200}px;--y:${Math.cos(i*2.4)*240}px;color:${i%2?'#ffe47c':'#ff91b2'};font-size:${16+i}px`
  ;(modal.open?modal:document.body).append(el)
  setTimeout(()=>el.remove(),1050)
 }
}
function code(id){return id+[...id].reduce((a,v)=>a+Number(v),0)%10}
function view(){
 const c=list()[pos]
 openBox(c.demo?'おてほん':c.mine?'じぶんのカード':'もらったカード',card(c.id)+
 '<button class="gold" id="like">♥　いいね！</button><p id="reply" role="status">この画面の星空が光るよ</p>'+
 (c.mine?'<button id="give">あいことばを見る</button><button id="edit">つくりなおす</button>':'')+
 (c.demo?'':'<button id="remove">しまう</button>'))
 $('dialog .card').onclick=e=>rock(e.currentTarget)
 $('#like').onclick=()=>{
  burst();rock($('dialog .card'))
  if(stars<30){star(18+stars++);save()}
  $('#reply').textContent=stars===30?'満天の星！ きらきらフィーバー！':'星がひとつ、ふえたよ！'
 }
 if(c.mine){
  $('#give').onclick=()=>openBox('あいことば',`<p>友だちにこの数字をおしえてね</p><input readonly aria-label="あいことば" value="${code(c.id)}"><p>このカードのコピーをわたせるよ</p>`)
  $('#edit').onclick=()=>editor(c.id,pos)
 }
 if(!c.demo)$('#remove').onclick=()=>{
  openBox('カードをしまう？','<p>このブラウザの展示室から消えるよ</p><button id="yes">消す</button><button id="no">やめる</button>')
  $('#no').onclick=view
  $('#yes').onclick=()=>{album.splice(pos,1);save();modal.close();show()}
 }
}
function editor(id,index=-1){
 let tab=0
 openBox('カードをつくる','<div id="preview"></div><button id="random">✦ おまかせ</button><div id="tabs"></div><hr><div id="options"></div><button class="gold" id="done">展示する！</button>',true)
 function group(selector,items,active,action){
  $(selector).replaceChildren(...items.map((name,i)=>{
   const b=document.createElement('button')
   b.textContent=name
   b.className=i===active?'selected':''
   b.setAttribute('aria-pressed',i===active)
   b.onclick=()=>{action(i);draw()}
   return b
  }))
 }
 function draw(){
  $('#preview').innerHTML=card(id)
  $('#preview button').onclick=e=>rock(e.currentTarget)
  group('#tabs',labels,tab,i=>tab=i)
  group('#options',choices[tab],Number(id[tab]),i=>id=id.slice(0,tab)+i+id.slice(tab+1))
 }
 $('#random').onclick=()=>{id=randomId();draw()}
 $('#done').onclick=()=>{
  if(index<0)album.unshift({id,mine:true})
  else album[index].id=id
  pos=Math.max(0,index);save();modal.close();show();burst()
 }
 draw()
}
function randomId(){return choices.map(a=>Math.floor(Math.random()*a.length)).join('')}
$('#make').onclick=()=>editor(randomId())
$('#receive').onclick=()=>{
 openBox('カードをもらう','<p>友だちのあいことばを入れてね</p><input aria-label="あいことば" inputmode="numeric" maxlength="8" placeholder="数字 8けた"><p id="error" role="alert"></p><button class="gold" id="add">展示する！</button>')
 $('#add').onclick=()=>{
  const s=$('input').value.normalize('NFKC'),id=s.slice(0,7)
  if(!valid(id)||code(id)!==s){$('#error').textContent='数字をもういちどたしかめてね';return}
  pos=album.findIndex(c=>!c.mine&&c.id===id)
  if(pos<0){album.unshift({id,mine:false});pos=0;save()}
  modal.close();show();burst()
 }
}
for(let i=0;i<18+stars;i++)star(i)
show()

const stage=$('section')
let start,swiped=false
stage.onpointerdown=e=>{
 swiped=false
 start=e.isPrimary?e:null
}
stage.onpointercancel=()=>start=null
stage.onpointerup=e=>{
 if(!start||start.pointerId!==e.pointerId)return
 const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
 start=null
 if(Math.abs(dx)>Math.max(42,Math.abs(dy))){
  swiped=true
  move(dx<0?1:-1)
 }
}
stage.addEventListener('click',e=>{
 if(swiped&&e.detail)e.stopPropagation()
 swiped=false
},true)
