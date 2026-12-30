const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
test('縁結は壁と射程を守り、雑魚だけを引き、ボスを含め一度だけ攻撃する',()=>{
 const rat={x:400,z:0,hp:60,kind:'rat'},boss={x:280,z:0,hp:200,kind:'mushikui'}
 const hits=[]
 const env={monsters:[rat,boss,{...rat,x:540},{...rat,x:-100}],companion:{clear:(a,b)=>b.x>=0},
  Growth:{skillPower:()=>20},profile:{},t:0,contacts:[],sample(){},shake:0,
  sat:x=>Math.max(0,Math.min(1,x)),mix:(a,b,u)=>a+(b-a)*u,starStrike:(...args)=>hits.push(args)}
 const en=vm.runInNewContext(fs.readFileSync(require.resolve('../../play/saiha/en.js'),'utf8')+'\nEn',env)
 const m=en.plan({x:0,z:0})
 assert.equal(m.links.length,2)
 m.at=0
 for(const time of [.17,.3,.49,.6,.83]){env.t=time;en.update(m)}
 assert.equal(hits.length,1)
 assert.equal(hits[0][2].length,2)
 assert.equal(hits[0][3],33)
 assert.equal(boss.x,280)
 assert.ok(rat.x<200)
 assert.equal(en.plan({x:2000,z:0}),null)
})
