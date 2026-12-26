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
 const c=new Proxy({globalAlpha:1,drawImage(img,sx,sy,sw,sh,x,y,w){if(x+w/2===359){assert.equal(this.globalAlpha,1);order.push('pillar')}},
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
test('B2 enemies respawn only after changing floors, map stays explored',()=>{
 const f=vault.second.create(),pack=[];
 const visit=(x,z)=>f.explore(.016,vault.inBattle({x,z}),{},e=>pack.push(e));
 visit(f.start,f.startZ);
 assert.equal(pack.length,0);
 visit(526,308);
 assert.equal(pack.length,12);
 visit(f.start,f.startZ);
 visit(526,308);
 assert.equal(pack.length,12);
 pack.length=0;
 f.arrive({x:f.start,z:f.startZ});
 visit(f.start,f.startZ);
 visit(526,308);
 assert.equal(pack.length,12);
 visit(1296,302);visit(760,800);visit(1300,800);
 assert.deepEqual(Array.from(f.rooms,(_,i)=>pack.filter(e=>e.room===i).length),[12,6,0,5,2]);
 assert.equal(f.visited.size,5);
 for(const enemy of pack){
  const {x,z}=vault.onFloor(enemy);
  assert.ok(f.walkable(x,z))
 }
});
test('B3 core seals both east bridges, not the permanent paths',()=>{
 const floor=vault.floor(3);
 assert.equal(floor.rooms.length,8);
 function cross(x,z,dx,dz,open){
  const a=vault.inBattle({x,z});
  floor.move(a,dx/vault.scale,dz/vault.scale);
  const end=vault.onFloor(a);
  assert.equal(Math.hypot(end.x-x-dx,end.z-z-dz)<.01,open)
 }
 for(const [l,t,r,b] of vault.third.bridges){
  if(r-l>b-t)cross(l,(t+b)/2,r-l,0,l<1100);
  else cross((l+r)/2,t,0,b-t,true)
 }
 assert.equal(floor.roots.open({x:1330,z:739}),false);
 assert.equal(floor.roots.hit(),2);
 assert.equal(floor.roots.hit(),1);
 cross(1140,300,140,0,false);
 assert.equal(floor.roots.hit(),0);
 for(const z of [285,300,315,702,717,732])cross(1120,z,150,0,true);
 assert.equal(floor.roots.open({x:189,z:299}),false);
 assert.ok(floor.roots.open({x:1330,z:739}));
 floor.arrive(floor.stairs[0]);
 assert.equal(floor.roots.hp,0);
 assert.equal(floor.roots.open({x:1330,z:739}),false);
 assert.equal(vault.floor(3).roots.hp,3)
});
test('B3 warning stays on the ground, one impact catches a chasing enemy',()=>{
 const roots=vault.floor(3).roots;
 let impacts=0;
 const hero={x:560,z:700};
 const impact=(point,inside)=>{
  impacts++;
  assert.equal(inside(hero),false);
  assert.ok(inside({x:565,z:705}))
 };
 roots.tick(2,hero,true,impact);
 hero.x+=80;
 roots.tick(.95,hero,true,impact);
 assert.equal(impacts,0);
 roots.tick(.1,hero,true,impact);
 roots.tick(.6,hero,true,impact);
 assert.equal(impacts,1);
 roots.tick(2,hero,true,impact);
 roots.resetTrap();
 roots.tick(1,hero,false,impact);
 assert.equal(impacts,1)
});
test('B3 monster packs spawn on walkable tiles',()=>{
 const f=vault.floor(3);
 f.rooms.forEach(([l,t,r,b],i)=>{
  const pack=[];
  f.explore(.016,vault.inBattle({x:l+45,z:t+55}),{},e=>pack.push(e));
  assert.equal(pack.length>0,i!==4&&i!==7);
  for(const e of pack){
   const pos=vault.onFloor(e);
   assert.ok(f.walkable(pos.x,pos.z));
   assert.equal(e.room,i)
  }
 })
});

for(const dir of [1,-1])test('B4 both routes, guarded stars and shortcuts '+dir,()=>{
 const f=vault.floor(4),hero=vault.inBattle({x:f.start,z:f.startZ});
 const walk=(x,z)=>{
  const pos=vault.onFloor(hero);
  f.move(hero,(x-pos.x)/vault.scale,(z-pos.z)/vault.scale);
  const end=vault.onFloor(hero);
  assert.ok(Math.hypot(end.x-x,end.z-z)<.01,JSON.stringify({x,z,end}))
 };
 assert.equal(f.rooms.length,11);
 assert.equal(f.walkable(768,265),false);
 for(const d of [dir,-dir]){
  const west=d===1,x=west?154:1382,a=west?265:1272,room=west?1:3;
  const gate=west?483:1051;
  assert.equal(f.walkable(gate,467),false);
  walk(768,859);walk(x,859);walk(x,467);walk(a,467);
  const p=vault.onFloor(hero);
  assert.equal(f.shrine.ignite(p,[{room,hp:1}]),false);
  assert.equal(f.shrine.ignite(p,[]),'star');
  assert.equal(f.shrine.ignite(p,[]),false);
  assert.equal(f.walkable(gate,467),true);
  walk(a,128);walk(west?201:1335,128);
  assert.equal(f.shrine.ignite(vault.onFloor(hero),[]),'chest');
  walk(a,128);walk(a,467);walk(768,467);
  assert.equal(f.walkable(768,265),d!==dir)
 }
 walk(768,102);walk(934,102);
 f.arrive(f.stairs[0]);assert.ok(f.shrine.open);
 assert.equal(vault.floor(4).shrine.open,false)
});
test('B4 moon bridges hold for either traveller, close and reopen',()=>{
 const f=vault.floor(4),bank={x:154,z:780},bridge={x:154,z:679};
 f.shrine.tick(4,bank,bridge);
 assert.ok(f.walkable(154,679));assert.ok(!f.walkable(1382,679));
 f.shrine.tick(.1,bridge,bank);assert.ok(f.walkable(154,679));
 f.shrine.tick(.1,bank,bank);assert.ok(!f.walkable(154,679));
 f.shrine.tick(3,bank,bank);assert.ok(f.walkable(154,679))
});
