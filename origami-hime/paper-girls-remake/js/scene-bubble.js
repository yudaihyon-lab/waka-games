// Match the ivory speech balloons at the entrance to Mitsumata.
// The tail is part of the outline so it casts a single shadow.
function sceneBubble(c,lines,alpha,x,y,rx,ry,size,tipX,tipY){
 if(!alpha)return;
 c.save();c.globalAlpha=alpha;c.translate(x,y);
 const scale=.93+.07*alpha;c.scale(scale,scale);
 const dx=tipX-x,dy=tipY-y;
 const angle=Math.atan2(dy/ry,dx/rx),gap=22/rx;
 c.beginPath();c.ellipse(0,0,rx,ry,0,angle+gap,angle+2*Math.PI-gap);
 c.lineTo(dx,dy);c.closePath();
 c.shadowColor='#301d1166';c.shadowBlur=12;c.shadowOffsetY=5;
 c.fillStyle='#fffbed';c.fill();c.shadowColor='transparent';
 c.font='bold '+size+'px "Noto Serif CJK JP","Yu Mincho",serif';
 c.fillStyle='#35271b';c.textAlign='center';c.textBaseline='middle';
 lines.forEach((line,j)=>c.fillText(line,0,(j-(lines.length-1)/2)*size*1.35));
 c.restore()
}
