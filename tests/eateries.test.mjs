import { test } from 'node:test'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { drainAt, flipAt, useStove, runStoves, resetStoves } from '../src/gameplay/cooking.js'
import { EATERIES, eateryZone, foodPoint, atTable } from '../src/shared/food-streets.js'
import { campusAt, visitPlace, passage, localPlace } from '../src/shared/geography.js'

test('The Guoping and Shangping blocks remain independent of the postal hall', () => {
  for (const [key, box] of Object.entries(EATERIES))
    for (const u of [box.range[0], 0, box.range[1]])
      for (const v of [-box.depth, 0, box.streetWidth]) {
        const [x, , z] = foodPoint(key, u, 0, v)
        assert.deepEqual([x, z], passage(key, u, v))
        assert.equal(campusAt(x, z), key)
        assert.equal(visitPlace(x, z), key)
        const [a, b] = localPlace(key, x, z)
        assert.ok(Math.hypot(a - u, b - v) < 1e-7)
      }
  assert.equal(eateryZone(...passage('post', 0, -16)), null)
})
test('The drying basket settles, and a toss lands before another can start', () => {
  const config = {}
  resetStoves(config)
  assert.equal(useStove('skimmer', 0), true)
  assert.equal(useStove('skimmer', 0.8), false)
  assert.equal(useStove('griddle', 0), true)
  assert.equal(useStove('griddle', 1.1), false)
  runStoves(0.533, config)
  assert.ok(config.pan > 0.42 && config.pan < 0.59 && config.noodles > 0.53 && config.drain > 0.95)
  runStoves(2.8, config)
  assert.equal(config.noodles, 0)
  assert.equal(config.drain, 0)
  assert.equal(config.pan, 1)
  resetStoves(config)
  assert.deepEqual(config, { pan: 0, cook: 0, noodles: 0, drain: 0 })
  assert.deepEqual(flipAt(2), { pan: 1, cook: 0 })
  assert.deepEqual(drainAt(2.6), { noodles: 0, drain: 0 })
})

test('the bowl, tin plate and condiment surfaces use the same local frames as the camera', async () => {
  const result = await build({
    entryPoints: ['src/render/shaders.js'],
    bundle: true,
    write: false,
    loader: { '.wgsl': 'text' },
    format: 'esm',
  })
  const module = Buffer.from(result.outputFiles[0].contents).toString('base64')
  const { shaders } = await import('data:text/javascript;base64,' + module)
  const coords = (values) => values.map((x) => x.toFixed(8)).join(',')
  for (const eatery of ['aixi', 'shangping']) {
    const table = atTable(eatery, 0, 0, 0, 1, 0, 0)
    const origin = table.slice(0, 3)
    const right = origin.map((v, i) => table[i + 3] - v)
    assert.ok(shaders.world.includes(coords(origin)), eatery)
    assert.ok(shaders.world.includes(coords(right)), eatery)
  }
  const stock = atTable('aixi', 0.099, 0.0983 * 0.735 - 0.0146, -0.085, 0, 0, 0).slice(0, 3)
  assert.ok(shaders.light.includes(coords(stock)))
  for (const shader of Object.values(shaders)) {
    assert.doesNotMatch(shader, /\/\* [A-Z_]+ \*\//)
  }
})
