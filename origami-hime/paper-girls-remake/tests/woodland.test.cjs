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

test('古樹の奥地は全入口から徒歩で往復でき、枝道で戦えて最奥に甲王がいる',()=>{
 const seen=new Set(),stack=[18];
 while(stack.length){
  const id=stack.pop();
  if(seen.has(id))continue;
  seen.add(id);
  const a=forest.area(id);
  assert.ok(forest.isHeartwood(id));
  assert.equal(a.pack.length,({18:3,19:4,20:3,21:1,22:2})[id]||0);
  for(const [,x,z] of a.pack)assert.ok(a.walkable(x,z));
  assert.equal(a.pending,false);
  const start=a.landing(a.gates[0].to);
  const points=[[start.x,start.z]],visited=new Set();
  for(const [x,z] of points){
   for(const [dx,dz] of [[4,0],[-4,0],[0,4],[0,-4]]){
    const u=x+dx,v=z+dz,key=u*1024+v;
    if(!visited.has(key)&&a.walkable(u,v)){
     points.push([u,v]);visited.add(key)
    }
   }
  }
  for(const g of a.gates){
   const p=a.landing(g.to);
   assert.ok(a.walkable(p.x,p.z));
   const dx=Math.sign(g.x-p.x),dz=Math.sign(g.z-p.z);
   assert.ok(points.some(([x,z])=>Math.abs(g.x-x)<5&&Math.abs(g.z-z)<5&&a.crossing({x,z},dx,dz)===g),id+g.dir);
   if(!g.to){assert.equal(id,18);continue}
   assert.ok(forest.area(g.to).gates.some(back=>back.to===id));
   stack.push(g.to)
  }
 }
 assert.deepEqual([...seen].sort(),[18,19,20,21,22])
});

test('古樹の板間・年輪・枝道は床の縁まで歩け、根や宝箱には入らない',()=>{
 const checks=[
  [18,[[278,327],[778,173],[764,387],[130,160],[510,92],[921,324]],[[60,140],[850,450]]],
  [19,[[430,193],[544,221],[649,300],[711,351],[419,465]],[[515,100],[565,286],[849,305]]],
  [20,[[510,173],[510,186]],[[510,163],[510,192]]],
  [21,[[184,377],[308,426],[674,126],[843,167]],[[340,82],[662,466]]],
  [22,[[292,363],[718,173],[599,389],[825,207],[845,307],[471,68]],[[274,241],[81,238],[851,401]]]
 ];
 for(const [id,floor,blocked] of checks){
  const room=forest.area(id);
  assert.equal(room.props.length,0);
  for(const [x,z] of floor)assert.ok(room.walkable(x,z),[id,x,z].join(','));
  for(const [x,z] of blocked)assert.ok(!room.walkable(x,z),[id,x,z].join(','))
 }
 const path=forest.area(19);
 for(const x of [416,512,584])assert.equal(path.crossing({x,z:465},0,1)?.to,18);
 for(const x of [443,512,527])assert.equal(path.crossing({x,z:50},0,-1)?.to,20)
});

test('霧笛の街道は当日の撃破を記憶し、翌日は雑魚だけ自動で復活する',()=>{
 const pos={x:512,z:381},room=forest.area(12),log={};
 room.refresh(0,log,false,[]);
 const wave=room.encounter(pos,[],log);
 assert.equal(wave.length,4);
 const keys=wave.map(m=>m[3]);
 assert.equal(new Set(keys).size,4);
 for(const key of keys)log[key]=0;
 const back=forest.area(12);
 back.refresh(0,log,false,[]);
 assert.equal(back.soul,null);
 assert.ok(back.encounter(pos,[],log).every(m=>!keys.includes(m[3])));
 back.refresh(1,log,false,[]);
 const next=back.encounter(pos,[],log);
 assert.equal(next.length,3);
 assert.ok(next.every(m=>keys.includes(m[3])&&m[0]!=='fogLion'));
 assert.equal(back.soul.key,wave.find(m=>m[0]==='fogLion')[3]);
});

