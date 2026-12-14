// Mechanical noises are synthesized when the object is used. No external clips.
export function clockworkNotes() {
  const notes = []
  for (let i = 0; i < 14; i++) notes.push([0.027 * i, 860 + (i % 5) * 91, 0.011, 0.0007, 0.032, 'triangle'])
  const melody = [79, 76, 74, 71, 69, 74, 76, 79, 81, 76, 74, 71, 74]
  for (const [j, key] of melody.entries()) {
    const t = 0.461 + j * 0.355 + 0.024 * (j % 2) + Math.max(0, j - 9) ** 2 * 0.035,
      f = 440 * 2 ** ((key - 69) / 12)
    for (let [ratio, gain, d] of [
      [1, 0.031, 0.794],
      [2.004, 0.009, 0.462],
      [4.392, 0.0041, 0.193],
    ]) {
      notes.push([t, f * ratio, gain, 0.0021, d])
    }
  }
  return notes
}
export function tuneRadio(s) {
  if (!s.enabled || !s.ready) return
  const ctx = s.ctx,
    t = ctx.currentTime
  const len = 1.537,
    n = Math.ceil(ctx.sampleRate * len)
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate),
    pcm = buffer.getChannelData(0)
  const rand = () => Math.random() * 2 - 1
  let a = 0,
    b = 0,
    phi = 0
  for (let j = 0; j < n; j++) {
    const d = j / ctx.sampleRate,
      noise = rand()
    a = 0.48 * a + 0.52 * noise
    b = 0.953 * b + 0.047 * noise
    const agc = Math.min(1, d / 0.031, (len - d) / 0.26) * (0.557 + 0.334 * Math.sin(16 * d + 1.1))
    phi += (2 * Math.PI * (327 + 1351 * (0.5 + 0.5 * Math.cos(4.761 * d)))) / ctx.sampleRate
    pcm[j] = agc * ((a - b) * 0.129 + 0.024 * Math.sin(phi))
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(s.field)
  source.start(t)
}
