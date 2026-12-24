// Reusable scene clips. Sample in seconds. No saved game state or renderer globals.
const AshAct=(()=>{
 const groups=['基本動作','感情','しぐさ'];
 const names='待機 歩く 走る 振り向く しゃがむ ジャンプ 座る 喜ぶ 悲しむ 驚く 怒る 照れる 困る 泣く うなずく 首を振る 首をかしげる 腕を組む 考え込む ため息 手を差し出す'.split(' ');
 const ids='idle walk run turn crouch jump sit joy sad shock angry shy unsure cry nod no tilt fold think sigh offer'.split(' ');
 const clips=ids.map((id,i)=>({id,name:names[i],group:groups[Math.floor(i/7)],duration:[4,4/1.9,6/2.55,2,2.4,1.45,3.5,2.3,3,1.9,2.5,2.8,2.6,3.4,1.8,2,2.4,2.8,3.4,3,2.6][i]}));
 const smooth=n=>{n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)};
 function paint(ctx,w,h,mood,t,level){
  ctx.save();ctx.scale(w/514,h/680);ctx.globalAlpha*=level;
  const oval=(x,y,a,b,color)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,7);ctx.fillStyle=color;ctx.fill()};
  const line=(x,y,a,b,u,v,color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(a,b,u,v);ctx.stroke()};
  const closed=['joy','cry','sigh','shy','blink'].includes(mood),down=['sad','cry','angry','unsure','sigh','shock'].includes(mood);
  if(closed){
   const g=ctx.createRadialGradient(443,256,21,443,256,46);
   g.addColorStop(0,'#ffdbb8');g.addColorStop(.71,'#ffd6ad');g.addColorStop(1,'#ffd6ad00');
   oval(443,256,35,45,g);line(424,264,443,mood==='joy'?234:285,464,259,'#43242a',7);
  }
  if(down){oval(463,322,18,9,'#ffd2a4');line(455,325,465,316,473,324,'#973c30',3)}
  if(mood==='angry')line(425,208,444,209,464,226,'#672e25',8);
  if(mood==='shock')oval(464,321,8,10,'#822f24');
  if(['joy','shy'].includes(mood))oval(419,292,23,12,'#f1716688');
  if(mood==='joy'){oval(464,321,12,9,'#9e3727');oval(464,325,8,4,'#fd9780')}
  if(mood==='cry'||mood==='sad'){const y=286+(t*55%53);oval(431,y,5,8,'#a2e7ff');oval(430,y-3,2,3,'white')}
  ctx.restore()
 }
 function sample(id,t,actor='adventurer'){
  const duration=clips.find(c=>c.id===id).duration;
  const u=t/duration,e=smooth(u*5)*smooth((1-u)*5),sin=Math.sin;
  const o={mode:'idle',speed:0,idleTime:t,phase:0,bow:0,headAngle:0,sink:0,lift:0,facing:1,offset:0};
  let head=0,mood=id;
  const arms=(a,b,x=a,y=b,k=e)=>{o.nearArm=[a,b,k];o.farArm=[x,y,k]};
  switch(id){
   case 'idle':if(t>2.25&&t<2.42)mood='blink';break;
   case 'walk':case 'run':o.mode=id;o.speed=id==='walk'?255:405;o.phase=t*(id==='walk'?1.9:2.55);break;
   case 'turn':o.facing=u>=.32?-1:1;o.lift=Math.max(0,1-Math.pow((u-.32)*8,2))*14;head=-9*e;break;
   case 'crouch':o.sink=32*e;o.bow=18*e;arms(.8,.98);break;
   case 'jump':{
    const a=(t-.23)/.86;
    if(a>=0&&a<1){o.lift=165*4*a*(1-a);o.jump={airborne:true,vy:595*(a*2-1)}}
    else if(a<0)o.sink=17*smooth(t/.23);else o.jump={airborne:false,land:Math.max(0,.18-(t-1.09)),landSpeed:595};
    break
   }
   case 'sit':o.seat=e;o.sink=46*e;head=6*e;arms(.61,1);break;
   case 'joy':o.lift=75*Math.max(0,sin((t-.25)*9))*e;arms(2.58,2.95,-2.48,-2.9);head=-6*e;break;
   case 'sad':head=12*e;o.bow=8*e;o.sink=6*e;break;
   case 'shock':o.lift=48*Math.max(0,1-((t-.38)/.22)**2);o.bow=-12*e;arms(-1.1,-1.42,1.35,2.1);break;
   case 'angry':o.bow=8*e;o.offset=2*sin(t*45)*e;arms(-.8,1.98,.7,1.9);break;
   case 'shy':head=10*e;o.bow=3*sin(t*5)*e;arms(1.1,2.62,.75,2.65);break;
   case 'unsure':head=-8*e;o.bow=5*sin(t*4)*e;arms(-.55,2.9,.66,1.95);break;
   case 'cry':head=9*e;o.bow=7*e;o.sink=(4+3*sin(t*18))*e;arms(1.72,2.52,1.9,2.5);break;
   case 'nod':head=12*e*(.5-.5*Math.cos(u*12.57));break;
   case 'no':o.offset=6*e*sin(u*19);head=5*e*sin(u*19);o.bow=-head*.5;break;
   case 'tilt':head=-12*e;o.bow=4*e;break;
   case 'fold':arms(1.02,2.12,-.35,1.66);head=-4*e;break;
   case 'think':arms(1.4,2.85,.58,1.99);head=7*e;break;
   case 'sigh':head=10*e;o.bow=9*e;o.sink=9*e;break;
   case 'offer':arms(1.18,1.66,.78,1.23);o.bow=5*e;break
  }
  if(actor==='adventurer'){
   o.headAngle=head*Math.PI/180;
   if(['blink','sad','cry','joy','shy','sigh','angry','unsure','shock'].includes(mood))o.facePaint=(c,w,h)=>paint(c,w,h,mood,t,e)
  }else o.bow+=head*.65;
  return o
 }
 return {clips,groups,sample}
})();
