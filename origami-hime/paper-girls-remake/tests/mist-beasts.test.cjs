const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const beasts=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/mist-beasts.js','utf8')+';MistBeasts');

test('霧笛の街道の編成を再挑戦ごとに復元する',()=>{
 for(const [index,count] of [4,5,1].entries()){
  const queue=beasts.wave(index+1);
  assert.equal(queue.length,count);
  for(const kind of queue)assert.ok(beasts.roster[kind].action);
  queue.shift();
  assert.equal(beasts.wave(index+1).length,count);
 }
});
test('構え中も被弾を優先し、左向きの原画を足元基準で描く',()=>{
 const sheet={},calls=[];
 const c={beginPath(){},rect(){},clip(){},drawImage:(...args)=>calls.push(args),scale:(x,y)=>assert.deepEqual([x,y],[1,1]),rotate(){},translate(){}};
 for(const [kind,spec] of Object.entries(beasts.roster)){
  for(const pose of [0,1,2]){
   beasts.draw(c,{kind,dir:-1,seed:0,wind:pose,hit:pose===2?1:0},sheet,100,0);
   const args=calls.pop();
   assert.deepEqual(args.slice(1,5),Array.from(spec.frames[pose]));
   assert.equal(args[6]+args[8],0);
  }
 }
});
test('獅子は距離と残り体力で咆哮の範囲を変える',()=>{
 const lion={kind:'fogLion',hp:100,max:100};
 assert.equal(beasts.attack(lion,200),'fan');
 lion.hp=40;
 assert.equal(beasts.attack(lion,200),'ring');
 assert.equal(beasts.attack(lion,80),'stomp');
});
test('月影蛾の小弾、笠ガニの泡、獅子の青い炎は別々の弾速と判定を使う',()=>{
 function fire(kind,hp=100,dist=200){
  const e={kind,x:300,z:125,hp,max:100},shots=[];
  e.action=beasts.attack(e,dist);
  beasts.volley(e,0,0,(owner,type,x,z,a,damage,opts)=>{
   assert.equal(owner,'enemy');
   assert.ok(damage>0&&opts.r>0&&opts.speed>0);
   shots.push({type,a,...opts});
  });
  return shots;
 }
 const pearls=fire('moonMoth'),bubbles=fire('reedCrab');
 assert.equal(pearls.length,7);
 assert.equal(bubbles.length,3);
 assert.ok(pearls.every(b=>b.type==='pearl'&&b.r===7));
 assert.ok(bubbles.every(b=>b.type==='bubble'&&b.speed<pearls[0].speed&&b.r>pearls[0].r));
 for(const [hp,distance,count] of [[100,200,5],[40,200,10],[100,90,8]]){
  const flames=fire('fogLion',hp,distance);
  assert.equal(flames.length,count);
  assert.ok(flames.every(b=>b.type==='blueFire'));
 }
 assert.equal(beasts.attack({kind:'bellFox'},150),'rush');
});
