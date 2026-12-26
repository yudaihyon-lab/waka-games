const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {Ink,glyphMoves}=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/otsu.js','utf8')+';({Ink,glyphMoves})');
test('全技に消費設定があり、残量不足は消費せず同額なら発動',()=>{
 for(const {cost} of glyphMoves){
  assert.ok(cost>0&&cost<=Ink.max);
  const p={mp:cost-1};
  assert.equal(Ink.spend(p,cost),false);assert.equal(p.mp,cost-1);
  p.mp=cost;assert.ok(Ink.spend(p,cost));assert.equal(p.mp,0)
 }
});
test('インクは満タンを超えず、雨の連発には補充が必要',()=>{
 const p={mp:Ink.capacity(8)},rain=glyphMoves.find(m=>m.id==='雨');
 Ink.recover(p,8);assert.equal(p.mp,100);
 for(let i=0;i<5;i++)assert.ok(Ink.spend(p,rain.cost));
 assert.equal(Ink.spend(p,rain.cost),false);
 Ink.recover(p,8);Ink.recover(p,8);assert.ok(Ink.spend(p,rain.cost));assert.equal(p.mp,10)
});
test('初期30、玉は15%で最大値の15%を回復',()=>{
 const p={mp:Ink.initial};
 assert.equal(p.mp,30);assert.equal(Ink.rollsOrb(.14999),true);assert.equal(Ink.rollsOrb(.15),false);
 assert.equal(Ink.recover(p,1),0);assert.equal(p.mp,30);
 p.mp=0;assert.equal(Ink.recover(p,1),5);
 assert.equal(Ink.capacity(6),80);assert.equal(Ink.refill(6),12);
 assert.equal(Ink.capacity(97),990);assert.equal(Ink.capacity(98),999);
 assert.equal(Ink.capacity(120),999);assert.equal(Ink.refill(120),150);
 p.mp=99;assert.equal(Ink.recover(p,8),1);assert.equal(Ink.recover(p,8),0)
});
test('レベル1の乙は初期インクで6回まで',()=>{
 const p={mp:Ink.initial},otsu=glyphMoves.find(m=>m.id==='乙');
 assert.equal(otsu.cost,5);
 for(let i=0;i<6;i++)assert.ok(Ink.spend(p,otsu.cost));
 assert.equal(p.mp,0);assert.equal(Ink.spend(p,otsu.cost),false)
});
