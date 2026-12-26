// Bookmarks use local node IDs on each character's illustrated board.
const MoonBoard=(()=>{
 // Sail's compass and three shipping lanes. Only dead ends cost extra,
 // so the shortest route also spends the fewest points.
 const chart=[
  [318,182],[406,182],[500,180],[500,93],[595,182],
  [224,135],[217,233],[410,66],[585,60],[690,182],
  [126,178],[300,64],[128,262],[300,288],[498,277],
  [400,251],[602,250],[694,72],[790,119],[790,224],
  [884,175],[890,267],[700,286],[402,347],[597,347],
  [499,355],[220,343],[790,350],[167,67],[852,48]
 ];
 const lanes=chart.map(()=>[]);
 for(const path of [[2,1,0,5,10,12],[5,11,7,3,8,17,18,20,21],[0,6,13,15,14,16,22,19,9,4,2],
                    [2,3],[2,14,25],[1,15,23],[4,16,24],[6,10],[18,9],[20,19],[13,26],[22,27],[5,28],[18,29]]){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i];lanes[a].push(b);lanes[b].push(a)
  }
 }
 const roadsFor=s=>s.chart?lanes:BasicLake.links;
 const types={
  hp:['♥','最大HP',5],mp:['滴','最大MP',3],atk:['剣','攻撃',1],def:['盾','防御',1],spirit:['✦','精神',1]
 };
 function reward(id,sail){
  if(sail){
   if(id===2)return {label:'出航点',cost:0};
   const key=[1,5,7,10,12,16,22,24,28].includes(id)?'atk':
    [0,3,6,13,17,19,21,23,25,29].includes(id)?'hp':'def';
   const cost=lanes[id].length===1?([12,21,25].includes(id)?3:2):1;
   const [icon,title,value]=types[key],amount=value*cost;
   return {key,amount,icon,label:title+' ＋'+amount,cost}
  }
  return BasicLake.reward(id,types)
 }
 function init(p,sail=false){
  const key=sail?'sailBoard':'moonBoard';
  if(!p[key]){
   const lv=1+Math.floor((p.xp||0)/150);
   const skills=sail?[]:glyphMoves.filter(m=>m.id!=='乙'&&knowsSword(m,lv,p)).map(m=>m.id);
   p[key]={owned:[2],at:2,skills,bonus:{}}
  }
  const state=p[key];
  if(!sail&&!state.lake){
   // Old IDs cannot be reused: e.g. 2 was the start, now it grants Wind.
   // Keep earned bonuses and skills, charging only the old one point per step.
   const old=state.owned;
   state.lake=true;
   state.owned=[0];state.at=0;delete state.target;
   state.carryCost=Math.max(0,old.length-1);
   for(const [id,prior] of [[2,5],[4,6]]){
    const r=reward(id,false);
    if(state.skills.includes(r.glyph)||old.includes(prior)){
     state.owned.push(id);state.carryCost-=r.cost
    }
   }
  }
  if(!sail&&!state.branches){
   // Skills learned on older boards already paid their cost.
   for(const id of BasicLake.skills){
    const r=reward(id,false);
    if(state.skills.includes(r.glyph)&&!state.owned.includes(id)){
     state.owned.push(id);state.carryCost=(state.carryCost||0)-r.cost
    }
   }
   state.branches=true
  }
  if(sail&&!state.chart){
   // Old pages paid one point per step. Retain their bonuses and paid balance.
   state.chart=true;
   state.spent=state.owned.length-1;
   if(state.spent)state.legacy=state.owned.filter(id=>id!==2&&lanes[id]);
   state.owned=state.owned.filter(id=>lanes[id]);
   if(!state.owned.includes(state.at))state.at=2;
   if(!lanes[state.target])delete state.target
  }
  return state
 }
 function points(p,sail=false){
  const level=1+Math.floor(((sail?p.sailXp:p.xp)||0)/150);
  const state=init(p,sail);
  if(state.chart)return Math.max(0,level-state.spent);
  const spent=state.owned.reduce((sum,n)=>sum+reward(n,false).cost,state.carryCost||0);
  return Math.max(0,BasicLake.budget(level)-spent)
 }
 // Free travel through all acquired nodes makes every such node a BFS source.
 function route(state,target){
  if(state.lake)return BasicLake.route(state,target);
  const roads=roadsFor(state);
  if(!Number.isInteger(target)||!roads[target])return [];
  const queue=state.owned.slice(),prev=new Map(queue.map(id=>[id,null]));
  for(const id of queue){
   if(id===target)break;
   for(const n of roads[id])if(!prev.has(n)){prev.set(n,id);queue.push(n)}
  }
  if(!prev.has(target))return [];
  const path=[];
  for(let n=target;n!=null;n=prev.get(n))path.unshift(n);
  return path
 }
 function adjacent(state,id){
  const roads=roadsFor(state);
  return roads[id].some(n=>state.owned.includes(n))
 }
 function advance(p,sail,id,traced=false){
  const state=init(p,sail),roads=roadsFor(state);
  if(!roads[id])return false;
  const r=reward(id,sail);
  const owned=state.owned.includes(id);
  if(owned&&(!r.glyph||state.skills.includes(r.glyph))){state.at=id;return true}
  if(!owned&&(points(p,sail)<(r.cost||1)||!adjacent(state,id)))return false;
  if(r.glyph){
   if(!state.skills.includes(r.glyph)){
    if(!traced)return false;
    p.skillSlots=skillSlots(p,1+Math.floor((p.xp||0)/150));
    state.skills.push(r.glyph);
    if(p.skillSlots.length<3)p.skillSlots.push(r.glyph)
   }
  }else state.bonus[r.key]=(state.bonus[r.key]||0)+r.amount;
  if(!owned)state.owned.push(id);
  if(state.chart&&!owned)state.spent+=r.cost;
  state.at=id;
  if(state.target===id)delete state.target;
  return true
 }
 function open(o,sail,preview,refresh){
  const p=o.profile,state=init(p,sail),dialog=document.createElement('dialog');
  const lake=state.lake;
  function itemAt(id){
   if(sail&&state.legacy?.includes(id)){
    // Previously purchased nodes keep the stat and amount shown at purchase.
    const key=['hp','atk','def'][(id+Math.floor(id/5))%3];
    const [icon,title,value]=types[key],amount=value*([0,29].includes(id)?2:1);
    return {key,amount,icon,label:title+' ＋'+amount}
   }
   return reward(id,sail)
  }
  const price=path=>path.slice(1).reduce((sum,n)=>sum+(itemAt(n).cost||1),0);
  dialog.className=sail?'moonBoard chart':'moonBoard lake';document.body.append(dialog);
  dialog.innerHTML='<header><strong>'+(sail?'セイル　星渡りの海図':'アッシュ　月の基本盤')+'</strong><button data-act="info">案内</button><b></b><button data-act="home">現在地へ</button><button data-act="exit">×</button></header><section></section><footer></footer>';
  const stage=dialog.querySelector('section'),footer=dialog.querySelector('footer');
  const q=s=>dialog.querySelector(s);
  let selected=state.at,scale=1,x=0,y=0,overlay;
  function button(act,label,disabled=false){return '<button data-act="'+act+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
  function show(id){
   selected=id;scale=1;x=y=0;draw()
  }
  function symbol(id,item){
   if(sail&&id===2)return '<path d="M0 -6V14M-7 -3H7M-15 3Q0 25 15 3M-15 9V3L-9 4M15 9V3L9 4" stroke="#fff3c5" stroke-width="3" fill="none"/><circle cy="-10" r="4" fill="none" stroke="#fff3c5" stroke-width="3"/>';
   if(sail&&item.key==='atk')return '<g transform="rotate(40)"><path d="M-2 17V-15H2V17Z M-3 -12L-13 -15Q-17 -6 -12 1L-3 -4Z M3 -12L13 -15Q17 -6 12 1L3 -4Z" fill="#edfbff"/></g>';
   const shapes={mp:'M0 -15 Q-20 7 -5 12 Q8 18 11 5 Q12 0 0 -15',atk:'M-12 12 L-7 4 -13 -1 -11 -3 -6 0 6 -13 14 -15 12 -7 0 5 4 10 2 12 -3 7 -10 15Z',def:'M-12 -10 L0 -14 12 -10 V0 Q12 9 0 15 Q-12 9 -12 0Z M-8 -7 V0 Q-8 6 0 10 V-10Z'};
   if(shapes[item.key])return '<path d="'+shapes[item.key]+'" fill="#eaf7ff" fill-rule="evenodd"/>';
   return '<text y="8" font-size="'+(item.glyph?30:23)+'">'+item.icon+'</text>'
  }
  function draw(){
   const path=route(state,state.target),cost=price(route(state,selected));
   const own=state.owned.includes(selected),near=adjacent(state,selected),r=itemAt(selected);
   q('header b').textContent=points(p,sail)+' Pt';
   if(lake){
    const page=BasicLake.pages[BasicLake.pageAt(selected)];
    q('header strong').innerHTML=page.base?button('back','‹ 月')+page.title:'アッシュ　月の基本盤';
    stage.innerHTML=BasicLake.paint(state,selected,path,itemAt,symbol,adjacent);
    for(const gate of stage.querySelectorAll('[data-gate]')){
     const dest=BasicLake.pages[+gate.dataset.gate+1];
     if(path.includes(dest.base+dest.entry))gate.classList.add('destination')
    }
   }
   else drawChart(path);
   for(const node of stage.querySelectorAll('[data-node]')){
    const orb=node.querySelector('.orb'),r=+orb.getAttribute('r');
    const lit=node.classList.contains('lit'),here=+node.dataset.node===state.at;
    const status=here?'現在地':lit?'解放済み':node.classList.contains('near')?'進めます':'未解放';
    node.setAttribute('aria-label',node.getAttribute('aria-label')+' '+status);
    if(here)node.classList.add('here');
    if(lit)node.insertAdjacentHTML('beforeend','<g class="tick" transform="translate('+r*.76+' '+r*.76+') scale('+Math.min(1.7,r/23)+')"><circle r="10"/><path d="M-5 0 L-1 4 6 -4"/></g>')
   }
   transform();
   const fee=r.cost||1,short=points(p,sail)<fee;
   const pendingSkill=own&&r.glyph&&!state.skills.includes(r.glyph);
   const action=pendingSkill?'なぞる 0 Pt':own?(selected===state.at?'現在地':'移動 0 Pt'):!near?'経路を見る':short?'Pt不足':(r.glyph&&!state.skills.includes(r.glyph)?'なぞる ':'進む ')+fee+' Pt';
   footer.innerHTML='<span>'+r.label+(r.glyph&&state.skills.includes(r.glyph)?' 習得済':'')+(own?'　解放済み':'　あと'+cost+' Pt')+'</span>'+
    (r.glyph?button('preview','技を見る'):'')+(!own?button('goal',state.target===selected?'目標解除':'目標に設定'):'')+
    button('move',action,!pendingSkill&&selected===state.at||!own&&near&&short)+
    (path.length?button('target','目標 '+price(path)+' Pt'):'')
  }
  function drawChart(path){
   let edges='',nodes='';
   function edge(a,b){
    const [ax,ay]=chart[a],[bx,by]=chart[b];
    const i=path.indexOf(a),gold=i>=0&&Math.abs(path.indexOf(b)-i)===1&&path.includes(b);
    edges+='<line x1="'+ax+'" y1="'+ay+'" x2="'+bx+'" y2="'+by+'" class="'+(gold?'gold':state.owned.includes(a)&&state.owned.includes(b)?'lit':'')+'"/>'
   }
   for(let id=0;id<chart.length;id++){
    for(const n of lanes[id])if(n>id)edge(id,n);
    const [cx,cy]=chart[id],item=itemAt(id),done=state.owned.includes(id);
    const radius=id===2?31:26;
    nodes+='<g role="button" tabindex="0" aria-label="'+item.label+'" data-node="'+id+'" transform="translate('+cx+' '+cy+')" class="'+(done?'lit':adjacent(state,id)?'near':'')+'">'+
     '<circle r="34" fill="transparent"/><circle class="orb" r="'+radius+'"/>'+
     (item.cost>1?'<circle r="31" fill="none" stroke="#ffdb89" stroke-width="2"/>' :'')+
     (id===selected||path.includes(id)?'<circle r="'+(radius+4)+'" class="'+(id===selected?'pick':'goal')+'"/>':'')+
     symbol(id,item)+
     '</g>'
   }
   stage.innerHTML='<svg viewBox="0 0 1000 400" preserveAspectRatio="none"><defs><radialGradient id="glass" cy=".18"><stop stop-color="#557398"/><stop offset="1" stop-color="#101e38"/></radialGradient></defs>'+edges+nodes+'</svg>';
  }
  function commit(id,traced){
   const hp=sail?sailStats(p).maxHp:o.actor?.maxHp,lv=1+Math.floor((p.xp||0)/150),mp=Ink.capacity(lv,p);
   const fresh=!state.owned.includes(id);
   if(!advance(p,sail,id,traced))return;
   if(o.actor){
    const a=o.actor;
    if(sail){if(a.sailHp>0)a.sailHp+=sailStats(p).maxHp-hp}
    else{
     a.maxHp=100+Math.min(60,(lv-1)*4)+(state.bonus.hp||0);
     if(a.hp>0)a.hp+=a.maxHp-hp;
     a.mp+=Ink.capacity(lv,p)-mp
    }
   }
   o.commit();draw();
   if(fresh)burst();
   if(traced)showSkill(itemAt(id),true)
  }
  // Place particles in screen space so zoom doesn't magnify the flash.
  function burst(){
   const orb=q('.here .orb');
   if(!orb||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const box=orb.getBoundingClientRect(),root=dialog.getBoundingClientRect();
   const fx=document.createElement('div');
   fx.className='moonBurst';
   fx.style.cssText='left:'+(box.left+box.width/2-root.left)+'px;top:'+(box.top+box.height/2-root.top)+'px;font-size:'+Math.min(70,box.width)+'px';
   for(let i=0;i<16;i++){
    const ray=document.createElement('i');
    ray.style.setProperty('--angle',i*22.5+'deg');
    fx.append(ray)
   }
   dialog.append(fx);setTimeout(()=>fx.remove(),700)
  }
  function dismiss(){overlay?.remove();overlay=null}
  function panel(html){
   overlay=document.createElement('article');overlay.innerHTML=html+button('dismiss','戻る');dialog.append(overlay)
  }
  function showSkill(r,learned=false){
   const message=learned?'<strong role="status">新技　<em>「'+r.glyph+'」</em>をおぼえた！</strong>':'';
   const detail=learned?(p.skillSlots.includes(r.glyph)?'戦闘技にセットしました':'手帳の「技」で戦闘にセットできます'):r.label;
   panel(message+'<canvas width="768" height="432" aria-label="'+r.label+'の実演"></canvas><span>'+detail+'</span>');
   if(learned)overlay.className='skillReveal';
   overlay.querySelector('button').focus();
   const canvas=overlay.querySelector('canvas');
   preview(canvas,r.glyph,p.rank).then(paint=>{
    if(!paint||!canvas.isConnected)return;
    const start=performance.now();
    function loop(now){
     if(!canvas.isConnected||!dialog.open)return;
     paint(Math.max(0,now-start)/1000);requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
   }).catch(()=>canvas.replaceWith('技の映像を読み込めませんでした'))
  }
  dialog.onclick=e=>{
   const el=e.target.closest('button,[data-node],[data-gate]');
   if(!el||el.disabled||overlay&&!overlay.contains(el))return;
   const {node,gate,act}=el.dataset;
   if(node!=null){selected=+node;draw();return}
   if(gate!=null&&lake){
    const page=BasicLake.pages[+gate+1];
    return show(page.base+page.entry)
   }
   const id=selected,r=itemAt(id);
   switch(act){
    case 'info':if(sail)return panel('セイルがレベルアップするごとに 1 Pt。<br>錨から出航し、解放済みのどのマスからでも進めます。<br>通常は 1 Pt、金の縁は 2〜3 Pt。<br>解放済みのマスへの移動は無料です。');
     return panel('水色のチェックは解放済み。どこからでも隣へ進めます。<br>白は1 Pt、紫は2〜3 Pt、技は8 Pt。<br>開いたマスは無料で移動。ピンチで拡大。<br>知は雨、力は塵・閃、守は山。<br>門の手前のマスから進めます。');
    case 'back':return show(BasicLake.pages[BasicLake.pageAt(selected)].from);
    case 'home':return show(state.at);
    case 'exit':return dialog.close();
    case 'dismiss':return dismiss();
    case 'goal':state.target=state.target===id?null:id;o.commit();return draw();
    case 'target':return show(state.target);
    case 'preview':return showSkill(r);
    case 'move':{
     if(!state.owned.includes(id)&&!adjacent(state,id)){
      state.target=id;o.commit();return show(route(state,id)[0])
     }
     if(r.glyph&&!state.skills.includes(r.glyph)){
      traceGlyph(r.glyph,()=>{if(dialog.open&&overlay===lesson){dismiss();commit(id,true)}},null,true,dialog);
      const lesson=q('#otsu');overlay=lesson;overlay.insertAdjacentHTML('beforeend',button('dismiss','中止'))
     }else commit(id,false);
    }
   }
  };
  const pin=document.createElement('div');
  pin.className='moonPin';
  pin.innerHTML='<svg viewBox="0 0 64 44"><path fill="#fff" d="M1 2L29 16 36 0 39 19 55 7 64 15 55 13 37 41 19 33Z"/><path fill="#91d9ff" d="M1 2L29 16 37 41 24 24ZM36 0L39 19 29 16Z"/><path fill="#3678a0" d="M19 33L24 24 37 41Z"/></svg>現在地';
  dialog.append(pin);
  function locate(){
   const orb=q('.here .orb');
   if(!orb){pin.hidden=true;return}
   const box=orb.getBoundingClientRect(),root=dialog.getBoundingClientRect(),area=stage.getBoundingClientRect();
   const cx=box.left+box.width/2,cy=box.top+box.height/2;
   pin.hidden=cx<area.left||cx>area.right||cy<area.top||cy>area.bottom;
   if(pin.hidden)return;
   // Keep the pointer on the player while sliding the label into a gap.
   const w=pin.offsetWidth,h=pin.offsetHeight;
   const others=Array.from(stage.querySelectorAll('[data-node]:not(.here) .orb,[data-gate] text'),n=>n.getBoundingClientRect());
   let best;
   for(const below of [false,true]){
    const top=below?box.bottom+7:box.top-7-h;
    for(const shift of [0,w*.34,-w*.34]){
     const left=Math.max(area.left+10,Math.min(area.right-w,cx-w/2+shift));
     const overlap=others.reduce((sum,r)=>sum+
      Math.max(0,Math.min(r.right+3,left+w)-Math.max(r.left-3,left-7))*
      Math.max(0,Math.min(r.bottom+2,top+h)-Math.max(r.top-2,top)),0);
     const score=overlap+Math.abs(shift)*.1+(top<area.top||top+h>area.bottom?10000:0);
     if(!best||score<best.score)best={score,left,top,below}
    }
   }
   pin.classList.toggle('below',best.below);
   pin.style.setProperty('--tip',Math.max(8,Math.min(w-8,cx-best.left))+'px');
   pin.style.left=best.left-root.left+w/2+'px';
   pin.style.top=best.top-root.top+(best.below?0:h)+'px'
  }
  let pending;
  function transform(){
   const w=stage.clientWidth*(scale-1)/2,h=stage.clientHeight*(scale-1)/2;
   x=Math.max(-w,Math.min(w,x));y=Math.max(-h,Math.min(h,y));
   stage.firstChild.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
   cancelAnimationFrame(pending);pending=requestAnimationFrame(locate)
  }
  const resize=new ResizeObserver(transform);
  const fingers=new Map();
  let start,pinch,moved=false;
  const span=()=>{const [a,b]=fingers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  stage.onpointerdown=e=>{
   fingers.set(e.pointerId,e);e.target.setPointerCapture(e.pointerId);
   if(fingers.size===1){start=e;moved=false}
   if(fingers.size===2){pinch=span()/scale;moved=true}
  };
  stage.onpointermove=e=>{
   const old=fingers.get(e.pointerId);if(!old)return;
   fingers.set(e.pointerId,e);
   if(fingers.size===2)scale=Math.max(1,Math.min(2.8,span()/Math.max(1,pinch)));
   else if(scale>1){x+=e.clientX-old.clientX;y+=e.clientY-old.clientY}
   if(Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>10)moved=true;
   transform()
  };
  stage.onpointerup=e=>{
   fingers.delete(e.pointerId);
   if(!fingers.size)pinch=0
  };
  stage.onpointercancel=()=>{fingers.clear();pinch=0};
  stage.onclick=e=>{if(moved)e.stopPropagation()};
  dialog.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Enter'&&e.target.tagName==='g')e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
  };
  dialog.oncancel=e=>{if(overlay){e.preventDefault();if(!overlay.classList.contains("success"))dismiss()}};
  dialog.onclose=()=>{o.boardMusic?.(false);resize.disconnect();cancelAnimationFrame(pending);dialog.remove();refresh()};
  dialog.showModal();draw();resize.observe(stage);o.boardMusic?.(true)
 }
 return {init,open,points,advance,route,reward}
})();
