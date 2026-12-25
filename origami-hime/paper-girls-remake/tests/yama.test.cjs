const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const Yama=vm.runInNewContext(fs.readFileSync(__dirname+'/../js/yama.js','utf8')+';Yama');
test('向きで左右が入れ替わり、最後に中央が隆起する',()=>{
 for(const dir of [-1,1]){
  const [first,second,last]=Yama.peaks(640,dir);
  assert.ok(first.at<second.at&&second.at<last.at);
  assert.ok((second.x-first.x)*dir>0);
  assert.equal(last.x,640);
  assert.ok(last.height>first.height);
  assert.equal(Yama.lift(Yama.duration-last.at,300),0)
 }
});
test('重なる斜面は最寄り一峰だけに割り当て、範囲外を除く',()=>{
 const peaks=Yama.peaks(640,1);
 assert.equal(Yama.target(peaks,520,0,30),peaks[2]);
 assert.equal(Yama.target(peaks,500,0,30),peaks[0]);
 assert.equal(Yama.target(peaks,640,220,30),null);
 assert.equal(Yama.target(peaks,10,0,30),null);
 assert.equal(Yama.lift(-.1,300),0);
 assert.equal(Yama.lift(.56,300),300)
});
