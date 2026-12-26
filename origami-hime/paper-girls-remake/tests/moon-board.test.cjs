const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {MoonBoard:b,Ink,battleMoves,sailStats}=vm.runInNewContext(['otsu','sail-stats','basic-lake','moon-board'].map(k=>fs.readFileSync(__dirname+'/../js/'+k+'.js','utf8')).join('\n')+';({MoonBoard,Ink,battleMoves,sailStats})');
test('本編でも中央の月から始まり、旧ページ番号は無効',()=>{
 const p={},state=b.init(p);
 assert.equal(state.lake,true);assert.equal(state.at,0);
 assert.equal(b.points(p),2);
 for(let i=1;i<=30;i++)assert.equal(b.route(state,i)[0],0);
 assert.equal(b.route(state,121).length,0);
 assert.equal(b.advance(p,false,121),false)
});
test('既存技を維持し、以降レベルだけで習得しない',()=>{
 const p={xp:300,legacySkills:['雨'],otsuLearned:false};
 b.init(p);p.xp=9000;
 assert.equal(battleMoves(p,61).map(m=>m.id).join(''),'回雨')
});
test('旧盤の能力と技を維持し、移行後の消費は一度だけ',()=>{
 const p={xp:1500,moonBoard:{owned:[2,7,12,11,10,44,6],at:44,target:88,skills:['回','塵','山','閃','雨'],bonus:{atk:3}}};
 const state=b.init(p);
 assert.equal(state.at,0);assert.equal(state.target,undefined);
 assert.equal(state.owned.join(), '0,4,43,70,84,118');
 assert.equal(state.skills.join(''),'回塵山閃雨');assert.equal(state.bonus.atk,3);
 assert.equal(b.points(p),23-6);
 assert.ok(b.advance(p,false,13));
 const q=JSON.parse(JSON.stringify(p));
 assert.equal(b.points(q),16);assert.equal(q.moonBoard.bonus.atk,4);
 assert.ok(b.advance(q,false,4));assert.equal(b.points(q),16)
});
test('仲間の盤と能力値は独立',()=>{
 const p={xp:450,sailXp:0};b.init(p);const a=sailStats(p).attack;
 assert.ok(b.advance(p,true,1));assert.equal(sailStats(p).attack,a+1);
 assert.equal(b.points(p,true),0);assert.equal(b.points(p),8);
 p.moonBoard.bonus.mp=3;assert.equal(Ink.capacity(4,p),63);assert.equal(Ink.capacity(100,p),999)
});
test('旧出発点のID 2は風を解放しない',()=>{
 const p={xp:0,moonBoard:{owned:[2],at:2,skills:[],bonus:{}}};
 assert.equal(b.init(p).owned.join(), '0');
 assert.equal(b.advance(p,false,2,true),false);
 assert.equal(b.points(p),2)
});
test('星渡りの海図は全30マス。分岐の再開と金枠の費用を保存',()=>{
 const p={sailXp:900},s=b.init(p,true);
 for(let i=0;i<30;i++)assert.equal(b.route(s,i).at(-1),i);
 assert.equal(b.route(s,30).length,0);
 assert.equal(b.advance(p,true,30),false);
 for(const id of [1,0,5,10,12])assert.ok(b.advance(p,true,id));
 assert.equal(b.points(p,true),0);
 assert.ok(b.advance(p,true,2));
 const q=JSON.parse(JSON.stringify(p));
 q.sailXp+=150;
 assert.ok(b.advance(q,true,4));assert.equal(b.points(q,true),0);
 assert.equal(q.sailBoard.bonus.atk,1+1+1+3)
});
test('旧セイル盤の別ページの能力と残りPtを引き継ぐ',()=>{
 const p={sailXp:1500,sailBoard:{owned:[2,7,12,11,10,44],at:44,target:80,bonus:{hp:15,atk:2},skills:[]}};
 const s=b.init(p,true);
 assert.equal(s.at,2);assert.equal(s.target,undefined);
 assert.equal(b.points(p,true),6);assert.equal(s.bonus.hp,15);
 assert.ok(b.advance(p,true,7));assert.equal(b.points(p,true),6)
});
