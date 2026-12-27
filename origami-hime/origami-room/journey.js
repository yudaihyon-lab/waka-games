// Keep the street mounted so its camera, clock and fullscreen session survive the trip.
window.Journey=(()=>{
 let field,veil,timer,home=false;
 let arrival=null;
 function go(place=null){
  if(field)return;
  arrival=place;
  key.clear();release();hallSound.walking(false);
  field=document.createElement('iframe');
  field.title='こもれびの森';
  field.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10000;opacity:0;transition:opacity .35s';
  field.src='../paper-girls-remake/arena.html?via=town&v=cloudwing4'+(debugScene?'&scene=continue':'');
  veil=document.createElement('div');
  veil.style.cssText='position:fixed;inset:0;z-index:10001;display:grid;place-content:center;background:#142820;color:#fff2cd;font:20px serif;letter-spacing:.15em;transition:opacity .35s';
  veil.textContent='こもれびの森へ…';
  document.body.append(veil,field);
  timer=setTimeout(()=>fail(field.contentWindow),45000)
 }
 function ready(w){
  if(!field||field.contentWindow!==w||!veil)return;
  clearTimeout(timer);
  field.style.opacity=1;field.focus();
  const cover=veil;veil=null;
  cover.style.opacity=0;cover.style.pointerEvents='none';
  setTimeout(()=>cover.remove(),380)
 }
 function back(w,enabled,castle=false){
  if(!field||field.contentWindow!==w)return;
  clearTimeout(timer);veil?.remove();veil=null;
  hallSound.walking(false);field.remove();field=null;
  x=2110;face=-1;speed=0;note.hidden=true;key.clear();release();
  Descent.reframe();Journal.ready();Journal.showTown();
  if(castle)bedroom()
  if(audioOn!==enabled)sound.click();
  else if(audioOn)steps.play().catch(()=>{audioOn=false;sound.textContent='音なし'})
 }
 function fail(w){
  if(!field||field.contentWindow!==w)return;
  back(w,audioOn);
  $('#note small').textContent='東の街道';
  $('#note p').textContent='森を読み込めませんでした。右へ進むと再試行できます。';
  $('#note span').textContent='閉じる';note.hidden=false
 }
 function bedroom(saved){
  home=true;read=true;Descent.leave();returnRoom();current=null;
  if(saved){
   x=clamp(saved.x,95,1890);y=clamp(saved.y??615,565,704);face=saved.face===1?1:-1;
   cam=clamp(x-W*.5,0,1984-W)
  }
  Journal.showTown()
 }
 function journal(w,label,options){
  if(field?.contentWindow!==w)return;
  Journal.field(label,{...options,done:more=>{field?.focus();options.done(more)}})
 }
 function walking(w,moving,echo){
  if(field?.contentWindow===w)hallSound.walking(moving&&audioOn&&!document.hidden,echo)
 }
 function toggleAudio(w,enabled){
  if(field?.contentWindow===w&&audioOn!==enabled)sound.click()
 }
 return {takeArrival(){const a=arrival;arrival=null;return a},store:gameStore,get moveWidth(){return cv.clientWidth},walking,toggleAudio,journal,bedroom,get home(){return home},clock:adventureTime,go,ready,back,fail,get active(){return !!field},get sound(){return audioOn},
  full(w){if(field?.contentWindow===w)$('#fullView').click()}}
})();
