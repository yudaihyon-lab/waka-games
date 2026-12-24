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
 film.innerHTML='<canvas class="plate" role="img"></canvas><p>「うん。私が、届けるよ」</p><button class="skip">スキップ</button><button class="turn">次へ　›</button>';
 const plate=film.firstChild,turn=film.lastChild;
 // Cues follow the animation clock, including pauses when the tab is hidden.
 const captions=[
  [[1,'月見城では、姫はみんな、ひとつずつ魔法を持っている。'],
   [4.3,'私の手の中で、紙が汗を吸っていく。'],
   [7.5,'炎の姫が、広間の真ん中へ歩いていく。'],
   [10.4,'小さな火が、指先でふくらんで……'],
   [14,'一瞬で、広間が真昼みたいに明るくなった。'],
   [18,'……私も、あんなふうにできたら。'],
   [21.7,'水が踊り、花がひらく。'],
   [25,'「次は、アッシュ姫」']],
  [[.2,'飛んで。お願い。'],[5.2,'……紙の音だけが、広間に響いた。']],
  [[.2,'もう一羽。今度こそ。'],[3,'……私の手、折り目をつけることしかできない。']],
  [[.1,'「お月さまのうさぎ、ひとりで、さみしくないかな」'],
   [2.55,'「じゃあ、友だちを折ってあげよう。ほら」'],
   [5.4,'「ほんとに？　月まで届けてくれる？」']]
 ];
 const subtitle=document.createElement('div');
 subtitle.className='subtitle';subtitle.setAttribute('aria-live','polite');
 film.append(subtitle);
 function caption(t){
  let line='';
  for(const [at,text] of captions[index])if(t>=at)line=text;
  if(subtitle.textContent!==line)subtitle.textContent=line
 }
 function show(){
  if(!active)return;
  index++;turning=false;
  if(index===4){
   plate.hidden=true;film.classList.add('moonLine');turn.textContent='月見城へ　›'
  }else{
   plate.setAttribute('aria-label',descriptions[index]);
   const logicalWidth=clamp(Math.round(innerWidth/innerHeight*792),1408,1950);
   plate.style.width='min(100vw,'+(logicalWidth/7.92)+'dvh)';plate.style.height='auto';PalaceShow.play(plate,index,next,caption,logicalWidth);
   plate.classList.add('lit')
  }
  if(index===4)timer=setTimeout(next,4400)
 }
 function next(){
  if(!active||turning||index<0)return;
  clearTimeout(timer);PalaceShow.stop();
  if(index===4){finish();return}
  subtitle.textContent='';turning=true;plate.classList.remove('lit');timer=setTimeout(show,520)
 }
 film.onclick=e=>{if(e.target.closest('.skip'))finish();else next()};
 async function begin(saved){
  if(!active||playing||start.disabled)return;
  playing=true;cover.inert=true;
  if(!saved){
   PalaceShow.prime();
   const still=new Image();still.src='promise.webp'
  }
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
  if(debugScene){
   if(/^film[0-3]$/.test(debugScene)){
    index=Number(debugScene[4])-1;playing=true;cover.inert=true;
    root.append(film);PalaceShow.load().then(()=>{if(active&&!turning)show()}).catch(error);
    return
   }
   finish();
   if(debugScene==='hall')enterHall();
   if(debugScene==='east')East.enter();
   if(debugScene==='forestEntry')East.resumeTown({x:2090,hour:10});
   if(debugScene==='street')East.resumeTown({x:774,hour:10});
   return
  }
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
