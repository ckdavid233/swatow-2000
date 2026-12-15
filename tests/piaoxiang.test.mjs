import test from 'node:test'
import assert from 'node:assert/strict'
import { servicePier as p, servingWindow } from '../src/scene/shops/serving-window.js'

test('Piaoxiang stone lips stop outside the couplet frames and leave a symmetric aisle', () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7)
  for (const side of [-1, 1]) {
    const { top, cabinet, pier, collision } = servingWindow(side)
    const outside = Math.abs(pier) + p.stripWidth / 2 + p.backing
    const inside = Math.abs(pier) - p.stripWidth / 2 - p.backing
    close(top.x * side - top.width / 2 - outside, p.clearance)
    assert.ok(p.clearance >= 0.015)
    close(cabinet.x * side - cabinet.width / 2, Math.abs(pier) + p.width / 2)
    close(top.x * side + top.width / 2, collision.x * side + collision.width / 2)
    close(collision.x * side - collision.width / 2, Math.abs(pier) - p.width / 2)
    assert.ok(inside > 0.68)
    assert.ok(inside > p.addressX + p.addressWidth / 2 + p.backing)
    assert.ok(p.stripZ - 0.048 > p.depth / 2)
    assert.ok(p.stripY - p.stripHeight / 2 < 1.109 && p.stripY + p.stripHeight / 2 > 1.109)
  }
  assert.throws(() => servingWindow(0), RangeError)
})
