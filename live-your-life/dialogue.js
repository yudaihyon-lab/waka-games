// Shared story dialogue. The scene controls timing and supplies the speaker.
function createDialogue(parent){
 const box=document.createElement('section')
 box.id='subtitle'
 box.hidden=true
 box.setAttribute('aria-live','polite')
 box.innerHTML='<div class="portrait"><img alt=""></div><div class="speech"><strong></strong><span></span></div>'
 parent.append(box)
 const image=box.querySelector('img'),label=box.querySelector('strong'),line=box.querySelector('span')
 let advance=false
 // Only a press that began on this line may dismiss it.
 let press=null
 box.onpointerdown=e=>{
  if(e.isPrimary&&e.button===0)press={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 box.onpointercancel=()=>{press=null}
 box.onpointerup=e=>{
  if(press?.id!==e.pointerId)return
  if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<14)advance=true
  press=null
 }
 say.consume=()=>{
  if(!advance)return false
  // Let the caller replace the line without blanking the dialogue layer.
  advance=false
  return true
 }
 function say(speaker,text){
  press=null;advance=false
  if(!text){box.hidden=true;return}
  if(box.hidden)box.hidden=false
  if(image.getAttribute('src')!==speaker.art)image.src=speaker.art
  if(image.dataset.crop!==(speaker.crop||'')){
   image.style.cssText=speaker.crop||''
   image.dataset.crop=speaker.crop||''
  }
  if(label.textContent!==(speaker.name||''))label.textContent=speaker.name||''
  line.textContent=text
 }
 return say
}
