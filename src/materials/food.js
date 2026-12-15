import { getMaterial } from '../scene/core/geometry.js'

// Macro food views. Objects are in metres, including the broken grains on the plate.
// The folds of the open leaf, parted sections, cut food and liquid meniscus are all
// geometry. The small noise terms in the shader only model the surface finish.
const starchSkin = getMaterial('gelled-rice'),
  crispEgg = getMaterial('fried-egg'),
  pickledYolk = getMaterial('salted-yolk')
const amberRice = getMaterial('sticky'),
  marinade = getMaterial('stew'),
  liquid = getMaterial('glaze-wet'),
  fatGlaze = getMaterial('broth'),
  beanpaste = getMaterial('paste'),
  steamedSkin = getMaterial('crystal'),
  oiledWok = getMaterial('seasoned'),
  soot = getMaterial('burner'),
  ringWet = getMaterial('oil-stain'),
  oldGauze = getMaterial('dishrag'),
  lidBamboo = getMaterial('steamer-bamboo')
const teaWhite = 0xf3e7cd,
  eggBlue = 0x47828d,
  wetSage = 0x7b753e
export {
  amberRice,
  beanpaste,
  crispEgg,
  fatGlaze,
  lidBamboo,
  liquid,
  marinade,
  oiledWok,
  oldGauze,
  pickledYolk,
  soot,
  starchSkin,
  steamedSkin,
}
