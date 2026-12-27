const RiverFishing=(()=>{
 const species=[
  ['折り鶴キンギョ',0,0,617,600,8,1.6,2.4],
  ['スミフデ先生',627,0,626,600,11,1.1,1.6],
  ['ぷんすか提灯フグ',0,612,600,642,10,2.6,1.8],
  ['大樹のヌシ・松翁',604,606,650,648,16,2.2,1.5]
 ];
 // Render only the river strip. Coordinates below follow the 1280 x 720 bank art.
 function riverLayer(bg){
  const layer=document.createElement('canvas');
  layer.width=1280;layer.height=400;
  const gl=layer.getContext('webgl',{alpha:false,antialias:false,depth:false});
  if(!gl)return null;
  const program=gl.createProgram();
  function attach(type,source){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,source);gl.compileShader(shader);
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,`
   attribute vec2 pos;
   void main(){gl_Position=vec4(pos,0.,1.);}
  `);
  attach(gl.FRAGMENT_SHADER,`
   precision highp float;
   uniform sampler2D bank;
   uniform float t;
   uniform vec4 ripple;
   void main(){
    vec2 p=vec2(gl_FragCoord.x,650.-gl_FragCoord.y);
    float d=clamp((p.y-250.)/400.,0.,1.);
    // Compress distant waves towards the opposite bank.
    vec2 q=vec2(p.x*.031,log(1.+d*3.)*46.);
    float a=sin(q.x+q.y*.93-t*2.2+sin(q.y*.6+t));
    float b=sin(q.y*2.3-q.x*.72+t*2.6+.7*a);
    float c=sin(q.y*4.1+q.x*1.8-t*3.5+b);
    float crest=.46*a+.34*b+.2*c;
    vec2 offset=vec2(2.8*a+1.7*b+c,2.6*crest+.6*b)*(.55+.68*d);
    vec2 delta=(p-ripple.xy)*vec2(1.,3.5);
    float dist=length(delta);
    float wave=sin(dist*.26-t*8.)*ripple.z*(1.-smoothstep(6.,ripple.w,dist));
    offset+=delta/max(1.,dist)*wave*4.;
    vec3 color=texture2D(bank,(p+offset)/vec2(1280.,720.)).rgb;
    float glint=smoothstep(.74,.99,crest);
    float shine=glint*(.24+.19*sin(q.x*.44+t))+.19*max(wave,0.);
    color+=vec3(.81,1.,.98)*shine+vec3(.025,.047,.05)*crest;
    gl_FragColor=vec4(color,1.);
   }
  `);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'pos');
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bg);
  const clock=gl.getUniformLocation(program,'t'),ring=gl.getUniformLocation(program,'ripple');
  return {
   draw(g,time,u,v,strength,radius){
    if(gl.isContextLost())return false;
    gl.uniform1f(clock,time);gl.uniform4f(ring,u,v,strength,radius);
    gl.drawArrays(gl.TRIANGLES,0,3);g.drawImage(layer,0,250);return true
   },
   close(){gl.getExtension('WEBGL_lose_context')?.loseContext()}
  }
 }
 function play(bg,fish,ash,spool,clock,records,done,sound,caught=()=>{}){
  const cv=document.createElement('canvas'),g=cv.getContext('2d'),events=new AbortController();
  cv.id='river';cv.width=1280;cv.height=720;
  cv.style.cssText='position:fixed;inset:0;margin:auto;width:min(100vw,177.7778vh);height:min(100vh,56.25vw);z-index:99999;touch-action:none;box-shadow:0 0 0 100vmax #102a32';
  document.body.append(cv);
  const index=records[0]?(Math.random()<.1?3:Math.floor(Math.random()*3)):0;
  const [name,sx,sy,sw,sh,start,pull,rest]=species[index];
  const cm=Math.round((start-5)*(3+Math.random()*2)*10)/10;
  let phase='ready',age=0,dir=1,rod=0,hp=100,dist=start,x=290;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const biteWindow=1.15;
  let aim=null,bank=0,depth=345,target=300,wait=0,nibbles=0,dip=0;
  const fighting=()=>phase==='pull'||phase==='rest';
  function aimAt(p){
   const dx=p.x-aim.x;
   const side=Math.abs(dx)>25?Math.sign(dx):aim.x<640?-1:1;
   target=640+side*(210+clamp(Math.abs(dx)*1.3,0,255));
   depth=438-clamp((aim.y-p.y)/260)*138;
  }
  function cast(){
   aim=null;bank=target>640?690:0;
   wait=1.8+Math.random()*1.6+index*.24;
   nibbles=2+Math.floor(Math.random()*2)+(index===3?1:0);
   change('swing');
  }
  function strike(){
   if(phase==='bite'){
    rod=0;key='';change('hook');sound('pop3')
   }else if(phase==='wait'||phase==='nibble')fail()
  }
  function fail(){change('miss');sound('tan')}
  function advance(dtFrame){
   switch(phase){
    case 'land':
     if(age>=1.18)change('won');
     else if(age>=.2&&age-dtFrame<.2)sound('poko');
     break;
    case 'swing':if(age>.36){change('flight');sound('swing')}break;
    case 'flight':if(age>.68){x=target;change('wait');sound('poko')}break;
    case 'wait':if(age>wait){change('nibble');sound('poko')}break;
    case 'nibble':
     if(age>nibbles*.62){change('bite');sound('pop3')}
     break;
    case 'bite':if(age>biteWindow)fail();break;
    case 'hook':if(age>.42)change('pull');break;
    case 'miss':if(age>1.1)change('ready');break;
   }
   dip=phase==='nibble'?11*Math.pow(Math.sin(Math.PI*(age%.62)/.62),6):
    phase==='bite'?clamp(age/.16)*43:0;
  }
  let left,right,raf,last=performance.now(),time=0;
  const on=(el,k,f)=>el.addEventListener(k,f,{capture:true,signal:events.signal});
  function exit(){
   if(events.signal.aborted)return;
   water?.close();events.abort();cancelAnimationFrame(raf);cv.remove();done()
  }
  function change(next){
   phase=next;age=0;
   if(next==='pull'){
    dir=x-bank>360?-1:x-bank<225?1:Math.random()<.5?-1:1;
    sound('poko')
   }
   if(next==='land'){
    caught(index);
    records[index]=Math.max(records[index]||0,cm);
    pending=0;rod=0;left=right=null;sound('swing')
   }
   if(next==='won'||next==='lost'){
    sound(next==='won'?'pop1':'tan')
   }
  }
  function reel(amount){
   if(!fighting())return;
   if(phase==='pull')hp=Math.max(0,hp-amount*.09);
   if(phase==='rest')dist=Math.max(0,dist-amount*.006);
   if(phase==='rest'||phase==='pull')pending=Math.min(6.4,pending+amount/30);
   if(!hp)change('lost');else if(!dist)change('land')
  }
  function point(e){
   const r=cv.getBoundingClientRect();
   return {id:e.pointerId,x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}
  }
  on(cv,'pointerdown',e=>{
   e.preventDefault();
   const p=point(e);
   if(p.x>1110&&p.y<100)return exit();
   if(phase==='won'||phase==='lost'){if(age>.65)exit();return}
   if(phase==='ready'&&!aim){aim=p;aimAt(p);cv.setPointerCapture(p.id);return}
   if(!fighting()){strike();return}
   if(p.x<640&&!left)left=p;
   else if(p.x>=640&&!right)right=p;
   else return;
   cv.setPointerCapture(p.id)
  });
  on(cv,'pointermove',e=>{
   const p=point(e);
   if(p.id===aim?.id){aimAt(p);return}
   if(p.id===left?.id)rod=Math.max(-1,Math.min(1,(p.x-left.x)/70));
   if(p.id===right?.id){
    const delta=Math.abs(p.y-right.y);
    if(delta>=3){reel(delta);right=p}
   }
  });
  for(const k of ['pointerup','pointercancel','lostpointercapture'])on(cv,k,e=>{
   if(e.pointerId===aim?.id){
    if(k==='pointerup'&&aim.y-point(e).y>35){aimAt(point(e));cast()}
    else aim=null
   }
   if(e.pointerId===left?.id){left=null;rod=0}
   if(e.pointerId===right?.id)right=null
  });
  let key='';
  on(window,'blur',()=>{aim=left=right=null;rod=0;key=''});
  for(const k of ['keydown','keyup'])on(window,k,e=>{
   e.stopImmediatePropagation();
   if(e.code==='Escape')return exit();
   if(!fighting()){
    if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
    if(k==='keydown'&&!e.repeat){
     if(phase==='ready'){
      if(e.code==='ArrowLeft')target=300;
      if(e.code==='ArrowRight')target=980;
      if(e.code==='ArrowUp'||e.code==='ArrowDown')depth=clamp(depth+(e.code==='ArrowUp'?-32:32),300,438);
      if(e.code==='Space')cast()
     }else if(e.code==='Space')strike();
     if(e.code==='Enter'&&['won','lost'].includes(phase))exit()
    }
    return
   }
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')rod=k==='keyup'?0:e.code==='ArrowLeft'?-1:1;
   if(k==='keydown'&&!e.repeat){

    if(['ArrowUp','ArrowDown'].includes(e.code)&&key!==e.code){key=e.code;reel(145)}
   }
  });
  function label(str,u,v,size=25,color='#fff6d7'){
   g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px sans-serif';
   g.lineWidth=5;g.strokeStyle='#10232a';g.strokeText(str,u,v);g.fillStyle=color;g.fillText(str,u,v)
  }
  function panel(u,v,w,h){
   g.fillStyle='#0b3035dc';g.strokeStyle='#eac882';g.lineWidth=2;
   g.beginPath();g.roundRect(u,v,w,h,22);g.fill();g.stroke()
  }
  function sprite(u,v,w,d){
   g.save();g.translate(u,v);g.scale(d,1);g.drawImage(fish,sx,sy,sw,sh,-w/2,-w*sh/sw/2,w,w*sh/sw);g.restore()
  }
  // Each 512px cell contains a complete pose. Anchors are in cell pixels.
  const poses=[
   {waist:246,grip:110,top:446},
   {waist:242,grip:388,top:408},
   {waist:234,grip:376,top:419}
  ];
  // Local to the grip, 380 pixels below the atlas top. The near glove,
  // cuff and sleeve pivot together about the painted elbow.
  const arms=[
   {side:1,x:16,y:156,ex:39,ey:271,outline:'M-22 136 L-11 133 Q8 140 27 123 Q50 122 60 172 L92 278 Q45 301 9 222 Z'},
   {side:1,x:2,y:178,ex:-7,ey:277,outline:'M-42 161 Q-25 144 -5 150 L26 137 Q42 140 48 175 L62 290 Q-7 305 -40 217 Z'}
  ];
  for(const [i,arm] of arms.entries()){
   arm.sleeve=new Path2D(arm.outline);
   // Leave the elbow cap on the coat, overlapping the moving sleeve.
   arm.body=new Path2D([
    'M-22 136 L-11 133 Q8 140 27 123 L84 122 L92 253 Q63 200 10 217 Z',
    'M-42 161 Q-25 144 -5 150 L26 137 L70 139 L62 270 Q12 205 -34 233 Z'
   ][i]);
   arm.body.rect(-512,-380,1024,1024);
   arm.body.rect(36,51,44,70);
  }
  function drawPose(i){
   // Same right glove in back and left-facing views. It passes behind
   // the left shoulder when the rod comes across the body.
   const far=i===0,arm=arms[i===2?1:0],side=1;
   const source=far?1:i;
   const paint=()=>g.drawImage(ash,source*512,0,512,1024,-poses[source].grip,-380,512,1024);
   if(far){
    // Wind carries the tails behind the left elbow.
    g.save();g.translate(88,115);g.rotate(.16);
    g.clip(new Path2D("M0 0 L-14 74 Q-72 93 -110 107 L-130 200 L-145 263 H-194 V0 Z"));
    g.drawImage(ash,512,484,194,270,-194,0,194,270);g.restore()
   }
   if(!far){g.save();g.clip(arm.body,'evenodd');paint();g.restore()}
   const cy=far?131:arm.y-12,cx=far?36:9;
   const x=cx+(far?24:37)+(far?14:22)*Math.cos(crank),y=cy+22*Math.sin(crank);
   g.save();g.translate(cx,cy);g.rotate(crank*side);
   g.drawImage(spool,-39,-39,78,78);g.restore();
   for(const [w,color] of [[13,'#45240f'],[8,'#efbc62']]){
    g.lineWidth=w;g.strokeStyle=color;g.beginPath();g.moveTo(cx,cy);
    g.lineTo(x,y);g.stroke()
   }
   if(effort>.28){
    g.save();g.globalAlpha=effort*.86;g.strokeStyle='#fff2b5';
    for(let j=0;j<3;j++){
     const a=side*crank+j*2.094;
     g.lineWidth=4-j;g.beginPath();g.arc(cx+side*31,cy,59+j*5,a,a+1.1);g.stroke()
    }
    g.restore()
   }
   const dx=arm.x-arm.ex,dy=arm.y-arm.ey;
   const ex=far?138:arm.ex,ey=far?242:arm.ey;
   const tx=x-ex,ty=y-ey;
   g.save();g.translate(ex,ey);
   g.rotate(Math.atan2(ty,tx)-Math.atan2(dy,dx));
   g.scale(1,Math.hypot(tx,ty)/Math.hypot(dx,dy));
   g.translate(-arm.ex,-arm.ey);g.clip(arm.sleeve);paint();g.restore();
   if(far)g.drawImage(ash,0,0,512,1024,-poses[0].grip,-380,512,1024);
  }
  let lean=0,tension=0,crank=0,facing=0,pending=0,speed=0,effort=0;
  function angler(dt,active,y){
   const side=target<640?-1:1;
   const swing=phase==='swing'?Math.sin(Math.PI*age/.36):0;
   const flight=phase==='flight'?clamp(age/.68):0;
   const lift=phase==='hook'?Math.sin(Math.PI*age/.42):0;
   const landing=phase==='land';
   const rise=landing?clamp((age-.1)/.42):0;
   const heave=rise*rise*(3-2*rise);
   const load=landing?Math.sin(Math.PI*clamp(age/.28)):0;
   const stance=fighting()?rod:side*(.55-.18*swing);
   lean+=(stance-lean)*(1-Math.exp(-14*dt));
   tension+=((active?1:0)-tension)*(1-Math.exp(-10*dt));
   // Bound visual lag after a flick. Distance and line wear still use raw input.
   const step=Math.min(pending,dt*26,pending*(1-Math.exp(-13*dt)));
   crank=(crank+step)%(2*Math.PI);
   pending-=step;
   if(dt>0)speed+=(step/dt-speed)*(1-Math.exp(-dt*5));
   effort=Math.min(1,Math.max(0,(speed-15)/9));
   // Pass through the back view on reversals and avoid flicker near neutral.
   if(!fighting()&&phase!=='won'&&phase!=='lost')facing=side;
   else if(facing && facing*lean<.16)facing=0;
   else if(!facing && Math.abs(lean)>.34)facing=Math.sign(lean);
   const pose=poses[facing+1],scale=.62;
   const tug=tension*(1+index*.12)*(1+.13*Math.sin(time*17));
   const pump=effort*Math.sin(crank);
   const left=636+effort*4*Math.cos(crank)+lean*14-pose.waist*scale;
   const top=729+14*load+17*swing-7*lift-826*scale+7*tug+2*Math.sin(time*2)+3*Math.sin(crank)+effort*10+5*pump;
   // Pivot around the waist. Project the handle through the same transform.
   const turn=-side*.29*heave;
   const pivotX=left+pose.waist*scale,pivotY=top+826*scale;
   const dx=(pose.grip-pose.waist)*scale,dy=(pose.top-826)*scale;
   const baseX=pivotX+dx*Math.cos(turn)-dy*Math.sin(turn);
   const baseY=pivotY+dx*Math.sin(turn)+dy*Math.cos(turn);
   const air=landing?clamp((age-.2)/.98):0;
   const arc=1-(1-clamp(air/.62))**2;
   const mouthX=x+(640+side*300-x)*arc+side*32*Math.sin(air*6);
   const mouthY=y+(153-y)*arc+26*Math.sin(air*9)*arc;
   const angle=-side*.48*swing+lean*.19+tug*dir*.08;
   const tip=640+side*135*heave+lean*236+tug*dir*42-side*(290*swing+90*lift);
   const ty=136-81*heave+90*load+12*pump+54*tug+Math.sin(time*4)*5+75*swing-35*lift+70*flight*(1-flight);
   g.save();g.lineCap='round';
   for(const [color,w] of [['#46220f',7],['#cd8838',4],['#ffe7a1',1.6]]){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(baseX,baseY);
    g.bezierCurveTo(baseX+117*Math.sin(angle),baseY-114,tip+75+35*tug,ty-48,tip,ty);g.stroke()
   }
   g.lineWidth=2;g.strokeStyle=hp<25||active&&rod*dir<.35?'#ffad84':'#fffdfa';
   const held=['ready','swing','miss'].includes(phase);
   const travel=held?0:phase==='flight'?flight:1;
   const u=tip+side*58+(target-tip-side*58)*travel;
   const v=(ty+100)*(1-travel)+depth*travel-460*travel*(1-travel);
   const endX=landing?mouthX:fighting()?x:u,endY=landing?mouthY:fighting()?y:v;
   g.beginPath();g.moveTo(tip,ty);
   if(landing)g.lineTo(endX,endY);
   else g.quadraticCurveTo((tip+endX)/2,ty+80*(1-tension),endX,endY);g.stroke();
   if(travel<1)floatAt(u,v);
   if(effort>.28){
    // Sweat beads spring away from the temple opposite the rod.
    const side=facing<0?1:-1;
    g.save();g.fillStyle='#b4efff';g.strokeStyle='#236888';g.lineWidth=1.5;
    for(let j=0;j<3;j++){
     const t=(time*2.6+j/3)%1;
     g.globalAlpha=effort*Math.sin(Math.PI*t);
     g.save();g.translate(636+lean*14+side*(90+46*t),top+178+j*16-40*t+26*t*t);
     g.rotate(side*(-2.2+j*.36));
     g.beginPath();g.moveTo(0,-10);g.bezierCurveTo(-17,12,17,12,0,-10);g.fill();g.stroke();g.restore()
    }
    g.restore()
   }
   if(landing)landFish(mouthX,mouthY,y,side,air);
   g.translate(baseX,baseY);g.rotate(turn);g.translate(0,(380-pose.top)*scale);g.scale(scale,scale);drawPose(facing+1);
   g.restore()
  }
  function landFish(u,v,water,side,t){
   if(age<.2){shadow(x,water,-dir,.72);return}
   const spray=clamp(t/.72);
   g.save();g.translate(x,water);
   g.globalAlpha=1-spray;g.strokeStyle='#ddffff';g.lineWidth=3;
   g.beginPath();g.ellipse(0,0,32+120*spray,7+24*spray,0,0,Math.PI*2);g.stroke();
   for(let j=0;j<26;j++){
    g.fillStyle=j%2?'#edffff':'#7cf2ff';
    g.beginPath();g.ellipse((j-12.5)*10*spray,-(230+j*83%425)*spray*(1-spray),3,8,j*.2,0,Math.PI*2);g.fill()
   }
   g.restore();
   // Keep the mouth pinned to the line as the tail swings down.
   const w=(150+index*15)*(.72+.28*clamp(t*3));
   g.save();g.beginPath();g.rect(0,0,1280,water+6);g.clip();
   g.translate(u,v);g.scale(-side,1);
   g.rotate(-1.14+.26*Math.sin(17*t)+.08*Math.sin(40*t));
   sprite(-w*.38,0,w,1);g.restore()
  }
  function floatAt(u,v,wet=false){
   g.save();g.translate(u,v);
   const bob=wet?dip+1.6*Math.sin(time*5):0;
   function paint(under){
    g.save();
    if(wet){
     g.beginPath();g.rect(-45,under?0:-90,90,90);g.clip();
     if(under){
      g.globalAlpha=.36*clamp(1-dip/35);
      g.translate(1.6*Math.sin(time*7),0);g.scale(1.07,.77)
     }
    }
    g.translate(0,bob);g.rotate(.09*Math.sin(time*4));
    g.fillStyle='#38231b';g.fillRect(-2,-32,4,64);
    g.fillStyle='#ff4931';g.fillRect(-2,-33,4,11);
    g.fillStyle='#ffed89';g.fillRect(-2,-23,4,4);
    g.beginPath();g.ellipse(0,0,12,18,0,0,2*Math.PI);
    g.lineWidth=1.2;g.strokeStyle='#502e1a';g.stroke();g.clip();
    const shade=g.createRadialGradient(-5,-9,1,0,0,17);
    shade.addColorStop(0,'#ffb055');shade.addColorStop(.48,'#ff4016');shade.addColorStop(1,'#8a120c');
    g.fillStyle=shade;g.fillRect(-12,-18,24,36);
    const white=g.createLinearGradient(-12,0,12,0);
    white.addColorStop(0,'#a59071');white.addColorStop(.32,'#ffffef');white.addColorStop(1,'#72b3b6');
    g.fillStyle=white;g.fillRect(-12,-4,24,23);
    g.fillStyle='#311d17';g.fillRect(-12,-6,24,2);
    g.fillStyle='#fff8cf';g.beginPath();g.ellipse(-5,-11,2,4,.5,0,7);g.fill();g.restore()
   }
   if(wet)paint(true);
   paint(false);
   if(wet&&bob<19){
    g.strokeStyle='#caffe9';g.lineWidth=1.6;
    g.beginPath();g.ellipse(0,0,15,3,0,0,Math.PI);g.stroke()
   }
   g.restore()
  }
  function shadow(u,v,side,alpha){
   g.save();g.translate(u,v);const scale=.88+index*.17;
   g.scale(side*scale,scale);g.rotate(.12*Math.sin(time*6));
   g.fillStyle='rgba(3,35,45,'+alpha+')';
   const tail=12*Math.sin(time*(phase==='pull'?21:10));
   g.beginPath();g.moveTo(-43,0);g.quadraticCurveTo(-27,-32,40,-4);
   g.lineTo(65,tail-17);g.lineTo(61,tail);g.lineTo(65,tail+17);
   g.lineTo(40,4);g.quadraticCurveTo(-27,32,-43,0);g.fill();g.restore()
  }
  function surface(){
   const biting=phase==='bite',land=phase==='wait',hook=phase==='hook';
   const p=land?clamp(age/wait):1;
   g.save();g.translate(target,depth);
   const side=bank?-1:1;
   shadow(side*(37+(1-p)*205+10*Math.sin(time*4)),8+Math.sin(time*3)*10,side,.6*p);
   const t=phase==='nibble'?age%.62/.62:age%1;
   g.strokeStyle='rgba(222,255,255,'+(1-t)+')';g.lineWidth=2;
   g.beginPath();g.ellipse(0,0,16+72*t,5+15*t,0,0,Math.PI*2);g.stroke();
   if((land||biting||hook)&&age<.48){
    const a=age/.48;g.fillStyle='#d9ffff';
    for(let j=0;j<14;j++){
     g.beginPath();g.arc((j-6.5)*13*a,-(135+80*(j%3))*a*(1-a),4*(1-a),0,Math.PI*2);g.fill()
    }
   }
   if(!hook)floatAt(0,0,true);
   if(biting)label('！',0,-66,48,'#ffdb63');
   g.restore()
  }
  function reveal(){
   const t=clamp(age/.36),pop=1+2.7*(t-1)**3+1.7*(t-1)**2;
   g.save();g.translate(640,321);
   const light=g.createRadialGradient(0,0,55,0,0,625);
   light.addColorStop(0,'#ffe699');light.addColorStop(.34,'#14676eef');light.addColorStop(1,'#041c32e8');
   g.fillStyle=light;g.fillRect(-640,-321,1280,720);
   g.save();g.rotate(age*.08);
   for(let j=0;j<24;j++){
    g.rotate(Math.PI/12);g.fillStyle=j%2?'#fff3b52c':'#fff3b51a';
    g.beginPath();g.moveTo(0,0);g.lineTo(900,-62);g.lineTo(900,62);g.fill()
   }
   g.restore();
   for(let j=0;j<80;j++){
    const a=j*2.4,r=(145+j*47%560)*(1-Math.exp(-age*6));
    g.save();g.translate(r*Math.cos(a),r*Math.sin(a)+age*age*190);
    g.rotate(j+age*(j%9-4));g.fillStyle=['#ff8058','#ffe57b','#b4fff4','#fff6cf'][j%4];
    g.fillRect(-5,-10,10,20*Math.cos(8*age+j));g.restore()
   }
   g.save();g.scale(pop,pop);g.rotate(-.26*(1-t));
   g.shadowColor='#fff6b9';g.shadowBlur=23;
   sprite(0,0,330,1);g.restore();
   label('釣れた！ 金平糖＋1',0,-232,60,'#ffe47a');
   if(age>.16){
    label(name,0,211,43);
    label(cm.toFixed(1)+' cm',0,275,50,'#ffdf69')
   }
   if(age>.65)label('釣り場に戻る',0,355,22);
   g.restore()
  }
  function castingUI(){
   if(phase==='ready'){
    g.strokeStyle='#fff9b3';g.lineWidth=3;
    g.beginPath();g.ellipse(target,depth,41,12,0,0,Math.PI*2);g.stroke();
    label('＋',target,depth,23);
    for(const u of [175,1105])label('↑',u,580+14*Math.cos(5*time),62)
   }
   if(phase==='miss')label('…',target,depth-34,42);
   panel(1127,22,130,67);label('戻る',1192,56)
  }
  const water=riverLayer(bg);
  const channel=new Path2D('M40 272 L382 261 L448 254 L805 258 L1256 269 L1280 276 V405 L1230 434 L1200 484 L1115 512 L1076 591 L1113 617 L1072 641 L1060 589 L968 588 L966 641 H268 L264 589 L182 584 L160 596 L221 570 L157 535 L104 475 L58 430 L73 367 L0 342 V307 Z');
  function river(y){
   g.drawImage(bg,0,0,1280,720);
   if(phase==='won')return;
   g.save();g.clip(channel);
   const wet=['wait','nibble','bite','hook'].includes(phase);
   const power=fighting()?(.5+tension*.55):phase==='land'?clamp(1-age):
    wet?(phase==='wait'?.22+.68*clamp(1-age):.72):0;
   if(!water?.draw(g,time,wet?target:x,wet?depth:y,power,fighting()?127:98)){
    // Canvas-only devices still get moving reflections.
    bands(g,bg,time,0,1280,254,642,0,bg.height/720,bg.width/1280)
   }
   glints(g,time,0,266,1280,368,105);
   g.restore()
  }
  // Stagger the two canopies without consuming the fishing RNG.
  const foliage=[
   // branch x/y, landing x/y, fall duration, delay, light and shaded faces
   [1124,58,941,404,2.85,.12,'#ffcf56','#d65e21'],
   [135,77,217,468,3.35,2.1,'#ffdf58','#c58420'],
   [850,36,820,325,2.7,5.2,'#cfea61','#739634'],
   [48,179,177,354,2.35,8.3,'#ffb743','#cb4c1a'],
   [1215,89,961,508,3.6,10.6,'#f9df68','#bd8524']
  ];
  function wake(y){
   g.save();g.clip(channel);
   shadow(x,y,-dir,.63);
   g.lineCap='round';
   for(let j=0;j<4;j++){
    const t=(time*1.5+j*.25)%1;
    g.strokeStyle='rgba(208,255,250,'+(.6*(1-t))+')';g.lineWidth=2.4-t;
    g.beginPath();g.ellipse(x-dir*58*t*tension,y+4,20+t*65,5+t*16,0,.23+j*.9,4.9+j*.9);g.stroke()
   }
   g.restore()
  }
  function frame(now){
   const dt=Math.min(.08,(now-last)/1000);last=now;time+=dt;age+=dt;
   const light=clock();
   advance(dt);
   if(phase==='pull'){
    x+=dir*dt*(index===1?168:90);
    if(age>.45&&rod*dir<.35)hp=Math.max(0,hp-21*dt);
    if(!hp)change('lost');
    else if(age>pull||x-bank<135||x-bank>458)change('rest')
   }else if(phase==='rest'&&age>rest)change('pull');
   const y=depth+(start-dist)*6+Math.sin(time*5)*3;
   river(y);
   if(fighting())wake(y);
   if(phase!=='won'&&phase!=='lost'){
    const focus=fighting()?{x,y}:['wait','nibble','bite','hook'].includes(phase)?{x:target,y:depth}:null;
    leaves(g,time,channel,foliage,focus)
   }
   angler(dt,phase==='pull',y);
   if(['wait','nibble','bite','hook'].includes(phase))surface();
   g.fillStyle='rgba(237,113,26,'+light.warm*.22+')';g.fillRect(0,0,1280,720);
   g.fillStyle='rgba(6,16,62,'+(1-light.day)*.68+')';g.fillRect(0,0,1280,720);

   if(phase==='won'||phase==='lost'){
    if(phase==='won')reveal();
    else{
     panel(340,213,600,294);
     label('糸が切れた…',640,315,42);
     label('釣り場に戻る',640,430,22)
    }
    cv.dataset.phase=phase;
    raf=requestAnimationFrame(frame);return
   }
   if(!fighting()){
    if(phase!=='land')castingUI();
    cv.dataset.phase=phase;raf=requestAnimationFrame(frame);return
   }
   const active=phase==='pull',match=rod*dir>=.35;

   panel(22,22,330,67);label('糸の耐久　'+Math.ceil(hp)+'%',187,47,23);
   g.fillStyle=hp>30?'#91e7ba':'#ff8665';g.fillRect(46,68,282*hp/100,8);
   if(active)label(dir>0?'→':'←',640,64,65,match?'#92ffce':'#fff2b2');
   panel(908,22,197,67);label('残り '+dist.toFixed(1)+' m',1006,56);
   panel(1127,22,130,67);label('戻る',1192,56);
   panel(50,525,244,143);label('竿',172,563);
   label('←　　　　→',172,616,29);label('●',172+rod*52,615,33,'#a6ffdd');
   panel(986,525,244,143);label(active?'×':'リール',1108,563,25,active?'#ffb08a':'#fff6d7');
   if(!active)label('↕',1108,615+Math.sin(crank)*9,48);
   cv.dataset.phase=phase;cv.dataset.direction=dir;
   raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
 }
 // Refract only the visible rows. Callers can clip out land and structures.
 function bands(g,bg,time,x,width,start,end,sourceY,scaleY,scaleX=1){
  for(let row=start;row<end;row+=3){
   const dx=2.7*Math.sin(row*.21-time*2)+1.5*Math.sin(row*.35+time*3);
   const dy=1.5*Math.sin(row*.17+time*2.5);
   g.drawImage(bg,x*scaleX,sourceY+(row+dy)*scaleY,width*scaleX,3*scaleY,x+dx,row,width,3)
  }
 }
 function glints(g,time,left,top,width,height,count){
   g.lineCap='round';
   for(let j=0;j<count;j++){
    const u=left+(j*317+time*17)%width,v=top+(j*137)%height;
    const light=Math.max(0,Math.sin(j*13+time*2.6));
    if(!light)continue;
    g.strokeStyle='rgba(223,255,244,'+light*.52+')';g.lineWidth=1+light;
    g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+6,v-2,u+light*18,v);g.stroke()
   }
 }
 let blade;
 function leaves(g,time,channel,foliage,focus){
   const clamp=n=>Math.max(0,Math.min(1,n));
   blade??=new Path2D('M-13 0 Q-9 -10 4 -6 L3 -8 Q9 -6 16 0 Q8 2 4 7 L3 5 Q-7 10 -13 0Z');
   foliage.forEach(([bx,by,lx,ly,fall,delay,sun,shade],i)=>{
    const period=14.3+i*.17;
    const t=(time+period-delay)%period;
    if(t>fall+7)return;
    const p=clamp(t/fall),drift=Math.max(0,t-fall);
    const flutter=t*4.7+i*2,wet=t>=fall;
    const sway=Math.sin(p*Math.PI);
    const u=bx+(lx-bx)*p+54*sway*Math.sin(flutter*.73)+17*drift+5*Math.sin(drift*1.7);
    const v=by+(ly-by)*p+12*sway*Math.sin(flutter*1.46)+drift*3+2*Math.sin(drift*4);
    const size=.79+(ly-300)/490;
    g.save();
    g.globalAlpha=clamp(t*5)*clamp(7-drift);
    // Keep the bite signal and the fighting silhouette readable.
    if(focus)g.globalAlpha*=clamp((Math.hypot(u-focus.x,v-focus.y)-36)/54);
    if(wet){
     g.clip(channel);
     if(drift<1.1){
      g.strokeStyle='rgba(215,255,251,'+(.76*(1-drift/1.1))+')';g.lineWidth=1.6;
      g.beginPath();g.ellipse(lx+6*drift,ly,6+48*drift,2+12*drift,0,0,Math.PI*2);g.stroke()
     }
     g.fillStyle='rgba(3,57,60,.42)';
     g.beginPath();g.ellipse(u+2,v+4,14*size,4*size,0,0,Math.PI*2);g.fill()
    }
    g.translate(u,v);
    g.scale(size,size*(wet?.58+.09*Math.sin(drift*5):1));
    g.rotate(.22+.46*Math.sin(drift*.96+i)+sway*1.18*Math.sin(flutter*.78));
    g.scale(1,1-sway*.92*Math.sin(flutter)**2);
    g.lineWidth=1;g.strokeStyle='#804921';g.fillStyle=shade;g.fill(blade);g.stroke(blade);
    g.clip(blade);g.fillStyle=sun;g.fillRect(-15,-10,32,10);
    g.strokeStyle='#fff2a0';g.beginPath();g.moveTo(-14,0);g.lineTo(14,0);
    g.moveTo(-6,0);g.lineTo(-1,-5);g.moveTo(-2,0);g.lineTo(5,5);g.stroke();
    g.restore()
   })
  }
