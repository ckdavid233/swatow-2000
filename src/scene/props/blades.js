import { Fwd, PI, bar, bx, cap, ell, face, metal, source } from '../core/geometry.js'
import { roadRail, textSign } from '../core/signs.js'
import { bulbMat } from '../../materials/arcade.js'

// Projecting shop boards sit over the fascia and remain legible from both walking directions.
function streetBlade(f, w, id) {
  let lookup = {
    18: ['南洋杂货', 3],
    24: ['粽球', 0],
    26: ['顺兴鞋店', 1],
    28: ['小食', 2],
    41: ['飘香', 0],
    47: ['冲印', 2],
    51: ['理发', 1],
    54: ['钟表', 3],
    76: ['家电维修', 3],
    100: ['修鞋', 2],
  }
  let [letters, hue] = lookup[id],
    length = letters.length
  let W = length > 2 ? 0.694 : 0.748,
    H = 0.629 * length + 0.27
  let y = 4.915 + H * 0.5 + (id % 3) * 0.096,
    z = 3.99,
    x = (w * 0.5 - 0.205) * (id === 41 || id === 24 ? -1 : 1)
  let g = Fwd(f, x, z, PI * 0.5)
  let c = [
    ['#275344', '#ffdd95'],
    ['#802625', '#ffeac1'],
    ['#f3dfab', '#98251d'],
    ['#2e4039', '#f3d08b'],
  ][hue]
  let ink = textSign(letters, ...c, 'Swatow Kai', 'shop', true)
  for (let h of [-H * 0.38, H * 0.38]) {
    bx(f, x, y + h, 3.118, 0.186, 0.26, 0.145, 0x4c4334, roadRail)
    bar(f, x, y + h, 3.118, x, y + h, 3.951, 0.027, 0x594e3e, roadRail, 7)
    bar(f, x, y + h + 0.243, 3.144, x, y + h, 3.642, 0.017, 0x4c4733, metal, 6)
  }
  bx(g, 0, y, 0, W + 0.048, H + 0.047, 0.129, 0x644f35, roadRail)
  for (let s of [0, PI]) {
    let view = Fwd(g, 0, 0, s)
    face(view, 0, y, 0.068, W, H, ink)
    for (let h of [-H / 2, H / 2]) bx(view, 0, y + h, 0.076, W + 0.061, 0.026, 0.032, 0x9e845c, metal)
    for (let i of [-1, 1]) {
      bx(view, i * W * 0.495, y, 0.071, 0.031, H + 0.027, 0.019, 0x927656, metal)
      for (let h of [H * 0.437, 0, -H * 0.431])
        cap(view, i * W * 0.423, y + h, 0.068, i * W * 0.423, y + h, 0.082, 0.011, 0.009, 0x8c6c41, metal, 5)
    }
    if ([24, 26, 41, 28].includes(id)) {
      let yt = y + H * 0.51
      bar(view, 0, yt + 0.031, 0.012, 0, yt + 0.117, 0.234, 0.014, 0x4e493b)
      bar(view, 0, yt + 0.117, 0.234, 0, yt + 0.034, 0.337, 0.014, 0x4e493b)
      cap(view, 0, yt + 0.013, 0.334, 0, yt + 0.079, 0.334, 0.086, 0.032, 0x4b4a3d, metal, 10)
      ell(view(0, yt - 0.011, 0.334), 0.031, 0.04, 0.031, 0xfdbd74, bulbMat)
      source(
        view(0, yt - 0.086, 0.334),
        0xffce8c,
        0.743,
        3.241,
        'sign',
        view(0, -1, -0.19).sub(view(0, 0, 0)),
      )
    }
  }
}

export { streetBlade }
