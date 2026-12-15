import { setup } from './construction.js'
import { platePose } from './piaoxiang.js'
import { SHANG, foodPoint } from './food-streets.js'
import { poseHere } from './geography.js'

// Radius covers the subject and a margin on each side for penumbra search.
const stations = new Map([
  [setup.peach, [platePose(0, 0.971, 0, 0, 0, 0), 0.394]],
  [setup.griddle, [foodPoint('shangping', ...SHANG.pan), 0.742]],
  [setup.stamp, [poseHere('post', 0, 1.611, -7.159, 0, 0, 0), 0.409]],
])
export const workingLight = (mode) => stations.has(mode)
export function findTableLights(mode, bank) {
  const [point, radius] = stations.get(mode)
  const [x, y, z] = point
  const lights = bank
    .map(([at, , power, reach], i) => {
      const r2 = (x - at[0]) ** 2 + (y - at[1]) ** 2 + (z - at[2]) ** 2
      const falloff = Math.max(0, 1 - r2 / (reach * reach))
      const score = (power * falloff * falloff) / (0.432 + r2)
      return { at, score, slot: i + 1, range: Math.sqrt(r2) }
    })
    .filter((q) => q.range > radius * 1.2 && q.score > 0 && q.at[1] > y + 0.187)
  lights.sort((a, b) => b.score - a.score)
  return { target: [x, y, z], radius, lights: lights.slice(0, 2) }
}
