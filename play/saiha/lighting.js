// Key light: floor centre, horizontal travel per vertical pixel, half-width.
const sceneLights=[{
 source:'cave.webp',baked:'wake-lit.webp',
 floor:new Path2D('M0 570 L940 525 L1280 495 L1672 390 V510 L1470 610 L1320 790 L1100 941 H405 L200 825 L0 660Z'),
 water:caveWater,ambient:[.54,.64,.78],relief:3.4,gloss:.66,
 beam:[635,616,.67,196],beamColor:[.91,.97,1.04],
 lights:[
  {position:[253,467,109],color:[.03,.74,.93]},
  {position:[680,492,113],color:[.04,.57,.72]},
  {position:[1150,482,93],color:[.02,.68,.84]},
  {position:[1392,423,89],color:[.02,.52,.71]},
  {position:[1530,360,262],color:[1.26,.65,.24]},
  {position:[124,482,165],color:[1.15,.51,.16]},
  {position:[1050,219,326],color:[.65,.31,.09]}
 ]
},{
 source:'mirror-cave.webp',baked:'mirror-lit.webp',
 floor:new Path2D('M0 572 L1150 564 L1450 482 L1672 378 V941 H0Z'),
 water:mirrorWater,ambient:[.54,.62,.74],relief:3.1,gloss:.55,
 beam:[754,648,.72,209],beamColor:[.83,.95,1.06],
 lights:[
  {position:[303,533,114],color:[.02,.56,.72]},
  {position:[758,531,91],color:[.03,.44,.6]},
  {position:[1085,545,94],color:[.02,.57,.72]},
  {position:[1370,479,110],color:[.02,.45,.61]},
  {position:[1580,377,210],color:[1.12,.51,.15]},
  {position:[79,503,186],color:[1.1,.54,.19]},
  {position:[1250,232,300],color:[.53,.23,.08]}
 ]
}]
sceneLights.push({
 source:'gallery.webp',baked:'gallery-lit.webp',
 floor:new Path2D('M0 515 H3600 V941 H0 Z'),water:new Path2D(),
 ambient:[.68,.73,.84],relief:2.8,gloss:.36,
 beam:[1510,680,-.46,270],beamColor:[.53,.67,.87],
 lights:[
  {position:[90,465,242],color:[.89,.43,.16]},
  {position:[348,475,112],color:[.03,.52,.7]},
  {position:[934,471,150],color:[.02,.39,.52]},
  {position:[2490,490,138],color:[.02,.49,.64]},
  {position:[2809,461,130],color:[.02,.42,.52]},
  {position:[3490,465,242],color:[.95,.46,.2]},
  {position:[565,215,328],color:[.48,.22,.07]},
  {position:[2940,228,351],color:[.43,.22,.05]}
 ]
})

sceneLights.push({
 source:'absence.webp',baked:'absence.webp',water:new Path2D(),
 floor:new Path2D('M0 570H320L1240 845V941H0Z M1240 380L1700 260H2070V485Z'),
 beam:[650,702,-.55,208],beamColor:[.66,.83,1],
 lights:[
  {position:[1960,250,225],color:[1,.58,.2]},
  {position:[1460,340,180],color:[.15,.57,.86]},
  {position:[1080,510,390],color:[.17,.39,.63]}
 ]
})

sceneLights.push({
 source:'crystal-hall-back.webp',baked:'crystal-hall-back.webp',front:'crystal-hall-front.webp',width:2069,height:941,water:new Path2D(),
 floor:new Path2D('M0 557L176 503L133 409L1060 359L1550 299L1890 244L1940 450L2069 489V941H0Z'),
 beam:[993,454,-.55,310],beamColor:[.71,.84,1],
 lights:[
  {position:[137,412,235],color:[.95,.49,.16]},
  {position:[230,472,110],color:[.03,.55,.75]},
  {position:[1630,286,164],color:[.36,.21,.78]},
  {position:[1830,233,245],color:[.63,.38,.85]},
  {position:[1965,415,148],color:[.46,.29,.71]}
 ]
})

