import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { ShapeUtils } from 'three'
import { castLetters } from '../src/scene/core/outlines.js'
const foundry = JSON.parse(
  fs.readFileSync(new URL('../assets/lettering/foundry.json', import.meta.url), 'utf8'),
)
test('relief signs preserve detached components, even when the first contour is a counter', () => {
  for (const [family, characters] of Object.entries(foundry)) {
    for (const [ch, contours] of Object.entries(characters)) {
      const solids = castLetters(contours)
      const loops = solids.flatMap((f) => [f, ...f.holes])
      assert.equal(loops.length, contours.length, family + ch)
      for (const f of solids) {
        const a = ShapeUtils.area(f.getPoints())
        for (const voidPath of f.holes) assert(a * ShapeUtils.area(voidPath.getPoints()) < 0)
      }
    }
  }
})
test('the five letters of 飘香小食店 keep all the counters and outer strokes', () => {
  const expected = [
    [6, 4],
    [1, 2],
    [3, 0],
    [1, 2],
    [2, 1],
  ]
  for (const [i, ch] of Array.from('飘香小食店').entries()) {
    const outlines = foundry.kai[ch]
    for (const rings of [outlines, outlines.map((c) => c.toReversed()).toReversed()]) {
      const forms = castLetters(rings)
      assert.deepEqual([forms.length, forms.flatMap((f) => f.holes).length], expected[i], ch)
    }
  }
})
