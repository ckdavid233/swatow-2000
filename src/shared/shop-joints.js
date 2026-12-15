import { arcadePlan, streetPoint, WALK_DEPTH } from './arcade-plan.js'

// A common lot boundary starts at the *curb*, not at the shutter. Two bays
// meeting at angle a each lose d*tan(a/2) of width at street depth d.
// Slopes are positive when the usable front narrows towards the back.
export function solveJoints(bays) {
  const profiles = new Map()
  const get = (bay) => {
    if (!profiles.has(bay.key)) profiles.set(bay.key, { bay, left: null, right: null })
    return profiles.get(bay.key)
  }
  for (const before of bays) {
    const [x, z] = streetPoint(before, before.width / 2, 0)
    for (const after of bays) {
      if (before === after) continue
      const [u, v] = streetPoint(after, -after.width / 2, 0)
      if (Math.hypot(x - u, z - v) > 1e-5) continue
      const delta = after.angle - before.angle
      const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
      if (turn < 0.002 || turn >= Math.PI / 2) continue
      // The payphone and the five stock racks of the grocer keep their
      // rectangular wall. The neighbouring stall takes the full angle.
      const alpha = before.key === 'arcade-27' ? 0 : turn / 2
      const a = get(before),
        b = get(after)
      if (a.right || b.left) throw Error('Ambiguous shared shop boundary at ' + [x, z])
      a.right = Object.freeze({ key: after.key, slope: Math.tan(alpha) })
      b.left = Object.freeze({ key: before.key, slope: Math.tan(turn - alpha) })
    }
  }
  for (const profile of profiles.values()) Object.freeze(profile)
  return profiles
}

export const jointPlans = solveJoints(arcadePlan)

// Local v = 0 at the shop line, positive towards the street. A real wall
// has thickness measured perpendicular to itself, not along the counter.
export function roomAt({ bay, left, right }, v, margin = 0) {
  const d = WALK_DEPTH - v
  const cut = (side) => d * (side?.slope ?? 0) + margin * Math.hypot(1, side?.slope ?? 0)
  const min = -bay.width / 2 + cut(left),
    max = bay.width / 2 - cut(right)
  if (max <= min) throw RangeError(bay.key + ' has no room at ' + v)
  return { min, max, width: max - min, x: (min + max) / 2 }
}

// Outer extents feed both the visible carcass and the navigation obstacle.
// All furnishings are set out from the narrowest end of their footprint.
export function shopLayout(profile) {
  const doorway = roomAt(profile, -0.92, 0.235)
  const rear = roomAt(profile, -2.54, 0.19)
  const counterWidth = Math.min(1.95, doorway.width * 0.518)
  const counter = {
    x: doorway.max - counterWidth * 0.5 - 0.09,
    z: -0.554,
    w: counterWidth,
    d: 0.718,
    top: 1.079,
  }
  const rackWidth = Math.min(0.635, Math.max(0, (doorway.width - 2.46) * 0.61))
  const rack =
    rackWidth < 0.37 ? null : { x: doorway.min + rackWidth / 2 + 0.053, z: -0.593, w: rackWidth, d: 0.401 }
  const laneLeft = rack ? rack.x + rack.w / 2 : doorway.min
  const laneRight = counter.x - counter.w / 2
  const aisle = { x: (laneLeft + laneRight) / 2, width: laneRight - laneLeft }
  return { counter, rack, aisle, doorway, rear }
}
