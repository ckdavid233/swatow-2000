import { setup } from '../../shared/construction.js'
import { exterior } from './street.js'
import { interior } from './rooms.js'

const families = new Set([
  setup.peach,
  setup.griddle,
  setup.lift,
  setup.lantern,
  setup.fishAtHome,
  setup.stamp,
])

// Exactly two vec4s per range: centre, start, duration, movement, span, travel.
// Mode 0 follows a horizontal builder's line. Modes 1/2 are elevation sweeps,
// mode 3 is a rigid set-down, mode 4 seats a roof as one joined structure.
// Modes 5/6 slide a complete prop sideways, never a row of separate grains.
export function score(plan, mode) {
  const { book, steps, poses, units } = plan
  const arrange = families.has(mode) ? interior : exterior
  const p = { mode, units }
  let index = 0
  p.write = (start, duration, motion, extent, metres, x = p.x, y = p.y, z = p.z) => {
    poses[index] = x
    poses[index + 1] = y
    poses[index + 2] = z
    poses[index + 3] = start
    poses[index + 4] = duration
    poses[index + 5] = motion
    poses[index + 6] = Math.max(0.001, extent)
    poses[index + 7] = metres
  }
  p.fixed = () => p.write(-1, 0.1, 0, 1, 0)
  p.build = (start, end, travel = 0) => p.write(start, end - start, 0, p.h + 0.008, travel)
  p.sweep = (start, end, travel = 0) => {
    const x = p.w >= p.d
    p.write(start, end - start, x ? 1 : 2, Math.max(p.w, p.d) + 0.003, travel)
  }
  p.storeys = (start, end, bottom, top, drift = 0) =>
    p.write(start, end - start, 0, top - bottom, drift, p.x, (bottom + top) * 0.5, p.z)
  p.land = (start, end, rise = 0, side = 3) => {
    const [x, y, z, w, h, d] = units.get(p.tag) || [p.x, p.y, p.z, p.w, p.h, p.d]
    p.write(start, end - start, side, Math.max(w, d, h), rise, x, y, z)
  }
  for (; index < steps.length; index += 8) {
    p.x = steps[index]
    p.y = steps[index + 1]
    p.z = steps[index + 2]
    p.w = steps[index + 3]
    p.h = steps[index + 4]
    p.d = steps[index + 5]
    const [level, name, material, tag] = book[steps[index + 7]]
    p.level = level
    p.name = name
    p.mat = material
    p.tag = tag
    arrange(p)
  }
  return poses
}
