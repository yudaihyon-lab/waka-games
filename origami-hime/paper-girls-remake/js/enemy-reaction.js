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
 function strike(e,dir,heavy=false,knock=1,dz=0,smash=false,rapid=false){
  // 技のカットイン中も反動とは独立して消灯する。
  e.flashStart=performance.now();
  e.flashMs=heavy||smash?165:rapid?48:105;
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
 function intensity(e){
  if(!e.flashMs)return 0;
  const u=Math.max(0,1-(performance.now()-e.flashStart)/e.flashMs);
  return (e.flashMs===48?.42:1)*Math.min(1,u*1.45)
 }
 // 暗幕の上にも命中位置を残す。連突きは小さく、決め技は長い光芒。
 function glint(c,e,x,y,height){
  const light=intensity(e);
  if(!light)return;
  const r=Math.min(98,height*(e.flashMs===165?.92:.56))*(1.16-.3*light);
  c.save();
  c.translate(x,y-height*.48);
  c.rotate(-.32);
  c.globalAlpha*=light;
  c.globalCompositeOperation='lighter';
  const glow=c.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,'#fffce4');
  glow.addColorStop(.32,'#ffbc4577');
  glow.addColorStop(1,'#ff901000');
  c.fillStyle=glow;c.fillRect(-r,-r,2*r,2*r);
  c.fillStyle='#fffce9';
  c.beginPath();
  for(let i=0;i<4;i++){
   c.lineTo(i%2?r*.72:r*1.28,0);c.lineTo(r*.09,r*.09);
   c.rotate(Math.PI/2)
  }
  c.fill();c.restore()
 }
 // Draw from a shared foot anchor. Missing art still gets recoil.
 function draw(c,e,sheet,height){
  if(!(e.hit>0))return false;
  const light=intensity(e);
  if(light)c.filter='brightness('+(1+light*4)+')';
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
 // Two pulses in the last 460 ms. Only paint onto an isolated sprite layer.
 function warning(e){
  if(e.boss||e.hit>0||!(e.wind>0&&e.wind<.46))return 0;
  return .72*Math.sin(e.wind*Math.PI/.23)**2
 }
 function tint(c,alpha){
  if(!alpha)return;
  c.save();c.resetTransform();c.globalCompositeOperation='source-atop';
  c.globalAlpha=alpha;c.fillStyle='#ff1e12';c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()
 }
 let lane;
 function laneSprite(c,e,img,w,h){
  const alpha=warning(e);
  if(!alpha)return c.drawImage(img,-w/2,-h,w,h);
  if(!lane){lane=document.createElement('canvas');lane.width=lane.height=192}
  const g=lane.getContext('2d');
  g.clearRect(0,0,192,192);g.drawImage(img,0,0,192,192);tint(g,alpha);
  c.drawImage(lane,-w/2,-h,w,h)
 }
 return {strike,draw,glint,intensity,warning,tint,laneSprite}
})();
