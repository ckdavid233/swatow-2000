import { createCanvas } from '@napi-rs/canvas'

// This cutter is only sampled during mesh construction. Its output is a
// physical displacement in millimetres; there is no printed character decal.
const { sin, cos, PI, max, sqrt } = Math
const tau = 2 * PI
export function outline(angle, amount = 1) {
  const c = cos(angle),
    s = sin(angle),
    tip = max(0, c),
    foot = max(0, -c)
  // The crown of the peach is pinched towards one side. The two lobes meet
  // at a shallow fold where the rice was pressed into the heel of the mould.
  const x = 53.1 * s * (1 - 0.285 * c - 0.235 * tip ** 5) + 10.4 * tip ** 11 - 1.41 * foot ** 7
  const z = -57.3 * c - 16.9 * tip ** 10 + 3.7 * foot ** 5 - 9.91 * foot ** 36
  return [amount * x, amount * z]
}
let press
function carve() {
  const size = 800,
    zoom = 5,
    cn = createCanvas(size, size),
    g = cn.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, size, size)
  g.translate(size / 2, size / 2)
  g.scale(zoom, zoom)
  g.strokeStyle = g.fillStyle = '#fff'
  g.lineJoin = 'round'
  g.lineCap = 'round'
  function track(points, w = 1.4, closed = false) {
    g.lineWidth = w
    g.beginPath()
    for (const [i, [x, z]] of points.entries()) i === 0 ? g.moveTo(x, z) : g.lineTo(x, z)
    if (closed) g.closePath()
    g.stroke()
  }
  function dot(x, y, r) {
    g.beginPath()
    g.arc(x, y, r, 0, tau)
    g.fill()
  }
  function ring(x, y, r, w) {
    g.beginPath()
    g.arc(x, y, r, 0, tau)
    g.lineWidth = w
    g.stroke()
  }
  for (const [r, w] of [
    [0.904, 2.56],
    [0.811, 1.24],
    [0.764, 1.52],
  ]) {
    track(
      Array.from({ length: 261 }, (_, i) => outline((tau * i) / 260, r)),
      w,
      true,
    )
  }
  for (let i = 0; i < 76; i++) {
    const [x, z] = outline((tau * i) / 76, 0.857)
    dot(x, z, 0.89)
  }
  g.save()
  g.translate(0.29, 1.1)
  ring(0, 0, 23.6, 2.03)
  ring(0, 0, 20.72, 1.12)
  // 壽, hand cut in a round seal. Rounded graver ends and deliberately
  // unequal stroke lengths give the rice room to spread during steaming.
  for (const p of [
    [
      [-7.9, -14.5],
      [8.11, -14.5],
    ],
    [
      [0.14, -17.45],
      [0.14, -11.28],
    ],
    [
      [-10.67, -10.68],
      [10.61, -10.68],
    ],
    [
      [-13.19, -7.32],
      [13.05, -7.32],
      [12.65, -3.62],
    ],
    [
      [-12.63, -7.13],
      [-12.8, -3.62],
    ],
    [
      [-9.31, -4.13],
      [9.11, -4.13],
    ],
    [
      [0, -4.09],
      [0, -0.68],
    ],
    [
      [-10.33, -0.51],
      [10.25, -0.51],
    ],
    [
      [-15.66, 2.81],
      [15.92, 2.81],
    ],
    [
      [-12.2, 6.25],
      [-3.04, 6.25],
      [-3.04, 12.94],
      [-9.19, 12.94],
      [-12.2, 10.13],
      [-12.2, 6.2],
    ],
    [
      [0.37, 6.37],
      [14.24, 6.37],
    ],
    [
      [8.87, 3.06],
      [8.87, 13.03],
      [6.13, 15.33],
      [-0.58, 15.33],
    ],
    [
      [1.57, 9.48],
      [3.81, 11.55],
    ],
  ])
    track(p, 1.81)
  g.restore()
  // Scrolls, the two peach leaves, and pierced pearls on the wooden die.
  function scroll(x, y, angle, r, s = 1) {
    const pts = []
    for (let i = 0; i <= 72; i++) {
      const k = i / 72,
        t = angle + s * k * 8.68,
        d = r * (1 - 0.894 * k)
      pts.push([x + cos(t) * d, y + sin(t) * d])
    }
    track(pts, 1.62)
  }
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, 1)
    scroll(32.34, 4.4, -1.84, 8.6)
    scroll(25.86, 23.74, 1.16, 9.79, -1)
    scroll(12.85, 32.19, 2.08, 8.74)
    scroll(22.8, -21.11, -1.82, 7.09)
    track(
      [
        [3.21, 27.87],
        [0, 33.27],
        [-0.35, 37],
      ],
      1.51,
    )
    track(
      [
        [34.42, -8.71],
        [33.02, -15.24],
        [29.41, -21.49],
      ],
      1.36,
    )
    track(
      [
        [3, -25.9],
        [8.94, -27.91],
        [14.18, -32],
        [14.81, -38.08],
        [9.64, -36.58],
        [5.4, -33.34],
        [3, -25.9],
      ],
      1.84,
    )
    track(
      [
        [3.4, -26.63],
        [11.65, -35],
      ],
      1.03,
    )
    for (let i = 0; i < 6; i++) {
      const t = 0.45 + i * 0.119
      dot(37 * sin(t), -34 * cos(t), 0.96)
    }
    g.restore()
  }
  track(
    [
      [-0.12, -24.9],
      [-0.42, -32.16],
      [1.58, -39.66],
      [6.61, -49.79],
    ],
    1.93,
  )
  track(
    [
      [-6.28, -38.69],
      [-6.07, -43.06],
      [-2.17, -47.77],
      [1.18, -48.18],
    ],
    1.34,
  )
  const rgba = g.getImageData(0, 0, size, size).data
  // Round over the carved edges by a little less than half a millimetre.
  const tmp = new Float32Array(size * size),
    data = new Float32Array(size * size)
  const kernel = [1, 4, 8, 13, 17, 19, 17, 13, 8, 4, 1],
    total = kernel.reduce((s, n) => s + n)
  for (let i = 5; i < data.length - 5; i++) {
    let v = 0
    for (let k = 0; k < 11; k++) v += rgba[(i + k - 5) * 4] * kernel[k]
    tmp[i] = v / (255 * total)
  }
  for (let i = 5 * size; i < data.length - 5 * size; i++) {
    let v = 0
    for (let k = 0; k < 11; k++) v += tmp[i + (k - 5) * size] * kernel[k]
    data[i] = v / total
  }
  return (x, z) => {
    const u = size / 2 + x * zoom,
      v = size / 2 + z * zoom,
      a = u | 0,
      b = v | 0
    if (a < 1 || b < 1 || a >= size - 1 || b >= size - 1) return 0
    const i = b * size + a
    return (
      ((1 - u + a) * data[i] + (u - a) * data[i + 1]) * (1 - v + b) +
      ((1 - u + a) * data[i + size] + (u - a) * data[i + size + 1]) * (v - b)
    )
  }
}
export function stamp(x, z) {
  press ??= carve()
  return press(x, z)
}

// A continuous crown with a soft roll at the edge and a slightly flattened
// griddle face. All quantities other than the radial fraction are mm.
export function body(angle, r, seed, fried) {
  const [X, Z] = outline(angle, r)
  const bulge = sin(X * 0.087 + seed + Z * 0.121) * 0.67 + 0.42 * sin(Z * 0.263 + X * 0.132 + seed)
  const fold = sin(angle * 11 + 0.7 * seed) + 0.353 * cos(angle * 27 + seed) + 0.118 * sin(54 * angle)
  const human = 1 + r ** 2 * (0.0122 * fold + 0.021 * sin(3 * angle + seed))
  const x = X * human,
    z = Z * human
  const crest = stamp(X + 0.529 * sin(0.17 * Z), Z + 0.218 * sin(0.21 * X))
  const edge = sqrt(max(0, 1 - r ** 6.32))
  const centre = 1 - 0.083 * r * r
  const y =
    5.67 +
    (fried ? 14.47 : 17.44) * centre * edge +
    bulge * (fried ? 0.486 : 0.96) +
    fold * 0.673 * r ** 4 +
    crest * (fried ? 1.257 : 1.842)
  const contact = (1 - 0.482 * r ** 3) * edge
  return { x, y, z, crest, contact }
}
