import { tileReturns } from './tile-return.js'
import { agedWall, wood, pier } from '../../materials/arcade.js'
import { roomAt } from '../../shared/shop-joints.js'
import { Fwd, bx, exclude, metal, stone, source, contact } from '../core/geometry.js'
import { board, bulb, whiteTile } from '../core/signs.js'
import { endLining } from '../architecture/party-walls.js'
import { shopLamp } from './assignments.js'
import { shopColors, shopNames } from './catalogue.js'

// Set the back at the narrow end, never at the nominal pavement width.
// Sections of floor and soffit follow both walls, including the inner bends.
export function shopShell(f, profile, kind, layout) {
  const { rear, doorway } = layout
  const { bay } = profile
  const food = kind === 5
  endLining(f, profile)
  if (food) tileReturns(f, profile)
  const back = roomAt(profile, -2.711)
  bx(f, back.x, 1.973, -2.777, back.width + 0.037, 3.778, 0.206, 0xdfd1b4, agedWall)
  exclude(f, back.width + 0.037, 0.21, back.x, -2.777)
  for (let i = 0; i < 12; i++) {
    const v = -0.91 - (i + 0.5) * 0.155
    const span = roomAt(profile, v)
    bx(f, span.x, 0.076, v, span.width, 0.151, 0.155, 0xc5b792, stone)
    bx(f, span.x, 3.763, v, span.width, 0.31, 0.155, 0x948270, wood)
  }
  // Plaster above a glazed dado, broken joints and a dark skirting.
  const kerb = roomAt(profile, -2.686, 0.079)
  bx(f, kerb.x, 1.028, -2.649, kerb.width, 1.757, 0.051, 0xb2aa90, pier)
  const n = Math.ceil(kerb.width / 0.179)
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < n; i++) {
      const tint = food ? [0xd8cfb2, 0xc7caaf, 0xd3cdb2, 0xd3cfb5, 0xcac8ad] : [0xb4b6a2, 0x9ba795, 0xa4ab96]
      const u = kerb.min + (kerb.width * (i + 0.5)) / n
      bx(
        f,
        u,
        0.299 + 0.177 * j,
        -2.622,
        kerb.width / n - 0.004,
        0.173,
        0.007,
        tint[(i * 19 + j * 31 + i * j + bay.id) % tint.length],
        whiteTile,
      )
    }
  bx(f, kerb.x, 1.836, -2.62, kerb.width, 0.048, 0.066, food ? 0x467567 : 0x4b4635, whiteTile)
  bx(f, kerb.x, 0.207, -2.618, kerb.width, 0.093, 0.081, 0x4d5444, stone)
  const lintel = roomAt(profile, -0.37, 0.076)
  bx(f, lintel.x, 3.381, -0.359, lintel.width, 0.512, 0.296, 0x4a372a, wood)
  board(
    f,
    lintel.x,
    3.424,
    -0.159,
    lintel.width - 0.176,
    0.433,
    food ? '蚝烙　粿品　粿条汤' : '凤凰单丛　工夫茶具',
    '#244437',
    '#f2d6a0',
  )
  board(
    f,
    0,
    4.044,
    3.501,
    bay.width - 0.214,
    0.822,
    shopNames[kind],
    ...shopColors[kind],
    'Swatow Kai',
    'shop',
  )
  shopLamp(Fwd(f, doorway.x, 0), doorway.width, kind)
  source(
    f(doorway.x, 2.831, -0.386),
    food ? 0xffebcc : 0xffd592,
    3.43,
    5.41,
    'shop',
    f(0, -0.84, 0.43)
      .sub(f(0, 0, 0))
      .normalize(),
  )
  bulb(f, rear.x + 0.11, 2.872, -1.701, 0.694, 0xffc987, 1.792, 3.76, 0.82)
  for (const side of [-1, 1]) {
    const u = kerb.x + side * kerb.width * 0.412
    bx(f, u, 3.121, -2.621, 0.029, 0.933, 0.033, 0x493522, metal)
  }
}

// Shelf thickness and post positions are derived from the same bounds
// used to block the player. The countertop overhang is part of that hull.
export function casework(f, { x, z, w, d, top }, food) {
  const g = Fwd(f, x, z)
  const base = 0.157
  const h = top - base - 0.081
  bx(g, 0, base + h / 2, 0, w - 0.067, h, d - 0.071, food ? 0x83826f : 0x593522, food ? pier : wood)
  bx(g, 0, 0.223, 0, w - 0.044, 0.115, d - 0.042, 0x57534c, stone)
  if (food) {
    const count = Math.ceil((w - 0.084) / 0.145)
    const pitch = (w - 0.084) / count
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < count; i++) {
        const tone = [0x918c74, 0xa9aa93, 0xb3ae93, 0xa8a88c, 0xbeb9a5, 0xbcbaa2]
        bx(
          g,
          (i - (count - 1) * 0.5) * pitch,
          0.352 + 0.14 * j,
          d / 2 - 0.024,
          pitch - 0.004,
          0.135,
          0.007,
          tone[(i * 11 + 17 * j + i * j) % tone.length],
          whiteTile,
        )
      }
  }
  for (const side of [-1, 1])
    bx(g, side * (w / 2 - 0.041), 0.624, d / 2 - 0.012, 0.033, 0.764, 0.033, 0x544738, metal)
  bx(g, 0, top - 0.044, 0, w, 0.088, d, food ? 0xcbbc9e : 0x95582d, food ? stone : wood, true)
  bx(g, 0, top - 0.065, d / 2 - 0.001, w - 0.018, 0.015, 0.011, 0x9b8e76, metal)
  contact(g(0, 0.159, 0), w * 1.16, d * 1.624, f.a, 0.44)
  exclude(g, w, d + 0.057, 0, 0.025)
  return g
}