sceneLights.push({
 source:'passage-amethyst.webp',baked:'passage-amethyst.webp',width:2048,height:3072,
 water:new Path2D(),floor:new Path2D(),beam:[680,1500,.55,230],beamColor:[.89,.59,1],
 lights:[
  {position:[1170,416,300],color:[.58,.35,.87]},
  {position:[392,1410,240],color:[.48,.24,.78]},
  {position:[1650,1600,155],color:[.1,.61,.77]},
  {position:[1020,2240,300],color:[.56,.31,.8]},
  {position:[945,2810,340],color:[.52,.32,.81]}
 ]
})

sceneLights.push({
 source:'deep-crystal.webp',baked:'deep-crystal.webp',width:2500,height:2500,
 water:new Path2D(),beam:[940,530,.68,260],beamColor:[.8,.59,1],
 lights:[{position:[1240,1830,490],color:[.83,.28,1]},
 {position:[1240,290,260],color:[.37,.35,.82]}]
},{
 source:'sealed-path-back.webp',baked:'sealed-path-back.webp',width:2508,height:1412,
 front:'sealed-path-front.webp',frontRect:[135,157,2430,1350],
 water:new Path2D(),beam:[810,620,-.6,410],beamColor:[.73,.69,1],
 lights:[{position:[1880,391,400],color:[.68,.25,.92]},
 {position:[297,518,220],color:[.43,.47,.87]}]
})

sceneLights.push({
 source:'gate-hall.webp',baked:'gate-hall.webp',width:1672,height:941,
 water:new Path2D(),beam:[836,502,0,320],beamColor:[1,.85,.68],
 lights:[{position:[836,512,320],color:[1,.76,.54]},
 {position:[195,550,180],color:[.49,.32,.93]},
 {position:[1480,550,180],color:[.49,.32,.93]}]
})

sceneLights.push({
 source:'ridge.webp',baked:'ridge.webp',width:3258,height:1086,
 water:new Path2D(),beam:[2360,435,.35,720],beamColor:[1,.96,.77],
 lights:[{position:[820,450,550],color:[.94,.88,.66]},
 {position:[2550,350,750],color:[1,.94,.77]}]
})

sceneLights.push({
 source:'foothill.webp',baked:'layers/foothill.webp',deferred:true,width:1672,height:941,
 water:new Path2D(),beam:[1000,425,.3,650],beamColor:[1,.96,.77],
 lights:[{position:[810,410,630],color:[1,.94,.78]}]
})

sceneLights.push({
 source:'road.png',baked:'layers/road.webp',deferred:true,width:1672,height:941,
 water:new Path2D(),beam:[1000,425,.3,650],beamColor:[1,.96,.77],
 lights:[{position:[810,410,630],color:[1,.94,.78]}]
})

sceneLights.push({
 source:'seam.png',baked:'layers/seam.webp',deferred:true,width:1672,height:941,
 water:new Path2D(),beam:[470,420,.3,535],beamColor:[1,.95,.76],
 lights:[{position:[480,440,560],color:[1,.94,.76]},
 {position:[1160,480,260],color:[1,.62,.28]}]
})

sceneLights.push({
 source:'outskirts.png',baked:'layers/outskirts.webp',deferred:true,width:1672,height:941,
 water:new Path2D(),beam:[830,460,-.3,435],beamColor:[.68,.76,1],
 lights:[{position:[245,532,300],color:[1,.63,.32]},
 {position:[1390,490,340],color:[1,.64,.34]}]
})

sceneLights.push({
 source:'upper.png',baked:'layers/upper.webp',deferred:true,width:1672,height:941,
 water:new Path2D(),beam:[900,375,-.24,480],beamColor:[.7,.8,1],
 lights:[{position:[1395,396,300],color:[1,.68,.32]}]
},{
 source:'market.png',baked:'layers/market.webp',deferred:true,width:1672,height:941,
 water:new Path2D(),beam:[730,460,-.3,435],beamColor:[.68,.76,1],
 lights:[{position:[290,543,285],color:[1,.65,.29]},
 {position:[1340,505,265],color:[1,.67,.35]}]
})

sceneLights.push({
 source:'west.png',baked:'layers/bridge.webp',deferred:true,width:1672,height:941,
 water:new Path2D(),beam:[970,350,.3,570],beamColor:[1,.96,.77],
 lights:[{position:[810,410,630],color:[1,.94,.78]}]
})

