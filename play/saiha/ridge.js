// The forest, tree and skyline stay behind the player. The near lip of
// the trail uses the same coordinates as the fixed foreground.
const ridge=(()=>{
 const near='M76 456L170 514L340 553L539 527L733 552L995 505L1180 523L1410 546L1640 517L1850 493L1990 470L2090 430'
 const room=caveSection(9,1.5,near+
  'L2070 382L2000 356L1910 354L1780 334L1580 351L1450 374L1380 397L1220 390L1080 366L928 365L745 399L552 375L362 408L199 379L97 344L73 372Z')
 const lip=artPathAtScale(near+'L2172 451V724H0V439Z',1.5)
 function foreground(){
  g.save();g.clip(lip)
  g.drawImage(bakedMaps[9],0,0,3258,1086)
  g.restore()
 }
 return {...room,foreground,spawn:[261,635],lookout:(x,z)=>x>=2790&&z<690}
})()
caveRooms[9]=ridge
