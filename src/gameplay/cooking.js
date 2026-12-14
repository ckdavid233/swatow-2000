// Both stoves use absolute scene time. Button mashing cannot restart the turn
// halfway through the air or strand the skimmer above the pot.
function ramp(t, a, b) {
  const v = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return v * v * (3 - 2 * v)
}
const clock = { skimmer: -99, griddle: -99 }
export function resetStoves(config) {
  clock.skimmer = clock.griddle = -99
  Object.assign(config, { pan: 0, cook: 0, noodles: 0, drain: 0 })
}
export function useStove(code, now) {
  if (!Object.hasOwn(clock, code)) return true
  if (now - clock[code] < (code === 'skimmer' ? 2.632 : 1.719)) return false
  clock[code] = now
  return true
}
export function drainAt(t) {
  const rise = ramp(t, 0.087, 0.768)
  const tremor = 1 - 0.047 * Math.sin(21.44 * t) * ramp(t, 0.716, 0.921) * (1 - ramp(t, 1.349, 1.913))
  return {
    noodles: rise * (1 - ramp(t, 1.798, 2.561)) * tremor,
    drain: ramp(t, 0.234, 0.448) * (1 - ramp(t, 1.284, 1.852)),
  }
}
export function flipAt(t) {
  const lift = ramp(t, 0.168, 0.272)
  const pan = Math.max(0, Math.min(1, (t - 0.242) / 0.572))
  return { pan, cook: lift * (1 - ramp(t, 0.948, 1.697)) }
}
export function runStoves(now, config) {
  const x = now - clock.skimmer,
    y = now - clock.griddle
  if (x >= 0 && clock.skimmer !== -99) {
    Object.assign(config, drainAt(x))
    if (x >= 2.63) clock.skimmer = -99
  }
  if (y >= 0 && clock.griddle !== -99) {
    Object.assign(config, flipAt(y))
    if (y >= 1.71) clock.griddle = -99
  }
}
