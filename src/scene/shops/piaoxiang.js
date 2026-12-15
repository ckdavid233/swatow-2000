import {
  getMaterial,
  Fwd,
  bx,
  cap,
  ell,
  metal,
  source,
  clamp,
  cos,
  exp,
  min,
  sin,
  surface,
  bar,
  sqrt,
  pick,
  r,
  tau,
  PI,
  bankID,
  exclude,
  phase,
  section,
} from '../core/geometry.js'
import { bronzeWords, bicycleChrome, circularStrip } from '../core/lettering.js'
import { bentRack, scratchLine } from '../core/metalwork.js'
import { bulbMat, wood } from '../../materials/arcade.js'
import { oldGauze, amberRice, liquid, oiledWok, soot } from '../../materials/food.js'
import { wheelRing, lathe, enamel, sauce, holder, tinpot } from '../props/utensils.js'
import { cork, roadRail, rubberMat } from '../core/signs.js'
import { kernel } from '../food/zongzi.js'
import { oldEnamel } from '../../materials/tableware.js'
import { panFried, crock } from '../props/tableware.js'
import { pressed } from '../core/rounded.js'
import { glazePot } from '../architecture/window-dressing.js'

// The former Xu clan hall at 39 Guoping Road interrupts a run of tall
// arcades. Low tile gable, granite corner posts and open glazed vent blocks.
const ventOlive = 0x647457,
  greenBrick = getMaterial('vent-ceramic')
const teaGranite = getMaterial('mottled-stone'),
  teaPorcelain = getMaterial('stained-tile')
