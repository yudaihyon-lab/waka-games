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
