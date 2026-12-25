const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const moves=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/otsu.js','utf8')+';availableGlyphs');
const ids=(...args)=>moves(...args).map(m=>m.id).join('');
test('剣技はLv.1、3、7、12で解放',()=>{
 for(const [level,expected] of [[1,'乙'],[2,'乙'],[3,'乙回'],[6,'乙回'],[7,'乙回塵'],[11,'乙回塵'],[12,'乙回塵閃'],[99,'乙回塵閃']])
  assert.equal(ids(level,1),expected)
});
test('武器固有技は装備中だけ、稽古は全技',()=>{
 assert.equal(ids(1,7),'乙山');
 assert.equal(ids(12,4),'乙回塵閃雨');
 assert.equal(ids(6,1,true),'乙回塵閃山雨')
});
