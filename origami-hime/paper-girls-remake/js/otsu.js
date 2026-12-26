const glyphMoves=[
 {level:1,cost:5,id:'乙',name:'乙斬り',desc:'前方に集中'},
 {level:3,cost:8,id:'回',name:'回斬り',desc:'周囲を二重に斬る'},
 {level:7,cost:10,id:'塵',name:'塵',desc:'前方へ怒涛の二十五連突き'},
 {level:12,cost:13,id:'閃',name:'閃',desc:'画面を横切る居合斬り'},
 {level:9,cost:15,id:'山',name:'山',desc:'三峰で敵を打ち上げる'},
 {level:15,cost:20,id:'雨',name:'雨',desc:'紙剣の雨と巨大な一撃'},
 {level:4,boardOnly:true,cost:9,id:'風',name:'風',desc:'跳び上がり、巨大な竜巻で敵を巻き上げる'},
];
const Ink={
 initial:30,max:999,dropRate:.15,
 capacity(level,p){return Math.min(this.max,this.initial+10*(level-1)+(p?.moonBoard?.bonus.mp||0))},
 refill(level,p){return Math.round(this.capacity(level,p)*.15)},
 rollsOrb(roll=Math.random()){return roll<this.dropRate},
 spend(actor,cost){
  if(!(actor.mp>=cost))return false;
  actor.mp-=cost;
  return true
 },
 recover(actor,level,p){const before=actor.mp;actor.mp=Math.min(this.capacity(level,p),before+this.refill(level,p));return actor.mp-before}
};
const gems=[
 {id:'力',name:'紅の魔石',desc:'攻撃力 ＋５',price:60},
 {id:'技',name:'蒼の魔石',desc:'技の威力 ＋１５％',price:80}
];
const slotCount=rank=>rank===1?1:2;
function initGems(p){
 if(!p.gems){
  p.gems={};
  // Preserve the old exchange, including unused coins and pre-exchange weapon saves.
  for(const [skill,id,weapon] of [['山','力',7],['雨','技',4]]){
   const rank=p.coins?p.coins[skill]:p.ownedWeapons.includes(weapon)?weapon:null;
   if(rank==null)continue;
   p.gems[id]=rank;
   (p.legacySkills??=[]).push(skill)
  }
  delete p.coins
 }
 p.medals??=0
}
function socketed(p,rank){return gems.filter(m=>p.gems[m.id]===rank)}
function gemAttack(p,rank=p.rank){return p.gems['力']===rank?5:0}
function gemSkill(p){return p.gems['技']===p.rank?1.15:1}
function setGem(p,id,rank){
 if(!gems.some(m=>m.id===id)||!Object.hasOwn(p.gems,id))return false;
 if(rank&&(!p.ownedWeapons.includes(rank)||socketed(p,rank).length>=slotCount(rank)))return false;
 p.gems[id]=rank;return true
}
function redeemGem(p,m){
 if(!gems.includes(m)||Object.hasOwn(p.gems,m.id)||p.medals<m.price)return false;
 p.medals-=m.price;p.gems[m.id]=0;return true
}
function knowsSword(m,level,p){
 if(m.id==='乙')return p.otsuLearned!==false;
 if(p.moonBoard)return p.moonBoard.skills.includes(m.id);
 return (!m.boardOnly&&level>=m.level)||!!p.legacySkills?.includes(m.id)
}
function availableGlyphs(p,level){return glyphMoves.filter(m=>knowsSword(m,level,p))}
// Legacy bookmarks start with up to three available moves. An explicit empty list stays empty.
function skillSlots(p,level){
 const choices=availableGlyphs(p,level);
 const ids=Array.isArray(p.skillSlots)?[...new Set(p.skillSlots)].filter(id=>glyphMoves.some(m=>m.id===id)):choices.map(m=>m.id);
 return ids.slice(0,3)
}
function battleMoves(p,level){
 const choices=availableGlyphs(p,level);
 return skillSlots(p,level).map(id=>choices.find(m=>m.id===id)).filter(Boolean)
}
const traceGuides={
 風:{limit:6000,preview:true,
  hints:['左を下へ払う','上を右へ、下まで進んではねる','内側を右から左へ','中央の四角を一周','真ん中を下へ','左から右へ','最後に右下へ払う'],
  paths:['M83 60 Q87 180 57 218','M83 60 H230 Q223 222 248 221 L257 190','M197 88 L116 103','M113 126 H199 V165 H113 Z','M157 99 V202','M100 210 L203 193','M183 178 L211 214'],
  arrows:['M68 136 l10 13 12 -11','M140 49 l14 11 -14 11 M218 149 l11 14 11 -14','M168 82 l-13 13 16 8','M146 115 l14 11 -14 11','M146 145 l11 14 11 -14','M134 193 l16 9 -12 13','M187 202 l12 2 1 -13'],
 },
 塵:{limit:5300,preview:true,
  hints:['上の横線を右へ','左側を下に払う','中段を右・下・左へ','土の縦線を下へ','最後は右へ突き抜けろ！'],
  paths:['M90 64 H236','M90 64 Q93 165 61 210','M92 95 H226 V124 H91','M163 166 V228','M97 228 H230'],
  arrows:['M150 53 l14 11 -14 11','M75 138 l10 15 12 -11','M173 85 l12 10 -12 10 M153 114 l-12 10 12 10','M152 188 l11 14 11 -14','M188 217 l14 11 -14 11'],
 },
 乙:{limit:2000,preview:false,
  hints:["金の点から速く正確になぞると威力アップ！"],
  paths:["M72 62 L232 53 C164 117 67 173 64 207 Q62 229 112 229 L223 228 Q255 228 256 181"],
  arrows:["M124 48 l14 10 -13 12 M153 105 l-5 15 17 -1 M153 218 l14 11 -14 11"],
 },
 回:{limit:3400,preview:false,
  hints:["外枠を時計回りに一周して指を離す","続けて内枠も時計回りに一周！"],
  paths:["M78 58 H242 V222 H78 Z","M122 102 H198 V178 H122 Z"],
  arrows:["M143 47 l14 11 -14 11 M253 135 l-11 14 -11 -14","M153 91 l14 11 -14 11"],
 },
 閃:{limit:4800,preview:true,
  hints:["左の門を下からなぞって離す","右の門を内側からなぞって離す","「人」の左払い","最後に右払い！"],
  paths:["M78 222 V57 H139 V107 H78","M242 107 H181 V57 H242 V222 L226 217","M161 127 Q160 171 111 199","M158 153 Q171 182 208 199"],
  arrows:["M68 163 l10 -14 10 14","M232 155 l10 14 10 -14","M130 161 l3 15 15 -3","M177 195 l14 -3 -2 -14"],
 },
 山:{limit:3700,preview:true,
  hints:["中央をまっすぐ下へ","左を下へ、折り返して右へ","右を下に払って完成！"],
  paths:["M160 45 V208","M77 92 V208 H243","M243 89 V218"],
  arrows:["M148 118 l12 15 12 -15","M66 137 l11 15 11 -15 M122 197 l15 11 -15 11","M232 137 l11 15 11 -15"],
 },
 雨:{limit:4800,preview:true,
  hints:["一画目は左から右へ","左の縦線を下へ","右へ進んで下にはねる","真ん中を下へ、雨を呼べ！"],
  paths:["M79 57 H241","M81 101 V221","M81 101 H239 V221 L222 214","M160 57 V219"],
  arrows:["M143 46 l14 11 -14 11","M70 149 l11 15 11 -15","M181 90 l14 11 -14 11 M228 149 l11 15 11 -15","M149 142 l11 15 11 -15"],
 },
};
function traceGlyph(glyph,resolve,origin,lesson=false,parent=document.body){
 const {paths,arrows,hints,preview,limit}=traceGuides[glyph];
 const veil=document.createElement('div');
 veil.id='otsu';
 veil.innerHTML=`<strong>奥義　${glyph}</strong>
 <svg viewBox="0 0 320 280" aria-label="金の点から${glyph}をなぞる">
  <circle cx="160" cy="140" r="132" stroke="#d7a353" stroke-opacity=".55" fill="#0a1924aa"/>
  <circle cx="160" cy="140" r="124" stroke="#fff2b4" stroke-dasharray="1 9" fill="none"/>
  <g fill="none" stroke-linejoin="round" stroke-linecap="round">
   ${glyph==='塵'?'<path d="M155 37 L169 51 M137 65 V123 M181 65 V123 M116 128 V164 L151 151 M118 142 H144 M178 128 V155 Q178 164 219 159 L225 149 M179 143 L211 132 M119 195 H208" stroke="#ffc775" stroke-width="8"/>':''}
   ${preview?'<path d="'+paths.join(' ')+'" stroke="#fff0c455" stroke-width="10"/>':''}
   ${glyph==='雨'?'<path id="rainDots" d="M108 133 l19 12 M108 174 l19 12 M190 133 l19 12 M190 174 l19 12" stroke="#94eaff" stroke-width="11"/>':''}
   <path id="otsuLine"   d="${paths[0]}" stroke="#f8e7b044" stroke-width="33"/>
   <use href="#otsuLine" stroke="#ffedb0" stroke-width="3" stroke-dasharray="6 9"/>
   <path id="ink" stroke="#ffe077" stroke-width="18" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
   <path id="arrows" d="${arrows[0]}" stroke="#ffe49b" stroke-width="4"/>
  </g>
  <circle opacity="${paths.length>1?0:1}" cx="256" cy="181" r="8" fill="#ffeaba"/>
  <circle id="nib" cx="72" cy="62" r="14" fill="#ffba36" stroke="white" stroke-width="3"/>
 </svg>
 <b>${hints[0]}</b><progress max="1" value="1"></progress>`;
 parent.append(veil);
 if(origin)veil.animate([{transform:'scale(.12)',opacity:.25},{transform:'scale(1)',opacity:1}],{duration:210,easing:'ease-out'}),veil.style.transformOrigin=origin;
 const svg=veil.querySelector('svg'),line=veil.querySelector('#otsuLine'),ink=veil.querySelector('#ink');
 const nib=veil.querySelector('#nib'),bar=veil.querySelector('progress'),hint=veil.querySelector('b');
 let stroke=0,count,guide;
 function prepare(){
  line.setAttribute('d',paths[stroke]);
  ink.setAttribute('d',paths[stroke]);ink.setAttribute('stroke-dashoffset',1);
  const length=line.getTotalLength();count=Math.ceil(length/4);
  guide=Array.from({length:count+1},(_,i)=>line.getPointAtLength(length*i/count));
  nib.setAttribute('cx',guide[0].x);nib.setAttribute('cy',guide[0].y)
 }
 prepare();
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let index=0,last,started,travel=0,error=0,pointer=null,done=false,raf;
 const open=performance.now();
 function end(){
  if(done)return;
  if(lesson&&(index<count||stroke<paths.length-1)){
   pointer=null;started=null;index=travel=error=0;prepare();
   hint.textContent='もう一度、金の点から。'+hints[stroke];
   return
  }
  done=true;cancelAnimationFrame(raf);
  const coverage=(stroke+index/count)/paths.length;
  const ms=performance.now()-(started??open);
  const precision=Math.max(0,1-error/Math.max(1,travel)/36);
  const speed=Math.min(1,Math.max(0,(limit-ms)/(limit-350)));
  const aim=Math.round(60*coverage*precision),fast=Math.round(40*coverage*coverage*speed);
  const power=1+(aim+fast)/100;
  hint.textContent=lesson?(glyph==='乙'?'乙斬り':glyph)+'を覚えた！':'基本100%　正確さ＋'+aim+'%　速さ＋'+fast+'%';
  veil.className='success';
  setTimeout(()=>{veil.remove();resolve(power)},470)
 }
 function tick(){
  const left=1-(performance.now()-(started??open))/(started?limit:3000);
  if(left<=0)return end();
  bar.value=left;raf=requestAnimationFrame(tick)
 }
 const pos=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 svg.onpointerdown=e=>{
  if(done||pointer!==null)return;
  e.preventDefault();last=pos(e);

  if(lesson&&dist(last,guide[0])>25){hint.textContent='金の点から始めよう';return}
  started??=performance.now();pointer=e.pointerId;svg.setPointerCapture(pointer)
 };
 function move(e){
  if(done||e.pointerId!==pointer)return;
  const p=pos(e),d=dist(last,p),steps=Math.ceil(d/4);
  travel+=d;
  if(!lesson&&performance.now()-started>limit)return end();
  for(let i=1;i<=steps;i++){
   const q={x:last.x+(p.x-last.x)*i/steps,y:last.y+(p.y-last.y)*i/steps};
   let best=index;
   for(let j=index+1;j<=Math.min(count,index+8);j++)if(dist(q,guide[j])<dist(q,guide[best]))best=j;
   const gap=dist(q,guide[best]);
   error+=Math.max(0,gap-4)*d/steps;
   if(gap>42)continue;
   index=best
  }
  last=p;
  const complete=dist(p,guide[count])<20&&index>=count-5;
  ink.setAttribute('stroke-dashoffset',complete?0:1-index/count);
  nib.setAttribute('cx',guide[index].x);nib.setAttribute('cy',guide[index].y);
  if(complete){index=count;if(stroke===paths.length-1)end()}
 }
 svg.onpointermove=move;
 svg.onpointerup=e=>{if(e.pointerId===pointer){move(e);
   if(done)return;
   if(index<count||stroke===paths.length-1)return end();
   const outer=ink.cloneNode();outer.removeAttribute('id');ink.before(outer);
   pointer=null;index=0;stroke++;prepare();
   veil.querySelector('#arrows').setAttribute('d',arrows[stroke]);
   hint.textContent=hints[stroke]}};
 svg.onpointercancel=e=>{if(e.pointerId===pointer)end()};
 veil.oncontextmenu=e=>e.preventDefault();
 if(lesson){
  bar.hidden=true;hint.textContent=glyph!=='乙'?'金の点から。'+hints[0]:'金の点から、矢印に沿って一筆で。時間は気にせずに。'
 }else tick()
}

