import { WALK_DEPTH } from '../../shared/arcade-plan.js'
import { roomAt } from '../../shared/shop-joints.js'
import { agedWall, pier, wood } from '../../materials/arcade.js'
import { Fwd, bx, exclude, stone } from '../core/geometry.js'
import { closedFront } from '../shops/interiors.js'

// One continuous party wall per joint. Both of its neighbours key off
// the same centre line, so the posts at the back do not cross the display.
export function partition(f, profile) {
  const { bay, right } = profile
  if (!right) return
  const theta = Math.atan(right.slope)
  const ref = Fwd(f, bay.width / 2, WALK_DEPTH, theta)
  const from = (WALK_DEPTH + 0.303) / Math.cos(theta)
  const to = (WALK_DEPTH + 2.924) / Math.cos(theta)
  const mid = -(from + to) / 2
  const length = to - from
  const jamb = -from - 0.12
  bx(ref, 0, 1.965, mid, 0.264, 3.77, length, 0xccc1a9, agedWall)
  bx(ref, 0, 0.318, mid, 0.292, 0.35, length, 0xa89e8a, pier)
  bx(ref, 0, 1.893, jamb, 0.344, 3.59, 0.449, 0xcebfa7, agedWall)
  bx(ref, 0, 0.442, jamb, 0.362, 0.59, 0.468, 0x938a7d, stone)
  bx(ref, 0, 3.516, jamb, 0.394, 0.113, 0.488, 0xbbaa93, pier)
  bx(ref, 0, 3.788, -from / 2, 0.318, 0.493, from + 0.3, 0xc3b79e, agedWall)
  exclude(ref, 0.294, length, 0, mid)
  exclude(ref, 0.362, 0.468, 0, jamb)
}

// A shutter is a shallow closure, not a deep rectangular dummy building.
// A deep, untrimmed backing in an acute corner cuts the next room in half.
export function shutCorner(f, profile, style) {
  const { width, x } = roomAt(profile, -1.308)
  const front = Fwd(f, x, 0)
  closedFront(front, width, style, profile.bay.id, false)
  bx(front, 0, 1.979, -1.415, width + 0.014, 3.823, 0.234, 0x78684e, wood)
  bx(front, 0, 0.173, -1.119, width - 0.07, 0.144, 0.437, 0x73695b, stone)
  exclude(front, width, 0.506, 0, -1.292)
}

// At an unbent end only one side of an open shop needs to be lined.
export function endLining(f, profile) {
  for (const sign of [-1, 1]) {
    if (sign < 0 ? profile.left : profile.right) continue
    const x = (profile.bay.width / 2 - 0.064) * sign
    bx(f, x, 1.941, -1.554, 0.224, 3.693, 2.601, 0xc9c1a3, agedWall)
    bx(f, x, 1.922, -0.388, 0.312, 3.633, 0.351, 0x888774, wood)
    exclude(f, 0.232, 2.607, x, -1.554)
  }
}
