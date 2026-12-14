import { test } from 'node:test'
import assert from 'node:assert/strict'
import { serveAt, startMeal, serveMeal, clearDining, sitting, leaveTable } from '../src/gameplay/dining.js'
import { stallPose } from '../src/shared/food-streets.js'

test('A couple of chopsticks lift the meal and dip only the chive cake', () => {
  let high = serveAt('tasteNoodles', 2.52)
  assert.ok(high.pickup > 0.95 && high.reach === 1 && high.pinch === 0)
  let dip = serveAt('tasteCake', 2.52)
  assert.ok(dip.pinch < 0.2 && dip.dunk > 0.991 && dip.pickup === 0)
  for (let k of ['tasteCake', 'tasteNoodles']) {
    let end = serveAt(k, 4.5)
    assert.equal(end.reach, 0)
    assert.ok(Object.values(end).every((v) => v === 0))
  }
})
test('Sitting never changes body coordinates and walking cancels it', () => {
  let [x, y, z] = stallPose('aixi', 2.186, 1.795, -0.513, 2.239, 1.022, -1.362)
  let player = { x, y, z, yaw: 1.235, pitch: -0.681, fov: 53 }
  let initial = { ...player },
    eye = { ...player },
    config = {}
  clearDining(config)
  startMeal('tasteNoodles', 1.07, player)
  serveMeal(3.59, player, eye, config, false, 1.69)
  assert.ok(eye.y < player.y && config.pickup > 0.951)
  assert.deepEqual(player, initial)
  serveMeal(3.61, player, eye, config, true, 1.69)
  serveMeal(4.17, player, eye, config, true, 1.69)
  assert.equal(sitting.code, '')
  assert.equal(config.pickup, 0)
})
