import test from 'node:test'
import assert from 'node:assert/strict'
import {config,lineup,findGear,bestKey,record,hurt,maxAmmo} from '../survival.js'
test('bounded waves with a king every fifth wave and extra hard ducks',()=>{
 for(const hard of [false,true]){
  for(let wave=1;wave<100;wave++){
   const spawn=lineup(wave,hard)
   assert.ok(spawn.length<=10)
   assert.equal(spawn.includes('king'),wave%5===0)
   assert.equal(spawn.includes('duck'),hard&&wave%5!==0)
  }
 }
})
test('each gear piece is unique and has a five percent roll',()=>{
 const d=config()
 for(let id=0;id<5;id++){
  assert.equal(findGear(d,id,()=>.05),false)
  assert.equal(findGear(d,id,()=>.049),true)
  assert.equal(findGear(d,id,()=>0),false)
 }
 assert.equal(findGear(d,undefined),false)
 assert.deepEqual(config({...d,equipped:4}).equipped,4)
 assert.equal(config({equipped:4}).equipped,-1)
})
test('records separated by map, difficulty and duration',()=>{
 const d={...config({limit:0}),hard:true,map:2}
 assert.ok(record(d,12,90))
 assert.ok(!record(d,11,95))
 assert.ok(record(d,12,91))
 assert.deepEqual(d.records[bestKey(d)],{wave:12,kills:91})
 for(const change of [{hard:false},{map:1},{limit:3}])assert.ok(!d.records[bestKey({...d,...change})])
})
test('ammo, armour and one revive',()=>{
 assert.equal(maxAmmo(0),40)
 assert.equal(maxAmmo(-1),30)
 assert.equal(hurt(100,20,1,false).hp,85)
 assert.deepEqual(hurt(5,10,4,false),{hp:50,revived:true})
 assert.deepEqual(hurt(5,10,4,true),{hp:0,revived:false})
})

test('mystery mode has four light waves then one giant, including on hard',()=>{
 assert.equal(config({limit:5}).limit,5)
 for(const hard of [false,true]){
  for(let wave=1;wave<5;wave++)assert.deepEqual(lineup(wave,hard,5),Array(wave+1).fill('chick'))
  assert.deepEqual(lineup(5,hard,5),['giant'])
 }
})
