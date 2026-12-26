const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const code=fs.readFileSync(require.resolve('../js/arena02.js'),'utf8');
const goal=vm.runInNewContext('(room,state,circus=10)=>{'+
 code.slice(code.indexOf(' function objective(){'),code.indexOf(' function say(lines,'))+'return objective()}');

test('the forest chapter points to the next playable step, including the return trip',()=>{
 const state={};
 for(const [room,flag,label] of [
  [0,null,'トワ'],[0,'town','三叉路'],[1,null,'木上の都'],[2,null,'リネ'],
  [2,'quest','木霊の木道'],[1,null,'地下'],[3,null,'階段'],[7,null,'鍵'],[7,'key','回廊'],[3,null,'水門'],
  [4,null,'水路'],[4,'boat','西の堰'],[8,null,'西の歯車'],[8,'west','中央水路'],
  [4,null,'東の堰'],[9,null,'東の歯車'],[4,'east','大樹の心臓'],[5,null,'番人'],
  [5,'boss','水鏡の泉'],[6,null,'リネ'],[6,'paper','ミツマタ'],[0,null,'樹皮']
 ]){
  if(flag)state[flag]=true;
  assert.ok(goal(room,state).includes(label),label);
  assert.equal(goal(10,state),'');
 }
 assert.equal(goal(0,{...state,end:true}),'')
});

test('木道の鐘は街道クリア後に一度だけ。リネの話は宝箱を開けなくても進む',()=>{
 const section=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)));
 const state={loot:{}};
 const context={state,notice:msg=>state.msg=msg,live:()=>true,room:1,meetRine:()=>{},listenToBells:()=>{},say:(lines,done,before)=>({lines,done,before})};
 const {echo,princess}=vm.runInNewContext(section('const scenes={',' const rooms=')+
  '({echo(){'+section('  if(room===1&&state.mistClear','  if(room!==circus&&Math.abs')+
  '},princess(k="姫"){'+section("  if(k==='姫'&&!state.quest)","  if(k==='泉'")+'}})',context);
 assert.equal(echo(),undefined);
 const original=princess().lines.length;
 state.mistClear=true;
 const intro=echo();
 assert.equal(intro.before,context.listenToBells);
 assert.ok(!intro.lines.some(line=>line[5]==='bells'));
 assert.ok(!state.mistEcho);
 intro.done();
 assert.equal(echo(),undefined);
 const noChest=princess();
 assert.equal(noChest.before,context.meetRine);
 assert.ok(noChest.lines.length>original);
 assert.doesNotMatch(JSON.stringify(noChest.lines),/木道の箱/);
 state.loot[1]=true;
 const chest=princess();
 assert.match(JSON.stringify(chest.lines),/木道の箱/);
 assert.equal(chest.lines.length,noChest.lines.length);
 assert.ok(!state.quest);
 chest.done();
 assert.equal(state.quest,true);
 assert.match(state.msg,/抜け道の鍵/);
 assert.ok(!state.key);
 assert.equal(princess(),undefined);
});

test('木道の手紙は封と本文を読み返せる。報酬と鐘の会話は初回のみ',()=>{
 const state={loot:{},mistEcho:true},profile={lint:0};
 let heals=0;
 const read=vm.runInNewContext('()=>{'+code.slice(code.indexOf("  if(k==='宝'){"),code.indexOf("  if(k==='鍵'){"))+'}',{
  k:'宝',room:1,state,profile,Image:class{},$:()=>({dataset:{}}),save(){},
  remedies:{herb:{hp:30}},recoverParty:()=>heals++,say:lines=>lines
 });
 const first=read(),again=read();
 assert.match(JSON.stringify(first),/……二度だ/);
 assert.deepEqual(Array.from(again,line=>line[5]),['seal','letter']);
 assert.match(again[1][1],/高い枝へ/);
 assert.equal(profile.lint,25);
 assert.equal(heals,1);
});

test('リネの鍵で木道と地下を往復でき、水門は倉庫の鍵で開く',()=>{
 const state={loot:{}};
 const segment=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)));
 const use=vm.runInNewContext('(room,k)=>{'+
  segment(' const hasPassageKey=', ' function near(){')+
  'if(k==="label")return mistLabel("枝","");'+
  segment("  if(k==='東'){","  if(k==='左')")+
  segment("  if(k==='鍵'){","  if(k==='舟')")+'}',{
   state,enterPassage:()=> 'vault1',hint:s=>s,go:n=>n,save(){},found:text=>state.reward=text
  });
 assert.match(use(1,'label'),/施錠/);
 assert.match(use(1,'枝'),/鍵/);
 state.quest=true;
 assert.match(use(1,'label'),/地下/);
 assert.equal(use(1,'枝'),'vault1');
 assert.equal(use(7,'枝'),1);
 assert.match(use(3,'東'),/鍵/);
 assert.match(use(7,'鍵'),/右の階段/);
 assert.match(state.reward,/水門の鍵を入手/);
 assert.equal(use(7,'上'),3);
 assert.equal(use(3,'東'),4);
 assert.equal(use(1,'枝'),'vault1');
});

test('リネの初対面でだけ再生し、絵が読めない場合は元の台詞を残す',async()=>{
 let plays=0,art=null;
 const state={},context={state,sound:false,bgmNodes:{},save(){},delay:()=>new Promise(()=>{}),
  load:()=>Promise.resolve(art),ac:null,daylight:{},RineMeeting:{play(){plays++}}};
 const meet=vm.runInNewContext(code.slice(code.indexOf(' let meetingArt,'),code.indexOf(' function say(lines,'))+'meetRine',context);
 const lines=['斧を置いて。','そいつは悪かった。'];
 const fallback=lines.slice();
 await meet(fallback);
 assert.deepEqual(fallback,lines);
 assert.equal(plays,0);
 art={};
 for(let i=0;i<2;i++){
  const pages=lines.slice();
  await meet(pages);
  assert.deepEqual(pages,lines.slice(1));
  assert.equal(plays,1);
  assert.equal(state.sawRine,true);
  assert.ok(!state.quest)
 }
});
