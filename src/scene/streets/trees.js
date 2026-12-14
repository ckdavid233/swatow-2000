import {
  PI,
  T,
  V,
  atan2,
  canvasTex,
  cos,
  emit,
  floor,
  geometrySeed,
  max,
  min,
  mix,
  pick,
  r,
  range,
  sin,
  tau,
} from '../core/geometry.js'

// Each cut-out atlas entry is one little branch, with spaces between its leaves.
// Size in the world: 65-120 cm. Full boughs and roots have their own curved geometry.
function leafSprite(style) {
  return canvasTex(768, 768, (C) => {
    const hue = [
      [89, 130, 54],
      [86, 135, 71],
      [140, 157, 56],
      [126, 149, 52],
      [98, 129, 41],
      [71, 126, 58],
      [126, 146, 70],
      [153, 161, 63],
      [63, 113, 52],
    ]
    function leaf(x, y, t, L, b, col, offset) {
      C.save()
      C.translate(x, y)
      C.rotate(t)
      const shade = (c) => 'rgb(' + col.map((v) => min(248, floor(v * b * c))).join(',') + ')'
      const W = L * range(0.186, 0.307) * [0.83, 0.966, 1.013, 1.097][style]
      let bend = offset * L
      C.lineCap = 'round'
      C.lineWidth = 2.3
      C.strokeStyle = shade(0.791)
      C.beginPath()
      C.moveTo(-5, 0)
      C.lineTo(0.2 * L, 0.14 * bend)
      C.stroke()
      for (let e of [-1, 1]) {
        let gr = C.createLinearGradient(1, 0, 0.9 * L, bend)
        let lit = e < 0 ? 1.135 : 0.876
        gr.addColorStop(0, shade(lit * 0.74))
        gr.addColorStop(0.54, shade(lit))
        gr.addColorStop(1, shade(lit * 1.1))
        C.beginPath()
        C.moveTo(0, 0)
        C.bezierCurveTo(
          0.209 * L,
          e * W * 1.223,
          0.715 * L,
          e * W * 1.26 + 0.53 * bend,
          0.927 * L,
          0.92 * bend,
        )
        C.lineTo(L, bend)
        C.quadraticCurveTo(0.475 * L, 0.12 * bend, 0, 0)
        C.fillStyle = gr
        C.fill()
        C.strokeStyle = shade(lit * 0.891)
        C.lineWidth = 0.515
        for (let k = 1; k < 5; k++) {
          let u = k * 0.177
          C.beginPath()
          C.moveTo(u * L, bend * u * u)
          C.quadraticCurveTo(
            (u + 0.052) * L,
            e * W * 0.37 + bend * u * u,
            (u + 0.16) * L,
            e * W * 0.683 * sin(u * PI) + bend * (u + 0.17) ** 2,
          )
          C.stroke()
        }
      }
      C.beginPath()
      C.moveTo(0, 0)
      C.quadraticCurveTo(0.5 * L, 0.125 * bend, L, bend)
      C.lineWidth = 0.947
      C.strokeStyle = shade(1.243)
      C.stroke()
      C.restore()
    }
    let tipX = range(307, 441),
      slope = (tipX - 380) / 574
    function twig(x, y, xx, yy, d, n, v) {
      let g = range(-24, 25),
        dx = xx - x,
        dy = yy - y,
        angle = atan2(dy, dx)
      function sample(t) {
        return [x + dx * t + 4 * g * t * (1 - t), y + dy * t]
      }
      C.beginPath()
      C.moveTo(x, y)
      C.quadraticCurveTo(0.5 * (x + xx) + 2 * g, 0.5 * (y + yy), xx, yy)
      C.strokeStyle = d > 5 ? '#76543b' : '#6f663a'
      C.lineWidth = d
      C.stroke()
      for (let i = 0; i < n; i++) {
        let k = i % 2 ? 1 : -1,
          u = (i + range(0.45, 0.87)) / n,
          a = angle + k * range(0.54, 1.529) * (1 - u * 0.283),
          [x0, y0] = sample(u),
          L = range(52, 112) * [0.942, 0.86, 1.03, 1][style],
          xy = [x0 + cos(a) * L, y0 + sin(a) * L]
        if (min(...xy) < 14 || max(...xy) > 757) continue
        leaf(x0, y0, a, L, v * range(0.722, 1.22), pick(hue), range(-0.214, 0.151))
      }
    }
    twig(380, 763, tipX, 124, 7, 9, 0.75)
    for (let k = 0; k < 9; k++) {
      let y = range(634, 667) - k * 59.4,
        x = 380 + slope * (763 - y),
        o = (k % 2 ? 1 : -1) * (style % 2 ? 1 : -1)
      let tx = x + o * range(129, 267) * (0.62 + 0.52 * sin((PI * k) / 9)),
        ty = y - range(75, 202)
      twig(x, y, tx, ty, range(3, 5), 6 + floor(r() * 5), range(0.78, 1.18))
      if (k % 2 || style === 1) {
        let u = 0.474,
          ax = mix(x, tx, u),
          ay = mix(y, ty, u)
        twig(ax, ay, ax + o * range(69, 125), ay + range(-21, 80), 2.8, 4 + floor(r() * 3), 0.971)
      }
    }
  })
}
const faceGeo = new T.PlaneGeometry(1, 1, 1, 1)
const leaves = [0, 1, 2, 3].map((i) => {
  let m = new T.MeshLambertMaterial({ map: leafSprite(i), alphaTest: 0.29, side: T.DoubleSide })
  m.name = 'leaves'
  return m
})
// Separate the tree nursery from the deterministic distribution of shop fronts.
geometrySeed.seed = 269169442
const capColors = [
  0xddd6b5, 0xb9d3b6, 0xcac99c, 0xd1d49f, 0xded587, 0xd4d8ab, 0xa1c0a5, 0xa8c392, 0xb1bb90, 0xb3c598,
]
function card(p, scale, color, i, shadow = true) {
  let q = new T.Quaternion().setFromEuler(new T.Euler(range(-1.42, 1.42), range(0, tau), range(-3, 3), 'YXZ'))
  emit(faceGeo, leaves[i], color, p, V(scale, scale * range(0.753, 1.15), 1), q, shadow)
}
const trees = []

export { capColors, card, faceGeo, leaves, trees }
