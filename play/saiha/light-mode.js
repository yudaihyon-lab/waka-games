const compareLight=new URLSearchParams(location.search).has('light')&&!trial
const lighting=trial?null:createSceneLight()
let lit=true
const bakedMaps=trial?[]:sceneLights.map(map=>{
 const image=new Image()
 if(!map.deferred)image.src=map.baked
 return image
})
if(compareLight){
 const toggle=document.createElement('button')
 toggle.id='compareLight'
 toggle.hidden=true
 toggle.textContent='元の絵を見る'
 toggle.onclick=()=>{
  lit=!lit
  toggle.textContent=lit?'元の絵を見る':'照明を入れる'
 }
 $('tools').prepend(toggle)
}

// Foreground art shares the floor's world coordinates and camera transform.
const frontMaps=trial?[]:sceneLights.map(map=>{
 if(!map.front)return null
 const image=new Image()
 image.src=map.front
 return image
})
