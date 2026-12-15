import { makePathfinder } from './pathfinding.js'
import { itinerary, chapterNames } from './itinerary.js'
import { doorways, eye } from '../camera/views.js'
import { drawState, playClock, walkPrefs } from '../runtime/state.js'
import { ceilingCheck, fixAngle } from './collision.js'
import { carriage } from './department.js'
import { inHall } from '../shared/department.js'
import { TAU, clip, lerp } from '../shared/math.js'
import { config } from '../runtime/options.js'
import { player, keyBank, hand, trail, roundAngle, radiusWalk, indexWalkway } from './walker.js'
import { groundLevel, groundedStep, freeSpot, closestSpot, resetWalker, districtSpawn } from './motion.js'

// Supply presentation effects at startup. Locomotion can run without a DOM or a GPU.
let guide = {}
function makeWalk(effects = {}) {
  guide = effects
  indexWalkway()
  resetWalker(false)
}
const { lineWalk, directions } = makePathfinder({ radiusWalk, closestSpot, freeSpot })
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
    guide.tour?.(false)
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
      guide.complete?.()
      return
    }
    if (stop.cut != null) {
      haltJourney(false)
      districtSpawn(doorways[stop.cut], !!stop.room)
      if (playClock.live) guide.cut?.(stop)
    }
    ok = sendWalker(stop.to, stop.look)
  }
}
function beginTour() {
  haltJourney(true)
  districtSpawn(doorways[0])
  if (playClock.live) guide.begin?.()
  trail.story = true
  trail.chapter = -1
  guide.tour?.(true)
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
          if (stop && playClock.live) guide.arrive?.(stop)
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
  if (before !== Math.floor(player.distance / 0.857)) guide.footfall?.(y0, v)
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
    if (playClock.live) guide.landed?.()
  }
  player.y = carriage.ride ? height : lerp(player.y, height, 1 - Math.exp(-dt * 11.1))
  eye.x = player.x
  eye.z = player.z
  eye.y = player.y + (walkPrefs.headBob ? 0.017 * player.lean * Math.sin((player.distance * TAU) / 0.857) : 0)
  eye.yaw = player.yaw
  eye.pitch = player.pitch
  eye.fov = lerp(eye.fov, player.fov, 1 - Math.exp(-dt * 12.75))
}

export {
  beginTour,
  chapterNames,
  directions,
  haltJourney,
  itinerary,
  lineWalk,
  makeWalk,
  navigate,
  sendWalker,
}
