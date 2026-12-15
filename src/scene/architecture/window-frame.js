import { getMaterial, T, pic, sin } from '../core/geometry.js'

const glazed = getMaterial('glass-pane', {
  color: 0x465454,
  roughness: 0.145,
  metalness: 0.496,
  envMapIntensity: 0.71,
})
const shutter = getMaterial('teak', {
  map: pic('oak'),
  normalMap: pic('oak_n', 1, false),
  roughness: 0.801,
  normalScale: new T.Vector2(0.26, 0.26),
})
const brassA = getMaterial('oxidised-brass', { roughness: 0.466, metalness: 0.511, map: pic('plaster') })
const oldLime = getMaterial('old-lime', {
  map: pic('peel'),
  normalMap: pic('peel_n', 1, false),
  normalScale: new T.Vector2(0.268, 0.268),
  roughness: 0.879,
})
const trace = (a, b = 0) => {
  let k = sin(48.969 * a + 8.4871 * b + 57.23) * 37201.8292
  return k - Math.floor(k)
}
const tiltSlat = new T.BoxGeometry()
tiltSlat.rotateX(-0.307)
export { brassA, oldLime, shutter, tiltSlat, trace }
