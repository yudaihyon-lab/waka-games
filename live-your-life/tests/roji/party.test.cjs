const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')

async function fight(){
 const hits=[]
 const world={
  Image:class {async decode(){}},$:()=>({}),RojiDirectionsV9:{rig:()=>()=>{}},
  Path2D:class {},PaperBones:{},area:10,scene:'walk',t:0,trial:false,faceDir:2,poseId:0,
  commission:{accepted:true},field:{scale:.32},p:{x:1100,z:650,hp:100},
  enemy:{x:900,z:650,hp:200,alerted:true},valid:()=>true,
  mix:(x,y,u)=>x+(y-x)*u,shake:0,sample(){},atk:()=>28,
  battleRoom:()=>true,westTalk:{update(){}},crescent:{lift:()=>0},
  damage(e,n,heavy,skill,ally){hits.push([n,heavy,ally]);e.hp-=n}
 }
 const src=file=>readFileSync(join(__dirname,file),'utf8')
 vm.runInNewContext(src('attack.js')+'\n'+src('../../../play/saiha/companion.js')+'\nthis.party=companion',world)
 await world.party.prepare()
 function advance(n){
  for(let i=0;i<n;i++){world.t+=1/30;world.party.update(1/30)}
 }
 return {world,hits,advance}
}
test('ロジの三連撃は各段一度だけ。停止中は打点が進まない',async()=>{
 const {world,advance,hits}=await fight()
 advance(60)
 for(let i=0;i<90;i++)world.party.update(1/30)
 assert.equal(hits.length,0)
 advance(94)
 assert.deepEqual(hits,[[9,false,true],[11,false,true],[17,true,true]])
})
test('初段後の離脱、遮蔽、撃破で残りの攻撃が当たらない',async()=>{
 for(const change of [w=>w.enemy.x=1500,w=>w.valid=()=>false,w=>w.enemy.hp=0]){
  const {world,advance,hits}=await fight()
  advance(78)
  assert.equal(hits.length,1)
  change(world);advance(83)
  assert.equal(hits.length,1)
 }
})
test('加入前と非戦闘時に攻撃しない',async()=>{
 const {world,advance,hits}=await fight()
 world.commission.accepted=false;advance(180)
 assert.equal(world.party.depth,null)
 world.commission.accepted=true;world.enemy.alerted=false;advance(180)
 assert.equal(hits.length,0)
})
