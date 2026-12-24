const Opening=(()=>{
 const root=document.getElementById('opening'),start=document.getElementById('startStory'),resume=document.getElementById('continueStory');
 if(location.hash==='#east'){root.remove();return {active:false,ready(){},error(){}}}
 const main=document.querySelector('main');
 main.inert=true;
 const dust=root.querySelector('.dust');
 for(let i=0;i<39;i++){
  const mote=document.createElement('i'),size=1+i%3;
  mote.style.cssText='left:'+(i*37%99)+'%;top:'+(12+i*61%88)+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+i*.73+'s;animation-duration:'+(5+i%7)+'s';
  dust.append(mote)
 }
 let active=true;
 function begin(saved){
  if(!active||start.disabled)return;
  if(saved)document.getElementById('resumeTown').click();
  Journal.hideResume();
  key.clear();release();
  active=false;main.inert=false;root.style.opacity='0';root.inert=true;
  setTimeout(()=>root.remove(),700)
 }
 function ready(){
  resume.hidden=document.getElementById('resumeTown').hidden;
  start.textContent=resume.hidden?'物語をはじめる':'冒頭から';
  start.disabled=false;
  resume.onclick=()=>begin(true);start.onclick=()=>begin(false)
 }
 function error(){
  start.disabled=false;start.textContent='再読み込み';start.onclick=()=>location.reload()
 }
 return {get active(){return active},ready,error}
})();

