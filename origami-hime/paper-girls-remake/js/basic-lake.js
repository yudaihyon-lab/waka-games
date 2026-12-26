// Coordinates are in the painted lake's native pixels. IDs are local to this board.
const BasicLake=(()=>{
 const spots=[
  [973,321],
  [397,141,'mp',2],[566,76,'spirit'],[774,110,'hp'],[974,79,'回',8],[1175,110,'atk'],[1378,69,'def'],[1547,146,'atk',2],
  [645,218,'spirit',2],[1300,218,'hp',2],
  [321,278,'spirit',3],[500,318,'mp'],[778,300,'mp'],[1168,299,'atk'],[1439,319,'spirit'],[1613,279,'atk',3],
  [372,432,'hp'],[645,415,'def'],[816,445,'hp'],[971,495,'def'],[1132,445,'def'],[1300,415,'mp'],
  [366,581,'def',2],[533,530,'spirit'],[723,579,'hp',2],[1225,579,'def',2],[1410,530,'atk'],[1586,582,'mp',2],
  [574,677,'hp',3],[1365,677,'def',3],[1570,431,'hp']
 ];
 // The two low forks meet immediately before the southern gate.
 const paths=[
  [10,1,2,3,4,5,6,7,15],[3,8,11,10],[8,12,0,13,9,5],[9,14,15],
  [11,17,12],[13,21,14],[11,16,22,23,24,18,0,20,25,26,27,30,14],
  [24,19,25],[4,0,19],[24,28],[21,26],[22,28],[25,29,27]
 ];
 const links=spots.map(()=>[]);
 for(const path of paths)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];
  links[a].push(b);links[b].push(a)
 }
 const gates=[['知',116,337,'星の図書館'],['力',1820,337,'紅葉の鳥居'],['守',972,639,'氷晶の城']];
 function reward(id,types){
  if(!id)return {label:'月の起点',cost:0};
  const [,,key,cost=1]=spots[id];
  if(key==='回')return {label:'回斬り',icon:key,glyph:key,cost};
  const [icon,name,value]=types[key],amount=value*cost;
  // Keep the wind seal traversable until its combat technique is available.
  if(id===2)return {key,icon:'風',amount,label:'風の印・精神 ＋1',cost};
  return {key,icon,amount,label:name+' ＋'+amount,cost}
 }
 function budget(level){
  let total=0,start=0;
  for(const [end,rate] of [[10,2],[30,3],[50,4],[70,5],[Infinity,6]]){

   total+=Math.min(level-start,end-start)*rate;
   if(level<=end)break;
   start=end
  }
  return total
 }
 function route(state,target){
  if(!Number.isInteger(target)||!spots[target])return [];
  const dist=spots.map(()=>Infinity),prev=[],open=new Set(spots.keys());
  for(const n of state.owned)dist[n]=0;
  while(open.size){
   let u;
   for(const n of open)if(u===undefined||dist[n]<dist[u])u=n;
   if(u===target)break;
   open.delete(u);
   for(const n of links[u]){
    const next=dist[u]+(spots[n][3]||1);
    if(next<dist[n]){dist[n]=next;prev[n]=u}
   }
  }
  const path=[];
  for(let n=target;n!=null;n=prev[n])path.unshift(n);
  return path
 }
 function paint(state,selected,path,reward,symbol){
  const nodes=spots.map(([x,y],id)=>{
   const item=reward(id),r=id?37:74;
   const status=state.owned.includes(id)?'lit':links[state.at].includes(id)?'near':'';
   const active=selected===id,goal=path.includes(id);
   const color=item.glyph?'#ffe1a1':item.cost>1?'#d3bdff':'#e9faff';
   return '<g data-node="'+id+'" tabindex="0" role="button" aria-label="'+item.label+'" class="'+status+'" transform="translate('+x+' '+y+')">'+
    '<circle r="'+(r+24)+'" fill="transparent"/><circle class="orb" r="'+r+'"/>'+
    (goal?'<circle class="goal" r="'+(r+12)+'"/>':'')+
    (active?'<circle class="pick" r="'+(r+18)+'"/>':'')+
    (id?'<g transform="scale(2)" style="color:'+color+'">'+symbol(id,item)+'</g>':'')+
    (state.at===id?'<path class="crane" transform="translate(0 '+(y<100?105:-7)+') scale(1.38)" d="M-28 -55L-3 -42L4 -58L9 -40L23 -52L32 -48L24 -47L6 -28L-10 -32Z M-3 -42L6 -28L9 -40Z"/>':'')+'</g>'
  }).join('');
  const doors=gates.map(([label,x,y],i)=>'<g data-gate="'+i+'" tabindex="0" role="button" transform="translate('+x+' '+y+')"><rect x="-95" y="-110" width="190" height="230" fill="transparent"/><rect x="-64" y="65" width="128" height="62" rx="31" fill="#061427ec" stroke="#e2f5ff" stroke-width="3"/><text y="112" font-size="46">'+label+'</text></g>').join('');
  return '<svg viewBox="0 0 1942 809" preserveAspectRatio="none">'+nodes+doors+'</svg>'
 }
 return {spots,links,gates,reward,budget,route,paint}
})();
