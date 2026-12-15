import { projectionForGlass } from '../shared/silvering.js'
import {
  UT,
  abortReason,
  createGroup,
  ctx,
  device,
  flatPipe,
  fullPass,
  moduleWGSL,
  newTexture,
  renderAttach,
  samplerClamp,
  samplerWrap,
  swap,
  uniformBuffer,
} from './device.js'
import { eye } from '../camera/views.js'
import { drawState, playClock, sceneAssets } from '../runtime/state.js'
import { initTaskLights, castTaskLights } from './assembly/task-lights.js'
import { drawElevation, drawingLayer, prepareDrawing } from './assembly/elevation.js'
import { staging, changeSetup, hasDrawing } from './assembly/program.js'
import { shaders } from './shaders.js'
import { actuators, detail, floorMarks, terrain, words } from './resources.js'
import { envBank, glassLayer, lightSet, prepareProbes, shootProbes } from './mirrors.js'
import { STORE, STAIR, toHall, fromHall } from '../shared/department.js'
import { viewport } from '../ui/dom.js'
import { config } from '../runtime/options.js'
import { M4 } from './math-adapter.js'
import { layoutStreet, fmt, hdr, ubo, baseShader } from './layout.js'
import { vp, prev, reflectVP, sunVP, param, cameraVP } from './projection.js'
import { timed, drawCells } from './visibility.js'
import { prepareRain, rebuildRain, renderRain } from './precipitation.js'

let worldPipe,
  sunPipe,
  lighting,
  resolveTemporal,
  exposurePyramid,
  gaussian,
  outputPass,
  baseU,
  flipU,
  skyShadow,
  scenery,
  targetMirror,
  shadowMat,
  viewMat,
  turnMat,
  bloomStage,
  weights,
  halfway,
  defocus,
  backBuffer,
  quarter
let zShadow = 4096,
  faceCache = [],
  gridBinds = [],
  sourceTex = null
