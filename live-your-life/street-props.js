// All dimensions use unscaled map pixels. Each horizontal depth line is
// independent of the solid footprint. The renderer sorts feet against z.
function streetProps(scale,placements){
 const images=new Map()
 const objects=placements.map(({art,x,y,width,height,line,base,source,shadow=base})=>{
  if(!images.has(art))images.set(art,new Image())
  const image=images.get(art)
  const z=line*scale
  return {z,paint(){
   const left=(x-width/2)*scale,top=y*scale
   if(shadow){
    const [w,h]=shadow
    g.save()
    g.translate(x*scale,z)
    g.scale(w*scale,h*scale)
    const gradient=g.createRadialGradient(0,0,0,0,0,1)
    gradient.addColorStop(0,'#211232a6');gradient.addColorStop(1,'#21123200')
    g.fillStyle=gradient;g.fillRect(-1,-1,2,2)
    g.restore()
   }
   if(source)g.drawImage(image,...source,left,top,width*scale,height*scale)
   else g.drawImage(image,left,top,width*scale,height*scale)
  }}
 })
 function assets(){
  for(const [name,image] of images)if(!image.src)image.src='layers/'+name+'.webp'
  return [...images.values()]
 }
 function clear(x,z){
  for(const item of placements){
   if(!item.base)continue
   const dx=(x/scale-item.x)/item.base[0],dz=(z/scale-item.line)/item.base[1]
   if(dx*dx+dz*dz<1)return false
  }
  return true
 }
 return {objects,assets,clear}
}