// Draw over a snapshot of the paused field. The three cuts share one damage roll.
const otsuCutEnd=.65,otsuStart=otsuCutEnd-.04;
const otsuHits=[.115,.29,.525].map(t=>otsuStart+t),otsuDuration=otsuStart+1.04;
const kaiRadii=[260,126];
const kaiHits=[otsuStart+.43,otsuStart+.76];
function paintKai(g,pose,cx,cy,sec){
 const fade=Math.min(1,(otsuDuration-sec)/.21);
 g.save();g.translate(cx,cy);g.globalAlpha=fade;
 for(const [i,r] of kaiRadii.entries()){
  const from=i?kaiHits[0]:otsuStart;
  if(sec<from)continue;
  const t=Math.min(1,(sec-from)/(kaiHits[i]-from));
  const corners=[[-r,-r],[r,-r],[r,r],[-r,r],[-r,-r]];
  const k=Math.min(3,Math.floor(t*4)),u=t*4-k;
  const [x,y]=corners[k].map((v,j)=>v+(corners[k+1][j]-v)*u);
  g.beginPath();g.moveTo(-r,-r*.59);
  for(let j=1;j<=k;j++)g.lineTo(corners[j][0],corners[j][1]*.59);
  g.lineTo(x,y*.59);g.lineJoin='round';
  for(const [width,color] of [[32,'#42ddff40'],[12,i?'#ffba46':'#53dbff'],[4,'#fffde8']]){
   g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  // Flecks of folded paper follow the blade and scatter at each corner.
  g.save();g.globalCompositeOperation='lighter';
  for(let j=0;j<48;j++){
   const age=t-j/48;
   if(age<0||age>.65)continue;
   const side=Math.floor(j/12),v=j%12/12;
   const [px,py]=corners[side].map((a,b)=>a+(corners[side+1][b]-a)*v);
   const spin=j*2.4+age*5,size=(1-age/.65)*(j%3+2);
   g.save();g.translate(px+age*85*Math.cos(spin),py*.59-age*100);
   g.rotate(spin);g.fillStyle=i?'#ffc55d':'#75eaff';
   g.beginPath();g.moveTo(-size*3,0);g.lineTo(size,-size);g.lineTo(0,size);g.fill();
   g.restore()
  }
  g.restore();
  for(let j=1;j<=4;j++){
   const age=sec-from-(kaiHits[i]-from)*j/4;
   CombatLight.burst(g,corners[j][0],corners[j][1]*.59,age,i?.85:.67,true)
  }
  if(t<1)pose(x,y*.59,k<2?1:-1,i,u,0)
 }
 CombatLight.burst(g,0,35,sec-kaiHits[1],1.45,true);
 if(sec>=kaiHits[1])pose(0,15,1,2,1,.2);
 g.restore()
}
// Continue at the dash velocity, braking uniformly to rest over the extra distance.
function otsuDash(phase,tail,reach=1){
 if(phase<1||reach<=1)return phase;
 const coast=2*(reach-1)*(otsuHits[2]-.11-otsuHits[1]);
 const t=Math.min(1,Math.max(0,tail/coast));
 return 1+(reach-1)*t*(2-t)
}
function paintOtsu(g,field,cut,pose,cx,cy,sec,kai,drawActors,scene,reach=1){
 const unit=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-unit(x))**3;
 g.save();
 const impact=scene?scene.impact:0;
 const finalAge=sec-(kai?kaiHits[1]:otsuHits[2]);
 const shift=impact*12*Math.sin(sec*143);
 g.translate(shift,impact*7*Math.cos(sec*117));
 if(impact){
  const split=Math.round(field.height*.5);
  g.drawImage(field,0,0,field.width,split,-shift-12,-9,1304,369);
  g.drawImage(field,0,split,field.width,field.height-split,shift-12,360,1304,369)
 }else g.drawImage(field,0,0,1280,720);
 scene?.behind?.(g,sec);
 drawActors();
 g.fillStyle='rgba(6,10,28,'+((scene?.dark??.64)*unit(((scene?scene.duration:otsuDuration)-sec)/.28))+')';g.fillRect(0,0,1280,720);
 if(cut&&sec<otsuCutEnd){
  const k=Math.min(ease(sec/.065),unit((otsuCutEnd-sec)/.055));
  g.save();g.beginPath();
  g.moveTo(0,400-219*k);g.lineTo(1280,320-219*k);g.lineTo(1280,320+219*k);g.lineTo(0,400+219*k);g.closePath();
  g.strokeStyle='#ffca60';g.lineWidth=11;g.stroke();g.clip();
  g.drawImage(cut,-150+140*sec/otsuCutEnd,105,1536,512);
  g.textAlign='center';g.font='bold 106px serif';g.lineWidth=12;g.strokeStyle='#411510';g.fillStyle='#fff2bd';
  const name=scene?scene.name:kai?'回斬り':'乙斬り';g.strokeText(name,1030,425);g.fillText(name,1030,425);
  g.restore()
 }
 if(!scene&&sec>=otsuStart){
  const focus=unit((finalAge+.19)/.12)*unit((otsuDuration-sec)/.19);
  g.fillStyle='rgba(4,1,21,'+focus*.83+')';g.fillRect(0,0,1280,720);
  CombatLight.nova(g,cx,cy+(kai?35:137),finalAge,kai,false)
 }
 if(scene){if(sec>=otsuStart)scene.paint(g,sec,pose)}
 else if(kai&&sec>=otsuStart)paintKai(g,pose,cx,cy,sec);
 else if(sec>=otsuStart){
  const x=cx-248,y=cy-125;
  const start=[otsuStart,otsuHits[0],otsuHits[1]],end=[otsuHits[0],otsuHits[1],otsuHits[2]-.11];
  const step=sec<end[0]?0:sec<end[1]?1:2;
  const phase=unit((sec-start[step])/(end[step]-start[step]));
  const fade=unit((otsuDuration-sec)/.27);
  const burst=unit((sec-end[2])/.11);
  function point(i,u){
   if(i===0)return [x+485*u,y-34*u];
   if(i===1)return [x+485*(1-u)-36*Math.sin(u*Math.PI),y-34+307*u];
   return [x+483*u-49*u**12,y+273-16*u-90*u**14]
  }
  function trail(i,u){
   if(u<=0)return;
   const age=Math.max(0,sec-otsuHits[i]);
   const force=unit(1-age/.22),big=i===2;
   const width=(big?2.4:1.2)*force+.34;
   g.save();g.globalAlpha=fade;
   // A tapered ribbon follows the blade. The last wave runs behind Ash.
   for(const [size,color] of [[27,'#006dff3d'],[14,'#078aff96'],[7,'#36dcff'],[3,'#f4ffff']]){
    g.beginPath();
    for(const sign of [-1,1])for(let j=0;j<=36;j++){
     const f=sign<0?j/36:1-j/36;
     const [a,b]=point(i,u*f);
     const w=sign*size*width*(.08+Math.sin(Math.PI*f)**.65);
     g.lineTo(a+(i===1?w*.56:0),b+w*(i===1?.84:1))
    }
    g.closePath();g.fillStyle=color;g.fill()
   }
   const [tx,ty]=point(i,u);
   g.translate(tx,ty);g.globalAlpha*=force;
   for(let j=0;j<17;j++){
    g.rotate(2.4);g.fillStyle=j%2?'#ffffff':'#65deff';
    g.fillRect(6+age*(160+j*24),-1.7,14+j%6*8,3.4)
   }
   g.restore()
  }
  for(let i=0;i<2;i++)trail(i,unit((sec-start[i])/(end[i]-start[i])));
  trail(2,burst);
  for(let i=0;i<2;i++){
   const [px,py]=point(i,1);
   CombatLight.burst(g,px,py,sec-otsuHits[i],.86,false)
  }
  const hit=sec-otsuHits[2];
  for(let i=0;i<5;i++){
   const [px,py]=point(2,.08+.2*i);
   CombatLight.burst(g,px,py,hit-i*.038,i===4?1.52:.98,false)
  }
  for(let n=4;n>=0;n--){
   if(n&&(phase===1||phase<.06))continue;
   const u=unit(phase-n*.105);
   const [px,py]=point(step,u);
   g.save();g.globalAlpha=n?.35/n:1;
   if(step===2)g.translate(x+569*otsuDash(u,sec-end[2],reach),y+273-16*u);
   else g.translate(px,py);
   if(step===1){
    g.rotate(-2*Math.PI*u);
    g.beginPath();g.arc(0,0,110,-2.3,1.5);
    g.lineWidth=7;g.strokeStyle='#8ceaff';g.stroke()
   }
   pose(0,86,step===1?-1:1,step,u,sec-end[2]);
   g.restore()
  }

 }
 if(!scene)CombatLight.nova(g,cx,cy+(kai?35:137),finalAge,kai,true);
 g.restore()
}
