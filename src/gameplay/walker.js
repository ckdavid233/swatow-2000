import { indexObstacles } from './obstacles.js'
import { eye } from '../camera/views.js'
import { sceneAssets } from '../runtime/state.js'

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
let obstaclesAt = () => undefined
const roundAngle = (u) => Math.atan2(Math.sin(u), Math.cos(u))
const radiusWalk = 0.236
export function indexWalkway() {
  obstaclesAt = indexObstacles(sceneAssets.world)
}

export { player, keyBank, hand, trail, obstaclesAt, roundAngle, radiusWalk }
