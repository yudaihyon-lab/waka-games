// Shared shortest paths around the depot's ground-level cover.
export function navigation(blocked) {
  const cells = new Map()
  const key = (x,z) => Math.round(x)*100 + Math.round(z)
  for(let x=-19;x<=19;x++)for(let z=-19;z<=19;z++){
    if(!blocked({x,y:.4,z},.49))cells.set(key(x,z),{x,z})
  }
  function nearest(p){
    const cell=cells.get(key(p.x,p.z))
    if(cell)return cell
    let best, distance=Infinity
    for(const c of cells.values()){
      const d=(c.x-p.x)**2+(c.z-p.z)**2
      if(d<distance){best=c;distance=d}
    }
    return best
  }
  let goal
  return (p,target)=>{
    const end=nearest(target)
    if(goal!==end){
      goal=end
      for(const c of cells.values())c.next=null
      const queue=[goal]
      goal.next=goal
      for(const c of queue)for(const offset of [1,-1,100,-100]){
        const near=cells.get(key(c.x,c.z)+offset)
        if(near&&!near.next){near.next=c;queue.push(near)}
      }
    }
    const here=nearest(p)
    return here===goal?target:here.next||target
  }
}

export function zombieModel({T,node,egg,cube,batch,glow},gunner){
  const root=new T.Group(),body=node(root)
  const mint=0x9ed567, jacket=gunner?0x773549:0x344754
  const eyes=new T.MeshBasicMaterial({color:gunner?0xff3522:0xdfff44})
  egg(body,jacket,0,-.43,0,.94,.97,.82)
  egg(body,mint,0,.14,0,1.12,1.06,1)
  egg(body,0xffa341,0,.02,.48,.36,.15,.19)
  cube(body,0x3f2331,0,-.045,.51,.26,.048,.09)
  cube(body,0xfffee0,.07,-.08,.54,.06,.11,.044)
  for(const s of [-1,1]){
    egg(body,0x20212f,s*.22,.23,.43,.32,.32,.14)
    egg(body,eyes,s*.22,.23,.5,.16,.16,.07)
    cube(body,jacket,s*.22,.38,.48,.34,.072,.09).rotation.z=s*.35
    egg(body,mint,s*.46,-.37,.35,.26,.31,.83).rotation.x=-.25
    cube(body,0xfff0ce,s*.24,-.78,0,.37,.29,.54).rotation.z=s*.18
  }
  cube(body,0x667535,.05,.65,0,.09,.3,.09).rotation.z=.38
  egg(body,0xc8fe55,-.09,.77,0,.32,.13,.16).rotation.z=.4
  if(gunner){
    cube(body,0x181e29,.41,-.26,.66,.26,.27,.78)
    cube(body,eyes,.41,-.26,1.06,.17,.17,.04)
    cube(body,0x392233,0,.24,0,1.16,.18,.6)
  }
  batch(body)
  for(const s of [-1,1])egg(root,0xee913c,s*.23,-1.04,.09,.35,.22,.53)
  glow(root,.41,-.26,1.12,0xff4221,1.8,1.8)
  root.children[3].visible=false
  return root
}

// A separate rig with the same body, feet and warning anchor as the small flock.
export function duckModel({T,node,egg,cube,batch,glow}){
 const root=new T.Group(),body=node(root)
 const feathers=0xb7c87c,bill=0xff922a,plum=0x532945
 const eyes=new T.MeshBasicMaterial({color:0xff2854})
 egg(body,feathers,0,-.49,-.1,1.88,1.78,2.1)
 egg(body,0xede2af,0,-.52,.54,1.48,1.46,.91)
 egg(body,feathers,0,.66,.14,1.94,1.78,1.74)
 egg(body,plum,0,.31,1.18,1.54,.27,.95)
 egg(body,bill,0,.46,1.24,1.66,.29,1.02)
 egg(body,bill,0,.18,1.18,1.48,.2,.91)
 egg(body,plum,0,-.03,.14,1.93,.33,1.7)
 for(const s of [-1,1]){
  egg(body,0x232335,.42*s,.82,.86,.56,.5,.2)
  egg(body,eyes,.42*s,.8,.96,.23,.25,.12)
  cube(body,plum,.46*s,1,.95,.7,.12,.08).rotation.z=s*.34
  egg(body,plum,.27*s,.59,1.36,.14,.05,.22)
  cube(body,0xfff6df,s*.46,.325,1.57,.13,.21,.13)
  egg(body,0x829855,s*.94,-.4,-.12,.54,1.3,1.16).rotation.x=-.5
  for(let k=0;k<3;k++)cube(body,plum,s*1.19,-.34,k*.2-.28,.08,.32,.07).rotation.x=.4
 }
 egg(body,0xffc23a,0,1.5,.08,1.12,.36,1)
 for(let k=-1;k<=1;k++){
  cube(body,0xffc23a,k*.38,1.7,.15,.22,.5,.24).rotation.z=-k*.35
  egg(body,eyes,k*.45,1.95,.15,.19,.19,.19)
 }
 batch(body)
 for(const s of [-1,1])egg(root,bill,s*.46,-1.46,.22,.84,.36,1.04)
 glow(root,0,.34,1.82,0xff3958,3.8,2)
 root.children[3].visible=false
 return root
}
