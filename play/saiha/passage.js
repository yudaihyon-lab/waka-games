// Footprint in world pixels, independent of facing and walking animation.
// Use the same clearance for steering, taps and bookmark validation.
function caveMovement(inside){
 function free(x,z){
  return inside(x,z)&&inside(x-24,z)&&inside(x+24,z)&&
   inside(x,z-10)&&inside(x-18,z+10)&&inside(x+18,z+10)
 }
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
  [74,94],[159,78],[270,104],[449,146],[610,221],[602,304],[527,374],
  [440,418],[389,521],[384,573],[412,594],[502,642],[595,690],[702,755],[786,836],
  [835,926],[830,1002],[800,1102],[750,1158],[928,1066],[979,1089],
  [953,1125],[820,1149],[727,1219],[615,1261],[531,1305],[477,1388],
  [519,1454],[645,1507],[265,1507],[216,1442],[251,1364],[444,1237],
  [655,1106],[736,1014],[736,910],[639,829],[548,718],[445,688],
  [289,751],[154,687],[116,659],[210,583],[236,548],[318,497],
  [386,411],[537,324],[523,247],[464,185],[412,175],[335,166],[250,151],[177,128],[140,120]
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
 // Tops on the inside of each turn belong in front of the boots.
 const ledges=rockLayer(5,2,
  'M52 83L95 89L117 122L169 137L190 134L225 149L228 158L284 178L355 181L380 188L430 180L470 194L505 223L522 246L514 285L145 254Z '+
  'M111 682L150 697L162 723L221 729L267 766L313 767L392 729L425 707L504 706L565 727L604 784L660 834L730 891L713 935L424 900L240 817L117 738Z '+
  'M538 1310L701 1220L757 1207L815 1163L875 1139L950 1127L968 1213L634 1390Z')
 return {floor,rocks,field:caveMovement(free),
  middle:(z,behind)=>draw(middle.filter(([,x,base])=>(2*base<=z)===behind)),
  foreground:()=>{ledges();draw(front)}}
})()
sceneLights[5].floor=passage.floor

function artPathAtScale(d,scale){
 const path=new Path2D()
 path.addPath(new Path2D(d),new DOMMatrix().scale(scale))
 return path
}
// Repaint only the nearby rock silhouettes over actors, in map coordinates.
function rockLayer(id,scale,d){
 const edge=artPathAtScale(d,scale)
 const {width,height}=sceneLights[id]
 return ()=>{
  g.save()
  g.clip(edge)
  g.drawImage(bakedMaps[id],0,0,width,height)
  g.restore()
 }
}
function caveSection(id,scale,outline,near){
 const floor=sceneLights[id].floor=artPathAtScale(outline,scale)
 const field=caveMovement((x,z)=>mask.isPointInPath(floor,x,z,'evenodd'))
 return {field,foreground:near?rockLayer(id,scale,near):null}
}
const depths=caveSection(6,5,
 'M240 36H261L270 54L346 72L402 104L405 149L391 173L420 204L457 255L465 301L446 348L390 376L318 410L267 449L264 488H230L224 449L177 418L111 389L55 325L35 302L40 250L69 212L113 177L93 136L113 99L158 70L228 52Z M80 305L104 346L154 386L250 421L346 385L428 310L420 247L373 197L332 173L304 188L283 209L251 216L211 206L163 171L108 205L83 246Z',
 'M78 302L77 262L91 251L91 228L112 212L124 202L143 186L164 182L188 191L189 207L214 216L234 244L253 220L253 246L277 216L310 188L308 204L329 182L347 183L369 194L370 205L394 220L395 240L413 250L425 277L421 303L350 361L250 394L128 346Z '+
 'M0 307L44 337L44 346L75 353L75 378L113 394L137 410L172 424L175 434L206 451L220 465V500H0Z '+
 'M500 302L460 327L443 352L418 366L393 385L364 402L328 418L305 437L275 453V500H500Z')
// Trace the lower rim in texture coordinates so the seal and the
// walkable edge stay registered if the artwork moves or changes size.
const sealedPath=(()=>{
 const scale=1.5,x=1080,z=110,w=440,h=234
 const seal=galleryImage('sealed-path-seal.webp')
 const rim=[[0,.53],[.1,.6],[.25,.66],[.45,.75],[.6,.85],[.8,.92],[.89,.95]]
 const contact=rim.map(([u,v])=>[x+w*u,z+h*v])
 const room=caveSection(7,scale,
  'M85 417L365 342L699 294L930 270L'+contact.map(pt=>pt.join(' ')).join('L')+
  'L1395 371L1274 421L1128 504L956 592L821 670L670 750L422 822L242 906H85Z')
 function drawSeal(){
  g.save()
  g.scale(scale,scale)
  g.save()
  g.transform(w,0,0,h,x,z)
  g.transform(1,.49,0,1,.45,.745)
  const shade=g.createRadialGradient(0,0,0,0,0,.55)
  shade.addColorStop(0,'rgba(16,5,42,.73)')
  shade.addColorStop(1,'rgba(16,5,42,0)')
  g.scale(1,.21)
  g.fillStyle=shade
  g.fillRect(-.56,-.56,1.12,1.12)
  g.restore()
  g.drawImage(seal,x,z,w,h)
  g.restore()
 }
 return {...room,seal,drawSeal}
})()
const caveRooms={
 4:{...crystalHall,spawn:[210,690],exit:(x,z)=>x>1760&&x<1900&&z<323},
 5:{...passage,spawn:[824,2870],exit:(x,z)=>x<298&&z<290},
 6:{...depths,spawn:[1240,2320],exit:(x,z)=>z<240},
 7:{...sealedPath,spawn:[243,1224]}
}
