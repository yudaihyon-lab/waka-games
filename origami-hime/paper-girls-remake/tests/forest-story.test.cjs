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
  [0,null,'トワ'],[0,'town','三叉路'],[1,null,'樹上の都'],[2,null,'リネ'],
  [2,'quest','根の迷宮'],[3,null,'階段'],[7,null,'鍵'],[7,'key','回廊'],[3,null,'水門'],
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
