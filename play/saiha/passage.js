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
// SCENE 04 / ②. The floor extends a short way under each near lip.
// All coordinates refer to the original 1024 x 1536 painting.
const passage=(()=>{
 const map=sceneLights[5],scale=2
 const floor=map.floor=artPathAtScale(
  'M160 45L218 45L243 67L316 118L453 172L579 212L690 252L774 317L850 398L878 457L878 515L819 558L756 604L680 657L618 725L604 760L656 827L742 885L849 938L916 1005L943 1089L938 1138L798 1231L711 1282L619 1331L583 1404L579 1460L630 1511H277L255 1424L279 1378L351 1316L457 1258L629 1190L726 1148L778 1105L757 1052L690 1005L618 1010L494 975L338 1032L221 982L119 911L86 843L115 794L225 726L302 690L481 634L619 591L708 537L765 495L752 427L649 377L517 294L412 230L286 188L184 126Z',scale)
 // The little central island has its own footprint, smaller than its image.
 const base=artPathAtScale('M401 810L410 800L443 798L483 798L518 803L523 823L488 839L438 830Z',scale)
 const field=caveMovement((x,z)=>mask.isPointInPath(floor,x,z)&&!mask.isPointInPath(base,x,z))
 const clipActor=createDepthMap(map,scale,[
  // Upper switchback. The wall ends at the right turn.
  [467,'M0 0H155L157 45L168 52V82L183 96L196 95L210 104V123L233 133L249 140L260 149V161L280 171L299 168L316 176V188L335 190L350 199L375 198L400 206L413 197L424 199L435 206V221L450 224L463 235L488 231L509 242V264L522 265L539 279L560 273L585 284V305L598 306L618 320L632 320L649 329V354L663 358L672 366V375L701 391V404L717 400L738 411L743 464L747 492L680 530L0 502Z'],
  // The large bank on the right faces the next stretch of floor.
  [754,'M1024 350L948 404L891 466L878 483L863 494V509L842 507L824 516V524L808 523L792 532V560L765 572V583L738 590L718 601V624L701 625L685 634V641L668 640L653 649V674L642 675L628 683V704L614 711L609 748L693 798L1024 810Z'],
  [815,'M404 811L407 772L421 761L433 759L439 763V740L454 730L466 728L486 736V766L499 763L518 773V811L524 820L493 836L446 830Z'],
  // Lower switchback and the two lips flanking the entrance.
  [1085,'M0 750L95 814L93 847L120 864V886L145 892L167 905V920L186 921L211 934V947L228 954L243 950L260 959V972L289 987V1000L309 994L334 1003L345 995L362 998V986L389 968L410 961L439 970V961L456 954L475 956L480 947L495 941L511 951V972L532 966L559 982L583 981L601 989L616 975L645 985L668 984L689 994V1017L705 1016L727 1030V1042L749 1055L754 1110L467 1213L0 1164Z'],
  [1537,'M1024 1010L944 1071L936 1088V1118L910 1135L890 1151V1164L852 1176L826 1196V1203L808 1204L789 1218L763 1234V1251L739 1259L719 1250L702 1260V1273L677 1280L662 1292L641 1284L622 1292L612 1306L592 1316V1359L568 1372V1411L552 1430L551 1453L578 1484L635 1536H1024Z'],
  [1537,'M0 1290L192 1376L214 1413L241 1432V1451L263 1467V1496L291 1512V1536H0Z']
 ])
 return {field,clipActor}
})()

