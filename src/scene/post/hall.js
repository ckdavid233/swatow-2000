import {
  Fwd,
  PI,
  V,
  abs,
  bankID,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  exclude,
  floor,
  frame,
  getMaterial,
  pow,
  rooflines,
  sin,
  source,
  stone,
  surface,
  tau,
} from '../core/geometry.js'
import { bearings } from '../../shared/geography.js'
import { lathe, polar } from '../props/utensils.js'
import { limeSoffit, sculptedStone } from '../architecture/steps.js'
import { bicycleChrome, bronzeWords, circularStrip, windowDark } from '../core/lettering.js'
import { scratchLine } from '../vehicles/microvan.js'
import { wood } from '../../materials/arcade.js'
import { dimLight } from '../core/signs.js'
import { floorMesh, plazaMat, tileOld } from '../architecture/arcades.js'
import { postLamp } from './counter.js'

// Outer wall line based on the 26.56 m short face of OSM way 532956280.
// Column and stair sections reconstructed by proportion from the street elevation.
// A low wing turns the corner on the east side towards the rear yard.
const poBase = 0xb4ad99,
  poAsh = 0xddd6c6,
  poMould = 0xeee7d7,
  poBrown = 0x453226,
  poBlue = 0x374845
const poGranite = getMaterial('aggregate-stucco'),
  postStone = getMaterial('lime-quoins')
