// The route solver takes only occupancy queries from the player controller.
// Keep keyboard input, camera drift and panel transitions out of the search.
import { campusAt } from '../shared/geography.js'
export function makePathfinder({ radiusWalk, closestSpot, freeSpot }) {
  const lerp = (a, b, t) => a + (b - a) * t
  function lineWalk(a, b, r = radiusWalk + 0.065) {
    let len = Math.hypot(a[0] - b[0], a[1] - b[1]),
      n = Math.ceil(len / 0.113)
    for (let j = 1; j <= n; j++)
      if (!freeSpot(lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), r)) return false
    return true
  }
  // Lazy A* with clearance and visibility pruning. Clicking a destination does not place a camera
  // on a rail or carry it through walls. The same solver supplies the optional continuous guided walk.
  function directions(start, end) {
    if (campusAt(...start) !== campusAt(...end)) return []
    let r = 0.286,
      target = closestSpot(end[0], end[1], r, 4.82)
    if (!target) return []
    if (lineWalk(start, target, r)) return [target]
    let cell = 0.225
    let key = (x, z) => x + z * 2048,
      kx = Math.round(start[0] / cell),
      kz = Math.round(start[1] / cell)
    let ht = (x, z) => Math.hypot(x * cell - target[0], z * cell - target[1])
    let nodes = new Map(),
      heap = []
    function push(j) {
      let p = heap.length
      heap.push(j)
      while (p > 0) {
        let q = (p - 1) >> 1
        if (heap[q].f <= j.f) break
        heap[p] = heap[q]
        p = q
      }
      heap[p] = j
    }
    function pop() {
      let root = heap[0],
        top = heap.pop()
      if (heap.length) {
        let i = 0
        while (true) {
          let j = 2 * i + 1
          if (j >= heap.length) break
          if (j + 1 < heap.length && heap[j + 1].f < heap[j].f) j++
          if (heap[j].f >= top.f) break
          heap[i] = heap[j]
          i = j
        }
        heap[i] = top
      }
      return root
    }
    function tryNode(x, z, parent, ds) {
      let g = (parent?.g || 0) + ds,
        hash = key(x, z),
        old = nodes.get(hash)
      if (old && (old.fixed || old.g <= g)) return
      let h = ht(x, z),
        pos = [x * cell, z * cell]
      let rad = Math.abs(x - kx) + Math.abs(z - kz) < 4 ? radiusWalk + 0.003 : r
      if (parent && !freeSpot(...pos, rad)) {
        nodes.set(hash, { fixed: true })
        return
      }
      if (
        parent &&
        ds > cell &&
        (!freeSpot(parent.x * cell, z * cell, rad - 0.007) ||
          !freeSpot(x * cell, parent.z * cell, rad - 0.007))
      )
        return
      let value = { x, z, g, h, f: g + 1.089 * h, p: parent, v: pos, fixed: false }
      if (old) old.fixed = true
      nodes.set(hash, value)
      push(value)
    }
    tryNode(kx, kz, null, 0)
    let best = null,
      steps = 0
    while (heap.length && ++steps < 69000) {
      let a = pop()
      if (a.fixed) continue
      a.fixed = true
      if (a.h < 0.509 && lineWalk(a.v, target, radiusWalk + 0.024)) {
        best = a
        break
      }
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++)
          if (u || v) tryNode(a.x + u, a.z + v, a, cell * (u * v === 0 ? 1 : Math.SQRT2))
    }
    if (!best) return []
    let raw = [target]
    while (best?.p) {
      raw.push(best.v)
      best = best.p
    }
    raw.reverse()
    let p = start,
      res = [],
      j = 0
    while (j < raw.length) {
      let a = raw.length - 1
      while (a > j && !lineWalk(p, raw[a], radiusWalk + 0.05)) a--
      res.push(raw[a])
      p = raw[a]
      j = a + 1
    }
    return res
  }
  return { lineWalk, directions }
}
