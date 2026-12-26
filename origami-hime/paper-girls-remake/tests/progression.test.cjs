const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {availableGlyphs,battleMoves,gems,initGems,setGem,redeemGem,gemAttack,gemSkill}=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/otsu.js','utf8')+';({availableGlyphs,battleMoves,gems,initGems,setGem,redeemGem,gemAttack,gemSkill})');
const ids=moves=>moves.map(m=>m.id).join('');
test('旧データの移行前は乙が稽古、残りはレベル。武器は問わない',()=>{
 for(const [level,expected] of [[1,''],[3,'回'],[7,'回塵'],[9,'回塵山'],[12,'回塵閃山'],[15,'回塵閃山雨']])
  assert.equal(ids(availableGlyphs({otsuLearned:false},level)),expected);
 assert.equal(ids(availableGlyphs({otsuLearned:true},1)),'乙')
});
test('手帳の順で最大３枠。未習得、重複、不明な技は発動させない',()=>{
 const p={skillSlots:['雨','乙','乙','山','回']};
 assert.equal(ids(battleMoves(p,15)),'雨乙山');
 assert.equal(ids(battleMoves(p,9)),'乙山');
 assert.equal(ids(battleMoves({skillSlots:[]},15)),'');
 assert.equal(ids(battleMoves({skillSlots:['?']},15)),'');
 assert.equal(ids(battleMoves({},15)),'乙回塵')
});
test('旧武器・交換済み技の移行は一度。取り外した後も技が使える',()=>{
 for(const p of [{ownedWeapons:[1,4,7]},{ownedWeapons:[1,4,7],coins:{山:0,雨:4}}]){
  initGems(p);assert.equal(ids(availableGlyphs(p,1)),'乙山雨');
  assert.ok(setGem(p,'技',0));
  const loaded=JSON.parse(JSON.stringify(p));initGems(loaded);
  assert.equal(loaded.gems.技,0);assert.equal(ids(availableGlyphs(loaded,1)),'乙山雨')
 }
});
test('魔石の交換・移動は攻撃力と技威力にのみ作用',()=>{
 const p={ownedWeapons:[1,2],rank:1,medals:140};initGems(p);
 assert.ok(!setGem(p,'技',1));
 for(const m of gems){assert.ok(redeemGem(p,m));assert.ok(!redeemGem(p,m))}
 assert.equal(p.medals,0);assert.ok(setGem(p,'力',1));assert.equal(gemAttack(p),5);
 assert.ok(!setGem(p,'技',1));assert.ok(!setGem(p,'力',3));
 assert.ok(setGem(p,'技',2));assert.equal(gemSkill(p),1);
 p.rank=2;assert.equal(gemSkill(p),1.15);assert.equal(gemAttack(p),0);
 assert.equal(ids(availableGlyphs(p,1)),'乙')
});
