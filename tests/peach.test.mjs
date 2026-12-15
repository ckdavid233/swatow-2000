import test from 'node:test'
import assert from 'node:assert/strict'
import { platePose } from '../src/shared/piaoxiang.js'
import { outline, stamp, body } from '../src/scene/food/peach-mould.js'
import { edits } from '../tools/film/panorama/edit.mjs'
import { stops } from '../tools/film/panorama/sphere.mjs'

test('the plate belongs to the table behind the arcade, well clear of the service counter', () => {
  const [x, y, z, X, Y, Z] = platePose(0, 1.7, 0, 0, 0.964, 0)
  assert.ok(Math.abs(x - 9.07546) < 0.0001)
  assert.ok(Math.abs(z + 80.748) < 0.004)
  assert.ok(x === X && z === Z && y > Y)
  const order = edits.map((e) => e.name)
  assert.deepEqual(order.slice(3, 7), ['piaoxiang', 'peach', 'griddle', 'aixi'])
  assert.equal(stops[3].name, 'kueh')
  for (const v of [stops[3].start, stops[3].end]) {
    assert.ok(Math.hypot(v[0] - x, v[2] - z) < 0.36)
    assert.ok(v[1] - Y > 0.25)
  }
})
test('the wooden mould forms positive relief in the skin, including the seal, rim and hollow channels', () => {
  const [tip, top] = outline(0),
    [heel, bottom] = outline(Math.PI)
  assert.ok(tip > heel && bottom - top > 112 && bottom - top < 136)
  assert.ok(stamp(0.45, 1.08) > 0.53)
  assert.ok(stamp(0, -61) > 0.92 && stamp(-4, -41) < 0.05)
  let high = 0,
    low = 0,
    peak = 0
  for (let j = 0; j < 140; j++)
    for (let k = 0; k <= 40; k++) {
      const a = (j * Math.PI) / 70
      const q = body(a, k / 40, 213, false)
      const hot = body(a, k / 40, 213, true)
      assert.ok(q.y > 2 && q.y < 30)
      assert.ok(hot.y <= q.y + 0.94)
      assert.ok(q.crest >= 0 && q.crest <= 1.0001)
      assert.ok(q.contact >= 0 && q.contact <= 1)
      if (q.crest > 0.78) high++
      if (q.crest < 0.11) low++
      peak = Math.max(q.y, peak)
    }
  assert.ok(peak > 23.2)
  assert.ok(high > 435 && low > 1277)
})
