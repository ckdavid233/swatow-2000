import { penetration } from './obstacles.js'
import { eye, place } from '../camera/views.js'
import { drawState, sceneAssets } from '../runtime/state.js'
import { innerKitchen, localPlace, passage } from '../shared/geography.js'
import { bodyClearance, groundHeight, localFace, pushBody, walkWalls, worldSDF } from './collision.js'
import { floorForPose, departmentHeight, changeStairSide, carriage, abandonRide } from './department.js'
import { EATERIES, eateryZone } from '../shared/food-streets.js'
import { TAU, clip } from '../shared/math.js'
import { config } from '../runtime/options.js'
import { player, radiusWalk } from './walker.js'

// Nearest point on the union of the walkable blocks. Different districts have
// their actual relative bearings, with an explicit cut across uncaptured streets.
function confine(x, z, r) {
  const margin = r + 0.004
  let X = x,
    Z = z,
    best = Infinity
  function near(u, v) {
    let ds = (u - x) ** 2 + (v - z) ** 2
    if (ds < best) {
      X = u
      Z = v
      best = ds
    }
  }
  function range(x0, x1, z0, z1) {
    near(clip(x, x0 + margin, x1 - margin), clip(z, z0 + margin, z1 - margin))
  }
  function road(site, u0, u1, v0, v1) {
    let [a, b] = localPlace(site, x, z)
    if (a > u0 + margin && a < u1 - margin && b > v0 + margin && b < v1 - margin) {
      near(x, z)
      return
    }
    near(...passage(site, clip(a, u0 + margin, u1 - margin), clip(b, v0 + margin, v1 - margin)))
  }
  const campus = localFace(x, z)
  if (EATERIES[campus]) {
    const b = EATERIES[campus]
    road(campus, ...b.range, 0.012, b.streetWidth - 0.09)
    road(campus, -b.width * 0.5 + 0.123, b.width * 0.5 - 0.123, -b.depth + 0.2, b.arcade + 0.651)
  } else if (campus === 'home') {
    road('home', -2.398, 2.398, -8.561, -0.058)
  } else if (campus === 'centre') {
    let d = Math.hypot(x, z)
    if (d <= 52.8 - margin) return null
    near((x * (52.8 - margin)) / d, (z * (52.8 - margin)) / d)
    range(-13.96, 6.86, -103.38, -34.2)
    road('hall', -13.29, 13.29, -18.734, -8.77)
    road('guoping', -2.576, 2.576, -10.899, 0.921)
  } else if (campus === 'xinguan') {
    road('xinguan', -18.924, 12.625, -3.822, 9.311)
    road('xinguan', -2.605, 2.605, -10.957, 1.535)
  } else {
    road('post', -21.392, 21.277, -0.049, 29.314)
    road('post', -5.49, 5.49, -10.419, 5.821)
  }
  return best < 1e-13 ? null : [X, Z]
}
function freeSpot(x, z, r = radiusWalk, full = false) {
  if (confine(x, z, r)) return false
  if (bodyClearance(x, z, player.crouch, full) < r) return false
  let set = walkWalls(x, z)
  if (!set) return true
  let stage = full || !config.stage || config.stage >= 600 ? 9999 : config.stage
  for (let o of set) if (o.stage <= stage && penetration(o, x, z, r)) return false
  return true
}
function closestSpot(x, z, r = radiusWalk, maxD = 4, full = false) {
  let edge = confine(x, z, r + 0.003)
  if (edge) [x, z] = edge
  if (freeSpot(x, z, r, full)) return [x, z]
  for (let i = 1; i <= Math.ceil(maxD / 0.119); i++) {
    let R = 0.119 * i
    for (let j = 0; j < 8 * i; j++) {
      let u = x + Math.cos((TAU * j) / (8 * i)) * R,
        v = z + Math.sin((TAU * j) / (8 * i)) * R
      if (freeSpot(u, v, r, full)) return [u, v]
    }
  }
  return null
}
function groundedStep(dx, dz) {
  if (carriage.ride) return 0
  let n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.071))
  let x = player.x,
    z = player.z,
    mode = config.stage > 0 && config.stage < 600 ? config.stage : 9999
  for (let j = 0; j < n; j++) {
    let X = x + dx / n,
      Z = z + dz / n
    for (let iter = 0; iter < 4; iter++) {
      let set = walkWalls(X, Z),
        hit = false
      if (set)
        for (let o of set) {
          if (o.stage > mode) continue
          let q = penetration(o, X, Z, radiusWalk, true)
          if (q) {
            X += q[0]
            Z += q[1]
            hit = true
          }
        }
      let slide = pushBody(X, Z, radiusWalk)
      if (slide) {
        X += slide[0]
        Z += slide[1]
        hit = true
      }
      let edge = confine(X, Z, radiusWalk + 0.001)
      if (edge) {
        X = edge[0]
        Z = edge[1]
        hit = true
      }
      if (!hit) break
    }
    if (freeSpot(X, Z, radiusWalk - 0.0005) && Math.hypot(X - x, Z - z) < 0.169) {
      x = X
      z = Z
      changeStairSide(X, Z, player)
    }
  }
  const d = Math.hypot(x - player.x, z - player.z)
  player.x = x
  player.z = z
  return d
}
function underArc(x, z) {
  for (let [[u, , v], angle, w, id, big] of sceneAssets.world.facings) {
    let dx = x - u,
      dz = z - v
    if (dx * dx + dz * dz > 168) continue
    let si = Math.sin(angle),
      co = Math.cos(angle),
      a = dx * co - dz * si,
      b = dx * si + dz * co
    if (Math.abs(a) < 0.5 * w + 0.083 && b > -4.345 && b < 0.093) {
      if (
        !big &&
        Math.abs(a) < 0.5 * w - 0.552 &&
        b < -3.279 &&
        [0, 2, 20, 23, 31, 35, 40, 42, 47, 70, 79, 95, 115, 121, 186, 191].includes(id)
      ) {
        let n = [2, 23, 40, 47, 115, 191].includes(id) ? 2 : 1
        return 0.157 + 0.116 * Math.max(0, Math.min(n, Math.ceil(n - (b + 3.962) / 0.342)))
      }
      return 0.157
    }
  }
  return 0
}
function groundLevel(x, z) {
  if (player.room) return 4.657
  const hallY = departmentHeight(x, z, player, config)
  if (hallY !== undefined) return hallY
  const g = groundHeight(x, z)
  if (g >= 0 && worldSDF) return g
  let ax = Math.abs(x),
    az = Math.abs(z),
    d = Math.sqrt(x * x + z * z)
  if (d < 13.802) {
    let h = Math.max(ax, az, (ax + az) * Math.SQRT1_2)
    if (h < 4.494) return 1.202
    if (h < 6.246 && Math.min(ax, az) < 1.176)
      return 0.138 + 0.152 * Math.max(1, Math.min(7, Math.floor((6.242 - h) / 0.294) + 1))
    return d < 13.318 ? 0.141 : d < 13.554 ? 0.093 : 0.055
  }
  if (innerKitchen(x, z)) return 0.169
  if (z < -24.012 && z > -30.879 && Math.min(Math.abs(x + 33.958), Math.abs(x + 28.375)) < 2.756) return 0.166
  if (z < -24.382 && z > -29.581 && Math.abs(x + 39.542) < 2.645) return 0.282
  if (z > 163) {
    let [a, b] = localPlace('post', x, z)
    if (Math.abs(a) < 5.934) {
      if (b < 0.789) return 0.513
      if (b < 1.126) return 0.364
      if (b < 1.469) return 0.216
    }
    return b < 14.77 && Math.abs(a) < 15.62 && !(a > 6.416 && b > 6.098 && b < 12.629) ? 0.111 : 0.015
  }
  return underArc(x, z) || 0.016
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

function resetWalker(safe = true) {
  abandonRide()
  player.deck = player.room ? 0 : floorForPose(eye.x, eye.y, eye.z)
  let p = safe ? closestSpot(eye.x, eye.z, radiusWalk + 0.006, 5) : [eye.x, eye.z]
  if (!p) {
    p = [4.82, -19.51]
    player.room = false
    player.deck = 0
  }
  Object.assign(player, {
    x: p[0],
    z: p[1],
    yaw: eye.yaw,
    pitch: eye.pitch,
    y: eye.y,
    fov: eye.fov,
    vx: 0,
    vz: 0,
    lean: 0,
    distance: 0,
  })
  eye.x = p[0]
  eye.z = p[1]
}

export { groundLevel, groundedStep, freeSpot, closestSpot, resetWalker, districtSpawn }
