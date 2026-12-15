import { getMaterial } from '../scene/core/geometry.js'

// 05 · Working traffic of the old city. The local chassis axis points toward +Z.
const carcoat = getMaterial('automotive'),
  wGlass = getMaterial('windshield'),
  lensRed = getMaterial('tail'),
  lampFront = getMaterial('headlight'),
  nickel = getMaterial('chrome'),
  upholstery = getMaterial('fabric'),
  rubbery = 0x211f1b,
  cabTrim = 0x3c3933
export { cabTrim, carcoat, lensRed, nickel, rubbery, upholstery, wGlass }
