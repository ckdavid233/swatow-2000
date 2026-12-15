import { workingLightViews } from './assembly/task-lights.js'
import { staging } from './assembly/program.js'
import {
  createGroup,
  device,
  moduleWGSL,
  newTexture,
  renderAttach,
  sampleView,
  samplerClamp,
  samplerWrap,
  shadowSampler,
  uniformBuffer,
} from './device.js'
import {
  actuators,
  detail,
  floorMarks,
  gridLight,
  lightDepth,
  lightTable,
  skies,
  terrain,
  words,
} from './resources.js'
import { shaders } from './shaders.js'
import { sceneAssets } from '../runtime/state.js'
import { eye } from '../camera/views.js'
import { sites } from './probe-sites.js'
import { config } from '../runtime/options.js'
import { M4 } from './math-adapter.js'
import { baseShader, fmt, hdr, layoutStreet, ubo } from './layout.js'
import { reflectVP, vp } from './projection.js'
import { drawCells } from './visibility.js'

// Rebuild local six-face reflection probes only on structural/light changes. Each one
// re-renders the real city. The driving cabin and groceries are seen through a later glass layer.
let envBank,
  blankBank,
  glassPipe,
  glassSets,
  probeDeck,
  lastProbeKey = ''
const probeLocations = sites.map((k) => k.pos)
function lensFace(p, k) {
  let axis = (k / 2) | 0,
    side = k % 2 ? -1 : 1,
    N = 0.129,
    F = 194,
    m = F / (F - N)
  let sx = axis == 0 ? [0, 0, 1] : [1, 0, 0],
    sy = axis == 1 ? [0, 0, -1] : [0, -1, 0],
    sz = [0, 0, 0]
  sz[axis] = side
  let proj = new M4().set(...sx, 0, ...sy, 0, ...sz.map((x) => x * m), -m * N, ...sz, 0)
  return proj.multiply(new M4().makeTranslation(-p[0], -p[1], -p[2]))
}
function lightSet(
  u,
  layers,
  depth,
  reflected,
  probes,
  shop = sourceTex.createView(),
  draft = sourceTex.createView(),
) {
  return createGroup(lighting, [
    ubo(u),
    ...layers.map(sampleView),
    depth.createView(),
    skyShadow.createView(),
    shadowSampler,
    skies.createView(),
    samplerClamp,
    reflected,
    ubo(lightTable),
    ubo(gridLight),
    lightDepth.createView(),
    probes.createView(),
    shop,
    draft,
    ...workingLightViews(),
  ])
}
let skyShadow, sourceTex, lighting, worldPipe
async function prepareProbes(passes) {
  const { baseU, flipU } = passes
  ;({ skyShadow, sourceTex, lighting, worldPipe } = passes)
  const sh = await moduleWGSL('Local glass', baseShader() + shaders.glass)
  const glBlend = {
    color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
    alpha: { srcFactor: 'zero', dstFactor: 'one', operation: 'add' },
  }
  glassPipe = await device.createRenderPipelineAsync({
    label: 'Glass and chrome',
    layout: 'auto',
    vertex: { module: sh, entryPoint: 'autoGlass', buffers: layoutStreet },
    fragment: { module: sh, entryPoint: 'shine', targets: [{ format: hdr, blend: glBlend }] },
    depthStencil: { format: 'depth24plus', depthCompare: 'less-equal', depthWriteEnabled: false },
    primitive: { cullMode: 'none' },
  })
  let W = 288
  let makeBank = (w, depth) =>
    device.createTexture({ label: 'Car reflections', size: [w, w, depth], format: hdr, usage: renderAttach })
  envBank = makeBank(W, probeLocations.length * 6)
  blankBank = makeBank(2, 2)
  let layers = fmt.map((f) => newTexture(W, W, f)),
    depth = newTexture(W, W, 'depth24plus')
  let faces = probeLocations.flatMap((pos, i) =>
    [0, 1, 2, 3, 4, 5].map((k) => {
      let u = uniformBuffer(),
        matrix = lensFace(pos, k)
      let image = envBank.createView({ dimension: '2d', baseArrayLayer: i * 6 + k, arrayLayerCount: 1 })
      let lighting = lightSet(u, layers, depth, sourceTex.createView(), blankBank)
      let bind = createGroup(worldPipe, [
        ubo(u),
        ubo(sceneAssets.metalBank),
        terrain.createView(),
        samplerWrap,
        detail.createView(),
        words.createView(),
        samplerClamp,
        ubo(floorMarks),
        ubo(actuators),
        ubo(staging),
      ])
      return { pos, matrix, params: u, image, lighting, bind }
    }),
  )
  probeDeck = { layers, depth, faces, W }
  glassSets = [baseU, flipU].map((u) =>
    createGroup(glassPipe, [ubo(u), envBank.createView(), samplerClamp, terrain.createView(), samplerWrap]),
  )
}
function shootProbes(cmd, layout) {
  if (!probeDeck) return
  if (config.stage > 0 && config.stage < 403) return
  let key = [
    eye.z > 163,
    config.weather,
    config.manualSun,
    config.azimuth,
    config.lights,
    config.stage > 0 && config.stage < 600 ? config.stage : 0,
  ].join('/')
  const sector = [Math.floor(eye.x / 14), Math.floor(eye.z / 14), eye.y > 4.4].join('/')
  if (key + sector === lastProbeKey) return
  lastProbeKey = key + sector
  let { layers, depth, faces, W } = probeDeck
  let view = layout.slice(0)
  for (let k of faces) {
    if (Math.hypot(k.pos[0] - eye.x, k.pos[2] - eye.z) > 58 || k.memo === key) continue
    k.memo = key
    let { pos, matrix, params, image, bind } = k
    view.set(matrix.elements, 0)
    view.set(matrix.clone().invert().elements, 16)
    view.set(pos, 64)
    view.set([W, W, 1 / W, 1 / W], 68)
    view[92] = config.stage > 0 && config.stage < 600 ? config.stage : 0
    view[93] = 0
    view[95] = 1
    view[98] = 0
    view[103] = 0
    device.queue.writeBuffer(params, 0, view)
    const p = cmd.beginRenderPass({
      colorAttachments: layers.map((t) => ({
        view: t.createView(),
        loadOp: 'clear',
        storeOp: 'store',
        clearValue: [0, 0, 0, 0],
      })),
      depthStencilAttachment: {
        view: depth.createView(),
        depthLoadOp: 'clear',
        depthStoreOp: 'store',
        depthClearValue: 1,
      },
    })
    p.setPipeline(worldPipe)
    p.setBindGroup(0, bind)
    drawCells(p, 4, matrix)
    p.end()
    const q = cmd.beginRenderPass({
      colorAttachments: [{ view: image, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }],
    })
    q.setPipeline(lighting)
    q.setBindGroup(0, k.lighting)
    q.draw(3)
    q.end()
  }
}
function glassLayer(cmd, cam, reflection) {
  if (!glassPipe || (config.stage > 0 && config.stage < 403)) return
  const pass = cmd.beginRenderPass({
    colorAttachments: [{ view: cam.image.createView(), loadOp: 'load', storeOp: 'store' }],
    depthStencilAttachment: { view: cam.depth.createView(), depthReadOnly: true },
  })
  pass.setPipeline(glassPipe)
  pass.setBindGroup(0, glassSets[+reflection])
  drawCells(pass, 3, reflection ? reflectVP : vp)
  pass.end()
}

export { envBank, glassLayer, lightSet, prepareProbes, shootProbes }