async function prepare() {
  const [geo, light, post] = await Promise.all(
    ['world', 'light', 'finish'].map((k) => moduleWGSL(k, baseShader() + shaders[k])),
  )
  let pass = (label, shader, vertex, frag, formats, shadow = false) =>
    device.createRenderPipelineAsync({
      label,
      layout: 'auto',
      vertex: { module: shader, entryPoint: vertex, buffers: layoutStreet },
      fragment: { module: shader, entryPoint: frag, targets: formats.map((format) => ({ format })) },
      depthStencil: {
        format: shadow ? 'depth32float' : 'depth24plus',
        depthWriteEnabled: true,
        depthCompare: 'less',
        depthBias: shadow ? 1 : 0,
        depthBiasSlopeScale: shadow ? 1.37 : 0,
      },
      primitive: { topology: 'triangle-list', cullMode: 'none' },
    })
  ;[worldPipe, sunPipe, lighting, resolveTemporal, exposurePyramid, gaussian, outputPass] = await Promise.all(
    [
      pass('Street drawing', geo, 'street', 'walls', fmt),
      pass('Depth drawing', geo, 'blocker', 'shadow', [], true),
      flatPipe(light, 'illuminate', hdr),
      flatPipe(post, 'temporal', hdr),
      flatPipe(post, 'bright', hdr),
      flatPipe(post, 'blur', hdr),
      flatPipe(post, 'emulsion', swap),
    ],
  )
  baseU = uniformBuffer()
  flipU = uniformBuffer()
  zShadow = drawState.vidQuality > 0.4 ? 4096 : 2048
  skyShadow = newTexture(zShadow, zShadow, 'depth32float')
  sourceTex = newTexture(1, 1, hdr)
  if (hasDrawing()) await prepareDrawing(pass, geo, baseU)
  let geometryGroup = (u) =>
    createGroup(worldPipe, [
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
  shopU = uniformBuffer()
  shopBind = geometryGroup(shopU)
  viewMat = geometryGroup(baseU)
  turnMat = geometryGroup(flipU)
  const depthBind = (u) =>
    createGroup(sunPipe, [
      ubo(u),
      ubo(sceneAssets.metalBank),
      terrain.createView(),
      samplerWrap,
      null,
      null,
      null,
      null,
      ubo(actuators),
      ubo(staging),
    ])
  shadowMat = depthBind(baseU)
  initTaskLights(hasDrawing(), depthBind)
  await prepareProbes({ baseU, flipU, skyShadow, sourceTex, lighting, worldPipe })
  await prepareRain()
}
function allocate(w, h) {
  drawState.screenWidth = w
  drawState.screenHeight = h
  viewport.width = w
  viewport.height = h
  for (let tex of faceCache) tex.destroy()
  faceCache = []
  function tex(u, v, format) {
    let x = newTexture(u, v, format, renderAttach | UT.COPY_SRC)
    faceCache.push(x)
    return x
  }
  const reflectionScale = drawState.vidQuality > 1 ? 0.71 : drawState.vidQuality < 0.8 ? 0.383 : 0.524
  let smallW = Math.ceil(w * reflectionScale),
    smallH = Math.ceil(h * reflectionScale)
  function makeDeferred(isMirror, W, H) {
    const layers = fmt.map((f) => tex(W, H, f)),
      depth = tex(W, H, 'depth24plus'),
      image = tex(W, H, hdr)
    const mirrorView = (isMirror ? sourceTex : targetMirror.image).createView()
    let group = lightSet(
      isMirror ? flipU : baseU,
      layers,
      depth,
      mirrorView,
      envBank,
      isMirror ? undefined : shopCamera.image.createView(),
      !isMirror && hasDrawing() ? drawingLayer(tex, W, H) : undefined,
    )
    return { w: W, h: H, layers, depth, image, group }
  }
  targetMirror = makeDeferred(true, smallW, smallH)
  shopCamera = {
    ...targetMirror,
    image: tex(smallW, smallH, hdr),
    group: lightSet(shopU, targetMirror.layers, targetMirror.depth, sourceTex.createView(), envBank),
  }
  scenery = makeDeferred(false, w, h)
  backBuffer = [tex(w, h, hdr), tex(w, h, hdr)]
  let W = Math.ceil(w / 4),
    H = Math.ceil(h / 4)
  quarter = tex(W, H, hdr)
  halfway = tex(W, H, hdr)
  defocus = tex(W, H, hdr)
  let texbox = () => uniformBuffer()
  weights = [texbox(), texbox()]
  gridBinds = [0, 1].map((j) => ({
    aa: createGroup(resolveTemporal, [
      ubo(baseU),
      scenery.image.createView(),
      backBuffer[1 - j].createView(),
      samplerClamp,
      scenery.depth.createView(),
    ]),
    highlights: createGroup(exposurePyramid, [ubo(baseU), backBuffer[j].createView(), null, samplerClamp]),
    final: createGroup(outputPass, [
      ubo(baseU),
      backBuffer[j].createView(),
      null,
      samplerClamp,
      scenery.depth.createView(),
      defocus.createView(),
    ]),
  }))
  bloomStage = [
    createGroup(gaussian, [ubo(weights[0]), quarter.createView(), null, samplerClamp]),
    createGroup(gaussian, [ubo(weights[1]), halfway.createView(), null, samplerClamp]),
  ]
  rebuildRain(baseU, scenery)
  drawState.dirty = true
}
function fit() {
  let rect = viewport.getBoundingClientRect()
  let limit = drawState.vidQuality > 1 ? 4680000 : drawState.vidQuality < 0.8 ? 1110000 : 2073600
  const factor =
    Math.max(
      0.432,
      Math.min(
        devicePixelRatio * (drawState.vidQuality > 1 ? 1.5 : 1),
        Math.sqrt(limit / (rect.width * rect.height)),
      ),
    ) * config.resolution
  const w = Math.ceil(Math.max(128, rect.width * factor) / 2) * 2,
    h = Math.ceil(Math.max(96, rect.height * factor) / 2) * 2
  if (w !== drawState.screenWidth || h !== drawState.screenHeight) allocate(w, h)
}
function sunRender(cmd) {
  const pass = cmd.beginRenderPass({
    colorAttachments: [],
    depthStencilAttachment: {
      view: skyShadow.createView(),
      depthLoadOp: 'clear',
      depthStoreOp: 'store',
      depthClearValue: 1,
    },
  })
  pass.setPipeline(sunPipe)
  pass.setBindGroup(0, shadowMat)
  drawCells(pass, 2, sunVP)
  pass.end()
}
function streetView(cmd, camera, reflection) {
  const p = cmd.beginRenderPass({
    colorAttachments: camera.layers.map((tex) => ({
      view: tex.createView(),
      loadOp: 'clear',
      storeOp: 'store',
      clearValue: [0, 0, 0, 0],
    })),
    depthStencilAttachment: {
      view: camera.depth.createView(),
      depthLoadOp: 'clear',
      depthStoreOp: 'store',
      depthClearValue: 1,
    },
  })
  p.setPipeline(worldPipe)
  p.setBindGroup(0, reflection ? turnMat : viewMat)
  drawCells(p, reflection ? 1 : 0, reflection ? reflectVP : vp)
  p.end()
  fullPass(cmd, lighting, camera.group, camera.image)
  glassLayer(cmd, camera, reflection)
}
function halton(i, b) {
  let w = 1,
    d = 0
  while (i > 0) {
    w /= b
    d += w * (i % b)
    i = Math.floor(i / b)
  }
  return d - 0.5
}
// The two dressing mirrors share a vertical plane, and the backroom
// and street each retain their own depth-tested parallax in real time.
const shopZ = -29.24,
  shopPlane = new M4().makeScale(1, 1, -1).setPosition(0, 0, shopZ * 2),
  salonVP = new M4()
const [mirrorX, , mirrorZ] = fromHall(STAIR.x, 0, STAIR.mirrorZ)
const mn = Math.sin(STORE.yaw),
  mz = Math.cos(STORE.yaw),
  mb = -mn * mirrorX - mz * mirrorZ
let shopCamera, shopU, shopBind
function renderMirrors(cmd, frame) {
  const dx = eye.x + 39.542,
    dz = eye.z - shopZ
  const [uHall, vHall] = toHall(eye.x, eye.z)
  const landing = Math.abs(uHall - STAIR.x) < 7.1 && vHall > STAIR.mirrorZ && vHall < -4.56 && eye.y < 8.48
  if (!landing && (Math.abs(dx) > 21.7 || dz < 0.06 || dz > 28.5 || eye.y > 7.2 || Math.cos(eye.yaw) < -0.66))
    return
  const [nx, nz, b] = landing ? [mn, mz, mb] : [0, 1, -shopZ]
  const camera = shopCamera,
    u = frame.slice(0)
  if (landing) salonVP.set(...projectionForGlass(eye, frame.subarray(140, 144)))
  else salonVP.multiplyMatrices(vp, shopPlane)
  u.set(salonVP.elements, 0)
  u.set(salonVP.clone().invert().elements, 16)
  let offset = 2 * (eye.x * nx + eye.z * nz + b)
  u[64] = eye.x - offset * nx
  u[66] = eye.z - offset * nz
  u[93] = 2
  const dot = 2 * (u[108] * nx + u[110] * nz)
  u[108] -= dot * nx
  u[110] -= dot * nz
  u.set([nx, 0, nz, landing ? b - 0.109 : b], 140)
  u.set([camera.w, camera.h, 1 / camera.w, 1 / camera.h], 68)
  device.queue.writeBuffer(shopU, 0, u)
  const p = cmd.beginRenderPass({
    colorAttachments: camera.layers.map((tex) => ({
      view: tex.createView(),
      loadOp: 'clear',
      storeOp: 'store',
      clearValue: [0, 0, 0, 0],
    })),
    depthStencilAttachment: {
      view: camera.depth.createView(),
      depthLoadOp: 'clear',
      depthStoreOp: 'store',
      depthClearValue: 1,
    },
  })
  p.setPipeline(worldPipe)
  p.setBindGroup(0, shopBind)
  drawCells(p, 1, salonVP)
  p.end()
  fullPass(cmd, lighting, camera.group, camera.image)
}
let t0Shadow = -100,
  previousOffset = [0, 0]
// A point at rest must land on a stable history pixel. Subtract both projection offsets
// from the screen-space motion vector. The projection itself stays jittered for rasterisation.
const phasesAA = Array.from({ length: 16 }, (_, k) => [
  halton(k + 1, 2) + 0.029296875,
  -halton(k + 1, 3) - 0.03703703,
])
function draw(sampleNo = 0, sampleLimit = 0, subpixel = null) {
  if (!viewMat || abortReason) return
  changeSetup(config.cityPrint)
  timed.calls = 0
  timed.faces = 0
  timed.steps = drawState.stepCount
  const offset = subpixel || (drawState.dirty ? [0, 0] : phasesAA[drawState.stepCount % phasesAA.length])
  cameraVP(drawState.screenWidth, drawState.screenHeight, [offset[0], -offset[1]])
  let frame = param(false, targetMirror, zShadow),
    mirror = param(true, targetMirror, zShadow)
  // The glass uses a fixed-axis off-centre atlas. Jitter that atlas too,
  // independently of film aperture and lens shift, so the tassel and the
  // far banister see distinct subpixels on successive temporal samples.
  if (frame[142] > 0 && (sampleNo || !drawState.dirty)) {
    const j = sampleNo || (drawState.stepCount % 16) + 1
    frame[140] += (2 * halton(j, 5)) / (shopCamera.w * frame[142])
    frame[141] += (2 * halton(j, 7)) / (shopCamera.h * frame[143])
  }
  frame[132] = sampleNo
  frame[133] = sampleLimit
  frame[116] = offset[0] - previousOffset[0]
  frame[117] = offset[1] - previousOffset[1]
  frame[79] = offset[0]
  frame[107] = offset[1]
  previousOffset = offset
  device.queue.writeBuffer(baseU, 0, frame)
  device.queue.writeBuffer(flipU, 0, mirror)
  const cmd = device.createCommandEncoder({ label: 'Xiao Gong Yuan ' + drawState.stepCount })
  if (sampleNo <= 1) castTaskLights(config.cityPrint, sceneAssets.world.bulbs, cmd, frame, sunPipe, drawCells)
  for (let k of [0, 1]) {
    frame.set(k ? [0, 2.42, 0, 0] : [2.53, 0, 0, 0], 116)
    device.queue.writeBuffer(weights[k], 0, frame)
  }
  if (
    drawState.shadowDirty ||
    (config.grow > 0 && sampleNo <= 1) ||
    (drawState.vidQuality > 1 && playClock.simTime - t0Shadow > 0.339 && frame[75] > 0.12)
  ) {
    sunRender(cmd)
    drawState.shadowDirty = false
    timed.shadows++
    t0Shadow = playClock.simTime
  }
  shootProbes(cmd, frame)
  if (frame[89] > 0.059 || config.stage > 700) streetView(cmd, targetMirror, true)
  renderMirrors(cmd, frame)
  if (config.cityPrint > 1 && config.tone > 0 && config.grow < 0.7)
    drawElevation(cmd, scenery.depth, drawCells, vp)
  streetView(cmd, scenery, false)
  if (
    typeof renderRain == 'function' &&
    (!config.grow || config.grow > (config.cityPrint > 1 ? 0.692 : 0.984))
  )
    renderRain(cmd, frame, scenery)
  const b = drawState.stepCount % 2,
    sets = gridBinds[b]
  fullPass(cmd, resolveTemporal, sets.aa, backBuffer[b])
  if (sampleNo >= sampleLimit) {
    fullPass(cmd, exposurePyramid, sets.highlights, quarter)
    fullPass(cmd, gaussian, bloomStage[0], halfway)
    fullPass(cmd, gaussian, bloomStage[1], defocus)
    fullPass(cmd, outputPass, sets.final, ctx.getCurrentTexture())
  }
  device.queue.submit([cmd.finish()])
  prev.copy(vp)
  drawState.dirty = false
  drawState.stepCount++
}

export { allocate, backBuffer, draw, fit, prepare }
