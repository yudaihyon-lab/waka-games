const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=file=>fs.readFileSync(__dirname+'/../js/'+file+'.js','utf8');
const arena=source('arena02');
const scene=arena.slice(arena.indexOf('function skillArea('),arena.indexOf('function previewSkill('))+arena.slice(arena.indexOf('function createAme('),arena.indexOf('function createYama('));
test('雨は画面内だけに小剣4回と大剣1回。撃破後と重複フレームは除外',()=>{
 const monsters=[{x:100,hp:300},{x:900,hp:15},{x:1300,hp:300}];
 const hits=[],sounds=[];
 const noop=()=>{};
 const {Ame,createAme}=vm.runInNewContext(source('ame')+scene+';({Ame,createAme})',{
  monsters,p:{x:600,z:250},W:1280,sx:x=>x,sy:z=>z,skillPower:()=>100,
  combatSound:k=>sounds.push(k),play:noop,sample:noop,tone:noop,damage(e,n,heavy){hits.push([e.x,n,heavy]);e.hp-=n}
 });
 const move=createAme({x:1},1);
 move.update(1);
 assert.equal(hits.length,0);
 move.update(Ame.final-.01);
 assert.deepEqual(monsters.map(e=>e.hp),[248,-11,300]);
 move.update(Ame.duration);
 move.update(Ame.duration);
 assert.deepEqual(hits.at(-1),[100,63,true]);
 assert.deepEqual(sounds,['cut6','cut6','cut6','cut6','burst']);
 assert.equal(hits.length,7)
});
