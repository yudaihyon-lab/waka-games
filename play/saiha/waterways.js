// Each reach gives a safe stretch of open water in 640 × 360 art space.
// Draw reflections and ripples directly, without sampling the map or moving its banks.
const waterways=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const zones={}
 function zone(id,reaches,falls=[],drops=[],flow=1){
  zones[id]={reaches,falls,drops,flow}
 }
 zone(32,[[117,261,185,266],[202,257,295,266],[306,240,345,251],[329,255,356,260],[490,260,578,266],[543,249,586,256]],
  [[616,197,611,208,10],[601,216,595,227,16],[584,231,580,247,17],[534,226,536,254,4]],[],-1)
 zone(33,[[103,206,135,214],[164,211,222,223],[263,225,332,234],[313,218,375,224],
  [331,229,371,237],[421,223,472,240],[484,227,532,233],[525,235,570,242]],
  [[626,163,618,176,14],[593,189,586,200,27],[575,207,568,224,34]],[],-1)
 zone(34,[[176,241,199,249],[266,219,287,226],[326,193,339,202],[143,273,169,277]],
  [[322,122,320,134,6],[367,122,368,134,6],[318,141,315,158,9],[382,141,384,158,9]])
 zone('hillView',[[157,158,176,165],[198,187,229,191],[331,190,357,195],[385,215,421,225],[248,272,273,286],[342,271,368,293],[343,317,415,326],[252,347,389,356],[479,221,506,234]],
  [[370,84,369,97,12],[431,84,433,97,11],[357,103,355,121,14],[449,103,452,121,13]])
 const channel=[[42,285,565,298],[204,298,554,313],[58,298,123,311]]
 zone(18,channel,[],[[377,167,299],[623,158,286],[287,135,303]])
 zone(19,channel,[],[[50,197,302],[232,169,310],[581,165,292]],-1)
 zone(20,[[52,96,204,110],[20,171,129,214],[85,215,140,273],[143,280,197,319],
  [209,315,447,355],[477,141,639,229],[499,99,563,135],[421,303,539,325]],
  [[538,28,507,91,21],[613,53,582,128,23]],[],-1)
 zone(21,[[44,292,567,302],[210,302,562,314]],[],[[473,202,303],[580,182,307]])
 zone(22,[[4,172,45,276],[16,91,72,107],[113,335,507,358],[580,117,639,215],[598,287,637,339]],[],[[331,58,72],[360,51,73]])
 zone(23,[[305,91,517,118],[429,69,484,85],[584,140,611,233],[8,119,53,213],[52,208,237,240],[103,238,273,272],[52,262,173,305],[10,283,75,328],[220,214,305,257]],
  [[501,67,485,88,17],[533,77,512,98,22],[567,84,544,106,24]],[],-1)
 zone(24,[[337,89,395,245],[425,101,475,235],[505,73,566,175],[527,118,600,178],[448,209,559,244],[360,289,639,307]],
  [[568,30,550,83,17],[618,52,600,114,17]],[[412,122,143],[489,181,202]])
 zone(16,[[127,191,203,198],[196,197,228,206],[261,230,317,241],[299,241,339,255],[292,271,340,292],[271,308,321,325],[277,328,336,358]],
  [[125,129,148,195,19],[163,155,174,192,8]])
 // Raksha: the northern cascades and the river below the forest terrace.
 zone(26,[[85,296,104,302],[110,310,132,318],[141,323,160,329],
  [177,328,215,335],[198,345,217,352],[218,353,234,359],
  [345,122,355,126],[370,87,379,92],[400,33,418,37],[435,14,447,18]],
  [[210,251,197,325,15],[220,248,209,321,6],
   [392,39,384,69,10],[380,74,366,97,6],[364,101,349,122,5],[439,18,429,31,9]])
 zone(35,[[90,272,533,293],[75,293,595,313],[75,314,515,358],[270,225,370,269],[160,234,207,267],[440,233,488,270],[131,125,176,153],[322,129,420,145],[443,128,493,150]],[[317,46,315,65,14],[385,46,389,63,13],[405,46,409,62,9],[296,65,293,91,14],[309,66,306,93,10],[384,68,384,94,10],[404,65,409,92,10],[427,63,433,92,14]])
 zone('marketWater',[[32,302,591,359]])
 zone('gaugeWater',[[205,221,331,225]])
 zone(36,[[151,138,407,208]],[],[],-1)
 zone(37,[[0,140,640,231],[4,300,633,359]])
 zone(38,[[2,154,540,213],[0,338,640,360]])
 zone(39,[[29,144,424,214]])
 zone(40,[[0,146,630,257],[0,318,640,360]],[],[],-1)
 function surface(c,id,t,lite){
  const {reaches,flow}=zones[id],daylight=id>=35&&id<=40||id===16||id===26||id===32||id===33||id===34||id==='hillView'
  c.save()
  c.lineCap='round'
  for(const [x,y,right,end] of reaches){
   const w=right-x,h=end-y
   const count=Math.ceil((w+h)*.24)
   for(let i=0;i<count;i+=lite?2:1){
    const u=(i*.618+x+t*(.04+i%4*.014))%1
    const v=y+h*((i*.7549+y*.126)%1)
    const a=x+(w-10)*(flow>0?u:1-u)
    const peak=Math.sin(t*2.4+i*37+x)*.5+.5
    c.globalAlpha=Math.sin(Math.PI*u)*peak**2*(daylight?.88:.36)
    c.lineWidth=.42+.56*peak
    c.strokeStyle=daylight?'#ddffff':i%4?'#a9c8bc':'#ffdca0'
    c.beginPath();c.moveTo(a,v);c.lineTo(a+2+peak*7,v+.4*Math.sin(i+t));c.stroke()
   }
  }
  c.restore()
 }
 function foam(c,t,x,y,r,lite){
  for(let i=0;i<(lite?3:6);i++){
   const u=(t*.68+i*.372)%1
   c.globalAlpha=.32*(1-u)
   c.beginPath();c.ellipse(x+r*Math.sin(i*36)*.75,y+i%3,r*(.23+u*.71),.5+u*2.6,0,.2,2.9);c.stroke()
   c.globalAlpha=.20*(1-u)
   c.drawImage(landscape.puff(),x+r*(Math.cos(i*12.4+t)*.42-.75),y-r*(.58+u*.98),r*1.4,r)
  }
 }
 function pour(c,t,[x,y,end,bottom,w],lite){
  const dx=end-x,dy=bottom-y
  c.save();c.strokeStyle='#d9f3f9';c.lineCap='round'
  // Streaks accelerate along the arc. Spray lands at its foot.
  for(let i=0;i<(lite?10:24);i++){
   const u=(t*(1.34+i%5*.09)+i*.618)%1,v=Math.min(1,u+.05+.09*u)
   const a=x+w*(.5*Math.sin(i*51)+.07*Math.cos(3*t+i))
   c.globalAlpha=Math.sin(Math.PI*u)*(.19+.09*(i%4))
   c.lineWidth=.38+.23*(i%3)
   c.beginPath();c.moveTo(a+dx*u,y+dy*u**1.68);c.lineTo(a+dx*v,y+dy*v**1.68);c.stroke()
   const s=(u+.5)%1
   c.globalAlpha=.57*(1-s)
   c.fillStyle='#ebfdff'
   c.fillRect(end+(a-x)+Math.cos(i)*s*w,bottom-4*s*(1-s)*(3+i%9),.81,.92)
  }
  foam(c,t,end,bottom,w*1.35,lite)
  c.restore()
 }
 function draw(c,id,w,h,t,every){
  const a=zones[id]
  if(!a||reduced.matches)return
  c.save();c.scale(w/640,h/360)
  surface(c,id,t,every>1)
  for(const fall of a.falls)pour(c,t+fall[0],fall,every>1)
  for(const [x,y,end] of a.drops){
   const u=(t*.64+x*.21)%1
   c.globalAlpha=.52;c.fillStyle='#d4eeff';c.strokeStyle='#b7dbe7';c.lineWidth=.58
   if(u<.36)c.fillRect(x,y+(end-y)*(u/.36)**2,.8,2.4)
   else if(u<.82){
    const k=(u-.36)/.46
    c.globalAlpha=.52*(1-k);c.beginPath();c.ellipse(x,end,1+k*13,.5+k*2.6,0,0,Math.PI*2);c.stroke()
   }
  }
  c.restore()
 }
 return {draw}
})()
