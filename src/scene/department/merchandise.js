import { Fwd, PI, bankID, range, source } from '../core/geometry.js'
import { fans } from '../props/appliances.js'
import { wallClock } from '../shops/barber.js'
import { STORE } from '../../shared/department.js'
import { hall } from './layout.js'
import { counter, ticket, wayboard, endSign, cabinet, poster } from './display.js'
import { deskFan, stereo, valveRadio } from './electrics.js'
import { thermos, kettle, enamelCup, basin, sweetsJar, packageBox } from './housewares.js'
import { clothingRack, bolts, folded, plush, paymentDesk } from './haberdashery.js'
import { clockworkDisplay, tinBus } from './clockwork.js'

// Goods are staged by floor rather than copied into every bay. The aisle to
// the lift, the landing and the view across the void stay clear.
const fr = (x, z, a = 0) => Fwd(hall, x, z, a)
const y1 = STORE.level1,
  y2 = STORE.level2,
  oak = 0x78412c,
  jade = 0x456155
const pickCup = [0x658777, 0x425f67, 0xaf4636, 0xbb9a58, 0x2c6356, 0xc5bb8d]
function shelfGoods(f, ys, width, mode) {
  for (let k = 0; k < ys.length; k++) {
    let h = ys[k],
      t = mode[k % mode.length]

    const pitch =
      {
        electrics: 0.862,
        thermal: 0.322,
        box: 0.394,
        basins: 0.467,
        teakettle: 0.433,
        terry: 0.51,
        figures: 0.47,
        desk: 0.487,
      }[t] || 0.35
    const bays = Math.floor(width / 1.546) + 1,
      w = width / bays,
      len = Math.max(1, Math.floor((w - 0.104) / pitch))
    for (let j = 0; j < bays; j++) {
      for (let i = 0; i < len; i++) {
        const o = i + j * len + k * 7
        if ((o + 2 * k) % 13 === 12 && len > 2) continue
        const x = (j - bays * 0.5 + 0.5) * w + ((i - (len - 1) / 2) * (w - 0.122)) / len
        if (t === 'box') {
          const height = [0.297, 0.183, 0.143, 0.366][o % 4]
          const q = shelfGap(ys, k)
          for (let row = 0; row < Math.min(3, Math.floor((q - 0.038) / (height + 0.003))); row++)
            packageBox(
              f,
              x,
              h + (height + 0.003) * row,
              0.058,
              0.263,
              height,
              0.277,
              o % 12,
              range(-0.045, 0.026),
              row === 0 || q > 0.5,
            )
        } else if (t === 'electrics')
          stereo(f, x, h, 0.064, range(-0.049, 0.051), false, o % 3 === 1 ? 0x836042 : 0x303738)
        else if (t === 'thermal') thermos(f, x, h, 0.075, o, range(-0.229, 0.135), false)
        else if (t === 'basins')
          for (let l = 0; l < 2 + (o % 4); l++) basin(f, x, h + 0.0515 * l, 0.011, o + l)
        else if (t === 'teakettle') kettle(f, x, h, 0.049, 0.449 + range(-0.203, 0.073), pickCup[o % 6])
        else if (t === 'terry') folded(f, x, h, 0.023, 0.336, 4 + (o % 4), o, o % 2 === 0)
        else if (t === 'desk') deskFan(f, x, h, 0.007, range(-0.233, 0.166), false, false, pickCup[o % 6])
        else if (t === 'figures') {
          if (o % 3 === 0 || o % 5 === 0) packageBox(f, x, h, 0.127, 0.279, 0.226, 0.191, 11)
          else if (o % 4 === 1)
            tinBus(f, x, h, 0.089, range(-0.447, 0.411), o % 3 ? 0xa6391f : 0x28545a, false)
          else
            plush(
              f,
              x,
              h,
              0.015,
              0.263 + 0.032 * (o % 4),
              range(-0.349, 0.162),
              [0xb2844f, 0xb89b75, 0x9b5638, 0xd3b997][o % 4],
              o % 3 === 2,
            )
        }
      }
      if (j % 2 === 0)
        ticket(
          f,
          (j + 0.514) * w - width / 2,
          h - 0.027,
          0.274,
          ['￥ 16.80', '￥ 9.20', '￥ 22.60', '￥ 12.50', '￥ 3.80'][k % 5],
          0.13,
          0.047,
        )
    }
  }
}
function shelfGap(ys, k) {
  return k ? ys[k] - ys[k - 1] : ys[1] - ys[0]
}
function stockWall(y, x, z, a, width, rows, title, tone = 0x9d7346, top = false) {
  let f = fr(x, z, a)
  const levels = cabinet(f, y, width, 2.544, rows.length, tone, top)
  shelfGoods(f, levels, width, rows)
  endSign(f, y + 3.033, 0, -0.118, title, 0.348)
}
function belowGlass(f, y, w, theme) {
  const bays = Math.max(2, Math.round(w / 1.31))
  const pitch = (w - 0.072) / bays
  for (let i = 0; i < bays; i++) {
    let x = pitch * (i - (bays - 1) / 2)
    for (let k of [0, 1]) {
      let n = theme === 2 ? 3 : 4
      for (let j = 0; j < n; j++) {
        let u = x + ((j + 0.5 - n / 2) * (pitch - 0.052)) / n,
          t = i * 3 + k * 7 + j
        const H = y + (k ? 0.638 : 0.36)
        if (theme === 0 && k && j === 1) enamelCup(f, u, H, 0.178, t, 0.126, true)
        else if (theme === 1 && k) tinBus(f, u, H, 0.182, 0.057 * t, t % 2 ? 0xb83225 : 0x356863, false)
        else if (theme === 2) folded(f, u, H, 0.119, 0.26, 3 + (t % 3), t, k === 1)
        else
          packageBox(
            f,
            u,
            H,
            0.103,
            Math.min(0.229, (pitch - 0.12) / n),
            0.132 + 0.024 * (t % 3),
            0.215,
            theme === 3 ? 7 - (t % 3) : theme === 1 ? 10 + (t % 2) : t % 10,
            range(-0.041, 0.029),
            true,
          )
      }
    }
    ticket(f, x + 0.043, y + 0.619, 0.376, ['￥ 3.80', '￥ 1.20', '￥ 2.60', '￥ 5.80', '￥ 8.50'][i % 5])
  }
}
function counterRadios() {
  const f = fr(-3.587, -7.69, 0),
    w = 3.406,
    start = counter(f, y1, w, 0.748, jade)
  belowGlass(f, y1, w, 0)
  stereo(f, -1.069, start, 0.023, 0.066, true)
  valveRadio(f, 0.841, start, 0.079, -0.12, true)
  deskFan(f, -0.103, start, 0.029, -0.27, false, true, 0x86a997)
  for (let k = 0; k < 3; k++)
    packageBox(f, 1.427, start + 0.074 * k, -0.051, 0.241, 0.073, 0.169, 8, -0.087 + 0.021 * k)
  ticket(f, -1.209, start + 0.061, 0.303, '双卡收录机', 0.234, 0.084)
  ticket(f, 0.839, start + 0.07, 0.271, '收音机', 0.16, 0.078)
  wayboard(-3.686, 2.994, -7.976, '家 用 电 器', 1.768, -0.023, 0.363, true)
  source(f(0.198, start + 1.026, 0.764), 0xffe2b6, 2.367, 3.686, 'tube')
  source(f(-0.793, start + 0.517, -0.612), 0xf1eac5, 1.293, 2.258, 'tube')
}
function sweetsCase() {
  const y = y1,
    x = 1.907,
    z = -7.668,
    w = 3.189
  const f = fr(x, z, -PI / 2),
    h = counter(f, y, w, 0.745, 0x77402c)
  belowGlass(f, y, w, 3)
  for (let k = 0; k < 6; k++) {
    let a = -1.347 + 0.381 * k
    if (k !== 3) sweetsJar(f, a, h, 0.099, k, k === 1 || k === 2 || k === 4)
    else packageBox(f, a, h, 0.022, 0.217, 0.28, 0.242, 7)
    if (k % 2 === 0) sweetsJar(f, a + 0.123, h, -0.174, k + 1)
  }
  for (let k = 0; k < 4; k++)
    packageBox(f, 1.169, h + 0.099 * k, -0.068, 0.346, 0.098, 0.273, 2, -0.123 + 0.07 * k)
  ticket(f, 0.01, h + 0.048, 0.338, '散装糖果　称重', 0.28, 0.093)
  wayboard(x, 3.135, z, '糖 果 饼 食', 1.391, -1.051, 0.321, false)
  source(f(0.047, h + 0.916, 0.723), 0xffd191, 2.33, 3.64, 'tube')
}
function downstairs() {
  bankID(106, 'department')
  const y = y1
  counterRadios()
  sweetsCase()
  stockWall(y, -12.939, -12.165, PI / 2, 4.847, ['box', 'electrics', 'box', 'electrics'], '收录机　收音机')
  stockWall(y, -12.934, -16.655, PI / 2, 3.901, ['box', 'thermal', 'desk'], '电风扇', 0x557469)
  stockWall(y, -8.736, -18.417, 0, 6.887, ['box', 'teakettle', 'thermal', 'basins'], '五 金 搪 瓷', 0x9b7962)
  stockWall(y, 12.925, -12.315, -PI / 2, 4.84, ['box', 'terry', 'teakettle', 'thermal'], '日用百货', 0x627b69)
  stockWall(y, 12.933, -16.708, -PI / 2, 3.711, ['terry', 'box', 'box', 'terry'], '床上用品')
  stockWall(y, 9.776, -18.396, 0, 5.496, ['terry', 'terry', 'box', 'terry'], '毛 巾 枕 巾', 0x986c49)
  const f = fr(-9.074, -12.563, PI / 2)
  let W = 4.111,
    Y = counter(f, y, W, 0.746, oak)
  belowGlass(f, y, W, 0)
  for (let j = 0; j < 4; j++) {
    thermos(f, j * 0.322 + 0.758, Y, -0.102, j, 0.141 * j, true)
    if (j < 3) enamelCup(f, 0.623 + j * 0.391, Y, 0.195, j, -0.143 * j, true)
  }
  kettle(f, -0.802, Y, -0.033, 0.22, 0xb34634)
  for (let i = 0; i < 3; i++) basin(f, -1.541, Y + 0.0534 * i, 0.063, i, i === 2)
  for (let k = 0; k < 2; k++)
    packageBox(f, -0.099, Y + k * 0.161, 0.013, 0.356, 0.16, 0.254, 4, -0.163 + k * 0.074)
  const j = fr(9.535, -12.523, -PI / 2)
  W = 4.134
  Y = counter(j, y, W, 0.744, jade)
  belowGlass(j, y, W, 0)
  for (let i = 0; i < 4; i++) folded(j, -1.715 + 0.454 * i, Y, -0.008, 0.397, 3 + i, i, true)
  for (let k of [0, 1, 2])
    deskFan(j, 0.486 + 0.624 * k, Y, -0.037, -0.217 + 0.222 * k, false, false, pickCup[k])
  wayboard(9.382, 3.183, -12.3, '日用百货', 1.796, -1.184)
  wayboard(-8.934, 3.357, -12.781, '搪瓷制品', 1.786, 0.831)
  const till = fr(0.769, -13.122, -PI / 2),
    top = counter(till, y, 2.713, 0.748, 0x955032)
  belowGlass(till, y, 2.713, 3)
  paymentDesk(till, 2.717, top)
  wayboard(0.535, 3.074, -13.331, '收 款 处', 1.31, -0.18, 0.347, true)
  wallClock(hall, 2.128, 2.914, -9.809)
  fans(hall, -5.742, 2.683, -9.812, 0.303, 2)
  fans(hall, 7.653, 2.645, -9.812, 0.293, 1)
  poster(hall, 2.147, 1.963, -9.774, '明码\n标价', '欢迎监督', 1, 0.367, 0.497)
  poster(hall, -5.739, 1.899, -9.768, '中秋\n展销', '名优商品', 0, 0.381, 0.531)
  poster(hall, 5.734, 2.447, -10.216, '百货大楼\n二楼商场', '针织　玩具　文具', 0, 1.201, 1.477)
  poster(hall, -0.02, 2.319, -18.78, '迎中秋\n庆国庆', '特价展销', 2, 1.162, 1.677)
  poster(
    Fwd(hall, 2.451, -12.822, -PI / 2),
    0,
    2.503,
    0.017,
    '文明经商\n礼貌待客',
    '百货大楼',
    2,
    1.491,
    0.91,
  )
  deskFan(hall, -6.458, y, -14.956, -0.453, true, true, 0x7aa291)
  deskFan(hall, 7.011, y, -10.389, -0.771, true, false, 0xd0ba93)
}
function upstairs() {
  bankID(106, 'department')
  const y = y2
  stockWall(
    y,
    12.937,
    -11.954,
    -PI / 2,
    4.885,
    ['box', 'figures', 'figures', 'figures'],
    '儿童玩具',
    0x924929,
  )
  stockWall(y, 12.929, -16.433, -PI / 2, 4.02, ['box', 'box', 'figures', 'figures'], '文体用品', 0x435d56)
  stockWall(y, 9.888, -18.326, 0, 5.331, ['box', 'box', 'figures'], '电动玩具', 0x645543)
  stockWall(y, -12.907, -12.239, PI / 2, 4.665, ['terry', 'terry', 'box', 'terry'], '针 棉 织 品', 0x626d53)
  stockWall(y, -12.909, -16.582, PI / 2, 3.863, ['terry', 'terry', 'terry', 'box'], '床 单 被 套', 0x956436)
  stockWall(y, -8.951, -18.39, 0, 6.452, ['box', 'terry', 'box', 'terry'], '棉　布', 0x678073)
  clockworkDisplay()
  const f = fr(9.363, -14.339, -0.172)
  let width = 3.611,
    h = counter(f, y, width, 0.748, 0x874b32)
  belowGlass(f, y, width, 1)
  for (let k = -2; k <= 2; k++) {
    const x = 0.661 * k
    if (k === -1 || k === 0) plush(f, x, h, -0.033, 0.447 - k * 0.081, -0.462 + 0.339 * k, 0xc69860, k === 0)
    else packageBox(f, x, h, -0.097, 0.421, 0.232, 0.238, 11, 0.065 * k)
    tinBus(f, x + 0.148, h, 0.212, -0.19 - 0.135 * k, k % 2 ? 0xb53526 : 0x2d645c, true)
  }
  wayboard(9.288, 7.395, -12.965, '儿 童 玩 具', 1.793, -0.724, 0.393, true)
  wayboard(9.016, 7.417, -8.244, '针织　玩具', 1.671, -0.839)
  const g = fr(-8.056, -12.621, PI / 2)
  width = 4.17
  h = counter(g, y, width, 0.747, 0x39605b)
  belowGlass(g, y, width, 2)
  bolts(g, -0.766, h, -0.018, 2.312, 10)
  for (let k = 0; k < 3; k++) folded(g, 0.79 + k * 0.434, h, 0.092, 0.379, 5 + k, 2 + k, true)
  wayboard(-8.179, 7.378, -12.587, '棉　布　柜', 1.677, 1.082)
  clothingRack(fr(-8.239, -6.923, 0.308), y, 2.447)
  clothingRack(fr(-7.839, -4.897, 0.295), y, 2.329, [8, 1, 5, 6, 2, 0, 7])
  clothingRack(fr(4.039, -5.622, -0.157), y, 2.575, [5, 4, 7, 1, 0, 2, 7, 9])
  const q = fr(0.392, -13.592, -PI / 2)
  width = 2.089
  h = counter(q, y, width, 0.747, 0x4c645c)
  belowGlass(q, y, width, 2)
  for (let i = 0; i < 4; i++) folded(q, -0.688 + 0.437 * i, h, 0.042, 0.346, 3 + i, i, true)
  wayboard(-0.035, 7.365, -13.636, '毛 巾 织 物', 1.325, -0.361)
  deskFan(hall, -5.761, y, -9.207, 0.319, true, true, 0x547669)
  wallClock(hall, -5.738, y + 2.719, -9.801)
  fans(hall, 7.652, y + 2.569, -9.811, 0.294, 2)
  poster(hall, 7.635, y + 1.847, -9.77, '儿 童\n玩 具', '铁皮小汽车', 0, 0.364, 0.572)
  poster(hall, 2.146, y + 1.906, -9.775, '中 秋\n灯 会', '月圆人团圆', 2, 0.371, 0.561)
  poster(hall, 3.951, y + 1.832, -18.79, '中 秋 佳 节\n合 家 欢 乐', '二楼玩具专柜', 0, 1.56, 1.725)
}
export function fillShelves() {
  downstairs()
  upstairs()
}
