// Public coordinates for the sales floors, landing, cabin and camera. Metres from bay 4.
export const STORE = Object.freeze({
  x: -14.753126174219368,
  z: 31.539041185441988,
  yaw: 1.8425,
  radius: 24.8,
  bayAngle: 0.199,
  entry: 4.017,
  halfWidth: 13.37,
  rear: -18.84,
  level1: 0.193,
  level2: 4.553,
  soffit: 8.488,
})
export const TOY = Object.freeze({ x: 9.741, z: -11.617, radius: 0.529 })
export const LIFT = Object.freeze({
  x: -2.77,
  front: -15.282,
  back: -17.643,
  half: 1.046,
  door: 0.643,
  travel: 4.36,
})
export const STAIR = Object.freeze({
  x: 4.63,
  half: 2.082,
  foot: -10.25,
  steps: 13,
  tread: 0.296,
  landing: -14.098,
  back: -16.49,
  high: 2.373,
  rise: 2.18,
  mirrorZ: -16.404,
  mirrorY: 3.538,
  mirrorWidth: 1.286,
  mirrorHeight: 1.978,
})
const c = Math.cos(STORE.yaw),
  s = Math.sin(STORE.yaw)
export function toHall(x, z) {
  const dx = x - STORE.x,
    dz = z - STORE.z
  return [c * dx - s * dz, s * dx + c * dz]
}
export function fromHall(x, y, z) {
  return [STORE.x + c * x + s * z, y, STORE.z - s * x + c * z]
}
export function hallPose(x, y, z, u, h, v, fov = 62) {
  return [...fromHall(x, y, z), ...fromHall(u, h, v), fov]
}
export function facadeLimit(x, offset = STORE.entry) {
  let limit = Infinity
  for (let j = -3; j <= 3; j++) {
    const a = j * STORE.bayAngle
    limit = Math.min(limit, (STORE.radius - offset - x * Math.sin(a)) / Math.cos(a) - STORE.radius)
  }
  return limit
}
export function inHall(x, z, edge = 0.02) {
  if (x > -8 || x < -40 || z < 14 || z > 53) return false
  let [u, v] = toHall(x, z)
  return Math.abs(u) < STORE.halfWidth + edge && v > STORE.rear - edge && v < facadeLimit(u) + edge
}
export function inStairs(u, v, r = 0) {
  return Math.abs(u - STAIR.x) < STAIR.half - r && v >= STAIR.back + r && v < STAIR.foot
}
export function stairTread(u, v) {
  if (v <= STAIR.landing) return STAIR.high
  const high = u > STAIR.x
  const count = Math.min(STAIR.steps, 1 + Math.floor((STAIR.foot - v) / STAIR.tread))
  return high
    ? STORE.level2 - (STAIR.rise * (count - 1)) / STAIR.steps
    : STORE.level1 + (STAIR.rise * count) / STAIR.steps
}
export function cabSpace(u, v, pad = 0) {
  return Math.abs(u - LIFT.x) < LIFT.half + pad && v < LIFT.front + 0.05 + pad && v > LIFT.back - pad
}
