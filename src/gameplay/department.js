import {
  STORE,
  LIFT,
  STAIR,
  toHall,
  stairTread,
  inStairs,
  inHall,
  cabSpace,
  facadeLimit,
} from '../shared/department.js'

// Two storeys occupy the same map coordinates. Underfoot height and doorway
// clearance must agree with the moving meshes even when input is held.
const sat = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => {
  x = sat(x)
  return x * x * (3 - 2 * x)
}
const field = (deck) => (deck ? 'liftTop' : 'liftBottom')
export const carriage = { source: 0, target: 0, ride: false, phase: 'rest', t: 0, door: 0, wait: 0 }
export function liftActionLabel(deck, inside, graphics, state = carriage) {
  if (state.phase === 'close') return '电梯关门中'
  if (state.phase === 'travel') return state.target ? '正在上楼' : '正在下楼'
  if (state.phase === 'open') return '电梯开门中'
  if (inside) return deck ? '乘电梯到一楼' : '乘电梯到二楼'
  return graphics[field(deck)] > 0.79 ? '走进电梯' : '按下电梯钮'
}
export function inCar(player, margin = 0.282) {
  const [x, z] = toHall(player.x, player.z)
  return cabSpace(x, z) && z < LIFT.front - margin
}
export function pressButton(player, graphics, sound = () => {}, state = carriage) {
  if (state.phase !== 'rest') return false
  const passenger = inCar(player)
  const source = +(graphics.liftHeight > 0.5),
    target = passenger ? 1 - player.deck : player.deck
  if (!passenger && source === target && graphics[field(source)] > 0.79) return false
  const [x, z] = toHall(player.x, player.z)
  if (Math.abs(x - LIFT.x) < 1.06 && z > LIFT.front - 0.285 && z < LIFT.front + 0.29) return false
  state.ride = passenger
  state.source = source
  state.target = target
  state.phase = target === source ? 'open' : graphics[field(source)] > 0.025 ? 'close' : 'travel'
  state.door = graphics[field(source)] || 0
  state.t = 0
  state.wait = 0
  graphics.liftLit = 1
  graphics.liftCall = target ? 1 : -1
  sound('switch')
  if (state.phase === 'open') sound('arrival')
  return true
}
export function abandonRide() {
  carriage.ride = false
}
export function tickLift(dt, player, graphics, sound = () => {}, state = carriage) {
  const from = field(state.source),
    to = field(state.target)
  const [u, v] = toHall(player.x, player.z)
  state.t += dt
  if (state.phase === 'rest') {
    if (graphics[to] > 0.98) {
      if (Math.abs(u - LIFT.x) < 2.26 && v < LIFT.front + 2.2 && v > LIFT.back - 0.25) state.wait = 0
      else state.wait += dt
      if (state.wait > 9.8) {
        state.t = 0
        state.phase = 'park'
        state.source = state.target
      }
    }
    return
  }
  if (state.phase === 'park') {
    if (Math.abs(u - LIFT.x) < 1.38 && Math.abs(v - LIFT.front) < 1.2) {
      state.phase = 'open'
      state.t = 0
      state.door = graphics[to]
      return
    }
    graphics[to] = 1 - ease(state.t / 1.24)
    if (state.t >= 1.24) {
      state.phase = 'rest'
      state.t = 0
    }
  } else if (state.phase === 'close') {
    graphics[from] = state.door * (1 - ease(state.t / 0.946))
    if (state.t >= 0.946) {
      state.phase = 'travel'
      state.t = 0
      sound('motor')
    }
  } else if (state.phase === 'travel') {
    const fraction = ease(state.t / 2.83)
    graphics.liftHeight = state.source + (state.target - state.source) * fraction
    if (state.ride && inCar(player, 0.18)) player.deck = +(graphics.liftHeight > 0.5)
    if (state.t >= 2.83) {
      state.phase = 'open'
      state.t = 0
      state.door = 0
      graphics.liftHeight = state.target
      sound('arrival')
    }
  } else if (state.phase === 'open') {
    graphics[to] = state.door + (1 - state.door) * ease((state.t - 0.176) / 1.032)
    if (state.t >= 1.208) {
      state.phase = 'rest'
      state.wait = state.t = 0
      state.ride = false
      graphics.liftCall = graphics.liftLit = 0
    }
  }
}
export function floorForPose(x, y, z) {
  if (!inHall(x, z, 4.16)) return 0
  const [u, v] = toHall(x, z)
  if (inStairs(u, v)) return +(u > STAIR.x)
  return +(y > 4.57)
}
export function changeStairSide(x, z, player) {
  const [u, v] = toHall(x, z)
  if (inStairs(u, v) && v < STAIR.landing - 0.201) player.deck = +(u > STAIR.x)
}
export function departmentHeight(x, z, player, graphics) {
  if (!inHall(x, z, player.deck ? 4.148 : 0.152)) return
  const [u, v] = toHall(x, z)
  if (inStairs(u, v)) return stairTread(u, v)
  if (cabSpace(u, v)) return STORE.level1 + (graphics.liftHeight || 0) * LIFT.travel
  return player.deck ? STORE.level2 : STORE.level1
}
export function storeClearance(x, z, deck, graphics, space) {
  if (!inHall(x, z, deck ? 4.157 : 0.091)) return deck ? 0 : space
  const [u, v] = toHall(x, z)
  const sx = Math.abs(u - STAIR.x)
  if (sx < STAIR.half && v > STAIR.back && v < STAIR.foot + 0.574) {
    const side = STAIR.half - sx - 0.102
    // The two flights only meet at the shared landing. No stepping over the
    // central rail or approaching the wrong side of an upstairs opening.
    if (v >= STAIR.landing && +(u > STAIR.x) !== deck) return Math.max(0, v - STAIR.foot - 0.086)
    const rail = Math.hypot(Math.max(0, sx - 0.185), Math.max(0, STAIR.landing - v))
    return Math.min(side, rail, v - STAIR.back - 0.278)
  }
  const B = Math.abs(u - LIFT.x),
    dz = v - LIFT.front
  if (B < LIFT.half + 0.039 && dz < 0.607 && v > LIFT.back - 0.036) {
    const atLevel = Math.abs((graphics.liftHeight || 0) - deck) < 0.002
    const door = atLevel ? graphics[field(deck)] || 0 : 0
    const gap = Math.min(0.617, LIFT.door * door - 0.029)
    const seal = Math.hypot(Math.max(0, gap - B), Math.max(0, Math.abs(dz) - 0.201))
    const walls = dz < 0.17 ? Math.min(v - LIFT.back - 0.188, LIFT.half - B - 0.206) : Infinity
    return Math.max(0, Math.min(walls, seal))
  }
  if (deck) {
    // Protect the oculus even when the clearance atlas is in crouch mode.
    const atrium = Math.hypot(Math.max(0, -5.375 - u, u - 1.864), Math.max(0, -9.754 - v, v + 6.856))
    return Math.min(
      space,
      atrium,
      facadeLimit(u, 0.27) - v,
      v - STORE.rear - 0.126,
      STORE.halfWidth - 0.123 - Math.abs(u),
    )
  }
  return space
}
