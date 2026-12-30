const tabs=['しつもん','キャラ','いろ','もよう','ぼうし','シール','キラ加工']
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
function editor(original=null,q=0,publishEdit=null){
 let c=original?structuredClone(clean(original)):blank()
 let club=original?clubFor(c.icon):0
 let tab=0,category=0,sticker=13,unlocked=false
 if(!original){c.icon=firstClubId;c.a[0]=choices[2][pick(10)];c.pat=3}
 openBox('カード工房',`
 <div class="studio"><div class="work"><div id="preview"></div>
 <button id="random">⚄ おまかせ</button><button id="done" class="gold">${publishEdit?'展示を更新':'保存する'}</button>
 <p id="notice" role="status"></p></div>
 <div class="tools"><div id="tabs"></div><div id="options"></div></div></div>`,true)
 if(publishEdit)$("#done").insertAdjacentHTML("afterend","<p id='gStatus' role='status'>うらの答えも全部みんなに見えるよ</p>")
 const opts=$('#options'),note=$('#notice')
 const owner=()=>c.a[0].trim()==='こはる'&&unlocked
 function check(){
  const i=c.a.findIndex(risky)
  note.textContent=i>=0?questions[i][0]+'をやさしい言葉にしてね。連絡先も入れないでね':!c.a[0].trim()?'ニックネームを入れてね':''
  $('#done').disabled=!!note.textContent
 }
 function preview(){
  $('#preview').innerHTML=card(c)
  const shown=$('#preview button')
  if(tab===5){
   shown.classList.add('placing')
   shown.querySelectorAll('.seal').forEach((el,i)=>{
    el.onclick=e=>e.stopPropagation()
    el.onpointerdown=e=>{
     if(!e.isPrimary)return
     el.setPointerCapture(e.pointerId)
     const rect=shown.getBoundingClientRect()
     const item=c.stickers[i]
     const [x,y]=stickerPosition(...item)
     el.onpointermove=move=>{
      if(move.pointerId!==e.pointerId)return
      const pos=stickerPosition(item[0],x+100*(move.clientX-e.clientX)/rect.width,y+100*(move.clientY-e.clientY)/rect.height)
      item[1]=pos[0];item[2]=pos[1]
      el.style.left=item[1]+'%'
      el.style.top=item[2]+'%'
     }
     el.onlostpointercapture=()=>el.onpointermove=null
    }
   })
  }
  if(tab===6){
   shown.style.touchAction='none'
   shown.onpointermove=e=>{
    const r=shown.getBoundingClientRect()
    shown.style.setProperty('--glow',100*(e.clientX-r.left)/r.width+'%')
    shown.style.setProperty('--shineY',100*(e.clientY-r.top)/r.height+'%')
   }
   shown.onpointerleave=()=>{shown.style.removeProperty('--glow');shown.style.removeProperty('--shineY')}
  }
  $('#preview button').onclick=e=>{
   if(tab!==5){rock(e.currentTarget);return}
   const rect=e.currentTarget.getBoundingClientRect()
   const pos=stickerPosition(sticker,100*(e.clientX-rect.left)/rect.width,100*(e.clientY-rect.top)/rect.height)
   if(c.stickers.length<16)c.stickers.push([sticker,...pos])
   else{note.textContent='シールは16まいまで。ひとつもどしてね';return}
   preview()
   $('#options p').textContent='タップで貼って、指で動かそう ・ '+c.stickers.length+' / 16'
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
   const color=c.color,pat=c.pat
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
   if(color!==c.color||pat!==c.pat)preview()
   else{
    $('#preview .info').innerHTML=cardInfo(c)
    $('#preview button').setAttribute('aria-label',c.a[0]+'のカードをみる')
    check()
   }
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
  if(tab===1){
   buttons(opts,clubs,club,i=>{club=i;draw()}).classList.add('clubs')
   const first=club===9?0:club===8?48:firstClubId+club*10
   const labels=club===9?names:cast.slice(first-48,first-48+(club===8?12:10)).map(x=>x[0])
   opts.insertAdjacentHTML('beforeend','<p id="bio" role="status"></p>')
   $('#bio').textContent=clubFor(c.icon)===club?(cast[c.icon-48]?.join(' ・ ')||names[c.icon]):'好きな子をタップしてね'
   buttons(opts,labels,c.icon-first,i=>choose('icon',first+i),(label,i)=>friendArt(first+i)+label)
    .classList.add(club===9?'animals':'specials','roster')
  }
  if(tab===2||tab===3){
   const color=tab===2,key=color?'color':'pat',data=color?COLORS:PATTERNS
   const group=buttons(opts,data.map(d=>d.label),c[key],i=>choose(key,i),(label,i)=>
    (color?'<span class="swatch" style="background:'+paint(i)+'"></span>':'<span class="sample mini" style="background:'+paint(c.color)+'">'+scenery(i)+'</span>')+label)
   if(!color)group.classList.add('finishes')
   data.forEach((d,i)=>{
    if(d.ownerOnly&&!owner())group.children[i].disabled=true
    if(i>=30&&!color){
     group.children[i].hidden=i!==30+season&&i!==c.pat
     if(i===30+season)group.children[i].append('・今だけ')
    }
   })
  }
  if(tab===4){
   buttons(opts,hats,c.hat,i=>choose('hat',i),(label,i)=>(i?tile('hats',i-1):'')+label).classList.add('specials')
  }
  if(tab===5){
   opts.innerHTML='<p>タップで貼って、指で動かそう ・ '+c.stickers.length+' / 16</p>'
   buttons(opts,['ひとつもどす','ぜんぶはがす'],-1,i=>{if(i)c.stickers=[];else c.stickers.pop();draw()})
   const groups=Object.values(collections)
   buttons(opts,Object.keys(collections),category,i=>{category=i;sticker=seals.indexOf(groups[i][0]);draw()}).classList.add('categories')
   const items=groups[category]
   const grid=buttons(opts,items,items.indexOf(seals[sticker]),(i,b)=>{
    sticker=seals.indexOf(items[i])
    for(const el of grid.children)el.setAttribute('aria-pressed',el===b)
   },label=>stickerArt(seals.indexOf(label)))
   grid.classList.add('stickers')
  }
  if(tab===6){
   opts.innerHTML='<p>カードをなぞって、光を動かしてね</p>'
   buttons(opts,finishes,c.foil,i=>choose('foil',i),(label,i)=>'<span class="sample">'+finish(i)+'</span>'+label).classList.add('finishes')
  }
 }
 $('#random').onclick=()=>{
  c.icon=pick(48+cast.length);club=clubFor(c.icon);c.hat=pick(hats.length);c.foil=pick(finishes.length);c.color=1+pick(COLORS.length-1)
  c.pat=pick(29);if(c.pat>=17)c.pat++
  draw()
 }
 $('#done').onclick=()=>{
  c.a=c.a.map(s=>s.trim())
  if(!clean(c)){preview();return}
  if(original&&publishEdit){publishEdit(c);return}
  c.mine=true
  if(original){album[album.indexOf(original)]=c}
  else album.unshift(c)
  pos=album.indexOf(c);save();show();if(publishEdit){publishEdit(c);return}modal.close()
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
