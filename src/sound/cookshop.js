// A line of broth leaving a wire basket, and the short bloom of noise when
// a wet cake returns to the iron. No downloaded loops or voice recordings.
export function stoveSound(state, kind) {
  if (!state.enabled || !state.ready) return
  const boiling = kind === 'skimmer'
  const ctx = state.ctx,
    rate = ctx.sampleRate
  const duration = boiling ? 2.668 : 1.956
  let seed = boiling ? 741 : 917
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const n = Math.ceil(rate * duration)
  const source = ctx.createBufferSource(),
    buffer = ctx.createBuffer(1, n, rate)
  const pcm = buffer.getChannelData(0)
  let roll = 0,
    hi = 0,
    b = 0,
    c = 0
  const env = (t, start, release) =>
    t >= start ? Math.min(1, (t - start) / 0.019) * Math.exp(-(t - start) / release) : 0
  for (let i = 0; i < n; i++) {
    const t = i / rate,
      r = random() * 2 - 1
    roll = 0.959 * roll + 0.041 * r
    hi = 0.453 * hi + 0.547 * r
    b = 0.866 * b + 0.134 * r
    c = 0.921 * c + 0.079 * (random() < 0.005 ? 6 : 0)
    let u = boiling
      ? 0.783 * env(t, 0.138, 0.691) + 0.367 * env(t, 2.119, 0.24)
      : 0.42 * env(t, 0.05, 0.395) + 0.88 * env(t, 0.802, 0.506)
    let sound = boiling
      ? 0.38 * b - 0.34 * roll + 0.049 * hi
      : (0.145 * (hi - b) + 0.175 * roll) * (1 + c * 2.63)
    pcm[i] = u * sound * Math.min(1, (duration - t) * 6)
  }
  for (let j = 0; j < (boiling ? 33 : 94); j++) {
    const pos = boiling ? 0.328 + random() ** 0.832 * 1.327 : 0.762 + random() ** 1.67 * 0.973
    const freq = boiling ? 571 + random() * 1104 : 1271 + random() * 3531
    let len = boiling ? 0.067 : 0.021,
      gain = (boiling ? 0.0161 : 0.0249) * (0.45 + 0.691 * random())
    let start = Math.round(pos * rate)
    for (let k = 0; k < rate * len && start + k < n; k++) {
      const dt = k / rate,
        d = dt / len
      pcm[start + k] +=
        gain * Math.sin(6.283185 * freq * dt * (1 + 0.43 * d)) * Math.exp(-5.9 * d) * Math.min(1, d * 57)
    }
  }
  source.buffer = buffer
  source.connect(state.field)
  source.start(ctx.currentTime)
  state.quietUntil = ctx.currentTime + duration * 0.92
}
