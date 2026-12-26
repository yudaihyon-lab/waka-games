const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Kaze:k,MoonBoard:b,battleMoves,traceGuides}=vm.runInNewContext(['otsu','basic-lake','moon-board','kaze'].map(f=>fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8')).join('\n')+';({Kaze,MoonBoard,battleMoves,traceGuides})');
test('跳躍から振り下ろし、4回の命中を経て着地',()=>{
 assert.ok(k.jump(k.cut)>.9);assert.equal(k.hits.length,4);
 assert.ok(k.hits.every(t=>t>k.cut&&t<k.duration));
 assert.equal(k.lift(k.cut,200),0);assert.ok(k.lift(2,200)>130);
 assert.equal(k.lift(k.duration,200),0);assert.equal(k.jump(k.duration),0)
});
test('風は照準方向に発生し、範囲外には当たらない',()=>{
 for(const dir of [{x:-1,z:0},{x:1,z:0},{x:0,z:1}]){
  const area=k.area(0,0,dir);
  assert.ok(area.hits({x:area.x,z:area.z,r:15}));
  assert.ok(!area.hits({x:-area.x,z:-area.z,r:15}))
 }
});
test('旧マスの能力とポイントを保ち風を習得。満枠なら差し替えない',()=>{
 const p={xp:3000,skillSlots:['乙','回','塵'],moonBoard:{owned:[2,1,0,5],at:5,skills:['回','塵'],bonus:{atk:3}}},s=b.init(p);
 const before=b.points(p);
 assert.ok(!s.skills.includes('風'));assert.ok(!b.advance(p,false,2));
 assert.ok(b.advance(p,false,2,true));assert.equal(b.points(p),before);
 assert.equal(s.bonus.atk,3);assert.equal(p.skillSlots.join(''),'乙回塵');
 assert.equal(traceGuides.風.paths.length,7);p.skillSlots=['風'];assert.equal(battleMoves(p,21)[0].cost,9)
});
test('基本盤の左上、8Ptを確定時にだけ消費',()=>{
 const p={xp:1650,moonBoard:{lake:true,at:0,owned:[0],skills:[],bonus:{}}};
 for(const n of [12,8,3])assert.ok(b.advance(p,false,n));
 assert.ok(!b.advance(p,false,2));assert.equal(b.points(p),22);
 assert.ok(b.advance(p,false,2,true));assert.equal(b.points(p),14);
 assert.equal(p.skillSlots.join(''),'乙風')
});
