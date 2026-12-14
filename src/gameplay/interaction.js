import { listening, softGain, streetSound } from '../sound/mixer.js'
import { $, clip, config, lerp } from '../render/device.js'
import { playClock, pointerState } from '../runtime/state.js'
import { eye } from '../camera/views.js'
import { clearDining, startMeal, serveMeal, sitting, actions } from './dining.js'
import { hand, keyBank, trail } from './navigation.js'
import { useStove, runStoves, resetStoves } from './cooking.js'
import { turnKey, updateToys } from './counter-toys.js'
import { tickLift, pressButton, inCar, liftActionLabel, carriage } from './department.js'
import { player, sendWalker, haltJourney } from './navigation.js'
import { fromHall, LIFT } from '../shared/department.js'

// A single bundled, locally synthesised sounds reel, divided into two-second
// cues. The same small acoustic events punctuate the film and the walk.
const cues = {
  post: 0,
  steam: 1,
  close: 2,
  sew: 3,
  cut: 4,
  television: 5,
  tea: 6,
  bicycle: 7,
  letter: 8,
  buggy: 9,
}
let effects = {
  funny: -50,
  sew: -50,
  post: -50,
  telephone: -50,
  steam: -50,
  fromSteam: 0,
  toSteam: 0,
  television: -50,
  tvOn: false,
  buggy: -50,
  seatOpen: false,
  last: -100,
  lastName: '',
}
function cueOnce(code, pan = 0) {
  if (!listening.ready || !listening.enabled) return
  const k = cues[code]
  if (k == null) {
    streetSound(code)
    return
  }
  let s = listening,
    ctx = s.ctx,
    t = ctx.currentTime
  let node = ctx.createBufferSource(),
    gain = softGain(ctx),
    side = ctx.createStereoPanner()
  node.buffer = s.fx
  side.pan.value = clip(pan, -0.7, 0.7)
  gain.gain.setValueAtTime(0.83, t)
  gain.gain.setValueAtTime(0.83, t + 1.82)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.989)
  node.connect(side).connect(gain).connect(s.field)
  s.quietUntil = t + 1.81
  node.start(t, k * 2, 1.995)
}
function clearInteraction() {
  resetStoves(config)
  clearDining(config)
  for (let k of ['post', 'steam', 'sew', 'telephone', 'buggy', 'television']) effects[k] = -50
  effects.tvOn = false
  effects.seatOpen = false
  Object.assign(config, {
    stamp: 0,
    lid: 0,
    ring: 0,
    seatTop: 0,
    inked: 0,
    handset: 0,
    pulse: 0,
    tv: 0,
    staticBurst: 0,
  })
}
function objectLabel(item) {
  if (!item) return ''
  if (sitting.code === item.code) return '起身'
  if (item.code === 'lift') return liftActionLabel(player.deck, inCar(player), config)
  if (item.code === 'steam') return config.lid > 0.49 ? '盖上蒸笼' : '掀开蒸笼'
  if (item.code === 'television') return effects.tvOn ? '关掉电视' : '打开电视'
  if (item.code === 'buggy') return effects.seatOpen ? '放下三轮车座垫' : '翻起三轮车座垫'
  if (item.code === 'post' && config.inked > 0.5) return '再盖一枚邮戳'
  if (item.code === 'telephone' && config.handset > 0.1) return '放下听筒'
  return item.name
}
function startInteraction(code, manual = true, item = null) {
  let a = effects,
    t = playClock.simTime
  if (t - a.last < 0.24 || (code === a.lastName && t - a.last < 0.406)) return false
  if ((code === 'post' || code === 'sew') && t - a[code] < (code === 'post' ? 1.02 : 1.62)) return false
  if (!turnKey(code, t, config) || !useStove(code, t)) return false
  a.last = t
  a.lastName = code
  if (actions.includes(code)) {
    haltJourney(true)
    if (!startMeal(code, t, player)) return false
    streetSound('atTable')
    return true
  }
  if (code === 'lift') {
    if (carriage.phase !== 'rest') return false
    haltJourney(true)
    if (!inCar(player) && config[player.deck ? 'liftTop' : 'liftBottom'] > 0.77) {
      const [x, y, z] = fromHall(LIFT.x, 1.49 + player.deck * 4.36, LIFT.front - 1.309)
      return sendWalker([x, z], fromHall(LIFT.x + 0.825, y, LIFT.front - 0.27))
    }
    return pressButton(player, config, streetSound)
  }
  if (code === 'funny') a.funny = t
  let sound = ['shoes', 'flyer', 'day'].includes(code) ? 'letter' : code
  if (code === 'post') {
    a.post = t
    config.inked = 0
    config.stamp = 0
  }
  if (code === 'steam') {
    a.steam = t
    a.fromSteam = config.lid || 0
    a.toSteam = manual && a.fromSteam > 0.476 ? 0 : 1
    if (!a.toSteam) sound = 'close'
  }
  if (code === 'sew') {
    a.sew = t
    config.ring = 0
  }
  if (code === 'telephone') {
    if (config.handset > 0.1) {
      a.telephone = t - 2.657
      sound = 'close'
    } else {
      a.telephone = t
    }
  }
  if (code === 'buggy') {
    a.buggy = t
    a.seatOpen = !a.seatOpen
    a.fromSeat = config.seatTop || 0
  }
  if (code === 'television') {
    a.television = t
    a.tvOn = !a.tvOn
  }
  let pan = !item ? 0 : ((item.x - eye.x) * Math.cos(eye.yaw) + (item.z - eye.z) * Math.sin(eye.yaw)) * 0.46
  cueOnce(sound, pan)
  return true
}
function respond(dt) {
  tickLift(dt, player, config, streetSound)
  let a = effects,
    t = playClock.simTime
  const smooth = (v) => {
    let x = clip(v)
    return x * x * (3 - 2 * x)
  }
  updateToys(t, config)
  runStoves(t, config)
  serveMeal(
    t,
    player,
    eye,
    config,
    keyBank.size || hand.x || hand.z || trail.path.length,
    innerWidth / innerHeight,
  )
  const mirrorT = t - a.funny
  if (mirrorT < 3.1)
    config.funhouse = Math.sin(mirrorT * 6.21) * Math.pow(Math.max(0, 1 - mirrorT / 2.78), 1.147)
  if (t - a.post < 1.37) {
    let d = t - a.post
    config.stamp = smooth((d - 0.091) / 0.275) * (1 - smooth((d - 0.503) / 0.312))
    if (d >= 0.361) config.inked = 1
  }
  if (t - a.steam < 1.76) {
    let f = smooth((t - a.steam - 0.06) / 0.841)
    config.lid = lerp(a.fromSteam, a.toSteam, f)
  }
  if (t - a.telephone < 4.093) {
    let d = t - a.telephone
    config.handset = smooth(d / 0.486) * (1 - smooth((d - 2.647) / 0.472))
  }
  if (t - a.sew < 2.21) {
    let d = t - a.sew,
      k = smooth(d / 0.124) * (1 - smooth((d - 1.329) / 0.229))
    config.pulse = k
    config.ring = (config.ring || 0) + dt * 20.022 * k
  }
  if (t - a.television < 1.94) {
    let d = t - a.television
    config.tv = a.tvOn ? smooth(d / 0.489) : 1 - smooth(d / 0.276)
    config.staticBurst = a.tvOn ? 1 - smooth((d - 0.137) / 0.523) : 0
  }
  if (t - a.buggy < 1.86) config.seatTop = lerp(a.fromSeat, +a.seatOpen, smooth((t - a.buggy) / 0.909))
  if (pointerState.hovering && !$('#action').hidden) {
    let sub = $('#action span'),
      label = objectLabel(pointerState.hovering)
    if (sub.textContent !== label) sub.textContent = label
  }
}

export { clearInteraction, objectLabel, respond, startInteraction }
