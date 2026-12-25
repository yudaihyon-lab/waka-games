// 霧笛の街道専用。左向きの原画から通常・構え・被弾を同じ足元に揃える。
const MistBeasts=(()=>{
 const roster={
  bellFox:{name:'鈴狐',hp:140,speed:166,reach:176,action:'roll',height:88,
   frames:[[5,15,353,331],[9,376,355,316],[22,730,337,335]]},
  moonMoth:{name:'月影蛾',hp:118,speed:108,reach:282,action:'spore',height:80,
   frames:[[367,42,333,290],[371,370,329,299],[378,746,301,291]]},
  reedCrab:{name:'笠ガニ',hp:218,speed:82,reach:94,action:'pinch',height:98,
   frames:[[711,55,358,291],[704,402,361,289],[709,723,353,334]]},
  fogLion:{name:'霧笛の獅子',hp:620,speed:116,reach:360,height:184,
   frames:[[1084,4,364,338],[1080,366,368,324],[1075,707,373,362]]}
 };
 const waves=[['bellFox','moonMoth','bellFox','moonMoth'],
  ['reedCrab','bellFox','moonMoth','bellFox','reedCrab'],['moonMoth']];
 function attack(e,distance){
  if(e.kind!=='fogLion')return roster[e.kind].action;
  if(distance<108)return 'stomp';
  return e.hp<e.max/2?'ring':'fan'
 }
 function draw(c,e,sheet,height,time){
  const spec=roster[e.kind],pose=e.hit>0?2:e.wind>0?1:0;
  const [x,y,w,h]=spec.frames[pose],scale=height/spec.frames[0][3];
  const phase=time*9+e.seed;
  c.scale(-e.dir,1);
  if(!pose){
   if(e.kind==='moonMoth')c.rotate(.09*Math.sin(phase));
   if(e.kind==='reedCrab')c.translate(3*Math.sin(phase),0);
   if(e.kind==='bellFox')c.rotate(.055*Math.sin(phase));
  }
  c.drawImage(sheet,x,y,w,h,-w*scale/2,-h*scale,w*scale,h*scale)
 }
 return {roster,wave:n=>waves[n-1].slice(),attack,draw}
})();