// Cache curved threads of water once. The drawing clock advances foam along
// the curves without displacing the painted banks or sampling the whole frame.
function preparePool(water){
 const pool={...water,clip:new Path2D(water.outline)};
 if(!water.currents)return pool;
 pool.mask=new Path2D(water.mask);
 pool.threads=[];
 let seed=47;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(const [curve,width,speed,count] of water.currents){
  for(let i=0;i<count;i++){
   const path=new Path2D(curve),spread=width*(random()-.5);
   const size=Math.min(1,speed/125),length=(5+random()*22)*size;
   pool.threads.push({path,dx:spread,dy:spread*.19,phase:random()*240,
    dash:[length,17+random()*55,2*size,20+random()*65],
    speed:speed*(.72+random()*.48),width:(.65+random()**3*6)*size,
    tint:i%5===0?'#158c9f':'#f2ffff'})
  }
 }
 return pool
}
function currents(c,t,water,lite){
 c.save();c.clip(water.mask);c.lineCap='round';
 const stride=lite?2:1;
 for(let i=0;i<water.threads.length;i+=stride){
  const s=water.threads[i];
  c.save();c.translate(s.dx,s.dy);
  c.setLineDash(s.dash);c.lineDashOffset=-t*s.speed-s.phase;
  c.lineWidth=s.width;c.strokeStyle=s.tint;
  c.globalAlpha=(.29+.10*Math.sin(t*3+s.phase))/(1+.21*s.width);
  c.stroke(s.path);c.restore()
 }
 // Spray rises from the foot of each drop and disperses in the breeze.
 c.fillStyle='#efffff';
 for(const [x,y,width,height] of water.spray){
  for(let i=0;i<36;i+=stride){
   const f=(t*(.63+i%5*.09)+i*.618)%1;
   const drift=(i*17%37/37-.5)*width;
   const u=x+drift*(1+.42*f)+f*7,v=y-height*f*(1.15-f*.64);
   c.globalAlpha=Math.sin(f*Math.PI)*(i%4===0?.09:.75);
   if(i%4===0){
    const r=10+f*height*.55;
    const mist=c.createRadialGradient(u,v,0,u,v,r);
    mist.addColorStop(0,'#efffff');mist.addColorStop(1,'#efffff00');
    c.fillStyle=mist;c.fillRect(u-r,v-r,r*2,r*2);c.fillStyle='#efffff'
   }else{
    c.beginPath();c.arc(u,v,.48+i%3*.3,0,Math.PI*2);c.fill()
   }
  }
 }
 c.restore()
}
function pool(c,img,t,water,lite){
 const {clip,bounds,foliage,falls=[]}=water;
 const [x,y,w,h]=bounds;
 c.save();c.clip(clip);
 bands(c,img,t*.68,x,w,y,y+h,0,img.height/512,img.width/1024);
 glints(c,t,x,y,w,h,lite?9:21);
 c.restore();
 if(water.threads)currents(c,t,water,lite);
 if(foliage)leaves(c,t,clip,foliage);
 // White water travels down the ledges, staying within the painted falls.
 c.save();c.lineCap='round';c.lineWidth=1.4;
 for(const [x,y,w,h] of falls){
  for(let i=0;i<9;i++){
   const v=(t*1.7+i*.383)%1,u=x+w*((i*7)%9)/9-6*v;
   c.strokeStyle='rgba(235,255,255,'+Math.sin(Math.PI*v)*.72+')';
   c.beginPath();c.moveTo(u,y+v*h);c.lineTo(u-1.5,y+v*h+4);c.stroke()
  }
 }
 c.restore()
}
 return {play,species,bands,pool,preparePool}
})();
