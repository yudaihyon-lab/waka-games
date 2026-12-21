(()=>{'use strict';
function textures(art,mk,crop){
 if(art.houseAtlas){const a=art.houseAtlas,w=Math.floor(a.width/3),h=Math.floor(a.height/2);for(let j=0;j<2;j++)for(let i=0;i<3;i++)art[(j?'shop':'house')+['Front','Side','Roof'][i]]=crop(a,i*w,j*h,w,h);return}
 for(const id of ['house','shop']){
  art[id+'Front']=crop(art[id],54,204,322,178);art[id+'Side']=crop(art[id],78,205,270,176);
  let c=mk(180,180),g=c.getContext('2d');g.fillStyle=id==='house'?'#b36b51':'#60908b';g.fillRect(0,0,180,180);for(let y=0;y<180;y+=24){g.strokeStyle='#4d3d3070';g.lineWidth=2;g.beginPath();g.moveTo(0,y);g.lineTo(180,y);g.stroke();for(let x=-16+(y/24%2)*22;x<180;x+=44){g.strokeRect(x,y,44,24)}}art[id+'Roof']=c;
 }
}
function enqueue(h,queue,E){
 const {ctx,art,project,polygon,tri,camera,shadow,W,H}=E;
 const a=Math.cos(h.yaw),b=Math.sin(h.yaw),X=h.w/2,Z=h.d/2,Y=h.h,top=Y+h.roof;
 const point=(x,y,z)=>({x:h.x+x*a+z*b,y,z:h.z-x*b+z*a});
 const cp=(v)=>project(v.x,v.y,v.z),dx=camera.x-h.x,dz=camera.z-h.z,cx=dx*a-dz*b,cz=dx*b+dz*a;
 const avgZ=v=>v.reduce((n,p)=>n+p.z,0)/v.length;
 const visible=(q)=>!q.every(p=>p.x< -20)&&!q.every(p=>p.x>W+20)&&!q.every(p=>p.y<-20)&&!q.every(p=>p.y>H+20);
 function face(v,img,fill,shade=0,edge='#634c35',zOverride=null){
  let q=v.map(cp);if(!visible(q)||q.some(p=>p.depth<.7))return;
  queue.push({z:zOverride??avgZ(v),fn:()=>{polygon(q,fill);
    if(img&&q.length===3){tri(img,q[0],q[1],q[2],{x:0,y:img.height*.31},{x:img.width,y:img.height*.31},{x:img.width*.5,y:0});}else if(img&&q.length===4){const [a,b,c,d]=v;let lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t}),at=(u,t)=>cp(lerp(lerp(a,b,u),lerp(d,c,u),t)),n=3;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){let u=i/n,U=(i+1)/n,t=j/n,T=(j+1)/n,A=at(u,t),B=at(U,t),C=at(U,T),D=at(u,T),sw=img.width,sh=img.height;let p0={x:u*sw,y:(1-t)*sh},p1={x:U*sw,y:(1-t)*sh},p2={x:U*sw,y:(1-T)*sh},p3={x:u*sw,y:(1-T)*sh};tri(img,A,B,C,p0,p1,p2);tri(img,A,C,D,p0,p2,p3)}
    }if(shade)polygon(q,'rgba(48,36,27,'+shade+')');polygon(q,null,edge,1.1);
  }});
 }
 const P=point;
 // Ground shadow follows the actual footprint, not a floating billboard.
 const sq=[P(-X-.18,0,-Z-.18),P(X+.18,0,-Z-.18),P(X+.35,0,Z+.42),P(-X+.1,0,Z+.42)].map(cp);
 queue.push({z:h.z+Z+.28,fn:()=>polygon(sq,'#27331f55')});
 const front=art[h.img+'Front'],side=art[h.img+'Side'],roof=art[h.img+'Roof'];
 // Wall culling in the house's rotated coordinate system.
 if(cz< -Z){face([P(-X,0,-Z),P(X,0,-Z),P(X,Y,-Z),P(-X,Y,-Z)],front,'#d4bc92',0,'#806746');face([P(-X,Y,-Z),P(X,Y,-Z),P(0,top,-Z)],front,'#dfc99f',.04)}
 if(cz>Z){face([P(X,0,Z),P(-X,0,Z),P(-X,Y,Z),P(X,Y,Z)],side,'#d4bc92',.1);face([P(X,Y,Z),P(-X,Y,Z),P(0,top,Z)],side,'#cfb58b',.1)}
 if(cx<-X)face([P(-X,0,Z),P(-X,0,-Z),P(-X,Y,-Z),P(-X,Y,Z)],side,'#d0b38c',.12);
 if(cx>X)face([P(X,0,-Z),P(X,0,Z),P(X,Y,Z),P(X,Y,-Z)],side,'#d0b38c',.20);
 const e=.18,ze=Z+.18,ye=Y-.05;
 // Real folded roof planes; the ridge joins them in the world.
 if(camera.y>Y||cx<0)face([P(-X-e,ye,-ze),P(-X-e,ye,ze),P(0,top,ze),P(0,top,-ze)],roof,'#ae6450',.10,'#79513d');
 if(camera.y>Y||cx>0)face([P(X+e,ye,ze),P(X+e,ye,-ze),P(0,top,-ze),P(0,top,ze)],roof,'#ae6450',.02,'#79513d');
 // Thin cut-paper fascia at the eaves.
 if(cz<-Z)for(const k of [-1,1]){let q=[P(0,top+.035,-ze-.015),P(k*(X+e),ye+.02,-ze-.015),P(k*(X+e),ye-.105,-ze-.02),P(0,top-.10,-ze-.02)];face(q,null,h.img==='house'?'#dfad85':'#b3cbaf',0,'#806047',avgZ(q)-.003)}
}
globalThis.PaperHouses={textures,enqueue};
})();
