// Global node IDs stay stable in bookmarks. Only the visible page is painted.
const MoonBoard=(()=>{
 const names=['月','星霜','月影','氷華','薄明','十六夜','白夜','朧月','暁','満月'];
 const glyphs={6:'回',17:'塵',19:'山',43:'閃',82:'雨'};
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
 function advance(p,sail,id,traced=false){
  const state=init(p,sail),roads=state.lake?BasicLake.links:links;
  if(!roads[id])return false;
  const r=state.lake?BasicLake.reward(id,types):reward(id,sail);
  if(state.owned.includes(id)){state.at=id;return true}
  if(points(p,sail)<(r.cost||1)||!roads[state.at].includes(id))return false;
  if(r.glyph){
   if(!state.skills.includes(r.glyph)){
    if(!traced)return false;
    p.skillSlots=skillSlots(p,1+Math.floor((p.xp||0)/150));
    state.skills.push(r.glyph);
    if(p.skillSlots.length<3)p.skillSlots.push(r.glyph)
   }
  }else state.bonus[r.key]=(state.bonus[r.key]||0)+r.amount;
  state.owned.push(id);state.at=id;
  if(state.target===id)delete state.target;
  return true
 }
 function open(o,sail,preview,refresh){
  const p=o.profile,state=init(p,sail),dialog=document.createElement('dialog');
  const lake=state.lake,roads=lake?BasicLake.links:links;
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
   const own=state.owned.includes(selected),near=roads[state.at].includes(selected),r=itemAt(selected);
   q('header b').textContent=points(p,sail)+' Pt';
   if(lake)stage.innerHTML=BasicLake.paint(state,selected,path,itemAt,symbol);
   else drawClassic(path);
   transform();
   const fee=r.cost||1,short=points(p,sail)<fee;
   const action=own?(selected===state.at?'現在地':'移動 0 Pt'):!near?'経路を見る':short?'Pt不足':(r.glyph&&!state.skills.includes(r.glyph)?'なぞる ':'進む ')+fee+' Pt';
   footer.innerHTML='<span>'+r.label+(r.glyph&&state.skills.includes(r.glyph)?' 習得済':'')+(own?'':'　あと'+cost+' Pt')+'</span>'+
    (r.glyph?button('preview','技を見る'):'')+(!own?button('goal',state.target===selected?'目標解除':'目標に設定'):'')+
    button('move',action,selected===state.at||!own&&near&&short)+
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
    const [cx,cy]=pos(id),item=reward(id,sail),here=id===state.at,done=state.owned.includes(id);
    const radius=item.glyph?31:23;
    nodes+='<g role="button" tabindex="0" aria-label="'+item.label+'" data-node="'+id+'" transform="translate('+cx+' '+cy+')" class="'+(done?'lit':links[state.at].includes(id)?'near':'')+'">'+
     '<circle r="34" fill="transparent"/><circle class="orb" r="'+radius+'"/>'+
     (item.glyph?'<circle r="26" fill="none" stroke="#ffde9a"/>':'')+
     (id===selected||path.includes(id)?'<circle r="'+(radius+4)+'" class="'+(id===selected?'pick':'goal')+'"/>':'')+
     symbol(id,item)+
     (here?'<path class="crane" d="M-28 -55L-3 -42L4 -58L9 -40L23 -52L32 -48L24 -47L6 -28L-10 -32Z M-3 -42L6 -28L9 -40Z"/>':'')+'</g>'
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
   if(traced)showSkill(itemAt(id),true)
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
    case 'info':return panel('中央の月から光るマスを選んで進もう。<br>白は1 Pt、紫は2〜3 Pt、金の回斬りは8 Pt。<br>開いたマスは無料で移動。ピンチで拡大。<br>風の印は精神のみ。知・力・守の門は準備中。<br>試遊の記録は残りません。');
    case 'prev':return show(((page+9)%10)*30+2);
    case 'next':return show(((page+1)%10)*30+2);
    case 'home':return show(state.at);
    case 'exit':return dialog.close();
    case 'dismiss':return dismiss();
    case 'pages':return panel('<div class="atlas">'+names.map((n,i)=>'<button data-dest="'+i+'">'+(i+1)+'　'+n+'の盤</button>').join('')+'</div>レベルごとに1 Pt。開いたマスへの移動は無料です。');
    case 'goal':state.target=state.target===id?null:id;o.commit();return draw();
    case 'target':return show(state.target);
    case 'preview':return showSkill(r);
    case 'move':{
     if(!state.owned.includes(id)&&!roads[state.at].includes(id)){
      state.target=id;o.commit();return show(route(state,id)[0])
     }
     if(r.glyph&&!state.skills.includes(r.glyph)){
      traceGlyph(r.glyph,()=>{if(dialog.open&&overlay===lesson){dismiss();commit(id,true)}},null,true,dialog);
      const lesson=q('#otsu');overlay=lesson;overlay.insertAdjacentHTML('beforeend',button('dismiss','中止'))
     }else commit(id,false);
    }
   }
  };
  function transform(){
   const w=stage.clientWidth*(scale-1)/2,h=stage.clientHeight*(scale-1)/2;
   x=Math.max(-w,Math.min(w,x));y=Math.max(-h,Math.min(h,y));
   stage.firstChild.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
  }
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
  dialog.onclose=()=>{dialog.remove();refresh()};
  dialog.showModal();draw()
 }
 return {init,open,points,advance,route,reward,links}
})();
