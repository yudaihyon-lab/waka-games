// One ink stroke under the move name. Bake the bristles once per title.
const skillCard={title:'居合・一閃'}
function paintCrest(card){
 const ctx=$('crest').getContext('2d')
 ctx.clearRect(0,0,1400,280)
 ctx.save();ctx.scale(2,2)
 const ink=ctx.createLinearGradient(16,0,690,0)
 ink.addColorStop(0,'#040815e6');ink.addColorStop(.5,'#071021')
 ink.addColorStop(.82,'#0c2138db');ink.addColorStop(1,'#18436200')
 ctx.fillStyle=ink
 ctx.fill(new Path2D('M38 72 Q49 60 101 66 Q236 75 418 62 L397 68 L638 52 L571 63 L680 58 Q562 75 473 85 L578 82 L500 95 L609 93 Q392 111 132 116 L57 120 L70 114 L29 116 L37 106 L18 108 Z'))
 // Dry, separated tips follow the sweep rather than outlining the text.
 for(let i=0;i<84;i++){
  const q=i/84,start=15+33*Math.sin(i*22)**2,end=495+193*Math.sin(i*37.3)**2
  ctx.strokeStyle=ink;ctx.globalAlpha=.35+.55*Math.sin(i*13)**2
  ctx.lineWidth=.7+(i%5)*.46
  ctx.beginPath();ctx.moveTo(start,63+q*59)
  ctx.quadraticCurveTo(254,74+q*48,end,48+q*50+4*Math.sin(i*8));ctx.stroke()
 }
 ctx.globalAlpha=1;ctx.fillStyle='#7adffd'
 ctx.fill(new Path2D('M55 125 Q310 113 607 99 Q404 115 55 125'))
 ctx.font='bold 61px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
 ctx.textAlign='center';ctx.fillStyle='#fffdf2';ctx.lineWidth=6
 ctx.lineJoin='round';ctx.strokeStyle='#081021'
 ctx.shadowColor='#071120';ctx.shadowBlur=6
 for(const [i,ch] of Array.from(card.title).entries()){
  ctx.strokeText(ch,185+70*i,97);ctx.fillText(ch,185+70*i,97)
 }
 ctx.restore()
}
function showSkill(age){
 const crest=$('crest'),u=age/SkillMotion.launch
 crest.hidden=u>=1
 if(u>=1)return
 const sweep=1-(1-sat(age/.145))**2,exit=ease((u-.76)/.24)
 crest.style.clipPath='inset(0 '+(100*(1-sweep))+'% 0 0)'
 crest.style.opacity=1-exit
 crest.style.transform='translateX(-50%)'
}
function bladeFlash(age){
 const strength=ease(age/.08)*(1-ease((age-.1)/.29))
 if(!strength||!guardPoint)return
 g.save();g.translate(guardPoint.x,guardPoint.y);g.rotate(-.11);g.scale(.78,.78)
 g.globalCompositeOperation='lighter';g.globalAlpha=strength
 Sen.flare(g,0,0,410,6,'#b8fdff')
 Sen.flare(g,0,0,102,57,'#2f97ff')
 Sen.flare(g,0,0,5,103,'#7dfaff')
 g.fillStyle='white'
 g.fill(new Path2D('M-216 0 L-10 -5 L0 -74 L9 -5 L216 0 L9 5 L0 74 L-10 5 Z'))
 g.restore()
}
let guardPoint
