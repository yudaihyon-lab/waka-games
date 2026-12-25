function drawTownCat(c,p,time,y){
  c.save();c.translate(p.x,y);c.scale(p.dir,1);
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
