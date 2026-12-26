const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const load=(file,name)=>vm.runInNewContext(fs.readFileSync(require.resolve('../js/'+file+'.js'),'utf8')+'\n'+name);
const forest=load('woodland','Woodland');
const vault=load('root-vault','RootVault');

test('nine linked clearings with three dead ends and just one way out at each end',()=>{
 const seen=new Set(),external=[],branches=[];
 function visit(i){
  if(seen.has(i))return;
  seen.add(i);
  const a=forest.area(i);
  if(a.gates.length===1)branches.push(i);
  for(const {to} of a.gates){
   if(!to||to===10){external.push([i,to]);continue}
   assert.ok(forest.area(to).gates.some(g=>g.to===i));
   visit(to)
  }
 }
 visit(1);
 assert.equal(seen.size,9);
 assert.deepEqual(external,[[1,0],[9,10]]);
 assert.deepEqual(branches.sort(),[3,4,8])
});
test('the two steles open the north edge together',()=>{
 const a=forest.area(5);
 const north={x:512,z:44};
 for(const o of a.objects){
  assert.ok(!a.walkable(north.x,north.z));
  assert.ok(!a.crossing(north,0,-1));
  o.used=true
 }
 assert.ok(a.walkable(north.x,north.z));
 assert.equal(a.crossing(north,0,-1).to,6)
});
for(let id=1;id<=9;id++)test('area '+id+': reachable exits, encounters and objects, walking only',()=>{
 const a=forest.area(id),f=vault.create(a);
 a.objects.forEach(o=>{if(o.type==='stone')o.used=true});
 const seen=new Set(),work=[[512,256]];
 while(work.length){
  const [x,z]=work.pop(),k=x+z*1024;
  if(seen.has(k)||!f.walkable(x,z))continue;
  seen.add(k);work.push([x+8,z],[x-8,z],[x,z+8],[x,z-8])
 }
 function reachable({x,z}){
  assert.ok(f.walkable(x,z)&&seen.has(Math.round(x/8)*8+Math.round(z/8)*8192),x+','+z)
 }
 for(const [,x,z] of a.pack)reachable({x,z});
 for(const o of a.objects)reachable({x:o.x,z:o.z+32});
 for(const g of a.gates){
  const land=a.landing(g.to);
  reachable(land);reachable(g);
  assert.ok(!a.near(land));
  assert.ok(!a.crossing(g,0,0));
  const dx=Math.sign(g.x-land.x),dz=Math.sign(g.z-land.z);
  assert.ok(!a.crossing(g,-dx,-dz));
  assert.equal(a.crossing(g,dx,dz).to,g.to)
 }
});

test('entrance flags stay outside the path, even during a long dash',()=>{
 const a=forest.area(1),f=vault.create(a);
 for(const x of [390,448,594,650]){
  for(const z of [380,402,425])assert.equal(f.walkable(x,z),false);
  const actor=vault.inBattle({x,z:330});
  f.move(actor,0,450);
  assert.ok(vault.onFloor(actor).z<380)
 }
 for(let z=340;z<=480;z++)for(const x of [472,512,552])assert.ok(f.walkable(x,z))
});
test('solid scenery and opened chests keep their footprint',()=>{
 for(let id=1;id<=9;id++){
  const a=forest.area(id);
  for(const o of a.props)assert.ok(!a.walkable(o.x,o.z));
  for(const o of a.objects.filter(o=>o.type==='chest')){
   for(const used of [false,true]){
    o.used=used;
    assert.ok(!a.walkable(o.x,o.z));
    assert.ok(a.walkable(o.x,o.z+32))
   }
  }
 }
});
