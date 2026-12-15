import { T, getMaterial, pic } from '../scene/core/geometry.js'

// The geometry stage records surfaces only. The runtime shaders apply the
// world-space UVs and damp plaster treatment after baking.
function stoneMix(k, rough, normal) {
  let m = getMaterial(k, {
    map: pic(k),
    roughnessMap: pic(k + '_r', 1, false),
    normalMap: pic(k + '_n', 1, false),
    roughness: rough,
    normalScale: new T.Vector2(normal, normal),
  })
  return m
}
const agedWall = stoneMix('peel', 0.923, 0.737),
  pier = stoneMix('crack', 0.85, 0.55),
  paintRed = stoneMix('vermilion', 0.624, 0.29),
  wood = stoneMix('oak', 0.832, 0.42)
const bulbMat = getMaterial('tube', { color: 0xffedc2 })
export { stoneMix, agedWall, pier, paintRed, wood, bulbMat }
