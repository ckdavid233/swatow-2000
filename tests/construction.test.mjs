import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { setup } from '../src/shared/construction.js'
import { findTableLights } from '../src/shared/table-lights.js'
import { readPlan } from '../src/render/assembly/registry.js'
import { score } from '../src/render/assembly/rules.js'
import { asUnit, unitName } from '../src/scene/core/units.js'

function fixture() {
  const raw = [
    [0, 1.001, 0, 0.1, 0.01, 0.1, 4, 0],
    [0, 0.997, 0, 0.02, 0.02, 0.01, 3, 1],
    [6, 2, 3, 2, 1, 0.1, 5, 2],
  ]
  const book = [
    [403, 'kitchen', 'rice-peach', 'steamed'],
    [403, 'kitchen', 'sticky', 'steamed'],
    [105, 'shops', 'metal', ''],
  ]
  const text = new TextEncoder().encode(JSON.stringify(book))
  const u = new Uint8Array(16 + 32 * raw.length + text.length)
  new Uint32Array(u.buffer, 0, 4).set([0x31575453, 12, raw.length, text.length])
  new Float32Array(u.buffer, 16, 8 * raw.length).set(raw.flat())
  u.set(text, 16 + 32 * raw.length)
  return u
}
test('semantic labels nest, return values and survive an exception without leaking', () => {
  assert.equal(unitName(), '')
  const result = asUnit('room', () => {
    assert.throws(() =>
      asUnit('plate', () => {
        throw Error('simulated failure')
      }),
    )
    assert.equal(unitName(), 'room')
    return 42
  })
  assert.equal(result, 42)
  assert.equal(unitName(), '')
})
test('range descriptors cover the original vertex order, not the draw order', () => {
  const p = readPlan(fixture(), 12)
  assert.equal(p.n, 3)
  assert.deepEqual([...p.map.slice(0, 12)], [12, 12, 12, 12, 20, 20, 20, 28, 28, 28, 28, 28])
  const motion = score(p, setup.peach)
  assert.deepEqual(motion.slice(0, 8), motion.slice(8, 16), 'skin and filling must travel as one')
  assert.ok(motion[3] > 0 && motion[19] < 0)
})
test('reject a truncated, overlapping, mislabelled or stale cue table', () => {
  const data = fixture()
  assert.throws(() => readPlan(data.subarray(0, -1), 12))
  assert.throws(() => readPlan(data, 13))
  for (const [slot, n] of [
    [6, 0],
    [6, 7],
    [7, 999],
    [0, NaN],
    [6, 2],
  ]) {
    const q = fixture()
    new Float32Array(q.buffer, 16, 24)[slot] = n
    assert.throws(() => readPlan(q, 12))
  }
})
const file = 'build/compiled/scaffold.gz'
test(
  'every baked part can finish in its shot and the working lights cover each macro',
  { skip: !existsSync(file) },
  () => {
    const world = JSON.parse(readFileSync('build/compiled/world.json'))
    const p = readPlan(gunzipSync(readFileSync(file)), world.vertices)
    for (const label of [
      'post-card',
      'plate',
      'steamed',
      'slice',
      'pocket',
      'liner',
      'fish-near',
      'hall-fish',
      'table-mooncake',
      'shop-sign',
    ])
      assert.ok(p.units.has(label), label)
    for (const k of Object.values(setup)) {
      const table = score(p, k)
      for (let i = 0; i < table.length; i += 8) {
        if (
          !Number.isFinite(
            table[i] +
              table[i + 1] +
              table[i + 2] +
              table[i + 3] +
              table[i + 4] +
              table[i + 5] +
              table[i + 6] +
              table[i + 7],
          ) ||
          !(table[i + 4] > 0) ||
          table[i + 3] + table[i + 4] > 0.9661
        )
          assert.fail('Unfinished sequence ' + k + ' at ' + i / 8)
      }
    }
    for (const k of [setup.stamp, setup.peach, setup.griddle]) {
      const { lights } = findTableLights(k, world.bulbs)
      assert.equal(lights.length, 2)
      assert.notEqual(lights[0].slot, lights[1].slot)
    }
  },
)
