(function(root){'use strict';
// 宵祭りの里 ― 追加章。既存のアリーナ本体(arena02.js)には手を入れずに読み込む。
const FESTIVAL={
  field:{
    name:'宵祭りの里',sub:'提灯の灯る夜',bg:'art/festival-field.webp',color:'#ffcf8a',
    palette:['#8e2f3f','#ffb45e','#3b2a5e'],portal:0,enemies:['chochin','kingyo','omen','taiko','hyoshigi','nezumi','kitsune','matsuri'],
    material:'祭りのかけら'
  },
  missions:[
    {name:'屋台通り',sub:'提灯の並ぶ露店を抜けて',light:'#ffd9a0'},
    {name:'社の石段',sub:'宵闇の龍を討伐',light:'#ffb27a'}
  ],
  gates:[
    {kind:'prevField',name:'青晶の洞窟へ',sub:'前のフィールド'},
    {kind:'mission0',name:'屋台通り',sub:'ステージ 1'},
    {kind:'mission1',name:'社の石段',sub:'ステージ 2'},
    {kind:'endField',name:'龍の間',sub:'宵闇の龍が眠る'}
  ],
  trail:[
    [[.06,.80,24],[.13,.79,27],[.22,.76,30],[.31,.72,29],[.30,.70,26],[.24,.62,24],[.27,.53,24],[.35,.47,24],[.44,.43,25],[.52,.41,25],[.60,.38,24],[.66,.33,24],[.71,.30,25],[.72,.28,24],[.78,.32,19],[.83,.40,22],[.87,.48,23],[.90,.52,20]],
    [[.72,.28,24],[.76,.22,22],[.80,.17,23],[.85,.13,24],[.89,.11,22],[.92,.24,24]]
  ],
  materials:{festival:'祭りのかけら',scale:'龍のうろこ'},
  enemyHp:{chochin:172,kingyo:126,omen:206,taiko:238,hyoshigi:150,nezumi:118,kitsune:196,matsuri:265},
  boss:{kind:'ryu',name:'宵闇の龍',base:980,perMission:120,perDifficulty:300,r:92},
  recommended:[6,6]
};

// 宵闇の龍は、紙細工の体を蛇腹のように折りながら漂う。
const RYU_SPEC={segments:11,bodyR:19,segArc:.42,fold:1.0,headR:30,wingR:52,glow:'#ffb06a'};
function drawRyu(c,e,x,y,sc){
 const boss=!!e.boss,seed=e.seed||0,phase=t*1.7+seed;
 const R=RYU_SPEC.bodyR*sc,H=RYU_SPEC.headR*sc,dir=e.dir||-1;
 const stepBody=(i)=>{const u=i/(RYU_SPEC.segments-1),a=phase-i*RYU_SPEC.segArc;
  return {x:x+dir*((i-3)*R*.92)+Math.sin(a)*R*.26,y:y-Math.sin(u*Math.PI)*R*.55+Math.cos(a)*R*.30};};
 const pts=[];for(let i=0;i<RYU_SPEC.segments;i++)pts.push(stepBody(i));
 c.save();
 c.globalAlpha=.5;c.strokeStyle='#3a1f38';c.lineWidth=R*1.5;
 c.beginPath();for(let i=0;i<pts.length;i++){const q=pts[i];i?c.lineTo(q.x,q.y+R*.5):c.moveTo(q.x,q.y+R*.5)}c.stroke();
 c.globalAlpha=1;
 for(let i=pts.length-1;i>=0;i--){const q=pts[i],u=i/(pts.length-1);
  const w=R*(1.02-u*.55),h=R*(.86-u*.34);
  c.save();c.translate(q.x,q.y);c.rotate(Math.sin(phase-i*RYU_SPEC.segArc)*.28);
  c.fillStyle=i%2?'#2f2450':'#3d2c5e';
  c.beginPath();c.moveTo(-w,-h*.5);c.lineTo(w*.9,-h*.4);c.lineTo(w,h*.5);c.lineTo(-w*.85,h*.55);c.closePath();c.fill();
  c.fillStyle='#ffcf8a';c.globalAlpha=.55;
  c.beginPath();c.moveTo(-w*.2,-h*.5);c.lineTo(w*.2,-h*.5);c.lineTo(w*.1,-h*.1);c.lineTo(-w*.3,-h*.1);c.closePath();c.fill();c.globalAlpha=1;
  c.restore();}
 c.strokeStyle='#ffe6b0';c.globalAlpha=.8;c.lineWidth=2.4*sc;
 for(let i=0;i<pts.length;i+=1){const q=pts[i],n=3;
  for(let j=0;j<n;j++){const a=(j/(n-1)-.5)*1.1;c.beginPath();c.moveTo(q.x,q.y-R*.42);
   c.lineTo(q.x+Math.sin(a)*R*.5+dir*R*.2,q.y-R*(1.0+Math.cos(a)*.3));c.stroke();}}
 c.globalAlpha=1;
 const flap=Math.sin(t*3.1+seed)*.34,wing=RYU_SPEC.wingR*sc,q0=pts[2];
 for(const s of [-1,1]){c.save();c.translate(q0.x,q0.y-R*.2);c.rotate(s*(.5+flap));
  c.fillStyle='#efe0f2';c.beginPath();c.moveTo(0,0);c.lineTo(wing*.9,-wing*.5);c.lineTo(wing*1.25,wing*.05);c.lineTo(wing*.7,wing*.42);c.closePath();c.fill();
  c.fillStyle='#c9a7d8';c.beginPath();c.moveTo(0,wing*.1);c.lineTo(wing*.7,wing*.05);c.lineTo(wing*.45,wing*.36);c.closePath();c.fill();c.restore();}
 const hd=pts[0],ang=(pts[0].y-pts[1].y)/(pts[0].x-pts[1].x||1)*.5+Math.sin(phase)*.06;
 c.save();c.translate(hd.x,hd.y);c.rotate(ang);c.scale(dir,1);
 c.fillStyle='#2b2148';c.beginPath();c.moveTo(-H*.7,-H*.55);c.lineTo(H*.6,-H*.62);c.lineTo(H*1.05,-H*.1);c.lineTo(H*.95,H*.4);c.lineTo(H*.2,H*.62);c.lineTo(-H*.75,H*.5);c.closePath();c.fill();
 c.fillStyle='#ffbb78';c.globalAlpha=.9;c.beginPath();c.moveTo(-H*.1,H*.02);c.lineTo(H*.72,H*.12);c.lineTo(H*.6,H*.34);c.lineTo(H*.02,H*.3);c.closePath();c.fill();c.globalAlpha=1;
 c.fillStyle='#ffeec2';c.beginPath();c.moveTo(-H*.95,-H*.75);c.lineTo(-H*.3,-H*.92);c.lineTo(-H*.42,-H*.5);c.closePath();c.fill();
 c.fillStyle='#2b2148';c.beginPath();c.moveTo(-H*.98,-1.0);c.lineTo(-H*.34,-1.34);c.lineTo(-H*.44,-.72);c.closePath();c.fill();
 c.fillStyle='#1c1531';c.beginPath();c.arc(H*.34,-H*.22,H*.11,0,Math.PI*2);c.fill();
 c.fillStyle='#ffd06a';c.beginPath();c.arc(H*.36,-H*.24,H*.05,0,Math.PI*2);c.fill();
 c.strokeStyle='#ffe6b0';c.lineWidth=2.2*sc;c.globalAlpha=.9;
 c.beginPath();c.moveTo(H*.7,H*.05);c.bezierCurveTo(H*1.2,0,H*1.5,-H*.3,H*1.7,H*.12);c.stroke();
 c.restore();
 const tail=pts[pts.length-1];c.save();c.translate(tail.x,tail.y);c.rotate(Math.sin(phase*.7)*.4);
 c.fillStyle='#ffd9a0';c.beginPath();c.moveTo(0,-R*.3);c.lineTo(R*1.5,-R*.62);c.lineTo(R*2.4,-R*.2);c.lineTo(R*1.5,R*.12);c.lineTo(0,R*.28);c.closePath();c.fill();c.restore();
 if(boss){c.globalAlpha=.16+Math.sin(t*2.6)*.05;c.fillStyle=RYU_SPEC.glow;
  c.beginPath();c.ellipse(x,y-R*.3,RYU_SPEC.wingR*2.4*sc,RYU_SPEC.wingR*1.5*sc,0,0,Math.PI*2);c.fill();c.globalAlpha=1;}
 c.restore();
}

root.PaperFestival={data:FESTIVAL,drawRyu,RYU_SPEC};
})(globalThis);
