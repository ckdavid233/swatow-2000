import layout from './shaders/base.wgsl'
import { siteShader } from './probe-sites.js'
import cookshop from './surfaces/cookshop.wgsl'
import department from './surfaces/department.wgsl'
import worldTemplate from './shaders/world.wgsl'
import light from './shaders/light.wgsl'
import finish from './shaders/finish.wgsl'
import drops from './shaders/drops.wgsl'
import glass from './shaders/glass.wgsl'

const base = layout.replace('// PROBE_LAYOUT', () => siteShader())
const world = worldTemplate.replace('// DETAIL_SURFACES', () => department + '\n' + cookshop)
export const shaders = { base, world, light, finish, drops, glass }
