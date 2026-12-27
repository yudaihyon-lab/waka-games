function frame(ms){
 requestAnimationFrame(frame)
 if(paused){lastT=ms;return}
 const dt=(fan.active?SkillFan.rate:1)*Math.min(.05,(ms-lastT)/1000);lastT=ms
 tick(dt)
 const x=p.x,y=p.z
 function person(){g.save();g.translate(x,y-p.h*.63);g.scale(k,k);actor(faceDir,cycle%1,poseId,poseT,poseId===1||poseId===2?1:0);g.restore()}
 g.drawImage(bg,0,0)
  g.save();g.clip(water)
 RiverFishing.bands(g,bg,time*.46,700,370,580,679,0,1)
 if(x>620&&x<1150){
 g.save();g.globalAlpha=.33;g.translate(0,y*1.72);g.scale(1,-.72);reflect=true;person();reflect=false;g.restore()
 }
 function ring(u,v,r,alpha){g.strokeStyle='rgba(210,245,255,'+alpha+')';g.lineWidth=1.5;g.beginPath();g.ellipse(u,v,r,r*.24,0,0,2*pi);g.stroke()}
 let age=time%4
 if(age<2)ring(852,635,age*43,.52*(1-age/2))
 waves=waves.filter(w=>time-w.born<1.1)
 for(const {u,v,born} of waves){
 let a=(time-born)/1.1;ring(u,v,6+78*a,.9*(1-a));ring(u,v,3+51*a,.58*(1-a))
 }
 g.restore()

 if(enemy.z<y)batDraw()
 g.save();g.translate(x,y);g.scale(seat?107:60,13)
 const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'#120f22aa');grad.addColorStop(1,'#120f2200');g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
 person()
 if(enemy.z>=y)batDraw()
  for(const {u,v,born} of waves){
 const a=(time-born)*3.7;if(a>1)continue
 g.fillStyle='rgba(193,236,255,'+(1-a)+')'
 for(let j=0;j<10;j++){g.beginPath();g.arc(u+Math.cos(j*4)*a*39,v-a*(1-a)*(31+j*9)+7*a*Math.sin(j),1+j%3*.45,0,2*pi);g.fill()}
 }

 if(special&&t-special.at>=Sen.impact)lightSweep(special.x,special.z-76,special.dx*special.reach,special.dz*special.reach,t-special.at-Sen.impact)
 ctrl.drawContacts()
 $('stats').hidden=seat
 const value=p.hp?'HP  '+p.hp+' / 100　回復 '+p.heal:'倒れた　タップで再開'
 if($('stats').textContent!==value)$('stats').textContent=value
 if(!p.hp)$("stats").style.pointerEvents='auto'
 updateButtons();window.ready=true
}
function restart(){location.reload()}
$('stats').onclick=restart
$('help').onclick=menu
addEventListener('keydown',e=>{target=null;if(e.code==='KeyR')restart();if(e.code==='KeyE'&&mask.isPointInPath(water,p.x,p.z))waves.push({born:t,u:p.x,v:p.z})},true)
$('pad').addEventListener('pointerdown',()=>target=null)
$('pad').addEventListener('pointerup',e=>{
 if(!stick||Math.hypot(e.clientX-stick.x,e.clientY-stick.y)>5)return
 const r=screen1.getBoundingClientRect(),x=(e.clientX-r.left)*1672/r.width,z=(e.clientY-r.top)*941/r.height
 if(valid(x,z))target={x,z}
},true)
Promise.all([bg,img,views,bat,hurtArt].map(i=>i.decode())).then(()=>{cacheShade();$('loading').hidden=true;requestAnimationFrame(frame)}).catch(()=>{$('loading').textContent='読み込みに失敗しました。タップで再試行'})
addEventListener('keydown',e=>{if(paused&&e.code==='Escape'&&!e.repeat){e.stopImmediatePropagation();menu()}},true)
let hintTimer
function hint(msg){$('hint').textContent=msg;$('hint').hidden=false;clearTimeout(hintTimer);hintTimer=setTimeout(()=>$('hint').hidden=true,1600)}
const fan=SkillFan.bind($('slash'),{
 enabled:()=>!paused&&p.hp>0&&!special&&!p.slashCd&&!p.melee&&!p.dodge&&!p.h,
 moves:()=>[{id:'閃',cost:''}],start:unlock,
 tap:()=>hint('長押しして「閃」に滑らせ、離して発動'),
 fire:()=>ctrl.actionRequest('slash'),timeout:()=>hint('時間切れ　10秒間は技を使えません')
})
function updateButtons(){
 const d=$('dodge');d.classList.toggle('recovering',p.dodgeCd>0)
 d.style.setProperty('--ready',(100-100*(p.dodgeCd||0)/.7)+'%')
 $('healText').textContent='回復 '+p.heal
 const remaining=Math.max(fan.cooldown,p.slashCd)
 $('slashText').textContent=remaining>0?remaining.toFixed(1):'一閃'
 if(fan.move){
 const m=ctrl.movement(),dx=m.x||(!m.z?p.dir:0),dz=m.z*.55
 let n=0;while(n<490&&valid(p.x+dx*(n+1),p.z+dz*(n+1)))n++
 g.save();g.translate(p.x,p.z);g.rotate(Math.atan2(dz,dx));SkillFan.mark(g,()=>g.rect(0,-34,n*Math.hypot(dx,dz),68));g.restore()
 }
}

$('loading').onclick=restart
document.addEventListener('visibilitychange',resetInput)
document.addEventListener('contextmenu',e=>e.preventDefault())
