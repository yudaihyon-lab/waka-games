const stage=$('section')
let start,swiped=false
stage.onpointerdown=e=>{
 swiped=false
 start=e.isPrimary?e:null
}
stage.onpointercancel=()=>start=null
stage.onpointerup=e=>{
 if(!start||start.pointerId!==e.pointerId)return
 const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
 start=null
 if(Math.abs(dx)>Math.max(42,Math.abs(dy))){
  swiped=true
  move(dx<0?1:-1)
 }
}
stage.addEventListener('click',e=>{
 if(swiped&&e.detail)e.stopPropagation()
 swiped=false
},true)

// A short drag tilts the card. A longer horizontal swipe changes cards.
let touchOrigin=null
modal.addEventListener('touchstart',e=>{
 touchOrigin=e.target.closest('#turn .card')&&e.touches.length===1?e.touches[0]:null
},{passive:true})
modal.addEventListener('touchend',e=>{
 if(!touchOrigin)return
 const dx=e.changedTouches[0].clientX-touchOrigin.clientX
 const dy=e.changedTouches[0].clientY-touchOrigin.clientY
 touchOrigin=null
 if(Math.abs(dx)>Math.max(75,Math.abs(dy)*1.8)){
  if(e.cancelable)e.preventDefault()
  if($("#galleryBack")){browseGallery(dx>0?-1:1);return}
  move(dx>0?-1:1);view()
 }
},{passive:false})
