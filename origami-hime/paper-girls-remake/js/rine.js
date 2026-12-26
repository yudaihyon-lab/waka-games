// Rine uses the unarmoured adventurer's joints and stride. Local points are
// relative to the hip in the shared right-facing skeleton, before world scale.
const Rine=(()=>{
 const assets={rineLimbs:'art/rine-limbs.webp',rineHead:'art/rine-head.webp',rineParts:'art/rine-parts.webp'};
 const {point,mount}=PaperBones;
 const neck=point(3,-147),braid=point(-57,-20),cape=point(-14,-120),ring=point(23,-66);
 const tau=2*Math.PI;
 function create(ash,{rineLimbs:sheet,rineHead:head,rineParts:parts}){
  const base=ash.undressed||ash;
  // Split once at scene load. Preserve Ash's sole height and ankle pivot.
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  function piece(x,y,w,h,width,height,top=0){
   const img=canvas(width,height);
   img.getContext('2d').drawImage(sheet,x,y,w,h,0,top,width,height-top);
   return {img,dark:PaperGirlsRig.createDark(img,canvas)}
  }
  const tights=piece(240,632,186,580,108,216);
  const images={body:base.images.body,thigh:tights,shin:tights,
   boot:piece(736,747,402,367,238,174,20),
   upperArm:piece(193,54,298,446,168,228),
   foreArm:piece(770,45,265,525,144,258)};
  function paintBody(g,pose,phase,lean){
   const idle=pose.mode==='idle',time=pose.idleTime||0;
   const pace=idle?0:pose.mode==='run'?1:.55;
   const cycle=phase*tau,breath=Math.sin(time*2.1);
   const nod=pose.headAngle??(-lean*.56+.025*breath+.038*pace*Math.sin(cycle*2-.6));
   // Cape attaches behind the collar. The plait follows the head, not the belt.
   mount(g,cape,-.24+.12*pace+.04*breath+.075*pace*Math.sin(cycle-.7),()=>{
    g.drawImage(parts,631,644,588,600,-145,-15,157,166)
   });
   g.drawImage(parts,118,40,450,544,-72,-154,144,172);
   mount(g,neck,nod,()=>{
    mount(g,braid,.37+.38*pace+.065*Math.sin(time*2.1-.7)+.12*pace*Math.sin(cycle-1),()=>{
     g.drawImage(parts,800,15,223,611,-25,-14,55,140)
    });
    g.drawImage(head,-173,-196,318,212)
   });
   // The free key ring lags the belt. Set holdKeys when she steadies it.
   const swing=pose.holdKeys?0:-lean*.85+.05*Math.sin(time*2.1-1)+pace*.32*Math.sin(cycle-1.2);
   mount(g,ring,swing,()=>g.drawImage(parts,13,653,598,580,-43,-4,86,83));
  }
  return {config:{...base.config,id:'rine',name:'森の姫 リネ',short:'リネ',motionProfile:base.config.id,
   armWidths:[55,42],legWidths:[32,29],
   anchors:{...base.config.anchors,upperStart:[.58,.18],upperEnd:[.32,.82],foreStart:[.38,.16],foreEnd:[.72,.85]}},
   images,paintBody}
 }
 return {assets,create}
})();
