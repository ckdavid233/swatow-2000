import { device, rawBuffer, UB } from '../device.js'
import { readPlan } from './registry.js'
import { score } from './rules.js'
import { meetDistrict } from '../../shared/construction.js'
import { inflate } from '../../runtime/content.js'

let plan,
  active = 0
export const hasDrawing = () => Boolean(plan)
export let staging
export async function prepareAssembly(vertices) {
  const enabled = DEV && new URLSearchParams(location.search).get('assembly') === '1'
  if (enabled) plan = readPlan(await inflate('scaffold.gz', 1), vertices)
  const data = plan?.map || new Uint32Array(4)
  if (data.byteLength > device.limits.maxStorageBufferBindingSize)
    throw Error('当前显卡无法装入施工数据，关闭装配预览后可继续漫游。')
  staging = rawBuffer(data, UB.STORAGE | UB.COPY_DST, 'Building sequence')
}
export function changeSetup(mode) {
  if (!meetDistrict(mode) || mode === active) return
  if (!plan) throw Error('This sequence needs the assembly render option')
  const poses = score(plan, mode)
  device.queue.writeBuffer(staging, poses.byteOffset, poses)
  active = mode
}
