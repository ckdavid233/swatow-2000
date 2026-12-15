import { Shape, Path, Vector2, ShapeUtils } from 'three'

// Contours may start with a counter, and the two type families use opposite
// winding orders. Build the containment tree before assigning any cut-outs.
// Each detached component (e.g. the right half of 飘) remains its own solid.
function contains(points, point) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i],
      b = points[j]
    if (a.y > point.y !== b.y > point.y && point.x < a.x + ((point.y - a.y) * (b.x - a.x)) / (b.y - a.y))
      inside = !inside
  }
  return inside
}

export function castLetters(outlines) {
  const rings = outlines
    .map((c) => {
      const points = c.map(([x, y]) => new Vector2(x, y))
      return { points, area: ShapeUtils.area(points) }
    })
    .sort((a, b) => Math.abs(b.area) - Math.abs(a.area))
  const solids = []
  for (const ring of rings) {
    const { points, area } = ring
    if (points.length < 3 || !Number.isFinite(area) || !area) throw Error('Degenerate letter contour')
    const parent = solids.findLast((s) => s.area * area < 0 && contains(s.points, points[0]))
    if (parent) {
      const hole = new Path(points)
      hole.closePath()
      parent.form.holes.push(hole)
    } else {
      const form = new Shape(points)
      form.closePath()
      solids.push({ ...ring, form })
    }
  }
  return solids.map((s) => s.form)
}
