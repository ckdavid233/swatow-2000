import { setup } from '../../shared/construction.js'

const sat = (a) => Math.min(1, Math.max(0, a))
const iron = /teak|window|metal|oak|ironwork|greenware|transom|leaded|grate/
const letter = /inscription|leaf-gold|old-brass|tube|luminaire/
const roof = { canopy: 0, middle: 1, upper: 2, 'pavilion-lamps': 0 }
function octagon(p) {
  const { name, tag, x, y, z, mode } = p
  const show = mode === setup.sunlight
  if (name === 'plinth') return p.storeys(0.025, 0.18, -0.33, 1.38, -0.27)
  if (name === 'pavilion') {
    const delay = 0.035 + 0.031 * Math.sin(2 * Math.atan2(z, x))
    return p.storeys(0.123 + delay, 0.36 + delay, 1.21, 6.79, -0.14)
  }
  if (name === 'plaque') return p.storeys(0.48, 0.596, 4.1, 5.77, 0.247)
  const n = roof[name]
  if (n !== undefined) {
    const start = (show ? 0.29 : 0.305) + n * 0.113
    return p.write(start, 0.192, 4, 5.4, show ? 2.474 : 4.7, 0, 6.1 + n * 1.961, 0)
  }
  return false
}

function district(p) {
  const { x, y, z, h, level, name, mat } = p
  const r = Math.hypot(x, z)
  // Radial streets grow out of a shared survey point. The ground storey of
  // one block is in place before its neighbours receive their window sashes.
  const a = 0.123 * sat((r - 14) / 52) + 0.064 * (0.5 + 0.5 * Math.sin(0.102 * x - 0.037 * z))
  const since = 0.137 + a
  const range = Math.min(39, Math.max(15.4, 15.15 + 0.218 * r))
  const trim = iron.test(mat) ? 0.042 : 0
  if (level === 105 || level > 400 || name === 'shopfronts')
    return p.storeys(0.395 + a, 0.676 + a, 0.025, 6.7, 0.088)
  if (name === 'roofline') return p.build(0.565 + a, 0.694 + a, 0.118)
  if (level === 102) return p.storeys(0.073 + a, 0.3 + a, 0, 5.5, -0.1)
  if (level === 104 || level === 103) {
    const height = name === 'crest' ? 34.164 : range
    return p.storeys(since + trim, 0.574 + a + trim, 0, height, -0.248)
  }
  return p.storeys(since, 0.68 + a, -1, 38, -0.083)
}

function post(p) {
  const { name, mat, x, y, z, h } = p
  const order = sat((x - 5) * 0.0444)
  if (name === 'post-house') {
    if (letter.test(mat)) return p.sweep(0.65, 0.799, 0.111)
    if (/oak|transom|nickel/.test(mat))
      return p.storeys(0.224 + 0.197 * order, 0.467 + 0.19 * order, 0, 12.5, 0.197)
    return p.storeys(0.024 + 0.087 * order, 0.369 + 0.084 * order, -0.35, 13.7, -0.33)
  }
  if (name === 'post-order') {
    const a = 0.211 + 0.266 * order
    return p.storeys(a, a + 0.197, 0.686, 12.55, -0.154)
  }
  if (name === 'post-cornice') {
    if (letter.test(mat)) return p.sweep(0.702 + 0.078 * order, 0.778 + 0.089 * order, 0.123)
    return p.storeys(0.502 + 0.102 * order, 0.704 + 0.096 * order, 10.44, 17.44, 1.044)
  }
  if (name === 'post-lanes') return p.storeys(0.226, 0.594, -0.1, 14.8)
  if (name === 'collection-box') return p.storeys(0.654, 0.817, 0, 2.07, -0.28)
  if (name.startsWith('post-')) return p.storeys(0.244, 0.503, 0.53, 6.1, -0.09)
  return district(p)
}

function storefront(p) {
  const { name, mat, level, x, y, z, w, h, d, tag } = p
  const px = p.mode === setup.doorway
  const order = px ? sat((z + 84) / 10) : sat((x + 39.5) / 19.4)
  const shift = 0.166 * order
  if (tag === 'shop-sign') return p.land(0.52, 0.711, 0.411)
  if (tag === 'shop-shade') return p.land(0.648, 0.838, 0.387, 5)
  if (name === 'colonnade' || name === 'piers')
    return p.storeys(0.021 + shift, 0.209 + shift, 0.05, 4.89, -0.44)
  if (name === 'clan-house' || name === 'market' || name === 'face') {
    if (name === 'clan-house' && level === 103)
      return p.storeys(0.235 + shift, 0.523 + shift, 3.32, 8.22, 0.283)
    return p.storeys(0.022 + shift, 0.311 + shift, 0.01, 6.3, -0.214)
  }
  if (name === 'shophouses') return p.storeys(0.172 + shift, 0.594 + shift, 3.368, 19.061, -0.16)
  if (name === 'arcade-dress') return p.storeys(0.432 + shift, 0.693 + shift, 0.02, 4.85, 0.082)
  if (level === 105 && (letter.test(mat) || (y > 3.34 && h < 1.27))) {
    return p.sweep(0.502 + shift, 0.693 + shift, 0.414)
  }
  if (name === 'shopfronts' || name === 'roofline')
    return p.storeys(0.127 + shift, 0.42 + shift, 0.01, 4.69, -0.099)
  if (level > 400 || name === 'shops' || name === 'kitchen' || name === 'outfitters') {
    if (mat === 'inscription') return p.sweep(0.497 + shift, 0.639 + shift, 0.144)
    return p.storeys(0.254 + shift, 0.557 + shift, 0.09, 4.61, -0.083)
  }
  return district(p)
}

function emporium(p) {
  const { x, z, y, mat, name, tag } = p
  const along = sat(0.5 + ((x + 19) * 0.584 + (z - 22) * 0.811) / 38)
  const offset = 0.254 * along
  if (tag.startsWith('hall-')) return p.storeys(0.122, 0.41, 0.05, 8.6, -0.227)
  if (name === 'crest' || name === 'department') {
    if (letter.test(mat)) return p.build(0.535 + offset, 0.675 + offset, 0.189)
    if (name === 'crest' && y > 20.46) return p.storeys(0.59, 0.849, 18.52, 33.67, 1.78)
    if (iron.test(mat)) return p.storeys(0.124 + offset, 0.616 + offset, -0.063, 25.5, 0.223)
    return p.storeys(-0.029 + offset, 0.493 + offset, -0.21, 24.6, -0.279)
  }
  return district(p)
}

export function exterior(p) {
  const { level, name, x, z, mode } = p
  if (octagon(p) !== false) return
  if (level === 101) return p.fixed()
  if (level >= 501) {
    const t = 0.616 + 0.051 * sat((x + 34) / 54)
    return p.storeys(t, t + 0.199, -0.149, 2.775, -0.189)
  }
  if (level >= 301 && level < 400) {
    if (level === 306) return p.build(0.827, 0.882)
    const a = 0.069 * (0.5 + 0.5 * Math.sin(x * 0.129 + z * 0.113))
    return p.storeys(0.596 + a, 0.831 + a, -0.31, 14.31, -0.387)
  }
  if (level >= 201 && level < 300) return p.storeys(0.536, 0.815, -0.05, 14.71, -0.222)
  if (level === 106) return p.storeys(0.516, 0.737, -0.129, 7.185, -0.127)
  if (mode === setup.post) return post(p)
  if (mode === setup.doorway || mode === setup.shops) return storefront(p)
  if (mode === setup.closingTime) return emporium(p)
  return district(p)
}
