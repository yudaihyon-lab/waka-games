const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8');
const rig=vm.runInNewContext(source('cloud-dragon')+'\n'+source('swift-rig')+';SwiftRig');
test('飛び竜は停止、見張り、接近、着座の順に動き、振り向く前に尻尾をほどく',()=>{
 const r={};
 let i=0;
 const tick=(dir=1,x=0,air=false)=>rig.step(r,i++/60,x,50,dir,air,'map');
 while(i<60)tick();
 assert.equal(r.stand,1);assert.equal(r.wrap,0);
 while(i<170)tick();
 assert.equal(r.stand,0);assert.ok(r.offset>-150);assert.equal(r.wrap,0);
 while(i<260)tick();
 assert.equal(r.sit,1);assert.equal(r.wrap,1);
 tick(-1,-2);assert.equal(r.dir,1);assert.ok(r.wrap<1);
 while(i<330)tick(-1,-i);
 assert.equal(r.dir,-1);assert.equal(r.wrap,0);assert.equal(r.sit,0);
 assert.ok(r.offset>0);assert.equal(r.stride,1);
 while(i<365)tick(-1,-i,true);
 assert.equal(r.flight,1);
 rig.step(r,40,0,0,1,false,'village');
 assert.equal(r.flight,0);assert.equal(r.idle,0)
});
test('奥と手前の描画を分け、各関節の変換が全姿勢で有限になる',()=>{
 const r={};let depth=0,parts=0;
 function finite(...args){assert.ok(args.every(Number.isFinite))}
 const c={save(){depth++},restore(){depth--},drawImage(img,...a){finite(...a);parts++},
 translate:finite,rotate:finite,scale:finite,ellipse:finite,beginPath(){},fill(){},stroke(){},moveTo:finite,quadraticCurveTo:finite};
 for(let i=0;i<240;i++){
  rig.step(r,i/30,Math.min(i,30)*6,20,1,i>195,'battle');
  rig.draw(c,{},r,0,0,.4,false);
  assert.ok(parts>=12);
  parts=0;rig.draw(c,{},r,0,0,.4,true);
  assert.equal(parts,r.wrap>0&&r.flight<1?1:0);assert.equal(depth,0);parts=0
 }
});
