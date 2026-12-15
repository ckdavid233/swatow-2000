import {
  Fwd,
  PI,
  V,
  abs,
  bar,
  bx,
  canvasTex,
  cap,
  cos,
  ell,
  exclude,
  exp,
  floor,
  geometrySeed,
  getMaterial,
  max,
  metal,
  pathRod,
  pick,
  pow,
  r,
  range,
  rod,
  sin,
  sm,
  tau,
  white,
} from '../core/geometry.js'
import { rack, unitSurface } from './stock.js'
import { board, curtain, rubberMat, whiteTile } from '../core/signs.js'
import { shutter, trace } from '../architecture/window-frame.js'

// Cotton prints are drawn as continuous UV yardage. Each garment wraps around a wire hanger.
let prints = []
function cottonPrint(number) {
  if (prints[number]) return prints[number]
  let m = getMaterial('woven-print-' + number)
  let fabric = [
    '#be4441',
    '#bc727b',
    '#95acbc',
    '#dbb160',
    '#dcd8c0',
    '#e1c89d',
    '#58848a',
    '#e7bbac',
    '#88a9c5',
    '#bdc69e',
  ][number]
  const palettes = [
    ['#173d32', '#ece1a8', '#ffb681'],
    ['#8b253a', '#fff7ec', '#f1b2a1'],
    ['#3c5279', '#edc77f', '#efe4d1'],
    ['#773632', '#f5d689', '#b94439'],
    ['#394664', '#cb5137', '#fff5d9'],
    ['#187373', '#d0624c', '#fff4da'],
    ['#6c8968', '#eee0c9', '#ffb9a0'],
    ['#568875', '#f1e08a', '#db705d'],
    ['#f0e2c2', '#8197a8', '#40576f'],
    ['#234f46', '#f4ebcd', '#d06753'],
  ]
  m.map = canvasTex(736, 512, (c, W, H) => {
    let cols = palettes[number],
      kind = number % 5
    c.fillStyle = fabric
    c.fillRect(0, 0, W, H)
    c.lineCap = 'round'
    function oval(x, y, a, b, t, col) {
      c.beginPath()
      c.ellipse(x, y, a, b, t, 0, tau)
      c.fillStyle = col
      c.fill()
    }
    if (kind == 2 || kind == 1) {
      let steps = kind === 1 ? 20 : 11
      for (let i = 0; i < steps; i++) {
        let x = (i * W) / steps,
          y = (i * H) / steps
        c.fillStyle = cols[0]
        c.globalAlpha = 0.48
        c.fillRect(x, 0, (W * 0.348) / steps, H)
        c.fillRect(0, y, W, (H * 0.348) / steps)
        c.fillStyle = cols[1]
        c.globalAlpha = 0.62
        c.fillRect(x + (0.56 * W) / steps, 0, 3, H)
        c.fillRect(0, y + (0.56 * H) / steps, W, 2)
      }
      c.globalAlpha = 1
    } else if (kind === 4) {
      c.fillStyle = cols[0]
      for (let i = 0; i < 19; i++) {
        let y = (i * H) / 19
        c.fillRect(0, y, W, 5)
        if (i % 6 == 1) c.fillRect(0, y + 9, W, 3)
      }
      c.fillStyle = cols[1]
      c.fillRect(0, H * 0.896, W, 13)
    } else {
      let m = kind === 0 ? 17 : 14
      for (let i = -1; i <= m; i++)
        for (let j = 0; j < 12; j++) {
          let x = ((i + 0.347 + (j % 2) * 0.5) * W) / m,
            y = ((j + 0.519) * H) / 12
          if (kind === 3) {
            oval(x, y, 5.45, 5.644, 0, cols[i % 3 === 0 ? 0 : 2])
            continue
          }
          let q = trace(i, j)
          if (q < 0.213) continue
          for (let k = 0; k < 2; k++) {
            let t = q * 5.21 + k * 0.86
            oval(x + cos(t) * 13, y + sin(t) * 12, 7, 2.82, t, cols[0])
          }
          for (let k = 0; k < 5; k++) {
            let t = q * 6.281 + k * 1.257
            oval(x + cos(t) * 5.87, y + sin(t) * 5.85, 6.52, 3.54, t, cols[q > 0.574 ? 1 : 2])
          }
          oval(x, y, 3, 3, 0, cols[q > 0.574 ? 2 : 1])
        }
    }
    for (let j = 0; j < 2; j++) {
      c.fillStyle = j ? 'rgba(8,4,3,.063)' : 'rgba(253,242,229,.085)'
      for (let x = j; x < W; x += 4) c.fillRect(x, 0, 1, H)
    }
  })
  return (prints[number] = m)
}
function littleOutfit(f, barHeight, color, scale = 1, style = 0, lite = false) {
  let g = Fwd(f, 0, 0),
    len = style === 0 ? 0.668 : style === 2 ? 0.562 : 0.455,
    skirt = style === 0,
    print = cottonPrint(color)
  let shade = [
      0xa92822, 0xc27776, 0x456881, 0xbb743e, 0x2a4761, 0x4b807e, 0x438576, 0xc06b64, 0x2e4672, 0x516354,
    ][color],
    ivory = color === 4 ? 0x2a3851 : 0xf3e7c9,
    buttons = 0xe1d9b3
  const root = barHeight - 0.1 * scale
  let mx = (name, r, c, fn, col = white, mat = print) =>
    unitSurface('frock' + style + '_' + name + (lite ? 's' : 'h'), r, c, fn, f, root, scale, col, mat)
  const at = (x, y, z) => g(x * scale, root + y * scale, z * scale),
    Q = (p) => at(p.x, p.y, p.z)
  let hook = [
    at(0, 0.006, 0),
    at(-0.002, 0.086, 0),
    at(0.012, 0.124, 0),
    at(0.043, 0.132, 0),
    at(0.057, 0.103, 0),
    at(0.056, 0.079, 0),
  ]
  pathRod(hook, 0.0047 * scale, 0xb89b62, metal, 5)
  for (let s of [-1, 1])
    rod(at(0, -0.002, 0), at(0.176 * s, -0.059, 0), 0.012 * scale, 0xaf7841, shutter, 0.883, 6)
  rod(at(-0.173, -0.061, 0), at(0.173, -0.061, 0), 0.0053 * scale, 0xb18049, shutter, 1, 5)
  const profiles = (u, v) => {
    let a = u * tau,
      cs = cos(a),
      sn = sin(a),
      t = skirt ? sm((v - 0.271) / 0.824) : v * v
    let W = skirt ? 0.153 + 0.027 * exp(-v * 6) + 0.126 * t : 0.173 + 0.014 * t
    let rr =
      (0.011 + 0.018 * t) * sin(17 * a + 0.73 * sin(v * 5) + 0.62 * cos(a * 6)) +
      0.0062 * cos(a * 24 - 3.62 * v)
    let x = cs * (W + rr) + 0.006 * sin(v * 6.873 + 3.34 * u)
    let y = -v * len - (0.044 * abs(cs) + 0.029 * max(0, sn) * exp(-pow(cs * 3.81, 2))) * (1 - v)
    y += t * (0.008 * sin(9 * a) + 0.005 * cos(6 * a + 7 * v)) + 0.0032 * sin(a * 5 - v * 13)
    let z = (0.034 + 0.024 * t + 0.007 * sin(7 * v) + rr) * sn + 0.008 * t * sin(11.07 * u)
    return V(x, y, z)
  }
  const line = (name, h, depth, c) =>
    mx(
      name,
      lite ? 26 : 53,
      1,
      (u, v) => {
        let a = profiles(u, h + v * depth)
        a.z += 0.0043 * sin(tau * u)
        a.x += 0.0029 * cos(tau * u)
        return a
      },
      c,
      curtain,
    )
  mx('body', lite ? 24 : 54, lite ? 7 : 15, profiles)
  line('hem', 0.959, 0.035, ivory)
  if (skirt) {
    line('waist', 0.319, 0.058, ivory)
    if (!lite) line('hem2', 0.929, 0.013, ivory)
  }
  for (let s of [-1, 1]) {
    const sleeve = (u, v) => {
      let a = (s < 0 ? 1 - u : u) * tau,
        sh = style === 1 ? 0.142 : style === 2 ? 0.171 : 0.119
      let r =
        (skirt ? 0.066 : 0.071) + (skirt ? 0.019 : 0.007) * sin(PI * v) + 0.009 * cos(a * 5 + sin(v * PI))
      return V(
        s * (0.146 + sh * 0.792 * v + 0.645 * r * cos(a)),
        -0.092 - sh * 0.737 * v + 0.715 * r * cos(a),
        0.54 * r * sin(a) + 0.007 * v * cos(7 * u + v * 5),
      )
    }
    mx('sleeve' + s, lite ? 8 : 16, 5, sleeve)
    mx(
      'cuff' + s,
      lite ? 8 : 16,
      1,
      (u, v) => {
        let a = sleeve(u, 0.856 + 0.146 * v)
        a.z += 0.004 * sin(tau * u) * s
        a.y += 0.003 * cos(tau * u)
        return a
      },
      ivory,
      curtain,
    )
    if (!lite)
      mx(
        'cuff2' + s,
        16,
        1,
        (u, v) => {
          let a = sleeve(u, 0.778 + 0.049 * v)
          a.z += 0.004 * sin(tau * u) * s
          a.y += 0.003 * cos(tau * u)
          return a
        },
        shade,
        curtain,
      )
    if (!lite) {
      // Small rounded pointed collars over the top seam, bail and bow.
      mx(
        'bib' + s,
        10,
        4,
        (u, v) => {
          u = s > 0 ? 1 - u : u
          let x = 0.004 + 0.094 * u + 0.025 * v * sin(PI * u)
          return V(
            s * x,
            -0.026 + 0.015 * sin(PI * u) - 0.009 * u - 0.025 * v - 0.057 * v * sin(u * PI),
            0.052 + 0.013 * v + 0.009 * sin(u * PI),
          )
        },
        ivory,
        curtain,
      )
    }
  }
  if (!lite) {
    mx(
      'collarpipe',
      28,
      1,
      (u, v) => {
        let a = u * PI
        return V(0.13 * cos(a), -0.042 + 0.025 * sin(a) - 0.019 * v, 0.012 + 0.042 * sin(a) + 0.005 * v)
      },
      ivory,
      curtain,
    )
    for (let j = 0; j < 3; j++) {
      let p = profiles(0.25, 0.131 + j * 0.079)
      p.z += 0.006
      ell(Q(p), 0.007 * scale, 0.007 * scale, 0.0036 * scale, buttons, whiteTile, f.a)
    }
    if (skirt) {
      let ctr = profiles(0.223, 0.35)
      for (let s of [-1, 1])
        ell(
          Q(ctr.clone().add(V(0.023 * s, 0, 0.013))),
          0.027 * scale,
          0.018 * scale,
          0.008 * scale,
          shade,
          curtain,
          f.a,
        )
      ell(Q(ctr.clone().add(V(0, 0, 0.014))), 0.012, 0.015, 0.009, 0xf4e6c3, curtain, f.a)
    }
  }
}
function childrensStore(f, w) {
  const colors = [0x597480, 0xd7b174, 0xb6534c, 0xd2c7ac, 0xb995a3, 0x486257, 0x736166, 0xaa6a52],
    stored = geometrySeed.seed
  for (let k = 0; k < 2; k++) {
    let h = 2.831 - 1.016 * k
    bar(f, -2.293, h, -5.81, 2.304, h, -5.81, 0.019, 0x9c9a89)
    for (let j = 0; j < 8; j++) {
      let id = (j * 3 + k) % 10,
        style = (j + k) % 4 === 0 ? 1 : j === 3 ? 2 : 0
      littleOutfit(
        Fwd(f, -2.063 + j * 0.592 + range(-0.03, 0.032), -5.795, range(-0.164, 0.266)),
        h,
        id,
        range(0.752, 1.059),
        style,
        true,
      )
    }
  }
  exclude(f, 4.84, 0.647, 0, -5.945)
  rack(f, 0, 4.776, -5.939, [0.273, 0.641, 1.012, 3.178], 0.536)
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 2; j++) {
      let y = [0.279, 0.647][j],
        x = (i - 6) * 0.348
      let n = 4 + floor(r() * 3)
      for (let k = 0; k < n; k++) {
        let shade = pick(colors),
          g = Fwd(f, x + range(-0.018, 0.012), -5.896 + range(-0.036, 0.074), range(-0.092, 0.071))
        bx(g, 0, y + 0.028 + 0.048 * k, 0, 0.292, 0.047, 0.317, shade, curtain, true)
        bx(g, 0.066, y + 0.028 + 0.048 * k, 0.161, 0.057, 0.026, 0.003, 0xeadcbd, curtain)
      }
    }
  for (let s of [-1, 1]) {
    let g = Fwd(f, s * 1.436, -0.723, s * 0.023)
    for (let z of [-0.354, 0.239]) {
      let h = z < 0 ? 1.714 : 1.543
      for (let a of [-0.937, 0.937]) {
        bar(g, a, 0.206, z, a, h, z, 0.016, 0x968d7a)
        bar(g, a, 0.23, -0.48, a, 0.23, 0.294, 0.023, 0x776d5c)
        cap(g, a - 0.017, 0.199, z, a + 0.017, 0.199, z, 0.047, 0.047, 0x322b24, rubberMat, 9)
      }
      bar(g, -0.983, h, z, 0.983, h, z, 0.017, 0x9b8a74)
      if (z < 0) {
        for (let i = 0; i < 11; i++) {
          littleOutfit(
            Fwd(g, -0.826 + 0.163 * i, z, 1.16 + range(-0.15, 0.144)),
            h,
            (i + 2 + (s === 1 ? 3 : 0)) % 10,
            range(0.695, 0.916),
            i % 2 ? 1 : 2,
            true,
          )
        }
      } else {
        for (let i = 0; i < 3; i++) {
          let shade = (s < 0 ? [2, 0, 8] : [4, 1, 5])[i]
          littleOutfit(
            Fwd(g, -0.619 + i * 0.623, z, range(-0.14, 0.18)),
            h,
            shade,
            range(0.904, 1.021),
            (s < 0 ? [2, 0, 1] : [1, 0, 0])[i],
          )
        }
      }
    }
    exclude(g, 1.953, 1.02, 0, -0.018)
    let wall = Fwd(f, s * (w * 0.5 - 0.467), -1.676, (-s * PI) / 2)
    bar(wall, -0.877, 2.636, 0, 0.877, 2.636, 0, 0.019, 0xb7a588)
    for (let j = 0; j < 3; j++)
      littleOutfit(
        Fwd(wall, (j - 1) * 0.596, 0, range(-0.207, 0.184)),
        2.636,
        (j + (s === 1 ? 5 : 2)) % 10,
        0.957,
        j % 2,
        true,
      )
    let gap = Fwd(f, s * (w * 0.5 - 0.69), -0.583)
    board(
      gap,
      0,
      2.54,
      0.068,
      0.348,
      0.484,
      s < 0 ? '夏装\n新款' : '换季\n优惠',
      '#f8db9b',
      '#ac3325',
      'Swatow Hei',
      'card',
    )
  }
  board(f, 1.621, 3.284, -5.581, 1.485, 0.294, '零售　兼批发', '#e9cca5', '#bf422d')
  geometrySeed.seed = stored
}

export { childrensStore, cottonPrint, littleOutfit }
