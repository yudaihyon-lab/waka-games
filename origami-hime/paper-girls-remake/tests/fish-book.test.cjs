const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const code=name=>fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8');
const book=vm.runInNewContext(code('fishing')+'\n'+code('fish-book')+';FishBook',{
 URL,document:{currentScript:{src:'http://localhost/js/fish-book.js'}},Ink:{max:100}
});
test('既存の釣果を一度だけ引き継ぎ、未発見の魚は選択できない',()=>{
 const p={riverRecords:{0:23,2:10}};
 book.select(p,1);
 assert.equal(book.state(p).active,null);
 assert.equal(book.state(p).candy,2);
 book.select(p,0);book.feed(p);book.feed(p);
 assert.equal(book.feed(p),false);
 assert.equal(book.state(JSON.parse(JSON.stringify(p))).candy,0)
});
test('育成と時間を魚ごとに保持。最高レベルでは消費しない',()=>{
 const p={riverRecords:{0:23,1:19,2:20},lint:0},a={mp:99,hp:4,maxHp:5};
 book.select(p,0);
 p.fishCare.candy=31;
 for(let i=0;i<30;i++)assert.ok(book.feed(p));
 assert.equal(book.feed(p),false);
 assert.equal(p.fishCare.candy,1);
 book.tick(p,a,119);
 book.select(p,1);book.tick(p,a,60);
 assert.equal(a.mp,99);book.tick(p,a,390);assert.equal(p.inkDrop,1);assert.equal(p.lint,0);
 book.select(p,2);book.tick(p,a,60);assert.equal(a.hp,5);
 a.hp=0;book.tick(p,a,60);assert.equal(a.hp,0);
 book.select(p,0);book.tick(p,a,1);assert.equal(p.lint,1)
});
test('経験値の端数を仲間ごとに繰り越す',()=>{
 const p={riverRecords:{3:60}};
 book.select(p,3);
 assert.equal(book.xp(p,19,'ashBonus'),19);
 assert.equal(book.xp(p,1,'sailBonus'),1);
 assert.equal(book.xp(p,1,'ashBonus'),2)
});
