const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function load(file,id){
 return vm.runInNewContext(fs.readFileSync(__dirname+'/../js/'+file+'.js','utf8')+';'+id)
}
const king=load('amber-king','AmberKing'),vault=load('root-vault','RootVault');
const wood=load('woodland','Woodland'),room=wood.area(21);
const planes=king.walls(wood.ringEdges,vault.scale);
function battle(hp){
 const e={...vault.inBattle({x:512,z:214}),hp,max:100,cd:0};
 const target=vault.inBattle({x:512,z:381});
 const cues=[],hits=[],walls=[];
 const fx={planes,targets:f=>f(target,1),hit:(e,q,id,n)=>hits.push(n),
  cue:a=>cues.push(a),charge(){},stop(){},open(){},crack(){},sap(){},
  clang(e){walls.push(vault.onFloor(e))}};
 for(let i=0;i<1100&&!e.dizzy;i++){
  king.update(e,target,1/60,fx);
  const {x,z}=vault.onFloor(e);
  assert.ok(room.walkable(x,z))
 }
 return {cues,e,hits,walls}
}
test('甲王の突進と時間差の噴出、樹液、外周での反射、反撃の隙',()=>{
 for(const [hp,count] of [[100,5],[50,7]]){
  const {cues,e,hits,walls}=battle(hp);
  assert.deepEqual(cues,['furrow','resin','pinball']);
  assert.equal(hits.filter(n=>n===26).length,1);
  assert.ok(hits.includes(18));
  assert.equal(walls.length,count);
  assert.ok(walls.some(({x})=>Math.abs(x-512)>140));
  assert.ok(e.dizzy&&e.rest>=2);
 }
});
test('樹液弾は静止後に一度だけ狙いを確定する',()=>{
 const b={age:.65,x:10,z:10,vx:320,vz:210};
 assert.equal(king.guide(b,{x:40,z:10}),false);
 assert.equal(b.vx,0);assert.equal(b.vz,0);
 b.age=1.1;
 assert.equal(king.guide(b,{x:10,z:50}),true);
 king.guide(b,{x:100,z:0});
 assert.equal(b.vz,525)
});
