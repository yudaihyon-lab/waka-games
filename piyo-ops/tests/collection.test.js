import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, draw, odds } from '../collection.js'
test('draws never repeat, and remaining odds add to 100%', () => {
  const state = fresh()
  state.coins = 3000
  for (const k of [0, 1]) {
    for (const r of [0, 0.5, 0.999999]) {
      const sum = Array.from({ length: 16 }, (_, i) =>
        odds(state, k, i),
      ).reduce((a, b) => a + b)
      assert.ok(Math.abs(sum - 100) < 1e-6)
      assert.equal(draw(state, k, 5, () => r).length, 5)
    }
    assert.equal(new Set(state.owned[k]).size, 16)
    assert.deepEqual(draw(state, k, 1), [])
  }
  assert.equal(state.coins, 0)
})
test('cannot overspend or charge for a partial five-pack', () => {
  const state = fresh()
  draw(state, 1, 1)
  assert.deepEqual(draw(state, 0, 5), [])
  assert.equal(state.coins, 400)
  state.coins = 2000
  for (let i = 0; i < 11; i++) draw(state, 0, 1)
  assert.deepEqual(draw(state, 0, 5), [])
  assert.equal(state.coins, 900)
})
