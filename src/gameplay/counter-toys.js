// Camera, film renderer and live play share the same wind-up motion.
// Integrate a trapezoidal velocity curve, then ease the last few centimetres.
const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
const state = { start: -40, initial: 0, tuning: -40, dial: 0, to: 0 }
export function winding(seconds) {
  const t = Math.max(0, seconds - 0.25),
    ramp = 0.53,
    run = 5.09,
    brake = 2.33
  const arc =
    t < ramp
      ? (0.5 * t * t) / ramp
      : t < run
        ? t - ramp / 2
        : t < run + brake
          ? run - ramp / 2 + (t - run) * (1 - (0.5 * (t - run)) / brake)
          : run - ramp / 2 + brake / 2
  const full = run - ramp / 2 + brake / 2
  const settle =
    0.008 *
    Math.sin(46 * (t - run - brake)) *
    ease((t - run - brake + 0.233) / 0.262) *
    (1 - ease((t - run - brake) / 0.32))
  return (2 * Math.PI * arc) / full + settle
}
export function turnKey(code, t, config) {
  if (code === 'clockwork') {
    if (t - state.start < 1.4) return false
    state.start = t
    state.initial = (config.toy || 0) % (2 * Math.PI)
  }
  if (code === 'dial') {
    if (t - state.tuning < 1.29) return false
    state.tuning = t
    state.dial = config.tray || 0
    state.to = state.dial < 0.526 ? 0.934 : 0.219
  }
  return true
}
export function updateToys(t, config) {
  const dt = t - state.start
  if (dt < 8.38) config.toy = state.initial + winding(dt)
  const radio = t - state.tuning
  if (radio < 2.31) {
    const trace =
      ease(radio / 0.931) * 1.162 -
      ease((radio - 0.831) / 0.363) * 0.217 +
      ease((radio - 1.104) / 0.276) * 0.055
    config.tray = state.dial + (state.to - state.dial) * trace
  }
}
