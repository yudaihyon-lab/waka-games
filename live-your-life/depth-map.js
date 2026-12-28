// Vector depth map for painted scenery. A region stores the ground depth
// shared by its pixels. Subtract its silhouette only for actors behind it.
// Each clip intersects the previous one, including for overlapping rocks.
function createDepthMap({width,height},scale,regions){
 const transform=new DOMMatrix().scale(scale)
 const layers=regions.map(([base,outline])=>{
  const visible=new Path2D()
  visible.rect(0,0,width,height)
  visible.addPath(new Path2D(outline),transform)
  return {depth:base*scale,visible}
 })
 return function clipActor(ctx,feet){
  for(const {depth,visible} of layers){
   if(feet<depth)ctx.clip(visible,'evenodd')
  }
 }
}
