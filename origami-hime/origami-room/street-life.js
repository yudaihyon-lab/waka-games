// Residents use world coordinates and may work across midnight.
const StreetLife=(()=>{
 const people=[
  {id:'chef',name:'パン屋のミナ',hours:[4,19],route:[460,740],lines:['おはよう！　今朝の一番窯、もうすぐよ。','パンの耳？　ふふ、あの黒猫の分なの。']},
  {id:'witch',name:'星読みのルル',hours:[18,6],route:[850,1450],lines:['月への道？　足もとを見てごらん。','森の水たまりに、ひとつずつ月が映るの。','小さいころ、跳び移って遊んだわ。']},
  {id:'fox',name:'配達屋のココ',hours:[7,23],route:[1620,2130],lines:['お届け先が、お月さま！？','紙の荷物は、耳から濡れるよ。','ほら、パンの油紙。包んでおきな。']},
  {id:'cat',name:'黒猫',hours:[0,24],route:[320,820],lines:['……にゃ？','（袋から出た紙の耳を、ちょい、ちょい）']}
 ];
 let near,talking,line,loaded;
 function load(){
  if(loaded)return;
  loaded=true;
  people.forEach((p,i)=>{
   p.x=p.route[0]+(p.route[1]-p.route[0])*.55;p.dir=i%2?-1:1;p.phase=0;p.wait=1+i;p.alpha=0;
   if(p.id!=='cat')R.load(PAPER_GIRLS.filter(s=>s.id===p.id),img,mk,'../paper-girls/assets').then(([r])=>p.rig=r).catch(console.warn)
  })
 }
 function talk(){
  if(talking){if(++line>=talking.words.length)talking=null;return true}
  if(!near)return false;
  talking=near;line=0;const hour=adventureTime.read().hour;talking.words=talking.id==='chef'&&hour>=11?['いらっしゃい！　くるみパン、焼けたよ。',talking.lines[1]]:talking.id==='fox'&&hour<18?['いい匂いでしょ？　パン屋さんのお届けもの！',talking.lines[1]]:talking.lines;face=Math.sign(near.x-x)||1;near.dir=-face;speed=0;release();key.clear();return true
 }
 function update(dt,h){
  near=null;
  for(const p of people){
   const [a,b]=p.hours,on=a<b?h>=a&&h<b:h>=a||h<b;
   p.alpha=clamp(p.alpha+dt*(on?1:-1),0,1);
   if(!p.alpha||!p.rig&&p.id!=='cat')continue;
   const d=Math.abs(x-p.x);
   p.moving=false;
   if(d<155&&on){
    if(!near||d<Math.abs(near.x-x))near=p;
    if(d>10)p.dir=Math.sign(x-p.x);
    p.wait=.6;continue
   }
   if((p.wait-=dt)>0)continue;
   p.moving=true;p.phase+=dt*1.42;
   p.x+=dt*p.dir*(p.id==='cat'?110:78);
   if(p.x<=p.route[0]||p.x>=p.route[1]){
    p.x=clamp(p.x,...p.route);p.dir*=-1;p.wait=2.8
   }
  }
 }
 function cat(p){
  c.save();c.translate(p.x,737);c.scale(p.dir,1);
  const fur='#27233b',bob=Math.sin(time*3)*1.4;
  function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
  c.lineCap='round';c.strokeStyle=fur;c.lineWidth=10;c.beginPath();c.moveTo(-12,-14);c.bezierCurveTo(-50,-9,-52,-62,-36+Math.sin(time*3)*9,-50);c.stroke();
  for(let s of [-1,1])oval(s*14+(p.moving?s*6*Math.sin(p.phase*6):0),-5,7,6,fur);
  c.translate(0,bob);oval(-2,-20,26,17,fur);oval(13,-31,14,5,'#ce4439');
  c.fillStyle=fur;c.fill(new Path2D('M-5 -44L-6 -70L11 -58L30 -69L33 -43Z'));
  oval(14,-46,22,17,fur);
  for(let i of [10,26])oval(i,-47,3,time%4<.15?1:5,'#ffdc80');
  oval(18,-40,2,1,'#ffac98');oval(19,-27,4,4,'#ffc855');c.restore()
 }
 function paint(scroll,front,lamps){
  c.save();c.translate(-scroll,0);
  if(!front)for(const u of [84,813,1902])plume(c,u,46,85,22,54+16*Math.sin(time*.4),u*.03,.65);
  for(const p of people){
   if((p.id==='cat')!==front||!p.alpha||!front&&!p.rig)continue;
   c.save();c.globalAlpha=p.alpha;
   glow(c,p.x,front?737:654,front?45:65,11,'16,8,39',.8);
   if(front)cat(p);
   else SceneLight.actor(c,p.x,654,SceneLight.sample(p.x,adventureTime.read(),lamps),c=>R.draw(c,p.rig,{x:p.x,y:654,scale:.46,dir:p.dir,phase:p.phase,mode:p.moving?'walk':'idle',speed:p.moving?78:0,idleTime:time}));
   c.restore()
  }
  c.restore()
 }
 function bubble(scroll){
  if(!talking)return;
  let u=talking.x-scroll,v=talking.id==='cat'?452:Math.max(380,Math.min(450,126+cameraCrop()+16));
  const scale=W/1408;
  c.save();c.translate(u,v);c.scale(scale,scale);c.translate(-u,-v);c.font='bold 26px "Yu Mincho",serif';
  const msg=talking.words[line],w=c.measureText(msg).width+75,l=clamp(u-w/2,u+(18-u)/scale,u+(W-18-u)/scale-w);
  c.fillStyle='#fff0cb';c.shadowColor='#220f25aa';c.shadowBlur=14;
  c.beginPath();c.roundRect(l,v-126,w,126,15);c.fill();c.shadowBlur=0;
  c.beginPath();c.moveTo(u-25,v-2);c.lineTo(u+12,v+30);c.lineTo(u+9,v-2);c.fill();
  c.fillStyle='#49312a';c.fillText(msg,l+30,v-32);c.font='bold 21px serif';c.fillStyle='#9a532b';c.fillText('◆ '+talking.name,l+28,v-83);c.restore()
 }
 function space(dt){const target=talking.x-face*128;x+=(target-x)*(1-Math.exp(-dt*14))} return {get chef(){return people[0].rig},space,load,talk,update,paint,bubble,get busy(){return !!talking},get focus(){return talking||near},get near(){return !!near}}
})();


