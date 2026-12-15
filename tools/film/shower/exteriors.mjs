import { line, picture, ramp } from '../shots/optics.mjs'

const gold = {
  weather: 0,
  manualSun: 25,
  azimuth: 118,
  lights: 0.612,
  wet: 0.067,
  rainOverride: 0,
  exposure: 1.111,
  mist: 0.491,
  bloom: 0.941,
  glow: 0.45,
  wind: 0.78,
  vignette: 0.455,
}
const shower = {
  weather: 2,
  wind: 0.867,
  exposure: 1.078,
  mist: 0.476,
  bloom: 0.85,
  lights: 1.142,
  wet: 1.093,
  rainOverride: 0.812,
}
const evening = {
  weather: 3,
  arrivalSky: 4,
  changeSky: 0.391,
  moon: 0.83,
  wet: 1.08,
  rainOverride: 0,
  lights: 1.264,
  wind: 0.401,
  exposure: 1.224,
  mist: 0.397,
  bloom: 0.874,
  glow: 0.428,
  vignette: 0.394,
}

export function sunlight(s) {
  const p = line(
    [12.378, 4.765, -18.896, -1.645, 5.807, 1.92, 48.636],
    [14.201, 8.836, -17.995, -3.249, 6.185, 3.072, 49.706],
    s,
  )
  return picture(p, { ...gold, flightTime: 2.25 }, 0.008)
}

// The whole survey returns at dusk. The district recedes in one clean
// arc while the screen moves from a roof plan down to an oblique elevation.
export function relief(s, t) {
  const p = line(
    [15.224, 53.683, -14.827, -1.923, 1.727, 2.123, 60.739],
    [19.314, 16.973, -22.133, -3.021, 6.698, 2.881, 56.112],
    s,
  )
  const dusk = ramp(0.21, 0.668, t)
  const blue = ramp(0.666, 0.959, t)
  return picture(
    p,
    {
      ...evening,
      weather: 0,
      arrivalSky: 3,
      changeSky: 0.194 + 0.648 * dusk + 0.158 * blue,
      manualSun: 27.5 - 7.87 * dusk - 1.23 * blue,
      azimuth: 121 + 12.36 * dusk - 13.96 * blue,
      sunPower: 1 - 0.948 * blue,
      lights: 1.194 + 0.597 * dusk - 0.134 * blue,
      exposure: 1.099 + 0.284 * dusk + 0.085 * blue,
      moon: dusk * 0.546,
      mist: 0.216,
      flightTime: 18,
    },
    0.004,
  )
}

export function post(s) {
  return picture(
    line(
      [28.331, 5.286, 287.365, 16.422, 6.362, 260.671, 44.793],
      [23.484, 3.711, 286.04, 16.31, 6.315, 260.708, 45.351],
      s,
    ),
    {
      ...gold,
      manualSun: 27.625,
      azimuth: 56.89,
      changeSky: 0.121,
      arrivalSky: 1,
      exposure: 1.031,
      lights: 1.261,
      mist: 0.535,
    },
    0.008,
  )
}

export function shops(s, t) {
  const cloud = ramp(0.571, 0.993, t)
  return picture(
    line(
      [-31.661, 1.556, -13.234, -30.555, 2.724, -21.764, 50.816],
      [-28.355, 1.619, -13.792, -27.47, 2.702, -21.487, 50.717],
      s,
    ),
    {
      ...gold,
      manualSun: null,
      azimuth: 52.5,
      lights: 1.291,
      arrivalSky: 2,
      changeSky: 0.048 + 0.734 * cloud,
      wind: 0.858 + 0.438 * cloud,
      exposure: 1.088,
      mist: 0.597,
    },
    0.007,
  )
}

export function rain(s, t) {
  return picture(
    line(
      [-28.178, 1.44, -16.791, -16.367, 2.576, -20.773, 48.85],
      [-25.732, 1.526, -16.62, -15.647, 2.628, -20.654, 50.031],
      s,
    ),
    {
      ...shower,
      arrivalSky: 3,
      changeSky: 0.066 + 0.247 * ramp(0.045, 0.624, t),
      rainOverride: 0.298 + 0.603 * ramp(0.01, 0.32, t),
      wet: 0.484 + 0.626 * ramp(0, 0.474, t),
      lights: 1.219,
      exposure: 1.157,
    },
    0.008,
  )
}

export function doorway(s) {
  return picture(
    line(
      [-2.819, 1.787, -78.526, 3.947, 2.519, -79.415, 54.644],
      [-1.369, 1.633, -79.133, 4.662, 2.328, -79.371, 57.734],
      s,
    ),
    { ...shower, rainOverride: 0.643, lights: 1.315, exposure: 1.178, mist: 0.536 },
    0.0063,
  )
}

// One continuous change of reflected sky and rain inside the renderer.
// The street stays wet after the last drops have passed.
export function closingTime(s, t) {
  const dim = ramp(0.393, 0.852, t)
  return picture(
    line(
      [1.229, 2.882, 9.229, -19.37, 11.439, 25.962, 57.716],
      [-1.41, 2.618, 9.007, -19.751, 11.002, 25.328, 57.712],
      s,
    ),
    {
      ...shower,
      rainOverride: 0.507 * (1 - ramp(0.48, 0.738, t)),
      wind: 0.81 - 0.327 * dim,
      wet: 1.152,
      arrivalSky: 3,
      changeSky: 0.046 + 0.94 * dim,
      exposure: 1.092 + 0.177 * dim,
      lights: 1.084 + 0.258 * dim,
      mist: 0.549 - 0.146 * dim,
      moon: 0.54 * dim,
      azimuth: 126,
    },
    0.008,
  )
}

export function fishAtHome(s) {
  const p = line(
    [25.107, 6.144, -1.221, 23.647, 6.238, -1.435, 43.6],
    [25.798, 6.122, -1.216, 23.702, 5.894, -2.002, 57.485],
    s,
  )
  return picture(
    p,
    { ...evening, changeSky: 0.291, lights: 1.079, exposure: 1.149, focus: 1.455 + 1.122 * s },
    0.0024,
  )
}

export function lamplight(s) {
  const p = line(
    [-8.26, 0.864, -19.26, 1.39, 5.01, 1.49, 48.2],
    [-9.85, 1.25, -18.45, 1.23, 5.3, 1.96, 48.3],
    s,
  )
  return picture(p, { ...evening, changeSky: 0.289, exposure: 1.298, lights: 1.221 }, 0.005)
}

export function plaque(s) {
  return picture(
    line(
      [-6.561, 3.916, 6.918, -2.692, 5.719, 2.635, 39.862],
      [-4.644, 4.905, 5.485, -2.742, 5.683, 2.804, 40.214],
      s,
    ),
    { ...evening, exposure: 1.247, lights: 1.211, changeSky: 0.298 },
    0.003,
  )
}
