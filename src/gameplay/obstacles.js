// Only geometry-authored obstacles participate. Facade centre lines are
// addresses for the map. They do not imply a jamb or a solid wall.
const cell = (point) => Math.floor(point / 3)
const key = (x, z) => x + 128 * z
const margin = 0.92

export function indexObstacles({ obstacles, boxes }) {
  const bins = new Map()
  function add(obj, span) {
    for (let z = cell(obj.z - span); z <= cell(obj.z + span); z++)
      for (let x = cell(obj.x - span); x <= cell(obj.x + span); x++) {
        const id = key(x, z)
        if (!bins.has(id)) bins.set(id, [])
        bins.get(id).push(obj)
      }
  }
  for (const [x, z, r, stage] of obstacles) add({ x, z, r, stage }, r + margin)
  for (const [x, z, w, d, yaw, stage] of boxes) {
    add({ x, z, w, d, si: Math.sin(yaw), co: Math.cos(yaw), stage }, Math.hypot(w, d) + margin)
  }
  return (x, z) => bins.get(key(cell(x), cell(z)))
}

// Disc versus a post or an oriented rectangle in the local XZ plane.
// Request an impulse only while walking. Path searches only need the boolean.
export function penetration(o, x, z, r, impulse = false) {
  const dx = x - o.x,
    dz = z - o.z
  if (o.r != null) {
    const R = r + o.r,
      D = dx * dx + dz * dz
    if (D >= R * R) return null
    if (!impulse) return true
    const k = Math.sqrt(D)
    return k < 1e-7 ? [R + 0.001, 0] : [dx * ((R + 0.00018) / k - 1), dz * ((R + 0.00018) / k - 1)]
  }
  let a = dx * o.co - dz * o.si,
    b = dx * o.si + dz * o.co,
    wa = Math.abs(a) - o.w,
    db = Math.abs(b) - o.d
  if (wa >= r || db >= r) return null
  if (wa > 0 && db > 0 && wa * wa + db * db >= r * r) return null
  if (!impulse) return true
  let q = 0,
    t = 0
  if (wa > 0 && db > 0) {
    let d = Math.sqrt(wa * wa + db * db),
      f = (r + 0.00021) / d - 1
    q = Math.sign(a) * wa * f
    t = Math.sign(b) * db * f
  } else if (wa > db) q = (a >= 0 ? 1 : -1) * (r + 0.00022 - wa)
  else t = (b >= 0 ? 1 : -1) * (r + 0.00022 - db)
  return [q * o.co + t * o.si, -q * o.si + t * o.co]
}
