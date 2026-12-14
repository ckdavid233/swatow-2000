// Scenographic anchor points. Guoping (near Waima) and Shangping are separately
// bounded street pieces; their anchors do not form a cadastral basemap.
export const EATERIES = Object.freeze({
  aixi: {
    name: '爱西饺面店',
    street: '国平路 · 近外马路',
    x: 106.121,
    z: 199.763,
    angle: -1.516,
    width: 7.944,
    depth: 9.452,
    arcade: 1.416,
    streetWidth: 10.94,
    ground: 0.187,
    range: [-12.41, 14.13],
  },
  shangping: {
    name: '商平无米粿',
    street: '商平路',
    x: -69.388,
    z: 128.341,
    angle: 1.461,
    width: 5.692,
    depth: 8.635,
    arcade: 2.562,
    streetWidth: 10.768,
    ground: 0.179,
    range: [-13.92, 13.681],
  },
})
export const AIXI = Object.freeze({
  table: [2.293, 0.948, -1.329, -0.203],
  boiler: [-1.686, 1.032, -1.258],
  trays: [-0.864, 1.052, -1.178],
})
export const SHANG = Object.freeze({
  table: [-1.364, 0.882, 1.163, -0.192],
  pan: [0.514, 1.069, -0.591],
  spare: [1.597, 1.068, -0.594],
  baskets: [-0.978, 0.996, -1.049],
})
export function eateryZone(x, z) {
  if (x > -92 && x < -50 && z > 101 && z < 157) return 'shangping'
  if (x > 82 && x < 130 && z > 174 && z < 227) return 'aixi'
  return null
}
export function foodPoint(key, u, h, v) {
  const { x, z, angle: a } = EATERIES[key]
  return [x + Math.cos(a) * u + Math.sin(a) * v, h, z + Math.cos(a) * v - Math.sin(a) * u]
}
export function stallPose(key, x, y, z, X, Y, Z, fov = 56) {
  return [...foodPoint(key, x, y, z), ...foodPoint(key, X, Y, Z), fov]
}
export function atTable(key, u, y, v, U, Y, V, fov = 49) {
  const [x, h, z, a] = (key === 'aixi' ? AIXI : SHANG).table
  const place = (u, b, v) => [
    x + u * Math.cos(a) + v * Math.sin(a),
    h + b,
    z + v * Math.cos(a) - u * Math.sin(a),
  ]
  return stallPose(key, ...place(u, y, v), ...place(U, Y, V), fov)
}
