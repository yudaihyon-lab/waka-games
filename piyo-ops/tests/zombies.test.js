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

import {inventory,drawMachine,upgrade,period} from '../machines.js'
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
 const d=inventory({levels:[1,1],slot:1,map:4,gears:18})
 for(let i=1;i<3;i++){
  assert(upgrade(d))
  assert(period(1,i+1)<period(1,i))
 }
 assert.equal(d.gears,0)
 d.gears=20
 assert(!upgrade(d))
 assert.equal(d.gears,20)
 assert.deepEqual(inventory(JSON.parse(JSON.stringify(d))),d)
})