sceneLights.push({
 source:'well.png',baked:'layers/well.webp',deferred:true,width:1672,height:941,
 water:new Path2D(),beam:[970,350,.3,570],beamColor:[1,.96,.77],
 lights:[{position:[810,410,630],color:[1,.94,.78]}]
},{
 source:'maintenance.png',baked:'maintenance.png?v=rust1',width:1672,height:941,
 water:new Path2D(),beam:[1435,36,.06,380],beamColor:[.75,.79,.69],
 lights:[{position:[1435,280,390],color:[.78,.82,.75]},wellLamp(916,270,415,0,633),wellLamp(590,393,135,1.7,0,.35)]
})

for(const [name,lights] of [
 ['conduit',[wellLamp(881,276,455,.43,640)]],
 ['cistern',[wellLamp(330,126,365,1.2,499),wellLamp(1164,129,380,3.42,419)]],
 ['vault',[{position:[420,375,310],color:[.57,.34,.79]},wellLamp(931,260,390,.83,632),wellLamp(224,379,300,2.76,635,.79)]]
]){
 sceneLights.push({source:name+'.png',baked:name+'.png?v=rust1',width:1672,height:941,
  water:new Path2D(),beam:[820,40,.1,610],beamColor:[.48,.56,.58],lights})
}

function wellLamp(x,y,r,phase,reflection,size=1){
 return {position:[x,y,r],color:[1,.64,.28],phase,reflection,size}
}

// Small cached falloffs keep the flame, masonry and reflection in sync.
const wellLight=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function spot(rgb,core){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=192
  const c=canvas.getContext('2d'),fill=c.createRadialGradient(96,96,0,96,96,96)
  for(const [stop,a] of [[0,1],[.21,core],[.54,core*.29],[1,0]])
   fill.addColorStop(stop,'rgba('+rgb+','+a+')')
  c.fillStyle=fill;c.fillRect(0,0,192,192)
  return canvas
 }
 let light,dark
 return (ctx,map,seconds)=>{
  light??=spot('255,153,48',.56)
  dark??=spot('12,9,6',1)
  ctx.save()
  for(const lamp of map.lights){
   const {phase,position:[x,y],size,reflection,color}=lamp
   if(phase===undefined)continue
   const t=seconds+phase,cycle=t%(4.6+phase*.71)
   const dip=(start,width)=>Math.max(0,1-Math.abs(cycle-start)/width)**2
   const flicker=reduced.matches?0:.11*Math.sin(7*t)+.075*Math.sin(16*t)+.05*Math.sin(21*t)
   const low=reduced.matches?0:Math.max(dip(1.7,.23),.71*dip(2.07,.17))
   const power=Math.max(.03,.68+flicker-.65*low)
   color[0]=power;color[1]=power*.64;color[2]=power*.28
   ctx.globalCompositeOperation='source-over'
   ctx.globalAlpha=low*.94
   ctx.drawImage(dark,x-89*size,y-92*size,178*size,184*size)
   ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=power*.39
   const radius=(130+power*57)*size
   ctx.drawImage(light,x-radius,y-radius,2*radius,2*radius)
   ctx.globalAlpha=power*.68
   ctx.drawImage(light,x-26*size,y-34*size,52*size,68*size)
   if(reflection){
    ctx.globalAlpha=power*.21
    ctx.drawImage(light,x-118,reflection-36,236,72)
   }
  }
  ctx.restore()
 }
})()

// Lamp anchors and floor outlines use native artwork coordinates.
for(const [name,scale,lamps] of [
 ['pump',1.25,[[320,120,455,.8,247],[1197,120,440,2.2,253]]],
 ['sluice',1.5,[[327,71,345,.3,149],[643,71,345,2,158],[552,876,280,3,0],[1000,876,320,1.6,751],[1398,876,310,4,756]]],
 ['quay',1.35,[[125,151,280,.5,0],[125,490,300,3.1,0],[379,73,330,1,176],[867,66,310,2,152],[1383,90,300,4,216],[389,831,320,2.7,865],[1023,831,290,.2,794]]]
]){
 sceneLights.push({source:name+'.png',baked:name+'.png',deferred:true,scale,
  width:1672*scale,height:941*scale,water:new Path2D(),
  beam:[820*scale,40,.1,610*scale],beamColor:[.48,.56,.58],
  lights:lamps.map(([x,y,r,t,z])=>wellLamp(x*scale,y*scale,r*scale,t,z*scale,scale))})
}

