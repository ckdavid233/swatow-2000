import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import fs from 'node:fs'
import { createCanvas } from '@napi-rs/canvas'
export const geometrySeed = { seed: 2236 }
const document = { createElement: (tag) => createCanvas(1, 1) }
const scene = new T.Scene(),
  small = false
let phase = 101,
  section = 'road'
const bankID = (a, b) => {
  phase = a
  section = b
}
scene.addEventListener('childadded', (ev) => {
  ev.child.userData.stage = [phase, section]
})
const bulbs = [],
  steam = [],
  streaming = [],
  spotsUI = [],
  rooflines = [],
  decals = [],
  facings = []
function source(p, tint, energy, reach, type = 'bare', direction = null) {
  bulbs.push([
    p.toArray(),
    new T.Color(tint).toArray(),
    energy,
    reach,
    type,
    direction?.toArray() || null,
    phase,
  ])
}
const imgs = {},
  materials = {},
  wallTime = { value: 0 }
function pic(name, n = 1) {
  const k = name + '_' + n
  if (imgs[k]) return imgs[k]
  const tex = new T.Texture()
  tex.tag = name
  tex.repeat.set(n, n)
  return (imgs[k] = tex)
}
const { PI, cos, sin, sqrt, atan2, abs, min, max, pow, hypot, floor, exp } = Math,
  tau = PI * 2
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  up = V(0, 1, 0),
  white = 0xffffff,
  deg = PI / 180
