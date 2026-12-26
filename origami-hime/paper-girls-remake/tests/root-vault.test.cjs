const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const vault=vm.runInNewContext(fs.readFileSync(require.resolve('../js/root-vault.js'),'utf8')+'\nRootVault',{AshWalk:{advance:()=>({})}});

for(const [name,route] of Object.entries({
 north:[[266,810],[266,240],[1375,240]],
 south:[[292,750],[1270,750],[1270,240],[1375,240]]
})){
 test('B1 party can reach the stairs via '+name,()=>{
  const floor=vault.create();
  let p={x:floor.start,z:floor.startZ};
  const buddy={x:p.x-40,z:p.z};
  assert.equal(vault.near(p),undefined);
  assert.equal(vault.near(vault.step(p.x,p.z,-83,0)),vault.stairs[0]);
  for(const [x,z] of route){
   const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/4);
   const dx=(x-p.x)/n,dz=(z-p.z)/n;
   for(let i=0;i<n;i++){
    p=floor.step(p.x,p.z,dx,dz);
    floor.update(1/30,p,buddy,{});
    assert.ok(vault.walkable(buddy.x,buddy.z))
   }
   assert.ok(Math.hypot(p.x-x,p.z-z)<.001)
  }
  assert.equal(floor.near(p),vault.stairs[1]);
  assert.equal(floor.visited.size,4);
  assert.equal(vault.create().visited.size,1)
 })
}
test('B1 blocks water and pillar bases even on long steps',()=>{
 assert.ok(vault.step(767,750,0,-500).z>=636);
 assert.ok(vault.step(359,755,0,-150).z>=727);
 assert.ok(vault.step(266,530,250,0).x<=295)
});
test('B1 draws sprites in foot order including future actors with a type',()=>{
 const order=[];
 const c=new Proxy({drawImage(img,sx,sy,sw,sh,x,y,w){if(x+w/2===359)order.push('pillar')},
 createRadialGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]??(()=>{})});
 const front={type:'hero',x:359,z:735},back={type:'enemy',x:359,z:690};
 vault.create().draw(c,{},front,[front,back],a=>order.push(a.type),0);
 assert.deepEqual(order,['enemy','pillar','hero'])
});
test('B1 entry stays safe, other rooms emit staggered packs once per run',()=>{
 const f=vault.create(),spawned=[];
 const visit=(x,z)=>f.explore(.016,vault.inBattle({x,z}),{},e=>spawned.push(e));
 visit(f.start,f.startZ);
 assert.equal(spawned.length,0);
 for(const [i,[l,t,r,b]] of vault.rooms.entries()){
  if(i===3)continue;
  const before=spawned.length;
  visit((l+r)/2,(t+b)/2);
  const group=spawned.slice(before);
  assert.ok(group.length>=2);
  assert.equal(new Set(group.map(e=>e.born)).size,group.length);
  for(const e of group){
   const pos=vault.onFloor(e);
   assert.equal(e.room,i);
   assert.ok(vault.walkable(pos.x,pos.z),e.kind+' '+i);
  }
  visit(f.start,f.startZ);
  visit((l+r)/2,(t+b)/2);
  assert.equal(spawned.length,before+group.length)
 }
 assert.equal(f.visited.size,6)
});
test('B1 dodge and knockback respect props, enemies stay in their room',()=>{
 const actor=vault.inBattle({x:359,z:755});
 vault.move(actor,0,-500);
 assert.ok(vault.onFloor(actor).z>=727);
 const monster={...vault.inBattle({x:630,z:750}),room:4};
 vault.move(monster,-400,0);
 assert.ok(vault.onFloor(monster).x>=596)
});
test('B2 all six bridges are open in both directions, even near the edges',()=>{
 const map=vault.second;
 assert.equal(map.bridges.length,6);
 for(const [l,t,r,b] of map.bridges){
  const horizontal=r-l>b-t;
  for(const u of [.05,.5,.95]){
   const a=horizontal?[l-8,t+(b-t)*u]:[l+(r-l)*u,t-8];
   const z=horizontal?[r+8,a[1]]:[a[0],b+8];
   for(const [from,to] of [[a,z],[z,a]]){
    const p=map.step(...from,to[0]-from[0],to[1]-from[1]);
    assert.ok(Math.hypot(p.x-to[0],p.z-to[1])<.01)
   }
  }
 }
});
test('B2 revisit keeps explored rooms and does not spawn duplicate enemies',()=>{
 const f=vault.second.create(),pack=[];
 const visit=(x,z)=>f.explore(.016,vault.inBattle({x,z}),{},e=>pack.push(e));
 visit(f.start,f.startZ);
 assert.equal(pack.length,0);
 visit(526,308);
 assert.equal(pack.length,4);
 f.arrive({x:f.start,z:f.startZ});
 visit(f.start,f.startZ);
 visit(526,308);
 assert.equal(pack.length,4);
 visit(1296,302);visit(760,800);visit(1300,800);
 assert.equal(f.visited.size,5);
 for(const enemy of pack){
  const {x,z}=vault.onFloor(enemy);
  assert.ok(f.walkable(x,z))
 }
});
