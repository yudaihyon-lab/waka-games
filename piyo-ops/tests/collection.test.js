import test from 'node:test'
import assert from 'node:assert/strict'
import { wardrobe,hatPool,coinRewards, koCoins, fresh, draw, odds, sets, eligible, vip, retiredCatId, monkeyId, lockedItem, weapons, dragonId } from '../collection.js'

test('duplicates within and across packs cost the full price, without duplicate inventory',()=>{
  const s=fresh()
  s.coins=600
  assert.deepEqual(draw(s,0,5,()=>0), [1,1,1,1,1])
  assert.equal(s.coins,100)
  assert.deepEqual(draw(s,0,1,()=>0),[1])
  assert.equal(s.coins,0)
  assert.deepEqual(s.owned[0],[0,1])
})
test('fixed odds after completion, excluding VIP and default',()=>{
  const s=fresh()
  assert.equal(eligible.length,39)
  s.coins=500
  const rates=sets.map((_,i)=>odds(s,0,i))
  assert.equal(rates[vip],0)
  assert.equal(rates[monkeyId],0)
  assert.equal(rates[0],0)
  assert.equal(sets.length,42)
  assert.ok(Math.abs(rates.reduce((a,b)=>a+b)-100)<1e-6)
  s.owned[0].push(...eligible)
  assert.deepEqual(draw(s,0,5,()=>.99999),Array(5).fill(41))
  assert.deepEqual(sets.map((_,i)=>odds(s,0,i)),rates)
  assert.equal(s.coins,0)
  assert.equal(weapons[dragonId][0],'ブラックドラゴン')
})
test('reject invalid draws, guns and insufficient funds',()=>{
  const s=fresh()
  s.coins=499
  for(const [slot,n] of [[1,1],[0,5],[0,3]]) assert.deepEqual(draw(s,slot,n),[])
  assert.equal(s.coins,499)
})

test('monkey outfit needs independent unlock even on old saves',()=>{
 const s=fresh()
 s.owned[0].push(monkeyId)
 s.vip=true
 assert.equal(lockedItem(s,0,monkeyId),true)
 assert.equal(lockedItem(s,1,monkeyId),false)
 s.vip=false
 s.monkeyVip=true
 assert.equal(lockedItem(s,0,monkeyId),false)
 assert.equal(lockedItem(s,1,vip),true)
 assert.equal(lockedItem(s,0,vip),true)
})

test('one tenth income, including partial coins and bonus milestones',()=>{
 const s=fresh()
 assert.equal(s.coins,50)
 assert.equal(coinRewards.daily,10)
 assert.equal(coinRewards.complete,10)
 assert.equal(koCoins(false,1),1.5)
 assert.equal(koCoins(true,1),3.5)
 assert.equal(koCoins(false,5),11.5)
 assert.equal(koCoins(true,10),13.5)
 s.coins=100.5
 draw(s,0,1)
 assert.equal(s.coins,.5)
})

test('retired kitten grants just the shell once',()=>{
 const data=fresh()
 data.catVip=true
 data.owned[0].push(42)
 data.wear[0]=retiredCatId
 wardrobe(wardrobe(data))
 assert.equal(data.wear[0],vip)
 assert.equal(data.owned[0].includes(42),false)
 assert.equal(data.owned[0].filter(i=>i===vip).length,1)
 assert.equal(lockedItem(data,0,vip),false)
 assert.equal(lockedItem(data,1,vip),true)
 const locked=fresh()
 locked.wear[0]=42
 assert.equal(wardrobe(locked).wear[0],0)
 assert.equal(lockedItem(locked,0,vip),true)
})

test('hat draws preserve old loadouts and consume duplicates without VIP side effects',()=>{
 const data=wardrobe({coins:600,owned:[[0,2],[0]],wear:[2,0]})
 assert.deepEqual(data.wear,[2,0,0])
 assert.equal(lockedItem(data,2,2),false)
 assert.equal(hatPool.length,25)
 assert.ok(Math.abs(hatPool.reduce((n,id)=>n+odds(data,2,id),0)-100)<1e-6)
 assert.deepEqual(draw(data,2,5,()=>.999999),[25,25,25,25,25])
 assert.deepEqual(draw(data,2,1,()=>0),[1])
 assert.equal(data.coins,0)
 assert.deepEqual(data.owned,[[0,2],[0],[0,25,1]])
 data.wear[2]=25
 assert.equal(wardrobe(data).wear[2],25)
})
