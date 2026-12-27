// Leaf village. World coordinates are in Ash's walking units, +z towards camera.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), tau=2*Math.PI;
// Bounds are shared by the masonry, parapets and walking tests.
export const plaza={edge:996,back:-327,near:307,clearance:36};
const {edge:rim,back,near,clearance}=plaza;
const span=222, rise=82, steps=7, run=158;
const front=x=>16+34*Math.min(1,x*x/(span*span));
const trees=[[-573,105,382],[601,107,327]];
const lamps=[[-301,103],[301,103],[-580,-167],[579,-167]];
export function level(x,z){
 const s=(front(x)-z)/run*steps;
 return rise/steps*clamp(Math.floor(s)+clamp(s%1*2,0,1),0,steps)
}
export function pass(x,z){
 if(Math.abs(x)>rim-clearance||z>near-clearance||z<back+clearance)return false;
 if(Math.abs(x)>span-13&&z>front(x)-run-10&&z<front(x)+15)return false;
 return !trees.some(([a,b])=>Math.hypot((x-a)/91,(z-b)/41)<1)&&!lamps.some(([a,b])=>Math.hypot(x-a,z-b)<28)
}
function mesh(){
 const vertices=[];
 function face(a,b,c,d,light,tile=0){
  for(const point of [a,b,c,a,c,d])vertices.push(...point,light,tile)
 }
 const point=(x,z,h,u=x,v=z)=>[x,z,h,u,v];
 function strip(l,r,back,near,h,light=1,tile=0){
  face(point(l,back,h),point(r,back,h),point(r,near,h),point(l,near,h),light,tile)
 }
 function masonry(l,r,z,bottom,top,light){
  face(point(l,z,bottom,l,0),point(r,z,bottom,r,0),point(r,z,top,r,top-bottom),point(l,z,top,l,top-bottom),light,1)
 }
 for(let j=-12;j<12;j++){
  const l=j*span/12,r=(j+1)*span/12,a=front(l),b=front(r);
  function band(v,w,h,k,light,side=false){
   const p=(x,z,y)=>point(x,z,y,x,side?y:z);
   face(p(l,a-v,h),p(r,b-v,h),p(r,b-w,k),p(l,a-w,k),light,side?1:0)
  }
  face(point(l,a,0),point(r,b,0),point(r,near,0),point(l,near,0),1);
  for(let i=0;i<steps;i++){
   const v=i*run/steps,h=i*rise/steps,k=h+rise/steps;
   band(v,v,h,k-2,.53,true);
   band(v,v,k-2,k,.84,true);
   band(v,v+4,k,k,1.45);
   band(v+4,v+run/steps,k,k,1);
  }
  face(point(l,a-run,rise),point(r,b-run,rise),point(r,back,rise),point(l,back,rise),1);
 }
 for(const [l,r] of [[-rim,-span],[span,rim]]){
  // Vertical returns close the stair cheeks when seen from an oblique angle.
  const x=l===span?l:r;
  face([x,50,0,50,0],[x,50-run,0,50-run,0],[x,50-run,rise,50-run,rise],[x,50,rise,50,rise],.51,1);
  strip(l,r,50,near,0);strip(l,r,back,50,rise);
  masonry(l,r,50,0,rise,.62);
  for(const [low,high,lip,shade] of [[0,9,5,.78],[9,13,5,1.15],[66,70,3,.38],[70,80,6,.76],[80,84,6,1.22]]){
   masonry(l,r,50+lip,low,high,shade);
   strip(l,r,50,50+lip,high,1.12)
  }
  for(let x=l===span?l:r-46;x>=l&&x+46<=r;x+=(l===span?286:-286)){
   masonry(x,x+46,65,0,99,.78);
   face(point(x,50,0),point(x,65,0),point(x,65,99),point(x,50,99),.46,1);
   face(point(x+46,50,0),point(x+46,65,0),point(x+46,65,99),point(x+46,50,99),.46,1);
   masonry(x-4,x+50,68,96,107,.83);
   strip(x-4,x+50,32,68,107,1.35)
  }
 }
 masonry(-rim,rim,near,-203,0,.47);
 return new Float32Array(vertices)
}
function compass(mk){
 const cv=mk(768,768),c=cv.getContext('2d');
 c.translate(384,384);c.fillStyle=c.strokeStyle='#ffe5a1';
 c.shadowColor='#4f2709';c.shadowBlur=6;
 for(const [r,w] of [[369,5],[352,13],[318,2],[275,7],[219,3],[60,5]]){
  c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 for(let i=0;i<16;i++){
  c.rotate(tau/16);c.save();c.lineWidth=4;
  c.beginPath();c.moveTo(0,-32);c.lineTo(44,-92);c.lineTo(0,i%2?-266:-182);
  c.lineTo(-44,-92);c.closePath();c.stroke();
  if(i%2){c.clip();c.fillRect(0,-278,52,200)}
  c.restore();
  for(let j=-1;j<2;j++){c.rotate(tau/48);c.fillRect(-4,-309,8,23)}
  c.rotate(-tau/16)
 }
 return cv
}
// Export as ground.webp at quality .96 after mesh/texture changes.
export function terrain(mk,stone){
 const cv=mk(2048,600),gl=cv.getContext('webgl2',{antialias:true});
 const cache=mk(2048,600),flat=cache.getContext('2d');
 if(!gl)throw Error('WebGL 2');
 const program=gl.createProgram();
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec4 attr;

 out vec4 tex;
 out vec3 world;
 void main(){
  float w=1.-(.87*pos.y+.49*pos.z)/1600.;
  float h=90.+.49*pos.y-.87*pos.z;
  gl_Position=vec4(pos.x/1280.,-h/375.,-(pos.y*.87+pos.z*.49)/1200.,w);
  tex=attr;world=pos;
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec4 tex;
 in vec3 world;
 uniform sampler2D stone,seal;
 const float sun=1.;
 out vec4 color;
 void main(){
  vec2 p=world.xy;
  vec2 uv=tex.xy/mix(327.,738.,tex.w);
  vec3 rock=texture(stone,uv).rgb;
  vec3 rgb=mix(vec3(dot(rock,vec3(.3,.5,.2))),rock,.67);
  float shade=.78+.25*sin(.009*p.x+.005*p.y)+.08*sin(.029*p.y-.016*p.x);
  float d=length((p-vec2(0,165))/vec2(146,124));
  float gold=texture(seal,(p-vec2(0,165))/vec2(320,270)+.5).a;
  if(d<1.09&&world.z<1.) rgb=mix(rgb*.74,vec3(1.,.77,.37),gold*.72);
  float shaft=exp(-pow(abs(p.x-.78*p.y+90.)/260.,2.));
  float light=.51+shade*.43+shaft*.51;
  float shadowPos=p.x-p.y*.81;
  float leaves=texture(stone,uv*.35).r;
  light*=1.-.4*smoothstep(.05,.65,sin(.017*shadowPos)+sin(.041*shadowPos)*.4+leaves-.67)*sun;
  if(p.y>60.)light+=.19*shaft*sun;
  float ao=smoothstep(-338.,-215.,p.y);
  if(tex.w<.5) light*=.57+.43*ao;
  if(world.z<1.)light*=.57+.43*smoothstep(45.,117.,p.y);
  if(tex.w>.5)rgb*=vec3(.86,.85,.81);
  float glint=pow(max(0.,rock.r-.48),2.)*shaft;
  rgb=rgb*vec3(1.08,.96,.86)*tex.z*light+vec3(1.,.78,.37)*glint*sun;
  color=vec4(rgb,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const data=mesh();
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(const i of [0,1]){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i?4:3,gl.FLOAT,false,28,i*12)
 }
 for(const [i,name,image] of [[0,'stone',stone],[1,'seal',compass(mk)]]){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(gl.getUniformLocation(program,name),i)
 }
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 // A fixed perspective projection lets us pan over one baked mesh. No
 // WebGL-to-Canvas readback during walking, even when the camera moves.
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.drawArrays(gl.TRIANGLES,0,data.length/7);
 flat.drawImage(cv,0,0);
 gl.getExtension('WEBGL_lose_context')?.loseContext();
 return cache
}

// Upper street doors and the two openings in the lower parapet.
const shopsX={dojo:-851,shop:-340,guild:340,spirit:755};
export function entrance(x,z){
 if(z<=-161){
  for(const [kind,u] of Object.entries(shopsX))
   if(Math.abs(x-u)<121)return {kind,x:u,z:-283}
 }
 if(Math.abs(x)>815&&z>=120&&z<=242)return {kind:x<0?'south':'north',x:Math.sign(x)*950,z:180};
}
export function spawn(spot){
 if(spot==='north'||spot==='south')return {x:spot==='north'?768:-768,z:184};
 if(spot&&Object.hasOwn(shopsX,spot))return {x:shopsX[spot],z:-208};
 if(Number.isFinite(spot?.x)&&Number.isFinite(spot.z)&&pass(spot.x,spot.z))return {x:spot.x,z:spot.z};
 return {x:0,z:168}
}
export async function square({mk,load,paintActor}){
 const [shops,garden,valley]=await Promise.all(['shops','garden','valley'].map(k=>load('art/leaf-square/'+k+'.webp')));
 let ground=await load('art/leaf-square/ground.webp').catch(async()=>terrain(mk,await load('art/leaf-square/stone.webp')));
 // Cache shallow-focus cutouts once, including an edge margin for the lens blur.
 function cut(source,x,y,w,h,blur=0){
  const b=blur*3,cv=mk(w+2*b,h+2*b),ctx=cv.getContext('2d');
  if(blur)ctx.filter='blur('+blur+'px)';
  ctx.drawImage(source,x,y,w,h,b,b,w,h);
  return cv
 }
 const oak=cut(garden,0,0,760,573),lamp=cut(garden,789,0,258,565),
 shrine=cut(garden,1190,0,584,567),
 roof=cut(garden,577,585,609,302,8),leaves=cut(garden,1190,578,584,309,10),
 forge=cut(shops,0,350,468,600),guild=cut(shops,473,0,587,953),
 dojo=cut(shops,1061,412,475,539),far=cut(valley,0,0,2172,724,3);
 const light=mk(192,192),ctx=light.getContext('2d');
 const glow=ctx.createRadialGradient(96,96,0,96,96,96);
 for(const [p,s] of [[0,'#ffffcc'],[.10,'#ffce63df'],[.32,'#ff96205c'],[1,'#ff661000']])glow.addColorStop(p,s);
 ctx.fillStyle=glow;ctx.fillRect(0,0,192,192);
 const fence=cut(garden,0,617,563,245);
 const flowerBox=cut(garden,884,210,98,167);
 const vignette=mk(640,360),vc=vignette.getContext('2d');
 vc.scale(1,.63);const edge=vc.createRadialGradient(320,290,127,320,290,414);
 edge.addColorStop(0,'#140e1b00');edge.addColorStop(1,'#120b1fb3');vc.fillStyle=edge;vc.fillRect(0,0,640,600);
 let scenery,fixedLights,cx=0,cy=39;
 let hero;
 function enter(actor,spot){
  hero=actor;Object.assign(hero,spawn(spot));
  cx=hero.x*.81;cy=clamp(39+(168-hero.z)*.35,-35,182)
 }
 function tick(dt,m,walk){
  const x=hero.x,z=hero.z,step=m.v*dt;
  if(Math.abs(m.x)>.15)hero.dir=Math.sign(m.x);
  const nextX=clamp(x+m.x*step,-rim+clearance,rim-clearance);
  if(pass(nextX,z))hero.x=nextX;
  if(pass(hero.x,z+m.z*step))hero.z+=m.z*step;
  walk(dt,m,Math.hypot(x-hero.x,z-hero.z));
  const k=1-Math.exp(-dt*7);
  cx+=(hero.x*.81-cx)*k;
  cy+=(clamp(39+(168-hero.z)*.35,-35,182)-cy)*k
 }
 const project=(x,z,h)=>{
  const k=1600/(1600-.87*z-.49*h);
  return [640+x*k-cx,360+cy+(90+.49*z-.87*h)*k,k]
 };
 function draw(c,t,sky,ally,peer,backgroundOnly=false){
  const {day,warm,hour}=sky,night=1-day;
  const sun=Math.cos((hour-6)*Math.PI/12);
  const side=day>.1?sun:-.55;
  const drawn=[],lights=[];
  function image(img,x,y,w,h=img.height*w/img.width){
   if(ground||x+w/2>0&&x-w/2<1280)c.drawImage(img,x-w/2,y-h,w,h)
  }
  function shine(x,y,r,a){
   if(a<=0||x< -r||x>1280+r||y< -r||y>720+r)return;
   c.save();c.globalAlpha=Math.min(1,a);c.globalCompositeOperation='screen';
   c.drawImage(light,x-r,y-r,r*2,r*2);c.restore()
  }
  function shadow(x,y,w,h,skew=0){
   c.save();c.translate(x,y);c.transform(w,0,skew,h,0,0);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'#1d1020a8');g.addColorStop(.6,'#27192f55');g.addColorStop(1,'#20123000');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  function place(img,x,z,w,h,offset=0){
   const [u,v,k]=project(x,z,level(x,z)+offset),width=w*k;
   if(!ground&&(u+width/2<0||u-width/2>1280))return;
   shadow(u,v,width*.63,width*.095);
   image(img,u,v,width,h?h*k:undefined);
   const glow=(dx,dy,r,flicker=0)=>lights.push([u+dx*width,v-dy*width,r*k,flicker]);
   if(img===forge){glow(-.09,.32,79,6);glow(.05,.73,44)}
   if(img===guild){glow(-.18,.325,43);glow(.18,.325,43);glow(0,.69,83)}
   if(img===shrine)glow(0,.55,80);
   if(img===dojo)glow(-.32,.43,48)
  }
  // Project the bases of the fence posts on the same planes as the feet.
  function railing(x1,z1,x2,z2,height,panels,h,flowers){
   const point=i=>project(x1+(x2-x1)*i/panels,z1+(z2-z1)*i/panels,height);
   for(let i=0;i<panels;i++){
    const [u,v,k]=point(i),[a,b]=point(i+1);
    if(!ground&&(Math.max(u,a)<-70||Math.min(u,a)>1350))continue;
    c.save();c.transform((a-u)/560,(b-v)/560,0,h*k/245,u,v);
    c.drawImage(fence,-8,-245,576,245);c.restore();
    if(flowers){
     c.drawImage(flowerBox,u-27*k,v-(h+10)*k,54*k,80*k);
     c.drawImage(flowerBox,(a+u)/2-22*k,(b+v)/2-h*k,44*k,62*k)
    }
   }
  }
  if(!scenery){
   const live=c;
   scenery=mk(2048,824);
   c=scenery.getContext('2d');
   c.scale(.8,.8);c.translate(640,257);
   const x=cx,y=cy;cx=cy=0;
   c.drawImage(ground,-640,-15,2560,750);
   railing(-rim,back,rim,back,rise,8,90,false);
   for(const side of [-rim,rim]){
    railing(side,back,side,50,rise,3,93,true);
    railing(side,50,side,117,0,1,97,true);
    railing(side,245,side,near,0,1,97,true)
   }
   // The overlook closes the gap between the smithy and guild.
   for(const x of [-101,101]){
    const [u,v,k]=project(x,back,rise);
    c.drawImage(flowerBox,u-35*k,v-102*k,70*k,97*k)
   }
   place(dojo,shopsX.dojo,-342,418);
   place(forge,shopsX.shop,-345,369,404);
   place(guild,shopsX.guild,-354,442,493);
   place(shrine,shopsX.spirit,-338,280);
   fixedLights=lights.splice(0);
   ground=null;cx=x;cy=y;c=live
  }
  c.save();
  c.drawImage(far,-390-cx*.24,-137+cy*.36,2200,910);
  c.fillStyle='#e8ceab39';c.fillRect(0,0,1280,420);
  // Beyond the fence, the next layer is the canopy below the terrace.
  for(const sign of [-1,1]){
   image(leaves,640+sign*1070-cx*.87,780+cy*.84,840,422);
   image(leaves,640+sign*1420-cx*.87,571+cy*.84,744,371)
  }
  c.drawImage(scenery,-640-cx,-257+cy,2560,1030);
  for(const [x,y,r,flicker] of fixedLights)lights.push([x-cx,y+cy,r+flicker*Math.sin(t*9)]);
  const [chimney,horizon,scale]=project(-340,-345,rise);
  c.save();
  for(let i=0;i<6;i++){
   const u=(t*.33+i/6)%1,x=chimney+scale*(-61+92*u+13*Math.sin(t*1.3+i)),y=horizon-scale*(390+179*u),r=scale*(24+54*u);
   const smoke=c.createRadialGradient(x,y,0,x,y,r);
   smoke.addColorStop(0,'rgba(255,239,217,'+(1-u)*.55+')');smoke.addColorStop(1,'#ede6e000');
   c.fillStyle=smoke;c.fillRect(x-r,y-r,2*r,2*r)
  }
  c.restore();
  for(const [x,z] of lamps){
   const [u,v,k]=project(x,z,level(x,z));
   shadow(u+side*46,v+20,17,36,side*72);
   drawn.push({z,paint(){
    shadow(u,v,35*k,10*k);
    c.save();c.globalAlpha=1-night*.28;image(lamp,u+17*k,v,93*k);c.restore();
    lights.push([u+42*k,v-148*k,78*k])
   }})
  }

  for(const [x,z,w] of trees)drawn.push({z,paint(){c.save();c.globalAlpha=1-night*.32;place(oak,x,z,w);c.restore()}});
  // Cast shafts behind the actors, leaving their silhouettes legible.
  if(day>.01){
  c.save();c.globalCompositeOperation='screen';
  c.translate(192-cx*.42+360*(1-sun),0);c.transform(1,0,.63*side,1,0,0);
  for(const [x,w,a] of [[-215,142,.12],[-111,78,.08],[32,278,.18],[42,41,.17]]){
   const g=c.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#ffda7700');g.addColorStop(.5,'#ffe8ae');g.addColorStop(1,'#ffdd8800');
   c.globalAlpha=a*day;c.fillStyle=g;c.fillRect(x-w,0,w*2,720)
  }
  c.restore();
  }
  const stroll=Math.sin(t*.34),pace=Math.cos(t*.34);
  const actors=backgroundOnly?[]:[[0,-454,-254,1],[1,222,-260,-1],[2,432+105*stroll,-199,Math.sign(pace)],[3,-686,178,1],[-1,hero.x,hero.z,hero.dir]];
  if(peer&&pass(peer.x,peer.z))actors.push([-3,peer.x,peer.z,peer.dir]);
  if(ally)actors.push([-2,ally.x,ally.z,ally.dir]);
  for(const [i,x,z,dir] of actors){
   const [u,v,k]=project(x,z,level(x,z));
   if(u< -90||u>1370)continue;
   drawn.push({z,paint(){
    shadow(u,v,30*k,8*k);
    paintActor(c,i,u,v,k,dir,side,t,i===2?Math.abs(pace)*76:0)
   }})
  }

  // Match the world clock without applying a full-canvas blur to moving characters.
  c.save();c.globalCompositeOperation='multiply';
  if(night){c.fillStyle='rgba(55,76,142,'+night*.72+')';c.fillRect(0,0,1280,720)}
  if(warm){c.fillStyle='rgba(255,161,92,'+warm*.46+')';c.fillRect(0,0,1280,720)}c.restore();
  for(const x of [-530,-255,255,530]){
   const [u,v,k]=project(x,67,105);
   c.save();c.translate(u,v);c.scale(k,k);
   // Ivy and the flower baskets on the parapet use the same cutout as the lamp.
   c.drawImage(flowerBox,-27,-14,54,79);
   c.restore()
  }
  for(const [x,z] of lamps){
   const [u,v]=project(x,z,level(x,z));shine(u+38,v-14,169,night*.62)
  }
  drawn.sort((a,b)=>a.z-b.z).forEach(o=>o.paint());
  for(const [x,y,r] of lights)shine(x,y,r*(1+night*.56),.48+night*.51);

  for(let i=0;i<16;i++){
   const life=(t*.094+i*.319)%1;
   const x=((i*541+2300-cx+life*142+Math.cos(i*3+t)*34)%1700)-190;
   const y=life*655+cy;
   c.save();c.translate(x,y);c.rotate(i+life*14);
   c.scale(.85,.32+.61*Math.sin(i+t*2));c.globalAlpha=Math.sin(life*Math.PI)*(.41+day*.56);
   c.beginPath();c.ellipse(0,0,7,3.6,0,0,tau);c.clip();c.drawImage(garden,1293,201,31,19,-8,-5,16,10);c.restore()
  }
  for(let i=0;i<46;i++){
   const x=((i*631+1800-cx*(.8+i%4*.13)+Math.sin(t+i)*9)%1420)-70;
   const y=(i*173+cy+800-(t*(i%4+4))%800)%800;
   shine(x,y,2+i%5,.41+.35*Math.sin(i+t*1.9))
  }
  c.save();c.globalAlpha=1-night*.32;
  // Near canopy, lanterns and roof line have a different parallax distance.
  c.save();c.translate(0,-114+cy*.25);c.scale(1,-1);
  for(const x of [-1330,35,1580])image(leaves,x-cx*1.45,0,595);
  c.restore();
  const lens=767+cy*.65;
  railing(-rim,plaza.near,rim,plaza.near,0,7,66,false);
  for(const x of [-1530,-246,1152,2440])image(roof,x-cx*1.48,lens+52,721);
  for(const x of [-1280,29,1480])image(leaves,x-cx*1.38,lens+9,622);
  c.restore();
  c.drawImage(vignette,0,0,1280,720);c.restore()
 }
 function escortPoint(){
  for(const dx of [hero.x>0?-86:86,hero.x>0?86:-86])
   if(pass(hero.x+dx,hero.z))return {x:hero.x+dx,z:hero.z};
  return {x:hero.x,z:hero.z}
 }
 // Render the same terrace without the party or villagers. The camera used by
 // enter/tick must survive a window render, including before the first visit.
 function drawBackground(c,t,sky,x=0,y=0){
  const previousX=cx,previousY=cy;
  try{cx=x;cy=y;draw(c,t,sky,null,null,true)}
  finally{cx=previousX;cy=previousY}
 }
 return {tick,draw,drawBackground,enter,escortPoint,near:()=>entrance(hero.x,hero.z),
  projectGate:g=>project(g.x,g.z,level(g.x,g.z)+135)}
}
