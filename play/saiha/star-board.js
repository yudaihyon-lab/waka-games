// Shared by every party member. Coordinates are in chart units, independent of zoom.
const StarBoard=(()=>{
 const {nodes,heroes}=Growth
 const labels={atk:'攻撃',def:'防御',hp:'最大HP',tech:'技の威力'}
 const tips={atk:'通常攻撃と技に反映',def:'受けるダメージを軽減',hp:'増加分だけ現在HPも上昇',tech:'習得した技にのみ有効'}
 const icons={
  atk:'M-12 12L-7 7M-12 2L-2 12M-8 4L6-10L13-13L10-6L-4 8Z',
  def:'M0-13L12-8L10 4Q8 11 0 15Q-8 11-10 4L-12-8Z M0-9V10M-7-3H7',
  hp:'M0 12L-12 0C-19-11-5-15 0-7C5-15 19-11 12 0Z M-9 0H-4L-2-4L2 4L4 0H9',
  tech:'M0-15Q2-2 12 0Q2 2 0 15Q-2 2-12 0Q-2-2 0-15Z M10-14V-6M6-10H14',
  trait:'M-12 6L0-14L12 6L0 14Z M-12 6L0 0L12 6 M0 0V-14',
  skill:'M0-16L4-5L15-10L8 0L15 10L4 6L0 16L-4 6L-15 10L-8 0L-15-10L-4-5Z M0-6L4 0L0 6L-4 0Z',
  link:'M-4-8C-20-8-18 10-6 8L6-8C18-10 20 8 4 8 M-5-6L5 6',
  root:'M0-15L4-5L14-8L7 0L14 8L4 5L0 15L-4 5L-14 8L-7 0L-14-8L-4-5Z'
 }
 const amount=(key,n)=>n+(key==='tech'?'%':'')
 const icon=n=>n.type?.startsWith('連携')?'link':n.type?.endsWith('技')?'skill':n.trait?'trait':n.key||'root'
 const name=n=>n.title||statName(n)
 const statName=n=>n.id?labels[n.key]+' ＋'+amount(n.key,n.amount):'起点'
 function open(book,hero,joined,commit,done){
  const d=document.createElement('dialog')
  const keys=Object.keys(heroes).slice(0,joined?undefined:1)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const edges=nodes.flatMap(n=>(n.parents||[]).map(i=>[nodes[i],n]))
  d.className='starBoard'
  d.setAttribute('aria-label','育成盤')
  d.innerHTML=`<header><strong>育成盤</strong><nav>${keys.map(k=>`<button data-hero="${k}">${heroes[k]}</button>`).join('')}</nav>
    <span class="balance"></span><button class="undo" aria-label="直前の解放を戻す">↶ 戻す</button><button class="dismiss" aria-label="手帳に戻る">×</button></header>
   <section class="sky"><div class="chart"><div class="cosmos"></div>
   <svg viewBox="-500 -350 1000 700" class="threads">${edges.map(([a,b])=>`<path d="M${a.x} ${a.y} L${b.x} ${b.y}" pathLength="1"/>`).join('')}</svg>
   ${nodes.map(n=>`<button class="jewel" data-id="${n.id}" aria-label="${name(n)}" style="left:${n.x}px;top:${n.y}px;--gem:${n.color}">
    <i><svg viewBox="-18 -18 36 36"><path d="${icons[icon(n)]}"/></svg></i><span>${name(n)}</span></button>`).join('')}</div>
   <nav class="lens"><button data-zoom="-1" aria-label="縮小">−</button><button data-zoom="0">全体</button><button data-zoom="1" aria-label="拡大">＋</button><button data-zoom="2">現在地</button></nav></section>
   <aside><div class="summary"></div><div class="effect" aria-live="polite"></div><button class="release"></button></aside>`
  const find=s=>d.querySelector(s),sky=find('.sky'),chart=find('.chart'),release=find('.release')
  const jewels=[...d.querySelectorAll('.jewel')],threads=[...d.querySelectorAll('.threads path')]
  const history=new Map(keys.map(k=>[k,[]]))
  const contacts=new Map()
  let selected,scale=1,cx=0,cy=0,whole=false,drag=false,initial
  const current=()=>Growth.build(book,hero)
  function view(smooth=false){
   const w=sky.clientWidth,h=sky.clientHeight
   const min=Math.min(w/980,(h-56)/696)
   scale=whole?min:clamp(scale,min,Math.max(1.7,min*3.5))
   cx=clamp(cx, -440,440);cy=clamp(cy,-295,295)
   chart.style.transition=smooth&&!reduced?'transform .32s ease-out':'none'
   chart.style.transform='translate('+w/2+'px,'+(h-36)/2+'px) scale('+scale+') translate('+(-cx)+'px,'+(-cy)+'px)'
   chart.classList.toggle('far',whole||scale<.65)
  }
  function focus(id,smooth=true){
   whole=false;cx=nodes[id].x;cy=nodes[id].y
   scale=Math.min(sky.clientWidth/488,sky.clientHeight/347)
   view(smooth)
  }
  function zoom(factor,x=0,y=0){
   const old=scale
   whole=false;scale*=factor;view()
   cx+=x*(1/old-1/scale);cy+=y*(1/old-1/scale);view()
  }
  function render(){
   const state=current(),owned=state.owned,stats=Growth.status(book,hero),auto=Growth.auto(book)
   const {level,current:xp,need}=Growth.progress(book)
   const chosen=nodes[selected],claimed=owned.has(selected)
   const next=n=>n.parents?.some(i=>owned.has(i))
   for(const b of d.querySelectorAll('[data-hero]'))b.setAttribute('aria-pressed',b.dataset.hero===hero)
   find('.undo').disabled=!history.get(hero).length
   find('.balance').textContent=state.points+' Pt'
   jewels.forEach((b,i)=>{
    b.hidden=!Growth.visible(nodes[i],book)
    b.className='jewel '+icon(nodes[i])+' '+(owned.has(i)?'lit':next(nodes[i])?'ready':'sealed')+(i===selected?' chosen':'')
    b.setAttribute('aria-pressed',i===selected)
   })
   threads.forEach((path,i)=>{
    const [a,b]=edges[i]
    path.style.display=Growth.visible(b,book)?'':'none'
    path.setAttribute('class',owned.has(a.id)&&owned.has(b.id)?'live':owned.has(a.id)?'possible':'')
   })
   find('.summary').innerHTML=`<div><b>${heroes[hero]}　Lv. ${level}</b><small>EXP　${xp} / ${need}</small></div>
    <progress max="${need}" value="${xp}"></progress>
    <table><thead><tr><th>能力</th><th>成長</th><th>盤</th><th>合計</th></tr></thead><tbody>${['hp','atk','def','tech'].map(k=>
     `<tr class="${chosen.key===k?'highlight':''}"><td>${labels[k]}</td><td>+${auto[k]}</td><td>+${amount(k,state.bonus[k])}</td><td>${amount(k,stats[k])}</td></tr>`).join('')}</tbody></table>`
   const effect=find('.effect')
   effect.style.setProperty('--gem',chosen.color)
   const k=chosen.key
   const text=claimed?'解放済み':!next(chosen)?'隣の星から解放':state.points<chosen.cost?'あと '+(chosen.cost-state.points)+' Pt':'解放する　'+chosen.cost+' Pt'
   effect.innerHTML=chosen.trait?`<strong>${chosen.type}　${chosen.title}</strong><div>${Growth.description(chosen,state)}</div>${k?`<small>${labels[k]}　${claimed?'反映済み '+amount(k,stats[k]):amount(k,stats[k])+' → '+amount(k,stats[k]+chosen.amount)}</small>`:''}`:k?`<strong>${chosen.name}　${name(chosen)}</strong><div>${claimed?'反映済み　'+amount(k,stats[k]):amount(k,stats[k])+'　→　'+amount(k,stats[k]+chosen.amount)}<small>　${tips[k]}</small></div>`:
    book.wellStars?'<strong>双星の星座</strong><div>北の金色の星で連携を習得</div>':'<strong>星を選んで成長</strong><div>大きな星で技や特性を習得</div>'
   if(chosen.story){
    const full=Growth.complete(state.traits)
    effect.innerHTML+='<small>'+(full?'双星の星座 完成　初段強化＋30%':'金の星を3つ揃えると初段強化＋30%')+'</small>'
   }
   release.disabled=claimed||!next(chosen)||state.points<chosen.cost
   release.textContent=selected?text:'起点'
  }
  function select(i){
   selected=i
   if(whole||scale<.65)focus(i)
   else{cx=nodes[i].x;cy=nodes[i].y;view(true)}
   render()
  }
  find('.undo').onclick=()=>{
   const previous=history.get(hero).pop()
   if(!previous)return
   book.stars[hero]=previous
   commit()
   selectHome()
   tone(720,390,.16,.04)
  }
  release.onclick=()=>{
   const n=nodes[selected],before=current()
   if(!Growth.unlock(book,hero,selected))return
   history.get(hero).push([...before.owned].slice(1))
   commit();render()
   if(!reduced){
    edges.forEach(([a,b],i)=>{
     if(b===n&&before.owned.has(a.id))threads[i].animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:240})
    })
    const b=jewels[n.id]
    const ring=document.createElement('u')
    b.append(ring)
    ring.animate([{transform:'scale(.35)',opacity:0},{opacity:1,offset:.26},{transform:'scale(2.45)',opacity:0}],{duration:610,delay:95}).onfinish=()=>ring.remove()
    const highlight=find('.highlight')||find('.effect')
    highlight.animate([{background:'#fce19988'},{background:'#e8c8801c'}],{duration:850})
    b.animate([{filter:'brightness(1)'},{filter:'brightness(3.8)',offset:.27},{filter:'brightness(1)'}],{duration:730})
    for(let i=0;i<22;i++){
     const star=document.createElement('em'),a=i*2.4,r=50+(i%6)*11
     b.append(star)
     star.animate([{transform:'scale(0)',opacity:0},{opacity:1,offset:.22},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) scale(.2)',opacity:0}],{duration:460+i%4*85,delay:90}).onfinish=()=>star.remove()
    }
   }
   tone(390,960,.23,.06)
   setTimeout(()=>{if(d.open)tone(1450,1820,.46,.035)},135)
  }
  for(const b of d.querySelectorAll('[data-hero]'))b.onclick=()=>{
   hero=b.dataset.hero;selected=current().last;focus(selected);render()
  }
  for(const b of d.querySelectorAll('[data-zoom]'))b.onclick=()=>{
   const mode=+b.dataset.zoom
   if(mode===2)selectHome()
   else if(!mode){whole=true;cx=cy=0;view(true)}
   else zoom(mode>0?1.32:.76)
  }
  function selectHome(){selected=current().last;focus(selected);render()}
  function gesture(){
   const [a,b=a]=contacts.values()
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,dist:Math.hypot(a.x-b.x,a.y-b.y)}
  }
  sky.onpointerdown=e=>{
   if(e.target.closest('.lens'))return
   contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(contacts.size===1){drag=false;initial=e.target.closest('.jewel')}
   else drag=true
   sky.setPointerCapture(e.pointerId)
  }
  sky.onpointermove=e=>{
   if(!contacts.has(e.pointerId))return
   const prev=gesture()
   if(!drag&&Math.hypot(prev.x-e.clientX,prev.y-e.clientY)<6)return
   drag=true;whole=false
   contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const now=gesture(),rect=sky.getBoundingClientRect()
   cx+=(prev.x-now.x)/scale;cy+=(prev.y-now.y)/scale
   if(prev.dist>5&&now.dist>5)zoom(now.dist/prev.dist,now.x-rect.left-rect.width/2,now.y-rect.top-(rect.height-36)/2)
   else view()
  }
  sky.onpointerup=e=>{
   if(contacts.delete(e.pointerId)&&!drag&&initial)select(+initial.dataset.id)
  }
  sky.onlostpointercapture=sky.onpointercancel=e=>contacts.delete(e.pointerId)
  sky.onwheel=e=>{
   e.preventDefault()
   const r=sky.getBoundingClientRect()
   zoom(e.deltaY<0?1.15:.87,e.clientX-r.left-r.width/2,e.clientY-r.top-(r.height-36)/2)
  }
  jewels.forEach((b,i)=>b.onclick=e=>{if(!e.detail)select(i)})
  d.onkeydown=e=>e.stopPropagation()
  const resize=()=>view()
  d.onclose=()=>{removeEventListener('resize',resize);d.remove();done(hero)}
  find('.dismiss').onclick=()=>d.close()
  document.body.append(d);d.showModal()
  addEventListener('resize',resize)
  selected=current().last;focus(selected,false);render()
 }
 return {open}
})()
