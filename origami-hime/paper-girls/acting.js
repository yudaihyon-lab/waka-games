// Reusable scene clips. Sample in seconds. No saved game state or renderer globals.
const AshAct=(()=>{
 const groups=['基本動作','感情','しぐさ'];
 const names='待機 歩く 走る 振り向く しゃがむ ジャンプ 座る 喜ぶ 悲しむ 驚く 怒る 照れる 困る 泣く うなずく 首を振る 首をかしげる 腕を組む 考え込む ため息 手を差し出す'.split(' ');
 const ids='idle walk run turn crouch jump sit joy sad shock angry shy unsure cry nod no tilt fold think sigh offer'.split(' ');
 const clips=ids.map((id,i)=>({id,name:names[i],group:groups[Math.floor(i/7)],duration:[4,4/1.9,6/2.55,2,2.4,1.45,3.5,2.3,3,1.9,2.5,2.8,2.6,3.4,1.8,2,2.4,2.8,3.4,3,2.6][i]}));
 clips.push({id:'spread',name:'両手を広げる',group:groups[2],duration:3});
 const smooth=n=>{n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)};
 // Map the sheet to the original brow, lash and lip sockets in body space.
 const faces=new Image();
 const faceURL=new URL('assets/adventurer/expressions.webp',document.currentScript.src).href;
 function prepareFaces(){
  if(!faces.src)faces.src=faceURL
 }
 const cells={blink:1,sigh:1,joy:2,sad:3,shock:4,angry:5,shy:6,unsure:7,cry:8};
 const mask=new Path2D('M432 202 Q443 186 448 181 L465 185 Q476 206 472 238 L471 249 Q475 276 489 286 L484 316 Q473 343 451 341 L411 323 L408 312 L416 302 Q391 280 395 239 Q420 228 432 202Z');
 function paint(ctx,w,h,mood){
  if(!faces.naturalWidth){prepareFaces();return}
  const i=cells[mood],sw=faces.naturalWidth/3,sh=faces.naturalHeight/3;
  ctx.save();ctx.scale(w/514,h/680);ctx.clip(mask);
  ctx.drawImage(faces,(i%3)*sw,Math.floor(i/3)*sh,sw,sh,329,181,168,176);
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
   case 'spread':arms(1.55,1.58,-1.55,-1.58);break;
   case 'joy':o.lift=75*Math.max(0,sin((t-.25)*9))*e;arms(2.58,2.95,-2.48,-2.9);head=-6*e;break;
   case 'sad':head=12*e;o.bow=8*e;o.sink=6*e;break;
   case 'shock':o.lift=48*Math.max(0,1-((t-.38)/.22)**2);o.bow=-12*e;arms(-1.1,-1.42,1.35,2.1);break;
   case 'angry':o.bow=8*e;o.offset=2*sin(t*45)*e;arms(-.42,.28,.7,1.9);break;
   case 'shy':head=10*e;o.bow=3*sin(t*5)*e;arms(1.1,2.62,.75,2.65);break;
   case 'unsure':head=-8*e;o.bow=5*sin(t*4)*e;arms(.88,1.98,.62,1.1);break;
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
   if(mood in cells&&e>.12)o.facePaint=(c,w,h)=>paint(c,w,h,mood)
  }else o.bow+=head*.65;
  return o
 }
 return {clips,groups,sample,prepareFaces,expression:mood=>mood in cells?(c,w,h)=>paint(c,w,h,mood):null}
})();
