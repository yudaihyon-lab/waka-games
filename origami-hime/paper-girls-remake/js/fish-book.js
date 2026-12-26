const FishBook=(()=>{
 const art=new URL('../art/',document.currentScript.src);
 const costs=[3,6,9,12];
 function state(p){
  const caught=RiverFishing.species.map((_,i)=>!!p.riverRecords?.[i]);
  const s=p.fishCare??={active:null,candy:caught.filter(Boolean).length,fish:{}};
  if(!caught[s.active])s.active=null;
  return s
 }
 function select(p,i){
  if(!p.riverRecords?.[i]||!RiverFishing.species[i])return;
  const s=state(p);
  s.active=i;
  s.fish[i]??={level:1,fed:0,time:0}
 }
 function feed(p){
  const s=state(p),f=s.fish[s.active];
  if(!f||!s.candy||f.level>=5)return false;
  s.candy--;
  if(++f.fed===costs[f.level-1]){f.fed=0;f.level++}
  return true
 }
 const period=(i,l)=>i===0?(7-l)*60:i===1?450/l:60;
 function effect(i,l){
  return [ (7-l)+'分ごとにリント＋1',Math.ceil(period(i,l))+'秒ごとに墨のしずく＋1','1分ごとにHP＋'+l*2,'獲得経験値＋'+l*5+'％'][i]
 }
 function tick(p,actor,dt){
  const s=p.fishCare,i=s?.active,f=s?.fish[i];
  if(!f||i===3||!p.riverRecords?.[i]||document.hidden)return;
  const seconds=period(i,f.level);
  f.time+=dt;
  if(f.time<seconds)return;
  f.time-=seconds;
  if(i===0)p.lint++;
  if(i===1)p.inkDrop=Math.min(99,(p.inkDrop||0)+1);
  if(i===2&&actor.hp>0)actor.hp=Math.min(actor.maxHp,actor.hp+2*f.level)
 }
 function xp(p,amount,key){
  const s=p.fishCare;
  if(s?.active!==3||!p.riverRecords?.[3]||amount<=0)return amount;
  const points=(s[key]||0)+amount*s.fish[3].level*5;
  s[key]=points%100;
  return amount+Math.floor(points/100)
 }
 function open(p,commit){
  const s=state(p),species=RiverFishing.species;
  const dialog=document.createElement('dialog');
  dialog.id='fishBook';
  dialog.innerHTML=`<div class="spread"><section>
   <div class="fishHead"><button class="back" aria-label="手帳に戻る">←</button>魚</div>
   <div class="jar"></div><div class="summary" aria-live="polite"></div></section>
   <section><div class="fishHead">魚図鑑 <small></small><button class="exit" aria-label="閉じる">×</button></div>
   <div class="cards"></div><div class="stock"></div><button class="feed"></button></section></div>`;
  const el=q=>dialog.querySelector(q),cards=el('.cards'),jar=el('.jar'),give=el('.feed');
  const cover=new Image();
  cover.src=art+'fish-book.webp?v=3';
  el('.spread').style.backgroundImage='url('+cover.src+')';
  const atlas=new Image();
  function sprite(i){
   const [,x,y,w,h]=species[i],cv=document.createElement('canvas');
   cv.width=320;cv.height=Math.round(320*h/w);
   const paint=()=>{
    const context=cv.getContext("2d");
    context.imageSmoothingQuality="high";
    context.drawImage(atlas,x,y,w,h,0,0,cv.width,cv.height)
   };
   if(atlas.naturalWidth)paint();else atlas.addEventListener('load',paint,{once:true});
   return cv
  }
  atlas.src=art+'river-fish.webp';
  species.forEach(([name],i)=>{
   const b=document.createElement('button');
   b.disabled=!p.riverRecords?.[i];
   b.append(sprite(i),b.disabled?'？？？':name);
   b.onclick=()=>{
    select(p,i);commit();swim();render();
    const ring=document.createElement('i');jar.append(ring);
    ring.onanimationend=()=>ring.remove();
    for(let n=0;n<9;n++){
     const d=document.createElement('b');jar.append(d);
     d.style.setProperty('--x',(n-4)*1.45+'cqw');
     d.style.setProperty('--y',(-3-Math.random()*5)+'cqw');
     d.onanimationend=()=>d.remove()
    }
   };
   cards.append(b)
  });
  el('small').textContent=cards.querySelectorAll(':enabled').length+' / '+species.length;
  function swim(){
   jar.replaceChildren();
   if(s.active!=null)jar.append(sprite(s.active))
  }
  function render(){
   const i=s.active,f=s.fish[i],l=f?.level,need=costs[l-1];
   Array.from(cards.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   el('.summary').innerHTML=f?`<strong>${species[i][0]}　Lv.${l}</strong>
    <div>${effect(i,l)}<br><em>${need?'次は '+effect(i,l+1):'最高レベル'}</em></div>`:
    '<strong>水の瓶</strong><div>釣った魚を選んでね<br><em>釣りに成功すると金平糖＋1</em></div>';
   el('.stock').innerHTML='金平糖 ×'+s.candy+(need?`<progress value="${f.fed}" max="${need}"></progress>${f.fed} / ${need}`:'');
   give.disabled=!need||!s.candy;
   give.textContent=l===5?'最高レベル':s.candy?'金平糖をあげる':'釣りで金平糖を集めよう'
  }
  give.onclick=()=>{
   if(!feed(p))return;
   commit();render();
   const candy=document.createElement('span');candy.textContent='✹';jar.append(candy);
   candy.onanimationend=()=>candy.remove();
   const fish=el('.jar canvas');
   fish.animate([{scale:1},{scale:1.18,rotate:'-12deg'},{scale:1}],{duration:380,delay:340});
   if(!s.fish[s.active].fed){
    const cheer=document.createElement('strong');cheer.textContent='✦ レベルアップ！ ✦';jar.append(cheer);
    cheer.onanimationend=()=>cheer.remove()
   }
  };
  el('.back').onclick=el('.exit').onclick=()=>dialog.close();
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.onclose=()=>dialog.remove();
  swim();render();document.body.append(dialog);
  TravelBook.reveal(dialog,[cover.decode(),atlas.decode()])
 }
 return {open,select,state,feed,tick,xp}
})();