test('大獏の再戦中と再撃破当日は魂を出さず、翌日から再び選択できる',()=>{
 const room=forest.area(13),pos={x:512,z:381};
 room.refresh(3,{},true,[]);
 const key=room.soul.key;
 assert.equal(room.encounter(pos,[],{},true).length,0);
 room.refresh(3,{[key]:2},true,[{hp:10,boss:true,forestId:key}]);
 assert.equal(room.soul,null);
 room.refresh(3,{[key]:3},true,[]);
 assert.equal(room.soul,null);
 room.refresh(4,{[key]:3},true,[]);
 assert.equal(room.soul.kind,'baku');
 assert.equal(room.encounter(pos,[],{[key]:3},true).length,0);
});

test('千年の年輪は初回に空。琥珀への接触でのみ甲王戦を始める',()=>{
 const dragon=load('cloud-dragon','CloudDragon');
 const area=forest.area(21),monsters=[],daylight={dayIndex:0},profile={};
 const enter=vm.runInNewContext(section('forestRecord','startForest')+';populateForest',
  {profile,daylight,monsters,RootVault:vault,spawn:(_,e)=>monsters.push(e)});
 enter(area);
 assert.equal(monsters.length,0);
 assert.equal(dragon.action(profile,area,area.landing(20),monsters),undefined);
 assert.equal(dragon.action(profile,area,dragon.seal,monsters),'fall');
 const king={kind:'amberKing',hp:1};
 assert.equal(dragon.action(profile,area,dragon.seal,[king]),undefined);
 profile.woodland.defeated['21-0']=0;
 enter(area);
 assert.equal(area.soul,null);
 assert.equal(dragon.action(profile,area,dragon.seal,[]),'free');
 daylight.dayIndex++;enter(area);
 assert.equal(area.soul.key,'21-0');
 assert.equal(dragon.action(profile,area,area.soul,[]),undefined);
 assert.equal(dragon.action(profile,area,dragon.seal,[king]),undefined);
 profile.cloudDragon=true;profile.cloudRest=true;
 enter(area);
 assert.equal(area.soul.key,'21-0');
 assert.equal(dragon.action(JSON.parse(JSON.stringify(profile)),area,dragon.seal,[]),undefined)
});

test('雲の守りは被弾する敵弾だけを吸い、同行を切り替えても連続発動しない',()=>{
 const profile={},p={hp:100,mp:29,h:0,x:0,z:0,dir:1};
 const ctx={p,profile,CloudDragon:load('cloud-dragon','CloudDragon'),Ink:load('otsu','Ink'),
  level:()=>1,particles:[],floaters:[],tone(){},rand:()=>0,shots:[],effects:[],interior:null,
  width:()=>100,arenaDepth:()=>100,hypot:Math.hypot,withSail:()=>false,mpHost:()=>false,
  t:1,def:()=>0,hurtSound(){},combo:0,comboTime:0,shake:0,flash:0};
 const tick=vm.runInNewContext(section('hurt','addShot')+section('tickShots','beginAttack')+';tickShots',ctx);
 function hit(h=36){
  p.inv=0;
  ctx.shots.push({x:0,z:0,h,r:12,age:.3,life:1,owner:'enemy',type:'fan',vx:0,vz:0,damage:10});
  tick(0);
  assert.equal(ctx.shots.length,0)
 }
 hit();assert.equal(p.hp,90);
 profile.cloudDragon=true;profile.cloudRest=true;hit();assert.equal(p.hp,80);
 profile.cloudRest=false;hit(12);assert.equal(p.hp,70);
 p.dodge=1;hit();assert.equal(p.cloudCd,undefined);p.dodge=0;
 hit();assert.equal(p.hp,70);assert.equal(p.mp,30);
 assert.equal(ctx.effects[0].type,"inhale");assert.equal(ctx.effects[0].gain,1);
 tick(.4);assert.equal(ctx.floaters[0].s,"＋1");
 profile.cloudRest=true;tick(6.6);profile.cloudRest=false;
 hit();assert.equal(p.hp,60);
 tick(1);p.mp=0;hit();assert.equal(p.hp,60);assert.equal(p.mp,5)
});
