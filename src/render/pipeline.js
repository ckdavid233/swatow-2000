import { boundsForGlass, projectionForGlass } from '../shared/silvering.js'
import {
  Frustum,
  GPUCache,
  M4,
  Point,
  TAU,
  UT,
  abortReason,
  clip,
  config,
  createGroup,
  ctx,
  device,
  flatPipe,
  fullPass,
  lerp,
  moduleWGSL,
  newTexture,
  rad,
  renderAttach,
  samplerClamp,
  samplerWrap,
  swap,
  uniformBuffer,
  viewport,
} from './device.js'
import { skyEase } from '../ui/panel.js'
import { eye } from '../camera/views.js'
import { drawState, playClock, sceneAssets } from '../runtime/state.js'
import { initTaskLights, castTaskLights } from './assembly/task-lights.js'
import { drawElevation, drawingLayer, prepareDrawing } from './assembly/elevation.js'
import { staging, changeSetup, hasDrawing } from './assembly/program.js'
import { shaders } from './shaders.js'
import { actuators, detail, floorMarks, terrain, words } from './resources.js'
import { envBank, glassLayer, lightSet, prepareProbes, shootProbes } from './mirrors.js'
import { prepareRain, rebuildRain, renderRain } from '../ui/settings.js'
import { STORE, STAIR, toHall, fromHall } from '../shared/department.js'
import { EATERIES, eateryZone } from '../shared/food-streets.js'

const fmt = ['rgba8unorm-srgb', 'rgba8unorm', 'rgba8unorm', 'rgba8unorm'],
  hdr = 'rgba16float'
const layoutStreet = [
  {
    arrayStride: 32,
    attributes: ['float32x3', 'snorm8x4', 'float16x2', 'unorm8x4', 'uint32', 'unorm8x4'].map((format, i) => ({
      format,
      shaderLocation: i,
      offset: [0, 12, 16, 20, 24, 28][i],
    })),
  },
]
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
  rawAO,
  bloomStage,
  weights,
  writeStage,
  halfway,
  defocus,
  backBuffer,
  quarter
let zShadow = 4096,
  prev = new M4(),
  faceCache = [],
  gridBinds = [],
  sourceTex = null,
  recordS = []
const frustum = new Frustum()
let timed = { steps: 0, faces: 0, calls: 0, shadows: 0 }
const sunVP = new M4(),
  P = new M4(),
  rot = new M4(),
  vp = new M4(),
  invVP = new M4(),
  plane = new M4().makeScale(1, -1, 1),
  reflectVP = new M4()
