import { boundsForGlass } from '../shared/silvering.js'
import { eye } from '../camera/views.js'
import { drawState, playClock } from '../runtime/state.js'
import { STAIR, toHall } from '../shared/department.js'
import { EATERIES, eateryZone } from '../shared/food-streets.js'
import { TAU, clip, lerp, rad } from '../shared/math.js'
import { config } from '../runtime/options.js'
import { M4, Point } from './math-adapter.js'
import { getWeather } from '../runtime/weather.js'

// Camera matrices and the frame-uniform layout consumed by the street and reflection passes.
const prev = new M4()
const sunVP = new M4(),
  P = new M4(),
  rot = new M4(),
  vp = new M4(),
  invVP = new M4(),
  plane = new M4().makeScale(1, -1, 1),
  reflectVP = new M4()
function cameraVP(w, h, jitter) {
  const c = eye,
    sl = Math.sin(c.yaw),
    cl = Math.cos(c.yaw),
    cp = Math.cos(c.pitch),
    sp = Math.sin(c.pitch)
  const vx = sl * cp,
    vy = sp,
    vz = -cl * cp
  const m = Math.min(1, w / h / 1.15)
  let sy = (1 / Math.tan(c.fov * rad * 0.5)) * (0.84 + 0.16 * m),
    sx = (sy * h) / w
  // WebGPU right handed projection, [0,1] device depth.
  let near = 0.063,
    far = 230
  let z = far / (near - far)
  P.set(sx, 0, (-jitter[0] * 2) / w, 0, 0, sy, (-jitter[1] * 2) / h, 0, 0, 0, z, z * near, 0, 0, -1, 0)
  let a = new Point(c.x, c.y, c.z),
    go = new Point(vx, vy, vz).add(a)
  rot
    .lookAt(a, go, new Point(0, 1, 0))
    .setPosition(a)
    .invert()
  vp.multiplyMatrices(P, rot)
  invVP.copy(vp).invert()
  reflectVP.multiplyMatrices(vp, plane)
}
let shadowAnchor = [-999, 0]
function lightVP(dir) {
  const [x, y, z] = dir,
    r = 59
  let sx = eye.z > 163 ? 17 : eye.x > 98 ? 148 : -6,
    sz = eye.z > 163 ? 262 : eye.x > 98 ? 37 : eye.z < -43 ? -73 : eye.z > 24 ? 18 : -3
  const station = EATERIES[eateryZone(eye.x, eye.z)]
  if (station) {
    sx = station.x
    sz = station.z
  }
  if (shadowAnchor[0] !== sx || shadowAnchor[1] !== sz) {
    shadowAnchor = [sx, sz]
    drawState.shadowDirty = true
  }
  const cam = new Point(x * 103 + sx, 103 * y + 6, z * 103 + sz),
    point = new Point(sx, 6, sz)
  const m = new M4()
    .lookAt(cam, point, new Point(0, 1, 0))
    .setPosition(cam)
    .invert()
  let ortho = new M4().set(1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -1 / 217, 0, 0, 0, 0, 1)
  sunVP.multiplyMatrices(ortho, m)
}
function param(mirrored, targetMirror, zShadow) {
  let W = mirrored ? targetMirror.w : drawState.screenWidth,
    H = mirrored ? targetMirror.h : drawState.screenHeight,
    v = mirrored ? reflectVP : vp
  let S = getWeather(),
    pitch = (config.manualSun ?? S[0]) * rad,
    a = S[1] * rad,
    az = config.azimuth != null ? config.azimuth * rad : a
  let sk = [Math.cos(pitch) * Math.sin(az), Math.sin(pitch), Math.cos(pitch) * Math.cos(az)]
  lightVP(sk)
  let u = new Float32Array(160)
  let wet = S[8] * config.wet,
    rain = config.rainOverride ?? S[9] * config.rain,
    art = S[7] * config.lights,
    k = S[2],
    sky = S[4],
    key = S[3],
    haze = S[5]
  if (config.stage >= 806 && config.stage <= 903) {
    wet = 1
    if (config.stage >= 901) rain = 0.98
  }
  if (config.stage >= 1001 && config.stage <= 1007) {
    k = Math.max(0.936, k)
    art = Math.max(0.939, art)
  }
  if (config.stage === 601) {
    k = 1
  }
  if (config.manualSun != null) {
    let sunlit = clip((config.manualSun + 4) / 23),
      atten = lerp(0.316, 1.21, sunlit)
    k = (0.069 + 1.534 * sunlit) * (1 - rain * 0.67) * (config.sunPower ?? 1)
    sky = sky.map((c) => c * atten)
    if (config.manualSun < 8) art = Math.max(art, 0.76)
  }
  if (config.stage >= 1101 && config.stage <= 1104) art = Math.max(0.86, art)
  if (config.stage == 901 || config.stage == 902) rain = 1
  if (config.stage === 303 || config.stage === 304) rain = 0
  const q = drawState.vidQuality,
    dirShift = 0.49 - (Math.PI - az) / TAU
  u.set(v.elements, 0)
  u.set((mirrored ? reflectVP.clone().invert() : invVP).elements, 16)
  u.set(sunVP.elements, 32)
  u.set(prev.elements, 48)
  u.set(
    [
      eye.x,
      mirrored ? -eye.y : eye.y,
      eye.z,
      playClock.simTime,
      W,
      H,
      1 / W,
      1 / H,
      ...sk,
      k,
      ...key,
      1,
      ...sky,
      dirShift,
      ...haze,
      S[6] * (config.mist ?? 1),
      rain,
      wet,
      art,
      S[10],
      config.stage,
      +mirrored,
      +drawState.dirty,
      0,
      config.wind,
      S[11] * config.exposure,
      q,
      drawState.stepCount,
      1 / zShadow,
      config.shade,
      S[12],
      0.802,
      config.bloom * 0.307,
      0.219,
      config.glow,
      1,
      Math.sin(eye.yaw) * Math.cos(eye.pitch),
      Math.sin(eye.pitch),
      -Math.cos(eye.yaw) * Math.cos(eye.pitch),
      eye.fov,
      ...sk,
      drawState.stepCount % 16,
      0,
      0,
      config.grow || 0,
      config.tone || 0,
    ],
    64,
  )
  u.set([config.stamp || 0, config.lid || 0, config.ring || 0, config.mail || 0], 120)
  u.set([config.seatTop || 0, config.inked || 0, config.handset || 0, config.pulse || 0], 124)
  u.set([config.focus || 0, config.iris || 0, config.cinema || 0, config.moon || 0], 128)
  u[134] = config.tv || 0
  u[135] = config.staticBurst || 0
  u.set([config.liftHeight || 0, config.liftBottom || 0, config.liftTop || 0, config.liftLit || 0], 136)
  u.set([config.cityPrint || 0, config.liftCall || 0, config.tray || 0, config.toy || 0], 148)
  if (!mirrored) {
    const [uHall, vHall] = toHall(eye.x, eye.z)
    if (vHall > STAIR.mirrorZ && vHall < -4.56 && Math.abs(uHall - STAIR.x) < 7.1)
      u.set(boundsForGlass(uHall, eye.y, vHall), 140)
  }
  u.set([config.condiment || 0, config.drip || 0, config.flightTime || 0, config.vignette ?? 1], 156)
  u.set([config.pickup || 0, config.reach || 0, config.pinch || 0, config.dunk || 0], 152)
  u.set([config.pan || 0, config.cook || 0, config.noodles || 0, config.drain || 0], 144)
  return u
}

export { vp, invVP, prev, reflectVP, sunVP, param, cameraVP }
