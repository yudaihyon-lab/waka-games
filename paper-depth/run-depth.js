(()=>{'use strict';
// Run-specific art. The head, scarf, arms and torso stay in the sprint pose,
// while two independently projected short legs alternate at the hips.
const D={
 front:{offset:0,cx:493,top:24,bottom:871,cut:628,hipY:619,hips:[430,541],
 legPivot:[433,620],leg:[[376,626],[392,611],[428,603],[466,608],[489,623],[501,648],[502,684],[515,722],[530,766],[536,809],[522,841],[510,863],[477,883],[412,883],[391,861],[383,824],[375,781],[376,738],[391,696],[386,669],[371,647]],armL:[178,440,186,111],armR:[625,464,133,97]},
 back:{offset:887,cx:1365,top:24,bottom:871,cut:625,hipY:614,hips:[1293,1403],
 legPivot:[1292,620],leg:[[1214,617],[1241,601],[1280,599],[1320,605],[1348,625],[1361,656],[1357,693],[1352,721],[1363,752],[1366,797],[1359,844],[1339,872],[1239,883],[1220,853],[1221,812],[1228,773],[1229,736],[1219,705],[1217,663]],armL:[1072,451,177,134],armR:[1457,451,184,135]}
};
function path(ctx,points,off){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x-off,y):ctx.moveTo(x-off,y));ctx.closePath()}
function prepare(im,mk){const out={};for(const [name,d] of Object.entries(D)){let full=mk(887,887),c=full.getContext('2d'),sw=im.width/2;c.drawImage(im,name==='front'?0:sw,0,sw,im.height,0,0,887,887);
 let body=mk(887,887),bc=body.getContext('2d');bc.drawImage(full,0,0);bc.globalCompositeOperation='destination-out';bc.fillRect(0,d.cut,887,887-d.cut);
 let leg=mk(887,887),lc=leg.getContext('2d');lc.save();path(lc,d.leg,d.offset);lc.clip();lc.drawImage(full,0,0);lc.restore();
 out[name]={...d,name,full,body,leg,cx:d.cx-d.offset,hips:d.hips.map(x=>x-d.offset),legPivot:[d.legPivot[0]-d.offset,d.legPivot[1]]};
 }return out}
// Straight-on sprint: use its own source and anchors, leaving the rear rig untouched.
function prepareFront(im,mk){
 const n=1254,d={name:'front',cx:627,top:17,bottom:1245,hipY:879,hips:[555,700],legPivot:[555,879],straight:true};
 const full=mk(n,n),c=full.getContext('2d');c.drawImage(im,0,0,n,n);
 const body=mk(n,n),bc=body.getContext('2d');bc.drawImage(full,0,0);bc.globalCompositeOperation='destination-out';bc.fillRect(0,899,n,n-899);
 const leg=mk(n,n),lc=leg.getContext('2d');lc.save();path(lc,[[451,897],[468,880],[495,866],[536,861],[579,863],[617,876],[641,899],[650,928],[649,961],[636,987],[634,1010],[644,1040],[650,1081],[641,1114],[648,1152],[654,1192],[640,1226],[622,1248],[505,1253],[482,1230],[476,1197],[477,1153],[480,1120],[472,1090],[477,1052],[493,1018],[488,988],[468,970],[461,939]],0);lc.clip();lc.drawImage(full,0,0);lc.restore();
 return {...d,full,body,leg};
}
function draw(ctx,r,x,y,h,p,speed,t){
 const phase=(p.phase||0)*Math.PI*2,s=Math.sin(phase),amp=Math.min(1,Math.max(0,(speed-3.2)/2.7)),air=!p.ground;
 // Legs follow the same alternating phase as the established side rig.
 const legs=[0,1].map(i=>{let a=Math.sin(phase+i*Math.PI),extension=r.straight?.76+.22*a:.70+.28*a;
  if(air)extension=i===0?.61:.80;
  return {i,a,extension,scaleX:r.straight?.85+.10*Math.max(0,a):.92+.07*Math.max(0,a),hip:r.hips[i],angle:(i===0?-1:1)*(.025+.055*Math.max(0,-a))};
 });
 const highest=Math.max(...legs.map(l=>l.extension)),ground=r.hipY+(r.bottom-r.hipY)*highest;
 // The crouched running sprite has a slightly lower head than the upright pose.
 const scale=h*.91/(r.bottom-r.top),bob=air?0:Math.sin(phase*2+.35)*5;
 ctx.save();ctx.translate(x,y);ctx.scale(scale*.96,scale);ctx.translate(-r.cx,-ground+bob);
 // The torso rocks softly about the waist, keeping the arms swept behind.
 const order=[...legs].sort((a,b)=>a.extension-b.extension);
 for(const l of order){let dx=l.i===0?-1:1;ctx.save();ctx.translate(l.hip,r.hipY+3);ctx.rotate(l.angle);ctx.scale(l.scaleX*(l.i===0?1:-1),l.extension);ctx.translate(-r.legPivot[0],-r.legPivot[1]);ctx.drawImage(r.leg,0,0);ctx.restore()}
 ctx.save();ctx.translate(r.cx,r.hipY);ctx.rotate(r.straight?0:s*.018);ctx.translate(-r.cx,-r.hipY);ctx.drawImage(r.body,0,0);ctx.restore();
 ctx.restore()
}
globalThis.PaperRunDepth={prepare,prepareFront,draw};
})();
