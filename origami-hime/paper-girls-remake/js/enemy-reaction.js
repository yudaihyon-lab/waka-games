// 敵差分の規約。通常絵と同じ配色・向きで、目と姿勢を変えた被弾絵を用意。
// art/enemy-hurt.webp は透過4列×4行、左上から横順、足元はセル中央下の91%。
// 通常・移動・予備動作より被弾を優先。未読込時は通常絵で反動だけ続ける。
// 直撃は strike を一度だけ通す。継続ダメージは反動なし。
// Atlas indices are stable. Add new poses in empty cells, never by sorting.
const EnemyReaction=(()=>{
 const cells=new Map([
  'slime','boss','acorn','thorn',
  'bat','mushroom','crane','frog',
  'golem','hedgehog','lantern','snail','wisp'
 ].map((kind,i)=>[kind,i]));
 function strike(e,dir,heavy=false,knock=1,dz=0,smash=false){
  const kind=e.kind??e.k;
  const resistance=e.boss ? .24 : (kind==="snail"||kind==="golem"||kind==="reedCrab") ? .3 : 1;
  const force=smash?625:(heavy?470:205)*knock;
  e.hit=e.hitDuration=(heavy||smash) ? .24 : .15;
  e.hitDir=Math.sign(dir)||1;
  const speed=e.hitDir*force*resistance;
  if(e.kind==null)e.push=speed;
  else{
   e.vx=speed;
   e.vz=Math.max(-160,Math.min(160,dz*2))*knock*resistance
  }
 }
 // Draw from a shared foot anchor. Missing art still gets recoil.
 function draw(c,e,sheet,height){
  if(!(e.hit>0))return false;
  const u=Math.min(1,e.hit/(e.hitDuration||.15));
  const lift=Math.sin(Math.PI*u);
  c.translate(0,-height*.16*lift);
  c.rotate((e.hitDir||1)*(.31*u+.11*lift));
  c.scale(1+.14*u,1-.14*u);
  const i=cells.get(e.kind??e.k);
  if(i===undefined||!sheet?.width)return false;
  const cell=sheet.width/4,size=height*1.26;
  c.drawImage(sheet,i%4*cell,Math.floor(i/4)*cell,cell,cell,-size/2,-size*.91,size,size);
  return true
 }
 return {strike,draw}
})();
