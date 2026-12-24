const AshArmor=(()=>{
 const cache=new WeakMap();
 const colors=[null,['#1e3024','#345535','#809c49','#d5dd85','#f6cd73'],['#222132','#515167','#9ba1b1','#f5eee1','#e2aa55'],['#11204a','#194591','#27a5ce','#bbffff','#ffdb81']];
 function plate(base,id,part){
  const canvas=document.createElement('canvas');canvas.width=base.width;canvas.height=base.height;
  const b=canvas.getContext('2d');b.drawImage(base,0,0);b.globalCompositeOperation='source-atop';
  const [ink,shade,mid,shine,gold]=colors[id];
  b.lineJoin='round';b.lineCap='round';
  function path(d,fill,stroke=ink,width=4){
   const p=new Path2D(d);
   if(fill){b.fillStyle=fill;b.fill(p)}
   if(stroke){b.lineWidth=width;b.strokeStyle=stroke;b.stroke(p)}
  }
  function metal(l,r){
   const g=b.createLinearGradient(l,0,r,16);
   [shade,mid,shine,mid,shade,mid].forEach((v,i)=>g.addColorStop([0,.29,.42,.53,.84,1][i],v));return g
  }
  function gem(x,y,size){
   b.save();b.translate(x,y);b.scale(size,size);
   if(id===1){
    path('M0 21Q-29 -9 6 -29Q29 2 0 21Z',shade,gold,3);
    path('M0 19L5 -20M1 1L-8 -9',null,gold,3)
   }else{
    path('M0 -30L21 0L0 30L-21 0Z',id===3?'#0b5799':shade,gold,4);
    path('M0 -23L13 0L0 18L-10 0Z',shine,null);
    path('M0 -23L0 18L-10 0Z',mid,null)
   }
   b.restore()
  }
  if(part==='body'){
   b.scale(canvas.width/514,canvas.height/680);
   path('M283 433Q347 382 425 446L452 517L410 537L284 531Z',metal(285,456));
   path('M365 422L416 445L438 515L353 527',null,gold,5);
   path('M295 562L454 557L473 601Q389 632 267 603Z',metal(270,470));
   path('M277 596Q377 616 461 593',null,gold,6);
   path('M379 566L365 605M430 564L437 599',null,ink,4);
   gem(399,486,.72)
  }else if(part==='upperArm'){
   b.scale(canvas.width/161,canvas.height/248);
   path('M6 100Q-3 10 78 8Q155 9 157 106L147 125Q80 93 14 129Z',metal(0,155));
   path('M11 106Q82 72 151 104',null,gold,9);
   path('M17 70Q31 8 90 15',null,shine,5);
   if(id>1){
    path('M16 130Q75 102 145 126L151 154Q72 132 11 159Z',metal(0,160));
    path('M18 155Q80 129 146 151',null,gold,4)
   }
   gem(83,57,1)
  }else{
   b.scale(canvas.width/145,canvas.height/250);
   path('M18 40Q73 16 124 40L131 120Q77 92 13 120Z',metal(10,130));
   path('M17 45Q66 23 126 44M14 113Q77 88 129 114',null,gold,7);
   gem(75,70,.6)
  }
  return canvas
 }
 function wear(rig,id){
  const original=rig.undressed||rig;
  if(!colors[id])return original;
  if(!cache.has(original))cache.set(original,[]);
  const versions=cache.get(original);
  if(!versions[id]){
   const images={...original.images};
   for(const part of ['body','upperArm','foreArm']){
    const img=plate(images[part].img,id,part),dark=document.createElement('canvas');
    dark.width=img.width;dark.height=img.height;
    const g=dark.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#2b1f3733';g.fillRect(0,0,img.width,img.height);
    images[part]={img,dark}
   }
   versions[id]={...original,images,armorId:id,undressed:original}
  }
  return versions[id]
 }
 return {wear}
})();