function canteenSign(f, x, y, z, w, h, name, bg, gold, style = 'kai', md = teaGranite) {
  let g = Fwd(f, x, z)
  bx(g, 0, y, -0.064, w + 0.076, h + 0.082, 0.142, bg, md)
  for (let s of [-1, 1]) {
    bx(g, s * (w * 0.5 + 0.002), y, 0.029, 0.044, h + 0.073, 0.097, 0x938063, metal, true)
    bx(g, 0, y + s * (h * 0.5 + 0.004), 0.029, w + 0.071, 0.052, 0.095, 0xaa9978, metal, true)
    for (let j of [-1, 1])
      cap(
        g,
        s * (w * 0.5 - 0.034),
        y + j * (h * 0.5 - 0.052),
        0.027,
        s * (w * 0.5 - 0.034),
        y + j * (h * 0.5 - 0.052),
        0.051,
        0.011,
        0.009,
        0x6d5036,
        metal,
        7,
      )
  }
  bronzeWords(g, name, 0, y + 0.004, 0.021, w * 0.814, h * 0.658, style, gold, 0.066)
  for (let s of [-1, 1]) {
    let xx = w * 0.317 * s
    bentRack(
      g,
      [
        [xx, y + h * 0.511, -0.018],
        [xx, y + h * 0.699, 0.157],
        [xx, y + h * 0.73, 0.547],
        [xx, y + h * 0.659, 0.722],
      ],
      0.012,
      0x655743,
      metal,
      13,
      7,
    )
    cap(g, xx, y + h * 0.677, 0.723, xx, y + h * 0.604, 0.689, 0.041, 0.096, 0x5a5a50, metal, 17)
    ell(g(xx, y + h * 0.612, 0.667), 0.081, 0.026, 0.069, 0xffdfb4, pearlSafe())
    source(g(xx, y + h * 0.476, 0.684), 0xffe0a9, 1.835, 4.03, 'awning', g(0, -0.683, -0.871).sub(g(0, 0, 0)))
  }
}
function pearlSafe() {
  return bulbMat
}
function ruchedTowel(g, x, y, z, A, clr) {
  let f = Fwd(g, x, z, A)
  const p = (u, v, d = 0) => {
    let a = 0.022 * sin(12 * u) + 0.007 * sin(39 * u),
      b = 0.00191 * cos(14 * v + 4 * u)
    let t = clamp((v - 0.382) * 1.62),
      w = 1 - exp(-26 * t)
    return f(
      (u - 0.5) * 0.243 + 0.019 * t * sin(4 * v) + 0.009 * v,
      y + 0.006 + a * 0.23 + b - 0.245 * t * w + d,
      0.165 * min(v / 0.382, 1) + 0.024 * w + a * (0.116 + 0.963 * t) + 0.004 * sin(13 * v),
    )
  }
  surface(29, 26, p, oldGauze, clr)
  for (let t of [0.038, 0.069, 0.916])
    surface(28, 2, (u, v) => p(u, t + 0.017 * v, 0.0011), oldGauze, 0x8e3929)
}
function skimmer(g, x, y, z, A) {
  let f = Fwd(g, x, z, A)
  const p = (u, w) => f(u, y + (0.059 * u * u) / 0.01 + (0.063 * w * w) / 0.01, w)
  for (let s = -4; s <= 4; s++) {
    let u = s * 0.02,
      r = sqrt(0.093 ** 2 - u * u)
    for (let j = 0; j < 2; j++)
      scratchLine(
        14,
        (t) => (j ? p(u, (t * 2 - 1) * r) : p((t * 2 - 1) * r, u)),
        0.00105,
        0xa39f8b,
        bicycleChrome,
        4,
      )
  }
  wheelRing(f, 0, y + 0.053, 0, 0.095, 0.0037, 0xacac9e, bicycleChrome, 32, 6)
  bar(f, 0.087, y + 0.046, 0, 0.276, y + 0.155, 0, 0.0059, 0x959c93, bicycleChrome, 8)
  cap(f, 0.262, y + 0.145, 0, 0.459, y + 0.272, 0, 0.012, 0.015, 0x7c482d, wood, 9)
}
function oldCooktop(b, w, isRice) {
  let C = isRice ? 0x956a44 : 0x55675a
  // Fixed metal skirt, warped joints, brass tap and sliding cabinet runners.
  for (let j = 0; j < 3; j++) {
    let x = ((j - 1) * (w - 0.024)) / 3
    let k = Fwd(b, x, 0.418)
    for (let s of [-1, 1]) {
      let dx = s * (w / 6 - 0.047)
      for (let y of [0.253, 0.936]) cap(k, dx, y, -0.022, dx, y, 0.005, 0.007, 0.008, 0x604d36, metal, 7)
    }
    for (let i = 0; i < 3; i++) {
      let y = 0.32 + 0.042 * i
      bx(k, 0, y, -0.003, 0.306, 0.016, 0.013, 0x342619, roadRail)
      bx(k, 0, y + 0.011, 0.003, 0.327, 0.008, 0.016, 0x706950, metal)
    }
    if (j === 0 || !isRice) {
      cap(k, 0, 0.727, -0.007, 0, 0.727, 0.018, 0.053, 0.05, 0xa3937a, metal, 24)
      cap(k, 0, 0.727, 0.015, 0, 0.727, 0.058, 0.043, 0.038, 0x272724, rubberMat, 16)
      bar(k, -0.029, 0.708, 0.06, 0.024, 0.746, 0.06, 0.012, 0x423425, oldEnamel, 7)
    }
  }
  bx(b, 0, 0.196, 0.257, w - 0.051, 0.065, 0.262, 0x4e4236, metal)
  bx(b, 0, 1.014, 0.417, w + 0.011, 0.025, 0.029, 0x503e2e, roadRail)
  for (let y of [1.049, 1.107]) bar(b, -w * 0.5, y, 0.416, w * 0.5, y, 0.416, 0.0087, 0x92744f, metal)
  for (let s of [-1, 1]) {
    let g = Fwd(b, s * (w * 0.5 - 0.058), -0.361)
    bar(g, 0, 0.171, 0, 0, 0.479, 0, 0.036, 0x5e5140, metal, 8)
    for (let j = 0; j < 4; j++) ell(g(0, 0.93 - 0.068 * j, 0.777), 0.009, 0.016, 0.007, 0x775a35, metal)
  }
  if (isRice) {
    // A wipe cloth drapes over the rolled edge; a couple of cords and escaped grains.
    ruchedTowel(b, 0.41, 1.118, 0.264, 0.017, 0xe3cdac)
    for (let j of [-1, 1]) {
      scratchLine(
        21,
        (u) => b(0.127 + 0.296 * u, 1.12 + 0.00093 * cos(27 * u), 0.282 + 0.023 * sin(u * 5.37 + j * 0.51)),
        0.0019,
        0xb68048,
        cork,
        5,
      )
    }
    for (let j = 0; j < 21; j++)
      kernel(
        b(0.241 + 0.274 * r(), 1.1197, 0.088 + 0.291 * r()),
        0.0041,
        0.0018,
        0.0019,
        pick([0xc29565, 0xa88347, 0xe6b880]),
        amberRice,
        12.42 * j,
      )
    cap(b, 0.422, 1.117, 0.079, 0.422, 1.168, 0.079, 0.052, 0.064, 0x6d674d, metal, 19)
    cap(b, 0.422, 1.169, 0.079, 0.422, 1.174, 0.079, 0.058, 0.061, 0x7e3815, liquid, 19)
    bar(b, 0.42, 1.154, 0.076, 0.33, 1.211, 0.011, 0.009, 0x994a1c, wood)
    // An old long-spout aluminium kettle and oxide-rimmed enamel bowl to the left.
    let j = Fwd(b, -1.069, 0.237, 0.27)
    bar(j, -0.002, 0.962, 0, -0.002, 0.962, 0.23, 0.018, 0x85816e, bicycleChrome, 9)
    bar(j, 0, 0.962, 0.222, 0, 0.906, 0.228, 0.017, 0x7d7f6e, bicycleChrome)
    cap(j, 0, 0.937, 0.226, 0, 0.889, 0.226, 0.021, 0.019, 0xa69b82, bicycleChrome, 9)
  } else {
    let g = Fwd(b, -w / 3, 0)
    for (let j = 0; j < 2; j++) wheelRing(g, 0, 1.147 + j * 0.021, 0, 0.25, 0.017, 0x312b24, soot, 36, 6)
    for (let j = 0; j < 11; j++) {
      let a = (j * tau) / 11
      bar(
        g,
        0.228 * cos(a),
        1.157,
        0.228 * sin(a),
        0.258 * cos(a),
        1.171,
        0.258 * sin(a),
        0.019,
        0x38332a,
        soot,
        7,
      )
    }
    // Two iron handles and a single near-side steel spatula with an oil-darkened grip.
    for (let s of [-1, 1]) {
      bentRack(
        g,
        [
          [0.275 * s, 1.31, -0.088],
          [0.35 * s, 1.351, -0.063],
          [0.377 * s, 1.375, 0],
          [0.35 * s, 1.35, 0.058],
          [0.275 * s, 1.31, 0.088],
        ],
        0.0114,
        0x3b3327,
        oiledWok,
        16,
        7,
      )
      for (let u of [-1, 1]) ell(g(0.26 * s, 1.288, 0.078 * u), 0.013, 0.013, 0.011, 0x6f6850, metal)
    }
    lathe(
      g,
      0,
      1.181,
      0,
      [
        [0, 0.015],
        [0.141, 0.019],
        [0.184, 0.037],
        [0.209, 0.052],
        [0.212, 0.057],
        [0.172, 0.051],
        [0, 0.047],
      ],
      0x583315,
      getMaterial('hot-oil'),
      74,
    )
    panFried(g, 0, 1.227, 0, 0.186, true)
    let S = Fwd(g, -0.073, -0.079, 0.34)
    surface(
      8,
      5,
      (u, v) =>
        S(-0.155 * u, 1.245 + 0.057 * u + 0.009 * (2 * v - 1) ** 2, 0.123 * (v - 0.5) * (1 - 0.64 * u)),
      metal,
      0x968f74,
    )
    bar(S, -0.134, 1.297, 0.0, -0.323, 1.456, 0.011, 0.0097, 0x898879, bicycleChrome, 9)
    cap(S, -0.298, 1.437, 0.007, -0.442, 1.579, 0.023, 0.0164, 0.0194, 0x3c2b1e, wood, 11)
    ruchedTowel(b, 0.983, 1.118, 0.243, 0.265, 0xd6cfc4)
  }
}
function oldGalley(f, b, isRice) {
  let prev = [phase, section]
  bankID(402, 'scullery')
  let edge = isRice ? -2.474 : 2.427
  let wall = Fwd(f, edge, -1.691, isRice ? PI / 2 : -PI / 2)
  let metalC = 0xa2a396
  // Utensils hung from hooks behind the counter. Strainers are open wire mesh.
  for (let s of [-1, 1])
    bar(wall, 0.506 * s, 2.278, -0.044, 0.506 * s, 2.276, 0.134, 0.011, 0x7c6542, metal, 8)
  bar(wall, -0.583, 2.276, 0.112, 0.588, 2.276, 0.112, 0.0126, 0xb5ac93, bicycleChrome)
  for (let i = 0; i < 5; i++) {
    let x = (i - 2) * 0.219,
      g = Fwd(wall, x, 0.113, 0.129 * sin(i))
    let h = 1.797 + 0.067 * sin(i * 7)
    bentRack(
      g,
      [
        [0, 2.242, 0],
        [0, 2.285, -0.024],
        [0, 2.296, -0.002],
        [0, 2.267, 0.021],
        [0, 2.236, 0.049],
      ],
      0.0042,
      0x8c886d,
      metal,
      8,
      6,
    )
    bar(g, 0, 2.241, 0.043, 0, 2.059, 0.038, 0.0148, i % 2 ? 0x624325 : 0x483326, wood)
    bar(g, 0, 2.089, 0.043, 0, h + 0.022, 0.059, 0.007, metalC, bicycleChrome)
    if (i !== 2) {
      let px = (u, v) => g(sin(tau * u) * 0.076 * v, h + 0.085 * cos(tau * u) * v, 0.054 + 0.041 * v * v)
      if (i === 0)
        for (let k = 0; k < 7; k++)
          scratchLine(21, (t) => px(t, 0.15 + k * 0.129), 0.00193, metalC, bicycleChrome, 5, true)
      else surface(19, 6, px, i % 2 ? metal : oldEnamel, i % 2 ? metalC : 0xeddfc3)
      circularStrip(g, 0, h, 0.096, 0.077, 0.086, 0.00351, metalC, bicycleChrome, 24, 5)
    } else pressed(g, 0, h, 0.061, 0.128, 0.133, 0.012, 0.005, 0x979588, metal, 2)
  }
  let shelf = Fwd(wall, 0, 0.204)
  bx(shelf, 0, 1.327, 0, 1.403, 0.045, 0.381, isRice ? 0x8d6236 : 0x8d8c7c, isRice ? wood : metal)
  for (let j of [-1, 1]) {
    bar(shelf, 0.545 * j, 1.006, -0.175, 0.545 * j, 1.311, 0.126, 0.013, 0x463e33, roadRail, 6)
    bx(shelf, 0.545 * j, 1.125, -0.187, 0.049, 0.369, 0.035, 0x554334, metal)
  }
  for (let j = 0; j < 3; j++)
    crock(
      shelf,
      -0.523 + j * 0.232,
      1.354,
      0.049,
      [0.105, 0.098, 0.086][j],
      [0xeee0c7, 0xe2e1cf, 0xbcd0c8][j],
      5 - j,
      j % 2,
    )
  for (let j = 0; j < 4; j++) sauce(shelf, 0.159 + j * 0.134, 1.352, -0.019 + 0.048 * sin(j), j % 2)
  // Discoloured backsplash stops below the old painted plaster.
  for (let j = 0; j < 5; j++)
    bx(
      wall,
      0,
      1.477 + 0.221 * j,
      0.013,
      1.389,
      0.217,
      0.029,
      [0xcec7b3, 0xcabea8, 0xd7cbb0, 0xcec7b0, 0xc0b79c][j],
      teaPorcelain,
    )
  if (isRice) {
    // Worn wooden stair returning to an upstairs storeroom on the left.
    let q = Fwd(f, -1.923, -5.882)
    for (let j = 0; j < 11; j++) {
      let Y = 1.126 + j * 0.224,
        z = 1.487 - j * 0.211
      bx(q, 0, Y, z, 0.998, 0.069, 0.264, 0x9e6435, wood, true)
      bx(q, 0, Y - 0.126, z - 0.099, 0.968, 0.198, 0.053, 0x815126, wood)
    }
    for (let s of [-1, 1]) {
      bar(q, 0.472 * s, 1.022, 1.681, 0.472 * s, 3.527, -0.69, 0.061, 0x95592c, wood, 8)
      bar(q, 0.464 * s, 1.811, 1.601, 0.464 * s, 4.303, -0.721, 0.041, 0xaf7840, wood, 10)
      for (let j = 0; j < 8; j++)
        cap(
          q,
          s * 0.473,
          1.116 + 0.228 * j,
          1.5 - 0.213 * j,
          s * 0.465,
          1.93 + 0.222 * j,
          1.5 - 0.213 * j,
          0.031,
          0.023,
          0x9d622e,
          wood,
          8,
        )
    }
    bx(q, 0, 0.563, 1.514, 0.994, 0.781, 0.11, 0x764121, wood)
    for (let i = 0; i < 4; i++) {
      let x = -0.361 + i * 0.235
      bx(q, x, 0.53, 1.583, 0.158, 0.446, 0.025, 0x8b4a23, wood)
    }
    // Small enamel pail at the pantry instead of a duplicated dining setting.
    enamel(f, -1.636, 0.165, -3.891, 0.157, 0.233, 0xf3deae)
    scratchLine(
      24,
      (t) => f(-1.64 + 0.147 * cos(PI * t), 0.379 + 0.18 * sin(PI * t), -3.89),
      0.0047,
      0x90734e,
      metal,
      6,
    )
    exclude(q, 1.013, 2.465, 0, 0.451)
    cartSupply(f, 1.776, -5.912)
  }
  bankID(...prev)
}
function cartSupply(f, x, z) {
  let g = Fwd(f, x, z, -0.026)
  for (let s of [-1, 1])
    for (let j of [-1, 1])
      bar(g, 0.422 * s, 0.186, 0.232 * j, 0.422 * s, 1.577, 0.232 * j, 0.021, 0x736f55, metal, 7)
  for (let k = 0; k < 4; k++) {
    let H = 0.33 + 0.412 * k
    bx(g, 0, H, 0, 0.941, 0.029, 0.562, 0x7d5133, wood)
    if (k === 0) {
      for (let s of [-1, 1]) enamel(g, 0.203 * s, H + 0.018, 0.015, 0.149, 0.244, s > 0 ? 0xc8cdb3 : 0x778f76)
    } else if (k === 1)
      for (let j = 0; j < 4; j++)
        crock(g, -0.337 + 0.216 * j, H + 0.017, 0.059, 0.095, 0xede0bd, 2 + j, j % 2)
    else if (k === 2) {
      tinpot(g, 0.19, H + 0.018, -0.045, 0.851)
      holder(g, -0.07, H + 0.016, 0.053, 21)
      for (let j of [0, 1]) sauce(g, -0.272 - 0.088 * j, H + 0.018, 0.06 - j * 0.126, j)
    } else {
      for (let j = 0; j < 3; j++) {
        let u = 0.29 * (j - 1)
        let k = Fwd(g, u, 0.016, 0.311 * j)
        lathe(
          k,
          0,
          H + 0.021,
          0,
          [
            [0, 0.0],
            [0.096, 0.002],
            [0.118, 0.137],
            [0.091, 0.215],
            [0.069, 0.228],
            [0.066, 0.252],
            [0.081, 0.274],
            [0.061, 0.29],
            [0, 0.29],
          ],
          0x683c1f,
          glazePot,
          18,
        )
        cap(k, 0, H + 0.298, 0, 0, H + 0.331, 0, 0.049, 0.045, 0x7a502c, glazePot, 11)
      }
    }
  }
  exclude(g, 1.016, 0.636)
}
export { canteenSign, greenBrick, oldCooktop, oldGalley, teaGranite }