const office = frame(bearings.post.x, bearings.post.z, bearings.post.angle)
function flared(f, u, y, v, profile, tone = poAsh, M = postStone, N = 32) {
  return lathe(
    f,
    u,
    y,
    v,
    profile.map(([h, r]) => [r, h]),
    tone,
    M,
    N,
  )
}
function entasis(f, u, v, kind) {
  let g = Fwd(f, u, v)
  let C = kind ? poMould : 0xe9e2d5
  bx(g, 0, 0.227, 0, 1.466, 0.429, 1.462, poBase, sculptedStone)
  bx(g, 0, 1.041, 0, 1.27, 1.263, 1.298, 0xc6bead, sculptedStone)
  exclude(g, 1.448, 1.462)
  for (let [h, w, t] of [
    [0.413, 1.439, 0.106],
    [0.499, 1.397, 0.081],
    [1.515, 1.344, 0.079],
    [1.616, 1.46, 0.123],
    [1.711, 1.369, 0.061],
    [1.79, 1.127, 0.089],
  ])
    bx(g, 0, h, 0, w, t, w, C, sculptedStone)
  flared(
    g,
    0,
    1.811,
    0,
    [
      [0, 0.529],
      [0.026, 0.557],
      [0.068, 0.574],
      [0.101, 0.562],
      [0.132, 0.523],
      [0.137, 0.464],
      [0.172, 0.461],
      [0.196, 0.497],
      [0.239, 0.502],
      [0.265, 0.466],
      [0.298, 0.423],
    ],
    C,
  )
  // Deliberately smooth shaft with slight convexity and thin ashlar joints.
  const radius = (t) => 0.422 - 0.082 * t + 0.024 * sin(PI * t)
  for (let j = 0; j < 9; j++) {
    const start = 2.101 + j * 0.8867,
      r = radius(j / 9),
      R = radius((j + 1) / 9),
      a = (j + 1) % 4
    let tone = [C, 0xe9e4d7, 0xeae2d3, 0xede7dc][a]
    cap(g, 0, start, 0, 0, start + 0.889, 0, r - 0.005, R - 0.005, poBase, postStone, 39)
    surface(
      43,
      4,
      (u, v) => polar(g, 0, start + 0.002 + 0.882 * v, 0, radius((v + j) / 9), tau * u),
      postStone,
      tone,
    )
  }
  flared(
    g,
    0,
    10.072,
    0,
    [
      [0, 0.338],
      [0.017, 0.371],
      [0.052, 0.381],
      [0.075, 0.368],
      [0.092, 0.343],
      [0.161, 0.343],
      [0.185, 0.389],
      [0.217, 0.402],
      [0.259, 0.429],
      [0.281, 0.481],
      [0.309, 0.491],
      [0.362, 0.473],
      [0.397, 0.527],
      [0.435, 0.559],
    ],
    C,
  )
  for (let sign of [-1, 1]) {
    let b = Fwd(g, 0, 0, sign > 0 ? 0 : PI)
    for (let j of [-1, 1]) {
      let x = 0.413 * j
      cap(g, x, 10.351, -0.428, x, 10.351, 0.428, 0.196, 0.196, 0xd7cbb3, sculptedStone, 25)
      circularStrip(b, x, 10.351, 0.429, 0.19, 0.19, 0.025, C, postStone, 23, 6)
      const pt = (t) => {
        let a = t * 2.16 * tau,
          k = 0.201 * pow(1 - t, 1.08) + 0.012
        return b(x + j * k * sin(a), 10.351 + k * cos(a), 0.443 + 0.012 * cos(a))
      }
      scratchLine(31, pt, 0.0179, C, postStone, 6)
      ell(b(x, 10.351, 0.451), 0.04, 0.041, 0.013, 0xd6c8aa, postStone)
    }
    for (let i = -2; i <= 2; i++)
      ell(b(0.091 * i, 10.379, 0.387 - 0.029 * i * i), 0.037, 0.071, 0.043, 0xefe7d2, postStone)
    bx(b, 0, 10.508, 0.405, 0.82, 0.082, 0.092, poAsh, postStone)
  }
  for (let [h, w, d] of [
    [10.559, 1.127, 0.09],
    [10.643, 1.217, 0.092],
    [10.722, 1.284, 0.086],
  ])
    bx(g, 0, h, 0, w, d, w, C, postStone)
  contact(g(0, 0.118, 0), 2.784, 2.861, g.a, 0.526)
  contact(g(0, 0.515, 0), 2.674, 2.579, g.a, 0.479)
}
function postWoodWindow(f, x, y, v, W, H, mode = 0, interior = false) {
  let b = Fwd(f, x, v),
    C = poBrown,
    M = wood,
    w = W * 0.5,
    h = H * 0.5
  let paint = mode === 2 ? 0x534237 : mode === 1 ? 0x493f33 : 0x3b3026
  bx(b, 0, y, -0.075, W + 0.071, H + 0.079, 0.137, interior ? 0x706551 : 0x241e19, poGranite)
  for (let s of [-1, 1]) {
    bx(b, s * (w + 0.128), y, 0, 0.195, H + 0.269, 0.19, poAsh, postStone)
    bx(b, s * (w + 0.006), y, 0.079, 0.112, H, 0.162, paint, M)
    bx(b, 0, y + h * s, 0.079, W + 0.104, 0.092, 0.153, paint, M)
    bx(b, 0, y + (h + 0.078) * s, 0.073, W + 0.472, 0.088, 0.264, poMould, postStone)
  }
  bx(b, 0, y - h - 0.139, 0.081, W + 0.504, 0.053, 0.356, poBase, postStone)
  bx(b, 0, y + h + 0.166, 0.067, W + 0.397, 0.082, 0.253, 0xbdb7a8, sculptedStone)
  for (let i of [-1, 1]) {
    let k = Fwd(b, i * w * 0.5, 0.047, mode === 2 ? i * 0.029 : 0)
    if (mode === 2) {
      for (let a = 0; a < 2; a++) {
        let Y = y + (a - 0.5) * (h - 0.031)
        bx(k, 0, Y, 0.02, w - 0.044, h - 0.049, 0.053, 0x46342b, wood)
        for (let l = 0; l < 17; l++)
          bx(
            k,
            0,
            Y + ((l - 8) * (h - 0.142)) / 17,
            0.071,
            w - 0.116,
            0.048,
            0.079,
            l % 5 ? 0x514135 : 0x685449,
            wood,
          )
        for (let s of [-1, 1]) bx(k, s * (w * 0.5 - 0.039), Y, 0.08, 0.083, h - 0.049, 0.116, 0x534539, wood)
      }
    } else {
      let rows = H > 2.4 ? 5 : H > 1.4 ? 3 : 2
      for (let j = 0; j < rows; j++)
        for (let l = 0; l < 2; l++) {
          bx(
            k,
            (l - 0.5) * w * 0.487,
            y + ((j + 0.5) / rows - 0.5) * (H - 0.099),
            -0.01,
            w * 0.48,
            (H - 0.119) / rows,
            0.013,
            interior ? 0x9ab0bc : 0x5a5f5e,
            interior ? dimLight : windowDark,
          )
        }
      for (let l = -1; l <= 1; l++)
        bx(k, l * (w - 0.039) * 0.5, y, 0.043, l === 0 ? 0.04 : 0.061, H, 0.086, C, M)
      for (let j = 1; j < rows; j++) bx(k, 0, y + H * (j / rows - 0.5), 0.046, w - 0.022, 0.047, 0.062, C, M)
    }
  }
  bx(b, 0, y, 0.119, 0.07, H, 0.08, 0x3c312c, M)
  if (H > 2) bx(b, 0, y, 0.12, W, 0.096, 0.08, 0x42342b, M)
}
function postPortal(f, u, v) {
  let g = Fwd(f, u, v)
  // Two actual open timber leaves, jamb, thresholds, aged kick plate and void.
  const h = 3.158,
    b = 0.513,
    H = b + h
  for (let s of [-1, 1]) {
    bx(g, 0.875 * s, b + h * 0.5, 0.025, 0.184, h + 0.035, 0.35, poAsh, postStone)
    bx(g, 0.813 * s, b + h * 0.5, 0.166, 0.088, h + 0.156, 0.147, poMould, postStone)
    bx(g, s * 0.747, b + h * 0.5, 0.058, 0.091, h, 0.21, 0x443324, wood)
    let c = Fwd(g, 0.736 * s, -0.033, -s * (1.36 + abs(u) * 0.048))
    let x = -s * 0.374
    bx(c, x, b + h * 0.486, 0, 0.744, h * 0.969, 0.076, 0x4b3022, wood)
    for (let j of [0, 1, 2]) {
      let H = [0.692, 1.32, 0.592][j],
        y = b + [0.493, 1.598, 2.682][j]
      bx(c, x, y, 0.047, 0.497, H, 0.023, 0x6b4024, wood)
      for (let i of [-1, 1]) {
        bx(c, x + i * 0.254, y, 0.061, 0.041, H, 0.041, 0x855436, wood)
        bx(c, x, y + i * H * 0.5, 0.062, 0.538, 0.039, 0.046, 0x784323, wood)
      }
    }
    bx(c, x, b + 0.09, 0.059, 0.729, 0.149, 0.024, 0x7d6545, bicycleChrome)
    for (let k of [-1, 1])
      bar(
        c,
        -s * 0.59,
        b + 1.128 + k * 0.144,
        0.073,
        -s * 0.59,
        b + 1.128 + k * 0.144,
        0.142,
        0.016,
        0xb09868,
        bicycleChrome,
        8,
      )
    bar(c, -s * 0.59, b + 0.986, 0.143, -s * 0.59, b + 1.27, 0.143, 0.017, 0xe1b455, bicycleChrome, 11)
    exclude(c, 0.759, 0.154, x, 0.015)
  }
  bx(g, 0, H + 0.014, 0.011, 1.929, 0.216, 0.4, poAsh, postStone)
  bx(g, 0, H + 0.141, 0.046, 2.081, 0.101, 0.459, poMould, postStone)
  bx(g, 0, 0.517, 0.018, 1.577, 0.035, 0.541, 0xb6aa96, sculptedStone)
  postWoodWindow(g, 0, 4.713, 0.087, 1.437, 1.304, 1)
  if (!u) bronzeWords(g, '局郵', 0, 3.663, 0.234, 1.158, 0.269, 'song', 0x8c652a, 0.026)
}
function postBalustrade(g) {
  for (let s of [-1, 1]) bx(g, 0, 6.089 + s * 0.406, 0.019, 11.492, 0.113, 0.366, poMould, postStone)
  for (let j = -20; j <= 20; j++) {
    let u = j * 0.2642
    if ([2.03, 5.229].some((x) => abs(abs(u) - x) < 0.297)) continue
    flared(
      g,
      u,
      5.688,
      0,
      [
        [0, 0.088],
        [0.082, 0.091],
        [0.122, 0.068],
        [0.25, 0.042],
        [0.313, 0.052],
        [0.417, 0.066],
        [0.531, 0.096],
        [0.576, 0.081],
        [0.622, 0.049],
        [0.65, 0.069],
        [0.701, 0.084],
        [0.81, 0.088],
      ],
      0xddd7c9,
      postStone,
      11,
    )
  }
}
function oldEntablature(g, w, twin = false) {
  for (let [y, h, d, c] of [
    [10.813, 0.161, 0.322, poMould],
    [10.962, 0.151, 0.253, poAsh],
    [11.085, 0.106, 0.311, poMould],
    [11.451, 0.71, 0.231, 0xddd5c3],
    [11.871, 0.112, 0.364, poAsh],
    [12.022, 0.181, 0.628, poMould],
    [12.172, 0.131, 0.876, poAsh],
    [12.277, 0.099, 0.927, poMould],
  ]) {
    bx(g, 0, y, -0.077 + d * 0.5, w + (d - 0.231) * 0.61, h, d + 0.384, c, postStone)
  }
  for (let j = 0; j < floor(w / 0.248); j++)
    bx(g, (j + 0.5) * 0.249 - w * 0.5, 11.88, 0.427, 0.105, 0.173, 0.243, poAsh, postStone)
  if (twin) {
    for (let s of [-1, 1]) {
      let k = w * 0.5 + 0.166
      surface(25, 4, (u, t) => g(s * k * u, 12.317 + 1.431 * (1 - u) * t, 0.406), postStone, 0xcec5b5)
      for (let [Y, W, H, R, C] of [
        [12.264, 0.081, 0.16, 0.481, poAsh],
        [12.381, 0.182, 0.103, 0.65, poMould],
        [12.474, 0.269, 0.116, 0.822, poAsh],
        [12.571, 0.293, 0.082, 0.914, poMould],
      ]) {
        let slot = (u, v) => g(s * (k + W) * u, Y + (1 - u) * (1.439 + W * 0.35), v)
        for (let j = 0; j < 4; j++) {
          let points = [
            [-H * 0.5, 0.038],
            [H * 0.5, 0.038],
            [H * 0.5, R],
            [-H * 0.5, R],
            [-H * 0.5, 0.038],
          ]
          surface(
            12,
            1,
            (u, v) => {
              let [y, D] = points[j + v],
                p = slot(u, D)
              p.y += y
              return p
            },
            postStone,
            C,
          )
        }
      }
      for (let t = 0; t < 14; t++)
        bx(
          g,
          s * (((t + 0.36) / 14) * k),
          12.201 + 1.451 * (1 - (t + 0.29) / 14),
          0.492,
          0.108,
          0.159,
          0.219,
          poMould,
          postStone,
        )
    }
  } else {
    bx(g, 0, 12.589, -0.04, w, 0.594, 0.451, poAsh, postStone)
    for (let j = 0; j < 7; j++)
      bx(g, ((j - 3) * w) / 6.382, 12.608, 0.232, 0.305, 0.649, 0.161, 0xe0daca, postStone)
    for (let [y, W, H, D] of [
      [12.929, w + 0.188, 0.09, 0.602],
      [13.011, w + 0.079, 0.098, 0.538],
    ])
      bx(g, 0, y, 0, W, H, D, poMould, postStone)
    // The space between the two words is visibly broader than individual letter spaces.
    bronzeWords(g, 'POST', -1.547, 11.417, 0.379, 2.052, 0.387, 'serif', 0x997439, 0.04)
    bronzeWords(g, 'OFFICE', 1.056, 11.417, 0.379, 3.008, 0.387, 'serif', 0x997439, 0.04)
  }
  rooflines.push([g(-w * 0.5, 12.164, 0.939).toArray(), g(w * 0.5, 12.164, 0.939).toArray(), 0.091])
}

