import { device, UT, UB, uniformBuffer } from '../device.js'
import { workingLight, findTableLights } from '../../shared/table-lights.js'
import { M4, Point } from '../math-adapter.js'

// The street bake is static. For objects small enough to fit on a plate
// the two principal lamps get a local perspective depth map, re-rendered
// on each exposure. This also follows the stamp shaft and the turning blade.
let texture,
  matrices,
  views = [],
  mode = 0
export function initTaskLights(live, group) {
  const n = live ? 2048 : 1
  texture = device.createTexture({
    label: 'Working light shadows',
    size: [n, n, 2],
    format: 'depth32float',
    usage: UT.RENDER_ATTACHMENT | UT.TEXTURE_BINDING,
  })
  matrices = device.createBuffer({
    label: 'Local shadow projections',
    size: 144,
    usage: UB.UNIFORM | UB.COPY_DST,
  })
  if (!live) return
  views = [0, 1].map((j) => {
    const buffer = uniformBuffer()
    const map = texture.createView({ dimension: '2d', baseArrayLayer: j, arrayLayerCount: 1 })
    return { map, buffer, bind: group(buffer), vp: new M4() }
  })
}
export function workingLightViews() {
  return [texture.createView({ dimension: '2d-array' }), { buffer: matrices }]
}
function pick(key, bulbs) {
  const { target, radius, lights } = findTableLights(key, bulbs)
  if (lights.length !== 2) throw Error('The set needs two local light sources.')
  const u = new Float32Array(36)
  lights.forEach(({ at, slot, range }, j) => {
    const from = new Point(...at),
      to = new Point(...target)
    const view = new M4()
      .lookAt(from, to, new Point(0, 0, 1))
      .setPosition(from)
      .invert()
    const near = Math.max(0.069, range - radius * 1.47)
    const far = range + radius * 1.42
    const z = far / (near - far)
    const scale = Math.sqrt(range * range - radius * radius) / radius
    const m = views[j].vp
    m.set(scale, 0, 0, 0, 0, scale, 0, 0, 0, 0, z, z * near, 0, 0, -1, 0).multiply(view)
    u.set(m.elements, 16 * j)
    u[32 + j] = slot
  })
  u[34] = radius
  u[35] = key
  device.queue.writeBuffer(matrices, 0, u)
  mode = key
}
export function castTaskLights(key, bank, cmd, frame, pipe, draw) {
  if (!workingLight(key) || !views.length) return
  if (key !== mode) pick(key, bank)
  const copy = frame.slice()
  for (const { map, buffer, bind, vp } of views) {
    copy.set(vp.elements, 32)
    device.queue.writeBuffer(buffer, 0, copy)
    const pass = cmd.beginRenderPass({
      label: 'Tray shadow',
      colorAttachments: [],
      depthStencilAttachment: {
        view: map,
        depthClearValue: 1,
        depthStoreOp: 'store',
        depthLoadOp: 'clear',
      },
    })
    pass.setPipeline(pipe)
    pass.setBindGroup(0, bind)
    draw(pass, 2, vp)
    pass.end()
  }
}
