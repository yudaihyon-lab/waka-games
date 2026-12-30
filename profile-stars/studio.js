const tabs=['しつもん','キャラ','いろ','もよう','きせかえ','シール']
function buttons(target,items,current,choose,html=x=>esc(x)){
 const group=document.createElement('div')
 group.className='group'
 items.forEach((label,i)=>{
  const b=document.createElement('button')
  b.innerHTML=html(label,i)
  b.setAttribute('aria-label',label)
  b.setAttribute('aria-pressed',current===i)
  b.onclick=()=>choose(i,b)
  group.append(b)
 })
 target.append(group)
 return group
}
function editor(original=null,q=0){
 let c=original?structuredClone(clean(original)):blank()
 let tab=0,sticker=1,unlocked=false
 if(!original){c.a[0]=choices[2][pick(10)];c.pat=30+season}
 openBox('カード工房',`
 <div class="studio"><div class="work"><div id="preview"></div>
 <button id="random">⚄ おまかせ</button><button id="done" class="gold">展示する！</button>
 <p id="notice" role="status"></p></div>
 <div class="tools"><div id="tabs"></div><div id="options"></div></div></div>`,true)
 const opts=$('#options'),note=$('#notice')
 const owner=()=>c.a[0].trim()==='こはる'&&unlocked
 function check(){
  const i=c.a.findIndex(risky)
  note.textContent=i>=0?questions[i][0]+'をやさしい言葉にしてね。連絡先も入れないでね':!c.a[0].trim()?'ニックネームを入れてね':''
  $('#done').disabled=!!note.textContent
 }
 function preview(){
  $('#preview').innerHTML=card(c)
  $('#preview button').onclick=e=>{
   if(tab!==5){rock(e.currentTarget);return}
   const rect=e.currentTarget.getBoundingClientRect()
   const pct=n=>Math.min(95,Math.max(5,Math.round(n*100)))
   if(c.stickers.length<6)c.stickers.push([sticker,pct((e.clientX-rect.left)/rect.width),pct((e.clientY-rect.top)/rect.height)])
   else{note.textContent='シールは6まいまで。ひとつもどしてね';return}
   preview()
  }
  check()
 }
 function ask(){
  opts.innerHTML=`<select aria-label="質問をえらぶ">${questions.map(([label],i)=>`<option value="${i}">${c.a[i]?'✓ ':''}${i===daily?'★ ':''}${label}</option>`).join('')}</select>
  <input id="answer" maxlength="${limit(q)}" aria-label="${questions[q][0]}" placeholder="じぶんで書いてもOK">
  <div id="owner"></div><div class="step"><button id="before">‹ まえ</button><small id="count"></small><button id="after">つぎ ›</button></div>
  <p>本名や学校、連絡先は書かないでね。<br>名前のほかは、答えたいものだけでOK！</p>`
  const select=$('select'),input=$('#answer')
  select.value=q
  select.onchange=()=>{q=+select.value;ask()}
  $('#before').onclick=()=>{q=(q+questions.length-1)%questions.length;ask()}
  $('#after').onclick=()=>{q=(q+1)%questions.length;ask()}
  input.value=c.a[q]
  const group=buttons(opts,questions[q][1],-1,i=>{input.value=questions[q][1][i];update()})
  function update(){
   c.a[q]=input.value
   $('#count').textContent=input.value.length+' / '+limit(q)+'文字'
   select.options[q].textContent=(input.value?'✓ ':'')+(q===daily?'★ ':'')+questions[q][0]
   Array.from(group.children).forEach(b=>b.setAttribute('aria-pressed',b.textContent===input.value))
   if(!q){
    const box=$('#owner')
    box.replaceChildren()
    if(c.a[0].trim()!=='こはる'){
     unlocked=false
     if(!c.color)c.color=40
     if(c.pat===17)c.pat=3
    }else{
     box.innerHTML='<input type="password" inputmode="numeric" placeholder="こはる専用のあいことば"><small></small>'
     const secret=box.querySelector('input')
     secret.onchange=async()=>{
      const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret.value.trim()))
      if(!secret.isConnected)return
      unlocked=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===ownerHash
      box.querySelector('small').textContent=unlocked?'さくら色とお菓子柄が使えるよ！':'あいことばをたしかめてね'
     }
    }
   }
   preview()
  }
  input.oninput=update;update()
 }
 function draw(){
  $('#tabs').replaceChildren()
  buttons($('#tabs'),tabs,tab,i=>{tab=i;draw()})
  opts.replaceChildren();opts.scrollTop=0
  preview()
  function choose(key,i){
   c[key]=i
   const y=opts.scrollTop
   draw();opts.scrollTop=y
  }
  if(tab===0)ask()
  if(tab===1)buttons(opts,names,c.icon,i=>choose('icon',i),(label,i)=>animalHtml(ICONS[i])+label).classList.add('animals')
  if(tab===2||tab===3){
   const color=tab===2,key=color?'color':'pat',data=color?COLORS:PATTERNS
   const group=buttons(opts,data.map(d=>d.label),c[key],i=>choose(key,i),(label,i)=>
    (color?'<span class="swatch" style="background:'+paint(i)+'"></span>':(data[i].motif||['','あ','☁','★','✿','●','♥','▦','🌸','❄','♫','☁','🌈','▧','🐾','✦','🐆','🍭'][i])+' ')+label)
   data.forEach((d,i)=>{
    if(d.ownerOnly&&!owner())group.children[i].disabled=true
    if(i>=30&&!color){
     group.children[i].hidden=i!==30+season&&i!==c.pat
     if(i===30+season)group.children[i].append('・今だけ')
    }
   })
  }
  if(tab===4){
   opts.innerHTML='<p>あたま</p>'
   buttons(opts,['なし',...hats.slice(1)],c.hat,i=>choose('hat',i)).classList.add('big')
   opts.insertAdjacentHTML('beforeend','<p>かお</p>')
   buttons(opts,faces,c.face,i=>choose('face',i))
  }
  if(tab===5){
   opts.innerHTML='<p>シールをえらんで、カードの好きなところをタップ！</p>'
   buttons(opts,seals.slice(1),sticker-1,i=>{sticker=i+1;draw()}).classList.add('big')
   buttons(opts,['ひとつもどす','ぜんぶはがす'],-1,i=>{if(i)c.stickers=[];else c.stickers.pop();preview()})
  }
 }
 $('#random').onclick=()=>{
  c.icon=pick(48);c.hat=pick(hats.length);c.face=pick(5);c.color=1+pick(COLORS.length-1)
  c.pat=pick(29);if(c.pat>=17)c.pat++
  draw()
 }
 $('#done').onclick=()=>{
  c.a=c.a.map(s=>s.trim())
  if(!clean(c)){preview();return}
  c.mine=true
  if(original){unpublish(original);album[album.indexOf(original)]=c}
  else album.unshift(c)
  pos=album.indexOf(c);save();show();modal.close()
  const wrap=document.createElement('div')
  wrap.className='pack'
  wrap.innerHTML='<b>✦ STAR PACK ✦</b>'
  $('#ring').append(wrap);setTimeout(()=>wrap.remove(),1100)
  burst('⭐')
 }
 draw()
}
$('#make').onclick=()=>editor()
$('#daily').textContent='✦ 今日の質問　'+questions[daily][0]+' ›'
$('#daily').onclick=()=>editor(album.find(c=>c.mine),daily)