const r = () => (geometrySeed.seed = (Math.imul(geometrySeed.seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  range = (a, b) => a + r() * (b - a),
  pick = (a) => a[Math.floor(r() * a.length)],
  sm = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  mix = (a, b, f) => a + (b - a) * f
const vdist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  curve = (points, loop = false) => new T.CatmullRomCurve3(points, loop, 'centripetal')
function getMaterial(key, extra = {}) {
  let m = new T.MeshStandardMaterial({ roughness: 0.82, metalness: 0.014, ...extra })
  m.name = key
  return (materials[key] = m)
}
const grain = getMaterial('plaster', { map: pic('plaster'), roughness: 0.77 }),
  solid = getMaterial('paint'),
  metal = getMaterial('metal', { metalness: 0.41, roughness: 0.44 }),
  stone = getMaterial('granite', {
    map: pic('slab'),
    roughness: 0.88,
    normalMap: pic('slabn', 1, false),
    normalScale: new T.Vector2(0.39, 0.39),
  }),
  bark = getMaterial('bark', {
    map: pic('bark'),
    normalMap: pic('barkn', 1, false),
    normalScale: new T.Vector2(0.5, 0.5),
  }),
  pavement = getMaterial('path', { map: pic('pave', 0.25) }),
  tile = getMaterial('slate', { map: pic('paver', 0.36) }),
  green = getMaterial('roof', { roughness: 0.42 }),
  rock = stone,
  soil = grain
const geomBox = new T.BoxGeometry(),
  geomSoft = new RoundedBoxGeometry(1, 1, 1, 1, 0.051),
  sph = new T.SphereGeometry(1, 10, 7),
  geoCyl = {},
  banks = new Map(),
  obstacles = [],
  solidAreas = [],
  steps = [],
  worldObjects = []
function emit(g, mat, c, pos, sz = V(1, 1, 1), rot = 0, cast = true) {
  let name = section + phase + g.uuid + mat.uuid + cast
  let d = banks.get(name)
  if (!d) {
    d = { g, mat, a: [], cast, stage: [phase, section] }
    banks.set(name, d)
  }
  d.a.push([
    new T.Matrix4().compose(
      pos,
      typeof rot === 'number' ? new T.Quaternion().setFromAxisAngle(up, rot) : rot,
      sz,
    ),
    new T.Color(c),
  ])
}
function flush() {
  for (let { g, mat, a, cast } of banks.values()) {
    const o = new T.InstancedMesh(g, mat, a.length)
    o.castShadow = cast
    o.receiveShadow = true
    o.name = mat.name
    for (let j = 0; j < a.length; j++) {
      o.setMatrixAt(j, a[j][0])
      o.setColorAt(j, a[j][1])
    }
    o.computeBoundingSphere()
    scene.add(o)
    worldObjects.push(o)
  }
  banks.clear()
}

const subboxes = new Map()
function box(p, w, h, d, c = white, m = solid, a = 0, soft = false, cast = true) {
  let g = soft ? geomSoft : geomBox,
    D = hypot(p.x, p.z)
  if (!soft && D < 63 && max(w, h, d) > 1.37) {
    let resolution = p.y < 4.1 ? 0.64 : 1.32
    let div = [w, h, d].map((v) => min(19, max(1, Math.ceil(v / resolution)))),
      k = div.join('/')
    if (!subboxes.has(k)) subboxes.set(k, new T.BoxGeometry(1, 1, 1, ...div))
    g = subboxes.get(k)
  }
  emit(g, m, c, p, V(w, h, d), a, cast)
}

function rod(p, q, rad, c, m = solid, taper = 1, n = 8, cast = true) {
  let a = q.clone().sub(p),
    len = a.length()
  if (len < 0.0001) return
  let k = taper + '_' + n,
    g = (geoCyl[k] ??= new T.CylinderGeometry(taper, 1, 1, n))
  emit(
    g,
    m,
    c,
    p.clone().lerp(q, 0.5),
    V(rad, len, rad),
    new T.Quaternion().setFromUnitVectors(up, a.normalize()),
    cast,
  )
}
function ell(p, x, y, z, c = white, m = solid, a = 0, cast = true) {
  emit(sph, m, c, p, V(x, y, z), a, cast)
}
function pathRod(a, rad, c, m = solid, n = 7) {
  for (let j = 1; j < a.length; j++) rod(a[j - 1], a[j], rad, c, m, 1, n)
}
function mesh(g, m, c = white, cast = true, rec = true) {
  let mm = m.clone()
  mm.color?.set(c)
  mm.side = T.DoubleSide
  let obj = new T.Mesh(g, mm)
  obj.receiveShadow = rec
  obj.castShadow = cast
  scene.add(obj)
  return obj
}
function surface(rows, cols, fn, m, c = white, cast = true, uvf = null) {
  let p = [],
    uv = [],
    ix = []
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      let u = i / rows,
        v = j / cols,
        a = fn(u, v)
      p.push(a.x, a.y, a.z)
      uv.push(...(uvf ? uvf(u, v, a) : [u, v]))
      if (i && j) {
        let k = i * (cols + 1) + j
        ix.push(k - cols - 2, k - 1, k, k - cols - 2, k, k - cols - 1)
      }
    }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return mesh(g, m, c, cast)
}
function frame(x, z, a = 0) {
  let fn = (u, h, v) => V(x + u * cos(a) + v * sin(a), h, z + v * cos(a) - u * sin(a))
  fn.a = a
  fn.local = (X, Z) => [(X - x) * cos(a) - (Z - z) * sin(a), (X - x) * sin(a) + (Z - z) * cos(a)]
  return fn
}
function canvasTex(w, h, draw) {
  let el = document.createElement('canvas')
  el.width = w
  el.height = h
  draw(el.getContext('2d'), w, h)
  let tx = new T.CanvasTexture(el)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 8
  return tx
}
function markText(label, p, w, h, rot, col = '#ffe49a', font = 'STKaiti,KaiTi,serif', spacing = 0.05) {
  let st = canvasTex(1024, 256, (ctx, W, H) => {
    ctx.font = 'bold ' + Math.min(232, 1170 / label.length) + 'px ' + font
    ctx.fillStyle = col
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ;[...label].forEach((v, i) =>
      ctx.fillText(
        v,
        W / 2 + ((i - (label.length - 1) * 0.5) * W * (1 - spacing)) / label.length,
        H * 0.52,
        (W / label.length) * 0.9,
      ),
    )
  })
  let pl = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshStandardMaterial({
      map: st,
      transparent: true,
      alphaTest: 0.24,
      roughness: 0.49,
      metalness: 0.29,
    }),
  )
  pl.position.copy(p)
  pl.rotation.y = rot
  scene.add(pl)
}
function block(x, z, r) {
  obstacles.push([x, z, r, phase])
}
function exclude(F, w, d, u = 0, v = 0) {
  let q = F(u, 0, v)
  solidAreas.push([q.x, q.z, w / 2, d / 2, F.a, phase])
}
function nearSolid(x, z) {
  if (obstacles.some(([a, b, h]) => (a - x) ** 2 + (b - z) ** 2 < h * h)) return true
  return solidAreas.some(([p, a, b, u, v]) => {
    let [qx, qz] = p.local(x, z)
    return abs(qx - u) < a && abs(qz - v) < b
  })
}

const G = 0.135
const turn = (a, x = 0, z = 0) => frame(x, z, a),
  at = (p, a) => frame(p.x, p.z, a)
const Fwd = (f, u, v, b = 0) => at(f(u, 0, v), f.a + b)
const brick = 0xb9563b,
  red = 0xb8462a,
  dkr = 0x713327,
  iron = 0x433f39,
  plinth = 0xe9dfc7,
  trim = 0xefe6d0
function bx(f, x, y, z, w, h, d, c = white, m = solid, soft = false, cast = true) {
  box(f(x, y, z), w, h, d, c, m, f.a, soft, cast)
}
function bar(f, x, y, z, X, Y, Z, rad, c = iron, m = metal, n = 8, cast = true) {
  rod(f(x, y, z), f(X, Y, Z), rad, c, m, 1, n, cast)
}
function cap(f, x, y, z, X, Y, Z, rad, rad2, c = iron, m = metal, n = 8) {
  rod(f(x, y, z), f(X, Y, Z), rad, c, m, rad2 / rad, n)
}
function ball(f, x, y, z, s, c, m = solid) {
  ell(f(x, y, z), s, s, s, c, m)
}
function face(f, x, y, z, w, h, m, c = white, u0 = 0, u1 = 1, v0 = 0, v1 = 1, casts = false) {
  let k = [u0, u1, v0, v1].join(';')
  let geo = planes[k]
  if (!geo) {
    geo = planes[k] = new T.PlaneGeometry()
    let a = geo.attributes.uv
    for (let i = 0; i < a.count; i++) a.setXY(i, mix(u0, u1, a.getX(i)), mix(v0, v1, a.getY(i)))
  }
  emit(geo, m, c, f(x, y, z), V(w, h, 1), f.a, casts)
}
const planes = {},
  facades = ['a0', 'a1', 'a2'].map((k) => getMaterial(k, { map: pic(k), roughness: 0.91 }))
const mechanisms = []
function mechanize(p, d, rate, kind = 0) {
  let k = mechanisms.length
  mechanisms.push([...p.toArray(), rate, ...d.clone().normalize().toArray(), kind])
  let old = section
  section = 'rotor/' + k
  return () => {
    section = old
  }
}
function contact(p, w, d, a = 0, k = 0.32) {
  decals.push([p.x, p.y, p.z, k, 2 / w, 2 / d, Math.sin(a), Math.cos(a), phase])
}
function polygon(n, R, y0, y1, c, m = stone, rot = 0) {
  let g = new T.CylinderGeometry(R, R, y1 - y0, n, 1, false, rot)
  let o = mesh(g, m, c)
  o.position.y = (y1 + y0) / 2
  return o
}

export {
  Fwd,
  G,
  PI,
  RoundedBoxGeometry,
  T,
  V,
  abs,
  atan2,
  ball,
  bankID,
  banks,
  bar,
  bark,
  block,
  box,
  bulbs,
  bx,
  canvasTex,
  cap,
  clamp,
  contact,
  cos,
  curve,
  decals,
  ell,
  emit,
  exclude,
  exp,
  facades,
  face,
  facings,
  floor,
  frame,
  fs,
  getMaterial,
  grain,
  green,
  hypot,
  iron,
  markText,
  max,
  mechanisms,
  mechanize,
  mesh,
  metal,
  min,
  mix,
  obstacles,
  pathRod,
  phase,
  pic,
  pick,
  plinth,
  polygon,
  pow,
  r,
  range,
  rod,
  rooflines,
  scene,
  section,
  sin,
  sm,
  solid,
  solidAreas,
  source,
  spotsUI,
  sqrt,
  steam,
  stone,
  streaming,
  surface,
  tau,
  trim,
  turn,
  up,
  white,
}
