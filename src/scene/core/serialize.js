import { fleetAudit } from '../vehicles/coachwork.js'
import { trees } from '../streets/trees.js'
import {
  banks,
  bulbs,
  decals,
  facings,
  fs,
  mechanisms,
  obstacles,
  rooflines,
  scene,
  solidAreas,
  spotsUI,
  steam,
  streaming,
} from './geometry.js'

// Write an indexed scene recipe rather than a flattened screen or impostor.
const buffers = [],
  meta = {
    fleetAudit,
    sections: {},
    materials: [],
    geometries: [],
    items: [],
    units: {},
    files: [],
    trees,
    bulbs,
    steam,
    streaming,
    mechanisms,
    spotsUI,
    rooflines,
    decals,
    facings,
    obstacles,
    boxes: solidAreas,
  }
let cursor = 0
const texLookup = new Map(),
  matLookup = new Map(),
  meshLookup = new Map()
function storeBinary(a) {
  let b = Buffer.from(a.buffer, a.byteOffset, a.byteLength)
  buffers.push(b)
  let lo = cursor
  cursor += b.length
  return [lo, b.length]
}
function getTex(t) {
  if (!t) return null
  if (t.tag) return t.tag
  if (texLookup.has(t.uuid)) return texLookup.get(t.uuid)
  const k = 'paint_' + texLookup.size,
    im = t.image
  const b = im.toBuffer('image/png')
  fs.writeFileSync('authored/' + k + '.png', b)
  meta.files.push([k, im.width, im.height])
  texLookup.set(t.uuid, k)
  return k
}
function piece(g, m, step, matrices, colors, labels) {
  if (labels.some(Boolean)) meta.units[meta.items.length] = labels
  if (matrices.some((u) => !Number.isFinite(u))) throw Error('Invalid transform ' + step + ' ' + m.name)
  if (!meshLookup.has(g.uuid)) {
    let rec = {}
    let gid = meta.geometries.length
    meshLookup.set(g.uuid, gid)
    if (!g.attributes.normal) g.computeVertexNormals()
    for (let n of ['position', 'uv', 'normal', 'color'])
      if (g.attributes[n]) rec[n] = storeBinary(g.attributes[n].array)
    if (g.index) rec.index = storeBinary(new Uint32Array(g.index.array))
    meta.geometries.push(rec)
  }
  let matRec = [
    m.name || '',
    getTex(m.map),
    m.alphaTest || 0,
    m.roughness || 0.73,
    m.metalness || 0.012,
    m.userData || {},
  ]
  let key = JSON.stringify(matRec)
  if (!matLookup.has(key)) {
    matLookup.set(key, meta.materials.length)
    meta.materials.push(matRec)
  }
  let cat = m.name === 'leaves' ? [302, 'tip'] : m.name === 'bark' ? [301, 'wood'] : step
  meta.items.push([
    cat[0],
    cat[1],
    meshLookup.get(g.uuid),
    matLookup.get(key),
    storeBinary(matrices),
    storeBinary(colors),
  ])
  meta.sections[cat[1]] =
    (meta.sections[cat[1]] || 0) +
    (((g.index ? g.index.count : g.attributes.position.count) / 3) * colors.length) / 3
}

export function serializeWorld() {
  for (let { g, mat, a, stage } of banks.values()) {
    let x = new Float32Array(a.length * 16),
      c = new Float32Array(a.length * 3)
    for (let j = 0; j < a.length; j++) {
      a[j][0].toArray(x, 16 * j)
      let v = a[j][1].clone()
      if (mat.color) v.multiply(mat.color)
      v.toArray(c, 3 * j)
    }
    piece(
      g,
      mat,
      stage,
      x,
      c,
      a.map((v) => v[2]),
    )
  }
  scene.updateMatrixWorld(true)
  for (let ob of scene.children)
    if (ob.isMesh && !ob.isSprite) {
      let m = ob.material
      piece(
        ob.geometry,
        m,
        ob.userData.stage || [106, 'extra'],
        new Float32Array(ob.matrixWorld.elements),
        new Float32Array(m.color.toArray()),
        [ob.userData.assembly || ''],
      )
    }
  fs.writeFileSync('authored/geometry.dat', Buffer.concat(buffers))
  fs.writeFileSync('authored/manifest.json', JSON.stringify(meta))
  console.log(
    'Mats,sections,shapes,pieces,points',
    meta.materials.length,
    Object.keys(meta.sections).length,
    meta.geometries.length,
    meta.items.length,
    meta.bulbs.length,
  )
  console.log(meta.sections)
}