function artPathAtScale(d,scale){
 const path=new Path2D()
 path.addPath(new Path2D(d),new DOMMatrix().scale(scale))
 return path
}
function caveSection(id,scale,outline,regions,props){
 const map=sceneLights[id]
 const floor=map.floor=artPathAtScale(outline,scale)
 const field=caveMovement((x,z)=>mask.isPointInPath(floor,x,z,'evenodd')&&(!props||props.clear(x,z)))
 return {field,props,clipActor:regions&&createDepthMap(map,scale,regions)}
}
const depths=caveSection(6,5,
 'M240 36H261L270 54L346 72L402 104L405 149L391 173L420 204L457 255L465 301L446 348L390 376L318 410L267 449L264 488H230L224 449L177 418L111 389L55 325L35 302L40 250L69 212L113 177L93 136L113 99L158 70L228 52Z M80 305L104 346L154 386L250 421L346 385L428 310L420 242L373 211L332 202L304 217L283 232L251 244L211 255L163 204L108 230L83 255Z',[
  // Each shoulder ends at the bend. On the return side it must never
  // cover the head of a walker standing below its ground contact.
  [283,'M78 293L78 270L82 263L82 256L94 251V238L107 232V222L116 218L133 207V199L143 194L158 192L165 187L177 186L186 190V204L193 208V215L205 213L211 217V241L222 240L227 264L240 282L201 311L100 315Z'],
  [282,'M319 276L319 204L323 201V189L331 185L344 189V198L351 193L366 200V208L376 211L383 219L393 225L407 240L415 250L415 272L421 276V300L352 319Z'],
  [312,'M151 304L168 282L193 313L187 270L205 293L209 268L216 248L227 282L238 244L255 224L254 250L282 214L308 192L306 244L320 225L305 272L332 248L320 294L339 287L315 357L205 359Z'],
  // Foreground banks flanking the southern entrance.
  [501,'M0 297L25 308L34 329L47 334L49 346L74 357L75 378L88 385L94 394L106 403L106 424L117 418L135 419L143 426L153 420L175 430L176 442L195 441L207 447L207 456L218 462L222 500H0Z'],
  [501,'M500 303L458 335L441 354L426 366L420 383L404 395L401 412L381 424L369 431L353 416L321 426L320 442L303 441L277 455L274 500H500Z']
 ])
// Trace the lower rim in texture coordinates so the seal and the
// walkable edge stay registered if the artwork moves or changes size.
const sealedPath=(()=>{
 const scale=1.5,x=1080,z=110,w=440,h=234
 const seal=galleryImage('sealed-path-seal.webp')
 const rim=[[0,.53],[.1,.6],[.25,.66],[.45,.75],[.6,.85],[.8,.92],[.89,.95]]
 const contact=rim.map(([u,v])=>[x+w*u,z+h*v])
 // Follow the opaque ridge, excluding the translucent bloom. Leave a
 // shallow overlap for the boots behind the independently drawn foreground.
 const near=[[1395,381],[1350,406],[1305,423],[1260,462],[1170,509],
  [1125,539],[1080,557],[1035,588],[990,591],[945,617],[900,640],
  [855,651],[810,691],[765,720],[720,732],[675,759],[630,766],
  [585,779],[540,798],[495,810],[450,840],[360,875],[315,900],[242,906]]
 const room=caveSection(7,scale,
  'M85 417L365 342L699 294L930 270L'+contact.map(pt=>pt.join(' ')).join('L')+
  'L'+near.map(pt=>pt.join(' ')).join('L')+'H85Z')
 const openFloor=new Path2D(sceneLights[7].floor)
 openFloor.addPath(artPathAtScale('M1040 272L1160 239L1300 170L1430 85L1465 68H1531L1488 161L1534 214L1451 315L1380 377L1200 350Z',scale))
 const openField=caveMovement((u,v)=>mask.isPointInPath(openFloor,u,v))
 let opened=false
 function open(){
  if(opened)return
  opened=true
  sceneLights[7].floor=openFloor
 }
 function touches(u,v){
  if(opened||u<scale*x-26||u>scale*contact.at(-1)[0])return false
  return v<=scale*border(contact,u/scale)+46
 }
 function drawSeal(){
  const t=scene==='unseal'?clock-2.5:0
  if(opened&&t>=3.25||opened&&scene!=='unseal')return
  g.save()
  g.scale(scale,scale)
  g.save()
  g.globalAlpha=1-ease(t/1.6)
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
  if(t<=0)g.drawImage(seal,x,z,w,h)
  else if(t<1.6){
   // Peel away from the highest facets, keeping each strand anchored.
   for(let i=0;i<64;i++){
    const cut=ease((t-.46*i/64)/1.12)
    const sy=seal.height*cut,dh=h*(1-cut)
    if(dh>0)g.drawImage(seal,i*seal.width/64,sy,seal.width/64,seal.height-sy,
      x+i*w/64,z+h*cut,w/64+.25,dh)
   }
  }
  g.restore()
  if(t>0){g.translate(x,z);unravel.threads(g,t,w,h)}
  g.restore()
 }
 return {...room,seal,drawSeal,open,openField,touches}
})()
const caveRooms={
 4:{...crystalHall,bug:[1120,630],spawn:[210,690],exit:(x,z)=>x>1760&&x<1900&&z<323},
 5:{...passage,spawn:[824,2870],exit:(x,z)=>x<510&&z<160},
 6:{...depths,bug:[1250,715],spawn:[1240,2320],exit:(x,z)=>z<240},
 7:{...sealedPath,spawn:[243,1224],exit:(x,z)=>stopTaken&&z<170&&x>2070}
}
