const displayDoc=window.frameElement?.id==="game"?parent.document:document;
const Opening=(()=>{
 const root=document.getElementById('opening'),start=document.getElementById('startStory'),resume=document.getElementById('continueStory');
 if(location.hash==='#east'){root.remove();return {active:false,ready(){},error(){}}}
 const main=document.querySelector('main'),cover=root.querySelector('.cover');
 main.inert=true;
 const dust=root.querySelector('.dust');
 for(let i=0;i<39;i++){
  const mote=document.createElement('i'),size=1+i%3;
  mote.style.cssText='left:'+(i*37%99)+'%;top:'+(12+i*61%88)+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+i*.73+'s;animation-duration:'+(5+i%7)+'s';
  dust.append(mote)
 }
 let active=true,playing=false,stopFilm;
 function finish(saved=false){
  if(!active)return;
  stopFilm?.();stopFilm=null;
  if(!saved)AshAct.prepareFaces();
  if(!saved&&!debugScene)Journal.setOtsu(false);
  if(saved)document.getElementById('resumeTown').click();
  Journal.hideResume();key.clear();release();
  active=false;main.inert=false;root.style.opacity='0';root.inert=true;
  setTimeout(()=>root.remove(),700)
 }
 function begin(saved,offset=0){
  if(!active||playing)return;
  playing=true;cover.inert=true;
  const el=displayDoc.documentElement;
  if(!debugScene&&!displayDoc.fullscreenElement&&!displayDoc.webkitFullscreenElement){
   try{(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el)?.catch(()=>{})}catch{}
  }
  if(saved){finish(true);return}
  const film=document.createElement('div');
  film.id='prologue';
  film.innerHTML='<canvas width="1280" height="720" role="img" aria-label="月の一族とアッシュの旅立ち"></canvas><span class="status" role="status">読み込み中…</span><button class="skip">スキップ</button>';
  root.append(film);
  const status=film.querySelector('.status');
  film.querySelector('.skip').onclick=()=>finish();
  stopFilm=playMorningFlight(film.querySelector('canvas'),'op-flight/',offset,
   ()=>status.remove(),()=>finish(),err=>{
    console.error(err);status.textContent='映像を読み込めませんでした。スキップで本編へ進めます。'
   })
 }
 function input(e){
  if(e.repeat||!['Space','Enter','Escape'].includes(e.code))return;
  if(playing){
   if(e.code==='Escape'){e.preventDefault();finish()}
   return
  }
  if(e.code!=='Escape'&&document.activeElement.tagName!=='BUTTON'){
   e.preventDefault();(resume.hidden?start:resume).click()
  }
 }
 function ready(){
  if(debugScene){
   if(/^film[0-3]$/.test(debugScene)){
    begin(false,[0,27,68,94][Number(debugScene[4])]);return
   }
   finish();
   if(debugScene==='hall')enterHall();
   if(debugScene==='east')East.enter();
   if(debugScene==='forestEntry')East.resumeTown({x:2090,hour:10});
   if(debugScene==='street')East.resumeTown({x:774,hour:10});
   return
  }
  resume.hidden=document.getElementById('resumeTown').hidden;
  start.textContent=resume.hidden?'物語をはじめる':'冒頭から';
  start.disabled=false;
  const cloud=document.getElementById('cloudStart');
  cloud.hidden=false;
  cloud.onclick=()=>CloudBookmark.show(()=>{Journal.ready();begin(true)});
  resume.onclick=()=>begin(true);start.onclick=()=>begin(false)
 }
 function error(){
  start.disabled=false;start.textContent='再読み込み';start.onclick=()=>location.reload()
 }
 return {get active(){return active},input,ready,error}
})();
