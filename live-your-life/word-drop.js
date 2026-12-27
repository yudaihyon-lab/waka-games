// Cache the brushwork and bloom once per WORD, independent of device fonts.
function createWordDrop(letter,color){
 const art=document.createElement('canvas')
 art.width=art.height=320
 const c=art.getContext('2d')
 c.scale(2,2);c.translate(80,80)
 const silver=c.createLinearGradient(0,-44,0,44)
 silver.addColorStop(0,'#fff');silver.addColorStop(.65,'#eefaff');silver.addColorStop(1,color)
 c.fillStyle=silver
 c.shadowColor=color
 c.font='bold 88px serif';c.textAlign='center';c.textBaseline='middle'
 const blade=new Path2D(`
 M-35 -33 Q-23 -29 22 -38 L29 -42 Q38 -40 44 -32
 L39 -25 C36 5 34 36 17 44 Q12 46 10 39 L-3 27
 Q17 33 19 22 Q25 8 26 -29 Q-2 -25 -25 -21 Q-32 -23 -35 -33Z
 M-6 -26 Q7 -25 10 -20 L7 -12 Q-4 32 -45 42 Q-11 22 -5 -17Z
 M-31 -12 Q-6 -6 10 7 L14 16 L9 19 Q-5 5 -31 -12Z`)
 for(const blur of [8,2]){
  c.shadowBlur=blur
  if(letter==='刃')c.fill(blade)
  else c.fillText(letter,0,0)
 }
 const pool=c.createRadialGradient(0,0,0,0,0,1)
 pool.addColorStop(0,'white');pool.addColorStop(.28,color);pool.addColorStop(1,'transparent')
 return function drawWord(g,x,z,age,ground=1){
  if(age<=0)return
  const appear=Math.min(1,age*2.5),wave=Math.sin(age*2.4)
  g.save();g.translate(x,z)
  g.globalCompositeOperation='lighter'
  g.save();g.scale(64,13);g.fillStyle=pool
  g.globalAlpha=ground*appear*(.48-.07*wave);g.fillRect(-1,-1,2,2);g.restore()
  for(let i=0;i<8;i++){
   const u=(age*(.33+.04*(i%5))+i*.618)%1
   g.globalAlpha=appear*Math.sin(Math.PI*u)
   g.fillStyle=i%3?color:'white'
   g.save();g.translate(Math.sin(i*17+u)*35,-u*102)
   g.rotate(.45);g.fillRect(-1.5,-3,3,6);g.restore()
  }
  g.globalCompositeOperation='source-over'
  g.globalAlpha=appear
  g.translate(0,-55+wave*4*ground+24*(1-appear)**2)
  g.save();g.scale(52,56);g.fillStyle=pool;g.globalAlpha=appear*.32
  g.fillRect(-1,-1,2,2);g.restore()
  // Project the front faces of a rotating hexagonal crystal.
  const step=Math.PI/3
  g.lineJoin='round'
  function facet(fill,alpha,...points){
   g.beginPath()
   for(const [a,b] of points)g.lineTo(a,b)
   g.closePath();g.fillStyle=fill;g.globalAlpha=alpha*appear;g.fill()
   g.strokeStyle='#d3fbff';g.lineWidth=1.25;g.globalAlpha=appear*.65;g.stroke()
  }
  for(let i=0;i<6;i++){
   const a=age*.63+i*step,b=a+step,n=a+step/2
   if(Math.cos(n)<=0)continue
   const ring=(r,h)=>[22*Math.sin(r),h+4*Math.cos(r)]
   const l=ring(a,-17),r=ring(b,-17),u=ring(a,13),v=ring(b,13)
   const shine=Math.pow(Math.max(0,Math.cos(n+.72)),18)
   facet(color,.75,[0,-34],l,r)
   facet('white',.12+.76*shine,[0,-34],l,r)
   facet('#053765',.82,l,r,v,u)
   facet(color,.13+.56*shine,l,r,v,u)
   facet(color,.48+.4*Math.cos(n-.6),u,v,[0,34])
  }
  // Keep the silver inscription facing the player.
  g.globalAlpha=appear
  g.drawImage(art,-24,-24,48,48)
  g.restore()
 }
}
