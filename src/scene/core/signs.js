import {
  T,
  V,
  bar,
  bx,
  canvasTex,
  cap,
  clamp,
  cos,
  ell,
  face,
  frame,
  getMaterial,
  hypot,
  max,
  metal,
  min,
  rod,
  rooflines,
  sin,
  solid,
  source,
  surface,
} from './geometry.js'
import { groundMat } from '../architecture/paving.js'

// Freshly cut metal letters are painted separately from their supporting iron sheets.
const lit = getMaterial('luminaire'),
  dimLight = getMaterial('lampWarm'),
  glassBlue = getMaterial('pane'),
  rubberMat = getMaterial('rubber'),
  whiteTile = getMaterial('glaze'),
  sheet = getMaterial('sheet'),
  fontCache = {}
const curtain = getMaterial('cotton'),
  claybowl = getMaterial('china'),
  cork = getMaterial('reed'),
  roadRail = getMaterial('ironwork'),
  fascia = getMaterial('mortar')
function textSign(content, bg, ink, font = 'Swatow Kai', style = 'board', vertical = false, aspect = 0) {
  let id = JSON.stringify([content, bg, ink, font, style, vertical, aspect])
  if (fontCache[id]) return fontCache[id]
  let neat = style === 'shop' || style === 'board',
    a = vertical ? 224 : 1024,
    b = vertical ? 896 : neat ? 220 : 288
  if (style === 'small' && !vertical) {
    a = 512
    b = 212
  }
  if (style === 'card' || style === 'calendar') {
    a = 512
    b = 640
  }
  let tex = canvasTex(a, b, (c, W, H) => {
    c.fillStyle = '#000'
    c.fillRect(0, 0, W, H)
    c.fillStyle = 'white'
    c.strokeStyle = 'white'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    let rows = content.split('\n')
    if (vertical) rows = [...content]
    let rowH = (H * (vertical ? 0.882 : 0.82)) / rows.length
    let s = vertical
      ? min(rowH * 1.044, W * 0.875)
      : min(rowH * 1.033, (1.28 * W) / (Math.max(...rows.map((x) => x.length)) + 0.01))
    if (style === 'small' && !vertical) s = min(H * 0.68, W / (content.length + 0.37))
    // A very narrow board is packed sideways into a fixed atlas tile. Match
    // the physical aspect here so the visible glyphs stay square in the room.
    const stretch = aspect ? (W * aspect) / H : 1
    if (aspect) s = Math.min(rowH * 0.93, (W * 0.887) / stretch)
    c.font = (style === 'shop' ? 'bold ' : '') + s + 'px "' + (font || 'Swatow Kai') + '","Swatow Song",serif'
    for (let [i, row] of rows.entries()) {
      let y = (i - (rows.length - 1) / 2) * rowH + H * 0.515,
        span = (style === 'shop' ? 0.803 : 0.912) * W
      if (style === 'board' && row.length < 7) span = 0.78 * W
      let pitch = Math.min(s * 1.4, span / row.length)
      if (style === 'card' || style === 'calendar') pitch = min(pitch, s * 1.024)
      for (let [j, ch] of [...row].entries()) {
        let x = (j - (row.length - 1) * 0.5) * pitch + W / 2,
          fw = min(s, pitch * 0.905)
        c.save()
        c.translate(x, y)
        if (aspect) c.scale(stretch, 1)
        if (neat) c.rotate(0.012 * sin(13 * j + 5.7 * row.length))
        c.fillText(ch, 0, 0, fw)
        if (style === 'gold' || style === 'shop' || style === 'decal') {
          c.lineWidth = s * (style === 'gold' ? 0.041 : 0.014)
          c.strokeText(ch, 0, 0, fw)
        }
        c.restore()
      }
    }
    if (['board', 'small', 'road', 'shop'].includes(style)) {
      c.globalAlpha = 0.832
      c.lineWidth = nearLine(3.1)
      c.strokeRect(11, 11, W - 22, H - 22)
      c.lineWidth = nearLine(1.42)
      c.strokeRect(17, 17, W - 34, H - 34)
    }
    function nearLine(v) {
      return v * (W > 520 ? 1 : 0.9)
    }
  })
  let m = getMaterial('inscription', { map: tex, roughness: 0.68, metalness: 0.085 })
  m.userData = { bg: new T.Color(bg).toArray(), ink: new T.Color(ink).toArray(), style, content, vertical }
  return (fontCache[id] = m)
}
function coating(t, bg, ink, font, style, vertical) {
  return textSign(t, bg, ink, font, style, vertical)
}
function board(f, x, y, z, w, h, t, bg = '#633320', ink = '#e8c785', font = 'Swatow Kai', kind = null) {
  let vertical = h > w * 1.39,
    style = kind === 'couplet' ? 'plain' : kind || (w < 2 || h < 0.62 ? 'small' : 'board'),
    mat =
      kind === 'couplet'
        ? textSign(t, bg, ink, font, style, vertical, h / w)
        : coating(t, bg, ink, font, style, vertical)
  let body = style === 'shop' ? 0x484235 : 0x564331
  bx(f, x, y, z, w + 0.062, h + 0.048, 0.096, body, sheet)
  face(f, x, y, z + 0.052, w, h, mat)
  if (w > 1.26 && h > 0.318) {
    for (let s of [-1, 1]) {
      bx(f, x, y + s * (h / 2 + 0.009), z + 0.041, w + 0.079, 0.024, 0.062, 0x77583b, roadRail)
      for (let u of [-1, 1])
        cap(
          f,
          x + (w * 0.5 - 0.068) * u,
          y + s * (h * 0.5 - 0.073),
          z + 0.052,
          x + (w * 0.5 - 0.068) * u,
          y + s * (h * 0.5 - 0.073),
          z + 0.068,
          0.016,
          0.012,
          0x916a48,
          roadRail,
          7,
        )
    }
  }
}
function tarp(f, w, d, top, edge, front, c1, c2, count = 12, drop = 0.23) {
  let panel = (u, v) =>
    f(
      (u - 0.5) * w,
      top + v * (edge - top) - 0.078 * sin(3.14159 * v) + 0.017 * Math.cos(u * count * Math.PI * 2) * v,
      front + v * d + 0.016 * sin(4 * u),
    )
  for (let j = 0; j < count; j++) {
    let t = j % 2 ? c1 : c2
    surface(4, 7, (u, v) => panel((j + u) / count, v), curtain, t, true)
    surface(
      9,
      1,
      (u, v) => panel((j + u) / count, 1).add(V(0, -v * (drop + 0.048 * sin(Math.PI * u)), 0.022 * v)),
      curtain,
      t,
    )
    let j2 = j / count
    rod(panel(j2, 1), panel(j2 + 0.94 / count, 1), 0.0125, 0x59452d, roadRail, 1, 5)
  }
  for (let s of [-1, 1]) {
    for (let yy of [top - 0.061, edge - 0.413])
      bar(
        f,
        s * (w * 0.5 - 0.057),
        yy,
        front,
        s * (w * 0.5 - 0.057),
        edge - 0.042,
        front + d,
        0.023,
        0x695947,
        metal,
      )
    bx(f, s * (w / 2 - 0.059), top - 0.1, front, 0.128, 0.4, 0.063, 0x453728, roadRail)
  }
  rooflines.push([panel(0.01, 1).toArray(), panel(0.99, 1).toArray(), drop])
}
function bulb(
  f,
  x,
  y,
  z,
  scale = 1,
  color = 0xffb061,
  watts = 4.0,
  reach = 5.4,
  cord = 0.49,
  outdoor = false,
) {
  let p = f(x, y, z)
  bar(f, x, y + 0.124 * scale, z, x, y + max(0.174 * scale, cord), z, 0.011 * scale, 0x2b251d, solid)
  cap(f, x, y + 0.025 * scale, z, x, y + 0.158 * scale, z, 0.055 * scale, 0.039 * scale, 0x514233, metal, 14)
  cap(
    f,
    x,
    y + 0.066 * scale,
    z,
    x,
    y + 0.127 * scale,
    z,
    0.203 * scale,
    0.047 * scale,
    0x35504d,
    roadRail,
    22,
  )
  cap(f, x, y + 0.057 * scale, z, x, y + 0.063 * scale, z, 0.199 * scale, 0.202 * scale, 0xa59068, metal, 24)
  ell(f(x, y - 0.004 * scale, z), 0.072 * scale, 0.095 * scale, 0.072 * scale, 0xffd28c, lit)
  source(f(x, y - 0.105 * scale, z), color, watts, reach, outdoor ? 'street' : 'bulb')
}
function roadGeometry() {
  let n = 203,
    D = 127
  surface(
    n,
    n,
    (u, v) => {
      const x = (u - 0.5) * D,
        z = (v - 0.5) * D
      let p = hypot(x, z),
        h = 0.013 + sin(x * 0.484 + z * 0.37) * 0.0065 + sin(z * 1.384 - x * 0.27) * 0.00368
      let curb = clamp((p - 13.97) * 0.7)
      return V(
        x,
        -0.004 - (1 - clamp((p - 11.9) * 0.34)) * 0.014 + curb * h - 0.008 * cos(x * 1.299 + z * 1.217),
        z,
      )
    },
    groundMat,
    0xfff4e8,
    true,
    (u, v, p) => [p.x / 4.06, -p.z / 4.06],
  )
  for (let [xx, zz, w, d] of [
    [-3, -97.515, 60, 68.03],
    [145.5, 37.7, 109, 117],
    [21.5, 253.67, 147, 178],
  ]) {
    surface(
      Math.ceil(w * 1.63),
      Math.ceil(d * 1.63),
      (u, v) => {
        let x = xx + (u - 0.5) * w,
          z = zz + (v - 0.5) * d
        return V(
          x,
          0.009 +
            0.004 * sin(x * 1.124 + z * 0.414) +
            0.006 * sin(z * 1.266 + x * 0.32) +
            0.004 * cos(z * 0.617 - x * 0.89),
          z,
        )
      },
      groundMat,
      0xecdcc9,
      true,
      (u, v, p) => [p.x / 4.06, -p.z / 4.06],
    )
  }
  bx(frame(0, 0), 47, -0.208, -12, 422, 0.312, 352, 0xbfb4a6, groundMat)
}

export {
  board,
  bulb,
  claybowl,
  cork,
  curtain,
  dimLight,
  glassBlue,
  lit,
  roadGeometry,
  roadRail,
  rubberMat,
  sheet,
  tarp,
  textSign,
  whiteTile,
}
