import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  glass,
  silverDepth,
  silverSlope,
  boundsForGlass,
  projectionForGlass,
} from '../src/shared/silvering.js'
import { STAIR as d, fromHall, toHall } from '../src/shared/department.js'
import { count, fps, locate, view, edits } from '../tools/film/panorama/edit.mjs'
import { exposure } from '../tools/film/lens.mjs'
import { vertical } from '../tools/film/panorama/portrait.mjs'
import { stops, facesFor, faces, duration, edge, fps as vrFps } from '../tools/film/panorama/sphere.mjs'

const near = (a, b, epsilon = 1e-8) => assert.ok(Math.abs(a - b) < epsilon, a + ' != ' + b)
function project(m, p) {
  const rows = Array.from({ length: 4 }, (_, i) => p.reduce((v, c, k) => v + m[4 * i + k] * c, m[4 * i + 3]))
  return rows.slice(0, 3).map((c) => c / rows[3])
}

test('the mounted sheet stays above the landing and its analytic normal follows the real surface', () => {
  assert.ok(d.mirrorZ > d.back && d.mirrorZ < d.landing)
  assert.ok(d.mirrorY - d.mirrorHeight / 2 > d.high)
  assert.ok(d.mirrorY + d.mirrorHeight / 2 < d.high + d.rise)
  const h = 0.00001
  for (let j = -8; j <= 8; j++)
    for (let i = -6; i <= 6; i++) {
      const x = (glass.width * i) / 12,
        y = (glass.height * j) / 16
      const [dx, dy] = silverSlope(x, y)
      near(dx, (silverDepth(x + h, y) - silverDepth(x - h, y)) / (2 * h))
      near(dy, (silverDepth(x, y + h) - silverDepth(x, y - h)) / (2 * h))
      assert.ok(silverDepth(x, y) + d.mirrorZ > d.back)
    }
  assert.ok(silverSlope(0, 0.09)[1] > 0.125)
  assert.ok(silverSlope(0, -0.85)[1] < -0.125)
})

test('the off-axis capture shares the true optical centre even when the camera looks away', () => {
  for (const [u, y, v] of [
    [d.x, d.mirrorY, -15],
    [d.x - 0.64, 3.111, -15.41],
    [d.x + 0.98, 4.866, -12.84],
  ]) {
    const [x, Y, z] = fromHall(u, y, v)
    const b = boundsForGlass(u, y, v)
    const m = projectionForGlass({ x, y: Y, z }, b)
    for (let sx of [-1, 0, 1])
      for (let sy of [-1, 0, 1]) {
        const ax = (sx * glass.width) / 2,
          ay = (sy * glass.height) / 2
        const point = fromHall(d.x + ax, d.mirrorY + ay, d.mirrorZ)
        const [X, H, Z] = project(m, point)
        near(X, (ax * b[2]) / (v - d.mirrorZ))
        near(H, (ay * b[3]) / (v - d.mirrorZ))
        assert.ok(Math.abs(X) < 1 && Math.abs(H) < 1 && Z > 0 && Z < 1)
      }
  }
})

test('the 60 fps edit spans one plotted descent, the kitchen, mirror match and a level deceleration', () => {
  assert.equal(fps, 60)
  assert.equal(count, 30 * fps)
  assert.equal(edits.length, 13)
  let last
  for (let i = 0; i < count; i++) {
    const e = locate(i)
    const { pose, aperture, values } = view(e, i)
    assert.ok(pose.length === 7 && pose.every(Number.isFinite))
    assert.ok(aperture < 0.1 && values.focus > 0)
    if (last && e.inPoint !== i) {
      const moved = Math.hypot(...pose.slice(0, 3).map((v, k) => v - last[k]))
      assert.ok(moved < 0.56, e.name + ' jumped ' + moved)
    }
    if (e.name === 'glass') {
      const [x, z] = toHall(pose[0], pose[2])
      assert.ok(Math.abs(x - d.x) < 0.4 && z > d.mirrorZ && z < d.landing)
      assert.ok(pose[1] > d.high)
    }
    if (i === count - 1) assert.ok(pose[1] > 32 && pose[1] - last[1] < 0.027)
    if (i === 0) assert.ok(pose[1] > 52 && values.cityPrint === 1 && values.tone === 1)
    if (i >= edits[1].inPoint) assert.equal(values.tone, 0)
    last = pose
  }
  for (const e of edits) {
    const take = exposure(e.inPoint, 2160, 0, e, view)
    assert.equal(take.samples.length, e.samples)
    assert.ok(take.cut)
    assert.ok(take.samples.every((s) => Math.abs(s.clock - take.clock) < 0.5 / fps))
  }
  assert.throws(() => locate(count), RangeError)
})

test('portrait framing keeps the entire shutter on the same walkway and in the same time of day', () => {
  let previous
  for (let i = 0; i < count; i++) {
    const e = locate(i),
      verticalTake = vertical(e, i),
      wide = view(e, i)
    const p = verticalTake.pose
    assert.ok(p.every(Number.isFinite))
    assert.deepEqual(wide.pose.slice(0, 3), p.slice(0, 3))
    assert.equal(wide.clock, verticalTake.clock)
    assert.deepEqual(wide.values, verticalTake.values)
    assert.ok(p[6] > wide.pose[6] && p[6] < 104, e.name + ' vertical field of view ' + p[6])
    if (previous && i !== e.inPoint) assert.ok(Math.abs(previous[6] - p[6]) < 0.8)
    previous = p
  }
})

test('all faces of every cut use the same shutter, pupil, exposure, level horizon and overscan', () => {
  assert.equal(vrFps * duration, 900)
  assert.equal(faces, 6)
  assert.equal(stops.length, 7)
  assert.equal(stops.at(-1).last, vrFps * duration)
  for (const [k, stop] of stops.entries()) {
    assert.equal(stop.first, stops[k - 1]?.last ?? 0)
    for (const n of [stop.first, stop.last - 1]) {
      const takes = Array.from({ length: faces }, (_, i) => facesFor(faces * n + i, 1728, 12))
      const axes = []
      for (const a of takes) {
        assert.ok(a.cut && a.values.iris === 0 && a.values.vignette === 0)
        const [x, y, z, X, Y, Z, f] = a.pose
        axes.push([X - x, Y - y, Z - z])
        near(Math.tan((f * Math.PI) / 360) / (0.84 + 0.16 / 1.15), edge)
        for (const [j, sample] of a.samples.entries()) {
          const ref = takes[0].samples[j]
          near(sample.clock, ref.clock)
          sample.pose.slice(0, 3).forEach((c, i) => near(c, ref.pose[i]))
          near(sample.changes.exposure, ref.changes.exposure)
          sample.jitter.forEach((c, i) => near(c, ref.jitter[i]))
        }
      }
      for (let a = 0; a < 4; a++) {
        near(axes[a][1], 0)
        near(axes[a][0], axes[(a + 1) % 4][2])
        near(axes[a][2], -axes[(a + 1) % 4][0])
      }
      assert.ok(axes[4][1] > 0.99 && axes[5][1] < -0.99)
    }
  }
  assert.throws(() => facesFor(5400, 1728, 12), RangeError)
})
