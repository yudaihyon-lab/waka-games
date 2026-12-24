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
 let loaded;
 let active=true,playing=false,timer,index=-1,turning=false;
 function finish(saved=false){
  if(!active)return;
  clearTimeout(timer);PalaceShow.stop();
  if(saved)document.getElementById('resumeTown').click();
  Journal.hideResume();key.clear();release();
  active=false;main.inert=false;root.style.opacity='0';root.inert=true;
  setTimeout(()=>root.remove(),700)
 }
 const descriptions=['光と水と花の魔法を披露する姫たちを見つめるアッシュ','手のひらの小さな折り鶴に目を落とすアッシュ','部屋で折り紙を繰り返し、うつむくアッシュ','紙のうさぎを受け取って、涙を浮かべたまま笑う女の子'];
 const film=document.createElement('div');
 film.id='prologue';
 film.innerHTML='<canvas class="plate" role="img"></canvas><p>紙を折ったら、月まで行ける。</p><button class="skip">スキップ</button><button class="turn">次へ　›</button>';
 const plate=film.firstChild,turn=film.lastChild;
 function show(){
  if(!active)return;
  index++;turning=false;
  if(index===4){
   plate.hidden=true;film.classList.add('moonLine');turn.textContent='月見城へ　›'
  }else{
   plate.setAttribute('aria-label',descriptions[index]);
   plate.width=clamp(Math.round(innerWidth/innerHeight*792),1408,1950);plate.height=792;
   plate.style.width='min(100vw,'+(plate.width/7.92)+'dvh)';plate.style.height='auto';PalaceShow.play(plate,index,next);
   plate.classList.add('lit')
  }
  if(index===4)timer=setTimeout(next,4400)
 }
 function next(){
  if(!active||turning||index<0)return;
  clearTimeout(timer);PalaceShow.stop();
  if(index===4){finish();return}
  turning=true;plate.classList.remove('lit');timer=setTimeout(show,520)
 }
 film.onclick=e=>{if(e.target.closest('.skip'))finish();else next()};
 async function begin(saved){
  if(!active||playing||start.disabled)return;
  playing=true;cover.inert=true;
  if(!saved)PalaceShow.prime();
  const el=document.documentElement;
  if(!document.fullscreenElement&&!document.webkitFullscreenElement){
   try{
    const request=el.requestFullscreen||el.webkitRequestFullscreen;
    if(request)await request.call(el,{navigationUI:'hide'})
   }catch{ /* Browsers may decline fullscreen. Keep the story playable. */ }
  }
  if(saved){finish(true);return}
  root.append(film);turn.focus({preventScroll:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced)film.classList.add('flare');
  timer=setTimeout(async()=>{
   if(!active)return;
   if(await loaded)show();else finish()
  },reduced?350:1850)
 }
 function input(e){
  if(e.repeat||!['Space','Enter','Escape'].includes(e.code))return;
  if(playing){e.preventDefault();if(e.code==='Escape')finish();else next()}
  else if(e.code!=='Escape'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();(resume.hidden?start:resume).click()}
 }
 function ready(){
  loaded=PalaceShow.load().then(()=>true,e=>{console.error(e);return false});
  resume.hidden=document.getElementById('resumeTown').hidden;
  start.textContent=resume.hidden?'物語をはじめる':'冒頭から';
  start.disabled=false;
  resume.onclick=()=>begin(true);start.onclick=()=>begin(false)
 }
 function error(){
  start.disabled=false;start.textContent='再読み込み';start.onclick=()=>location.reload()
 }
 return {get active(){return active},input,ready,error}
})();
