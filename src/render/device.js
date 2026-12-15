import { drawState, playClock } from '../runtime/state.js'
import { note, viewport, loadScreen } from '../ui/dom.js'

let device,
  adapter,
  adapterName = '',
  ctx,
  swap,
  samplerWrap,
  samplerClamp,
  shadowSampler
let abortReason = ''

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
const UB = globalThis.GPUBufferUsage,
  UT = globalThis.GPUTextureUsage,
  renderAttach = UT?.RENDER_ATTACHMENT | UT?.TEXTURE_BINDING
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
  GPUCache,
  UB,
  UT,
  abortReason,
  adapterName,
  createGroup,
  ctx,
  device,
  flatPipe,
  fullPass,
  graphics,
  inspectError,
  moduleWGSL,
  newTexture,
  rawBuffer,
  renderAttach,
  sampleView,
  samplerClamp,
  samplerWrap,
  shadowSampler,
  swap,
  uniformBuffer,
}