function buildPostOffice() {
  let f = office,
    width = 26.56,
    h = 5.67
  const warm = 0xc8c4b5,
    C = poAsh,
    left = 5.823
  // Divided forecourt with delivery drive and letter-box steps. The roadway
  // continues as one surface under it, so wet reflections can reach the kerb.
  bankID(101, 'post-ground')
  for (let [u, v, w, d] of [
    [0, 2.355, 31.221, 7.378],
    [-4.594, 10.405, 22.033, 8.727],
    [11.226, 13.699, 9.257, 2.119],
  ]) {
    bx(f, u, 0.036, v, w, 0.132, d, 0x877d70, stone)
    floorMesh(f, u, v, w, d, 0.111, plazaMat, 0xe7d8bd, 3.116)
  }
  for (let [x, z, w, d] of [
    [0, 14.78, 31.26, 0.217],
    [6.371, 9.335, 0.193, 6.57],
    [11.127, 12.611, 9.156, 0.224],
    [11.039, 6.072, 9.289, 0.183],
    [-15.611, 7.147, 0.213, 15.221],
  ])
    bx(f, x, 0.056, z, w, 0.116, d, 0x9a8a75, sculptedStone)
  for (let j = 0; j < 3; j++) {
    let top = [0.216, 0.364, 0.513][j],
      v = [1.469, 1.126, 0.789][j],
      D = v + 3.37
    let w = 11.87 - j * 0.161
    bx(f, 0, top - 0.161, v - D * 0.5, w, 0.311, D, poBase, sculptedStone)
    for (let k = 0; k < 8; k++)
      bx(
        f,
        ((k - 3.5) * w) / 8,
        top - 0.033,
        v - 0.193,
        w / 8 - 0.006,
        0.066,
        0.386,
        [0xc4bcac, 0xcac1b0, 0xb9b2a2][(j + k) % 3],
        sculptedStone,
      )
  }
  bx(f, 0, 0.427, -8.56, 11.851, 0.148, 16.053, 0xa7977f, stone)
  floorMesh(f, 0, -8.134, 11.757, 16.857, 0.513, tileOld, 0xf1e7d7, 2.459)
  floorMesh(f, 0, -0.94, 11.713, 2.82, 0.518, plazaMat, 0xdfd9cc, 3.759)
  for (let s of [-1, 1])
    for (let j of [0, 1])
      bx(f, 0, 0.522, -4.298 + j * 0.169 + s * 3.744, 11.37, 0.007, 0.036, 0x605b4c, stone)
  bankID(102, 'post-house')
  // Inner hall with genuinely separated entrance piers. Roof depth matters for the light field.
  for (let s of [-1, 1]) {
    bx(f, 5.793 * s, 5.551, -8.329, 0.421, 10.817, 16.243, C, limeSoffit)
    exclude(f, 0.421, 16.25, 5.793 * s, -8.329)
    let center = 9.527 * s
    bx(f, center, 5.724, -8.869, 7.485, 11.242, 15.109, 0xa9a594, poGranite)
    bx(f, center, 0.749, -0.733, 7.436, 1.311, 1.994, 0xb6b2a8, sculptedStone)
    exclude(f, 7.411, 16.496, center, -8.069)
    for (let [h, w, d] of [
      [0.25, 0.281, 0.202],
      [1.445, 0.22, 0.357],
      [1.589, 0.073, 0.371],
      [1.756, 0.062, 0.318],
    ]) {
      bx(f, center, h, 0.147, 7.472, w, d, poAsh, postStone)
    }
    // Fine rustication and recessed architraves bookending the two orders.
    for (let u of [6.456, 12.496]) {
      bx(f, s * u, 5.922, -0.59, 1.04, 9.576, 1.481, 0xc8c1ae, postStone)
      for (let k = 0; k < 20; k++) {
        let a = (u > 7 ? -0.078 : 0.036) * s
        bx(
          f,
          s * u + a,
          1.893 + 0.451 * k,
          0.154,
          u > 7 ? 1.36 : 1.034,
          0.44,
          0.298,
          k % 7 === 0 ? 0xe0d9c8 : 0xddd5c3,
          postStone,
        )
      }
    }
    let g = Fwd(f, center, -1.232)
    // The wall between paired columns recedes well behind their capitals.
    postWoodWindow(g, 0, 3.22, 0.04, 1.533, 2.889, 2)
    postWoodWindow(g, 0, 8.661, 0.04, 1.572, 3.238, 2)
    for (let y of [5.273, 10.374]) {
      bx(g, 0, y, 0.108, 2.067, 0.168, 0.176, poMould, postStone)
      bx(g, 0, y + 0.124, 0.113, 2.322, 0.084, 0.266, poMould, postStone)
    }
    for (let j of [0, 1]) {
      bx(f, s * (1.5635 + 3.3055 * j), 2.116, -2.856, [1.392, 1.792][j], 3.214, 0.433, poAsh, postStone)
      exclude(f, [1.392, 1.792][j], 0.459, s * (1.5635 + 3.3055 * j), -2.856)
    }
  }
  bx(f, 0, 4.62, -2.856, 11.777, 1.951, 0.433, poAsh, postStone)
  for (let u of [-3.127, 0, 3.127]) postPortal(f, u, -2.65)
  for (let h of [5.284, 5.412, 5.611]) {
    bx(f, 0, h, -1.124, 11.435, 0.129, 3.146, poAsh, postStone)
    bx(f, 0, h, 0.501, 11.428, 0.108, 0.263, 0xe8e0d3, postStone)
  }
  bx(f, 0, 5.503, -9.246, 11.879, 0.391, 14.673, C, limeSoffit)
  bx(f, 0, 8.151, -9.608, 11.69, 5.521, 13.868, 0xc7c2b6, postStone)
  for (let j of [-1, 0, 1]) postWoodWindow(f, j * 3.261, 8.157, -2.641, j ? 1.538 : 2.069, 3.667, 0)
  postBalustrade(Fwd(f, 0, 0.051))
  bx(f, 0, 5.657, -16.128, 11.345, 10.368, 0.622, poAsh, limeSoffit)
  bx(f, 7.413, 5.901, -28.218, 11.619, 11.682, 24.781, 0xaaa497, poGranite)
  let B = Fwd(f, 13.24, -19.997, PI / 2)
  for (let j = 0; j < 9; j++)
    for (let l = 0; l < 2; l++) {
      let u = (j - 4) * 4.049
      postWoodWindow(B, u, 3.232 + 5.194 * l, 0.046, 1.461, 2.933, j % 3 === 2 ? 0 : 2)
    }
  for (let a of [1.492, 5.813, 10.661, 11.837]) bx(B, 0, a, -0.434, 38.672, 0.197, 1.426, poMould, postStone)
  bankID(103, 'post-order')
  for (let s of [-1, 1])
    for (let [j, x] of [2.017, 5.189, 7.584, 11.216].entries())
      entasis(f, s * x, j < 2 ? 0.015 : 0.069, j > 1)
  bankID(104, 'post-cornice')
  bx(f, 0, 11.307, -8.087, 26.592, 1.414, 16.409, C, postStone)
  bx(f, 0, 12.084, -8.073, 26.839, 0.371, 16.539, poAsh, postStone)
  bx(f, 7.428, 11.814, -28.277, 11.931, 0.341, 24.928, poMould, postStone)
  for (let s of [-1, 1]) {
    oldEntablature(Fwd(f, 9.583 * s, 0.187), 7.559, true)
    bx(f, 13.004 * s, 12.543, -8.17, 0.389, 0.792, 15.455, poAsh, postStone)
    for (let i = 0; i < 6; i++)
      bx(f, 13.022 * s, 12.638, -(i + 0.43) * 2.633, 0.546, 0.924, 0.369, poMould, postStone)
  }
  oldEntablature(Fwd(f, 0, 0.061), 11.829)
  bankID(105, 'post-lanes')
  // Lamps have their own stems and opal shades, recessed under the cornice.
  for (let x of [-3.115, 0, 3.115]) {
    postLamp(f, x, 4.384, -1.184, 0.792, false)
    source(f(x, 0.691, -1.02), 0xffdeaa, 1.417, 5.131, 'awning', V(0, 1, 0))
    source(f(x, 4.788, -1.032), 0xffdfb2, 1.43, 3.994, 'shop', V(0, 1, 0))
  }
}

export function buildPostOfficeHall() {
  buildPostOffice()
}

export { flared, office, poAsh, poBrown, poGranite, poMould, postStone, postWoodWindow }
