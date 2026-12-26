// Rine uses the unarmoured adventurer's joints and stride. Local points are
// relative to the hip in the shared right-facing skeleton, before world scale.
const Rine=(()=>{
 const initialWeapon={id:'mitsumata',name:'ミツマタの杖',asset:'mitsumataWand'};
 const assets={mitsumataWand:'art/mitsumata-wand.svg',rineLimbs:'art/rine-limbs.webp',rineHead:'art/rine-head.webp',rineParts:'art/rine-parts.webp'};
 const {point,mount}=PaperBones;
 const neck=point(3,-147),braid=point(-57,-20),cape=point(-14,-120),ring=point(23,-66);
 const tau=2*Math.PI;
 function create(ash,{mitsumataWand,rineLimbs:sheet,rineHead:head,rineParts:parts}){
  const base=ash.undressed||ash;
  // Split once at scene load. Preserve Ash's sole height and ankle pivot.
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  function piece(x,y,w,h,width,height,top=0){
   const img=canvas(width,height);
   img.getContext('2d').drawImage(sheet,x,y,w,h,0,top,width,height-top);
   return {img,dark:PaperGirlsRig.createDark(img,canvas)}
  }
  // Enlarge only the bare fist around the grip. The sleeve sits over the wrist.
  function forearm(){
   const img=canvas(320,585),g=img.getContext('2d');
   function layer(hand){
    g.save();
    if(hand){
     g.translate(191,446);g.scale(1.65,1.65);g.translate(-191,-446)
    }
    g.beginPath();g.moveTo(0,412);g.lineTo(136,412);
    g.quadraticCurveTo(144,382,206,380);g.lineTo(265,397);
    g.lineTo(265,hand?525:0);g.lineTo(0,hand?525:0);g.closePath();g.clip();
    g.drawImage(sheet,770,45,265,525,0,0,265,525);g.restore()
   }
   layer(true);layer(false);
   return {img,dark:PaperGirlsRig.createDark(img,canvas)}
  }
  const tights=piece(240,632,186,580,108,216);
  const images={body:base.images.body,thigh:tights,shin:tights,
   boot:piece(736,747,402,367,238,174,20),
   upperArm:piece(193,54,298,446,168,228),
   foreArm:forearm()};
  function paintBody(g,pose,phase,lean){
   const idle=pose.mode==='idle',time=pose.idleTime||0;
   const pace=pose.gust||(idle?0:pose.mode==="run"?1:.55);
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
  return {weapon:{...initialWeapon,img:mitsumataWand},config:{...base.config,id:'rine',name:'森の姫 リネ',short:'リネ',motionProfile:base.config.id,
   armWidths:[55,42*320/265],legWidths:[32,29],
   anchors:{...base.config.anchors,upperStart:[.58,.18],upperEnd:[.32,.82],foreStart:[101/320,84/585],foreEnd:[191/320,446/585]}},
   images,paintBody}
 }
 // Draw and stow along the same path. The grip stays under the fingers
 // until the hand meets the cloak clasp, then the bare hand lowers.
 function carry(){
  const timer=PaperGirlsRig.swordCarry(undefined,.68);
  let draw=0;
  return {
   ready(){if(timer.amount()===1)draw=.36;timer.ready()},
   tick(dt){draw=Math.max(0,draw-dt);timer.tick(dt,draw>0)},
   amount(){return draw?draw/.36:timer.amount()}
  }
 }
 function equip(pose,rig,stow,swing){
  if(stow>=1)return;
  const reach=Math.min(1,stow/.46),lower=Math.max(0,(stow-.61)/.39);
  const sway=.04*Math.sin((pose.idleTime||0)*2.1)*(1-reach);
  pose.nearArm=[.81-.04*reach+sway,1.83+.63*reach+sway,1-lower];
  if(swing)pose.nearArm=swing.arm;
  if(stow>=.61)return;
  const visible=Math.min(1,(.61-stow)/.31);
  pose.weapon={paintGrip(g,b){
   g.rotate(swing?.angle??(1.03+.47*reach-(b-1.83)*.12));
   g.globalAlpha*=Math.min(1,visible*3);
   g.drawImage(rig.weapon.img,-14,-117*visible,28,150*visible)
  }}
 }
 return {assets,create,carry,equip,initialWeapon}
})();
