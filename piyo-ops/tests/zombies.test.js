import test from 'node:test'
import assert from 'node:assert/strict'
import {navigation} from '../zombies.js'

test('zombies route around cover and turn when the player moves',()=>{
  const wall=p=>p.x===0&&Math.abs(p.z)<4
  const step=navigation(wall)
  let p={x:-2,z:0}
  for(const target of [{x:2,z:0},{x:-2,z:0}]){
    for(let i=0;i<16&&p!==target;i++){
      const next=step(p,target)
      assert(!wall(next))
      assert(Math.hypot(next.x-p.x,next.z-p.z)<=1)
      p=next
    }
    assert.equal(p,target)
  }
})

import {inventory,drawMachine,upgrade,period,upgradeCost} from '../machines.js'
test('garage draws without duplicates and preserves gear when sold out',()=>{
 const d=inventory(null)
 assert.equal(d.gears,10)
 for(let count=2;count<=6;count++){
  assert(drawMachine(d))
  assert.equal(d.gears,0)
  assert.equal(d.levels.filter(Boolean).length,count)
  assert.equal(d.levels[d.slot],1)
  assert(!drawMachine(d))
  d.gears+=10
 }
 assert(!drawMachine(d))
 assert.equal(d.gears,10)
})
test('level cap, saved loadout, and cooldown reduction',()=>{
 const d=inventory({levels:[1,1],slot:1,map:4,gears:1162})
 for(let i=1;i<26;i++){
  assert(upgrade(d))
  for(let id=0;id<11;id++) assert(period(id,i+1)<period(id,i))
  assert.equal(inventory(d).levels[1],i+1)
 }
 assert.equal(d.gears,0)
 d.gears=100
 assert(!upgrade(d))
 assert.equal(d.gears,100)
 assert.deepEqual(inventory(JSON.parse(JSON.stringify(d))),d)
})

test('legacy levels stay 1–3 and expanded levels including max are untouched',()=>{
 const d=inventory({levels:[1,2,3],slot:1,gears:11})
 assert.deepEqual(d.levels.slice(0,4),[1,2,3,0])
 assert.equal(period(1,d.levels[1]),3.92)
 assert.equal(period(2,d.levels[2]),3.26)
 assert.equal(upgrade(d),false)
 assert.equal(d.gears,11)
 const expanded=inventory({levelVersion:2,levels:[26,25,21,11,3,2,1,0]})
 assert.deepEqual(expanded.levels.slice(0,8),[26,25,21,11,3,2,1,0])
 assert.deepEqual(inventory(d),d)
})

test('early prices stay flat against the old curve and late upgrades get steeper',()=>{
 for(let i=1;i<=13;i++)assert.equal(upgradeCost(i),10+2*(i-1))
 for(let i=14;i<=25;i++)assert.equal(upgradeCost(i)-upgradeCost(i-1),6)
 const d=inventory({levelVersion:2,levels:[25],gears:105})
 assert.equal(upgrade(d),false)
 assert.equal(d.gears,105)
 d.gears++
 assert.equal(upgrade(d),true)
 assert.equal(d.gears,0)
 assert.equal(d.levels[0],26)
})
