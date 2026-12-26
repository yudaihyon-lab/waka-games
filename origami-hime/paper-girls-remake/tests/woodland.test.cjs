const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const load=(file,name,context={})=>vm.runInNewContext(fs.readFileSync(require.resolve('../js/'+file+'.js'),'utf8')+'\n'+name,context);
const vault=load('root-vault','RootVault');
const forest=load("woodland","Woodland",{RootVault:vault});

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
for(const id of [1,2,3,4,5,6,7,8,9,11,12,13,14,15,16])test('area '+id+': reachable exits, encounters and objects, walking only',()=>{
 const a=forest.area(id),f=vault.create(a);
 a.objects.forEach(o=>{if(o.type==='stone')o.used=true});
 const seen=new Set(),work=[[512,id===15?200:id===16?368:256]];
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

const arena=fs.readFileSync(require.resolve('../js/arena02.js'),'utf8');
const section=(a,b)=>arena.slice(arena.indexOf('function '+a+'('),arena.indexOf('function '+b+'('));
test('日付が変わるまでは再入場・しおり再開で復活しない。生存中の敵は重複しない',()=>{
 const area=forest.area(1),monsters=[],daylight={dayIndex:119};
 const context={profile:{woodland:{used:{},defeated:{'1-0':119}}},daylight,monsters,
  RootVault:vault,spawn:(_,e)=>monsters.push({...e,hp:1})};
 const enter=vm.runInNewContext(section('forestRecord','startForest')+';populateForest',context);
 enter(area);assert.equal(monsters.length,1);
 context.profile=JSON.parse(JSON.stringify(context.profile));
 monsters.length=0;enter(area);assert.equal(monsters.length,1);
 daylight.dayIndex++;enter(area);enter(area);
 assert.deepEqual(monsters.map(e=>e.forestId).sort(),['1-0','1-1']);
});

test('森で拾ったリントと古木は即時反映し、引き返しや北への再通過で重複しない',async()=>{
 const profile={lint:0,forest:0,fieldClears:[[false]],clears:[0]},run={lint:0,bag:{}};
 const noop=()=>{};
 const {collectLoot,leaveForest}=vm.runInNewContext(section('collectLoot','addDrop')+
  section('leaveForest','forestAction')+';({collectLoot,leaveForest})',{
   profile,run,p:{},grantMaterial:(k,n)=>{profile[k]+=n;return n},forestParty:()=>({}),
   blackout:fn=>fn(),clearedGlade:()=>profile.fieldClears[0][0],save:noop,openMap:noop,
   clearExploration:noop,notice:noop,hud:noop,giveAshXp:noop,earnSailXp:noop});
 collectLoot('coin',2);collectLoot('forest',1);
 assert.equal(profile.lint,2);assert.equal(profile.forest,1);
 await leaveForest(false);assert.equal(profile.lint,2);
 await leaveForest(true);await leaveForest(true);
 assert.equal(profile.lint,7);assert.equal(profile.forest,1);assert.equal(profile.clears[0],1);
});

test('霧笛の街道は増援が有限で、橋・月鏡に敵が出ない',()=>{
 for(const [id,total] of [[11,9],[12,10],[13,1],[14,4],[15,0],[16,0]]){
  const a=forest.area(id),p=a.landing(a.gates[0].to);
  if(id===14){
   assert.equal(a.encounter(p,[]).length,0);
   p.x=540
  }
  let count=0;
  for(let i=0;i<4;i++){
   const group=a.encounter(p,[]);
   for(const [,x,z] of group){
    assert.ok(a.walkable(x,z));
    assert.ok(Math.hypot(x-p.x,z-p.z)>105)
   }
   count+=group.length;
   assert.equal(a.encounter(p,[]).length,0);
   a.time+=4
  }
  assert.equal(count,total);
  assert.equal(a.pending,false)
 }
});
test('増援は入口で密集せず、奥まで踏み込むと左右から出る',()=>{
 const a=forest.area(12),p=a.landing(11);
 const foes=a.encounter(p,[]).map(([,x,z])=>({...vault.inBattle({x,z}),hp:1}));
 a.time=4;
 assert.equal(a.encounter(p,foes).length,0);
 foes.pop();
 assert.equal(a.encounter(p,foes).length,0);
 assert.equal(a.encounter({x:500,z:172},foes).length,3)
});
