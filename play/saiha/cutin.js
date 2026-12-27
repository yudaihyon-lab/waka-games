// The crest stays anchored to the screen even when the cave camera follows the dash.
const skillCard={title:'居合・一閃',reading:'イアイ・イッセン'}
function paintCrest(card){
 const ctx=$('crest').getContext('2d')
 ctx.save();ctx.scale(2,2)
 const trim=ctx.createLinearGradient(0,72,0,137)
 trim.addColorStop(0,'#a0faff');trim.addColorStop(.35,'#048cdb');trim.addColorStop(1,'#072657')
 const wing=new Path2D('M0 101 L-187 99 Q-215 85 -237 96 Q-261 103 -289 80 L-283 93 L-316 77 L-310 90 L-337 80 L-324 99 L-305 98 L-313 107 L-287 102 L-294 112 Q-268 100 -253 110 L-272 119 L-245 119 L-256 131 L-218 118 L-230 133 L-191 117 L0 111 Z')
 ctx.save();ctx.translate(350,0)
 ctx.shadowColor='#020409';ctx.shadowBlur=9
 for(const side of [1,-1]){
  ctx.save();ctx.scale(side,1);ctx.fillStyle=trim;ctx.strokeStyle='#030818';ctx.lineWidth=4
  ctx.stroke(wing);ctx.fill(wing)
  ctx.fillStyle='#050d20';ctx.fill(new Path2D('M-287 96 L-221 108 L-236 101 L-189 108 L-215 119 L-207 112 L-247 115 L-233 111 Z'))
  ctx.restore()
 }
 ctx.restore()
 const ink=ctx.createLinearGradient(90,0,610,0)
 for(const [x,a] of [[0,0],[.13,1],[.87,1],[1,0]])ink.addColorStop(x,'rgba(2,7,20,'+a+')')
 ctx.fillStyle=ink;ctx.fillRect(90,95,520,20)
 ctx.fillStyle='#96eaff';ctx.fillRect(164,112,372,1)
 // Portrait from the current front-facing rig, with the same hair and collar.
 ctx.save();ctx.beginPath();ctx.rect(116,1,116,106);ctx.clip()
 ctx.shadowColor='#060b17';ctx.shadowBlur=7
 ctx.drawImage(img,652,10,290,493,173,2,52,108)
 ctx.drawImage(views,...torsos[0],145,82,61,94)
 ctx.drawImage(views,...headRects[0],129,4,91,108)
 ctx.restore()
 function lettering(text,size,x,y,step){
  ctx.font='900 '+size+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
  ctx.lineJoin='round';ctx.lineWidth=size*.14;ctx.textAlign='center'
  ctx.strokeStyle='#060917';ctx.shadowColor='#000';ctx.shadowBlur=8
  const steel=ctx.createLinearGradient(0,y-size,0,y+4)
  steel.addColorStop(0,'#d2f6ff');steel.addColorStop(.49,'white');steel.addColorStop(1,'#acc8e6')
  ctx.fillStyle=steel
  for(const glyph of text){
   ctx.strokeText(glyph,x,y);ctx.fillText(glyph,x,y);x+=step
  }
 }
 lettering(card.reading,22,249,31,27)
 lettering(card.title,54,251,94,53)
 ctx.translate(526,69);ctx.shadowBlur=0;ctx.fillStyle='#080e1b';ctx.fillRect(-29,-29,58,58)
 ctx.strokeStyle='#b2c7e0';ctx.lineWidth=2;ctx.strokeRect(-26,-26,52,52)
 for(const side of [1,-1]){
  ctx.save();ctx.scale(side,1);ctx.rotate(Math.PI/4)
  ctx.fillStyle='#edfaff';ctx.fill(new Path2D('M0 -29 L5 -19 L3 12 H10 V16 H3 V26 H-3 V16 H-10 V12 H-3 L-5 -19 Z'));ctx.restore()
 }
 ctx.restore()
}
function showSkill(age){
 const crest=$('crest'),u=age/SkillMotion.launch
 crest.hidden=u>=1
 if(u>=1)return
 const enter=1-(1-sat(u/.2))**3,exit=ease((u-.78)/.22)
 crest.style.opacity=enter*(1-exit)
 crest.style.transform='translate(-50%,'+(-10*(1-enter)-13*exit)+'px) scale('+(1.12-enter*.12)+')'
 const flash=ease(age/.085)*(1-ease((age-.14)/.32))
 if(!flash)return
 g.save();g.globalCompositeOperation='lighter'
 // Diagonal highlights run behind the crest, leaving the floor visible.
 g.translate(panX,panY);g.scale(1/view.scale,1/view.scale)
 const w=view.w,h=view.h
 g.transform(1,.18,0,1,0,-.12*h)
 for(let i=0;i<16;i++){
  const y=h*((i*43%79)/100-age*.85)
  g.globalAlpha=flash*(i%3===0?.37:.15)
  Sen.flare(g,w*(i*17%10)/10,y,w*.76,i%4?1.8:21,i%3?'#489fff':'#ffe3a6')
 }
 g.restore()
}
function bladeFlash(age){
 const strength=ease(age/.08)*(1-ease((age-.1)/.29))
 if(!strength||!guardPoint)return
 g.save();g.translate(guardPoint.x,guardPoint.y);g.rotate(-.11)
 g.globalCompositeOperation='lighter';g.globalAlpha=strength
 Sen.flare(g,0,0,410,6,'#b8fdff')
 Sen.flare(g,0,0,102,57,'#2f97ff')
 Sen.flare(g,0,0,5,103,'#7dfaff')
 g.fillStyle='white'
 g.fill(new Path2D('M-216 0 L-10 -5 L0 -74 L9 -5 L216 0 L9 5 L0 74 L-10 5 Z'))
 g.restore()
}
let guardPoint
