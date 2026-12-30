const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')

function encounter(){
 const p={hp:100,x:0,z:0,h:0}
 const world={
  bendScale:1.5,rustle:{entering:()=>false},
  p,companion:{actor:p,focus:()=>p,roji:{hp:0},hit:()=>false},t:1,trial:false,target:null,document:{createElement:()=>({getContext:()=>({fillRect(){}})})},
  $:()=>({}),interior:{vault:{move(){}}},crescent:{cancel(){},charge(){}},
  ctrl:{hurt(n){p.hp-=n;return true}},tone(){}
 }
 const source=['duel','rats'].map(id=>readFileSync(join(__dirname,'../../../play/saiha',id+'.js'),'utf8')).join('\n')
 vm.runInNewContext(source+'\nObject.assign(this,{duel,rats})',world)
 const rat={kind:'rat',hp:48,alerted:true,room:19,x:0,z:0,ax:1,az:0,phase:0,speed:0}
 function roll(x,z){
  Object.assign(p,{x,z:z*.55,dodge:.2,rollAt:world.t})
  world.duel.roll()
  p.z+=90
 }
 return {p,rat,roll,duel:world.duel,step:()=>world.rats.update(rat,.01)}
}

test('噛みつきは着地点から半径89。背後でも範囲内ならジャスト、遠い正面は対象外',()=>{
 for(const [x,expected] of [[-55,true],[120,false],[88,true],[90,false]]){
  const {rat,roll,duel,step}=encounter()
  rat.leap=.01
  roll(x,0);step()
  assert.equal(duel.ready(),expected,'x='+x)
 }
})
test('横回避で突進を抜けた瞬間だけ反撃可能。進路の外側は対象外',()=>{
 for(const [z,expected] of [[0,true],[57,true],[62,false]]){
  const {rat,roll,duel,step}=encounter()
  rat.rush=300
  roll(95,z);step()
  assert.equal(duel.ready(),false)
  for(let i=0;i<8;i++)step()
  assert.equal(duel.ready(),expected,'z='+z)
 }
})
test('回避なしの突進は一度だけ14ダメージ',()=>{
 const {rat,p,step}=encounter()
 rat.rush=250;p.x=110
 for(let i=0;i<18;i++)step()
 assert.equal(p.hp,86)
})
