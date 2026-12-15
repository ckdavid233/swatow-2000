import { getMaterial } from '../scene/core/geometry.js'

// Kitchen furniture, goods and structures. All dimensions in metres.
// Rolled rims, feet and their interiors are profiles of revolution, not disks on billboards.
const porcelain = getMaterial('porcelain', { roughness: 0.18 }),
  saltglaze = getMaterial('tileGreen'),
  zLeaf = getMaterial('vein'),
  bamboo = getMaterial('reed'),
  oldEnamel = getMaterial('enamel'),
  clothing = getMaterial('canvas'),
  grains = getMaterial('glutinous')
const tripe = 0xe6ddc5,
  cobalt = 0x274666,
  oxide = 0x8c2115,
  bronze = 0xc89658,
  celadon = 0x679484
export {
  bamboo,
  bronze,
  celadon,
  clothing,
  cobalt,
  grains,
  oldEnamel,
  oxide,
  porcelain,
  saltglaze,
  tripe,
  zLeaf,
}
