import { doorways, eye } from '../camera/views.js'
import { drawState, playClock, pointerState, sceneAssets, walkPrefs } from '../runtime/state.js'
import { $, Point, TAU, UB, clip, config, device, lerp } from '../render/device.js'
import { campusAt, housePoint, innerKitchen, localPlace, passage } from '../shared/geography.js'
import {
  bodyClearance,
  ceilingCheck,
  districtSpawn,
  fixAngle,
  groundHeight,
  localFace,
  pushBody,
  walkWalls,
  worldSDF,
} from './collision.js'
import { applyWeather, iris, onTour, storyNote, storyTimer, syncAll, toast } from '../ui/panel.js'
import { updateMap } from '../ui/destinations.js'
import { clearInteraction, startInteraction } from './interaction.js'
import { footfall } from '../sound/mixer.js'
import { backBuffer, invVP, vp } from '../render/pipeline.js'
import { floorForPose, departmentHeight, changeStairSide, carriage, abandonRide } from './department.js'
import { inHall } from '../shared/department.js'
import { EATERIES } from '../shared/food-streets.js'

// Foot navigation uses metric positions shared with the renderer. One can change direction
// under the arcade, go up the pavilion steps, enter the two restaurants and look back.
const player = {
  deck: 0,
  room: false,
  crouch: false,
  x: eye.x,
  z: eye.z,
  y: eye.y,
  yaw: eye.yaw,
  pitch: eye.pitch,
  vx: 0,
  vz: 0,
  distance: 0,
  lean: 0,
  fov: 55,
  pace: 1,
}
const keyBank = new Set(),
  hand = { x: 0, z: 0, look: -1, walk: -1 },
  trail = { path: [], target: null, ending: null, reached: 0, chapter: -1, wait: 0, story: false }
let navigatorReady = false,
  gridWalls = new Map(),
  walkMax = 357
