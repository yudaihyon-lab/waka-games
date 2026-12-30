import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.module.min.js'
import {support} from '../machines.js'

function demo(slot){
 const scene=new T.Scene(),V=T.Vector3
 const node=(parent,x=0,y=0,z=0,obj=new T.Group())=>{
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
 }
 const enemies=[1,2,3,4,5].map(x=>({position:new V(x,1,0),hp:3}))
 let hp=42
 const shape=(parent,material,x,y,z)=>node(parent,x,y,z)
 const machine=support({T,scene,node,cube:shape,egg:shape,tube:(p,x,y,z)=>node(p,x,y,z),barrier:(_,__,d)=>d,
  blocked:()=>false,enemies,sound:()=>{},heal:n=>hp+=n,damageEnemy:(e,d)=>e.hp-=d})
 const reset=()=>machine.reset({slot,levels:Array(11).fill(1)})
 reset()
 let t=0
 function advance(steps){
  for(let i=0;i<steps;i++)machine.tick(.05,new V(0,1,0),0,t+=.05,hp)
  return {life:hp,hits:enemies.map(e=>3-e.hp)}
 }
 return {enemies,advance,reset}
}

test('beam, grenade and lightning hit one, a delayed group, and up to four',()=>{
 assert.deepEqual(demo(0).advance(20).hits,[1,0,0,0,0])
 const g=demo(1)
 assert.deepEqual(g.advance(20).hits,[0,0,0,0,0])
 assert.deepEqual(g.advance(15).hits,[2,2,2,2,2])
 assert.deepEqual(demo(2).advance(20).hits,[1,1,1,1,0])
})
test('freeze, healing and gravity affect their intended targets',()=>{
 const f=demo(3)
 assert(f.advance(20).hits.every(n=>n===1))
 assert(f.enemies.every(e=>e.chill===2.6))
 assert.equal(demo(4).advance(20).life,60)
 const h=demo(5)
 h.advance(30)
 assert(h.enemies[4].position.x<5)
 assert(h.advance(18).hits.every(n=>n===2))
})
test('replaying before impact discards the old grenade',()=>{
 const g=demo(1)
 g.advance(24);g.reset()
 assert(g.advance(15).hits.every(n=>!n))
})

import {rebalance,duckDrop,drawMachine,inventory,upgrade} from '../machines.js'
test('duck rolls per kill at 3%, with no extra reward on a miss',()=>{
 const d=inventory({levels:[1,0,0,0,0,0,2],slot:6})
 const before=structuredClone(d)
 assert.equal(duckDrop(d,()=>0.03),null)
 assert.deepEqual(d,before)
 assert.equal(duckDrop(d,()=>0.02999),7)
 assert.equal(d.levels[6],2)
 assert.equal(d.levels[7],1)
 assert.equal(d.gears,before.gears)
})
test('old saves retain items and cannot draw hard rewards from the normal pool',()=>{
 const d=inventory({levels:[3,2,1,1,1,1],map:4,slot:1,gears:40})
 assert.equal(d.hard,false)
 assert.equal(d.levels.length,11)
 assert.deepEqual(d.levels.slice(0,3),[3,2,1])
 assert(!drawMachine(d))
 for(let i=6;i<11;i++)assert.equal(duckDrop(d,()=>0),i)
 assert.equal(d.slot,1)
 assert.equal(duckDrop(d),-1)
 assert.equal(d.gears,45)
 d.hard=true;d.slot=10
 assert(upgrade(d))
 assert.deepEqual(inventory(JSON.parse(JSON.stringify(d))),d)
})
test('elite machines hit multiple targets, heal, chill and apply delayed damage',()=>{
 assert.deepEqual(demo(6).advance(20).hits,[2,2,0,0,0])
 const missiles=demo(7)
 assert.deepEqual(missiles.advance(20).hits,[0,0,0,0,0])
 assert.deepEqual(missiles.advance(15).hits,[2,2,2,0,0])
 assert.deepEqual(demo(8).advance(20),{hits:[2,2,2,0,0],life:60})
 const storm=demo(9)
 assert(storm.advance(20).hits.every(n=>n===3))
 assert(storm.enemies.every(e=>e.chill===3))
 assert(demo(10).advance(35).hits.every(n=>n===5))
})

test('hard completion bonus uses the same 3% roll, normal unchanged',()=>{
 const d=inventory({levels:Array(11).fill(1),gears:0,hard:true})
 assert.equal(duckDrop(d,()=>.03),null)
 assert.equal(d.gears,0)
 assert.equal(duckDrop(d,()=>.029),-1)
 assert.equal(d.gears,5)
 d.hard=false
 assert.equal(duckDrop(d,()=>.99),-1)
 assert.equal(d.gears,10)
})

test('refund exactly one full upgrade across all levels and only once',()=>{
 for(const raw of [{levels:[3,2,0,1]}, {levelVersion:2,levels:[26,18,0,1]}]){
  const d=inventory({...raw,gears:50,slot:1})
  assert.equal(rebalance(d),1162)
  assert.deepEqual(d.levels.slice(0,4),[1,1,0,1])
  assert.equal(d.slot,1)
  assert.equal(d.gears,1212)
  d.levels[1]=26
  const saved=inventory(JSON.parse(JSON.stringify(d)))
  assert.equal(rebalance(saved),0)
  assert.deepEqual(saved,d)
 }
 for(const raw of [null,{levels:[1,1,0]}]){
  const d=inventory(raw)
  assert.equal(rebalance(d),0)
  d.levels[0]=2
  assert.equal(rebalance(inventory(d)),0)
 }
})