sceneLights.push({
 source:'road-end.png',baked:'layers/cliff.webp',deferred:true,scale:1.25,width:2090,height:1176.25,
 water:new Path2D(),beam:[1020,430,.3,710],beamColor:[1,.96,.77],
 lights:[{position:[1010,510,790],color:[1,.94,.78]}]
})

// 26 and 27 use the overworld renderer.
for(const [id,name,scale] of [[28,'court',1.75],[29,'lane',1.75],[30,'tower',1.25]]){
 const path='layers/clock-'+name+'.webp'+(id===30?'':'?v=2')
 sceneLights[id]={source:path,baked:path,deferred:true,scale,width:1672*scale,height:941*scale,
  water:new Path2D(),beam:[820*scale,40,.1,610*scale],beamColor:[1,.96,.77],lights:[]}
}

sceneLights[31]={source:'layers/home-rose.webp',baked:'layers/home-rose.webp',deferred:true,
 width:1672,height:941,water:new Path2D(),beam:[839,214,.34,480],beamColor:[1,.81,.57],
 lights:[{position:[1260,365,430],color:[1,.62,.32]}]}

sceneLights[32]={source:'layers/spring-meadow.webp?v=baobab1',baked:'layers/spring-meadow.webp?v=baobab1',deferred:true,
 width:3258,height:1086,scale:1.5,water:new Path2D(),beam:[1650,220,-.34,1550],beamColor:[1,.98,.86],lights:[]}
sceneLights[33]={...sceneLights[32],source:'layers/canal-road.webp',baked:'layers/canal-road.webp'}
sceneLights[34]={...sceneLights[32],source:'layers/hill-road.webp',baked:'layers/hill-road.webp'}

sceneLights[35]={source:'polakino/bridge.webp?v=deck2',baked:'polakino/bridge.webp?v=deck2',deferred:true,
 width:1672,height:941,water:new Path2D(),beam:[810,410,.32,990],beamColor:[1,.89,.69],lights:[]}

for(let i=0;i<5;i++){
 const source='polakino/lake.webp'
 sceneLights[36+i]={...sceneLights[35],source,baked:source,water:new Path2D()}
}

for(const [id,name,x] of [[41,'brass',495],[42,'blue',1210]]){
 const source='../../live-your-life/design/raksha/home-'+name+'.webp'
 sceneLights[id]={...sceneLights[31],source,baked:source,water:new Path2D(),
  lights:[{position:[x,358,385],color:[1,.71,.43]}]}
}

const conduitScale=1.25
sceneLights[43]={...sceneLights[35],source:'polakino/conduit.webp',baked:'polakino/conduit.webp',
 width:1672*conduitScale,height:941*conduitScale,scale:conduitScale,water:new Path2D(),
 lights:[[90,202],[477,155],[889,159],[1586,205]].map(([x,y])=>({
  position:[x*conduitScale,y*conduitScale,360],color:[1,.62,.26]}))}

sceneLights[44]={...sceneLights[35],source:'polakino/cistern.webp',baked:'polakino/cistern.webp',
 water:new Path2D(),lights:[[91,132],[368,112],[558,106],[1116,105],[1578,128]].map(([x,y])=>({
  position:[x,y,340],color:[1,.64,.29]}))}

const bendScale=1.5
sceneLights[45]={...sceneLights[35],source:'polakino/bend.webp',baked:'polakino/bend.webp',
 width:1672*bendScale,height:941*bendScale,scale:bendScale,water:new Path2D(),
 lights:[[110,213],[328,151],[832,94],[1245,143],[1537,178]].map(([x,y])=>({
  position:[x*bendScale,y*bendScale,435],color:[1,.61,.23]}))}

sceneLights[46]={...sceneLights[35],source:'polakino/store.webp',baked:'polakino/store.webp',
 water:new Path2D(),lights:[[185,201],[864,129],[1513,175]].map(([x,y])=>({
  position:[x,y,380],color:[1,.72,.4]}))}

sceneLights[47]={...sceneLights[35],source:'polakino/engine.webp',baked:'polakino/engine.webp',
 water:new Path2D(),lights:[[320,98],[635,98],[1630,212]].map(([x,y])=>({
  position:[x,y,430],color:[1,.68,.35]}))}
