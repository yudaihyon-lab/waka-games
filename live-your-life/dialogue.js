// Shared story dialogue. The scene controls timing and supplies the speaker.
function createDialogue(parent){
 const box=document.createElement('section')
 box.id='subtitle'
 box.hidden=true
 box.setAttribute('aria-live','polite')
 box.innerHTML='<div class="portrait"><img alt=""></div><div class="speech"><strong></strong><span></span></div>'
 parent.append(box)
 const image=box.querySelector('img'),label=box.querySelector('strong'),line=box.querySelector('span')
 return function say(speaker,text){
  box.hidden=!text
  if(!text)return
  if(image.getAttribute('src')!==speaker.art)image.src=speaker.art
  image.style.cssText=speaker.crop||''
  label.textContent=speaker.name||''
  line.textContent=text
 }
}
