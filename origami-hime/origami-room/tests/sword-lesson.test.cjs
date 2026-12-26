const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const load=(file,name)=>vm.runInNewContext(fs.readFileSync(__dirname+'/'+file,'utf8')+';'+name);
const lesson=load('../sword-lesson.js','swordLesson');
for(const crane of [true,false])test('実演の後に乙をなぞる（鶴'+(crane?'あり':'なし')+'）',()=>{
 const cues=Array.from(lesson(crane));
 assert.deepEqual(cues.map(q=>q.practice||(q.demo?'実演':null)).filter(Boolean),[1,'実演',2]);
 const i=cues.findIndex(q=>q.demo);
 assert.match(cues[i-2].text,/私の真似/);
 assert.equal(cues[i+2].say,'アッシュ');
 assert.equal(cues[i+2].text,'これは……');
 assert.equal(cues[i+3].say,'兵士長');
 assert.equal(cues[i+3].text.replace('\n',''),'あなたのような、心の強い乙女にぴったりの剣技です。')
});
test('乙の斬り抜けは兵士長だけ減速しながら1.5倍の距離で停止',()=>{
 const dash=load('../../paper-girls-remake/js/otsu.js','otsuDash');
 assert.equal(dash(1,1),1);
 const points=[0,.04,.08,.12,.16,1].map(t=>dash(1,t,1.5));
 assert.equal(points[0],1);
 assert.equal(points[4],1.5);
 assert.equal(points[5],1.5);
 for(let i=1;i<4;i++)assert.ok(points[i]-points[i-1]>points[i+1]-points[i])
});
