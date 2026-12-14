import { drawState, playClock } from '../runtime/state.js'

import { Matrix4 as M4, Vector3 as Point, Frustum, Box3 } from 'three'
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s))
const clip = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b)),
  lerp = (a, b, r) => a + (b - a) * r,
  TAU = 2 * Math.PI,
  rad = Math.PI / 180
const viewport = $('#scene'),
  loadScreen = $('#load'),
  note = $('#detail')
let device,
  adapter,
  adapterName = '',
  ctx,
  swap,
  samplerWrap,
  samplerClamp,
  shadowSampler
let abortReason = ''

const config = {
  quality: 'high',
  resolution: 1,
  weather: 3,
  stage: 0,
  wind: 1,
  wet: 1,
  rain: 1,
  shade: 1,
  manualSun: null,
  lights: 1,
  bloom: 1,
  exposure: 1,
  glow: 1,
  auto: false,
}
const GPUCache = {}
const inspectError = (e) => {
  let raw = e?.message || e?.reason?.message || String(e)
  console.error(raw)
  if (abortReason) return
  abortReason = raw
  playClock.running = false
  loadScreen.style.display = 'flex'
  loadScreen.style.opacity = '1'
  note.textContent = raw
  window.failure = raw
}
window.addEventListener('error', (e) => inspectError(e.error || e))
window.addEventListener('unhandledrejection', (e) => inspectError(e.reason))
function progress(v, msg) {
  $('#line i').style.width = v + '%'
  note.textContent = msg
}
async function readBytes(name) {
  if (DEV) {
    let r = await fetch('compiled/' + name)
    if (!r.ok) throw Error('缺少文件 ' + name)
    return new Uint8Array(await r.arrayBuffer())
  }
  const node = document.getElementById('bin-' + name)
  if (!node) throw Error('资源未打包 ' + name)
  let code = node.textContent
  let bytes
  if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(code)
  else {
    const bin = atob(code)
    bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  }
  if (!name.endsWith('.mp3') && !name.endsWith('/blank.png')) node.remove()
  return bytes
}
async function readJson(name) {
  return JSON.parse(new TextDecoder().decode(await readBytes(name)))
}
async function inflate(name, stride) {
  let bytes = await readBytes(name),
    stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  let lanes = new Uint8Array(await new Response(stream).arrayBuffer()),
    n = lanes.length / stride
  if (stride === 4) {
    let ids = new Uint32Array(n)
    let last = 0
    for (let i = 0; i < n; i++) {
      let z = lanes[i] + (lanes[i + n] << 8) + (lanes[i + 2 * n] << 16) + (lanes[i + 3 * n] << 24)
      last += (z >>> 1) ^ -(z & 1)
      ids[i] = last
    }
    return ids
  }
  let data = new Uint8Array(lanes.length)
  for (let f = 0; f < n; f += 4096)
    for (let k = 0; k < stride; k++) {
      let end = Math.min(n, f + 4096)
      for (let i = f; i < end; i++) data[i * stride + k] = lanes[k * n + i]
    }
  return data
}
const UB = GPUBufferUsage,
  UT = GPUTextureUsage,
  renderAttach = UT.RENDER_ATTACHMENT | UT.TEXTURE_BINDING
function rawBuffer(data, use, label = 'Buffer') {
  let buf = device.createBuffer({
    label,
    size: Math.ceil(data.byteLength / 4) * 4,
    usage: use | UB.COPY_DST,
    mappedAtCreation: true,
  })
  let target = new Uint8Array(buf.getMappedRange())
  target.set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength))
  buf.unmap()
  return buf
}
function newTexture(w, h, format, usage = renderAttach, name = '') {
  return device.createTexture({ label: name, size: [w, h], format, usage })
}
const uniformBuffer = () => device.createBuffer({ size: 640, usage: UB.COPY_DST | UB.UNIFORM })
const fullPass = (cmd, pipe, bind, tex, load = false) => {
  const p = cmd.beginRenderPass({
    colorAttachments: [
      { view: tex.createView(), loadOp: load ? 'load' : 'clear', clearValue: [0, 0, 0, 0], storeOp: 'store' },
    ],
  })
  p.setPipeline(pipe)
  p.setBindGroup(0, bind)
  p.draw(3)
  p.end()
}
const createGroup = (pipe, args) =>
  device.createBindGroup({
    layout: pipe.getBindGroupLayout(0),
    entries: args.flatMap((q, i) => (q ? [{ binding: i, resource: q }] : [])),
  })
const sampleView = (t) => t.createView()
async function moduleWGSL(label, code) {
  const shader = device.createShaderModule({ label, code })
  const report = (await shader.getCompilationInfo()).messages
  const errors = report
    .filter((x) => x.type === 'error')
    .map((x) => label + ' ' + x.lineNum + ' ' + x.message)
  if (errors.length) throw Error(errors.slice(0, 9).join('\n'))
  return shader
}
function flatPipe(shader, frag, format, extra = {}) {
  return device.createRenderPipelineAsync({
    label: frag,
    layout: 'auto',
    vertex: { module: shader, entryPoint: 'full' },
    fragment: { module: shader, entryPoint: frag, targets: [{ format, ...extra }] },
  })
}
async function graphics() {
  if (!navigator.gpu)
    throw Error('此页面需要 WebGPU。请用桌面 Chrome 或 Edge 打开本地 HTML，并启用浏览器的图形加速。')
  adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' })
  if (!adapter) throw Error('未找到 WebGPU 显卡。请使用支持 WebGPU 的 Chrome 或 Edge 并打开图形加速。')
  adapterName = [adapter.info?.vendor, adapter.info?.architecture, adapter.info?.description]
    .filter(Boolean)
    .join(' ')
  const ceiling = adapter.limits.maxBufferSize
  if (/nvidia|radeon|rdna/i.test(adapterName) && !matchMedia('(pointer: coarse)').matches)
    drawState.vidQuality = 1.4
  device = await adapter.requestDevice({
    label: 'Swatow native renderer',
    requiredLimits: { maxBufferSize: Math.min(ceiling, 536870912) },
  })
  device.lost.then((x) => {
    if (x.reason !== 'destroyed') inspectError(new Error('显卡连接中断，请刷新页面重试。 ' + x.message))
  })
  device.addEventListener('uncapturederror', (e) => inspectError(e.error))
  ctx = viewport.getContext('webgpu')
  swap = navigator.gpu.getPreferredCanvasFormat()
  ctx.configure({ device, format: swap, alphaMode: 'opaque', usage: UT.RENDER_ATTACHMENT | UT.COPY_SRC })
  samplerWrap = device.createSampler({
    magFilter: 'linear',
    minFilter: 'linear',
    mipmapFilter: 'linear',
    addressModeU: 'repeat',
    addressModeV: 'repeat',
    addressModeW: 'repeat',
    maxAnisotropy: 4,
  })
  samplerClamp = device.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear' })
  shadowSampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear', compare: 'less-equal' })
  console.log('WebGPU', adapterName)
}

export {
  $,
  $$,
  Box3,
  Frustum,
  GPUCache,
  M4,
  Point,
  TAU,
  UB,
  UT,
  abortReason,
  adapterName,
  clip,
  config,
  createGroup,
  ctx,
  device,
  flatPipe,
  fullPass,
  graphics,
  inflate,
  inspectError,
  lerp,
  loadScreen,
  moduleWGSL,
  newTexture,
  progress,
  rad,
  rawBuffer,
  readBytes,
  readJson,
  renderAttach,
  sampleView,
  samplerClamp,
  samplerWrap,
  shadowSampler,
  swap,
  uniformBuffer,
  viewport,
}
