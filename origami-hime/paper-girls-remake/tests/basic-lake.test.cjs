const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {BasicLake:lake,MoonBoard:board}=vm.runInNewContext(['otsu','basic-lake','moon-board'].map(k=>fs.readFileSync(__dirname+'/../js/'+k+'.js','utf8')).join('\n')+';({BasicLake,MoonBoard})');
const player=level=>({xp:(level-1)*150,moonBoard:{lake:true,owned:[0],at:0,skills:[],bonus:{}}});
test('月と3盤の120マスは中央から到達でき、絵の内側で重複しない',()=>{
 const p=player(12);
 assert.equal(lake.spots.length,121);
 for(const [i,[x,y]] of lake.spots.entries()){
  assert.ok(x>0&&x<1942&&y>0&&y<809);
  const path=board.route(p.moonBoard,i);
  assert.equal(path[0],0);assert.equal(path.at(-1),i);
  assert.equal(new Set(lake.links[i]).size,lake.links[i].length);
  for(const n of lake.links[i])assert.ok(lake.links[n].includes(i))
 }
});
test('段階式のポイントと消費、再訪、習得中止',()=>{
 assert.deepEqual([1,10,11,30,31,50,51,70,71,99].map(lake.budget),[2,20,23,80,84,160,165,260,266,434]);
 const p=player(1);
 assert.equal(board.advance(p,false,4,true),false);
 assert.ok(board.advance(p,false,12));assert.equal(board.points(p),1);
 assert.equal(board.advance(p,false,8),false);
 p.xp=11*150;assert.ok(board.advance(p,false,8));assert.equal(board.points(p),23);
 assert.ok(board.advance(p,false,0));assert.equal(board.advance(p,false,4),false);
 assert.equal(board.points(p),23);assert.ok(board.advance(p,false,4,true));assert.equal(board.points(p),15);
 assert.ok(p.moonBoard.skills.includes('回'));assert.equal(board.route(p.moonBoard,3)[0],4)
});
test('最短経路は高額な回のマスを避けて進める',()=>{
 const path=board.route(player(12).moonBoard,3);
 assert.ok(!path.includes(4));assert.equal(path.length,4)
});
test('離れた解放マスの隣へ直接進み、未接続のマスは取得できない',()=>{
 const p=player(12);
 for(const id of [12,8,13,17])assert.ok(board.advance(p,false,id));
 assert.equal(board.points(p),21);
 assert.equal(board.advance(p,false,7),false);
 assert.equal(p.moonBoard.at,17);
 assert.ok(board.advance(p,false,8));
 assert.equal(board.points(p),21)
});
test('知・力・守の各30マスは門の先でつながり、なぞり確定後だけ技のPtを消費する',()=>{
 for(const [id,glyph,gate] of [[43,'雨',10],[70,'塵',15],[84,'閃',15],[118,'山',19]]){
  const p=player(12),s=board.init(p);
  const path=board.route(s,id);
  assert.ok(path.includes(gate));
  assert.equal(board.reward(id,false).glyph,glyph);
  assert.equal(board.advance(p,false,id,true),false);
  for(const n of path.slice(1,-1))assert.ok(board.advance(p,false,n));
  const before=board.points(p);
  assert.equal(board.advance(p,false,id),false);
  assert.equal(board.points(p),before);
  assert.ok(board.advance(p,false,id,true));
  assert.equal(board.points(p),before-8);
  assert.ok(s.skills.includes(glyph));assert.ok(p.skillSlots.includes(glyph));
  const q=JSON.parse(JSON.stringify(p));
  assert.equal(board.points(q),before-8);assert.equal(q.moonBoard.at,id)
 }
});
