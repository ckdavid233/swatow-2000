import { setup } from '../../shared/construction.js'
import { toHall } from '../../shared/department.js'

const sat = (x) => Math.min(1, Math.max(0, x))
const placing = {
  plate: [0.002, 0.269, 0.033, 7],
  liner: [0.207, 0.377, 0.022, 9],
  steamed: [0.278, 0.526, 0.061, 9],
  fried: [0.428, 0.666, 0.044, 9],
  pocket: [0.525, 0.751, 0.036, 9],
  slice: [0.656, 0.911, 0.045, 9],
  chilli: [0.126, 0.315, 0.041],
  soup: [0.04, 0.244, 0.053],
}
const pan = {
  spatula: [0.561, 0.858, 0.133, 6],
}
const letter = {
  'post-card': [0.016, 0.954, 0.021, 10],
}
function dining(p) {
  const { tag, name, y, x, z } = p
  if (tag === 'fish-far') return p.land(0.363, 0.719, 1.456, 8)
  if (tag === 'fish-near') return p.land(0.493, 0.892, 1.347, 8)
  if (tag.startsWith('table-')) {
    const order = [
      'chopsticks-left',
      'chopsticks-far',
      'chopsticks-right',
      'chopsticks-near',
      'teacake',
      'pomelo',
      'tea',
      'taro',
      'mooncake',
    ]
    const start = 0.167 + 0.049 * order.indexOf(tag.slice(6))
    return p.land(start, start + 0.241, 0.065, 9)
  }
  if (name === 'family-table') return p.storeys(0.071, 0.353, 4.6, 5.74, -0.117)
  if (name === 'paper-lights') return p.storeys(0.167, 0.518, 4.58, 7.73, -0.06)
  if (name === 'inside-flat' || name === 'upper-home' || (name === 'shophouses' && x > 21 && x < 30))
    return p.storeys(0.031, 0.318, 4.54, 8.711)
  // The view outside is already a completely built street.
  return p.fixed()
}
function lobby(p) {
  const { x, y, z, name, tag, mat } = p
  const [u, v] = toHall(x, z)
  const across = sat((u + 12) / 25)
  const depth = sat((18 + v) / 16)
  if (tag === 'hall-fish') return p.land(0.478, 0.872, 2.49, 8)
  if (tag === 'hall-frame') return p.storeys(0.413, 0.686, 2.17, 5.148, 0.142)
  if (tag === 'hall-stair') return p.storeys(0.128, 0.489, 0.152, 5.8, -0.157)
  if (p.mode === setup.lantern) {
    if (tag === 'hall-base') {
      if (y < 2.5) return p.fixed()
      return p.storeys(0.013, 0.297, 1.507, 8.762, -0.163)
    }
    return p.fixed()
  }
  if (tag === 'hall-base') {
    if (y < 0.29) return p.fixed()
    if (y > 4 && p.h < 0.76) return p.build(0.238 + depth * 0.153, 0.465 + depth * 0.157, 0.242)
    return p.storeys(0.027 + 0.118 * across, 0.313 + 0.151 * across, 0, 8.8, -0.233)
  }
  if (tag === 'hall-lift') return p.storeys(0.207, 0.531, 0.118, 7.654, -0.103)
  if (tag === 'hall-goods' || tag === 'hall-clocks') {
    const delay = 0.188 * depth + 0.066 * across
    return p.storeys(0.315 + delay, 0.537 + delay, 0.118, 2.513, -0.132)
  }
  if (tag === 'hall-bulbs') return p.storeys(0.473, 0.689, 1.56, 5.22, 0.105)
  if (tag === 'hall-festoons') return p.storeys(0.599, 0.874, 2.93, 7.546, 0.281)
  if (name === 'department' || name === 'crest') return p.storeys(0.028, 0.443, 0.273, 9.36)
  if (p.level === 101) return p.fixed()
  return p.storeys(0.148, 0.558, 0.087, 17.3)
}
export function interior(p) {
  const { mode, tag, name } = p
  if (mode === setup.peach) {
    const cue = placing[tag]
    return cue ? p.land(...cue) : p.fixed()
  }
  if (mode === setup.griddle) {
    if (tag.startsWith('cake-')) {
      const k = Number(tag.slice(5))
      const a = 0.317 + (((k * 7) % 23) / 23) * 0.361
      return p.land(a, a + 0.197, 0.071, 9)
    }
    if (tag === 'pan' || tag === 'pan-spare') return p.storeys(0.003, 0.334, 1.001, 1.183, -0.043)
    if (tag in pan) return p.land(...pan[tag])
    return p.fixed()
  }
  if (mode === setup.stamp) {
    if (tag in letter) return p.land(...letter[tag])
    if (name === 'post-interior') return p.fixed()
    if (name === 'post-counters') return p.fixed()
    return p.fixed()
  }
  if (mode === setup.fishAtHome) return dining(p)
  return lobby(p)
}
