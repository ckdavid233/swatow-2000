const clip = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b)),
  lerp = (a, b, r) => a + (b - a) * r,
  TAU = 2 * Math.PI,
  rad = Math.PI / 180

export { TAU, clip, lerp, rad }
