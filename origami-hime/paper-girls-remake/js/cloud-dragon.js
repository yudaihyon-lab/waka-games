// A species owns its save keys, growth curve and learnset. Never trust a saved slot blindly.
const PetGrowth=({levels,skills,owned,rest,evolved,xpKey,slotKey,evolutionLevel})=>{
 function growth(p){
  const xp=Number.isSafeInteger(p[xpKey])?Math.max(0,Math.min(levels.at(-1),p[xpKey])):0;
  const next=levels.findIndex(n=>n>xp),full=next<0,level=full?levels.length:next;
  return {xp,level,full,ready:!!owned(p)&&level>=evolutionLevel&&!evolved(p),
   current:full?0:xp-levels[next-1],needed:full?0:levels[next]-levels[next-1]}
 }
 function learned(p,slot){
  if(!owned(p))return [];
  const level=growth(p).level;
  return skills.filter(s=>s.slot===slot&&level>=s.level&&(evolved(p)||s.initial))
 }
 function equipped(p,slot){
  if(!owned(p)||(!evolved(p)&&slot!=='support'))return;
  const id=p[slotKey]?.[slot];
  const choice=id&&skills.find(s=>s.id===id&&s.slot===slot);
  if(choice&&(choice.initial||evolved(p)&&p[xpKey]>=levels[choice.level-1]&&Number.isSafeInteger(p[xpKey])))return choice;
  return skills.find(s=>s.slot===slot&&s.default&&(s.initial||evolved(p)))
 }
 function equip(p,slot,id){
  if(!learned(p,slot).some(s=>s.id===id))return false;
  p[slotKey]={...p[slotKey],[slot]:id};return true
 }
 function earn(p,amount){
  if(!owned(p)||rest(p)||!Number.isSafeInteger(amount)||amount<=0)return;
  const before=growth(p);
  if(before.full)return;
  p[xpKey]=Math.min(levels.at(-1),before.xp+amount);
  const after=growth(p);
  if(after.level>before.level)return after
 }
 return {growth,learned,equipped,equip,earn}
};
// Coordinates on the 1024 x 512 tree ring. The seal is scenery, never a combat obstacle.
const CloudDragon=(()=>{
 const seal={x:512,z:151,name:'琥珀に触れる'},key='21-0';
 const cooldown=8,refill=5;
 const swift=p=>!!p.cloudDragon&&p.cloudForm==='swift';
 const {growth,learned,equipped,equip,earn}=PetGrowth({
  owned:p=>p.cloudDragon,rest:p=>p.cloudRest,evolved:swift,xpKey:'cloudXp',slotKey:'cloudSkills',evolutionLevel:5,
  levels:Array.from({length:20},(_,i)=>i*(16+4*i)),
  skills:[
   {id:'guard',slot:'support',level:1,initial:true,default:true,name:'雲の守り',detail:'敵弾を吸い込んでインクを5回復。8秒に1回、進化後は6秒に1回。'},
   {id:'calm',slot:'support',level:8,name:'朝凪',detail:'尻尾に包まれている間、2秒ごとにインクを2回復。'},
   {id:'counter',slot:'combat',level:5,default:true,name:'風返し',detail:'敵弾を吸い込み、近くの敵に風の刃で反撃。6秒に1回。'},
   {id:'dive',slot:'combat',level:12,name:'天翔',cd:8,hits:[.55],power:1.65,radius:138,detail:'急降下して着地点の敵を吹き飛ばす。8秒に1回。'},
   {id:'breath',slot:'combat',level:16,name:'竜の息吹',cd:11,hits:[.32,.55,.78,1.01,1.24],power:.56,radius:112,detail:'前方を走る竜巻で最大5回攻撃。11秒に1回。'},
   {id:'dance',slot:'combat',level:20,name:'天空乱舞',cd:16,hits:[.84,1.13,1.42],power:1.45,radius:235,detail:'白竜の残像をまとい、敵の群れを3度切り抜ける。16秒に1回。'}
  ]
 });
 const effect=p=>['support','combat'].map(k=>equipped(p,k)?.name).filter(Boolean).join(' ／ ');
 function calm(p,actor,wrapped,dt,capacity){
  if(!wrapped||p.cloudRest||actor.mp>=capacity||equipped(p,'support')?.id!=='calm'){
   actor.calmTime=0;return 0
  }
  actor.calmTime=(actor.calmTime||0)+dt;
  if(actor.calmTime<2)return 0;
  actor.calmTime-=2;
  const n=Math.min(2,capacity-actor.mp);actor.mp+=n;return n
 }
 const young={size:98,behind:105,above:160},adult={size:148,behind:172,above:196};
 const flight=p=>swift(p)?adult:young;
 function counterTarget(actor,enemies,eligible){
  let nearest,range=700;
  for(const e of enemies){
   if(e.born>0||!eligible(e))continue;
   const d=Math.hypot(e.x-actor.x,e.z-actor.z);
   if(d<range){range=d;nearest=e}
  }
  return nearest
 }
 // Attacks lock on at launch. A moving enemy can escape the marked area.
 function cast(p,actor,enemies,eligible){
  if(!swift(p)||p.cloudRest||actor.hp<=0||actor.petCd>0)return;
  const skill=equipped(p,'combat');
  if(!skill?.hits)return;
  const target=counterTarget(actor,enemies,eligible);
  if(!target)return;
  const distance=Math.hypot(target.x-actor.x,target.z-actor.z);
  if(distance>510)return;
  actor.petCd=skill.cd;
  const max=skill.hits.at(-1)+.44;
  return {type:'dragonCast',skill,max,nextHit:0,life:max,x:target.x,z:target.z,ox:actor.x,oz:actor.z,
   dir:Math.sign(target.x-actor.x)||actor.dir,face:actor.dir}
 }
 function center(fx,age){
  if(fx.skill.id!=='breath')return fx;
  const u=.36+.88*smooth((age-.18)/1.16);
  return {x:fx.ox+(fx.x-fx.ox)*u,z:fx.oz+(fx.z-fx.oz)*u}
 }
 function strike(fx,dt,enemies,eligible,hit){
  const age=fx.max-fx.life,{skill}=fx;
  while(skill.hits[fx.nextHit]<=age+dt){
   const point=skill.hits[fx.nextHit++];
   const at=center(fx,point);
   for(const e of enemies){
    if(!eligible(e)||e.born>0||Math.hypot(e.x-at.x,e.z-at.z)>skill.radius+(e.r||0))continue;
    hit(e,skill,fx.dir)
   }
  }
 }
 function blade(c){
  c.save();c.shadowBlur=0;
  c.save();c.globalCompositeOperation='lighter';
  Sen.flare(c,-13,0,106,53,'#168cfa');
  for(let i=-2;i<=2;i++){
   c.fillStyle=i?'#80fffdb5':'#fffad1';c.beginPath();c.moveTo(18,0);
   c.lineTo(-145+19*Math.abs(i),i*16);c.lineTo(-20,i*9+4);c.fill()
  }
  c.restore();
  for(const [color,w] of [['#1684af88',13],['#78fff1',7],['#ffffec',2]]){
   c.strokeStyle=color;c.lineWidth=w;
   c.beginPath();c.moveTo(-42,-38);c.quadraticCurveTo(58,0,-42,38);c.stroke()
  }
  c.fillStyle='#fff8d9';
  for(let i=-1;i<=1;i++){
   c.beginPath();c.moveTo(-5,14*i);c.lineTo(-85,22*i);c.lineTo(-24,14*i+4);c.fill()
  }
  c.restore()
 }
 function evolve(p){
  if(!growth(p).ready)return false;
  p.cloudForm='swift';
  return true
 }
 function sprite(c,img,evolved,sleep,h){
  if(evolved){
   const k=img.width/1536;
   c.drawImage(img,180*k,(sleep?538:0)*k,1110*k,(sleep?486:535)*k,-.86*h,-.425*h,1.72*h,sleep?.75*h:.83*h)
  }else c.drawImage(img,sleep?img.width/2:0,0,img.width/2,img.height,-.75*h,-h/2,1.5*h,h)
 }
 function bloom(c,t){
  const u=unit(t/1.4),spread=1-(1-u)**3;
  c.save();c.globalCompositeOperation='screen';
  const halo=c.createRadialGradient(0,0,0,0,0,48);
  halo.addColorStop(0,'#fff4b6');halo.addColorStop(1,'#fff4b600');
  c.globalAlpha=1-u;c.fillStyle=halo;c.fillRect(-48,-48,96,96);c.restore();
  c.save();c.globalAlpha=(1-u)**.6;
  for(let i=0;i<22;i++){
   const a=i*2.4+u,r=spread*(45+i%4*12);
   c.save();c.translate(r*Math.cos(a),.7*r*Math.sin(a));c.rotate(a+t*4);
   c.fillStyle=['#f6b431','#a82116','#fcffff'][i%3];
   c.beginPath();c.moveTo(-4,0);c.lineTo(3,-2);c.lineTo(1,2);c.fill();c.restore()
  }
  c.restore();c.globalAlpha=smooth(t/.36)
 }
 function absorb(profile,actor,shot){
  if(!profile.cloudDragon||profile.cloudRest||actor.cloudCd>0||shot.owner!=='enemy'||shot.h<=12)return false;
  const guard=equipped(profile,'support')?.id==='guard';
  const counter=equipped(profile,'combat')?.id==='counter'&&!(actor.petCd>0);
  if(!guard&&!counter)return false;
  actor.cloudCd=swift(profile)?6:cooldown;
  if(counter)actor.petCd=6;
  actor.cloudCounter=counter;
  return true
 }
 const unit=x=>Math.max(0,Math.min(1,x));
 function smooth(x){x=unit(x);return x*x*(3-2*x)}
 function action(profile,area,pos,foes){
  if(area?.id!==21||profile.cloudDragon||foes.some(e=>e.kind==='amberKing'&&e.hp>0))return;
  if(Math.hypot(pos.x-seal.x,pos.z-seal.z)>68)return;
  return profile.woodland?.defeated?.[key]!=null?'free':'fall'
 }
 function light(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function amber(c,img,x,z,time){
  c.save();c.translate(x,z);
  light(c,0,-60,99,'#ffb324a6');
  c.drawImage(img,-51,-132,102,136);
  for(let i=0;i<11;i++){
   const f=(time*.26+i*.37)%1;
   c.globalAlpha=Math.sin(f*Math.PI);
   light(c,49*Math.sin(i*33+f),-120*f,3,'#fffbd4')
  }
  c.restore()
 }
 function fly(c,img,x,y,dir,h,time,evolved=false){
  if(!img)return;
  c.save();c.translate(x,y+h*.065*Math.sin(time*3));c.scale(dir,1);
  sprite(c,img,evolved,false,h);
  c.restore()
 }
 // Work in the dragon's facing direction. The sprite's smile is at (270,97) on a 480x320 frame.
 function inhale(c,img,x,y,scale,fx,startX,startY,drawShot,evolved=false,pose=evolved?adult:young,drawRig){
  const age=fx.max-fx.life,dir=fx.dir;
  const lean=smooth(age/.17)*(1-smooth((age-.38)/.28));
  const open=smooth(age/.12)*(1-smooth((age-.34)/.09));
  const pop=Math.sin(Math.PI*unit((age-.35)/.28));
  const h=scale*(pose.size+lean*24+pop*9),tilt=.48*lean-.23*pop;
  const ox=x-dir*scale*(pose.behind-16*lean+8*pop),oy=y-scale*(pose.above-17*lean+14*pop);
  const mx=h*(evolved?.64:.094),my=h*(evolved?-.02:-.195);
  c.save();c.translate(ox,oy);c.scale(dir,1);c.rotate(tilt);
  if(drawRig)drawRig(h/pose.size);else fly(c,img,0,0,1,h,0,evolved);
  if(open){
   c.fillStyle='#562f35';c.beginPath();c.ellipse(mx,my,h*.032,h*.032*open,-.13,0,2*Math.PI);c.fill();
   light(c,mx+3,my+2,h*.14*open,'#93ffffad')
  }
  c.restore();
  const tx=ox+dir*(mx*Math.cos(tilt)-my*Math.sin(tilt)),ty=oy+mx*Math.sin(tilt)+my*Math.cos(tilt);
  const u=unit(age/.37),dx=startX-tx,dy=startY-ty;
  c.save();c.translate(tx,ty);c.scale(dir,1);
  if(u<1){
   const path=v=>[dx*dir*(1-v)+scale*62*Math.sin(Math.PI*v),dy*(1-v)-scale*91*Math.sin(Math.PI*v)];
   const v=u*u*.6+u*.4;
   c.lineCap='round';
   for(let j=-1;j<=1;j++){
    c.beginPath();
    for(let i=0;i<=24;i++){
     const q=unit(v-.25+i/24*.25),[a,b]=path(q);
     c.lineTo(a+j*13*Math.sin(Math.PI*q*3)*(1-q),b+j*10*Math.sin(q*Math.PI))
    }
    c.lineWidth=j?2:5;c.strokeStyle=j?'#aeffffaa':'#f1ffffdc';c.stroke()
   }
   const [a,b]=path(v),[nextX,nextY]=path(v+.01);
   light(c,a,b,36*(1-v)+15,'#46efffc9');
   drawShot(fx.shot,a,b,Math.atan2(nextY-b,nextX-a),1-v*v)
  }else if(pop){
   c.globalAlpha=pop;
   light(c,0,0,42*scale,'#ceffff');
   c.strokeStyle='#b6faff';c.lineWidth=2;c.beginPath();c.arc(0,0,scale*(9+100*(age-.37)),0,Math.PI*2);c.stroke();
   c.fillStyle='white';
   for(let i=0;i<6;i++){
    c.rotate(Math.PI/3);
    c.fillRect(-1,scale*(16+120*(age-.37)),2,9*pop)
   }
  }
  c.restore()
 }
 // Time since impact, in screen space.
 function impact(c,x,y,t){
  if(t<-.8||t>1)return;
  c.save();c.translate(x,y);c.scale(1,.44);
  const r=45+179*smooth(1+t/.8);
  c.globalAlpha=unit(1-t*3);
  light(c,0,0,r,'#160d1bfa');
  if(t>=0){
   c.globalAlpha=unit(1-t*2);
   c.strokeStyle='#ffe2a2';c.lineWidth=16*(1-t);
   c.beginPath();c.arc(0,0,75+680*t,0,Math.PI*2);c.stroke();
   c.scale(1,1/.44);
   for(let i=0;i<58;i++){
    const a=i*2.4,d=(80+430*t)*(1+i%5*.07);
    const u=d*Math.cos(a),v=d*.36*Math.sin(a);
    c.globalAlpha=unit(1-t)*.72;
    light(c,u,v-90*t,55+t*40,'#f7d490');
    c.save();c.translate(u,v-t*(270+i%8*55)+680*t*t);
    c.rotate(a+8*t);c.fillStyle=['#ffb54d','#763919','#d08741'][i%3];
    c.fillRect(-9,-4,10+i%12,5+i%4);c.restore()
   }
  }
  c.restore()
 }
 function cracks(c,t){
  c.save();c.translate(697,361);c.strokeStyle='#fffde1';c.shadowColor='#ffe336';c.shadowBlur=13;
  for(let i=0;i<8;i++){
   const f=smooth((t-.78-(i%3)*.37)/.34);
   if(!f)continue;
   c.save();c.rotate(-1.25+i*.34);c.lineWidth=2+i%3;
   c.beginPath();c.moveTo(0,0);
   for(let j=1;j<=12*f;j++){
    const x=41*j,y=18*Math.sin(j*13.6+i*3);
    c.lineTo(x,y);
    if(j%4===2){c.lineTo(x+40,y+36);c.lineTo(x,y)}
   }
   c.stroke();c.restore()
  }
  light(c,0,0,80+smooth((t-1.55)/.48)*800,'#ffffef');c.restore()
 }
 function portrait(c,A,t){
  const wake=t-2.05;
  c.save();
  const zoom=wake<0?1+t*.038:1.16-.16*smooth(wake/2.6);
  c.translate(640,360);c.scale(zoom,zoom);c.translate(-640,-360);
  c.drawImage(wake<0?A.cloudTouch:A.cloudWake,0,0,1280,720);
  if(wake<0)cracks(c,t);
  c.restore();
  if(wake>=0&&wake<1.6){
   for(let i=0;i<42;i++){
    const a=2.4*i,r=120+wake*(350+103*(i%6));
    c.save();c.globalAlpha=unit(1.5-wake);
    c.translate(670+Math.cos(a)*r,350+Math.sin(a)*r*.7+180*wake*wake);
    c.rotate(a+4*wake);c.fillStyle='#ffb42dda';c.strokeStyle='#fff5ae';
    c.beginPath();c.moveTo(-10,0);c.lineTo(5,-14);c.lineTo(9,7);c.closePath();c.fill();c.stroke();c.restore()
   }
  }
  const white=unit(1-Math.abs(wake)/(wake<0?.22:.67));
  c.fillStyle='rgba(255,253,230,'+white+')';c.fillRect(0,0,1280,720)
 }
 function orbit(c,img,x,y,t,time){
  const phase=smooth(t/2.35)*Math.PI*2;
  const radius=85+105*Math.sin(phase/2);
  const dx=-radius*Math.cos(phase),dy=-136-85*Math.sin(phase)-90*(1-smooth(t));
  c.save();c.globalAlpha=smooth(t/.3);
  for(let i=1;i<=14;i++){
   const a=phase-i*.044;
   light(c,x-radius*Math.cos(a),y-136-85*Math.sin(a),12-i*.65,'#fffad7')
  }
  fly(c,img,x+dx,y+dy,Math.sin(phase)>=0||t>2.16?1:-1,83-17*Math.sin(phase),time);
  c.restore();
  return {x:x+dx,y:y+dy}
 }
 return {cast,center,strike,calm,equip,equipped,learned,flight,counterTarget,blade,bloom,growth,earn,evolve,swift,sprite,inhale,absorb,refill,effect,seal,key,action,amber,fly,impact,portrait,orbit,smooth}
})();
