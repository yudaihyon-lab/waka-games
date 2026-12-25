const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const Sen=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/sen.js','utf8')+';Sen');
test('ダッシュ終了から0.3秒は無傷、画面端まで斬撃が届く',()=>{
 assert.ok(Math.abs(Sen.impact-Sen.stop-.3)<1e-8);
 assert.equal(Sen.hitAt(0,1),Sen.impact);
 assert.equal(Sen.hitAt(1280,1),Sen.impact+Sen.sweep);
 assert.ok(Sen.impact+Sen.sweep<Sen.duration)
});
test('左向きでは着弾の順番が逆転する',()=>{
 for(const x of [0,250,640,1000,1280])assert.equal(Sen.hitAt(x,1),Sen.hitAt(1280-x,-1));
 assert.ok(Sen.hitAt(400,-1)>Sen.hitAt(800,-1))
});
