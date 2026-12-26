// Global node IDs stay stable in bookmarks. Only the visible page is painted.
const MoonBoard=(()=>{
 const names=['月','星霜','月影','氷華','薄明','十六夜','白夜','朧月','暁','満月'];
 const glyphs={5:'風',6:'回',17:'塵',19:'山',43:'閃',82:'雨'};
 const gates=names.map(()=>[]),links=Array.from({length:300},()=>[]);
 function join(a,b){links[a].push(b);links[b].push(a)}
 // Each column contains five nodes from north to south.
 for(let page=0;page<10;page++){
  const base=page*30;
  for(let col=0;col<6;col++){
   for(let r=0;r<5;r++){
    const n=base+col*5+r;
    if(col<5&&(r===2||col===0||col===4||(r+col+page)%4!==0))join(n,n+5);
    if(r<4&&(col===2||col===4||col===1||col===3||((r+page+col)%3!==0)))join(n,n+1)
   }
  }
 }
 function passage(a,b,from,to,out,back){
  const u=a*30+from,v=b*30+to;
  join(u,v);gates[a].push({at:u,to:v,dir:out});gates[b].push({at:v,to:u,dir:back})
 }
 const east=(a,b)=>passage(a,b,27,2,'東','西'),north=(a,b)=>passage(a,b,10,14,'北','南');
 north(0,1);east(0,2);north(3,0);east(1,4);north(2,4);north(5,2);east(3,5);
 east(4,6);east(2,7);east(5,8);north(7,6);north(8,7);east(7,9);
 const types={
  hp:['♥','最大HP',5],mp:['滴','最大MP',3],atk:['剣','攻撃',1],def:['盾','防御',1],spirit:['✦','精神',1]
 };
 function reward(id,sail){
  const page=Math.floor(id/30),glyph=!sail&&glyphs[id];
  if(glyph)return {glyph,label:glyphMoves.find(m=>m.id===glyph).name,icon:glyph};
  const pool=sail?['hp','atk','def']:['hp','atk','mp','def','spirit'];
  const key=id%3===0&&page===2?'atk':id%3===0&&page===3?'hp':id%3===0&&page===1&&!sail?'spirit':pool[(id+page*3+Math.floor(id/5))%pool.length];
  const [icon,title,value]=types[key],amount=value*([0,29].includes(id%30)?2:1);
  return {key,amount,icon,label:id===2?'出発点':title+' ＋'+amount}
 }
 function init(p,sail=false){
  const key=sail?'sailBoard':'moonBoard';
  if(!p[key]){
   const lv=1+Math.floor((p.xp||0)/150);
   const skills=sail?[]:glyphMoves.filter(m=>m.id!=='乙'&&knowsSword(m,lv,p)).map(m=>m.id);
   p[key]={owned:[2],at:2,skills,bonus:{}}
  }
  return p[key]
 }
 function points(p,sail=false){
  const level=1+Math.floor(((sail?p.sailXp:p.xp)||0)/150);
  const state=init(p,sail);
  if(state.lake)return Math.max(0,BasicLake.budget(level)-state.owned.reduce((sum,n)=>sum+BasicLake.reward(n,types).cost,0));
  return Math.max(0,level+1-state.owned.length)
 }
 // Free travel through all acquired nodes makes every such node a BFS source.
 function route(state,target){
  if(state.lake)return BasicLake.route(state,target);
  if(!Number.isInteger(target)||!links[target])return [];
  const queue=state.owned.slice(),prev=new Map(queue.map(id=>[id,null]));
  for(const id of queue){
   if(id===target)break;
   for(const n of links[id])if(!prev.has(n)){prev.set(n,id);queue.push(n)}
  }
  if(!prev.has(target))return [];
  const path=[];
  for(let n=target;n!=null;n=prev.get(n))path.unshift(n);
  return path
 }
 function adjacent(state,id){
  const roads=state.lake?BasicLake.links:links;
  return roads[id].some(n=>state.owned.includes(n))
 }
 function advance(p,sail,id,traced=false){
  const state=init(p,sail),roads=state.lake?BasicLake.links:links;
  if(!roads[id])return false;
  const r=state.lake?BasicLake.reward(id,types):reward(id,sail);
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
  state.at=id;
  if(state.target===id)delete state.target;
  return true
 }
 function open(o,sail,preview,refresh){
  const p=o.profile,state=init(p,sail),dialog=document.createElement('dialog');
  const lake=state.lake;
  const itemAt=id=>lake?BasicLake.reward(id,types):reward(id,sail);
  const price=path=>path.slice(1).reduce((sum,n)=>sum+(itemAt(n).cost||1),0);
  dialog.className=lake?'moonBoard lake':'moonBoard';document.body.append(dialog);
  dialog.innerHTML='<header><strong></strong><button data-act="prev">‹</button><button data-act="pages"></button><button data-act="next">›</button><b></b><button data-act="home">現在地へ</button><button data-act="exit">×</button></header><section></section><footer></footer>';
  if(lake)dialog.querySelector('header').innerHTML='<strong>アッシュ　月の基本盤</strong><button data-act="info">案内</button><b></b><button data-act="home">現在地へ</button><button data-act="exit">×</button>';
  const stage=dialog.querySelector('section'),footer=dialog.querySelector('footer');
  const q=s=>dialog.querySelector(s);
  let selected=state.at,page=Math.floor(selected/30),scale=1,x=0,y=0,overlay;
  const pos=id=>{
   const col=Math.floor(id%30/5),row=id%5;
   const end=row===0||row===4;
   const cx=(end?[120,260,393,607,740,880]:[143,278,423,577,722,857])[col];
   return [cx+Math.sin(row*2+page+col)*16,62+row*70+Math.sin(col*2+page)*10]
  };
  function button(act,label,disabled=false){return '<button data-act="'+act+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
  function show(id){
   selected=id;page=Math.floor(id/30);scale=1;x=y=0;draw()
  }
  function symbol(id,item){
   const shapes={mp:'M0 -15 Q-20 7 -5 12 Q8 18 11 5 Q12 0 0 -15',atk:'M-12 12 L-7 4 -13 -1 -11 -3 -6 0 6 -13 14 -15 12 -7 0 5 4 10 2 12 -3 7 -10 15Z',def:'M-12 -10 L0 -14 12 -10 V0 Q12 9 0 15 Q-12 9 -12 0Z M-8 -7 V0 Q-8 6 0 10 V-10Z'};
   if((lake||id!==2)&&shapes[item.key])return '<path d="'+shapes[item.key]+'" fill="#eaf7ff" fill-rule="evenodd"/>';
   return '<text y="8" font-size="'+(item.glyph?30:23)+'">'+(!lake&&id===2?'☽':item.icon)+'</text>'
  }
  function draw(){
   const path=route(state,state.target),cost=price(route(state,selected));
   const own=state.owned.includes(selected),near=adjacent(state,selected),r=itemAt(selected);
   q('header b').textContent=points(p,sail)+' Pt';
   if(lake)stage.innerHTML=BasicLake.paint(state,selected,path,itemAt,symbol,adjacent);
   else drawClassic(path);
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
  function drawClassic(path){
   q('strong').textContent=(sail?'セイル':'アッシュ')+'　'+names[page]+'の盤';
   q('[data-act=pages]').textContent=(page+1)+' / 10';
   let edges='',nodes='';
   function edge(a,b,end){
    const [ax,ay]=pos(a),[bx,by]=end||pos(b);
    const i=path.indexOf(a),gold=i>=0&&Math.abs(path.indexOf(b)-i)===1&&path.includes(b);
    edges+='<line x1="'+ax+'" y1="'+ay+'" x2="'+bx+'" y2="'+by+'" class="'+(gold?'gold':state.owned.includes(a)&&state.owned.includes(b)?'lit':'')+'"/>'
   }
   for(let id=page*30;id<page*30+30;id++){
    for(const n of links[id])if(n>id&&n<page*30+30)edge(id,n);
    const [cx,cy]=pos(id),item=reward(id,sail),done=state.owned.includes(id);
    const radius=item.glyph?31:23;
    nodes+='<g role="button" tabindex="0" aria-label="'+item.label+'" data-node="'+id+'" transform="translate('+cx+' '+cy+')" class="'+(done?'lit':adjacent(state,id)?'near':'')+'">'+
     '<circle r="34" fill="transparent"/><circle class="orb" r="'+radius+'"/>'+
     (item.glyph?'<circle r="26" fill="none" stroke="#ffde9a"/>':'')+
     (id===selected||path.includes(id)?'<circle r="'+(radius+4)+'" class="'+(id===selected?'pick':'goal')+'"/>':'')+
     symbol(id,item)+
     '</g>'
   }
   for(const g of gates[page]){
    const [gx,gy]=({北:[500,31],南:[500,369],東:[952,200],西:[48,200]})[g.dir];
    edge(g.at,g.to,[gx,gy]);
    const dest=names[Math.floor(g.to/30)];
    nodes+='<g data-gate="'+g.to+'" role="button" tabindex="0" transform="translate('+gx+' '+gy+')"><rect x="-46" y="-23" width="92" height="46" rx="22" class="'+(path.includes(g.to)&&path.includes(g.at)?'goal':'portal')+'"/><text y="7" font-size="19">'+g.dir+' '+dest+'</text></g>'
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
   const {node,gate,act,dest}=el.dataset;
   if(node!=null){selected=+node;draw();return}
   if(gate!=null&&lake){
    const [name,,,place]=BasicLake.gates[gate];
    return panel(name+'の盤　・　'+place+'<br>この先は準備中です')
   }
   if(gate!=null)return show(+gate);
   if(dest!=null){dismiss();return show(+dest*30+2)}
   const id=selected,r=itemAt(id);
   switch(act){
    case 'info':return panel('水色のチェックは解放済み。どこからでも隣へ進めます。<br>白は1 Pt、紫は2〜3 Pt、金の回・風は8 Pt。<br>開いたマスは無料で移動。ピンチで拡大。<br>知・力・守の門は準備中。<br>試遊の記録は残りません。');
    case 'prev':return show(((page+9)%10)*30+2);
    case 'next':return show(((page+1)%10)*30+2);
    case 'home':return show(state.at);
    case 'exit':return dialog.close();
    case 'dismiss':return dismiss();
    case 'pages':return panel('<div class="atlas">'+names.map((n,i)=>'<button data-dest="'+i+'">'+(i+1)+'　'+n+'の盤</button>').join('')+'</div>解放済みのマスの隣から進めます。移動は無料です。');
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
   if(!lake&&start&&!fingers.size&&scale===1&&!pinch&&Math.abs(e.clientX-start.clientX)>60)show(((page+(e.clientX<start.clientX?1:9))%10)*30+2);
   if(!fingers.size)pinch=0
  };
  stage.onpointercancel=()=>{fingers.clear();pinch=0};
  stage.onclick=e=>{if(moved)e.stopPropagation()};
  dialog.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Enter'&&e.target.tagName==='g')e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
  };
  dialog.oncancel=e=>{if(overlay){e.preventDefault();if(!overlay.classList.contains("success"))dismiss()}};
  dialog.onclose=()=>{resize.disconnect();cancelAnimationFrame(pending);dialog.remove();refresh()};
  dialog.showModal();draw();resize.observe(stage)
 }
 return {init,open,points,advance,route,reward,links}
})();