const ubo = (b) => ({ buffer: b })
const sunStates = [
  // pitch / azimuth / sun / key / sky / haze / light density / artificial / wet / rain / layer / exposure / sky exposure
  [
    28,
    138,
    2.13,
    [1, 0.701, 0.437],
    [0.264, 0.333, 0.431],
    [0.546, 0.541, 0.506],
    0.00552,
    0.291,
    0.874,
    0,
    0.21,
    1.064,
    0.872,
  ],
  [
    50,
    53,
    1.2,
    [1, 0.906, 0.757],
    [0.437, 0.49, 0.586],
    [0.567, 0.629, 0.67],
    0.0065,
    0.119,
    0.21,
    0,
    0.56,
    1.08,
    0.935,
  ],
  [
    23,
    238,
    0.235,
    [0.868, 0.791, 0.72],
    [0.173, 0.214, 0.291],
    [0.369, 0.403, 0.492],
    0.01214,
    1.112,
    1,
    0.9,
    0.86,
    1.233,
    0.627,
  ],
  [
    8,
    267,
    0.052,
    [1, 0.558, 0.346],
    [0.063, 0.103, 0.191],
    [0.253, 0.304, 0.432],
    0.0114,
    1.414,
    0.994,
    0.62,
    0.684,
    1.36,
    0.486,
  ],
  [
    0,
    321,
    0.0,
    [0.889, 0.669, 0.397],
    [0.026, 0.046, 0.097],
    [0.048, 0.082, 0.151],
    0.0119,
    1.486,
    1,
    0.91,
    0.805,
    1.33,
    0.041,
  ],
]
function getWeather() {
  if (skyEase) return skyEase.frame
  const normal = sunStates[config.weather]
  if (!(config.changeSky > 0)) return normal
  const next = sunStates[config.arrivalSky ?? 2],
    w = clip(config.changeSky)
  return normal.map((p, i) =>
    Array.isArray(p) ? p.map((c, j) => lerp(c, next[i][j], w)) : lerp(p, next[i], w),
  )
}
function cameraVP(w, h, jitter) {
  const c = eye,
    sl = Math.sin(c.yaw),
    cl = Math.cos(c.yaw),
    cp = Math.cos(c.pitch),
    sp = Math.sin(c.pitch)
  const vx = sl * cp,
    vy = sp,
    vz = -cl * cp
  const m = Math.min(1, w / h / 1.15)
  let sy = (1 / Math.tan(c.fov * rad * 0.5)) * (0.84 + 0.16 * m),
    sx = (sy * h) / w
  // WebGPU right handed projection, [0,1] device depth.
  let near = 0.063,
    far = 230
  let z = far / (near - far)
  P.set(sx, 0, (-jitter[0] * 2) / w, 0, 0, sy, (-jitter[1] * 2) / h, 0, 0, 0, z, z * near, 0, 0, -1, 0)
  let a = new Point(c.x, c.y, c.z),
    go = new Point(vx, vy, vz).add(a)
  rot
    .lookAt(a, go, new Point(0, 1, 0))
    .setPosition(a)
    .invert()
  vp.multiplyMatrices(P, rot)
  invVP.copy(vp).invert()
  reflectVP.multiplyMatrices(vp, plane)
}
let shadowAnchor = [-999, 0]
function lightVP(dir) {
  const [x, y, z] = dir,
    s = 0.5 * zShadow,
    r = 59
  let sx = eye.z > 163 ? 17 : eye.x > 98 ? 148 : -6,
    sz = eye.z > 163 ? 262 : eye.x > 98 ? 37 : eye.z < -43 ? -73 : eye.z > 24 ? 18 : -3
  const station = EATERIES[eateryZone(eye.x, eye.z)]
  if (station) {
    sx = station.x
    sz = station.z
  }
  if (shadowAnchor[0] !== sx || shadowAnchor[1] !== sz) {
    shadowAnchor = [sx, sz]
    drawState.shadowDirty = true
  }
  const cam = new Point(x * 103 + sx, 103 * y + 6, z * 103 + sz),
    point = new Point(sx, 6, sz)
  const m = new M4()
    .lookAt(cam, point, new Point(0, 1, 0))
    .setPosition(cam)
    .invert()
  let ortho = new M4().set(1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -1 / 217, 0, 0, 0, 0, 1)
  sunVP.multiplyMatrices(ortho, m)
}
function param(mirrored = false) {
  let W = mirrored ? targetMirror.w : drawState.screenWidth,
    H = mirrored ? targetMirror.h : drawState.screenHeight,
    v = mirrored ? reflectVP : vp
  let S = getWeather(),
    pitch = (config.manualSun ?? S[0]) * rad,
    a = S[1] * rad,
    az = config.azimuth != null ? config.azimuth * rad : a
  let sk = [Math.cos(pitch) * Math.sin(az), Math.sin(pitch), Math.cos(pitch) * Math.cos(az)]
  lightVP(sk)
  let u = new Float32Array(160)
  let wet = S[8] * config.wet,
    rain = config.rainOverride ?? S[9] * config.rain,
    art = S[7] * config.lights,
    k = S[2],
    sky = S[4],
    key = S[3],
    haze = S[5]
  if (config.stage >= 806 && config.stage <= 903) {
    wet = 1
    if (config.stage >= 901) rain = 0.98
  }
  if (config.stage >= 1001 && config.stage <= 1007) {
    k = Math.max(0.936, k)
    art = Math.max(0.939, art)
  }
  if (config.stage === 601) {
    k = 1
  }
  if (config.manualSun != null) {
    let sunlit = clip((config.manualSun + 4) / 23),
      atten = lerp(0.316, 1.21, sunlit)
    k = (0.069 + 1.534 * sunlit) * (1 - rain * 0.67) * (config.sunPower ?? 1)
    sky = sky.map((c) => c * atten)
    if (config.manualSun < 8) art = Math.max(art, 0.76)
  }
  if (config.stage >= 1101 && config.stage <= 1104) art = Math.max(0.86, art)
  if (config.stage == 901 || config.stage == 902) rain = 1
  if (config.stage === 303 || config.stage === 304) rain = 0
  const q = drawState.vidQuality,
    dirShift = 0.49 - (Math.PI - az) / TAU
  u.set(v.elements, 0)
  u.set((mirrored ? reflectVP.clone().invert() : invVP).elements, 16)
  u.set(sunVP.elements, 32)
  u.set(prev.elements, 48)
  u.set(
    [
      eye.x,
      mirrored ? -eye.y : eye.y,
      eye.z,
      playClock.simTime,
      W,
      H,
      1 / W,
      1 / H,
      ...sk,
      k,
      ...key,
      1,
      ...sky,
      dirShift,
      ...haze,
      S[6] * (config.mist ?? 1),
      rain,
      wet,
      art,
      S[10],
      config.stage,
      +mirrored,
      +drawState.dirty,
      0,
      config.wind,
      S[11] * config.exposure,
      q,
      drawState.stepCount,
      1 / zShadow,
      config.shade,
      S[12],
      0.802,
      config.bloom * 0.307,
      0.219,
      config.glow,
      1,
      Math.sin(eye.yaw) * Math.cos(eye.pitch),
      Math.sin(eye.pitch),
      -Math.cos(eye.yaw) * Math.cos(eye.pitch),
      eye.fov,
      ...sk,
      drawState.stepCount % 16,
      0,
      0,
      config.grow || 0,
      config.tone || 0,
    ],
    64,
  )
  u.set([config.stamp || 0, config.lid || 0, config.ring || 0, config.mail || 0], 120)
  u.set([config.seatTop || 0, config.inked || 0, config.handset || 0, config.pulse || 0], 124)
  u.set([config.focus || 0, config.iris || 0, config.cinema || 0, config.moon || 0], 128)
  u[134] = config.tv || 0
  u[135] = config.staticBurst || 0
  u.set([config.liftHeight || 0, config.liftBottom || 0, config.liftTop || 0, config.liftLit || 0], 136)
  u.set([config.cityPrint || 0, config.liftCall || 0, config.tray || 0, config.toy || 0], 148)
  if (!mirrored) {
    const [uHall, vHall] = toHall(eye.x, eye.z)
    if (vHall > STAIR.mirrorZ && vHall < -4.56 && Math.abs(uHall - STAIR.x) < 7.1)
      u.set(boundsForGlass(uHall, eye.y, vHall), 140)
  }
  u.set([config.condiment || 0, config.drip || 0, config.flightTime || 0, config.vignette ?? 1], 156)
  u.set([config.pickup || 0, config.reach || 0, config.pinch || 0, config.dunk || 0], 152)
  u.set([config.pan || 0, config.cook || 0, config.noodles || 0, config.drain || 0], 144)
  return u
}
const baseShader = () => 'diagnostic(off, derivative_uniformity);\n' + shaders.base + '\n'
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
  await prepareProbes()
  if (typeof prepareRain == 'function') await prepareRain()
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
  if (typeof rebuildRain == 'function') rebuildRain()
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
function drawCells(p, mode, matrix) {
  frustum.setFromProjectionMatrix(matrix)
  p.setVertexBuffer(0, GPUCache.v)
  p.setIndexBuffer(GPUCache.ix, 'uint32')
  let lo = -1,
    num = 0,
    pg = 0
  function flush() {
    if (num > 0) {
      const base = GPUCache.regions?.[pg]?.first || 0
      p.drawIndexed(num, 1, lo, -base, base)
      timed.calls++
      timed.faces += num / 3
      num = 0
      lo = -1
    }
  }
  for (let c of GPUCache.chunks) {
    if ((mode === 3) !== c.mode >= 4 || !frustum.intersectsBox(c.box)) continue
    let lod = c.mode % 2 === 1,
      near = (c.x - eye.x) ** 2 + (c.z - eye.z) ** 2
    if (mode !== 2 && lod && near > (mode === 1 ? 1056 : drawState.vidQuality > 1 ? 4600 : 2424)) continue
    if (mode === 1 && c.box.max.y < 0.07) continue
    if (near > 8100 && mode > 0 && lod) continue
    if (lo + num !== c.first || pg !== c.page) flush()
    if (pg !== c.page) {
      pg = c.page
      p.setVertexBuffer(0, GPUCache.regions[pg].b)
    }
    if (num === 0) lo = c.first
    num += c.n
  }
  flush()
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
let reflectAge = 0,
  t0Shadow = -100,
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
  let frame = param(false),
    mirror = param(true)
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
    renderRain(cmd, frame)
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

export {
  allocate,
  backBuffer,
  baseShader,
  baseU,
  draw,
  drawCells,
  fit,
  flipU,
  fmt,
  getWeather,
  hdr,
  invVP,
  layoutStreet,
  lighting,
  prepare,
  reflectVP,
  scenery,
  skyShadow,
  sourceTex,
  timed,
  ubo,
  vp,
  worldPipe,
}
