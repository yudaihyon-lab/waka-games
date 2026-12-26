const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8');
const arena=source('arena02');
const area=vm.runInNewContext(source('otsu')+source('yama')+arena.slice(arena.indexOf('function skillArea('),arena.indexOf('function previewSkill('))+';skillArea',{
 p:{x:750,z:300,dir:1},W:1280,sx:x=>x-100,hypot:Math.hypot,clamp:(n,l,r)=>Math.min(Math.max(n,l),r)
});
const target=(x,z=300)=>({x,z,r:20});
test('左手の向きで乙と塵の範囲が変わる。回は二重の正方形',()=>{
 const right={x:1,z:0},left={x:-1,z:0};
 for(const id of ['乙','塵']){
  assert.ok(area(id,right).hits(target(1000)));
  assert.ok(!area(id,left).hits(target(1000)))
 }
 assert.ok(area('乙',{x:0,z:1}).hits(target(750,602)));
 assert.ok(area('回',left,0).hits(target(980,530)));
 assert.ok(!area('回',right,1).hits(target(980,530)))
});
test('画面端と奥行きに対する雨、閃、山の判定',()=>{
 const dir={x:1,z:0};
 for(const id of ['雨','閃']){
  assert.ok(area(id,dir).hits(target(1380)));
  assert.ok(!area(id,dir).hits(target(1381)))
 }
 assert.ok(area('雨',dir).hits(target(750,80)));
 assert.ok(!area('閃',dir).hits(target(750,80)));
 assert.ok(area('山',dir).hits(target(815,475)));
 assert.ok(!area('山',dir).hits(target(815,476)))
});
