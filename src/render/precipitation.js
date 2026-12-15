import { UB, createGroup, device, moduleWGSL, rawBuffer, samplerWrap } from './device.js'
import { shaders } from './shaders.js'
import { drawState, sceneAssets } from '../runtime/state.js'
import { gridLight, lightTable, rooftops } from './resources.js'
import { lerp } from '../shared/math.js'
import { config } from '../runtime/options.js'
import { baseShader, hdr, ubo } from './layout.js'

let showerShader, showerData, showerSet, showerBatches
async function prepareRain() {
  let code = await moduleWGSL('Air and cooking', baseShader() + shaders.drops)
  showerShader = await device.createRenderPipelineAsync({
    label: 'Mist, leaves and rain',
    layout: 'auto',
    vertex: { module: code, entryPoint: 'rainVertex' },
    primitive: { topology: 'triangle-list', cullMode: 'none' },
    fragment: {
      module: code,
      entryPoint: 'atmosphere',
      targets: [
        {
          format: hdr,
          blend: {
            color: { operation: 'add', srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
            alpha: { srcFactor: 'zero', dstFactor: 'one', operation: 'add' },
          },
        },
      ],
    },
  })
  // Initial conditions for drips are derived from the 3D eave line, for steam from the lids.
  let data = [],
    r = 161493
  const random = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296
  const fx = (flag, x, y, z, w, h, m, o) => data.push(x, y, z, flag, w, h, m, o)
  let blocks = {}
  function add(k) {
    blocks[k] = [data.length / 8, 0]
  }
  function finish(k) {
    blocks[k][1] = data.length / 8 - blocks[k][0]
  }
  add('edge')
  for (let [p, q, drop] of sceneAssets.world.rooflines) {
    let n = Math.round(Math.hypot(q[0] - p[0], q[2] - p[2]) * 2.7)
    for (let i = 0; i < n; i++) {
      let s = (i + 0.17 + 0.619 * random()) / n
      for (let j = 0; j < 2; j++)
        fx(
          1,
          lerp(p[0], q[0], s),
          lerp(p[1], q[1], s) - drop - 0.046,
          lerp(p[2], q[2], s),
          random(),
          0.5 + random(),
          random(),
          1,
        )
    }
  }
  for (let s = 0; s < 8; s++) {
    let u = (Math.PI * s) / 4
    for (let i = -4; i <= 4; i++) {
      let x = i * 0.476,
        q = 5.048
      fx(
        1,
        Math.cos(u) * x + Math.sin(u) * q,
        6.449 + 0.766 * Math.pow(i * 0.25, 4),
        Math.cos(u) * q - Math.sin(u) * x,
        random(),
        0.65 + random(),
        random(),
        0.2,
      )
    }
  }
  finish('edge')
  add('steam')
  for (let [p, r, h, s, lid] of sceneAssets.world.steam) fx(3, ...p, r, h, s, lid ? 1.18 : random())
  finish('steam')
  add('lamps')
  for (let [i, [p, c, w, d, t, dir, k]] of sceneAssets.world.bulbs.entries()) {
    if (['street', 'globe', 'awning', 'bulb', 'tube'].includes(t) && w > 0.987)
      fx(4, ...p, t === 'globe' ? 1.364 : t === 'street' ? 1.147 : 0.683, w, i + 1, k)
  }
  finish('lamps')
  add('leaves')
  for (let [x, z, R] of sceneAssets.world.trees || [
    [-12.7, -18.3, 2.5],
    [-9.83, 1.09, 2.5],
    [7.44, 6.73, 2.91],
    [-5.58, 8.71, 2.68],
  ]) {
    for (let i = 0; i < 8; i++) fx(5, x, R * 2.56, z, random(), random(), random(), random())
  }
  finish('leaves')
  showerBatches = blocks
  showerData = rawBuffer(new Float32Array(data), UB.STORAGE, 'Emitters')
}
function rebuildRain(baseU, scenery) {
  showerSet = createGroup(showerShader, [
    ubo(baseU),
    scenery.depth.createView(),
    rooftops.createView(),
    sceneAssets.noise3D.createView(),
    samplerWrap,
    ubo(showerData),
    ubo(lightTable),
    ubo(gridLight),
  ])
}
function renderRain(cmd, frame, scenery) {
  const st = config.stage
  if ((st > 0 && st < 303) || (st >= 601 && st <= 808) || (st >= 1001 && st <= 1005)) return
  const p = cmd.beginRenderPass({
    colorAttachments: [{ view: scenery.image.createView(), loadOp: 'load', storeOp: 'store' }],
  })
  p.setPipeline(showerShader)
  p.setBindGroup(0, showerSet)
  const few = drawState.vidQuality < 0.85,
    more = drawState.vidQuality > 1.1,
    amount = frame[88],
    wet = frame[89]
  const send = (k) => {
    let [first, n] = showerBatches[k]
    if (n) p.draw(6, n, 0, first)
  }
  if (!st || st >= 1006 || st >= 501) send('lamps')
  if (!st || st >= 402) send('steam')
  if ((st === 0 || st >= 304) && config.wind > 0.01) send('leaves')
  if ((st === 0 || st >= 901) && (amount > 0.005 || wet > 0.695)) {
    send('edge')
    if (amount > 0.01 && st !== 901 && st !== 902) {
      p.draw(6, Math.floor(amount * (few ? 8621 : more ? 29421 : 19327)), 0, 100000)
      p.draw(6, Math.floor(amount * (few ? 1754 : more ? 3725 : 2773)), 0, 200000)
      if (!few) p.draw(6, 47 * 47 * 6, 0, 300000)
    }
  }
  p.end()
}

export { prepareRain, rebuildRain, renderRain }
