// SCENE 05. Screen-aligned artwork; only the two leaves move inside the jambs.
const stoneGate=(()=>{
 const layers=galleryImage('gate-layers.webp')
 const room=caveSection(8,1,'M92 559L350 520H635L690 541H982L1037 520H1322L1580 559V655L1500 717L1475 812L1340 883H332L197 812L172 717L92 655Z')
 const near=new Path2D('M0 618Q66 618 57 710L128 726L183 767L197 835L309 873L350 941H0Z M1672 617Q1614 620 1613 701L1548 727L1490 761L1466 830L1370 871L1330 941H1672Z')
 const crystal=new Path2D('M624 478L668 481L642 451L710 476L650 420L715 448L670 359L743 412L736 352L780 407L779 360L810 412L836 356L856 404L893 354L880 418L933 350L925 402L1008 355L950 444L1015 416L963 473L1040 451L1006 500L834 507L680 501Z')
 function overlay(shape,x,y,w,h){
  g.save();g.clip(shape);g.drawImage(layers,x,y,w,h,x,y,w,h);g.restore()
 }
 function doors(image,opening=0){
  const offset=opening*300
  g.save()
  g.beginPath();g.rect(536,0,600,503);g.clip()
  // Daylight behind the sliding stone panels.
  g.fillStyle='#fff8e2';g.fillRect(536,0,600,503)
  for(const side of [-1,1]){
   const x=side<0?536:836
   g.drawImage(image,x,0,300,503,x+side*offset,0,300,503)
  }
  g.restore()
 }
 function seal(){overlay(crystal,620,345,430,170)}
 function foreground(){overlay(near,0,610,1672,331)}
 return {...room,layers,doors,seal,foreground,spawn:[836,834]}
})()
caveRooms[8]=stoneGate
