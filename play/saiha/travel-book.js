// Adapted from origami-hime/paper-girls-remake/js/travel-book.js for Saiha.
// The field passes its live profile, so a bookmark and the paused battle see the same edits.
const TravelBook=(()=>{
 const root=new URL(sharedPath,document.baseURI);
 const asset=name=>new URL(name,root).href;
 const campaign='../paper-girls/assets/campaign/';
 const weapon=n=>asset(n===1?campaign+'sword.webp':'art/weapons/weapon-'+n+'.webp');
 const picture=src=>'<img alt="" src="'+src+'">';
 const token=n=>'<i class="token" style="background-position:'+n%4*100/3+'% '+Math.floor(n/4)*100/3+'%"></i>';
 const inkPaths={
  crescent:'M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2ZM18 4v7m-3-3h6',
  sou:'M2 16 17 2l-5 8-10 6ZM7 22 22 8l-5 8-10 6Z',
  senka:'M12 9C4-1 20-1 12 9ZM15 12C25 4 25 20 15 12ZM12 15C20 25 4 25 12 15ZM9 12C-1 20-1 4 9 12ZM6 6l12 12M6 18 18 6',
  ground:'M2 20h20M4 16l6-7 1 4 9-10-4 9 5-2-6 6Z',

  stats:'M3 20h18M5 17V9h3v8m3 0V3h3v14m3 0v-5h3v5',
  board:'M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2ZM6 6a8.5 8.5 0 0 1 12 0M6 18a8.5 8.5 0 0 0 12 0',
  blade:'M3 21l6-6m-4-3 7 7m-5-5L17 4l5-2-2 5-10 10M3 19l2 2',
  armor:'M12 2 3 6l1 8 3 5 5 3 5-3 3-5 1-8ZM12 6l5 2-.7 5-1.8 3.5L12 18l-2.5-1.5L7.7 13 7 8ZM12 6v12',
  bag:'M8 6V4q0-2 4-2t4 2v2M4 6h16l2 6-10 3-10-3ZM4 13v7h16v-7M11 13h2v4h-2Z',
  save:'M6 2h12v20l-6-5-6 5ZM12 5v8M9 9h6'
 }
 const quill=id=>'<svg class="quill" viewBox="0 0 24 24" aria-hidden="true"><path d="'+inkPaths[id]+'"/></svg>'
 const {weapons,armors,mats,remedies}=TravelGear;
 function open(o){
  const p=o.profile,actor=o.actor,shop=o.shop;
  MoonBoard.init(p);
  const {level,current,need}=Growth.progress(p);
  let hero=o.leader||'saiha'
  function board(){
   StarBoard.open(p,hero,o.joined,o.commit,who=>{hero=who;render()})
  }
  const dialog=document.createElement('dialog');
  dialog.className='travel';
  const find=q=>dialog.querySelector(q);
  let page=o.start||'home',tab=o.tab||0,index=o.selected,sail=!!o.sail,offset=0,slots=false,amount=1;
  let actions=[],frame=0,previous='',evolving=false;
  function button(label,fn,kind='',disabled=false){
   return '<button class="'+kind+'" data-tap="'+(actions.push(fn)-1)+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
  }
  function go(next,category=0,id){
   page=next;tab=category;index=id;offset=0;slots=false;amount=1;render()
  }
  function back(){
   if(page==='pet'&&tab>=3)go('pet',1);
   else if(slots){slots=false;render()}
   else if(o.start||page==='home')dialog.close();
   else go('home')
  }
  dialog.onclick=e=>{
   const b=e.target.closest('button[data-tap]');
   if(b&&!b.disabled)actions[b.dataset.tap]()
  };
  dialog.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Escape'||e.code==='KeyI'){e.preventDefault();if(!e.repeat)back()}
  };
  dialog.onclose=()=>{cancelAnimationFrame(frame);dialog.remove();o.done(dialog.returnValue==='more')};
  function toast(text){
   const node=find('.feedback');if(!node)return;node.getAnimations().forEach(a=>a.cancel());node.textContent=text;
   node.animate([{opacity:1},{opacity:1,offset:.78},{opacity:0}],{duration:2100})
  }
  async function mark(){
   if(o.cloud?.busy)return toast('雲のしおりに記録中…');
   let result;
   try{result=o.bookmark()}catch{return toast('記録できませんでした')}
   if(!o.cloud?.linked)return toast(result);
   toast('この端末に記録。雲のしおりに送信中…');
   try{await o.cloud.sync();toast('この端末と雲にしおりを挟んだ。')}
   catch(err){alert('この端末のみに保存しました。'+(err.name==='Error'?err.message:'通信を確認して、もう一度しおりを挟んでください。'))}
  }
  const tabs=(labels,active,choose)=>'<div class="strip">'+labels.map((v,n)=>button(v,()=>choose(n),n===active?'red':'')).join('')+'</div>';
  const heroes=()=>tabs(p.sail?['サイハ','セイル']:['サイハ'],+sail,n=>{
   sail=!!n;go(page,sail&&tab===2?0:tab)
  });
  function head(name){
   return '<div class="title">'+(page==='home'?'':button('←',back,'round'))+name+'</div>'
  }
  function row(icon,name,value,fn,on){
   return button(icon+'<b>'+name+'</b><span>'+value+'</span>',fn,'entry'+(on?' picked':''))
  }
  function list(ids,draw){
   const pages=Math.ceil(ids.length/4);
   offset=Math.max(0,Math.min(offset,pages-1));
   function turn(n){offset+=n;index=ids[offset*4];render(n)}
   return '<div class="entries">'+(ids.length?ids.slice(offset*4,offset*4+4).map(draw).join(''):'まだ持っていません')+'</div>'+
    (pages>1?'<div class="pager">'+button('◀',()=>turn(-1),'',!offset)+(offset+1)+' / '+pages+button('▶',()=>turn(1),'',offset===pages-1)+'</div>':'')
  }
  const primary=(label,fn,disabled)=>button(label,fn,'red mainAction',disabled);
  function sluice(){
   const [goal,...clues]=o.sluiceNote.split('<br>');
   return [head('水門の記録')+'<div class="panel">'+goal+'</div>'+
    (o.wellNote?'<div class="panel">未解決　《旧井戸地下の結晶扉》<br>解いても、すぐ戻る。</div>':''),
    '<div class="title">聞き込み</div>'+clues.map(line=>'<div class="panel">'+line+'</div>').join('')]
  }
  function switchHero(){
   const keys=Object.keys(Growth.heroes).slice(0,o.joined?undefined:1)
   return tabs(keys.map(k=>Growth.heroes[k]),keys.indexOf(hero),i=>{hero=keys[i];offset=0;render()})
  }
  function status(){
   const unit=hero==='roji'?o.roji:actor
   const {initial,growth,stars,gear,total}=Growth.breakdown(p,hero)
   const state=Growth.build(p,hero),next=Growth.auto(p,1)
   const rows={hp:'最大HP',atk:'攻撃',def:'防御',tech:'技補正'}
   const table=Object.entries(rows).map(([k,label])=>{
    const fmt=n=>n+(k==='tech'?'%':'')
    return '<tr><th>'+label+'</th><td>'+fmt(initial[k])+'</td>'+
     [growth,stars,gear].map(part=>'<td>'+(part[k]?'+'+fmt(part[k]):'·')+'</td>').join('')+
     '<td>'+fmt(total[k])+'</td></tr>'
   }).join('')
   const gains=Object.keys(rows).filter(k=>next[k]>growth[k]).map(k=>rows[k]+'＋'+(next[k]-growth[k])).join('　')
   const left=head('ステータス')+switchHero()+
    `<div class="statLevel"><b>Lv. ${level}</b> HP　${unit.hp} / ${total.hp}<progress max="${total.hp}" value="${unit.hp}"></progress></div>
     <table class="statTable"><thead><tr><th>能力</th><th>基礎</th><th>成長</th><th>盤</th><th>装備</th><th>合計</th></tr></thead><tbody>${table}</tbody></table>
     <div class="panel">次のレベルまで ${need-current} EXP<progress max="${need}" value="${current}"></progress><div>${gains}　${Growth.pointsPerLevel} Pt</div></div>`
   const battle=Growth.combat(p,hero)
   const learned=Growth.nodes.filter(n=>state.traits.has(n.trait))
   const pages=Math.ceil(learned.length/4)
   offset=Math.max(0,Math.min(offset,pages-1))
   const entries=learned.slice(offset*4,offset*4+4).map(n=>
    `<div class="starEntry"><b>${n.title}</b><small>${n.type}</small><div>${Growth.description(n,state)}</div></div>`).join('')
   const pager=pages>1?'<div class="pager">'+button('◀',()=>{offset--;render(-1)},'',!offset)+(offset+1)+' / '+pages+button('▶',()=>{offset++;render(1)},'',offset===pages-1)+'</div>':''
   return [left,headRight('星の力　'+learned.length)+
    `<div class="combatLine"><span>会心率 <b>${Math.round(100*battle.chance)}%</b></span><span>会心 <b>${battle.multiplier}倍</b></span><span>回避無敵 <b>${battle.invincible.toFixed(2)}秒</b></span></div>`+
    '<div class="starEntries">'+(entries||'<div class="panel">育成盤で大きな星を解放すると<br>ここに技や特性が記されます。</div>')+'</div>'+pager+
    primary('育成盤へ　'+state.points+' Pt',board)]
  }
  function home(){
   const roji=hero==='roji',unit=roji?o.roji:actor
   const stats=Growth.status(p,hero),state=Growth.build(p,hero)
   const portrait=roji?office.speaker:unknownGirl
   const gauge=(value,max,kind)=>`<div class="gauge ${kind}"><i style="width:${100*Math.min(1,value/max)}%"></i></div>`
   const left=`<div class="folio">LIVE YOUR LIFE　 /　Ⅰ</div>`+switchHero()+
    `<div class="dossier">
      <div class="portrait"><img alt="" src="${portrait.art}" style="${portrait.crop}"></div>
      <div class="vitals"><strong><small>Lv.</small> ${level}</strong>
       <div class="life">HP <b>${unit.hp}</b> / ${stats.hp}</div>${gauge(unit.hp,stats.hp,unit.hp<=stats.hp*.3?'danger':'')}
       <div>攻撃 <b>${stats.atk}</b></div><div>防御 <b>${stats.def}</b></div><div>技補正 <b>+${stats.tech}%</b></div>
      </div>
     </div>
     <div class="xpLine">EXP　${current} / ${need}<span>次のレベルまで　${need-current}</span></div>
     ${gauge(current,need,'xp')}
     <div class="fieldNote">結晶　${o.crystals} ${o.sluiceNote?button('水門の記録　›',()=>go('sluice')):o.wellNote?'<span>未解決　旧井戸の結晶扉</span>':''}</div>`
   const link=(key,name,info,action)=>button(quill(key)+'<b>'+name+'</b><span>'+info+'</span><i>›</i>',action,'indexLink')
   const who=roji?'サイハの':''
   return [left,`<div class="folioTitle">旅の手帳<span>${p.lint} リント</span></div>`+
    link('stats','ステータス','星の力　'+state.traits.size,()=>go('status'))+
    link('board','育成盤',state.points+' Pt',board)+
    link('blade',who+'技',Object.values(p.combatSlots).filter(Boolean).length+' / 4',()=>go('skills'))+
    link('armor',who+'装備',p.rank===1?'サイハの剣':weapons[p.rank].name,()=>go('gear'))+
    link('bag','道具','支給品　'+actor.heal,()=>go('items'))+
    '<div class="archives">'+button('魚図鑑',()=>FishBook.open(p,o.commit))+button('ペット',()=>go('pet'))+
    (o.cloud&&!o.cloud.linked?button('雲に登録',()=>o.cloud.show()):'')+'</div>'+
    primary(quill('save')+(o.cloud?.linked?'端末と雲にしおりを挟む':'しおりを挟む'),mark,!o.bookmark)]
  }
  function gear(){
   const model=TravelGear.gear(p,sail,tab,shop);
   const {ids,list:catalog,current,owned}=model;
   if(!ids.includes(index)){
    index=(shop?ids.find(n=>!owned(n)):undefined)??current;
   }
   offset=Math.floor(ids.indexOf(index)/4);
   const itemAt=n=>!tab&&!sail&&n===1?{...catalog[n],name:'サイハの剣',atk:28,range:1.14,desc:''}:catalog[n];
   const w=itemAt(index),now=itemAt(current),crafted=owned(index);
   const art=n=>!tab&&!sail&&n!==1?picture(weapon(n)):token(tab===2?(n?13+n:0):tab?13:0);
   const fitting=tab===1||sail||(!tab&&index===1);
   const display=fitting?'<canvas class="fit" width="460" height="400"></canvas>':art(index);
   const left=head(shop?'ミーナの鍛冶屋':'装備')+heroes()+'<div class="showcase">'+display+'</div><strong>'+w.name+'</strong>';
   const preview=n=>Growth.status({...p,[model.key]:n},'saiha')
   const before=sail?now:preview(current),after=sail?w:preview(index)
   const compare=(key,label)=>label+' '+before[key]+' → <b class="'+(after[key]<before[key]?'loss':'gain')+'">'+after[key]+'</b>';
   const diff=tab===2?compare('atk','攻撃')+'　'+compare('def','防御'):tab?compare('def','防御'):compare('atk','攻撃');
   const stats='<div class="panel">'+diff+(w.desc?'<div>'+w.desc+'</div>':'')+(!sail?'<div>装備後の合計値</div>':'')+'</div>';
   const cost=crafted?'':'<div class="price">◆ '+w.cost+' リント　'+Object.entries(w.mat).map(([k,v])=>'<span class="'+((p[k]||0)<v?'loss':'gain')+'">'+mats[k]+' '+(p[k]||0)+'/'+v+'</span>').join('　')+'</div>';
   const stones=!sail&&!tab&&crafted?socketed(p,index):null;
   const sockets=stones?button('魔石　'+Array.from({length:slotCount(index)},(_,i)=>'<b class="gem">'+(stones[i]?.id||'＋')+'</b>').join(''),()=>{slots=!slots;render()},'socket'):'';
   const lhs=left+stats+cost+sockets;
   if(slots){
    return [lhs,headRight('魔石')+gems.map(m=>{
     const rank=p.gems[m.id],here=rank===index;
     const label=here?'外す':rank==null?'大サーカスで交換':stones.length>=slotCount(index)?'空きなし':rank?'移す':'はめる';
     return button('<b class="gem">'+m.id+'</b>'+m.name+'　'+label,()=>{
      if(setGem(p,m.id,here?0:index)){o.commit();render()}
     },'entry',rank==null||!here&&stones.length>=slotCount(index))+
     '<div>'+m.desc+'　'+(rank?weapons[rank].name:'')+'</div>'
    }).join('')+primary('装備に戻る',back)]
   }
   const labels=sail?['武器','防具']:['武器','防具','アクセサリー'];
   const right=tabs(labels,tab,n=>go('gear',n))+
    list(ids,n=>row(art(n),itemAt(n).name,n===current?'装備中':!owned(n)?'◆ '+catalog[n].cost:tab===2?'':(sail?catalog[n]:(preview(n)))[tab?'def':'atk'],()=>{index=n;render()},index===n))+
    (shop?'<div class="wallet">所持　'+p.lint+' リント</div>':'')+
    primary(current===index?'装備中':!crafted?'製作して装備':tab===2&&!index?'外す':'装備する',()=>{
     if(model.wear(index)){o.commit();o.paid?.();render();toast(w.name+'　装備を変更しました')}
    },!model.allowed(index));
   return [lhs+(o.items?button('道具屋へ',()=>go('items'),'sub'):''),right]
  }
  const headRight=text=>'<div class="title">'+text+'</div>';
  function items(){
   const names={ration:'支給品',bread:'くるみパン',herb:'薬草',...mats,inkDrop:remedies.inkDrop.name};
   const all=['ration','bread','herb','inkDrop',...Object.keys(mats)];
   const icon=k=>k==='ration'?picture(asset(campaign+'hp.webp')):k==='inkDrop'?picture(asset('art/ink-drop.webp')):token(4+Object.keys(names).indexOf(k));
   const countOf=k=>k==='ration'?actor.heal:p[k]||0;
   const keys=all.filter(k=>shop?remedies[k]:countOf(k)>0&&(!tab||tab===(k==='ration'||remedies[k]?1:2)));
   if(!keys.includes(index))index=keys[0];
   if(index)offset=Math.floor(keys.indexOf(index)/4);
   const k=index,item=k==='ration'?{hp:20}:remedies[k],count=countOf(k);
   let left=head(shop?'村の道具屋':'道具'),action='';
   if(k){
    left+='<div class="showcase large">'+icon(k)+'</div><strong>'+names[k]+'</strong><div>所持数　'+count+' / 99</div>';
    if(shop){
     const price=amount*item.price;
     left+='<div class="panel">'+(item.mp?'インク＋'+Ink.refill(level,p):'HP＋'+item.hp)+'　単価 '+item.price+' リント<div>購入後　'+(count+amount)+' 個　残金 '+(p.lint-price)+' リント</div></div>'+button('鍛冶屋へ',()=>go('gear'),'sub');
     action=tabs(['1個','5個','10個'],[1,5,10].indexOf(amount),n=>{amount=[1,5,10][n];render()})+
      primary(price+' リントで購入',()=>{
       if(TravelGear.buy(p,k,amount)){o.commit();o.paid?.();render();toast(names[k]+' × '+amount+' を購入')}
      },price>p.lint||count+amount>99)
    }else if(item?.mp){
     const can=o.battle&&actor.hp>0&&actor.mp<Ink.capacity(level,p);
     left+='<div class="panel">インクを'+Ink.refill(level,p)+'回復'+(o.battle?'<div>サイハ　'+actor.mp+' → '+Math.min(Ink.capacity(level,p),actor.mp+Ink.refill(level,p))+'</div>':'')+'</div>';
     action=primary(!o.battle?'戦闘中に使えます':can?'使う':'回復の必要なし',()=>{
      if(o.use(k)){o.commit();render();toast(names[k]+' を使った')}
     },!can)
    }else if(item){
     const recipient=companion.actor,max=recipient.maxHp;
     const hp=(n,m)=>n+' → '+Math.min(m,n+item.hp);
     left+='<div class="panel">HPを'+item.hp+'回復'+(o.battle?'<div>'+(recipient===actor?'サイハ':'ロジ')+'　'+hp(recipient.hp,max)+'</div>':'')+'</div>';
     const can=o.battle&&recipient.hp>0&&recipient.hp<max;
     action=primary(!o.battle?'戦闘中に使えます':can?'使う':'回復の必要なし',()=>{
      if(o.use(k)){o.commit();render();toast(names[k]+' を使った')}
     },!can)
    }else{
     const recipes=[...weapons,...armors,...sailAxes,...sailCoats,...TravelGear.charms].filter(v=>v?.mat?.[k]);
     left+='<div class="panel">製作素材<div>'+recipes.slice(0,3).map(v=>v.name).join('・')+(recipes.length>3?' など':'')+'</div></div>'
    }
   }else left+='<div class="empty">'+token(1)+'道具を集めよう</div>';
   return [left,(shop?headRight('◆ '+p.lint+' リント'):tabs(['すべて','回復','素材'],tab,n=>go('items',n)))+
    list(keys,id=>row(icon(id),names[id],shop?'◆ '+remedies[id].price:'× '+countOf(id),()=>{index=id;amount=1;render()},k===id))+action]
  }
  function skills(){
   if(o.combat&&!sail){
    const slots=p.combatSlots
    const pairs=['AA','AB','BA','BB']
    const names=o.combat.names,skill=Object.hasOwn(names,index)?index:'crescent'
    const slotOf=id=>pairs.find(pair=>slots[pair]===id)
    function assign(pair){
     const old=slotOf(skill),displaced=slots[pair]
     if(old)delete slots[old]
     if(old!==pair){
      if(old&&displaced)slots[old]=displaced
      slots[pair]=skill
     }
     o.combat.cancel()
     o.commit();render()
    }
    const desc=skill==='ground'?'刀を振り下ろし、地を走る斬撃で前方の敵を貫く。':skill==='senka'?'花びらとともに一回転し、周囲の敵を吹き飛ばす。':skill==='sou'?'青い残像を引き、踏み込みと返しで二度斬る。':'宙返りで斬り上げ、間合いを取る。'
    return [head('技')+Object.keys(names).map(id=>row(quill(id),names[id],slotOf(id)||'未セット',()=>{index=id;render()},id===skill)).join('')+
     '<div class="panel">'+desc+'<br>再使用　10秒</div>',
     headRight('攻撃の組み合わせ')+list(pairs,pair=>row('<b>'+pair+'</b>',names[slots[pair]]||'空き',pair===slotOf(skill)?'外す':slots[pair]&&slotOf(skill)?'交換':slots[pair]?'変更':'セット',()=>assign(pair),pair===slotOf(skill)))+
     '<div class="panel">左で技を選び、右で入れ替え。</div>']
   }
   if(sail){
    const m=SailBreaker;
    index=m.name;
    return [head('セイルの技')+'<canvas class="demo" width="768" height="432"></canvas><strong>'+m.name+'</strong><div>大波で前方の敵を押し流す。</div>',
     headRight('習得技')+row(token(2),m.name,p.breakerOff?'未セット':'自動発動',()=>render(),true)+
     '<div class="panel">再使用まで '+m.cooldown+'秒</div>'+
     primary(p.breakerOff?'戦闘にセット':'セットから外す',()=>{p.breakerOff=!p.breakerOff;o.commit();render()})]
   }
   const moves=[...glyphMoves].sort((a,b)=>a.level-b.level);
   const known=m=>knowsSword(m,level,p);
   const m=moves.find(v=>v.id===index)||moves[offset*4];
   const unlock=v=>v.id==='乙'?'兵士長の稽古':({雨:'知の盤',塵:'力の盤',閃:'力の盤',山:'守の盤'}[v.id]||'月の基本盤');
   const left=head('技')+(known(m)?'<canvas class="demo" width="768" height="432"></canvas><strong>'+m.name+'　インク '+m.cost+'</strong><div>'+m.desc+'</div>':'<div class="empty">？？？<br>'+unlock(m)+'で習得</div>');
   const loadout=skillSlots(p,level),equipped=loadout.includes(m.id);
   const slotsText=Array.from({length:3},(_,i)=>loadout[i]||'－').join('　');
   const toggle=()=>{
    if(!equipped&&loadout.length===3)return toast('セット中の技をひとつ外そう');
    p.skillSlots=equipped?loadout.filter(id=>id!==m.id):loadout.concat(m.id);
    o.commit();render()
   };
   const right=headRight('習得技')+
    list(moves,v=>row('<b class="coin">'+(known(v)?v.id:'？')+'</b>',known(v)?(loadout.includes(v.id)?'✓ ':'')+v.name:'未習得',known(v)?'インク '+v.cost:unlock(v),()=>{index=v.id;render()},m===v))+
    primary(!known(m)?'未習得':equipped?'セットから外す':'戦闘にセット',toggle,!known(m));
   const setup='<div class="panel">戦闘技　'+slotsText+'</div>';
   index=m.id;
   return [left+setup,right]
  }
  function pet(){
   const evolved=CloudDragon.swift(p),name=evolved?'飛び竜':'雲竜';
   const met=p.metSumi||p.townCat;
   const pets=headRight('旅の仲間')+
    row(token(4),'黒猫のスミ',p.townCat?'同行中':met?'お休み中':'未加入',()=>go('pet'),!tab)+
    row('☁',name,!p.cloudDragon?'未加入':p.cloudRest?'お休み中':'同行中',()=>go('pet',1),!!tab);
   if(tab){
    const g=CloudDragon.growth(p),preview=g.ready&&tab===2;
    const level=p.cloudDragon?'　Lv.'+g.level:'';
    const progress=!p.cloudDragon?'琥珀の中で眠る小さな竜':g.full?
     (evolved?'長い翼で風に乗り、旅を見守る竜':'長い翼が芽吹きはじめた！'):
     '経験値　'+g.current+' / '+g.needed+' <progress value="'+g.current+'" max="'+g.needed+'"></progress><div>同行中の戦闘で成長　'+(evolved?'最大 Lv.20':'Lv.5で進化可能')+'</div>';
    const left=head('ペット')+'<canvas class="kitten" width="480" height="300"></canvas><strong>'+(preview?'飛び竜':name)+level+'</strong><div class="panel">'+progress+'</div>';
    if(tab>=3&&p.cloudDragon){
     const slot=tab===3?'support':'combat',selected=CloudDragon.equipped(p,slot);
     const choices=CloudDragon.learned(p,slot);
     const skill=choices.find(s=>s.id===index)||selected;
     if(skill)return [head(name+level)+'<strong>'+skill.name+'</strong><div class="panel">'+skill.detail+'</div>'+
      primary(skill===selected?'セット中':'セットする',()=>{
       if(CloudDragon.equip(p,slot,skill.id)){o.commit();go('pet',1)}
      },skill===selected),headRight((tab===3?'支援':'参戦')+'技を選ぶ')+
      '<div class="entries">'+choices.map(s=>row('Lv.'+s.level,s.name,s===selected?'セット中':'',()=>{index=s.id;render()},s===skill)).join('')+'</div>'+
      button('ペットに戻る',()=>go('pet',1),'mainAction')]
    }
    if(preview)return [left,headRight('飛び竜に進化しますか？')+
     '<div class="panel">「風返し」を習得　8秒 → 6秒<br>吸い込んだ敵弾を風の刃に変えて反撃<br>進化すると元の姿には戻れません。</div>'+
     primary('進化させる',()=>{
      if(!CloudDragon.evolve(p))return;
      o.commit();evolving=true;go('pet',1);toast('しおりで進化を記録しよう');find('.feedback').style.bottom='3%'
     })+button('今はしない',()=>go('pet',1),'mainAction')];
    const loadout=p.cloudDragon?row('支援',CloudDragon.equipped(p,'support').name,'›',()=>go('pet',3))+
     (evolved?row('参戦',CloudDragon.equipped(p,'combat').name,'›',()=>go('pet',4)):''):
     '<div class="panel">古樹の奥地「千年の年輪」で<br>琥珀に触れてみよう。</div>';
    return [left,pets+loadout+
     (g.ready?primary('進化先を見る',()=>go('pet',2)):'')+
     primary(!p.cloudDragon?'未加入':p.cloudRest?'一緒に歩く':'休ませる',()=>{p.cloudRest=!p.cloudRest;o.commit();render()},!p.cloudDragon)]
   }
   return [head('ペット')+'<canvas class="kitten" width="480" height="300"></canvas><strong>黒猫のスミ</strong><div class="panel">町と木道を一緒に歩くよ</div>',
    pets+
    '<div class="panel">三叉路のペット屋で出会える<br>赤い首輪の黒猫。</div>'+
    primary(!met?'ペット屋で会おう':p.townCat?'休ませる':'一緒に歩く',()=>{
     p.metSumi=true;p.townCat=!p.townCat;o.commit();render()
    },!met)]
  }
  function turnSpread(old,next,direction){
   // Keep both halves of the outgoing spread, including the current canvas frame.
   // The incoming page is the reverse of the turning sheet.
   const back=direction<0;
   const front=old.children[back?0:1],reverse=next.children[back?1:0];
   old.inert=next.inert=true;
   old.classList.add('outgoing');
   dialog.append(old);
   const timing={duration:245,easing:'ease-in-out',fill:'both'};
   function rotate(leaf,from,to){
    const angle=d=>'perspective(150cqw) rotateY('+d+'deg)';
    return leaf.animate([{transform:angle(from)},{transform:angle(to)}],timing)
   }
   reverse.classList.add('incoming');
   rotate(front,0,back?180:-180);
   const flip=rotate(reverse,back?-180:180,0);
   flip.onfinish=flip.oncancel=()=>{
    flip.oncancel=null;old.remove();reverse.classList.remove('incoming');flip.cancel();next.inert=false
   }
  }
  function render(direction=0){
   const old=find('.leaves');
   cancelAnimationFrame(frame);actions=[];
   const [left,right]=({home,status,gear,items,skills,pet,sluice})[page]();
   dialog.innerHTML='<div class="leaves spread-'+page+'"><div class="leaf">'+left+'</div><div class="leaf">'+right+'</div>'+
    button('×',()=>dialog.close(),'round exit')+'<div role="status" class="feedback"></div></div>';
   find('.exit').setAttribute('aria-label','閉じる');
   find('.title .round')?.setAttribute('aria-label','戻る');
   if(old&&(direction||previous!==page)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    turnSpread(old,find('.leaves'),direction||(page==='home'||previous==='items'&&page==='gear'?-1:1))
   }
   previous=page;
   const canvas=find('.leaves:not(.outgoing) canvas');
   if(!canvas)return;
   if(page==='gear'){
    const {key}=TravelGear.gear(p,sail,tab,shop);
    const look={...p,[key]:index};
    const ctx=canvas.getContext('2d');
    ctx.translate(230,390);ctx.scale(.53,.53);
    o.preview(ctx);
    return
   }
   function loop(draw){
    if(!draw||!canvas.isConnected)return;
    let start,last=-Infinity;
    function play(now){
     if(!canvas.isConnected||canvas.closest('.outgoing'))return;
     start??=now;
     if(now-last>=32){draw((now-start)/1000);last=now}
     frame=requestAnimationFrame(play)
    }
    if(canvas.isConnected)frame=requestAnimationFrame(play)
   }
   if(page==='pet'){
    const c=canvas.getContext('2d');c.scale(3,3);
    if(tab){
     const evolved=CloudDragon.swift(p)||tab===2;
     const celebrate=evolving&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
     evolving=false;
     image(asset(evolved?'art/cloud-swift.webp':'art/cloud-dragon.webp')).then(img=>loop(t=>{
      c.clearRect(0,0,160,100);
      c.save();c.translate(80,49+4*Math.sin(t*3));
      if(celebrate&&t<1.4)CloudDragon.bloom(c,t);
      CloudDragon.sprite(c,img,evolved,tab!==2&&(!p.cloudDragon||p.cloudRest),88);c.restore()
     })).catch(()=>canvas.replaceWith('雲竜'));
     return
    }
    loop(t=>{c.clearRect(0,0,160,100);drawTownCat(c,{x:85,dir:1},t,90)})
   }else{
    canvas.classList.add('loadingDemo');
    (sail?breakerPreview(canvas,p):preview(canvas,index,p.rank)).then(draw=>{
     canvas.classList.remove('loadingDemo');loop(draw)
    }).catch(err=>{
     console.warn(err);canvas.replaceWith('プレビューを読み込めませんでした')
    })
   }
  }
  document.body.append(dialog);render();
  const art=['pages.webp'];
  if(find('.token'))art.push('tokens.webp');
  reveal(dialog,art.map(name=>image(asset('art/'+name+'?v=3'))));
  return dialog
 }
 // Keep the spread covered until its first visible images have decoded.
 // A missing asset must never trap a player behind the cover.
 function reveal(dialog,assets){
  const spread=dialog.firstElementChild;
  dialog.classList.add('bookOpening');
  spread.inert=true;
  dialog.showModal();
  let timer;
  const cutoff=new Promise(resolve=>{timer=setTimeout(resolve,3000)});
  const ready=Promise.allSettled([...assets,...Array.from(dialog.querySelectorAll('img'),img=>img.decode())]);
  Promise.race([ready,cutoff]).then(()=>{
   clearTimeout(timer);
   if(!dialog.open)return;
   spread.inert=false;
   dialog.classList.remove('bookOpening');
   dialog.classList.add('bookReady')
  })
 }
 // Share the combat painters but never advance battle state or consume ink.
 const cache=new Map();
 let scheduled=false;
 function warm(){
  if(scheduled||navigator.connection?.saveData)return;
  scheduled=true;
  const preload=()=>Promise.allSettled([
   asset('art/pages.webp?v=3'),asset('art/tokens.webp?v=3'),asset(campaign+'portrait_0.webp')
  ].map(src=>image(src,'low')));
  if(window.requestIdleCallback)window.requestIdleCallback(preload,{timeout:1500});
  else setTimeout(preload,300)
 }
 function image(url,priority='auto'){
  if(!cache.has(url)){
   const img=new Image();img.fetchPriority=priority;img.src=url;
   cache.set(url,img.decode().then(()=>img).catch(err=>{cache.delete(url);throw err}))
  }
  return cache.get(url)
 }
 async function breakerPreview(canvas,p){
  const [bg,frog,hurt,...parts]=await Promise.all(['field-forest.webp','enemy-frog.svg','enemy-hurt.webp',
   'sail-rig.webp','sail-limbs-fast.webp','sail-grip-fast.webp'].map(n=>image(asset('art/'+n))));
  const g=canvas.getContext('2d'),m=SailBreaker,y=460;
  g.scale(.76,.76);
  const enemy={kind:'frog',x:590,z:y,r:24};
  let s,impact;
  return elapsed=>{
   const t=elapsed%(m.duration+.65);
   if(!s||t<s.time){s=m.cast({x:258,z:y,dir:1},1);impact=-10}
   m.advance(s,t-s.time,[enemy],()=>true,e=>{impact=t;EnemyReaction.strike(e,1,true,1,0,true)});
   g.drawImage(bg,0,0,1011,569);
   m.paint(g,t,s.x,y,1);
   drawSail(g,...parts,s.x,y,.53,1,t,0,true,false,t,0,false,SailSkin,false,p,m.pose);
   const x=enemy.x+Math.min(120,Math.max(0,t-impact)*460)*(impact<0?0:1);
   enemy.hit=Math.max(0,(enemy.hitDuration||0)-(t-impact));
   g.save();g.translate(x,y);
   if(!EnemyReaction.draw(g,enemy,hurt,130))g.drawImage(frog,-76,-130,152,130);
   g.restore();
   if(enemy.hit)EnemyReaction.glint(g,enemy,x,y,130)
  }
 }
 async function preview(canvas,id,rank){
  const file={'雨':'ame','山':'yama'}[id];
  const [bg,cut,ash,sword,frog,hurt,art]=await Promise.all([
   'field-forest.webp','otsu-cut.webp','ash-slash.webp',null,'enemy-frog.svg','enemy-hurt.webp'
  ].map(name=>image(name?asset('art/'+name):weapon(rank))).concat(file?[image(asset('art/'+file+'.webp'))]:[]));
  if(!canvas.isConnected||canvas.closest('.outgoing'))return;
  const field=document.createElement('canvas');field.width=1280;field.height=720;
  field.getContext('2d').drawImage(bg,0,0,1280,720);
  const c=canvas.getContext('2d');c.scale(.6,.6);
  const {drawAshSlash,ashCombos}=createAshSlash({equipped:()=>weapons[rank],style:()=>({light:'#fff',color:'#5cf'})});
  const pose=(x,y,d,k=0,u=0,end=0)=>{
   const seq=ashCombos[k+1];
   drawAshSlash(c,ash,sword,{combo:k+1,meleeDir:d,melee:seq.duration-seq.hit*u-Math.max(0,end)},x,y,.48)
  };
  const y=462,x=762,peaks=Yama.peaks(640,1);
  const moves={
   風:[Kaze,Kaze.hits,t=>Kaze.paint(c,t,340,y,1,x,y,pose)],
   塵:[Chiri,Chiri.hits,t=>Chiri.paint(c,t,360,y,1,520,sword,(base,u)=>pose(base,0,1,0,u))],
   閃:[Sen,[Sen.hitAt(x,1)],t=>Sen.paint(c,t,1,y,v=>pose(v,60,1,1,1))],
   雨:[Ame,Ame.hits,t=>{pose(330,y,1,0,1);Ame.paint(c,t,art,{x:385,y:y-128},[{x,y}])}],
   山:[Yama,[peaks[2].at],t=>{pose(370,y,1,2,Math.min(1,t));Yama.paint(c,t,peaks,y,art)}]
  };
  const [skill,hits,paint]=moves[id]||[{duration:otsuDuration},id==='回'?kaiHits:[otsuHits[2]]];
  const scene=paint?{duration:skill.duration,name:id,dark:.38,paint:(g,t)=>paint(t)}:null;
  if(id==='風')scene.behind=(g,t)=>{scene.dark=Kaze.dark(t);Kaze.vortex(g,t,x,y,false)};
  const e={kind:'frog'};let previous=-1;
  return elapsed=>{
   const t=elapsed%(skill.duration+.45),i=hits.findLastIndex(at=>t>=at);
   if(i>=0&&i!==previous)EnemyReaction.strike(e,1,i===hits.length-1,1,0,false,id==='塵');
   previous=i;
   e.hit=i<0?0:Math.max(0,e.hitDuration-(t-hits[i]));
   const lift=id==='風'?Kaze.lift(t,242):0;
   const actors=()=>{
    c.save();c.translate(x,y-lift);
    if(!EnemyReaction.draw(c,e,hurt,145))c.drawImage(frog,-85,-145,170,145);
    c.restore()
   };
   if(t>=skill.duration){c.drawImage(field,0,0);pose(370,y,1);actors();return}
   paintOtsu(c,field,cut,pose,640,320,t,id==='回',actors,scene);
   if(e.hit)EnemyReaction.glint(c,e,x,y-lift,145)
  }
 }
 return {open,weapon,reveal,warm}
})();
