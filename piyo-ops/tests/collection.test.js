import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, draw, odds, sets, eligible, vip } from '../collection.js'
test('non-repeating shell draws exclude VIP and never charge for guns', () => {
  const s = fresh()
  s.coins = 2000
  assert.deepEqual(draw(s, 1, 1), [])
  for (const n of [5, 5, 5, 1]) {
    const sum = sets.reduce((a, _, i) => a + odds(s, 0, i), 0)
    assert.ok(Math.abs(sum - 100) < 1e-6)
    assert.equal(odds(s, 0, vip), 0)
    assert.equal(draw(s, 0, n).length, n)
  }
  assert.equal(new Set(s.owned[0]).size, eligible.length + 1)
  assert.ok(!s.owned[0].includes(vip))
  assert.deepEqual(draw(s, 0, 1), [])
  assert.equal(s.coins, 400)
})
test('reject insufficient funds and partial five packs', () => {
  const s = fresh()
  draw(s, 0, 1)
  assert.deepEqual(draw(s, 0, 5), [])
  s.coins = 2000
  for (let i = 0; i < 11; i++) draw(s, 0, 1)
  assert.deepEqual(draw(s, 0, 5), [])
  assert.equal(s.coins, 900)
})
