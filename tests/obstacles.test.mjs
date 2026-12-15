import test from 'node:test'
import assert from 'node:assert/strict'
import { indexObstacles, penetration } from '../src/gameplay/obstacles.js'

test('a facade on the map cannot create an invisible pier in a shop aisle', () => {
  const lookup = indexObstacles({ facings: [[[0, 0, 0], 0, 6, 100, false]], obstacles: [], boxes: [] })
  assert.equal(lookup(-3, -4.043), undefined)
})

test('a rounded visitor slides to a valid point at either edge of an angled counter', () => {
  const yaw = Math.atan2(1, -6),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u, v) => [17 + u * c + v * s, 21.5 + v * c - u * s]
  const lookup = indexObstacles({ obstacles: [], boxes: [[17, 21.5, 0.96, 0.36, yaw, 105]] })
  for (const [i, j] of [
    [0.97, 0.387],
    [-0.93, 0.46],
    [1.05, 0.12],
    [-0.12, 0.35],
    [0.12, -0.38],
  ]) {
    const [x, z] = at(i, j)
    const [o] = lookup(x, z)
    assert.ok(penetration(o, x, z, 0.236))
    const [u, v] = penetration(o, x, z, 0.236, true)
    assert.equal(penetration(o, x + u, z + v, 0.236), null)
  }
  assert.equal(penetration(lookup(17, 21.5)[0], ...at(1.21, 0.41), 0.236), null)
})

test('post clearance is continuous across a spatial hash boundary', () => {
  const lookup = indexObstacles({ obstacles: [[-3.1, 0, 0.18, 102]], boxes: [] })
  for (const [x, z] of [
    [-3.1, 0],
    [-2.96, 0.06],
    [-3.26, -0.04],
  ]) {
    const [post] = lookup(x, z)
    const [dx, dz] = penetration(post, x, z, 0.236, true)
    assert.equal(penetration(post, x + dx, z + dz, 0.236), null)
  }
})
