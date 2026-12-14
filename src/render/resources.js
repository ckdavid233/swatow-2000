import {
  Box3,
  GPUCache,
  Point,
  UB,
  UT,
  createGroup,
  device,
  flatPipe,
  inflate,
  moduleWGSL,
  progress,
  rawBuffer,
  readBytes,
  readJson,
  renderAttach,
  samplerClamp,
} from './device.js'
import { shaders } from './shaders.js'
import { sceneAssets } from '../runtime/state.js'
import { loadClearance } from '../gameplay/collision.js'

let lightDepth, rooftops, terrain, detail, words, skies, lightTable, gridLight, mapSpray
async function loadBank(files, width, height, srgb, name, options = {}) {
  const format = srgb ? 'rgba8unorm-srgb' : 'rgba8unorm'
  const levels = Math.max(1, Math.floor(Math.log2(Math.min(width, height))) - 1)
  let tex = device.createTexture({
    label: name,
    size: [width, height, files.length],
    format,
    mipLevelCount: levels,
    usage: renderAttach | UT.COPY_DST,
  })
  let shader = await moduleWGSL(
    'Reduce ' + name,
    shaders.base.split('// UNIFORM')[0] +
      '@group(0) @binding(0) var s: sampler; @group(0) @binding(1) var source: texture_2d_array<f32>;' +
      '@fragment fn reduce(i:Coord)->@location(0) vec4f{return textureSampleLevel(source,s,i.uv,0,0.);}',
  )
  let pipe = await flatPipe(shader, 'reduce', format)
  const pix = async (i) => {
    let file = files[i],
      b = await readBytes('art/' + file)
    let im = await createImageBitmap(new Blob([b]), {
      imageOrientation: 'none',
      resizeWidth: width,
      resizeHeight: height,
      resizeQuality: 'high',
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    })
    device.queue.copyExternalImageToTexture({ source: im }, { texture: tex, origin: [0, 0, i] }, [
      width,
      height,
    ])
    im.close()
  }
  for (let u = 0; u < files.length; u += 6) {
    await Promise.all(files.slice(u, u + 6).map((k, i) => pix(u + i)))
    if (u % 24 === 0) await device.queue.onSubmittedWorkDone()
  }
  let cmd = device.createCommandEncoder()
  for (let lvl = 1; lvl < levels; lvl++)
    for (let layer = 0; layer < files.length; layer++) {
      let sub = (m, dimension) =>
        tex.createView({
          dimension,
          baseMipLevel: m,
          mipLevelCount: 1,
          baseArrayLayer: layer,
          arrayLayerCount: 1,
        })
      let group = createGroup(pipe, [samplerClamp, sub(lvl - 1, '2d-array')])
      let p = cmd.beginRenderPass({
        colorAttachments: [
          { view: sub(lvl, '2d'), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] },
        ],
      })
      p.setPipeline(pipe)
      p.setBindGroup(0, group)
      p.draw(3)
      p.end()
    }
  device.queue.submit([cmd.finish()])
  return tex
}
function makeVolume() {
  let dim = 48,
    data = new Uint8Array(dim ** 3 * 4),
    seed = 3434
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    data[i] = seed >>> 24
  }
  let v = device.createTexture({
    size: [dim, dim, dim],
    dimension: '3d',
    format: 'rgba8unorm',
    usage: UT.COPY_DST | UT.TEXTURE_BINDING,
  })
  device.queue.writeTexture({ texture: v }, data, { bytesPerRow: dim * 4, rowsPerImage: dim }, [
    dim,
    dim,
    dim,
  ])
  return v
}
let floorMarks, actuators
function streetProps() {
  let data = sceneAssets.world.decals || [],
    movers = sceneAssets.world.mechanisms || []
  const cells = 144 * 215,
    N = 16,
    pre = cells * N
  let grid = new Float32Array(pre + Math.max(1, data.length) * 12),
    L = new Uint8Array(cells)
  for (let [j, d] of data.entries()) {
    let k = pre + 12 * j
    grid.set(d, k)
    const r = Math.hypot(1 / d[4], 1 / d[5])
    for (
      let y = Math.max(0, Math.floor((d[2] - r) / 2.25) + 60);
      y <= Math.min(214, Math.floor((d[2] + r) / 2.25) + 60);
      y++
    )
      for (
        let x = Math.max(0, Math.floor((d[0] - r) / 2.25) + 48);
        x <= Math.min(143, Math.floor((d[0] + r) / 2.25) + 48);
        x++
      ) {
        let index = y * 144 + x
        if (L[index] < N) grid[N * index + L[index]++] = k / 4
      }
  }
  floorMarks = rawBuffer(grid, UB.STORAGE, 'Contact falloff')
  actuators = rawBuffer(
    new Float32Array(movers.length ? movers.flat() : Array(8).fill(0)),
    UB.STORAGE,
    'Linkage axes',
  )
}
function lightField() {
  streetProps()
  let data = new Float32Array((sceneAssets.world.bulbs.length + 1) * 12)
  // Per-cell light culling. Avoids testing hundreds of shop lights per sample.
  let r = new Uint32Array(144 * 215 * 12)
  for (let [i, [p, c, w, d, k, dir, at]] of sceneAssets.world.bulbs.entries()) {
    let s = 12 * (i + 1)
    data.set([...p, d, ...c, w, ...(dir || [0, 0, 0]), at], s)
  }
  for (let j = 0; j < 215; j++)
    for (let i = 0; i < 144; i++) {
      let x = (i - 47.5) * 2.25,
        z = (j - 59.5) * 2.25
      let q = sceneAssets.world.bulbs
        .map(([p, c, w, d], id) => {
          let dist = Math.hypot(x - p[0], z - p[2])
          return [id + 1, dist < d + 1.62 ? w / (2.5 + dist * dist) : 0]
        })
        .filter((v) => v[1] > 0.004)
        .sort((a, b) => b[1] - a[1])
      for (let k = 0; k < Math.min(q.length, 12); k++) r[(j * 144 + i) * 12 + k] = q[k][0]
    }
  lightTable = rawBuffer(data, UB.STORAGE, 'Luminaires')
  gridLight = rawBuffer(r, UB.STORAGE, 'XZ grid')
}
async function spatialLayer(url, depth, polar = false) {
  const a = await inflate(url, 2),
    q = new Uint16Array(a.buffer),
    n = Math.round(Math.sqrt(q.length / (depth * (polar ? 6 : 1))))
  let w = polar ? 2 * n : n,
    h = polar ? 3 * n : n
  if (w * h * depth !== q.length) throw Error('旧光照缓存与建筑版本不一致')
  for (let j = 0; j < q.length; j += w) {
    let last = q[j]
    for (let k = j + 1; k < j + w; k++) {
      last += q[k]
      q[k] = last
    }
  }
  // Pack two 6-face fields on each layer, including devices with 256 array layers.
  let source = q
  if (polar) {
    h *= 2
    depth = Math.ceil(depth * 0.5)
    if (q.length < w * h * depth) {
      source = new Uint16Array(w * h * depth)
      source.set(q)
    }
  }
  let tex = device.createTexture({
    label: url,
    size: [w, h, depth],
    format: 'r16float',
    usage: UT.COPY_DST | UT.TEXTURE_BINDING,
  })
  device.queue.writeTexture({ texture: tex }, source, { bytesPerRow: w * 2, rowsPerImage: h }, [w, h, depth])
  return tex
}
async function assets() {
  progress(8, '整理路基与骑楼')
  sceneAssets.world = await readJson('world.json')
  sceneAssets.bank = await readJson('atlas.json')
  lightField()
  const visibility = Promise.all([
    spatialLayer('field.gz', sceneAssets.world.bulbs.length, true),
    spatialLayer('roofs.gz', 1),
    loadClearance(),
  ])
  const dataPromise = (async () => {
    const [v, ix] = await Promise.all([inflate('plaster.gz', 32), inflate('detail.gz', 4)])
    if (ix.length !== sceneAssets.world.elements || v.length !== sceneAssets.world.vertices * 32)
      throw Error('几何包不完整，请使用原始文件。')
    // Split the vertex payload if the adapter exposes the WebGPU baseline 256 MB buffer limit.
    // Each indexed primitive spans only one authored mesh, but spatial sorting can
    // interleave IDs. Repartition the triangle list per cell on small adapters.
    if (v.byteLength <= device.limits.maxBufferSize) {
      GPUCache.v = rawBuffer(v, UB.VERTEX, 'Street vertices')
    } else {
      const batch = Math.floor(device.limits.maxBufferSize / 32) - 1200000
      const pages = [],
        ranges = [],
        indices = new Uint32Array(ix.length)
      const buckets = Array.from({ length: Math.ceil(sceneAssets.world.vertices / batch) }, () => [])
      let cursor = 0
      for (let [first, n, mode, ...bounds] of sceneAssets.world.bounds) {
        for (let i = first; i < first + n; i += 3) {
          const a = ix[i],
            b = ix[i + 1],
            c = ix[i + 2],
            k = Math.floor(Math.min(a, b, c) / batch)
          let group = buckets[k]
          group.push(a, b, c)
        }
        for (let k = 0; k < buckets.length; k++) {
          let u = buckets[k]
          if (!u.length) continue
          let page = (pages[k] ??= { min: Infinity, max: 0 })
          ranges.push([cursor, u.length, mode, ...bounds, k])
          for (let id of u) {
            page.min = Math.min(page.min, id)
            page.max = Math.max(page.max, id)
            indices[cursor++] = id
          }
          u.length = 0
        }
      }
      function pageBuffer({ min, max }) {
        if ((max + 1 - min) * 32 > device.limits.maxBufferSize) return null
        return {
          first: min,
          b: rawBuffer(v.subarray(32 * min, 32 * (max + 1)), UB.VERTEX, 'District blocks'),
        }
      }
      if (pages.some((p) => p && (p.max - p.min + 1) * 32 > device.limits.maxBufferSize)) {
        // At most three vertices are involved in a split triangle. Use overlapping
        // windows when a triangle straddles the end of a batch.
        throw Error('此显卡的顶点缓冲区容量不足。')
      }
      GPUCache.regions = pages.map(pageBuffer)
      GPUCache.v = GPUCache.regions[0].b
      sceneAssets.world.bounds = ranges
      ix.set(indices)
    }
    GPUCache.ix = rawBuffer(ix, UB.INDEX, 'Triangle lists')
  })()
  sceneAssets.metalBank = rawBuffer(
    new Float32Array(sceneAssets.bank.material.flat()),
    UB.STORAGE,
    'Optical properties',
  )
  sceneAssets.noise3D = makeVolume()
  progress(22, '铺设墙面、路砖与屋瓦')
  terrain = await loadBank(sceneAssets.bank.tiles, 1024, 1024, true, 'Albedo')
  progress(46, '调整凹凸与表面反光')
  detail = await loadBank(sceneAssets.bank.normal, 1024, 1024, false, 'Normals')
  progress(62, '挂起店招与门牌')
  words = await loadBank(sceneAssets.bank.words, 928, 224, false, 'Letterpress')
  progress(73, '点灯，布置天空')
  skies = await loadBank(sceneAssets.bank.sky, 2048, 1024, false, 'Horizon')
  await dataPromise
  ;[lightDepth, rooftops] = await visibility
  GPUCache.chunks = sceneAssets.world.bounds.map(([first, n, mode, x, y, z, X, Y, Z, page = 0]) => ({
    first,
    n,
    mode,
    page,
    box: new Box3(new Point(x, y, z), new Point(X, Y, Z)),
    x: (x + X) * 0.5,
    z: (z + Z) * 0.5,
  }))
  console.log(
    'Scene',
    sceneAssets.world.vertices,
    sceneAssets.world.elements / 3,
    sceneAssets.world.bulbs.length,
  )
}

export {
  actuators,
  assets,
  detail,
  floorMarks,
  gridLight,
  lightDepth,
  lightTable,
  rooftops,
  skies,
  terrain,
  words,
}
