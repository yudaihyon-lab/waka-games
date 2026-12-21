(()=>{'use strict';
// The sheet contains the original adventurer in two orthographic directions.
// Cut only the lower forearms and legs along existing sleeve/shorts seams.
// All other pixels, including scarf, bag, face and hair, stay intact.
const defs={
 front:{off:0,cx:481,feet:987,top:20,parts:[
 {name:'legL',pivot:[420,781],poly:[[330,775],[481,775],[481,1003],[330,1003]]},
 {name:'legR',pivot:[549,781],poly:[[481,775],[638,775],[638,1003],[481,1003]]},
 {name:'armL',pivot:[345,607],poly:[[314,592],[372,608],[358,636],[352,654],[338,681],[339,708],[326,731],[256,734],[252,694],[265,655],[287,630],[299,611]]},
 {name:'armR',pivot:[621,607],poly:[[598,608],[647,590],[663,620],[685,647],[707,684],[710,730],[643,735],[626,708],[615,674],[605,650]]}
 ]},
 back:{off:768,cx:1055,feet:987,top:20,parts:[
 {name:'legL',pivot:[986,781],poly:[[907,775],[1055,775],[1055,1003],[907,1003]]},
 {name:'legR',pivot:[1126,781],poly:[[1055,775],[1210,775],[1210,1003],[1055,1003]]},
 {name:'armL',pivot:[911,606],poly:[[888,592],[941,610],[928,636],[918,662],[914,689],[903,730],[825,734],[820,694],[836,652],[858,628]]},
 {name:'armR',pivot:[1209,606],poly:[[1184,610],[1234,592],[1253,624],[1276,654],[1287,691],[1286,730],[1216,733],[1203,705],[1194,674],[1185,649]]}
 ]}
};
function path(c,poly,off){c.beginPath();poly.forEach((q,i)=>i?c.lineTo(q[0]-off,q[1]):c.moveTo(q[0]-off,q[1]));c.closePath()}
// Match the established side-view rig: large head, compact torso and
// short legs. Map the same heights on every layer so joints stay aligned.
const bands=[[0,440,1],[440,775,.83],[775,1024,.61]];
function mapY(y){let n=0;for(const [a,b,k] of bands){if(y<=b)return n+(y-a)*k;n+=(b-a)*k}return n}
function reshape(source,mk){const c=mk(768,Math.ceil(mapY(1024))),g=c.getContext('2d');for(const [a,b,k] of bands){g.drawImage(source,0,a,768,b-a,0,mapY(a),768,(b-a)*k)}return c}
function prepare(im,mk){const out={};for(let [key,d] of Object.entries(defs)){const full=mk(768,1024),g=full.getContext('2d'),factor=im.width/1536;g.drawImage(im,d.off*factor,0,768*factor,im.height,0,0,768,1024);const body=mk(768,1024),b=body.getContext('2d');b.drawImage(full,0,0);
 const parts=d.parts.map(spec=>{let c=mk(768,1024),cg=c.getContext('2d');cg.save();const overlap=spec.name.startsWith('leg')?spec.poly.map(([x,y])=>[x,y===775?748:y]):spec.poly.map(([x,y])=>[x,y<615?y-7:y]);path(cg,overlap,d.off);cg.clip();cg.drawImage(full,0,0);cg.restore();
 // feather only by sharing a small sliver at the joints; the source texture is unchanged.
 b.save();b.globalCompositeOperation='destination-out';path(b,spec.poly,d.off);b.fillStyle='#fff';b.fill();b.restore();
 return {...spec,pivot:[spec.pivot[0]-d.off,mapY(spec.pivot[1])],img:reshape(c,mk)}});
 out[key]={...d,full:reshape(full,mk),body:reshape(body,mk),parts,cx:d.cx-d.off,feet:mapY(d.feet),top:mapY(d.top),face:key};
 }return out}
function draw(ctx,rig,x,y,h,p,speed,t){if(!rig)return;const scale=h*.966/(rig.feet-rig.top),moving=speed>.28,air=!p.ground,attack=p.attack>0,amp=Math.min(1,speed/5),phase=p.phase*Math.PI*2;
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.translate(-rig.cx,-rig.feet);
 if(!moving&&!air&&!attack&&!p.land){ctx.drawImage(rig.full,0,Math.sin(t*2.4)*2);ctx.restore();return}
 let bob=air?-3:p.land>0?Math.sin(p.land/.18*Math.PI)*10:-Math.abs(Math.sin(phase))*7*amp;
 let foreground=[];
 function limb(piece,drawNow=true){let L=piece.name.endsWith('L'),arm=piece.name.startsWith('arm'),wave=Math.sin(phase+(L?0:Math.PI)),dir=L?-1:1,px=piece.pivot[0],py=piece.pivot[1],rot=0,sx=1,sy=1,dy=bob,dx=0;
 if(arm){
  // A visible elbow hinge: opposite arms bend and reach, not just
  // rotate the entire arm as a rigid stick. Projected forearm shortens
  // as the hand moves toward the camera, and bends inward/upwards.
  let forward=(rig.face==='front'?1:-1)*wave,flex=(.72+1.08*Math.max(0,forward))*amp;
  rot=air?-dir*(p.vy>0?.25:.67):dir*flex;
  if(attack)rot=dir*(L?.48:1.2)*Math.sin((1-p.attack/.31)*Math.PI);
  sy=air?1:1-.15*Math.max(0,forward)*amp;dx=0;dy=bob;
  if(!air&&(forward>.0||attack)&&rig.face==='front'&&drawNow){foreground.push(piece);return}
  if(!air&&forward<0&&rig.face==='back'&&drawNow){foreground.push(piece);return}
 }
 else{const lift=air?(.10+(L?.08:.14)):Math.max(0,wave)*.20*amp;sy=1-lift;rot=air?dir*.12:dir*wave*.035*amp;sx=1+Math.max(0,-wave)*.035*amp;dy=air?-3:bob*Math.max(0,wave);dx=air?dir*9:0}
 ctx.save();ctx.translate(px+dx,py+dy);ctx.rotate(rot);ctx.scale(sx,sy);ctx.translate(-px,-py);ctx.drawImage(piece.img,0,0);ctx.restore()
 }
 for(const piece of rig.parts)limb(piece);
 ctx.drawImage(rig.body,0,bob);
 for(const piece of foreground)limb(piece,false);
 ctx.restore()

}
globalThis.PaperTurn={prepare,draw};
})();
