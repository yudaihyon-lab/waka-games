const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const source=fs.readFileSync(require.resolve('../../play/saiha/companion.js'),'utf8')
async function party(selected){
 const p={x:300,z:400,hp:82,maxHp:100,hitAt:-1}
 const env={
  p, $:()=>({}), area:25,scene:'walk',trial:false,paused:false,commission:{accepted:true},
  Image:class{decode(){}},RojiDirectionsV9:{rig:()=>true},RojiAttack:{rig:()=>true},
  faceDir:6,valid:()=>true,field:{scale:.32},t:1,fan:{},special:null,
  resetInput(){},crescent:{cancel(){}},rakshaMap:{has:()=>false},westTalk:{update(){}},
  cistern:{moving:false},battleRoom:()=>false,monsters:[],keys:new Set(),input:{},stick:null,cycle:0,
  ctrl:{playerInput:()=>({x:1,z:0,v:255})},footstep(){},worldActorScale:()=>.32,
  interior:{vault:{move(a,dx,dz){a.x+=dx;a.z+=dz*.55}}}
 }
 const c=vm.runInNewContext(source+'\ncompanion',env)
 await c.prepare()
 c.restore(67,selected)
 c.update(0)
 return {c,p,env}
}
test('旧しおりはサイハ。交代後はロジを追い、HPと位置を交換しない',async()=>{
 const {c,p}=await party()
 assert.equal(c.point,p)
 const x=c.roji.x
 c.swap()
 assert.equal(c.point,c.roji)
 assert.equal(c.point.x,x)
 for(let i=0;i<50;i++)c.update(.04)
 assert.ok(p.x>300)
 assert.ok(Math.abs(c.point.x-p.x-120)<.01)
 assert.deepEqual([p.hp,c.roji.hp],[82,67])
})
test('ロジで再開した地点と戦闘終了、次のマップで先頭を維持',async()=>{
 const {c,p,env}=await party('roji')
 assert.equal(c.point.x,300)
 env.battleRoom=()=>true
 c.update(.03)
 assert.equal(c.key,'roji')
 c.leave()
 env.area=11;p.x=900;c.update(0)
 assert.equal(c.point.x,900)
 assert.equal(c.point,c.roji)
 c.swap()
 assert.equal(c.key,'saiha')
})
test('ワールドマップでは移動カーソルとHPの所有者を区別',async()=>{
 const {c,p,env}=await party('roji')
 let changed=0
 env.rakshaMap={has:()=>true,reverse(){changed++}}
 c.leave()
 assert.equal(c.point,p)
 assert.equal(c.actor.hp,67)
 c.swap()
 assert.equal(changed,1)
 assert.equal(c.actor.hp,82)
})

test('サイハの演技は一時的。事務所の固定映像と通常の移動では先頭を変更しない',async()=>{
 const {c,p,env}=await party('roji')
 for(const scene of ['bridge','peer','coat','passing','reunion','port','breadRide','sluiceTalk']){
  env.scene=scene;c.stage(scene)
  assert.equal(c.actor,p)
  assert.equal(c.active,false)
  env.scene='walk';c.stage('walk')
  assert.equal(c.actor,c.roji)
 }
 for(const scene of ['fadeOut','loadingArea','fadeIn','office','commission']){
  env.scene=scene;c.stage(scene)
  assert.equal(c.key,'roji')
  assert.equal(c.available,false)
 }
})
