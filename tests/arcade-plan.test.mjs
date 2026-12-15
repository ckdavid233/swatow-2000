import test from 'node:test'
import assert from 'node:assert/strict'
import { arcadePlan, streetPoint, WALK_DEPTH } from '../src/shared/arcade-plan.js'

test('all colonnade bays have stable unique keys and finite spans', () => {
  assert.equal(arcadePlan.length, 130)
  assert.equal(new Set(arcadePlan.map((bay) => bay.key)).size, arcadePlan.length)
  for (const bay of arcadePlan) {
    assert.ok(bay.width > 3 && bay.width < 11, bay.key)
    assert.ok([2, 3].includes(bay.floors))
    assert.ok([0, 1, 2, 3].includes(bay.style))
    const [x, z] = streetPoint(bay, 0, WALK_DEPTH)
    assert.ok(Math.abs(Math.hypot(x - bay.x, z - bay.z) - 3) < 1e-8)
  }
})

test('the clock, arcade and corner views share the original street-side origins', () => {
  const corner = arcadePlan.find((bay) => bay.key === 'arcade-100')
  assert.deepEqual([corner.x, corner.z], [17, 21.5])
  assert.ok(Math.abs(corner.angle - Math.atan2(1, -6)) < 1e-9)
  const food = arcadePlan.find((bay) => bay.key === 'arcade-41')
  assert.ok(Math.hypot(food.x - 3.12, food.z + 79.25) < 1e-7)
  const home = arcadePlan.find((bay) => bay.key === 'arcade-76')
  assert.ok(Math.hypot(home.x - 23.5, home.z + 2.25) < 1e-7)
  assert.ok(Math.abs(home.angle + 1.750649826587375) < 1e-9)
  assert.ok(arcadePlan[8].x < arcadePlan[9].x)
  assert.ok(arcadePlan[8].z > arcadePlan[9].z)
})
