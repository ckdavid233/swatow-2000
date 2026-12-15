import birds from './shaders/swifts.wgsl'
import roofscape from './surfaces/roofscape.wgsl'
import { glass as silverProfile } from '../shared/silvering.js'
import silverSource from './shaders/silvering.wgsl'
import taskLights from './shaders/task-lights.wgsl'
import elevation from './shaders/elevation.wgsl'
import drawing from './shaders/drawing.wgsl'
import fitting from './shaders/fitting.wgsl'
import assembly from './shaders/assembly.wgsl'
import mechanismsTemplate from './shaders/mechanisms.wgsl'
import { TOY, fromHall } from '../shared/department.js'
import paving from './surfaces/paving.wgsl'
import shopfronts from './surfaces/shopfronts.wgsl'
import finishes from './surfaces/finishes.wgsl'
import fixtures from './surfaces/fixtures.wgsl'
import masonry from './surfaces/masonry.wgsl'
import lighting from './surfaces/lighting.wgsl'
import household from './surfaces/household.wgsl'
import kitchens from './surfaces/kitchens.wgsl'
import layout from './shaders/base.wgsl'
import { siteShader } from './probe-sites.js'
import tabletopTemplate from './surfaces/supper-table.wgsl'
import snackTemplate from './surfaces/tin-plate.wgsl'
import cookshopTemplate from './surfaces/cookshop.wgsl'
import department from './surfaces/department.wgsl'
import peach from './surfaces/peach.wgsl'
import cake from './surfaces/moon-pastry.wgsl'
import worldTemplate from './shaders/world.wgsl'
import lightTemplate from './shaders/light.wgsl'
import consomme from './shaders/consomme.wgsl'
import { atTable, SHANG, AIXI, foodPoint } from '../shared/food-streets.js'
import finish from './shaders/finish.wgsl'
import drops from './shaders/drops.wgsl'
import glass from './shaders/glass.wgsl'

const turntable = fromHall(TOY.x, 5.54, TOY.z)
const mechanisms = mechanismsTemplate
  .replace('/* CLOCKWORK */', turntable.map((x) => x.toFixed(8)).join(','))
  .replace('/* RATIO */', (TOY.radius / 0.0274).toFixed(8))
const [px, py, pz] = SHANG.pan
const panAngle = -0.09
const panPoint = foodPoint(
  'shangping',
  px + 0.052 * Math.cos(panAngle) + 0.089 * Math.sin(panAngle),
  py,
  pz + 0.089 * Math.cos(panAngle) - 0.052 * Math.sin(panAngle),
)
const [sx, sy, sz] = AIXI.boiler
const skimPoint = foodPoint(
  'aixi',
  sx + 0.108 * Math.cos(-0.063) + 0.047 * Math.sin(-0.063),
  sy,
  sz + 0.047 * Math.cos(-0.063) - 0.108 * Math.sin(-0.063),
)
const cookshop = cookshopTemplate
  .replace('/* SKIMMER_CENTRE */', [skimPoint[0], skimPoint[2]].map((x) => x.toFixed(7)).join(','))
  .replace('/* GRIDDLE_CENTRE */', [panPoint[0], panPoint[2]].map((v) => v.toFixed(7)).join(','))
const tableSite = atTable('aixi', 0, 0, 0, 1, 0, 0)
const tableOrigin = tableSite.slice(0, 3)
const tableAcross = tableOrigin.map((x, i) => tableSite[i + 3] - x)
const tabletop = tabletopTemplate
  .replace('/* TABLE_ANCHOR */', tableOrigin.map((v) => v.toFixed(8)).join(','))
  .replace('/* TABLE_SIDES */', tableAcross.map((v) => v.toFixed(8)).join(','))
const snackSite = atTable('shangping', 0, 0, 0, 1, 0, 0)
const snackOrigin = snackSite.slice(0, 3)
const snackAlong = snackOrigin.map((x, i) => snackSite[i + 3] - x)
const snack = snackTemplate
  .replace('/* SNACK_ANCHOR */', snackOrigin.map((v) => v.toFixed(8)).join(','))
  .replace('/* SNACK_SIDES */', snackAlong.map((v) => v.toFixed(8)).join(','))
const broth = atTable('aixi', 0.099, 0.0983 * 0.735 - 0.0146, -0.085, 0, 0, 0).slice(0, 3)
const silverConstants = ['wave', 'freq', 'phase', 'bow', 'waist', 'landing', 'flight', 'half']
  .map((k) => 'const silver' + k[0].toUpperCase() + k.slice(1) + '=' + silverProfile[k].toFixed(10) + ';')
  .join('\n')
const silvering =
  silverConstants +
  '\n' +
  ['center', 'across', 'front'].reduce(
    (source, k) =>
      source.replace(
        '/* SILVER_' + k.toUpperCase() + ' */',
        silverProfile[k].map((x) => x.toFixed(9)).join(','),
      ),
    silverSource,
  )
const light =
  consomme.replace('/* BOWL_CENTRE */', broth.map((x) => x.toFixed(8)).join(',')) +
  '\n' +
  lightTemplate.replace('// SILVERING', () => [silvering, drawing, taskLights].join('\n'))
const base = layout.replace('// PROBE_LAYOUT', () => siteShader())
// The deferred pass is one material dispatch. Keep the ordering explicit:
// a few generic texture predicates are fallbacks for older street meshes.
const chain = [paving, shopfronts, finishes, fixtures, masonry, roofscape, lighting, household, kitchens]
  .map((code) => code.trim())
  .join('else ')
const world = worldTemplate
  .replace('// ASSEMBLY', () => [assembly, fitting, elevation].join('\n'))
  .replace('// MECHANISMS', () => mechanisms + '\n' + birds)
  .replace('// SURFACE_CHAIN', () => chain)
  .replace('// DETAIL_SURFACES', () => [department, cookshop, tabletop, snack, peach, cake].join('\n'))
export const shaders = { base, world, light, finish, drops, glass }
