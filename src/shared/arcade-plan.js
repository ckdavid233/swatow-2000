// Metres. End points follow the outer edge of each colonnade. The geometry
// origin is three metres behind this line, with local +Z facing the street.
// The old decoration number is intentionally NOT a unique lot identifier.
// The infill rows and the last two southern bays share two historic numbers.
export const WALK_DEPTH = 3

// [decoration start, x0, z0, x1, z1, bays, reverse facade, infill style?, storeys?]
const rows = [
  [0, -37.5, -3.9, -83, -4, 8, false],
  [8, -21.24, 56.76, -55.38, 84.35, 8, true],
  [16, -87, -21, -20, -21, 12, false],
  [28, -20, -21, -10.6, -27.3, 2, false],
  [30, -10.6, -27.3, -10.6, -87, 11, false],
  [41, 3.12, -82, 3.12, -27, 10, false],
  [51, 3.12, -27, 14, -23.9, 2, false],
  [53, 14, -23.9, 36, -26, 4, false],
  [57, 36, -26, 84, -26, 9, false],
  [66, 77, -9.8, 28, -9.8, 9, false],
  [75, 28, -9.8, 24, -5, 1, false],
  [76, 24, -5, 22, 6, 2, false],
  [78, 22, 6, 28, 10, 1, false],
  [79, 28, 10, 77, 30, 10, false],
  [89, 70, 58, 20, 22, 11, false],
  [100, 20, 22, 14, 21, 1, false],
  [101, 14, 21, 6, 24, 2, false],
  [103, 6, 24, 0, 30, 1, false],
  [104, 0, 30, -14, 72, 8, false],
  // The commercial block north of the department store, and the north end of Guoping.
  [110, -37.5, -3.9, -29.11, -2.8, 2, true, 0],
  [112, -29.11, -2.8, -25.57, 6.932, 2, true, 0],
  [114, -25.57, 6.932, -23.3, 13.19, 1, true, 1],
  [115, -23.3, 13.19, -31.08, 18.92, 2, true, 3],
  [121, -10.6, -87, -10.6, -112, 5, false, 2, 2],
  [126, 3.12, -112, 3.12, -82, 6, false, 2, 2],
]

export function streetPoint({ x, z, angle }, u, depth) {
  return [
    x + u * Math.cos(angle) - depth * Math.sin(angle),
    z - u * Math.sin(angle) - depth * Math.cos(angle),
  ]
}

function divide([first, x0, z0, x1, z1, count, reverse, infill, height = 3]) {
  const length = Math.hypot(x1 - x0, z1 - z0)
  const width = length / count
  const angle = Math.atan2(z0 - z1, x1 - x0) + (reverse ? Math.PI : 0)
  const row = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, angle }
  return Array.from({ length: count }, (_, index) => {
    const id = first + index
    // Older infill blocks were surveyed along the kerb in map order.
    const u = (-length / 2 + width * (index + 0.5)) * (reverse && infill !== undefined ? -1 : 1)
    const [x, z] = streetPoint(row, u, 0)
    const key = (infill === undefined ? 'arcade-' : 'infill-') + id
    const floors = infill === undefined && index % 5 === 2 ? Math.max(2, height - 1) : height
    const style = infill === undefined ? (id * 3 + Math.floor(id / 5)) % 4 : (index + infill) % 4
    return Object.freeze({ key, id, x, z, width, angle, floors, style })
  })
}

export const arcadePlan = Object.freeze(rows.flatMap(divide))
