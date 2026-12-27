const test=require('node:test');
const assert=require('node:assert/strict');
const mod=import('../js/forest-entry.mjs');
const forest=require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../js/woodland.js'),'utf8')+'\nWoodland');
test('森の入口は石段の両端から旗の間まで連続して歩ける',async()=>{
 const {setup,stepOffset}=await mod;
 const area=setup({id:1,gates:[{dir:'S',to:0},{dir:'N',to:2}]});
 for(const x of [467,512,571]){
  let last=-Infinity;
  for(let z=52;z<=481;z++){
   assert.ok(area.walkable(x,z));
   assert.ok(z+stepOffset(z)>last);
   last=z+stepOffset(z)
  }
  assert.equal(area.crossing({x,z:49},0,-1).to,2);
  assert.equal(area.crossing({x,z:470},0,1).to,0);
  assert.equal(area.crossing({x,z:49},0,1),undefined)
 }
 for(const from of [0,2]){
  const {x,z}=area.landing(from);
  assert.ok(area.walkable(x,z))
 }
});
test('入口の石垣と旗を避け、階段の端・道の両脇まで通れる',async()=>{
 const {pass}=await mod;
 for(const x of [413,606])assert.ok(pass(x,115));
 for(const x of [302,763])assert.ok(!pass(x,115)&&pass(x,200));
 for(const x of [342,666])assert.ok(!pass(x,430)&&pass(x,412));
 for(const x of [32,975])assert.ok(pass(x,276));
 assert.ok(!pass(10,276)&&!pass(1002,276))
});
test('木漏れ日の広場は三方向の道で往復でき、泉と根の上には入れない',async()=>{
 const {setup}=await mod;
 const area=setup({id:2,gates:[{dir:'N',to:5},{dir:'W',to:3},{dir:'S',to:1}],pack:[['acorn'],['frog'],['slime']]});
 for(const [from,x,z,dx,dz] of [[5,433,89,0,-1],[3,23,221,-1,0],[1,515,483,0,1]]){
  const a=area.landing(from);
  for(let i=0;i<=100;i++)assert.ok(area.walkable(x+(a.x-x)*i/100,z+(a.z-z)*i/100));
  assert.equal(area.crossing({x,z},dx,dz).to,from);
  assert.equal(area.crossing({x,z},-dx,-dz),undefined)
 }
 for(const [,x,z] of area.pack)assert.ok(area.walkable(x,z));
 assert.ok(!area.walkable(778,309)&&!area.walkable(565,200))
});
test('広場とキノコの森を往復でき、東口から宝箱の手前まで歩ける',async()=>{
 const {setup}=await mod;
 const grove=setup(forest.area(3)),glade=setup(forest.area(2));
 for(const [area,from,dx] of [[grove,2,1],[glade,3,-1]]){
  const gate=area.gates.find(g=>g.to===from),a=area.landing(from);
  assert.equal(area.crossing(gate,dx,0).to,from);
  assert.equal(area.crossing(a,dx,0),undefined);
  for(let i=0;i<=100;i++)assert.ok(area.walkable(a.x+(gate.x-a.x)*i/100,a.z+(gate.z-a.z)*i/100))
 }
 for(const [,x,z] of grove.pack)assert.ok(grove.walkable(x,z));
 const chest=grove.objects[0],a=grove.landing(2);
 for(let i=0;i<=100;i++)assert.ok(grove.walkable(a.x+(chest.x-a.x)*i/100,a.z+(282-a.z)*i/100));
 assert.ok(!grove.walkable(chest.x,chest.z));
 assert.equal(grove.near({x:chest.x,z:282}),chest);
 chest.used=true;
 assert.equal(grove.near({x:chest.x,z:282}),undefined)
});
test('獣の巣は遺跡から西口を通って足跡と宝箱まで歩け、崖と巣には入れない',async()=>{
 const {setup}=await mod;
 const den=setup(forest.area(4)),ruins=forest.area(5);
 const entry=den.landing(5),gate=den.gates[0],back=ruins.landing(4);
 assert.equal(den.crossing(gate,-1,0).to,5);
 assert.equal(den.crossing(gate,1,0),undefined);
 assert.ok(ruins.walkable(back.x,back.z));
 assert.equal(ruins.crossing(ruins.gates.find(g=>g.to===4),1,0).to,4);
 const path=[[gate.x,gate.z],[entry.x,entry.z],[315,287],[555,366],[640,328],[686,296],[730,302]];
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i];
  for(let j=0;j<=100;j++)assert.ok(den.walkable(x+(u-x)*j/100,z+(v-z)*j/100))
 }
 for(const [,x,z] of den.pack)assert.ok(den.walkable(x,z));
 assert.equal(den.near({x:730,z:302}),den.objects[0]);
 for(const [x,z] of [[783,267],[640,195],[307,410],[50,292]])assert.ok(!den.walkable(x,z))
});
test('双月の石碑は左右どちらからでも2戦。最後の1体を倒すまで北口を封印',async()=>{
 const {setup}=await mod;
 for(const first of [0,1]){
  const a=setup(forest.area(5)),north=a.gates.find(g=>g.dir==='N');
  assert.equal(a.pack.length,0);
  for(const [from,dx,dz] of [[2,0,1],[4,1,0],[6,0,-1]]){
   const pos=a.landing(from),gate=a.gates.find(g=>g.to===from);
   assert.ok(a.walkable(pos.x,pos.z));
   if(from!==6)assert.equal(a.crossing(gate,dx,dz).to,from)
  }
  for(const [n,index] of [first,1-first].entries()){
   const stone=a.objects[index],pos={x:stone.x,z:stone.z+45};
   assert.ok(a.walkable(pos.x,pos.z)&&!a.walkable(stone.x,stone.z));
   assert.equal(a.near(pos),stone);
   const wave=a.startWave(stone);
   assert.equal(wave.length,n?10:8);
   for(const {x,z} of wave)assert.ok(a.walkable(x,z),[x,z].join(','));
   assert.equal(a.near(pos),undefined);
   assert.equal(a.startWave(a.objects[1-index]).length,0);
   assert.equal(a.finishWave([{hp:1}]),undefined);
   assert.ok(a.sealed()&&!a.walkable(north.x,north.z));
   assert.equal(a.crossing(north,0,-1),undefined);
   assert.equal(a.finishWave([{hp:0}]),stone);
   assert.equal(a.startWave(stone).length,0);
   assert.equal(a.finishWave([]),undefined)
  }
  assert.equal(a.crossing(north,0,-1).to,6);
  for(let z=100;z<=330;z++)assert.ok(a.walkable(584,z))
 }
});
test('吊り橋は左右に自由に歩け、両端から前進してもロープに沿って渡れる',async()=>{
 const {setup}=await mod;
 const vault=require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../js/root-vault.js'),'utf8')+'\nRootVault');
 const area=setup(forest.area(6)),floor=vault.create(area);
 for(const from of [5,7]){
  const pos=area.landing(from);
  assert.ok(area.walkable(pos.x,pos.z));
  assert.equal(area.crossing(pos,0,1),undefined);
  assert.equal(area.crossing(pos,0,-1),undefined)
 }
 for(const x of [350,510,523,680]){
  const actor=vault.inBattle({x,z:475});
  floor.move(actor,0,-418/vault.scale);
  const end=vault.onFloor(actor);
  assert.equal(area.crossing(end,0,-1)?.to,7);
  if(x===510||x===523)assert.ok(Math.abs(end.x-x)<.01);
  floor.move(actor,0,432/vault.scale);
  assert.equal(area.crossing(vault.onFloor(actor),0,1)?.to,5)
 }
 const a=vault.inBattle({x:515,z:427});
 for(const dir of [-1,1]){
  floor.move(a,dir*450/vault.scale,0);
  const {x,z}=vault.onFloor(a);
  assert.ok(Math.abs(x-(dir<0?381:648))<3);
  assert.ok(!area.walkable(x+dir*4,z))
 }
});
test('迷いの森は橋・泉・古樹と往復でき、根と橋の外は歩けない',async()=>{
 const {setup}=await mod;
 const area=setup(forest.area(7));
 const bridge=area.landing(6);
 for(let z=bridge.z;z>=90;z--)assert.ok(area.walkable(bridge.x,z));
 assert.equal(area.crossing({x:bridge.x,z:90},0,-1)?.to,9);
 for(const [id,dx,dz] of [[6,0,1],[8,-1,0],[9,0,-1]]){
  const gate=area.gates.find(g=>g.to===id),p=area.landing(id);
  for(let i=0;i<=50;i++)assert.ok(area.walkable(p.x+(gate.x-p.x)*i/50,p.z+(gate.z-p.z)*i/50));
  assert.equal(area.crossing(gate,dx,dz)?.to,id);
  const other=setup(forest.area(id)),back=other.gates.find(g=>g.to===7);
  assert.equal(other.crossing(back,-dx,-dz)?.to,7)
 }
 for(const [,x,z] of area.pack)assert.ok(area.walkable(x,z));
 assert.ok(!area.walkable(842,242)&&!area.walkable(603,444))
});
test('妖精の泉は東口から回復の岩まで歩け、水には入れない',async()=>{
 const a=(await mod).setup(forest.area(8));
 assert.equal(a.pack.length,0);
 const spring=a.objects[0];
 for(let x=a.landing(7).x;x>=spring.x;x--)assert.ok(a.walkable(x,x>850?232:Math.min(272,232+(850-x)/3)));
 assert.equal(a.near(spring).type,'spring');
 assert.ok(!a.walkable(260,275));
 assert.equal(a.crossing(a.gates[0],1,0).to,7)
});
test('古樹の奥地は森の主の出現地点と南北の道がつながる',async()=>{
 const a=(await mod).setup(forest.area(9));
 assert.equal(a.pack.length,1);
 const [[kind,x,z]]=a.pack;
 assert.equal(kind,'boss');
 assert.ok(a.walkable(x,z));
 for(let y=102;y<=490;y++)assert.ok(a.walkable(512,y));
 assert.equal(a.crossing({x:512,z:102},0,-1).to,10);
 assert.equal(a.crossing({x:512,z:490},0,1).to,7)
});
test('共通宝箱は敵が残る間は閉じたまま。旧記録と再入場で二重取得しない',async()=>{
 const {setup}=await mod;
 const profile={ownedWeapons:[],lint:0},actor={heal:1},used={};
 let wood=0;
 const open=(o,blocked=false)=>forest.openChest(o,used,blocked,profile,actor,(_,n)=>{wood+=n;return n});
 const chest=id=>setup(forest.area(id)).objects.find(o=>o.type==='chest');
 const box=chest(3);
 assert.equal(open(box,true),undefined);
 assert.equal(wood,0);
 assert.equal(open(box),'古木 ×3　回復薬 ×2');
 assert.equal(open(chest(3)),undefined);
 assert.equal(wood,3);
 assert.equal(actor.heal,3);
 assert.ok(used['3-0']);
 used['4-0']=true;
 assert.equal(open(chest(4)),undefined);
 delete used['4-0'];
 assert.match(open(chest(4)),/森守の剣/);
 assert.equal(open(chest(4)),undefined);
 assert.equal(profile.lint,0);
 delete used['4-0'];
 assert.match(open(chest(4)),/45 リント/);
 assert.equal(profile.lint,45);
 assert.deepEqual(profile.ownedWeapons,[3])
});
