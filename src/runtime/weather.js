import { clip, lerp } from '../shared/math.js'
import { config } from './options.js'

export let skyEase = null
export function transition(next = null) {
  skyEase = next
}
const sunStates = [
  // pitch / azimuth / sun / key / sky / haze / light density / artificial / wet / rain / layer / exposure / sky exposure
  [
    28,
    138,
    2.13,
    [1, 0.701, 0.437],
    [0.264, 0.333, 0.431],
    [0.546, 0.541, 0.506],
    0.00552,
    0.291,
    0.874,
    0,
    0.21,
    1.064,
    0.872,
  ],
  [
    50,
    53,
    1.2,
    [1, 0.906, 0.757],
    [0.437, 0.49, 0.586],
    [0.567, 0.629, 0.67],
    0.0065,
    0.119,
    0.21,
    0,
    0.56,
    1.08,
    0.935,
  ],
  [
    23,
    238,
    0.235,
    [0.868, 0.791, 0.72],
    [0.173, 0.214, 0.291],
    [0.369, 0.403, 0.492],
    0.01214,
    1.112,
    1,
    0.9,
    0.86,
    1.233,
    0.627,
  ],
  [
    8,
    267,
    0.052,
    [1, 0.558, 0.346],
    [0.063, 0.103, 0.191],
    [0.253, 0.304, 0.432],
    0.0114,
    1.414,
    0.994,
    0.62,
    0.684,
    1.36,
    0.486,
  ],
  [
    0,
    321,
    0.0,
    [0.889, 0.669, 0.397],
    [0.026, 0.046, 0.097],
    [0.048, 0.082, 0.151],
    0.0119,
    1.486,
    1,
    0.91,
    0.805,
    1.33,
    0.041,
  ],
]
function getWeather() {
  if (skyEase) return skyEase.frame
  const normal = sunStates[config.weather]
  if (!(config.changeSky > 0)) return normal
  const next = sunStates[config.arrivalSky ?? 2],
    w = clip(config.changeSky)
  return normal.map((p, i) =>
    Array.isArray(p) ? p.map((c, j) => lerp(c, next[i][j], w)) : lerp(p, next[i], w),
  )
}

export { getWeather }
