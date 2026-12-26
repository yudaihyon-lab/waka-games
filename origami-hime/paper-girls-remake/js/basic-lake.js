// Coordinates are in the painted lake's native pixels. IDs are local to this board.
const BasicLake=(()=>{
 const spots=[
  [973,321],
  [397,141,'mp',2],[566,76,'風',8],[774,110,'hp'],[974,79,'回',8],[1175,110,'atk'],[1378,69,'def'],[1547,146,'atk',2],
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
 // The original 0–30 IDs never move. Side maps each own a fixed block of 30.
 const pages=[
  {title:'月の基本盤',art:'basic-lake',base:0},
  {title:'知　星の図書館',art:'moon-wisdom',base:31,from:10,entry:17,
   skills:{12:'雨'},focus:['spirit','mp'],
   points:[
    [370,152],[600,99],[814,150],[1128,150],[1342,99],[1572,152],
    [264,280],[530,263],[766,315],[1176,315],[1412,263],[1678,280],
    [382,417],[637,423],[867,457],[1075,457],[1305,423],[1560,417],
    [264,562],[528,576],[757,609],[1185,609],[1414,576],[1678,562],
    [395,698],[624,728],[909,696],[1033,696],[1318,728],[1547,698]],
   paths:[[17,11,5,4,3,9,10,11],[17,16,10],[16,15,9],[15,14,8,2,3],[2,1,0,6,7,8],[7,13,12,6],[13,14,20,19,13],[12,18,24,25,19,18],[25,26,20],[26,27,21,15],[21,22,16],[27,28,29,23,17],[28,22,23]]},
  {title:'力　紅葉の鳥居',art:'moon-power',base:61,from:15,entry:12,
   skills:{9:'塵',23:'閃'},focus:['atk','atk'],
   points:[
    [300,125],[550,192],[794,96],[1115,179],[1410,86],[1630,184],
    [390,282],[611,355],[870,254],[1155,336],[1373,245],[1750,323],
    [236,417],[481,451],[795,408],[1004,485],[1304,416],[1554,398],
    [354,565],[603,582],[850,563],[1115,620],[1421,545],[1712,549],
    [227,710],[495,723],[726,694],[971,729],[1292,716],[1580,710]],
   paths:[[12,6,0,1,2,8,7,6],[1,7,13,12,18,24,25,19,13],[19,20,14,8,3,4,10,9,8],[13,14,15,9],[25,26,20,27,21,15],[21,28,22,16,9],[16,17,10,5,11,17],[28,29,23,17],[22,23]]},
  {title:'守　氷晶の城',art:'moon-guard',base:91,from:19,entry:2,
   skills:{27:'山'},focus:['def','hp'],
   points:[
    [238,116],[563,170],[971,110],[1379,170],[1704,116],[971,256],
    [357,280],[650,309],[802,220],[1140,220],[1292,309],[1585,280],
    [207,428],[512,405],[806,423],[1136,423],[1430,405],[1735,428],
    [348,577],[652,537],[971,545],[1290,537],[1594,577],[971,392],
    [496,707],[736,692],[853,615],[971,733],[1089,615],[1446,707]],
   paths:[[2,8,1,0,6,7,8,5,2],[2,9,3,4,11,10,9,5,23,20],[6,12,18,13,7,14,23,15,10,16,22,17,11],[18,24,25,19,13],[19,14,20,15,21,16],[22,29,21,28,27,26,19],[28,20,26],[25,27]]}
 ];
 const pageAt=id=>id<=30?0:1+Math.floor((id-31)/30);
 const skills=[2,4];
 for(const page of pages.slice(1)){
  const {base,points,entry,from,focus}=page;
  points.forEach(([x,y],i)=>{
   const glyph=page.skills[i],key=glyph||[...focus,'hp',...focus,'atk','def','mp','spirit'][i%9];
   const cost=glyph?8:i===entry?1:i%7===0?3:i%3===0?2:1;
   spots[base+i]=[x,y,key,cost];links[base+i]=[];
   if(glyph)skills.push(base+i)
  });
  function connect(a,b){links[a].push(b);links[b].push(a)}
  connect(from,base+entry);
  for(const path of page.paths)for(let i=1;i<path.length;i++)connect(base+path[i-1],base+path[i])
 }
 // Layered threads and bezels share the node coordinates, including under zoom.
 function threads(page,state,path){
  let lines='';
  const {base,entry,from}=page;
  for(let a=base;a<base+30;a++)for(const b of links[a]){
   if(b<=a)continue;
   const [x,y]=spots[a],[u,v]=spots[b];
   const i=path.indexOf(a),goal=i>=0&&path.includes(b)&&Math.abs(path.indexOf(b)-i)===1;
   const cls=goal?'route':state.owned.includes(a)&&state.owned.includes(b)?'open':'';
   const bend=((a+b)%2?1:-1)*Math.min(32,Math.hypot(u-x,v-y)*.12);
   const d='M'+x+' '+y+' Q'+((x+u)/2+bend)+' '+((y+v)/2-bend)+' '+u+' '+v;
   lines+='<g class="'+cls+'"><path d="'+d+'"/><path d="'+d+'"/></g>'
  }
  const [x,y]=spots[base+entry];
  const label=state.owned.includes(from)?'入口':'月から';
  return '<g class="threads">'+lines+'</g><text class="entryLabel" x="'+x+'" y="'+(y-62)+'">'+label+'</text>'
 }
 function reward(id,types){
  if(!id)return {label:'月の起点',cost:0};
  const [,,key,cost=1]=spots[id];
  if(skills.includes(id))return {label:glyphMoves.find(m=>m.id===key).name,icon:key,glyph:key,cost};
  const [icon,name,value]=types[key],amount=value*cost;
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
 function paint(state,selected,path,reward,symbol,adjacent){
  const n=pageAt(selected),page=pages[n];
  const nodes=spots.slice(page.base,page.base+(n?30:31)).map(([x,y],i)=>{
   const id=page.base+i;
   const item=reward(id),r=n?(item.glyph?56:44):id?37:74;
   const status=state.owned.includes(id)?'lit':adjacent(state,id)?'near':'';
   const active=selected===id,goal=path.includes(id);
   const color=item.glyph?'#ffe1a1':item.cost>1?'#d3bdff':'#e9faff';
   return '<g data-node="'+id+'" tabindex="0" role="button" aria-label="'+item.label+'" class="'+status+(item.glyph?' glyph':'')+'" transform="translate('+x+' '+y+')">'+
    '<circle r="'+(r+24)+'" fill="transparent"/><circle class="orb" r="'+r+'"/>'+
    (n?'<circle class="rim" r="'+(r+6)+'"/><path class="facet" d="M0 -'+(r+17)+'l8 11 -8 11 -8 -11Z"/>':'')+
    (goal?'<circle class="goal" r="'+(r+12)+'"/>':'')+
    (active?'<circle class="pick" r="'+(r+18)+'"/>':'')+
    (id?'<g transform="scale(2)" style="color:'+color+'">'+symbol(id,item)+'</g>':'')+
    '</g>'
  }).join('');
  const roads=n?threads(page,state,path):'';
  const doors=n?'':gates.map(([label,x,y],i)=>'<g data-gate="'+i+'" tabindex="0" role="button" transform="translate('+x+' '+y+')"><rect x="-95" y="-110" width="190" height="230" fill="transparent"/><rect x="-64" y="65" width="128" height="62" rx="31" fill="#061427ec" stroke="#e2f5ff" stroke-width="3"/><text y="112" font-size="46">'+label+'</text></g>').join('');
  return '<svg class="'+page.art+'" viewBox="0 0 1942 809" preserveAspectRatio="none">'+roads+nodes+doors+'</svg>'
 }
 return {spots,links,gates,pages,pageAt,skills,reward,budget,route,paint}
})();
