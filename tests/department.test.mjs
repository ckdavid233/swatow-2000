import test from 'node:test'
import assert from 'node:assert/strict'
import { STORE, LIFT, STAIR, fromHall, toHall, stairTread } from '../src/shared/department.js'
import { storeClearance, departmentHeight, inCar, pressButton, tickLift } from '../src/gameplay/department.js'
import { nearbyLights } from '../src/render/light-grid.js'
import { winding } from '../src/gameplay/counter-toys.js'
import { sites, siteShader } from '../src/render/probe-sites.js'

const near = (a, b, tolerance = 0.0001) => assert.ok(Math.abs(a - b) < tolerance, a + ' != ' + b)
function point(u, v, deck = 0) {
  const [x, , z] = fromHall(u, 0, v)
  return { x, z, deck }
}
test('both flights meet at the mirror landing without a drop', () => {
  for (let s of [-1, 1]) {
    let u = STAIR.x + s,
      V = STAIR.foot - 0.01
    let y = stairTread(u, V),
      k = STAIR.rise / STAIR.steps
    near(y, s > 0 ? STORE.level2 : STORE.level1 + k)
    for (let n = 1; n <= 13; n++) {
      let h = stairTread(u, V - n * STAIR.tread)
      assert.ok(Math.abs(y - h) <= k + 0.0001)
      y = h
    }
    near(y, STAIR.high)
  }
  const p = point(4.23, -15.069)
  near(departmentHeight(p.x, p.z, p, {}), STAIR.high)
  for (let [u, v] of [
    [4.96, -15.358],
    [12.2, -17.025],
    [-0.731, -6.444],
  ]) {
    let p = point(u, v),
      [x, z] = toHall(p.x, p.z)
    near(u, x)
    near(v, z)
  }
})
test('the landing sill only opens on the floor holding the car', () => {
  const p = point(LIFT.x, LIFT.front),
    graphics = { liftHeight: 0 }
  const door = (deck) => storeClearance(p.x, p.z, deck, graphics, 7)
  assert.ok(door(0) < 0.2)
  graphics.liftBottom = 1
  assert.ok(door(0) > 0.48)
  assert.equal(door(1), 0)
  graphics.liftHeight = 0.53
  assert.equal(door(0), 0)
  assert.equal(door(1), 0)
  const rail = point(STAIR.x, STAIR.foot - 2)
  for (let j of [0, 1]) assert.equal(storeClearance(rail.x, rail.z, j, graphics, 7), 0)
  const voidSpot = point(-0.731, -8)
  assert.equal(storeClearance(voidSpot.x, voidSpot.z, 1, graphics, 7), 0)
})
test('request and ride work without allowing both sets of doors to open', () => {
  const graphics = { liftHeight: 0, liftTop: 0, liftBottom: 0 }
  const state = { phase: 'rest', source: 0, target: 0, t: 0, wait: 0, door: 0, ride: false }
  const visitor = point(LIFT.x, LIFT.front + 2.4)
  const sounds = []
  const request = () => pressButton(visitor, graphics, (event) => sounds.push(event), state)
  const advance = () => {
    for (let k = 0; k < 458; k++) {
      tickLift(1 / 75, visitor, graphics, (event) => sounds.push(event), state)
      const { liftBottom: a, liftTop: b, liftHeight: h } = graphics
      if (a > 0) assert.equal(h, 0)
      if (b > 0) assert.equal(h, 1)
      assert.equal(a * b, 0)
      if (h > 0.01 && h < 0.99)
        near(departmentHeight(visitor.x, visitor.z, visitor, graphics), STORE.level1 + LIFT.travel * h)
    }
  }
  assert.ok(request())
  assert.equal(request(), false)
  advance()
  assert.equal(graphics.liftBottom, 1)
  Object.assign(visitor, point(LIFT.x, LIFT.front - 1.28))
  assert.ok(inCar(visitor))
  for (let floor of [1, 0]) {
    assert.ok(request())
    assert.equal(state.ride, true)
    advance()
    assert.equal(visitor.deck, floor)
    near(departmentHeight(visitor.x, visitor.z, visitor, graphics), floor ? STORE.level2 : STORE.level1)
    assert.equal(state.phase, 'rest')
  }
  assert.equal(sounds.filter((e) => e === 'arrival').length, 3)
})
test('clockwork returns to its start with a finite settling time', () => {
  near(winding(-1), 0)
  near(winding(0), 0)
  near(winding(9), 2 * Math.PI)
  let previous = 0
  for (let i = 0; i < 220; i++) {
    const turn = winding(i / 30)
    assert.ok(turn >= previous)
    previous = turn
  }
})
test('two storeys select different bulbs above the same ground position', () => {
  const [x, z] = [-25.875, 30.375]
  const grid = nearbyLights([
    [[x, 1.91, z], [], 2, 4],
    [[x, 6.21, z], [], 2, 4],
  ])
  const k = ((z / 2.25 + 59.5) * 144 + (x / 2.25 + 47.5)) * 12
  assert.equal(grid[k], 1)
  assert.equal(grid[k + grid.length / 2], 2)
  assert.ok(sites.length <= Math.floor(256 / 6))
  assert.ok(siteShader().includes('probeLast=' + (sites.length - 1)))
})
