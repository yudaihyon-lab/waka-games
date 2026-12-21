export function createPaperWorld(T,canvas,art,rig,R,level){
 const {floors,houses,decor,footprint,groundPath,groundAt,rand}=level;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.NoToneMapping;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,110),focus=new T.Vector3(),camOffset=new T.Vector3(1.0,5.3,12.6);
 scene.add(new T.HemisphereLight(0xfff1d4,0xa0a79a,2.1));
 const sun=new T.DirectionalLight(0xffe7b9,1.2);sun.position.set(-10,16,11);scene.add(sun);
 const pos=(x,y,z)=>new T.Vector3(x,y,-z),tex=(im,repeat=false)=>{
  let a=im instanceof HTMLCanvasElement?new T.CanvasTexture(im):new T.Texture(im);a.needsUpdate=true;a.colorSpace=T.SRGBColorSpace;a.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  if(repeat)a.wrapS=a.wrapT=T.RepeatWrapping;
  return a;
 };
 const grass=tex(art.grass,true),soil=tex(art.soil,true),trail=tex(art.pathGround,true);
 const mat=(map,col=0xffffff,lit=false)=>lit?new T.MeshLambertMaterial({map,color:col,side:T.DoubleSide}):new T.MeshBasicMaterial({map,color:col,side:T.DoubleSide});
 const grassMat=mat(grass,0xf3f3e9),trailMat=mat(trail,0xf1dfc7),soilMat=mat(soil,0xd4bfa6),soilDark=mat(soil,0xbca58b);
 const objects=new Map();
 function geo(vertices,uv,idx){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(v=>[v.x,v.y,v.z]),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));g.setIndex(idx);g.computeVertexNormals();return g}
 function polyMesh(points,y,m,tile){
  const vs=points.map(([x,z])=>pos(x,y,z)),uv=points.map(([x,z])=>[x/tile,z/tile]);
  let tri=T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[]).flat();
  return new T.Mesh(geo(vs,uv,tri),m);
 }
 function face(vs,uv,m){return new T.Mesh(geo(vs,uv,vs.length===3?[0,1,2]:[0,1,2,0,2,3]),m)}
 function ground(f){
  if(f.hidden)return;
  const root=new T.Group(),points=footprint(f),y=f.y,town=f.kind==='town';
  root.add(polyMesh(points,y,grassMat,3.8));
  if(town)root.add(polyMesh(groundPath(),y+.012,trailMat,3.45));
  const bottom=points.map(([x,z],i)=>{let deep=town?4.1:1.35+.26*Math.sin(i*1.5)+.24*rand(f.x+i);return pos(town?x:x+(f.x-x)*.23,y-deep,town?z:z+(f.z-z)*.2)});
  let n=points.length,top=points.map(([x,z])=>pos(x,y,z)),length=0;
  for(let i=0;i<n;i++){let j=(i+1)%n,len=top[i].distanceTo(top[j]),a=top[i],b=top[j],c=bottom[j],d=bottom[i];let uv=[[length/3.9,1],[(length+len)/3.9,1],[(length+len)/3.9,1-(b.y-c.y)/(town?4.1:1.65)],[length/3.9,1-(a.y-d.y)/(town?4.1:1.65)]];root.add(face([a,b,c,d],uv,(i%3===1?soilDark:soilMat)));length+=len;}
  // Thin overhanging paper grass rim, following the physical footprint.
  let rimPoints=points.map(([x,z])=>[x+(f.x-x)*.014,z+(f.z-z)*.022]),outer=rimPoints.map(([x,z])=>pos(x,y+.026,z));
  const rimMat=mat(grass,0x9baf63);
  for(let i=0;i<n;i++){let j=(i+1)%n,a=outer[i],b=outer[j],c=top[j].clone(),d=top[i].clone();c.y-=.055;d.y-=.055;root.add(face([a,b,c,d],[[0,1],[a.distanceTo(b)/2,1],[a.distanceTo(b)/2,0],[0,0]],rimMat))}
  const byMat=new Map();
  for(const m of [...root.children]){let a=byMat.get(m.material)||[];a.push(m.geometry);byMat.set(m.material,a);root.remove(m)}
  for(const [material,geos] of byMat){let vertices=[],uv=[],indices=[],offset=0;for(const g of geos){const a=g.attributes.position,b=g.attributes.uv;for(let i=0;i<a.count;i++){vertices.push(new T.Vector3(a.getX(i),a.getY(i),a.getZ(i)));uv.push([b.getX(i),b.getY(i)])}for(let n of g.index.array)indices.push(n+offset);offset+=a.count;g.dispose()}root.add(new T.Mesh(geo(vertices,uv,indices),material))}
  scene.add(root);objects.set(f,{root,z:f.z});
 }
 floors.forEach(ground);
 // Billboard sprites are actual depth-tested planes, not sorted Canvas layers.
 const actorMaterials=new Map();
 function spriteTexture(im){if(!actorMaterials.has(im)){const m=new T.MeshBasicMaterial({map:tex(im),color:0xffffff,side:T.DoubleSide,alphaTest:.13,transparent:false,depthWrite:true});actorMaterials.set(im,m)}return actorMaterials.get(im)}
 function paper(im,h,w=h*im.width/im.height,base=0){const g=new T.PlaneGeometry(w,h);g.translate(0,h*(.5-base),0);const m=new T.Mesh(g,spriteTexture(im));scene.add(m);return m}
 function place(m,x,y,z){m.position.copy(pos(x,y,z));m.rotation.y=Math.atan2(camOffset.x,camOffset.z)}
 const shCanvas=document.createElement('canvas');shCanvas.width=shCanvas.height=128;let sc=shCanvas.getContext('2d'),gr=sc.createRadialGradient(64,64,10,64,64,63);gr.addColorStop(0,'#26321fa0');gr.addColorStop(.55,'#27341f65');gr.addColorStop(1,'#27341f00');sc.fillStyle=gr;sc.fillRect(0,0,128,128);
 const shadowTex=tex(shCanvas);
 function shadow(r=1){let m=new T.Mesh(new T.PlaneGeometry(r*2,r*1.3),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;scene.add(m);return m}
 const decoList=decor.map(d=>{let m=paper(art[d.img],d.h);if(d.ambient){m.material=m.material.clone();m.material.color.setHex(0x9bb0a0);m.material.transparent=true;m.material.opacity=d.alpha||.55;m.material.depthWrite=false;m.renderOrder=-1}
  place(m,d.x,(d.y||0)-(d.ambient?1.9:0),d.z);return m});
 // Actual six-faced paper houses with independent roof slopes.
 const houseMats={};
 for(const id of ['house','shop'])houseMats[id]={front:mat(tex(art[id+'Front'])),side:mat(tex(art[id+'Side']),0xdbd1b6),roof:mat(tex(art[id+'Roof']),0xf0e0cf)};
 function house(h){
  const root=new T.Group(),m=houseMats[h.img],X=h.w/2,Z=h.d/2,Y=h.h,peak=Y+h.roof,E=.18;
  const P=(x,y,z)=>new T.Vector3(x,y,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  // Front wall faces camera (+Z). The second wall and roof are real meshes.
  root.add(face([P(-X,0,Z),P(X,0,Z),P(X,Y,Z),P(-X,Y,Z)],uv,m.front));
  root.add(face([P(X,0,-Z),P(-X,0,-Z),P(-X,Y,-Z),P(X,Y,-Z)],uv,m.side));
  root.add(face([P(X,0,Z),P(X,0,-Z),P(X,Y,-Z),P(X,Y,Z)],uv,m.side));
  root.add(face([P(-X,0,-Z),P(-X,0,Z),P(-X,Y,Z),P(-X,Y,-Z)],uv,m.side));
  let gableUV=[[0,.70],[1,.70],[.5,1]];
  root.add(face([P(-X,Y,Z),P(X,Y,Z),P(0,peak,Z)],gableUV,m.front));
  root.add(face([P(X,Y,-Z),P(-X,Y,-Z),P(0,peak,-Z)],gableUV,m.side));
  root.add(face([P(-X-E,Y-.06,Z+E),P(-X-E,Y-.06,-Z-E),P(0,peak,-Z-E),P(0,peak,Z+E)],uv,m.roof));
  root.add(face([P(X+E,Y-.06,-Z-E),P(X+E,Y-.06,Z+E),P(0,peak,Z+E),P(0,peak,-Z-E)],uv,m.roof));
  const fascia=new T.MeshBasicMaterial({color:h.img==='house'?0xd4a880:0xafc4b1,side:T.DoubleSide});
  for(let k of [-1,1])root.add(face([P(0,peak+.035,Z+E+.008),P(k*(X+E),Y-.04,Z+E+.008),P(k*(X+E),Y-.15,Z+E+.008),P(0,peak-.075,Z+E+.008)],uv,fascia));
  root.position.copy(pos(h.x,0,h.z));root.rotation.y=-h.yaw;scene.add(root);
  let sh=shadow(h.w*.73);sh.position.copy(pos(h.x,.022,h.z));sh.scale.y=1.2;
 }
 houses.forEach(house);
 const playerCanvas=document.createElement('canvas');playerCanvas.width=playerCanvas.height=512;const pc=playerCanvas.getContext('2d');
 const player=paper(playerCanvas,3.02,3.02,32/512),playerTex=player.material.map,playerShadow=shadow(.72);
 const enemyPool=[],seedPool=[],dropPool=[],fxPool=[];
 const seedGeo=new T.OctahedronGeometry(.27,0),seedMat=new T.MeshBasicMaterial({color:0xffcf6a}),seedInner=new T.MeshBasicMaterial({color:0xfff0bc});
 function gem(){let m=new T.Mesh(seedGeo,seedMat);m.scale.y=1.5;scene.add(m);return m}
 function particle(){let m=new T.Mesh(new T.SphereGeometry(.047,5,4),new T.MeshBasicMaterial({color:0xffffff}));scene.add(m);return m}
 function sign(text,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=80;let g=c.getContext('2d');g.fillStyle='#536b43';g.fillRect(8,6,240,65);g.strokeStyle='#dbd2a0';g.lineWidth=4;g.strokeRect(9,7,238,63);g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff0c7';g.fillText(text,128,39);let m=paper(c,.55,1.8);place(m,x,y,z)}
 for(let f of floors.filter(f=>f.kind==='check'||f.kind==='goal'))sign(f.kind==='check'?'CHECK':'GOAL',f.x,f.y+.02,f.z+1.4);
 function resize(w,h,dpr){renderer.setPixelRatio(Math.min(dpr,1.5));renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?45:34;cam.updateProjectionMatrix()}
 function draw({p,t,camera,seeds,enemies,drops,fx,flash}){
  // A real perspective camera stays on a horizontal track with fixed orientation.
  focus.set(camera.x+1.15,camera.y+1.25,0);cam.position.copy(focus).add(camOffset);cam.lookAt(focus);
  if(canvas.parentElement)canvas.parentElement.style.backgroundPosition=`${50+Math.sin(camera.x*.025)*7}% 50%`;
  for(const [f,o] of objects)o.root.position.z=-(f.z-o.z);
  pc.clearRect(0,0,512,512);let sp=Math.hypot(p.vx,p.vz);R.draw(pc,rig,{x:256,y:480,scale:1,dir:p.dir,idleTime:t,phase:p.phase,mode:sp<.25?'idle':sp>4?'run':'walk',speed:sp*50,airborne:!p.ground,jump:!p.ground||p.land>0?{airborne:!p.ground,vy:-p.vy*65,land:p.land,landSpeed:420}:null,attack:p.attack>0?1-p.attack/.31:null});
  if(p.attack>0){pc.save();pc.strokeStyle='#ffedb4';pc.globalAlpha=p.attack/.31;pc.lineWidth=9;pc.beginPath();pc.ellipse(256+p.dir*95,340,110,72,p.dir*-.45,-1.3,1.3);pc.stroke();pc.restore()}
  playerTex.needsUpdate=true;place(player,p.x,p.y,p.z);player.visible=!(p.hit>0&&Math.floor(t*15)%2);
  let g=groundAt(p.x,p.z);playerShadow.visible=!!g&&p.y>=g.y-.09;if(playerShadow.visible){playerShadow.position.copy(pos(p.x,g.y+.027,p.z));let a=1/(1+Math.max(0,p.y-g.y)*.25);playerShadow.scale.set(a,a,1)}
  for(let i=0;i<enemies.length;i++){let e=enemies[i];if(!enemyPool[i])enemyPool[i]={mesh:paper(art[e.kind],1.55),shadow:shadow(.65)};let o=enemyPool[i];o.mesh.visible=o.shadow.visible=e.hp>0;if(e.hp){place(o.mesh,e.x,e.y+Math.abs(Math.sin(t*5+e.z))*.13,e.z);o.shadow.position.copy(pos(e.x,e.y+.025,e.z))}}
  for(let i=0;i<seeds.length;i++){let s=seeds[i],m=seedPool[i]??(seedPool[i]=gem());m.visible=!s.taken;m.position.copy(pos(s.x,s.y+.9+Math.sin(t*3+s.z)*.13,s.z));m.rotation.y=t*1.5+i}
  for(let i=0;i<drops.length;i++){let d=drops[i],m=dropPool[i]??(dropPool[i]=gem());m.scale.set(.7,.85,.7);m.visible=!d.taken;m.position.copy(pos(d.x,d.y+.45,d.z));m.rotation.y=t*2}
  for(let i=drops.length;i<dropPool.length;i++)dropPool[i].visible=false;
  for(let i=0;i<Math.min(fx.length,90);i++){let f=fx[i],m=fxPool[i]??(fxPool[i]=particle());m.visible=true;m.position.copy(pos(f.x,f.y,f.z));m.material.color.set(f.color);m.scale.setScalar(Math.min(1,f.life*2))}
  for(let i=Math.min(fx.length,90);i<fxPool.length;i++)fxPool[i].visible=false;
  renderer.render(scene,cam);
 }
 return {resize,draw,renderer,scene,camera:cam};
}
