import { test } from 'node:test'
import assert from 'node:assert/strict'
import { edits, fps, count, locate, view } from '../tools/film/timeline.mjs'
import { expose } from '../tools/film/lens.mjs'
import { atTable } from '../src/shared/food-streets.js'

test('all thirty seconds are covered by one and only one shot', () => {
  assert.equal(fps, 30)
  assert.equal(count, 30 * fps)
  assert.equal(edits[0].inPoint, 0)
  assert.equal(edits.at(-1).end, count)
  const names = new Set(edits.map((s) => s.name))
  assert.equal(names.size, edits.length)
  for (let i = 0; i < count; i++) {
    const shot = locate(i)
    assert.equal(edits.filter((s) => s.inPoint <= i && s.end > i).length, 1)
    const { pose, values, aperture } = view(shot, i)
    assert.ok(pose.every(Number.isFinite))
    assert.equal(pose.length, 7)
    assert.ok(pose[6] > 20 && pose[6] < 97)
    assert.ok(values.focus > 0.04 && values.focus < 60)
    assert.ok(aperture >= 0 && aperture < 0.1)
    assert.ok(
      Object.values(values).every((x) => x === null || Number.isFinite(x)),
      shot.name,
    )
    assert.equal(values.liftBottom * values.liftTop, 0)
  }
  assert.throws(() => locate(-1), RangeError)
  assert.throws(() => locate(count), RangeError)
})

test('the shutter cannot blend adjacent locations across an edit', () => {
  for (const shot of edits) {
    const head = expose(shot.inPoint, 3840)
    assert.ok(head.cut)
    assert.equal(head.num, head.samples.length)
    assert.equal(head.file, ('00000' + shot.inPoint).slice(-5) + '.jpg')
    for (let k of [head, expose(shot.end - 1, 3840)]) {
      assert.equal(k.samples.filter((v) => v.refresh).length, 1)
      for (const entry of k.samples) {
        assert.ok(Math.abs(entry.clock - k.clock) < 0.5 / fps)
        assert.ok([...entry.jitter, ...entry.pose].every(Number.isFinite))
        const d = entry.pose.slice(0, 3).map((v, i) => v - k.pose[i])
        assert.ok(Math.hypot(...d) < 0.131, shot.name)
      }
    }
  }
})

test('kitchen poses use the correct street and track a complete pickup, flip and dip', () => {
  const frames = (name) => {
    const key = edits.find((v) => v.name === name)
    return Array.from({ length: key.end - key.inPoint }, (_, n) => view(key, n + key.inPoint))
  }
  for (const [name, street] of [
    ['stock', 'aixi'],
    ['noodles', 'aixi'],
    ['dip', 'shangping'],
  ]) {
    const [x, y, z] = atTable(street, 0, 0, 0, 0, 1, 0)
    for (const { pose } of frames(name)) {
      assert.ok(Math.hypot(pose[0] - x, pose[1] - y, pose[2] - z) < 0.86)
    }
  }
  const reaches = frames('stock').map((s) => s.values.reach)
  assert.ok(reaches.every((r) => r === 0))
  for (const [shot, flag] of [
    ['skimmer', 'noodles'],
    ['noodles', 'pickup'],
    ['turn', 'pan'],
    ['dip', 'dunk'],
    ['dip', 'drip'],
  ]) {
    const points = frames(shot).map((s) => s.values[flag])
    assert.ok(points[0] < 0.19)
    assert.ok(Math.max(...points) > 0.977, shot + ' / ' + flag)
  }
  assert.ok(frames('dip').at(-1).values.condiment > 0.95)
})

test('the blueprint retires before the toys and wet plaza appear', () => {
  assert.ok(view(locate(0), 0).values.grow < 0.1)
  const assembly = edits.find((e) => e.name === 'assembly')
  assert.ok(view(assembly, assembly.end - 1).values.grow > 0.95)
  assert.equal(view(assembly, assembly.end - 1).values.tone, 0)
  const end = view(locate(count - 1), count - 1)
  assert.equal(end.values.grow, 0)
  assert.ok(end.values.rainOverride > 0 && end.values.toy === 0)
})
