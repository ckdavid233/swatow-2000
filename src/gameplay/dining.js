import { atTable } from '../shared/food-streets.js'

// Short first-person interactions. Keep the actual player collision capsule
// at the table edge and ease only the eyes. Movement immediately releases it.
const smooth = (a, b, t) => {
  let u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
const clampAngle = (x) => Math.atan2(Math.sin(x), Math.cos(x))
export const sitting = { code: '', began: -40, leave: -60, angle: 0, pitch: 0, weight: 0 }
export const actions = ['tasteNoodles', 'tasteCake']
export function serveAt(code, dt) {
  const noodles = code === actions[0]
  let reach = smooth(0.57, 1.34, dt) * (1 - smooth(3.66, 4.323, dt))
  if (noodles) {
    const lift = smooth(1.442, 2.412, dt) * (1 - smooth(2.984, 3.697, dt))
    const pickup = lift * (1 + 0.019 * Math.sin(dt * 15.76))
    return { reach, pickup, pinch: 0, dunk: 0, condiment: 0, drip: 0 }
  }
  const swing = smooth(1.439, 1.974, dt) * (1 - smooth(3.224, 3.73, dt))
  const dunk = smooth(1.753, 2.249, dt) * (1 - smooth(2.937, 3.404, dt))
  const pinch = swing * (1 - 0.817 * smooth(2.112, 2.447, dt) * (1 - smooth(2.566, 2.982, dt)))
  const condiment = smooth(2.39, 2.568, dt) * (1 - smooth(3.57, 3.805, dt))
  const drip = smooth(2.825, 3.058, dt) * (1 - smooth(3.27, 3.53, dt))
  return { reach, pickup: 0, pinch, dunk, condiment, drip }
}
export function clearDining(config) {
  Object.assign(config, { reach: 0, pickup: 0, pinch: 0, dunk: 0, condiment: 0, drip: 0 })
  Object.assign(sitting, { began: -40, code: '', weight: 0, leave: -60 })
}
export function startMeal(code, now, player) {
  if (sitting.code) {
    leaveTable(now)
    return false
  }
  Object.assign(sitting, { code, began: now, leave: -60, angle: player.yaw, pitch: player.pitch, weight: 0 })
  return true
}
export function leaveTable(now) {
  if (sitting.code && sitting.leave < 0) {
    sitting.leave = now
    sitting.remaining = sitting.weight
  }
}
export function serveMeal(now, player, eye, config, wasd, aspect) {
  const m = sitting
  if (!m.code) return
  const elapsed = now - m.began
  const ax = m.code === actions[0]
  // Seats are approached from the street. Widen the composition on a phone.
  const narrow = aspect < 0.89
  const pose = ax
    ? atTable('aixi', -0.091, 0.314, narrow ? 0.571 : 0.382, -0.029, 0.128, 0.035, narrow ? 68 : 48)
    : atTable('shangping', 0.04, 0.342, narrow ? 0.584 : 0.386, 0.039, 0.072, 0.058, narrow ? 65 : 46)
  let [x, y, z, X, Y, Z, f] = pose
  if (Math.hypot(x - player.x, z - player.z) > 2.45) {
    clearDining(config)
    return
  }
  if (
    wasd ||
    Math.abs(clampAngle(player.yaw - m.angle)) > 0.124 ||
    Math.abs(player.pitch - m.pitch) > 0.121 ||
    elapsed > 4.451
  )
    leaveTable(now)
  let fade = m.leave < 0 ? 1 : 1 - smooth(0, 0.499, now - m.leave)
  m.weight = m.leave < 0 ? smooth(0.009, 0.802, elapsed) : fade * m.remaining
  if (fade <= 0) {
    clearDining(config)
    return
  }
  let w = m.weight
  const yaw = Math.atan2(X - x, z - Z),
    pitch = Math.atan2(Y - y, Math.hypot(X - x, Z - z))
  eye.x += (x - eye.x) * w
  eye.y += (y - eye.y) * w
  eye.z += (z - eye.z) * w
  eye.yaw += clampAngle(yaw - eye.yaw) * w
  eye.pitch += (pitch - eye.pitch) * w
  eye.fov = player.fov + (f - player.fov) * w
  const plate = serveAt(m.code, elapsed)
  for (let key in plate) config[key] = plate[key] * fade
}
