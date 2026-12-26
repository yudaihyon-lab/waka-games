const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {MoonBoard:b,Ink,battleMoves,sailStats}=vm.runInNewContext(['otsu','sail-stats','moon-board'].map(k=>fs.readFileSync(__dirname+'/../js/'+k+'.js','utf8')).join('\n')+';({MoonBoard,Ink,battleMoves,sailStats})');
test('月の盤から全300マスに到達可能、門は双方向',()=>{
 const s=b.init({}),seen=new Set(s.owned);
 for(const n of seen)for(const v of b.links[n]){
  assert.ok(b.links[v].includes(n));seen.add(v)
 }
 assert.equal(seen.size,300);
 for(let n=0;n<300;n++){
  const path=b.route(s,n);assert.equal(path[0],2);assert.equal(path.at(-1),n);
  for(let i=1;i<path.length;i++)assert.ok(b.links[path[i-1]].includes(path[i]))
 }
});
test('既存技を維持し、以降レベルだけで習得しない',()=>{
 const p={xp:300,legacySkills:['雨'],otsuLearned:false};
 b.init(p);p.xp=9000;
 assert.equal(battleMoves(p,61).map(m=>m.id).join(''),'回雨')
});
test('初期1点、隣接制限、無料の再訪、書き終えてから習得し保存',()=>{
 const p={xp:0};b.init(p);
 assert.equal(b.points(p),1);assert.equal(b.advance(p,false,6,true),false);
 assert.ok(b.advance(p,false,1));assert.equal(b.points(p),0);
 assert.equal(b.advance(p,false,6,true),false);
 p.xp=150;assert.equal(b.advance(p,false,6),false);assert.equal(b.points(p),1);
 assert.ok(b.advance(p,false,6,true));assert.ok(b.advance(p,false,2));
 const q=JSON.parse(JSON.stringify(p));assert.equal(b.points(q),0);
 assert.equal(battleMoves(q,2).map(m=>m.id).join(''),'乙回');
 assert.equal(b.route(q.moonBoard,7).length,2);
 assert.equal(q.moonBoard.bonus.atk,1)
});
test('仲間の盤と能力値は独立',()=>{
 const p={xp:450,sailXp:0};b.init(p);const a=sailStats(p).attack;
 assert.ok(b.advance(p,true,1));assert.equal(sailStats(p).attack,a+1);
 assert.equal(b.points(p,true),0);assert.equal(b.points(p),4);
 p.moonBoard.bonus.mp=3;assert.equal(Ink.capacity(4,p),63);assert.equal(Ink.capacity(100,p),999)
});
test('別の盤に移っても解放済みの道から進める',()=>{
 const p={xp:1500};b.init(p);
 for(const id of [7,12,11,10,44,1])assert.ok(b.advance(p,false,id));
 assert.equal(b.points(p),5);
 assert.equal(b.advance(p,false,299),false)
});
