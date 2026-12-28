function caveMovement(free){
 // Small swept steps allow sliding along both sides of a bend without
 // crossing the thin wall that separates the lookout from the main path.
 function move(o,dx,dz){
  const n=Math.ceil(Math.hypot(dx,dz)/5)
  for(let i=0;i<n;i++){
   const x=o.x+dx/n,z=o.z+dz/n
   if(free(x,z)){o.x=x;o.z=z}
   else if(free(x,o.z))o.x=x
   else if(free(o.x,z))o.z=z
   else break
  }
 }
 return {valid:free,move,scale:.32}
}
// SCENE 04 / ②. Outline in source pixels, clockwise around the path and spur.
const passage=(()=>{
 const outline=[
  [74,94],[159,94],[270,136],[449,173],[610,230],[602,304],[527,374],
  [440,418],[389,521],[384,573],[412,609],[502,669],[702,765],[786,836],
  [838,926],[834,1002],[800,1102],[750,1158],[928,1066],[979,1089],
  [953,1125],[820,1149],[727,1219],[615,1261],[531,1305],[477,1388],
  [519,1454],[645,1507],[265,1507],[216,1442],[251,1364],[444,1237],
  [655,1106],[736,1014],[730,913],[639,829],[548,722],[445,707],
  [289,771],[154,697],[116,659],[210,583],[236,548],[318,497],
  [386,411],[537,324],[523,247],[456,206],[251,182],[140,137]
 ]
 const floor=new Path2D()
 outline.forEach(([x,z])=>floor.lineTo(x*2,z*2))
 floor.closePath()
 const rocks=galleryImage('passage-rocks.webp')
 const sprites=[[183,172,380,426],[907,73,338,564],[1538,181,529,428]]
 // [sprite, base x, base z, width] in source coordinates.
 const middle=[[0,398,665,78],[0,682,1149,72]]
 const front=[[2,208,779,147],[1,490,830,107],[2,542,842,125],
  [2,593,444,118],[1,691,477,114],[2,823,1244,146],[2,182,1527,154],[1,747,1541,119]]
 function draw(list){
  for(const [id,x,z,w] of list){
   const rect=sprites[id],h=w*rect[3]/rect[2]
   g.drawImage(rocks,...rect,2*x-w,2*(z-h*.88),2*w,2*h)
  }
 }
 const inside=(x,z)=>mask.isPointInPath(floor,x,z)
 function free(x,z){
  return inside(x,z)&&middle.every(([,cx,cz,w])=>((x-2*cx)/w)**2+((z-2*cz)/(.47*w))**2>=1)
 }
 return {floor,rocks,field:caveMovement(free),
  middle:(z,behind)=>draw(middle.filter(([,x,base])=>(2*base<=z)===behind)),
  foreground:()=>draw(front)}
})()
sceneLights[5].floor=passage.floor

// The outlines use art coordinates. Movement, lighting and occlusion share
// the same world transform. Counter-clockwise inner contours cut out islands.
function caveSection(id,scale,outline,near){
 const shape=d=>{
  const path=new Path2D()
  path.addPath(new Path2D(d),new DOMMatrix().scale(scale))
  return path
 }
 const floor=sceneLights[id].floor=shape(outline)
 const field=caveMovement((x,z)=>mask.isPointInPath(floor,x,z,'evenodd'))
 const edge=near&&shape(near)
 const {width,height}=sceneLights[id]
 function foreground(){
  if(!edge)return
  g.save()
  g.clip(edge)
  g.drawImage(bakedMaps[id],0,0,width,height)
  g.restore()
 }
 return {field,foreground}
}
const depths=caveSection(6,5,
 'M240 36H261L270 54L346 72L402 104L405 149L391 173L420 204L457 255L465 301L446 348L390 393L283 460L271 488H225L214 458L111 399L49 342L35 302L40 250L69 212L113 177L93 136L113 99L158 70L228 52Z M84 310L108 349L160 387L250 417L346 382L416 315L409 264L374 222L335 196L292 216L250 256L206 219L162 195L117 218L89 258Z',
 'M78 302L83 268L94 261L94 232L118 215L118 204L147 191L165 185L188 192L188 209L213 222L213 252L240 258L279 219L308 192L304 213L327 193L347 185L365 194L366 208L392 226L393 246L407 256L407 269L421 277L421 303L350 361L250 394L128 346Z M0 307L44 337L44 346L75 362L75 378L113 402L137 424L172 436L175 451L219 473V500H0Z M500 306L461 332L445 359L422 367L398 393L366 410L335 426L309 443L277 461V500H500Z')
const sealedPath=caveSection(7,1.5,
 'M85 417L365 342L699 294L930 270L1054 249L1142 277L1240 312L1344 349L1274 421L1128 504L956 592L821 670L670 750L422 822L242 906H85Z')
sealedPath.seal=galleryImage('sealed-path-seal.webp')
const caveRooms={
 4:{...crystalHall,spawn:[210,690],exit:(x,z)=>x>1760&&x<1900&&z<323},
 5:{...passage,spawn:[824,2870],exit:(x,z)=>x<298&&z<290},
 6:{...depths,spawn:[1240,2320],exit:(x,z)=>z<240},
 7:{...sealedPath,spawn:[243,1224]}
}
