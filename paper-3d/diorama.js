// Height field and folded edge decorations. Projection keeps the original x/z controls.
function makeArenaFloor(gl,restore){
 const prog=gl.createProgram(),vao=gl.createVertexArray(),buf=gl.createBuffer(),tex=gl.createTexture();
 function shader(type,s){
  const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\n'+s);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(prog,sh)
 }
 shader(gl.VERTEX_SHADER,`
 precision highp float;
 layout(location=0) in vec3 point;
 layout(location=1) in vec4 tint;
 uniform vec4 gust;
 uniform float texWidth,time,offset,zone;
 out vec2 uv;
 out vec4 paint;
 out vec3 world;
 void main(){
  vec3 p=point;
  float dx=p.x-gust.x,dz=p.z-gust.y;
  float wave=clamp(1.-length(vec2(dx,dz*1.4))/175.,0.,1.)*gust.z;
  if(tint.a>1.5&&zone!=1.){
   float bend=.12*sin(time*2.4+p.z*.04+p.x*.02)+wave*1.08*gust.w;
   p.x+=bend*tint.a;
   p.y-=abs(bend)*tint.a*.42;
  }
  uv=vec2((point.x+180.)/texWidth,point.z/720.);
  paint=tint;world=p;
  gl_Position=vec4((p.x-offset-640.)/640.,(360.-p.z+p.y)/360.,.75-p.z*.0017-p.y*.0005,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec2 uv;
 in vec4 paint;
 in vec3 world;
 uniform sampler2D paper;
 uniform float zone,time;
 out vec4 color;
 void main(){
  if(paint.a>0.){color=vec4(paint.rgb,1.);return;}
  vec4 albedo=texture(paper,uv);
  if(albedo.a<.004)discard;
  vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
  float sun=clamp(.95+.32*normal.x+.27*normal.z,.71,1.18);
  float pool=.5+.5*sin(world.x*.016+sin(world.z*.033+time*.32)+time*.37);
  vec3 hue=zone==0.?vec3(1.,.89,.44):zone==1.?vec3(.35,.84,1.):vec3(1.,.34,.1);
  float m=pow(pool,4.)*(.5+.5*cos(world.z*.05+world.x*.03+time*.44));
  color=vec4((albedo.rgb*sun+hue*.119*m)*albedo.a,albedo.a);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const loc=Object.fromEntries(['time','offset','zone','gust','texWidth','paper'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 const capacity=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 let last=null,count=0;
 function build(img,zone){
  let data=[],seed=783+zone;
  const r=()=>((seed=seed*16807%2147483647)/2147483647);
  const tri=(a,b,d,clr=[0,0,0],h=0)=>data.push(...a,...clr,h,...b,...clr,h,...d,...clr,h);
  let prev;
  for(let j=0;j<=22;j++){
   const z=170+j*26,edge=Math.min(1,Math.max(0,Math.abs(z-490)-146)/88),row=[];
   for(let i=0;i<=80;i++){
    const x=i*28-50;
    let y=zone===2?0:(r()-.5)*(4+edge*14)+edge*edge*9+1.6*Math.sin(i*.6+j*.48);
    row.push([x,y,z]);
    if(i&&j){tri(prev[i-1],prev[i],row[i]);tri(prev[i-1],row[i],row[i-1])}
   }
   prev=row
  }
  const palette=[[[.28,.45,.18],[.66,.76,.24],[.81,.85,.37]],[[.25,.46,.72],[.46,.85,.96],[.8,.94,1]],[[.67,.2,.13],[.94,.4,.14],[1,.72,.24]]][zone];
  for(let i=0;i<328;i++){
   let x=r()*2170,z=i<110?321+r()*45:i<215?655+r()*62:365+r()*285;
   const border=i<215,s=(border?.66+r():.31+r()*.37)*(zone===2?.33:1);
   if(!border&&zone===1&&i%3)continue;
   const base=zone===2?0:border?6:2;
   for(let j=-1;j<=1;j++){
    const h=(12+r()*18)*s,w=(zone===1?6:4)*s,lean=(j*11-3+r()*6)*s;
    const a=[x-w,base-6,z],b=[x+w,base-6,z],tip=[x+lean,h+base,z],fold=[x+lean*.32,h*.47+base,z+3];
    const left=palette[j===0?1:0],right=palette[j===0?2:1];
    for(const [l,v,col] of [[a,fold,left],[fold,b,right]]){
     for(const pt of [l,v,tip])data.push(...pt,...col,pt===tip?h:pt===fold?h*.46:1)
    }
   }
  }
  count=data.length/7;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);last=img
 }
 return (c,img,zone,x,time,wind)=>{
  if(gl.isContextLost()||capacity<img.width)return false;
  gl.useProgram(prog);gl.bindVertexArray(vao);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);
  try{
   if(last!==img)build(img,zone);
   gl.uniform1i(loc.paper,1);gl.uniform1f(loc.texWidth,img.width);gl.uniform1f(loc.zone,zone);gl.uniform1f(loc.offset,x);
   gl.uniform1f(loc.time,time);gl.uniform4fv(loc.gust,wind);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.drawArrays(gl.TRIANGLES,0,count);c.drawImage(gl.canvas,0,0);return true
  }finally{gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null);gl.useProgram(restore)}
 }
}


/* Real-time diorama layer. The game still owns movement, collision and combat. */
const diorama=(()=>{
 const canvas=document.createElement('canvas');
 canvas.width=1280;canvas.height=720;
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl||typeof DecompressionStream==='undefined')return null;
 const prog=gl.createProgram(), cache={};
 function compile(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\n'+src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(prog,sh)
 }
 try{
 compile(gl.VERTEX_SHADER,`
 precision highp float;
 layout(location=0) in vec3 vertex;
 layout(location=1) in vec3 rgb;
 layout(location=2) in float material;
 uniform float clock,scroll,scene,shadowPass;
 out vec3 sunCoord;
 out vec3 col,world;
 flat out float kind;
 void main(){
  vec3 p=vertex/900.;
  float x=p.x,y=p.y,z=p.z,t=clock;
  float air=sin(t*1.64+x*.83+z*.42)+.42*sin(3.44*t-x*1.08);
  kind=material;col=rgb;
  if(kind==1.||(scene==1.&&kind==0.&&p.y>.3)){
   float sway=smoothstep(.1,3.8,y);
   p.x+=sway*.069*air;p.z+=sway*.04*sin(x+t*2.);
   col*=1.+.021*air;
  }else if(kind==2.){
   float base=3.254-.41*sin(3.14159*clamp((x-(x<10.?2.48:18.12))/(x<10.?2.18:2.68),0.,1.));
   float v=clamp((base-y-.026)*3.9,0.,1.);
   p.x+=v*(.079+.072*air);p.z+=v*.19*sin(4.1*t+x*4.);p.y+=v*.061*(1.+air*.6);
   col*=1.+v*.13*cos(4.1*t+x*4.);
  }else if(kind==3.){
   float v=clamp((3.83-y)/1.55,0.,1.);
   float wave=sin(t*3.7-v*5.+x*2.8)+.29*sin(t*6.-v*8.+x*6.);
   p.x+=v*(.13+.097*air+.055*wave);p.z+=v*(.17+.155*wave);
   p.y+=v*v*(.066+.062*air);col*=1.+v*.145*wave;
  }else if(kind==4.)col+=vec3(.16,.115,.03)*(.62+.23*sin(t*6.+x)+.14*sin(t*13.+x));
  else if(kind==5.){col*=1.+.047*sin(z*5.+t*1.7+x*2.);if(y>-.797)p.x+=.12*sin(t+x*2.);}
  else if(kind==6.)col+=vec3(.07,.1,.17)*(.6+.5*sin(t*2.4+x*1.2));
  world=p;
  float cx=scene==0.?11.25:0.;
  sunCoord=vec3((p.x-cx+.56*p.y)/16.,(p.z-.7*p.y)/13.,-p.y/16.);
  if(shadowPass>.5){gl_Position=vec4(sunCoord,1.);return;}
  if(scene==3.){
   float x=(p.x-6.4-scroll*.01);
   float w=1.-.044*p.z;
   float sy=712.-(p.y-1.)*94.+(p.z-4.39)*18.;
   gl_Position=vec4(x/6.4,(360.-sy)*w/360.,-p.z/18.,w);
  }else if(scene==0.){
   float a=p.y-2.66,b=p.z-.55;
   float d=a*.217+b*.976;
   float w=1.-d*.041;
   gl_Position=vec4((p.x-6.4-scroll*.01)/6.4,(a*.976-b*.217)/3.6,-d/36.,w);
   col=mix(col,vec3(.77,.87,.82),smoothstep(5.,23.,-z)*.85);
   col+=vec3(.19,.068,.009)*exp(-2.4*distance(p,vec3(6.1,.7,-1.)))*(.85+.2*sin(t*11.));
  }else if(scene==1.){
   float h=p.y-.078;
   gl_Position=vec4((p.x+h*.058*sin(t*.23))/9.6,(h*.6-p.z*.8)/5.4,(-p.z*.6-h*.8)/16.,1.);
  }else{
   float d=p.z*.985+(p.y+.92)*.17;
   gl_Position=vec4((p.x+1.13-scroll*.00186)/6.38,((p.y+.92)*.985-p.z*.17)/4.3,-d/32.,1.-.042*d);
   col=mix(col,vec3(.72,.72,.61),.38*smoothstep(1.,7.,-z));
  }
 }`);
 compile(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec3 col,world;
 flat in float kind;
 uniform float cutoff,scene,clock,shadowPass;
 in vec3 sunCoord;
 uniform highp sampler2DShadow shadows;
 out vec4 color;
 void main(){
  if(shadowPass>.5){color=vec4(1.);return;}
  if(scene==3.){color=vec4(col,1.);return;}
  if(world.z<cutoff||(cutoff>-30.&&(kind==7.||kind==5.)))discard;
  vec2 uv=gl_FragCoord.xy;
  float grain=fract(52.982*fract(dot(uv,vec2(.06711056,.00583715))));
  float mottling=sin(world.x*37.+sin(world.y*31.))*cos(world.y*29.+world.z*21.);
  vec3 c=col*(.957+.086*grain+.014*mottling);
  if(scene==0. && world.y<.15)c*=.89+.11*smoothstep(-.8,1.,world.z);
  if(scene==1.&&kind==5.)c+=.026*sin(world.z*13.+sin(world.x*4.)+clock);
  vec3 q=sunCoord*.5+.5;
  if(q.x>.001&&q.x<.999&&q.y>.001&&q.y<.999){
   q.z-=.00135;
   float visible=texture(shadows,q);
   c*=mix(vec3(.82,.825,.89),vec3(1.065,1.052,1.03),visible);
  }
  c+=vec3(.022,.016,.006);
  color=vec4(c,1.);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 }catch(e){console.warn(e);return null}
 const u=Object.fromEntries(['scene','clock','scroll','cutoff','shadowPass'].map(k=>[k,gl.getUniformLocation(prog,k)]));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
 const size=2048,depth=gl.createTexture(),fb=gl.createFramebuffer();
 gl.bindTexture(gl.TEXTURE_2D,depth);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
 for(const [k,v] of [[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 let shadowScene='',lastTime=0;
 const soft=document.createElement('canvas'),brush=soft.getContext('2d');
 soft.width=320;soft.height=180;
 function focus(c,mode){
  brush.drawImage(canvas,0,0,320,180);
  c.save();c.imageSmoothingEnabled=true;
  if(mode==='fight'){c.globalAlpha=.79;c.drawImage(soft,0,0,1280,720)}
  else{
   for(let j=0;j<10;j++){
    c.globalAlpha=.87*(1-j/10);
    c.drawImage(soft,0,j*4,320,4,0,j*16,1280,16);
    c.drawImage(soft,0,177-j*3,320,3,0,708-j*12,1280,12)
   }
  }
  c.restore()
 }
 function load(key){
  if(cache[key])return;
  cache[key]={};
  (async()=>{
   const str=atob(paperMeshes[key]),a=new Uint8Array(str.length);
   for(let i=0;i<a.length;i++)a[i]=str.charCodeAt(i);
   const data=await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
   cache[key]={vbo,count:data.byteLength/10}
  })().catch(e=>console.warn('Diorama fallback',e))
 }
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 load('map0');load('stall');
 let active=null;
 function draw(c,key,scroll,t){
  active=null;load(key);
  const model=cache[key];if(!model.vbo||gl.isContextLost())return false;
  active=model;
  gl.bindBuffer(gl.ARRAY_BUFFER,model.vbo);
  for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(0,3,gl.SHORT,false,10,0);
  gl.vertexAttribPointer(1,3,gl.UNSIGNED_BYTE,true,10,6);
  gl.vertexAttribPointer(2,1,gl.UNSIGNED_BYTE,false,10,9);
  gl.uniform1f(u.scene,key==='stall'?3:key==='town'?0:key.startsWith('map')?1:2);
  gl.uniform1f(u.scroll,scroll);gl.uniform1f(u.clock,t);gl.uniform1f(u.cutoff,-40);
  if(key!=='stall'&&(shadowScene!==key||Math.abs(t-lastTime)>1.1)){
   shadowScene=key;lastTime=t;
   gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.viewport(0,0,size,size);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.uniform1f(u.shadowPass,1);gl.drawArrays(gl.TRIANGLES,0,model.count);
   gl.uniform1f(u.shadowPass,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.bindTexture(gl.TEXTURE_2D,depth);gl.viewport(0,0,1280,720)
  }
  if(key==='stall'||key.startsWith('map'))gl.clearColor(0,0,0,0);else gl.clearColor(.78,.89,.84,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES,0,model.count);
  if(key==='stall'){
   brush.clearRect(0,0,320,180);brush.drawImage(canvas,0,0,320,180);
   c.drawImage(soft,0,160,320,20,0,640,1280,80);return true
  }
  c.drawImage(canvas,0,0);if(key.startsWith("map"))return true;focus(c,key.startsWith("fight")?"fight":key);
  return true
 }
 function foreground(c,p){
  if(!active)return;
  const left=Math.floor(p.x)-52,top=Math.floor(p.z)-88;
  gl.enable(gl.SCISSOR_TEST);gl.scissor(left,720-top-98,104,98);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(u.cutoff,(p.z-360)/53.333+.12);
  gl.drawArrays(gl.TRIANGLES,0,active.count);
  gl.disable(gl.SCISSOR_TEST);
  c.drawImage(canvas,left,top,104,98,left,top,104,98)
 }
 let floor=null;
 try{floor=makeArenaFloor(gl,prog)}catch(err){console.warn('Ground fallback',err)}
 return {draw,foreground,floor}
})();