const roundAngle = (u) => Math.atan2(Math.sin(u), Math.cos(u))
const keyXZ = (x, z) => Math.floor(x / 3) + 128 * Math.floor(z / 3)
const never = () => false
function makeWalk() {
  gridWalls.clear()
  const add = (obj, span) => {
    for (let iz = Math.floor((obj.z - span) / 3); iz <= Math.floor((obj.z + span) / 3); iz++)
      for (let ix = Math.floor((obj.x - span) / 3); ix <= Math.floor((obj.x + span) / 3); ix++) {
        let k = ix + 128 * iz
        if (!gridWalls.has(k)) gridWalls.set(k, [])
        gridWalls.get(k).push(obj)
      }
  }
  for (let [x, z, r, stage] of sceneAssets.world.obstacles) {
    if (Math.hypot(x, z) > walkMax + 3) continue
    add({ x, z, r, stage }, r + 0.87)
  }
  for (let [x, z, w, d, yaw, stage] of sceneAssets.world.boxes) {
    if (Math.hypot(x, z) > walkMax + Math.hypot(w, d) + 2) continue
    add({ x, z, w, d, si: Math.sin(yaw), co: Math.cos(yaw), stage }, Math.hypot(w, d) + 0.92)
  }
  // Piers, jambs and ledges just behind the pavement's sightline.
  for (let [[x, y, z], yaw, w, id, big] of sceneAssets.world.facings) {
    let si = Math.sin(yaw),
      co = Math.cos(yaw)
    if (Math.hypot(x, z) > walkMax + 7) continue
    for (let q of [-1, 1]) {
      const px = x + co * q * w * 0.5 - 4.043 * si,
        pz = z - si * q * w * 0.5 - 4.043 * co
      add({ x: px, z: pz, w: 0.174, d: 0.408, si, co, stage: 102 }, 1.35)
    }
  }
  navigatorReady = true
  resetWalker(false)
}
const radiusWalk = 0.236
function penetration(o, x, z, r, impulse = false) {
  const dx = x - o.x,
    dz = z - o.z
  if (o.r != null) {
    const R = r + o.r,
      D = dx * dx + dz * dz
    if (D >= R * R) return null
    if (!impulse) return true
    const k = Math.sqrt(D)
    return k < 1e-7 ? [R + 0.001, 0] : [dx * ((R + 0.00018) / k - 1), dz * ((R + 0.00018) / k - 1)]
  }
  let a = dx * o.co - dz * o.si,
    b = dx * o.si + dz * o.co,
    wa = Math.abs(a) - o.w,
    db = Math.abs(b) - o.d
  if (wa >= r || db >= r) return null
  if (wa > 0 && db > 0 && wa * wa + db * db >= r * r) return null
  if (!impulse) return true
  let q = 0,
    t = 0
  if (wa > 0 && db > 0) {
    let d = Math.sqrt(wa * wa + db * db),
      f = (r + 0.00021) / d - 1
    q = Math.sign(a) * wa * f
    t = Math.sign(b) * db * f
  } else if (wa > db) q = (a >= 0 ? 1 : -1) * (r + 0.00022 - wa)
  else t = (b >= 0 ? 1 : -1) * (r + 0.00022 - db)
  return [q * o.co + t * o.si, -q * o.si + t * o.co]
}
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
  let best = 0
  for (let [[u, _, v], angle, w, id, big] of sceneAssets.world.facings) {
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
function lineWalk(a, b, r = radiusWalk + 0.065) {
  let len = Math.hypot(a[0] - b[0], a[1] - b[1]),
    n = Math.ceil(len / 0.113)
  for (let j = 1; j <= n; j++)
    if (!freeSpot(lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), r)) return false
  return true
}
// Lazy A* with clearance and visibility pruning. Clicking a destination does not place a camera
// on a rail or carry it through walls. The same solver supplies the optional continuous guided walk.
function directions(start, end) {
  if (campusAt(...start) !== campusAt(...end)) return []
  let r = 0.286,
    target = closestSpot(end[0], end[1], r, 4.82)
  if (!target) return []
  if (lineWalk(start, target, r)) return [target]
  let cell = 0.225
  let key = (x, z) => x + z * 2048,
    kx = Math.round(start[0] / cell),
    kz = Math.round(start[1] / cell)
  let ht = (x, z) => Math.hypot(x * cell - target[0], z * cell - target[1])
  let nodes = new Map(),
    heap = []
  function push(j) {
    let p = heap.length
    heap.push(j)
    while (p > 0) {
      let q = (p - 1) >> 1
      if (heap[q].f <= j.f) break
      heap[p] = heap[q]
      p = q
    }
    heap[p] = j
  }
  function pop() {
    let root = heap[0],
      top = heap.pop()
    if (heap.length) {
      let i = 0
      while (true) {
        let j = 2 * i + 1
        if (j >= heap.length) break
        if (j + 1 < heap.length && heap[j + 1].f < heap[j].f) j++
        if (heap[j].f >= top.f) break
        heap[i] = heap[j]
        i = j
      }
      heap[i] = top
    }
    return root
  }
  function tryNode(x, z, parent, ds) {
    let g = (parent?.g || 0) + ds,
      hash = key(x, z),
      old = nodes.get(hash)
    if (old && (old.fixed || old.g <= g)) return
    let h = ht(x, z),
      pos = [x * cell, z * cell]
    let rad = Math.abs(x - kx) + Math.abs(z - kz) < 4 ? radiusWalk + 0.003 : r
    if (parent && !freeSpot(...pos, rad)) {
      nodes.set(hash, { fixed: true })
      return
    }
    if (
      parent &&
      ds > cell &&
      (!freeSpot(parent.x * cell, z * cell, rad - 0.007) || !freeSpot(x * cell, parent.z * cell, rad - 0.007))
    )
      return
    let value = { x, z, g, h, f: g + 1.089 * h, p: parent, v: pos, fixed: false }
    if (old) old.fixed = true
    nodes.set(hash, value)
    push(value)
  }
  tryNode(kx, kz, null, 0)
  let best = null,
    steps = 0
  while (heap.length && ++steps < 69000) {
    let a = pop()
    if (a.fixed) continue
    a.fixed = true
    if (a.h < 0.509 && lineWalk(a.v, target, radiusWalk + 0.024)) {
      best = a
      break
    }
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++)
        if (u || v) tryNode(a.x + u, a.z + v, a, cell * (u * v === 0 ? 1 : Math.SQRT2))
  }
  if (!best) return []
  let raw = [target]
  while (best?.p) {
    raw.push(best.v)
    best = best.p
  }
  raw.reverse()
  let p = start,
    res = [],
    j = 0
  while (j < raw.length) {
    let a = raw.length - 1
    while (a > j && !lineWalk(p, raw[a], radiusWalk + 0.05)) a--
    res.push(raw[a])
    p = raw[a]
    j = a + 1
  }
  return res
}
// Stops are in metres. Every cut lands at a real entrance on its own street.
// The three disjoint survey patches deliberately have no made-up linking alley.
const chapterNames = ['亭脚等雨', '外马路寄信', '檐下那几间铺', '新关街粽香', '到飘香坐坐', '十五，转厝']
const itinerary = [
  { ch: 0, to: [0.286, -8.115], look: [0, 5.224, -3.11], say: '小时候，约人总说在亭脚等。', sec: 2.08 },
  { ch: 0, to: [0.013, -2.339], look: [1.341, 6.784, -0.042], sec: 1.36 },
  {
    ch: 0,
    to: [0.011, 0.697],
    look: [-19, 9.88, 22.8],
    say: '站在亭子里，一抬头就见到百货大楼。',
    sec: 3.06,
  },
  { ch: 0, to: [-0.27, 8.156], look: [-18.88, 11.58, 22.75], sec: 1.29 },
  { ch: 0, to: [-6.13, 12.355], look: [-18.901, 10.94, 22.189], sec: 2.14 },
  {
    ch: 1,
    cut: 307,
    to: [15.384, 276.348],
    look: [16.184, 5.753, 261.214],
    say: '出门后，第一封信寄给阿妈。',
    sec: 2.43,
  },
  { ch: 1, to: [16.99, 265.039], look: [16.235, 2.818, 255.881], sec: 1.11 },
  { ch: 1, to: [16.237, 257.588], look: [16.121, 2.917, 253.429], sec: 1.56 },
  {
    ch: 1,
    to: [15.914, 255.19],
    look: [15.982, 1.503, 254.337],
    say: '阿妈，十五我转厝。',
    action: 'post',
    sec: 3.31,
  },
  {
    ch: 2,
    cut: 242,
    to: [-37.066, -20.111],
    look: [-37.375, 2.137, -20.931],
    say: '一下雨，阿妈就拉我进骑楼。',
    sec: 1.69,
  },
  { ch: 2, to: [-39.517, -25.241], look: [-39.365, 1.651, -28.794], say: '头发要剪短一点。', sec: 2.43 },
  { ch: 2, to: [-39.464, -22.43], look: [-34.052, 1.767, -22.412], sec: 0.52 },
  {
    ch: 2,
    to: [-33.918, -25.612],
    look: [-35.753, 1.12, -26.91],
    say: '衣服长了，袖口缝起来。',
    action: 'sew',
    sec: 2.31,
  },
  { ch: 2, to: [-33.945, -22.017], look: [-28.813, 1.631, -22.321], sec: 0.47 },
  {
    ch: 2,
    to: [-28.318, -25.54],
    look: [-29.936, 1.074, -28.016],
    say: '鞋子买大一码，她说，明年还能穿。',
    sec: 3.62,
  },
  {
    ch: 3,
    cut: 303,
    to: passage('xinguan', -0.183, 2.377),
    look: [135.658, 2.921, 35.853],
    say: '转到新关街，买两个粽球。',
    sec: 2.07,
  },
  {
    ch: 3,
    to: passage('xinguan', -0.43, -2.691),
    look: [132.51, 1.523, 34.615],
    action: 'steam',
    sec: 3.229,
  },
  { ch: 3, to: passage('xinguan', 0.11, -2.604), look: [133.78, 1.196, 33.75], sec: 1.81 },
  {
    ch: 4,
    cut: 285,
    to: passage('guoping', 0.16, 2.364),
    look: [3.123, 2.985, -79.404],
    say: '国平路，还是那块飘香的招牌。',
    sec: 1.778,
  },
  { ch: 4, to: passage('guoping', 0.146, -2.934), look: [11.662, 2.05, -79.238], sec: 1.928 },
  {
    ch: 4,
    to: passage('guoping', 0.029, -3.447),
    look: [7.415, 1.259, -78.408],
    say: '还没坐下，就听到锅里响。',
    action: 'tea',
    sec: 2.171,
  },
  { ch: 4, to: passage('guoping', -0.047, -5.462), look: [9.176, 0.96, -80.715], sec: 1.817 },
  {
    ch: 5,
    cut: 397,
    room: true,
    to: passage('home', 0.357, -2.101),
    look: housePoint(0.028, 5.452, -1.51),
    say: '碗箸，多摆一副。',
    sec: 3.349,
  },
  {
    ch: 5,
    room: true,
    to: passage('home', 0.198, -2.214),
    look: [0, 6.431, 0],
    say: '阿妈的回信，就摆在桌上。',
    sec: 5.32,
  },
]
function haltJourney(manual = false) {
  trail.path = []
  trail.ending = null
  trail.target = null
  trail.reached = 0
  trail.wait = 0
  trail.idle = 0
  if (manual && trail.story) {
    trail.story = false
    trail.chapter = -1
    if (typeof onTour === 'function') onTour(false)
  }
}
function sendWalker(p, look = null) {
  const start = [player.x, player.z],
    path = directions(start, p)
  if (!path.length) return false
  trail.path = path
  trail.target = path[path.length - 1]
  trail.ending = look
  trail.reached = 0
  trail.idle = 0
  return true
}
function nextStop() {
  let ok = false
  while (!ok && trail.chapter < itinerary.length) {
    trail.chapter++
    let stop = itinerary[trail.chapter]
    if (!stop) {
      haltJourney(true)
      if (typeof toast === 'function') toast('到厝了。单击街景环顾，M 回到街上。', 4500)
      return
    }
    if (stop.cut != null) {
      haltJourney(false)
      districtSpawn(doorways[stop.cut], !!stop.room)
      if (typeof applyWeather === 'function' && playClock.live) {
        $('#letterbox').classList.remove('on')
        clearTimeout(storyTimer)
        applyWeather([0, 1, 2, 0, 3, 4][stop.ch])
        if (stop.ch === 5) {
          config.rainOverride = 0
          config.moon = 1
          syncAll()
        }
        if (stop.ch === 3) {
          config.rainOverride = 0.08
          config.lights = 1.163
        }
        if (stop.ch === 1) config.inked = 0
        if (stop.ch === 3) config.lid = 0
        iris()
        updateMap(true)
      }
    }
    ok = sendWalker(stop.to, stop.look)
  }
}
function beginTour() {
  haltJourney(true)
  districtSpawn(doorways[0])
  if (typeof applyWeather === 'function' && playClock.live) {
    clearInteraction()
    applyWeather(0)
  }
  trail.story = true
  trail.chapter = -1
  if (typeof onTour === 'function') onTour(true)
  nextStop()
}
function lookAtPoint(x, y, z, dt, rate = 2.63) {
  let yaw = Math.atan2(x - player.x, player.z - z)
  let pitch = Math.atan2(y - eye.y, Math.hypot(x - player.x, z - player.z))
  let d = roundAngle(yaw - player.yaw),
    f = 1 - Math.exp(-dt * rate)
  player.yaw += clip(d * f, -1.57 * dt, 1.57 * dt)
  player.pitch += clip((pitch - player.pitch) * f, -0.851 * dt, 0.851 * dt)
}
function navigate(dt) {
  const held = (k) => (keyBank.has(k) ? 1 : 0)
  let x = held('KeyD') - held('KeyA') + hand.x,
    z = held('KeyW') - held('KeyS') + hand.z + held('ArrowUp') - held('ArrowDown')
  let horizontal = held('ArrowRight') - held('ArrowLeft')
  let vertical = held('KeyZ') - held('KeyX')
  if (x || z || horizontal || vertical) haltJourney(true)
  player.crouch = ceilingCheck()
  fixAngle()
  player.yaw += horizontal * 1.67 * dt
  player.pitch = clip(player.pitch + vertical * 1.105 * dt, -1.491, 1.498)
  let yaw = player.yaw,
    s = Math.sin(yaw),
    c = Math.cos(yaw),
    m = Math.max(1, Math.hypot(x, z))
  let pace = (held('KeyC') ? 1.04 : held('ShiftLeft') || held('ShiftRight') ? 4.22 : 1.82) * player.pace
  let vx = ((c * x + s * z) * pace) / m,
    vz = ((s * x - c * z) * pace) / m
  if (trail.path.length) {
    let p = trail.path[0],
      dist = Math.hypot(player.x - p[0], player.z - p[1]),
      last = trail.path.length === 1
    if (dist < (last ? 0.107 : 0.143)) {
      trail.path.shift()
      if (last) {
        trail.target = null
        trail.wait = trail.story ? itinerary[trail.chapter]?.sec || 1.08 : 0.856
        if (trail.story) {
          let stop = itinerary[trail.chapter]
          if (stop?.say && typeof storyNote === 'function' && playClock.live) storyNote(stop.say)
          if (stop?.action && typeof startInteraction === 'function' && playClock.live)
            startInteraction(stop.action, false)
        }
      }
    } else {
      let ndx = (p[0] - player.x) / dist,
        ndz = (p[1] - player.z) / dist
      let speed = Math.min(trail.story ? 1.835 : 2.987, last ? dist * 3.68 : dist * 4.62 + 0.07)
      const heading = Math.atan2(ndx, -ndz)
      let twist = Math.abs(roundAngle(heading - player.yaw))
      if (twist > 1.133 && dist > 1.28) speed *= clip(1.93 - twist, 0.091, 1)
      vx = ndx * speed
      vz = ndz * speed
      let head = Math.min(3.1, Math.max(0.91, dist)),
        a = player.x + ndx * head,
        b = player.z + ndz * head,
        h = 1.68 + groundLevel(a, b) + 0.25
      if (!last && dist < 2.1) {
        let next = trail.path[1],
          r = 0.62 * clip((2.1 - dist) / 1.64)
        let length = Math.max(1, Math.hypot(next[0] - a, next[1] - b))
        a = lerp(a, next[0], r * Math.min(2.71 / length, 1))
        b = lerp(b, next[1], r * Math.min(2.71 / length, 1))
      }
      if (last && trail.ending) {
        let k = clip((4.238 - dist) * 0.35)
        let aim = trail.ending,
          far = Math.max(1, Math.hypot(aim[0] - player.x, aim[2] - player.z))
        let j = heading + k * roundAngle(Math.atan2(aim[0] - player.x, player.z - aim[2]) - heading)
        a = player.x + Math.sin(j) * head
        b = player.z - Math.cos(j) * head
        h = lerp(h, eye.y + ((aim[1] - eye.y) * head) / far, k)
      }
      lookAtPoint(a, h, b, dt, 3.379)
    }
  } else if (trail.wait > 0) {
    if (trail.ending) lookAtPoint(...trail.ending, dt, 2.46)
    trail.wait -= dt
    if (trail.wait <= 0) {
      trail.ending = null
      if (trail.story) nextStop()
    }
  } else if (trail.story) nextStop()
  let g = 1 - Math.exp(-dt * (trail.path.length ? 16 : !(x || z) ? 35 : 19.6))
  player.vx = lerp(player.vx, vx, g)
  player.vz = lerp(player.vz, vz, g)
  let distance = groundedStep(dt * player.vx, dt * player.vz)
  if (trail.path.length && distance < 0.015 * dt) {
    trail.idle = (trail.idle || 0) + dt
    if (trail.idle > 0.9) {
      if (trail.story) nextStop()
      else haltJourney(false)
    }
  } else trail.idle = 0
  let v = distance / Math.max(dt, 0.001)
  let bob = clip(v / 2.1)
  player.lean = lerp(player.lean, bob, 1 - Math.exp(-dt * 10.6))
  let before = Math.floor(player.distance / 0.857)
  player.distance += distance
  let y0 = groundLevel(player.x, player.z)
  if (before !== Math.floor(player.distance / 0.857) && typeof footfall === 'function') footfall(y0, v)
  let height = y0 + (player.crouch ? 1.123 : 1.615)
  if (
    !player.room &&
    !inHall(player.x, player.z, 4.17) &&
    player.y > 4.5 &&
    distance <= 0.0001 &&
    config.stage > 0
  ) {
    height = player.y
  } else if (!player.room && !inHall(player.x, player.z, 4.17) && player.y > 4.5) {
    player.y = height
    drawState.dirty = true
    if (typeof iris === 'function' && playClock.live) iris()
  }
  player.y = carriage.ride ? height : lerp(player.y, height, 1 - Math.exp(-dt * 11.1))
  eye.x = player.x
  eye.z = player.z
  eye.y = player.y + (walkPrefs.headBob ? 0.017 * player.lean * Math.sin((player.distance * TAU) / 0.857) : 0)
  eye.yaw = player.yaw
  eye.pitch = player.pitch
  eye.fov = lerp(eye.fov, player.fov, 1 - Math.exp(-dt * 12.75))
}
function pointOnScreen(p) {
  let pt = new Point(...p).applyMatrix4(vp)
  if (pt.z <= 0 || pt.z >= 1 || Math.abs(pt.x) > 1 || Math.abs(pt.y) > 1) return null
  return [(1 + pt.x) * 0.5 * innerWidth, (1 - pt.y) * 0.5 * innerHeight]
}
function halfFloat(h) {
  let s = h & 32768 ? -1 : 1,
    e = (h >> 10) & 31,
    v = h & 1023
  return !e ? s * v * 5.960464477539063e-8 : e === 31 ? Infinity : s * (1 + v / 1024) * 2 ** (e - 15)
}
async function visibleAt(x, y) {
  let d = new Point((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight, 0.91).applyMatrix4(invVP)
  let c = new Point(eye.x, eye.y, eye.z)
  let b = device.createBuffer({ size: 256, usage: UB.COPY_DST | UB.MAP_READ })
  let read = device.createCommandEncoder()
  read.copyTextureToBuffer(
    {
      texture: backBuffer[(drawState.stepCount + 1) % 2],
      origin: [
        clip(Math.floor((x * drawState.screenWidth) / innerWidth), 0, drawState.screenWidth - 1),
        clip(Math.floor((y * drawState.screenHeight) / innerHeight), 0, drawState.screenHeight - 1),
      ],
    },
    { buffer: b, bytesPerRow: 256 },
    [1, 1, 1],
  )
  device.queue.submit([read.finish()])
  await b.mapAsync(GPUMapMode.READ)
  let n = halfFloat(new Uint16Array(b.getMappedRange())[3])
  b.unmap()
  b.destroy()
  if (n > 0.1 && n < 59) return c.addScaledVector(d.sub(c).normalize(), n).toArray()
  return null
}

async function tapGround(x, y) {
  let token = ++pointerState.requestStamp
  let p = await visibleAt(x, y)
  if (!p || token !== pointerState.requestStamp) return
  const [X, Y, Z] = p
  if (Math.hypot(X - player.x, Z - player.z) < 0.46 || Y > 9.47) return
  let isGround = Y - groundLevel(X, Z) < 0.299
  let u = p[0],
    v = p[2],
    back = isGround ? 0 : Y > 4.32 ? 4.32 : Y > 2.47 ? 2.82 : 1.131
  if (!isGround) {
    let dist = Math.hypot(u - eye.x, v - eye.z)
    if (dist <= back + 0.265) return
    u += ((eye.x - u) * back) / dist
    v += ((eye.z - v) * back) / dist
  }
  haltJourney(true)
  if (!sendWalker([u, v], isGround ? null : p) && typeof toast === 'function')
    toast('这里走不过去，试试旁边的路面。')
}

export {
  beginTour,
  chapterNames,
  closestSpot,
  directions,
  freeSpot,
  gridWalls,
  groundLevel,
  groundedStep,
  haltJourney,
  hand,
  itinerary,
  keyBank,
  keyXZ,
  lineWalk,
  makeWalk,
  navigate,
  player,
  pointOnScreen,
  radiusWalk,
  resetWalker,
  roundAngle,
  sendWalker,
  tapGround,
  trail,
  visibleAt,
}
