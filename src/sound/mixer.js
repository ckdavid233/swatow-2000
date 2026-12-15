import { eye } from '../camera/views.js'
import { clockworkNotes, tuneRadio } from './shop-cues.js'
import { stoveSound } from './cookshop.js'
import { TAU, clip } from '../shared/math.js'
import { readBytes } from '../runtime/content.js'
import { config } from '../runtime/options.js'
import { player } from '../gameplay/walker.js'
import { getWeather } from '../runtime/weather.js'
import { toast } from '../ui/feedback.js'
import { groundLevel } from '../gameplay/motion.js'

// The four stems are local. No stream, microphone, or network service is used.
const listening = {
  ctx: null,
  master: null,
  enabled: true,
  volume: 0.38,
  environment: 0.64,
  ready: false,
  progress: 0,
  channels: {},
  tread: 0,
  err: '',
  quietUntil: -1,
}
let earsPromise = null,
  stepsSound = []
function softGain(ctx, volume = 0) {
  let g = ctx.createGain()
  g.gain.value = volume
  return g
}
function tone(ctx, f = 7900) {
  let h = ctx.createBiquadFilter()
  h.type = 'lowpass'
  h.frequency.value = f
  h.Q.value = -2
  return h
}
function stepBank(ctx) {
  let r = Math.random,
    sr = ctx.sampleRate
  for (let j = 0; j < 6; j++) {
    let sample = ctx.createBuffer(1, Math.round(sr * 0.359), sr),
      a = sample.getChannelData(0),
      thud = 73 + r() * 53
    let last = 0,
      dust = 0
    for (let i = 0; i < a.length; i++) {
      let t = i / sr
      let rand = r() * 2 - 1
      last += 0.066 * (rand - last)
      dust += 0.23 * (rand - dust)
      let touch = Math.min(1, t / 0.005) * Math.exp(-32.67 * t)
      let sole = Math.min(1, Math.max(0, (t - 0.053) * 42)) * Math.exp(-21.276 * Math.max(0, t - 0.069))
      let foot = Math.sin(TAU * t * (thud + 35 * Math.exp(-42 * t))) * Math.exp(-13 * t)
      let water =
        j > 2 ? (0.45 * dust + 0.18 * rand) * sole * Math.max(0.2, 1 - 0.4 * Math.sin(239 * t)) : 0.0
      a[i] =
        (0.39 * foot + 0.63 * last + 0.113 * dust) * touch +
        (0.446 * last + 0.082 * dust) * sole +
        0.51 * water
    }
    stepsSound.push(sample)
  }
}
function withSound() {
  if (!listening.enabled) return
  if (earsPromise) {
    if (listening.ctx?.state === 'suspended') listening.ctx.resume().catch(() => {})
    return earsPromise
  }
  earsPromise = actSound().catch((e) => {
    listening.err = String(e)
    if (typeof toast === 'function') toast('声音没有载入，街景仍可继续。')
    console.warn('Sound', e)
  })
  return earsPromise
}
async function actSound() {
  let ctx = new AudioContext({ latencyHint: 'interactive' })
  listening.ctx = ctx
  ctx.resume().catch(() => {})
  let control = (listening.master = softGain(ctx, 0)),
    limit = ctx.createDynamicsCompressor()
  limit.threshold.value = -8
  limit.ratio.value = 4
  limit.attack.value = 0.004
  limit.release.value = 0.27
  control.connect(limit).connect(ctx.destination)
  let field = (listening.field = softGain(ctx, listening.environment))
  field.connect(control)
  stepBank(ctx)
  const loadStem = async (name) => {
    let bytes = await readBytes(name + '.mp3'),
      buf = await ctx.decodeAudioData(bytes.buffer)
    let s = ctx.createBufferSource(),
      g = softGain(ctx),
      filter = tone(ctx),
      pan = ctx.createStereoPanner()
    s.buffer = buf
    s.loop = true
    s.connect(filter)
      .connect(g)
      .connect(pan)
      .connect(name === 'score' ? control : field)
    listening.channels[name] = { s, g, filter, pan }
    listening.progress++
    return s
  }
  const [sources, fx] = await Promise.all([
    Promise.all(['street', 'drip', 'kitchen', 'score'].map(loadStem)),
    readBytes('once.mp3').then((bytes) => ctx.decodeAudioData(bytes.buffer)),
  ])
  listening.fx = fx
  let start = ctx.currentTime + 0.096
  for (let [i, source] of sources.entries()) source.start(start + [0, 0, 0, 0.86][i])
  listening.ready = true
  listening.start = start
  setSound(0, true)
}
const audioRamp = (p, v, t, dt) => {
  if (p && Math.abs(p.value - v) > 0.00016) p.setTargetAtTime(v, t, dt)
}
function setSound(dt = 0.04, force = false) {
  let s = listening
  if (!s.ready) return
  let ctx = s.ctx,
    t = ctx.currentTime
  let masterOK = s.enabled && !document.hidden
  if (!force && t - s.last < 0.105) return
  s.last = t
  let c = s.channels,
    y = eye.yaw
  let range = (x, z) => Math.hypot(x - eye.x, z - eye.z)
  let shops = [
    [132.496, 34.631],
    [7.426, -78.354],
  ]
  let near = range(...shops[0]) < range(...shops[1]) ? shops[0] : shops[1]
  let dist = range(...near)
  let cafe = clip(1 - dist / 11) ** 1.64
  let d = range(0, 0),
    inside = (groundLevel(eye.x, eye.z) > 0.14 && d > 13.1) || d < 5.25 || player.room
  let wet =
    config.stage >= 901 && config.stage <= 903 ? 1 : (config.rainOverride ?? getWeather()[9] * config.rain)
  let scoreGain = s.volume * (t < s.quietUntil ? 0.572 : 1) * (player.room && config.tv > 0.1 ? 0.847 : 1)
  audioRamp(s.master.gain, masterOK ? 1.062 : 0, t, force ? 0.16 : 0.09)
  audioRamp(s.field.gain, s.environment, t, 0.148)
  audioRamp(c.score.g.gain, scoreGain, t, 0.39)
  audioRamp(c.street.g.gain, (0.265 + 0.096 * (1 - wet)) * (player.room ? 0.32 : inside ? 0.67 : 1), t, 0.64)
  audioRamp(
    c.drip.g.gain,
    (wet > 0.01 ? 0.377 * wet + 0.129 : 0.052 * getWeather()[8]) * (player.room ? 0.32 : inside ? 0.56 : 1),
    t,
    0.57,
  )
  audioRamp(c.drip.filter.frequency, inside ? 2498 : 9573, t, 0.42)
  audioRamp(c.street.filter.frequency, inside ? 2140 : 6735, t, 0.43)
  audioRamp(c.kitchen.g.gain, 0.655 * cafe, t, 0.317)
  audioRamp(c.kitchen.filter.frequency, 1892 + 7426 * cafe, t, 0.35)
  audioRamp(
    c.kitchen.pan.pan,
    clip(
      ((near[0] - eye.x) * Math.cos(y) + (near[1] - eye.z) * Math.sin(y)) / Math.max(1.42, dist),
      -0.841,
      0.841,
    ),
    t,
    0.19,
  )
}
function footfall(height, speed) {
  let s = listening,
    ctx = s.ctx
  if (!s.ready || !s.enabled || s.environment < 0.01 || speed < 0.15 || ctx.currentTime - s.tread < 0.142)
    return
  let t = (s.tread = ctx.currentTime),
    wet = height < 0.111 && getWeather()[8] * config.wet > 0.432
  const source = ctx.createBufferSource(),
    gain = softGain(ctx),
    pan = ctx.createStereoPanner(),
    lp = tone(ctx, wet ? 5240 : 1904)
  source.buffer = stepsSound[(wet ? 3 : 0) + Math.floor(Math.random() * 3)]
  source.playbackRate.value = 0.813 + Math.random() * 0.212 + clip(speed / 39)
  pan.pan.value = Math.floor(player.distance / 0.857) % 2 ? 0.084 : -0.084
  gain.gain.value = (0.099 + 0.063 * Math.random()) * clip(speed / 1.88, 0.35, 1)
  source.connect(lp).connect(pan).connect(gain).connect(s.field)
  source.start(t)
}
function playNotes(parts, pan = 0) {
  let s = listening
  if (!s.enabled || !s.ready) return
  let ctx = s.ctx,
    t = ctx.currentTime
  s.quietUntil = t + 2.46
  for (let [sec, f, gain, attack, tail, kind = 'sine'] of parts) {
    let os = ctx.createOscillator(),
      g = softGain(ctx),
      p = ctx.createStereoPanner(),
      z = t + sec
    p.pan.value = pan
    os.type = kind
    os.frequency.value = f
    os.connect(g).connect(p).connect(s.field)
    g.gain.setValueAtTime(0.00002, z)
    g.gain.linearRampToValueAtTime(gain, z + attack)
    g.gain.exponentialRampToValueAtTime(0.00002, z + attack + tail)
    os.start(z)
    os.stop(z + attack + tail + 0.073)
  }
}
function streetSound(kind) {
  if (kind === 'skimmer' || kind === 'griddle') stoveSound(listening, kind)
  let notes = []
  if (kind === 'atTable') {
    for (let t of [0.311, 0.793, 1.388, 1.443, 3.614])
      for (let [f, d] of [
        [952, 0.215],
        [1755, 0.096],
        [2121, 0.125],
      ]) {
        notes.push([t, f * (t < 1 ? 0.773 : 1), t === 1.388 ? 0.017 : 0.008, 0.0018, d])
      }
  } else if (kind === 'skimmer')
    notes = [
      [0.072, 782, 0.018, 0.0008, 0.114],
      [0.154, 1343, 0.011, 0.001, 0.153],
      [2.403, 863, 0.015, 0.001, 0.266],
    ]
  else if (kind === 'griddle')
    notes = [
      [0.086, 787, 0.019, 0.001, 0.114],
      [0.106, 1748, 0.014, 0.001, 0.243],
      [0.816, 561, 0.014, 0.001, 0.182],
    ]
  else if (kind === 'clockwork') notes = clockworkNotes()
  else if (kind === 'dial') {
    tuneRadio(listening)
    for (const [j, key] of [67, 71, 74, 76, 74, 71].entries())
      notes.push([1.28 + 0.221 * j, 440 * 2 ** ((key - 69) / 12), 0.023, 0.044, 0.466, 'triangle'])
  } else if (kind === 'abacus') {
    for (let j = 0; j < 8; j++)
      notes.push([0.061 * j + 0.11 * Math.floor(j / 3), 657 + j * 36, 0.064, 0.0015, 0.068, 'triangle'])
  } else if (kind === 'arrival') {
    for (const [f, p, d] of [
      [828, 0.072, 1.307],
      [834, 0.035, 1.279],
      [1703, 0.019, 0.773],
      [2562, 0.015, 0.69],
      [3340, 0.016, 0.348],
    ]) {
      notes.push([0, f, p, 0.002, d], [0.063, f * 1.0007, p * 0.096, 0.001, d * 0.78])
    }
  } else if (kind === 'switch') {
    notes.push([0, 521, 0.03, 0.002, 0.068, 'triangle'], [0.088, 296, 0.044, 0.001, 0.093, 'triangle'])
  } else if (kind === 'motor') {
    for (let h of [49.7, 99.8, 149.7]) notes.push([0, h, 0.031, 0.357, 2.5])
  } else if (kind === 'funny') {
    for (const [i, f] of [932.33, 784, 587.33, 659.255, 932.33].entries())
      notes.push([i * 0.108, f, 0.022, 0.008, 0.321])
  } else if (kind === 'bicycle') {
    for (let [at, a] of [
      [0, 1],
      [0.188, 0.69],
    ])
      for (let [freq, p, dec] of [
        [957, 0.015, 0.719],
        [2168, 0.087, 0.998],
        [2182, 0.044, 0.993],
        [3389, 0.021, 0.58],
        [5216, 0.018, 0.34],
      ]) {
        notes.push([at, freq, p * a, 0.003, dec])
      }
  } else if (kind === 'bell') {
    for (let [freq, p, dec] of [
      [147, 0.104, 4.58],
      [293.66, 0.141, 5.439],
      [348, 0.047, 3.456],
      [441, 0.053, 3.36],
      [586, 0.073, 2.11],
      [788, 0.049, 1.83],
      [1172, 0.031, 1.62],
    ]) {
      for (let j of [0, 0.163]) notes.push([j, freq + (j ? 0.51 : 0), p * (j ? 0.286 : 1), 0.0051, dec])
    }
  } else if (kind === 'telephone') {
    for (let at of [0, 0.199, 0.387])
      for (let [f, g] of [
        [702, 0.024],
        [1071, 0.023],
        [1456, 0.032],
        [2167, 0.019],
        [2918, 0.017],
      ]) {
        notes.push([at, f, g, 0.007, 0.644])
      }
    for (let t of [1.35, 1.53]) notes.push([t, 452, 0.06, 0.007, 0.192])
  } else if (kind === 'tea') {
    for (let t of [0, 0.292])
      for (let [f, g] of [
        [986, 0.036],
        [1831, 0.041],
        [2755, 0.044],
        [4347, 0.018],
      ])
        notes.push([t, f * (t ? 0.862 : 1), g, 0.002, 0.652])
  } else if (kind === 'post') {
    for (let d of [0, 0.063])
      for (let [f, p] of [
        [146, 0.101],
        [481, 0.043],
        [681, 0.041],
        [219, 0.069],
      ])
        notes.push([d, f, p, 0.002, 0.188, 'triangle'])
  }
  playNotes(notes, 0.092)
}
document.addEventListener('visibilitychange', () => {
  if (listening.ctx && listening.ready) {
    if (document.hidden) listening.ctx.suspend().catch(() => {})
    else if (listening.enabled)
      listening.ctx
        .resume()
        .then(() => setSound(0, true))
        .catch(() => {})
  }
})

export { footfall, listening, setSound, softGain, streetSound, withSound }
