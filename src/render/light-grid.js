// Scatter each bulb over the cells of its falloff circle. The amount of work
// follows the sum of illuminated areas. A second floor has its own shortlist.
const W = 144,
  H = 215,
  slots = 12,
  step = 2.25
export function nearbyLights(lamps) {
  const length = W * H * slots,
    indices = new Uint32Array(length * 2)
  const weights = new Float32Array(indices.length)
  const rank = (start, index, weight) => {
    if (weight <= 0.004 || weight <= weights[start + slots - 1]) return
    let i = start + slots - 1
    while (i > start && weights[i - 1] < weight) {
      weights[i] = weights[i - 1]
      indices[i] = indices[i - 1]
      --i
    }
    weights[i] = weight
    indices[i] = index
  }
  for (const [j, [p, , watts, radius]] of lamps.entries()) {
    const localX = p[0] / step + 47.5,
      localZ = p[2] / step + 59.5,
      range = radius + 1.62
    const firstX = Math.max(0, Math.floor(localX - range / step)),
      finalX = Math.min(W - 1, Math.ceil(localX + range / step))
    const firstZ = Math.max(0, Math.floor(localZ - range / step)),
      finalZ = Math.min(H - 1, Math.ceil(localZ + range / step))
    for (let y = firstZ; y <= finalZ; y++)
      for (let x = firstX; x <= finalX; x++) {
        const d2 = ((x - localX) ** 2 + (y - localZ) ** 2) * step * step
        if (d2 > range ** 2) continue
        const k = (y * W + x) * slots,
          dx = (x - 47.5) * step,
          dz = (y - 59.5) * step
        const hall = dx < -11 && dx > -43 && dz > 11 && dz < 56
        rank(k, j + 1, watts / (2.5 + d2 + (hall ? (p[1] - 1.857) ** 2 : 0)))
        if (hall) rank(k + length, j + 1, watts / (2.5 + d2 + (p[1] - 6.275) ** 2))
      }
  }
  return indices
}
