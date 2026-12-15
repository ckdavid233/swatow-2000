import assert from 'node:assert/strict'
import test from 'node:test'
import { compose, locate, edits, count, duration, fps } from '../tools/film/shower/edit.mjs'
import { travel } from '../tools/film/shower/motion.mjs'
import { exposure } from '../tools/film/lens.mjs'
import { setup } from '../src/shared/construction.js'

test('the extended edition has 7,200 native exposures per gate and one camera per instant', () => {
  assert.equal(duration, 120)
  assert.equal(count, 7200)
  assert.equal(fps, 60)
  assert.throws(() => locate(count))
  assert.throws(() => locate(-1))
  const assembly = new Set()
  let prev = 0
  for (const shot of edits) {
    assert.equal(shot.inPoint, prev)
    assert.ok(shot.hold >= 0.8 && shot.angle < 60)
    const finish = shot.end - 1
    if (shot.construction > 0) {
      assembly.add(shot.name)
      assert.ok((shot.end - shot.inPoint) / fps - shot.construction > 2.7)
      const start = compose(shot, shot.inPoint)
      assert.equal(start.values.cityPrint, setup[shot.name])
      assert.ok(start.values.grow > 0 && start.values.grow < 0.001)
      const frame = compose(shot, finish)
      assert.equal(frame.values.grow, 0)
      assert.equal(frame.values.tone, 0)
    }
    for (const portrait of [false, true]) {
      const last = compose(shot, finish, portrait)
      const pause = compose(shot, finish - 42, portrait)
      assert.deepEqual(last.pose, pause.pose, shot.name)
      assert.ok(pause.clock < last.clock)
      for (const i of [shot.inPoint, finish]) {
        const view = (s, q) => compose(s, q, portrait)
        const negative = exposure(i, 1080, 8, shot, view, portrait ? 9 / 16 : 16 / 9)
        const head = view(shot, i)
        for (const ray of negative.samples) {
          assert.ok(ray.clock >= compose(shot, shot.inPoint).clock && ray.clock <= last.clock)
          assert.ok(Math.abs(ray.clock - head.clock) < 0.1 / fps)
          assert.ok(ray.pose.every(Number.isFinite))
        }
        assert.equal(negative.cut, i === shot.inPoint)
      }
    }
    prev = shot.end
  }
  assert.equal(prev, count)
  assert.deepEqual(
    [...assembly],
    [
      'post',
      'stamp',
      'shops',
      'doorway',
      'peach',
      'griddle',
      'closingTime',
      'lift',
      'lantern',
      'fishAtHome',
      'relief',
    ],
  )
  assert.deepEqual(
    edits.slice(-3).map((e) => e.name),
    ['relief', 'lamplight', 'plaque'],
  )
})
test('weather and building steps are independent of gate and monotone across each build', () => {
  let previous = 0
  for (let i = 0; i < count; i++) {
    const shot = locate(i)
    const view = compose(shot, i)
    const vertical = compose(shot, i, true)
    const a = view.values
    assert.deepEqual(view.pose.slice(0, 3), vertical.pose.slice(0, 3))
    assert.deepEqual(a, vertical.values)
    assert.ok(view.pose.every(Number.isFinite) && vertical.pose.every(Number.isFinite))
    assert.ok(view.pose[6] > 1 && vertical.pose[6] < 116 && a.focus > 0)
    if (i < 27.5 * fps || i >= 63 * fps) assert.equal(a.rainOverride, 0)
    if (shot.name === 'rain') assert.ok(a.rainOverride > 0.25 && a.weather === 2)
    if (i >= 63 * fps) assert.ok(a.wet > 0.93)
    if (a.grow > 0) assert.ok(a.grow > previous)
    previous = a.grow
  }
})
test('integrated camera travel has a held tail without reversing', () => {
  for (const e of edits) {
    const length = (e.end - e.inPoint - 1) / fps
    const d = Array.from({ length: 481 }, (_, i) => travel(i / 480, length, e.hold))
    assert.equal(d[0], 0)
    assert.equal(d.at(-1), 1)
    assert.ok(d.every((v, i) => !i || v >= d[i - 1]))
  }
})
