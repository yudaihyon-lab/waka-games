// Offline only. Generate map textures before deployment.
function createSceneLight(width,height){
 const output=document.createElement('canvas')
 output.width=width;output.height=height
 const gl=output.getContext('webgl2',{alpha:false,antialias:false,depth:false})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\n'+source)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
  gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 out vec2 uv;
 void main(){
  vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec2 uv;
 out vec4 pixel;
 uniform sampler2D ground,material;
 uniform vec2 size;
 uniform vec3 ambient,beamColor;
 uniform vec4 beam;
 uniform float clock,relief,gloss;
 uniform vec3 lamps[8],colors[8];
 uniform int count;
 float lum(vec2 p){return dot(texture(ground,p).rgb,vec3(.25,.65,.1));}
 float fall(vec2 v){return exp(-dot(v,v));}
 void main(){
  vec2 p=uv*size;
  vec3 base=texture(ground,uv).rgb;
  vec2 mat=texture(material,uv).rg;
  float floorMask=mat.r,water=mat.g;
  vec2 dx=vec2(1.6/size.x,0),dy=vec2(0,1.6/size.y);
  // Approximate a relief normal from local changes in the painted stone.
  vec2 slope=vec2(lum(uv-dx)-lum(uv+dx),lum(uv-dy)-lum(uv+dy));
  slope=mix(slope,vec2(.018*sin(p.y*.4+clock),.04*sin(p.y*.78+clock*2.+p.x*.03)),water);
  vec3 normal=normalize(vec3(slope*relief,1.));
  float y=(p.y-beam.y)/size.y;
  float u=(p.x-beam.x-(p.y-beam.y)*beam.z)/beam.w;
  float ray=u/(1.+.65*y);
  float streak=.72+.16*sin(ray*15.+clock*.17)+.08*cos(ray*46.)+.04*sin(ray*91.);
  float haze=exp(-ray*ray*1.7)*streak*(1.-smoothstep(.06,.32,y));
  float pool=fall(vec2(u,y*7.));
  vec3 light=ambient+beamColor*(pool*.71+.28*haze);
  vec3 bloom=beamColor*haze*.26;
  vec3 shine=beamColor*(pool+.07);
  for(int i=0;i<8;i++){
   if(i>=count)break;
   vec2 offset=p-lamps[i].xy;
   vec2 d=offset/lamps[i].z;
   float strength=.97+.03*sin(clock*1.6+float(i));
   vec3 color=colors[i]*strength;
   light+=color*fall(d);
   bloom+=color*(.17*fall(d*1.65)+.29*fall(d*5.));
   shine+=color*fall(vec2(d.x*1.9,d.y*.53))*smoothstep(0.,.4,d.y);
  }
  vec3 rgb=base*light;
  float spec=pow(max(0.,dot(normal,normalize(vec3(-.23,-.27,1.)))),22.);
  rgb+=floorMask*(base*dot(normal.xy,vec2(-.36,-.43))+.39*shine*spec*(gloss+water));
  rgb+=bloom;
  rgb*=1.-.31*smoothstep(.18,.7,length(uv-.5));
  vec3 excess=max(rgb-.74,0.);
  rgb=min(rgb,vec3(.74))+.26*excess/(.26+excess);
  pixel=vec4(rgb,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc=name=>gl.getUniformLocation(program,name)
 const uniforms=Object.fromEntries(['size','clock','ambient','beam','beamColor','relief','gloss','lamps','colors','count'].map(n=>[n,loc(n)]))
 gl.uniform2f(uniforms.size,width,height)
 const textures=['ground','material'].map((name,i)=>{
  gl.uniform1i(loc(name),i)
  const texture=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,texture)
  for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR)
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,width,height)
  return texture
 })
 function upload(i,image){
  gl.activeTexture(gl.TEXTURE0+i)
  gl.bindTexture(gl.TEXTURE_2D,textures[i])
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image)
 }
 const layer=document.createElement('canvas')
 layer.width=width;layer.height=height
 const ctx=layer.getContext('2d')
 let active
 function configure(map){
  ctx.fillStyle='black';ctx.fillRect(0,0,width,height)
  ctx.fillStyle='red';ctx.fill(map.floor)
  ctx.fillStyle='yellow';ctx.fill(map.water)
  upload(1,layer)
  for(const name of ['ambient','beamColor'])gl.uniform3fv(uniforms[name],map[name])
  gl.uniform4fv(uniforms.beam,map.beam)
  for(const name of ['relief','gloss'])gl.uniform1f(uniforms[name],map[name])
  const lamps=map.lights.slice(0,8)
  gl.uniform1i(uniforms.count,lamps.length)
  lamps.forEach(({position,color},i)=>{
   gl.uniform3fv(loc('lamps['+i+']'),position)
   gl.uniform3fv(loc('colors['+i+']'),color)
  })
  active=map
 }
 return {draw(target,map){
  if(gl.isContextLost())return false
  if(active!==map)configure(map)
  upload(0,target.canvas)
  gl.uniform1f(uniforms.clock,0)
  gl.drawArrays(gl.TRIANGLES,0,3)
  target.drawImage(output,0,0)
  return true
 }}
}
