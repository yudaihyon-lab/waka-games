import * as T from './three.module.min.js'

// One atlas, shared by furniture at the plaza and on the timber pier.
export function harborKit({loader,fixed,mesh,node,block,brass,iron,dark,bulb,glow,plane}){
 const {PI,sin,cos}=Math
 const map=loader.load('promenade.jpg')
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const finish=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.27,metalness:.18,roughness:.52})
 const shade=new T.MeshBasicMaterial({map:glow,color:0x170d09,transparent:true,opacity:.75,depthWrite:false})
 function shadow(p,x,z,w,d){
  mesh(p,plane,shade,x,.018,z,w,d,1).rotation.x=-PI/2
 }
 function tile(geometry,x,y,w,h){
  const a=geometry.attributes.uv
  for(let i=0;i<a.count;i++)a.setXY(i,x+w*a.getX(i),1-y-h*(1-a.getY(i)))
  return geometry
 }
 const planks=Array.from({length:4},(_,i)=>tile(new T.BoxGeometry(),.008,[.006,.123,.232,.344][i],.482,.101))
 const enamel=tile(new T.BoxGeometry(),.511,.006,.479,.444)
 function board(p,i,x,y,z,w,h,d){
  return mesh(p,i===-1?enamel:planks[i%4],finish,x,y,z,w,h,d)
 }
 const medal=tile(new T.CircleGeometry(1,32),.505,.463,.49,.52)
 const bolt=new T.SphereGeometry(1,6,4)
 const cylinder=new T.CylinderGeometry(1,1,1,10)
 function cap(p,m,x,y,z,r,h){
  return mesh(p,cylinder,m,x,y,z,r,h,r)
 }
 function bent(p,material,x,points,r){
  const path=new T.CatmullRomCurve3(points.map(([y,z])=>new T.Vector3(x,y,z)))
  mesh(p,new T.TubeGeometry(path,points.length*2,r,6),material,0,0,0,1,1,1)
 }
 function bench(x,z){
  const p=node(fixed,x,0,z)
  block(x,z,3.12,1.03,1.66)
  shadow(p,0,.05,4.6,2.1)
  for(let i=0;i<5;i++){
   const d=i-2
   const b=board(p,i,0,.695+.012*d*d,-.036+.185*d,3.04,.088,.17)
   b.rotation.x=-.12*d
  }
  const back=node(p,0,.86,.38)
  back.rotation.x=.17
  for(let i=0;i<3;i++)board(back,i+1,0,.12+i*.255,0,3.06,.229,.095)
  board(back,-1,0,.777,0,3.13,.074,.128)
  for(const s of [-1,1]){
   // Both faces are visible from the path along the water.
   mesh(back,medal,finish,0,.395,s*.083,.30,.30,1).rotation.y=s===1?0:PI
   if(s===1)cap(back,brass,0,.395,0,.311,.151).rotation.x=PI/2
   const a=s*1.29
   board(p,-1,a,.614,-.018,.15,.108,.97)
   for(const k of [-1,1])board(p,-1,a,.632,k*.354-.036,.15,.119,.253).rotation.x=-k*.16
   board(p,-1,a,.37,0,.11,.095,.59)
   board(back,-1,a,.334,.096,.135,1.12,.092)
   for(let i=0;i<3;i++)mesh(back,bolt,brass,a,.12+i*.255,-.056,.039,.039,.017)
   for(const k of [-1,1]){
    const foot=k*.414
    shadow(p,a,foot,.59,.49)
    cap(p,iron,a,.053,foot,.135,.104)
    cap(p,brass,a,.106,foot,.105,.026)
    bent(p,iron,a,[[.09,foot],[.235,k*.31],[.42,k*.262],[.6,foot]],.074)
   }
   bent(p,iron,a,[[1.26,.51],[1.158,.33],[1.126,-.31],[1.02,-.45],[.912,-.357],[.996,-.284]],.065)
   bent(p,brass,a,[[.70,-.24],[.839,-.17],[.976,-.20],[1.111,-.26]],.038)
   board(p,1,a,1.20,-.039,.18,.068,.707)
   board(p,-1,a,.83,.461,.136,.49,.124)
   for(const y of [.73,1.17])mesh(p,bolt,brass,a+s*.067,y,.445,.024,.038,.038)
  }
  board(p,-1,0,.37,0,2.57,.081,.081)
 }
 const barrel=tile(new T.LatheGeometry([[.355,0],[.395,.13],[.447,.48],[.431,.71],[.403,.91]].map(a=>new T.Vector2(...a)),22),.009,.462,.481,.53)
 function planter(p,x,z){
  const pot=node(p,x,0,z)
  shadow(pot,0,0,1.62,1.48)
  mesh(pot,barrel,finish,0,0,0,1,1,1)
  for(const [y,r] of [[.06,.39],[.195,.421],[.78,.438],[.907,.425]]){
   cap(pot,iron,0,y,0,r,.063)
   cap(pot,brass,0,y+.032,0,r+.003,.017)
  }
  cap(pot,dark,0,.937,0,.392,.011)
  for(let i=0;i<10;i++){
   const a=i*PI/5
   mesh(pot,bolt,brass,.438*sin(a),.78,.438*cos(a),.024,.024,.024)
  }
 }
 function lantern(p,x,z){
  const l=node(p,x,0,z)
  cap(l,iron,0,.29,0,.184,.58)
  cap(l,iron,0,.96,0,.087,.93)
  for(const h of [.51,.64,1.33,1.43])cap(l,brass,0,h,0,.126,.051)
  cap(l,iron,0,1.49,0,.211,.087)
  cap(l,bulb,0,1.741,0,.165,.424)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   cap(l,iron,.173*sin(a),1.75,.173*cos(a),.016,.45)
  }
  cap(l,brass,0,1.966,0,.203,.042)
  mesh(l,new T.ConeGeometry(.271,.23,12),iron,0,2.09,0,1,1,1)
  mesh(l,bolt,brass,0,2.202,0,.058,.076,.058)
 }
 return {bench,board,planter,lantern}
}
