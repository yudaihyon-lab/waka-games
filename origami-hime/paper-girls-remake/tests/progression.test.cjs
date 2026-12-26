const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {availableGlyphs:moves,coinMoves,initCoins,setCoin,redeemCoin}=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/otsu.js','utf8')+';({availableGlyphs,coinMoves,initCoins,setCoin,redeemCoin})');
const ids=(...args)=>moves(...args).map(m=>m.id).join('');
test('新規は稽古後に乙を習得',()=>{
 assert.equal(ids(1,1,false,{},false),'');
 assert.equal(ids(1,1,false,{},true),'乙');
 assert.equal(ids(3,1,false,{},false),'回')
});
test('旧データはLv.1、3、7、12で解放',()=>{
 for(const [level,expected] of [[1,'乙'],[2,'乙'],[3,'乙回'],[6,'乙回'],[7,'乙回塵'],[11,'乙回塵'],[12,'乙回塵閃'],[99,'乙回塵閃']])
  assert.equal(ids(level,1),expected)
});
test('旧武器から引き継ぎ、移動や取り外しを保存。稽古は全技',()=>{
 const p={ownedWeapons:[1,4,7]};
 initCoins(p);
 assert.equal(ids(1,7,false,p.coins),'乙山');
 assert.equal(ids(12,4,false,p.coins),'乙回塵閃雨');
 assert.equal(ids(1,7),'乙');
 assert.ok(setCoin(p,'山',4));
 assert.equal(ids(1,7,false,p.coins),'乙');
 assert.equal(ids(1,4,false,p.coins),'乙山雨');
 assert.ok(setCoin(p,'雨',0));
 const loaded=JSON.parse(JSON.stringify(p));initCoins(loaded);
 assert.equal(ids(1,4,false,loaded.coins),'乙山');
 assert.equal(ids(6,1,true),'乙回塵閃山雨')
});
test('未交換、重複、枠超過、未所持武器を拒否。全剣へ移動可能',()=>{
 const p={ownedWeapons:[1],medals:140};initCoins(p);
 assert.ok(!setCoin(p,'雨',1));
 for(const m of coinMoves){
  assert.ok(redeemCoin(p,m));assert.ok(!redeemCoin(p,m))
 }
 assert.equal(p.medals,0);
 assert.ok(setCoin(p,'山',1));assert.ok(!setCoin(p,'雨',1));
 assert.ok(!setCoin(p,'雨',2));
 for(let r=2;r<=12;r++){
  p.ownedWeapons.push(r);
  for(const m of coinMoves)assert.ok(setCoin(p,m.id,r));
  assert.equal(ids(1,r,false,p.coins),'乙山雨')
 }
});
