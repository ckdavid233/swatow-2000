// STW1 describes a contiguous occurrence (one cylinder, one cornice,
// one sheet of paper...). Triangle indices can be sorted into visibility
// cells without losing the identity of an occurrence.
export function readPlan(payload, vertexCount) {
  const { buffer, byteLength, byteOffset } = payload
  if (byteLength < 16) throw Error('Truncated construction manifest')
  const [signature, points, n, text] = new Uint32Array(buffer, byteOffset, 4)
  if (signature !== 0x31575453 || points !== vertexCount || 16 + 32 * n + text !== byteLength)
    throw Error('Run the construction bake for this version of the street')
  const book = JSON.parse(new TextDecoder().decode(payload.subarray(16 + 32 * n)))
  const steps = new Float32Array(buffer, byteOffset + 16, n * 8)
  const base = Math.ceil(points / 4) * 4
  // The leading words are absolute pointers, including padding. The tail
  // is updated once per new shot, never for individual exposure samples.
  const map = new Uint32Array(base + steps.length)
  const poses = new Float32Array(map.buffer, base * 4)
  let pos = 0
  const units = new Map()
  for (let i = 0; i < steps.length; i += 8) {
    const [x, y, z, w, h, d, k, b] = steps.subarray(i, i + 8)
    if (
      !Number.isInteger(k) ||
      k < 1 ||
      !book[b] ||
      pos + k > points ||
      !Number.isFinite(x + y + z + w + h + d) ||
      Math.min(w, h, d) < 0
    )
      throw Error('Invalid construction range ' + i / 8)
    map.fill(base + i, pos, pos + k)
    pos += k
    const tag = book[b][3]
    if (!tag || (tag.startsWith('hall-') && tag !== 'hall-fish')) continue
    const a = units.get(tag) || [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
    units.set(tag, a)
    a[0] = Math.min(a[0], x - w * 0.5)
    a[1] = Math.min(a[1], y - h * 0.5)
    a[2] = Math.min(a[2], z - d * 0.5)
    a[3] = Math.max(a[3], x + w * 0.5)
    a[4] = Math.max(a[4], y + h * 0.5)
    a[5] = Math.max(a[5], z + d * 0.5)
  }
  if (pos !== points) throw Error('Incomplete coverage of the street vertices')
  for (const [tag, a] of units) {
    const [x, y, z, X, Y, Z] = a
    units.set(tag, [(x + X) / 2, (y + Y) / 2, (z + Z) / 2, X - x, Y - y, Z - z])
  }
  return { poses, map, steps, book, units, points, n }
}
