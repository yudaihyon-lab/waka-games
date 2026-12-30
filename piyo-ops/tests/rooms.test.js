import { Hub, sizes } from '../rooms.js'
import test from 'node:test'
import assert from 'node:assert/strict'
function game(n = 2) {
  const h = new Hub(),
    last = {}
  function input(id, msg, at) {
    h.input(id, { ...msg, life: h.clients.get(id).life }, at)
  }
  for (let i = 1; i <= n; i++) {
    h.add(i, (m) => (last[i] = m), 0)
    input(i, { type: 'move', xyz: [-2, 0, -3], yaw: 0 }, 1000)
    if (i === 1) input(i, { type: 'size', size: n }, 1100)
  }
  h.tick(1300)
  return { h, last, input }
}
for (const n of sizes)
  test(n + ' players transfer together after ten seconds', () => {
    const { h, last } = game(n)
    h.tick(11299)
    assert.equal(last[1].match, 0)
    h.tick(11300)
    assert.equal(last[n].players.length, n)
    assert.equal(last[1].match, 1)
    assert.equal(last[1].left, 180)
    assert.equal(h.rooms[1].ids.length, 0)
  })
test('exit cancels timer, next room runs independently', () => {
  const { h, input, last } = game()
  input(2, { type: 'move', xyz: [3, 0, -3], yaw: 0 }, 2000)
  input(2, { type: 'size', size: 2 }, 2010)
  h.tick(11300)
  assert.equal(last[1].rooms[1].seconds, 0)
  assert.equal(last[2].rooms[2].limit, 2)
  h.drop(1)
  assert.equal(h.rooms[1].limit, 0)
})
test('knockout, spectate, respawn, final score, return', () => {
  const { h, input, last } = game()
  h.tick(11300)
  for (let j = 0; j < 4; j++)
    input(1, { type: 'fire', dir: [0, 0, -1] }, 13000 + j * 110)
  h.tick(13330)
  const a = h.clients.get(1),
    b = h.clients.get(2)
  assert.equal(a.kills, 1)
  assert.equal(b.hp, 0)
  assert.equal(last[2].players[1].killer, 1)
  assert.equal(last[2].players[1].wait, 5)
  input(2, { type: 'fire', dir: [0, 0, 1] }, 15000)
  assert.equal(a.hp, 100)
  h.tick(18329)
  assert.equal(b.hp, 0)
  h.tick(18330)
  assert.equal(b.hp, 100)
  assert.equal(b.life, 3)
  a.kills = 4
  b.kills = 4
  for (let t = 19000; t < 192000; t += 1000) {
    for (const p of [a, b]) input(p.id, { type: 'move', xyz: p.xyz, yaw: 0 }, t)
    h.tick(t)
  }
  assert.equal(last[1].left, 1)
  h.tick(191300)
  assert.match(last[1].result, /1位.*4 KO\n1位.*4 KO/)
  h.tick(198800)
  assert.equal(last[2].match, 0)
})
test('hit markers are only sent on confirmed hits and distinguish the knockout', () => {
  const { h, input, last } = game()
  h.tick(11300)
  input(1, { type: 'fire', dir: [0, 0, -1] }, 11500)
  assert.equal(last[1].type, 'world')
  for (let i = 0; i < 4; i++) {
    input(1, { type: 'fire', dir: [0, 0, -1] }, 13000 + i * 110)
    assert.deepEqual(last[1], { type: 'hit', ko: i === 3 })
  }
})
test('cosmetics propagate to other clients and survive transfer, rejecting invalid IDs', () => {
  const { h, input, last } = game()
  const move = { type: 'move', xyz: [-2, 0, -3], yaw: 0 }
  input(1, { ...move, wear: [41, 18] }, 1500)
  h.tick(1600)
  assert.deepEqual(last[2].players[0].wear, [41, 18])
  input(1, { ...move, wear: [16, 19] }, 2000)
  input(1, { ...move, wear: [42, 0] }, 2150)
  input(1, { ...move, wear: [900, 'abc'] }, 2300)
  h.tick(11300)
  assert.deepEqual(last[2].players[0].wear, [41, 18])
})
test('knife only hits in front and in range, respects cover, cooldown and KO effect', () => {
  const { h, input } = game()
  h.tick(11300)
  const a = h.clients.get(1),
    b = h.clients.get(2)
  const strike = (t) => input(1, { type: 'slash' }, t)
  a.wear = [16, 18]
  strike(13000)
  assert.equal(b.hp, 100)
  b.xyz = [0, 0, 10]
  strike(13600)
  assert.equal(b.hp, 100)
  a.xyz = [-4, 0, 3.1]
  b.xyz = [-4, 0, 0.9]
  strike(14200)
  assert.equal(b.hp, 100)
  a.xyz = [0, 0, 3]
  b.xyz = [0, 0, 1]
  strike(14800)
  strike(14900)
  assert.equal(b.hp, 50)
  strike(15300)
  assert.equal(b.hp, 0)
  assert.equal(a.kills, 1)
  assert.equal(b.knockoutKit, 18)
})
