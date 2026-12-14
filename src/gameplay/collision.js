import { config, lerp, readBytes, readJson } from '../render/device.js'
import {
  gridWalls,
  groundLevel,
  keyBank,
  keyXZ,
  player,
  radiusWalk,
  resetWalker,
  roundAngle,
} from './navigation.js'
import { campusAt } from '../shared/geography.js'
import { eye, place } from '../camera/views.js'
import { drawState } from '../runtime/state.js'
import { storeClearance as insideClearance } from './department.js'
import { inHall } from '../shared/department.js'
import { eateryZone } from '../shared/food-streets.js'

// Clearance atlas built directly against the finished scene by footprint.py.
// The floor, knee-height obstructions and overhead obstructions are independent.
// In all modes, the player is measured in metres in the same reference frame
// as the geometry. On the landing the upstairs atlas replaces the street below.
let footprints = {},
  worldSDF = true
function storeClearance(index, bytes) {
  let at = 0
  for (let [key, x, z, w, h, step, base] of index) {
    let n = w * h,
      slice = () => {
        let a = bytes.subarray(at, at + n)
        at += n
        return a
      }
    footprints[key] = {
      x,
      z,
      w,
      h,
      inv: 1 / step,
      step,
      base,
      height: slice(),
      crouch: slice(),
      standing: slice(),
    }
  }
  if (at !== bytes.length) throw Error('街区通行数据不完整。')
}
async function loadClearance() {
  const [index, raw] = await Promise.all([readJson('walk.json'), readBytes('walk.gz')])
  let stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
  storeClearance(index, new Uint8Array(await new Response(stream).arrayBuffer()))
}
function terrainOf(x, z) {
  const food = eateryZone(x, z)
  if (food) return footprints[food]
  if (player.room) return footprints.up
  if (player.deck) return footprints.department
  return z > 163
    ? footprints.post
    : x > 98
      ? footprints.kitchen
      : z < -52
        ? footprints.street
        : footprints.core
}
function slopeTex(x, z, L, A) {
  let i = (x - L.x) * L.inv - 0.5,
    j = (z - L.z) * L.inv - 0.5
  if (i < 0 || j < 0 || i >= L.w - 1 || j >= L.h - 1) return -2000
  const u = i | 0,
    v = j | 0,
    t = i - u,
    b = j - v,
    n = v * L.w + u
  return lerp(lerp(A[n], A[n + 1], t), lerp(A[n + L.w], A[n + L.w + 1], t), b)
}
function groundHeight(x, z) {
  let layer = terrainOf(x, z)
  if (!layer) return -8
  return layer.base + 0.005 * slopeTex(x, z, layer, layer.height)
}
function inShowcase() {
  return config.stage > 0 && config.stage < 600
}
function bodyClearance(x, z, short = player.crouch, full = false) {
  if (!worldSDF || (!full && inShowcase())) return 7
  const layer = terrainOf(x, z)
  if (!layer) return 7
  const distance = 0.0025 * slopeTex(x, z, layer, short ? layer.crouch : layer.standing)
  return player.room ? distance : insideClearance(x, z, player.deck, config, distance)
}
function pushBody(x, z, r) {
  let d = bodyClearance(x, z)
  if (d > r + 0.0005) return null
  let e = 0.026
  const ax = bodyClearance(x + e, z) - bodyClearance(x - e, z),
    az = bodyClearance(x, z + e) - bodyClearance(x, z - e)
  const den = Math.hypot(ax, az)
  if (den < 0.001 || d < -0.01) return null
  let amount = (r + 0.0008 - d) / den
  return [ax * amount, az * amount]
}
function ceilingCheck() {
  if (keyBank.has('KeyC')) return true
  if (!player.crouch) return false
  return bodyClearance(player.x, player.z, false) < radiusWalk + 0.001
}
function walkWalls(x, z) {
  return player.room || player.deck || inHall(x, z, 0.016) ? null : gridWalls.get(keyXZ(x, z))
}
function localFace(x, z) {
  return player.room ? 'home' : campusAt(x, z)
}
function fixAngle() {
  if (Math.abs(player.yaw) > Math.PI * 7) player.yaw = roundAngle(player.yaw)
}
function districtSpawn(p, room = false, safe = true) {
  player.room = room
  player.crouch = false
  player.airborne = false
  place(p)
  let save = [p[3], p[4], p[5]]
  resetWalker(safe)
  if (!config.stage) {
    player.y = eye.y = groundLevel(player.x, player.z) + 1.615
    player.yaw = eye.yaw = Math.atan2(save[0] - eye.x, eye.z - save[2])
    player.pitch = eye.pitch = Math.atan2(save[1] - eye.y, Math.hypot(eye.x - save[0], eye.z - save[2]))
    player.fov = eye.fov = room
      ? 62
      : Math.max(54, Math.min(eateryZone(eye.x, eye.z) && innerWidth < innerHeight ? 82 : 73, p[6] || 61))
  }
  drawState.dirty = drawState.shadowDirty = true
}

export {
  bodyClearance,
  ceilingCheck,
  districtSpawn,
  fixAngle,
  groundHeight,
  loadClearance,
  localFace,
  pushBody,
  walkWalls,
  worldSDF,
}
