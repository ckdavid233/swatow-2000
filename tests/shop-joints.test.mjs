import test from 'node:test'
import assert from 'node:assert/strict'
import { streetPoint } from '../src/shared/arcade-plan.js'
import { solveJoints, jointPlans, roomAt, shopLayout } from '../src/shared/shop-joints.js'
import { selectShop } from '../src/scene/shops/catalogue.js'

const corner = jointPlans.get('arcade-100')

test('both street legs meet on one mitre even across the −π/π angle wrap', () => {
  let count = 0
  for (const profile of jointPlans.values()) {
    const { right, bay } = profile
    if (!right) continue
    count++
    const next = jointPlans.get(right.key)
    assert.equal(next.left.key, bay.key)
    for (const depth of [0, 2.63, 3.5, 4.28, 5.7]) {
      // Project both lines to equal distances along the common wall.
      const da = depth / Math.hypot(1, right.slope)
      const db = depth / Math.hypot(1, next.left.slope)
      const [x, z] = streetPoint(bay, roomAt(profile, 3 - da).max, da)
      const [u, v] = streetPoint(next.bay, roomAt(next, 3 - db).min, db)
      assert.ok(Math.hypot(x - u, z - v) < 1e-6, bay.key + ' to ' + right.key)
    }
  }
  assert.equal(count, 15)
  assert.ok(corner.left.slope > 0.23 && corner.left.slope < 0.24)
  assert.ok(corner.right.slope > 0.26 && corner.right.slope < 0.27)
})

test('unconnected or parallel facades do not create a corner', () => {
  const bay = { key: 'a', x: 0, z: 0, width: 6, angle: 0 }
  assert.equal(solveJoints([bay, { ...bay, key: 'b', x: 6 }]).size, 0)
  assert.equal(solveJoints([bay, { ...bay, key: 'c', x: 19, angle: 0.4 }]).size, 0)
  assert.throws(() => roomAt(corner, -16), RangeError)
})

test('counter, dishes and sign lie between the walls of every corner cafe', () => {
  const found = []
  for (const profile of jointPlans.values()) {
    const { bay } = profile
    if (selectShop(bay, bay.id) !== 5) continue
    found.push(bay.id)
    const { counter, rack, aisle } = shopLayout(profile)
    assert.ok(aisle.width > 0.91, bay.key + ' aisle clearance')
    for (const piece of [counter, rack].filter(Boolean)) {
      for (const sign of [-1, 1]) {
        const { min, max } = roomAt(profile, piece.z + (sign * piece.d) / 2, 0.2)
        assert.ok(piece.x - piece.w / 2 > min && piece.x + piece.w / 2 < max, bay.key)
      }
    }
  }
  assert.deepEqual(found, [28, 52, 76, 100])
  assert.ok(roomAt(corner, -2.5, 0.17).width > 2.8)
  const { counter, aisle } = shopLayout(corner)
  assert.ok(counter.w > 1.8 && aisle.width > 0.96)
  assert.ok(aisle.x < -0.5 && aisle.x > -0.9)
})
