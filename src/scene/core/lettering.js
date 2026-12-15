import {
  T,
  V,
  bar,
  bx,
  cap,
  cos,
  curve,
  ell,
  emit,
  fs,
  getMaterial,
  grain,
  mesh,
  metal,
  sin,
  stone,
  tau,
  up,
} from './geometry.js'
import { roadRail } from './signs.js'

// Relief letters and turned moulding. Glyphs are outlines on actual extrusions;
// no word is painted over an unrelated facade.
const strokesTable = JSON.parse(
    fs.readFileSync(new URL('../../../assets/lettering/foundry.json', import.meta.url), 'utf8'),
  ),
  letterForms = new Map()
const giltMetal = getMaterial('leaf-gold', { roughness: 0.361, metalness: 0.68 }),
  windowDark = getMaterial('transom', { roughness: 0.28 })
function solidType(
  f,
  ch,
  x,
  y,
  z,
  h,
  tone,
  face = 'kai',
  depth = 0.046,
  angle = 0,
  aspect = 1,
  metallic = giltMetal,
  edge = 0.0062,
) {
  const token = face + ch + edge
  if (!letterForms.has(token)) {
    const outlines = strokesTable[face][ch]
    if (!outlines) throw Error('Missing letter ' + face + ch)
    let path = new T.ShapePath()
    for (let c of outlines) {
      path.moveTo(...c[0])
      for (let j = 1; j < c.length; j++) path.lineTo(...c[j])
      path.currentPath.closePath()
    }
    let shapes = path.toShapes(false)
    let geom = new T.ExtrudeGeometry(shapes, {
      depth: 1,
      curveSegments: 4,
      bevelSegments: 1,
      bevelEnabled: edge > 0,
      bevelThickness: 0.082,
      bevelSize: edge,
      steps: 1,
    })
    letterForms.set(token, geom)
  }
  let rot = new T.Quaternion().setFromAxisAngle(up, f.a)
  if (angle) rot.multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), angle))
  emit(letterForms.get(token), metallic, tone, f(x, y, z), V(h * aspect, h, depth), rot)
}
function bronzeWords(f, words, x, y, z, w, h, face, c, d = 0.047) {
  let step = w / words.length
  for (let [j, ch] of [...words].entries())
    solidType(
      f,
      ch,
      x + (j - (words.length - 1) / 2) * step,
      y,
      z,
      h,
      c,
      face,
      d,
      0,
      Math.min(1, (step * 0.895) / h),
    )
}
function splineTube(p, w, c, m = metal, n = 18, k = 6, closed = false) {
  let g = new T.TubeGeometry(curve(p, closed), n, w, k, closed)
  return mesh(g, m, c)
}
function circularStrip(F, x, y, z, r, h, w, c, m = metal, n = 36, k = 6) {
  return splineTube(
    Array.from({ length: n }, (_, j) => F(x + r * cos((j * tau) / n), y + h * sin((j * tau) / n), z)),
    w,
    c,
    m,
    n,
    k,
    true,
  )
}
function pilasterCap(f, x, y, z, w, c) {
  for (let [dy, dw, dh] of [
    [0, 0.81, 0.061],
    [0.09, 1.087, 0.116],
    [0.174, 1.148, 0.046],
    [0.216, 1.02, 0.035],
    [0.263, 1.29, 0.056],
  ]) {
    bx(f, x, y + dy, z, w * dw, dh, 0.446 * dw, c, grain)
  }
  for (let j = -2; j <= 2; j++)
    bx(f, x + j * w * 0.168, y + 0.088, z + 0.237, 0.047, 0.112, 0.078, 0xbcaf96, stone)
}
function bracketScroll(f, x, y, z, w) {
  // Wrought iron bracket turning back under itself.
  return splineTube(
    [
      [0, 0],
      [0.181, 0.019],
      [0.341, 0.043],
      [0.438, 0.006],
      [0.453, -0.078],
      [0.411, -0.128],
      [0.344, -0.091],
      [0.379, -0.053],
    ].map(([v, t]) => f(x, y + t, z + v * w)),
    0.0189,
    0x34332b,
    roadRail,
    23,
    6,
  )
}
function hangingPearl(f, x, y, z) {
  bx(f, x, y - 0.115, z, 0.093, 0.355, 0.128, 0x5b5445, roadRail)
  bracketScroll(f, x, y, z, 1.23)
  bar(f, x, y - 0.23, z + 0.017, x, y + 0.025, z + 0.342, 0.015, 0x433d32, metal, 6)
  bar(f, x, y + 0.033, z + 0.391, x, y - 0.225, z + 0.391, 0.013, 0x4b4334, metal, 6)
  cap(f, x, y - 0.274, z + 0.391, x, y - 0.193, z + 0.391, 0.095, 0.034, 0x514834, metal, 11)
  ell(f(x, y - 0.381, z + 0.391), 0.118, 0.144, 0.116, 0xffe4ac, pearlMix, 0)
}
const bicycleChrome = getMaterial('nickel-worn'),
  bikeLacquer = getMaterial('cycle-coat'),
  oiledSeat = getMaterial('leather-old')
const pearlMix = getMaterial('pearl', { roughness: 0.391 })

export {
  bicycleChrome,
  bikeLacquer,
  bronzeWords,
  circularStrip,
  giltMetal,
  hangingPearl,
  oiledSeat,
  pearlMix,
  pilasterCap,
  solidType,
  splineTube,
  windowDark,
}
