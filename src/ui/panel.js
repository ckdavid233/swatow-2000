import { drawState, hudState, playClock, pointerState, sceneAssets, walkPrefs } from '../runtime/state.js'
import { $, $$, clip, config, lerp, viewport } from '../render/device.js'
import { doorways } from '../camera/views.js'
import { beginTour, haltJourney, player, trail } from '../gameplay/navigation.js'
import { lockSight, stopMotion, unlockSight } from '../gameplay/mouse.js'
import { districtSpawn } from '../gameplay/collision.js'
import {
  area,
  initMap,
  nearestDestination,
  nextPlace,
  otherView,
  planTrip,
  setDestination,
  skyPicks,
  updateMap,
} from './destinations.js'
import { listening, setSound, withSound } from '../sound/mixer.js'
import {
  inspection,
  inspectionUI,
  leaveSteps,
  localStudy,
  prepareInspection,
  steps,
  two,
  writeStageMode,
} from './layers.js'
import { fit, getWeather } from '../render/pipeline.js'
import { initializeHands, touchObject } from './events.js'
import { testing } from '../runtime/main.js'

const glyphs = {
  right: 'M3 12h17M14 6l6 6-6 6',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  chev: 'M5 9l7 7 7-7',
  close: 'M5 5l14 14M19 5L5 19',
  play: 'M7 4l13 8-13 8Z',
  pause: 'M7 5v14M17 5v14',
  stop: 'M5 5h14v14H5z',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
  weather:
    'M7 15H5a3.7 3.7 0 0 1-.1-7.35 6 6 0 0 1 11.44-1.36A4.41 4.41 0 0 1 18 15h-1M10 12l-2 5m6-5-3 8m6-3-1 3',
  sun: 'M16.8 12a4.8 4.8 0 1 1-9.6 0 4.8 4.8 0 1 1 9.6 0M12 1.7v2.5m0 15.6v2.5M1.7 12h2.5m15.6 0h2.5M4.5 4.5l1.8 1.8m11.4 11.4 1.8 1.8m0-15-1.8 1.8M6.3 17.7l-1.8 1.8',
  moon: 'M20.9 14a9.1 9.1 0 0 1-11-11A9.08 9.08 0 1 0 20.9 14ZM17 3v6m-3-3h6',
  layers: 'M2 7.2 12 2l10 5.2-10 5.2zm0 5 10 5.1 10-5.1M2 17.1l10 5.1 10-5.1',
  vol: 'M3 9v6h4l5 4V5L7 9H3zm13-1q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9v6h4l5 4V5L7 9H3zm13 0 6 6m0-6-6 6',
  camera:
    'M3 7h4L9 4h6l2 3h4q1 0 1 2v10q0 1-1 1H3q-1 0-1-1V8q0-1 1-1zm13 6a4 4 0 1 0-8 0 4 4 0 1 0 8 0M18 9h.3',
  adjust: 'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h3m4 0h11M7 4h4v4H7zm7 6h4v4h-4zm-8 6h4v4H6z',
  full: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  focus: 'M2 12s4-7.5 10-7.5S22 12 22 12s-4 7.5-10 7.5S2 12 2 12M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0M4 3l16 18',
  show: 'M2 12s4-7.5 10-7.5S22 12 22 12s-4 7.5-10 7.5S2 12 2 12M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  walk: 'M8 21l2-5 3-2m4 7-2-6-4-2 1-6m-7 5 2-4 5-1 4 5h4m-5.5-8a1.6 1.6 0 1 0-3.2 0 1.6 1.6 0 0 0 3.2 0',
  home: 'M3 10.5 12 3l9 7.5m-16-1V21h5v-7h4v7h5V9.5',
  lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zm1 0V7a5 5 0 0 1 10 0v3m-5 4v3',
  unlock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zm1 0V7a5 5 0 0 1 10 0m-5 7v3',
}
const symbol = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
  (['stop', 'play'].includes(k) ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
  (k === 'pause' ? 3 : 1.65) +
  '"><path d="' +
  (glyphs[k] || glyphs.next) +
  '"/></svg>'
const svg = (k) => '<i data-icon="' + k + '">' + symbol(k) + '</i>'
let activePanel = '',
  timerText = 0,
  storyTimer = 0,
  hintTimer = 0,
  zoomGoal = 0,
  orientationHold = 0
let panelAllowed = ['map', 'light', 'making', 'sound', 'settings', 'about']
let preferredQ = 1,
  enteredAt = -2,
  highDPI = false,
  weatherTarget = 0
const coarse = () => matchMedia('(pointer: coarse)').matches || innerWidth < 695
function toast(s, ms = 2210) {
  if (hudState.suppressed) return
  let n = $('#toast')
  n.textContent = s
  n.classList.add('on')
  clearTimeout(timerText)
  timerText = setTimeout(() => n.classList.remove('on'), ms)
}
function storyNote(text, duration = 3490) {
  if (!text) return
  let n = $('#letterbox')
  n.textContent = text
  n.classList.add('on')
  clearTimeout(storyTimer)
  storyTimer = setTimeout(() => n.classList.remove('on'), duration)
}
function shortcutHint(text, delay = 5200) {
  let h = $('#hint')
  h.textContent = text
  h.classList.add('on')
  clearTimeout(hintTimer)
  hintTimer = setTimeout(() => h.classList.remove('on'), delay)
}
function iris(name = 'dip') {
  let el = $('#iris')
  el.className = ''
  void el.offsetHeight
  el.classList.add(name)
}
function warp(pose, dip = true) {
  if (innerWidth / innerHeight < 0.803 && (pose === 440 || pose === 450)) pose = pose === 440 ? 460 : 461
  let p = Array.isArray(pose) ? pose : doorways[pose]
  if (!p) return
  haltJourney(true)
  stopMotion()
  $('#letterbox').classList.remove('on')
  clearTimeout(storyTimer)
  $('#hint').classList.remove('on')
  pointerState.hovering = null
  $('#action').hidden = true
  districtSpawn(p, !Array.isArray(pose) && pose >= 370 && pose <= 399)
  if (dip) iris()
  updateMap(true)
}
function enter(withTip = true) {
  if (!playClock.live) {
    playClock.live = true
    enteredAt = playClock.simTime
    $('#hud').classList.remove('welcome')
    $('#entry').inert = true
    $('#tools').inert = false
    $('#extra').inert = false
    if (withTip)
      shortcutHint(
        coarse() ? '左侧行走　·　右侧滑动环顾' : 'WASD 行走　·　移动鼠标环顾　·　E 互动　·　Esc 释放鼠标',
      )
    updateMap(true)
  }
  withSound()
}
function hideUI(hide = !hudState.suppressed) {
  hudState.suppressed = hide
  $('#hud').hidden = hide
  $('#reveal').hidden = !hide
  $('#reveal').classList.remove('on')
  if (hide && activePanel) showPanel('')
  if (!hide) updateMap(true)
}
function showPanel(name) {
  if (name && hudState.suppressed) hideUI(false)
  activePanel = name || ''
  if (name) {
    unlockSight()
    $('#hint').classList.remove('on')
    $('#letterbox').classList.remove('on')
    if (trail.story || trail.path.length) haltJourney(true)
  }
  let el = $('#panel')
  $('#hud').classList.toggle('inPanel', !!activePanel)
  if (activePanel === 'making' && inspection.index < 0) writeStageMode(0)
  for (let b of $$('#tray button')) b.classList.toggle('selected', b.dataset.do === name)
  el.hidden = !name
  for (let n of $$('[data-section]')) n.hidden = n.dataset.section !== name
  if (name === 'map') setDestination(nearestDestination())
  if (name === 'making' || inspection.index >= 0) inspectionUI()
  el.scrollTop = 0
  if (!name && playClock.live) viewport.focus({ preventScroll: true })
}
const knobs = []
function slider(where, label, get, set, min, max, step, fmt = (x) => Math.round(x * 100) + '%') {
  let e = document.createElement('label')
  e.className = 'knob'
  e.innerHTML =
    '<span>' +
    label +
    '<output></output></span><input aria-label="' +
    label +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '">'
  $(where).appendChild(e)
  let box = e.querySelector('input'),
    o = e.querySelector('output')
  const notify = () => {
    let n = get()
    box.value = clip(n, min, max)
    o.textContent = fmt(n)
    box.style.setProperty('--progress', (100 * (box.value - min)) / (max - min) + '%')
  }
  box.addEventListener('input', () => {
    if (skyEase && where === '#weatherKnobs') {
      skyEase = null
      config.moon = config.weather === 4 ? 1 : 0
      config.rainOverride = config.weather === 4 ? 0 : null
      drawState.shadowDirty = true
    }
    set(+box.value)
    notify()
  })
  box.addEventListener('change', () => box.blur())
  notify()
  knobs.push(notify)
}
const switches = []
function toggle(text, get, set) {
  let b = document.createElement('button')
  b.innerHTML = '<span>' + text + '</span><i></i>'
  $('#switches').appendChild(b)
  let update = () => {
    b.classList.toggle('selected', !!get())
    b.setAttribute('aria-pressed', String(!!get()))
  }
  b.onclick = () => {
    set(!get())
    update()
  }
  switches.push(update)
  update()
}
function applyWeather(i, reset = true) {
  skyEase = null
  config.weather = i
  if (reset)
    Object.assign(config, {
      manualSun: null,
      azimuth: null,
      rainOverride: i === 4 ? 0 : null,
      moon: i === 4 ? 1 : 0,
      changeSky: 0,
      exposure: 1,
      wet: 1,
      rain: 1,
      wind: 1,
      lights: 1,
      bloom: 1,
    })
  drawState.shadowDirty = true
  drawState.dirty = true
  syncAll()
}
function syncAll() {
  knobs.forEach((f) => f())
  switches.forEach((f) => f())
  for (let q of $$('[data-q]')) q.classList.toggle('selected', Number(q.dataset.q) === drawState.vidQuality)
  for (let q of $$('[data-sky]')) q.classList.toggle('selected', Number(q.dataset.sky) === config.weather)
  const glyph = config.weather < 2 ? 'sun' : config.weather === 4 ? 'moon' : 'weather'
  $('#weatherBadge').innerHTML = svg(glyph) + '<span>' + skyPicks[config.weather][0] + '</span>'
  const key = listening.enabled ? 'vol' : 'mute'
  $('[data-do=mute]').innerHTML = svg(key)
  $('[data-do=mute]').title = listening.enabled ? '静音' : '恢复声音'
  $('#tray [data-do=sound] i').innerHTML = symbol(key)
  $('#locator').hidden = !hudState.showMap
  $('#fps').hidden = !hudState.showStats
}
function onTour(on) {
  $('#tourState').hidden = !on
  $('#hint').classList.remove('on')
  let b = $('#tray [data-do=tour]')
  b.innerHTML = svg(on ? 'stop' : 'play') + '<span>' + (on ? '自己走' : '跟着走') + '</span>'
  if (!on) {
    $('#letterbox').classList.remove('on')
    clearTimeout(storyTimer)
  }
}
function makeControls() {
  $('#skypicks').innerHTML = skyPicks
    .map(
      ([name, c], i) =>
        '<button data-sky="' +
        i +
        '"><i style="background:linear-gradient(' +
        c +
        ')"></i>' +
        name +
        '</button>',
    )
    .join('')
  slider(
    '#weatherKnobs',
    '太阳高度',
    () => config.manualSun ?? getWeather()[0],
    (v) => {
      config.manualSun = v
      drawState.dirty = drawState.shadowDirty = true
    },
    0,
    82,
    1,
    (v) => Math.round(v) + '°',
  )
  slider(
    '#weatherKnobs',
    '来光方向',
    () => config.azimuth ?? getWeather()[1],
    (v) => {
      config.azimuth = v
      drawState.dirty = drawState.shadowDirty = true
    },
    0,
    360,
    1,
    (v) => Math.round(v) + '°',
  )
  slider(
    '#weatherKnobs',
    '街灯与店灯',
    () => config.lights,
    (v) => (config.lights = v),
    0,
    1.88,
    0.02,
  )
  slider(
    '#weatherKnobs',
    '地面湿度',
    () => config.wet * getWeather()[8],
    (v) => {
      config.wet = v / getWeather()[8]
    },
    0,
    1.08,
    0.01,
  )
  slider(
    '#weatherKnobs',
    '雨量',
    () => config.rainOverride ?? getWeather()[9] * config.rain,
    (v) => {
      config.rainOverride = v
      if (v > 0.22 && config.wet * getWeather()[8] < 0.44) config.wet = 0.49 / getWeather()[8]
      syncAll()
    },
    0,
    1.36,
    0.01,
  )
  slider(
    '#weatherKnobs',
    '榕树风力',
    () => config.wind,
    (v) => (config.wind = v),
    0,
    2.8,
    0.05,
  )
  slider(
    '#weatherKnobs',
    '曝光补偿',
    () => Math.log2(config.exposure),
    (v) => (config.exposure = 2 ** v),
    -1.6,
    1.6,
    0.05,
    (x) => (x > 0 ? '+' : '') + x.toFixed(2) + ' EV',
  )
  slider(
    '#soundKnobs',
    '背景音乐',
    () => listening.volume,
    (v) => {
      listening.volume = v
      if (v > 0) listening.enabled = true
      withSound()
      setSound(0, true)
      syncAll()
    },
    0,
    1,
    0.01,
  )
  slider(
    '#soundKnobs',
    '街声与动作声',
    () => listening.environment,
    (v) => {
      listening.environment = v
      if (v > 0) listening.enabled = true
      withSound()
      setSound(0, true)
      syncAll()
    },
    0,
    1,
    0.01,
  )
  slider(
    '#settingKnobs',
    '转向灵敏度',
    () => walkPrefs.mouseSensitivity / 0.00217,
    (v) => (walkPrefs.mouseSensitivity = 0.00217 * v),
    0.36,
    2.34,
    0.02,
  )
  slider(
    '#settingKnobs',
    '行走速度',
    () => player.pace,
    (v) => (player.pace = v),
    0.5,
    1.75,
    0.05,
    (x) => x.toFixed(2) + '×',
  )
  toggle(
    '步行时的轻微起伏',
    () => walkPrefs.headBob,
    (v) => (walkPrefs.headBob = v),
  )
  toggle(
    '右上角小地图',
    () => hudState.showMap,
    (v) => {
      hudState.showMap = v
      $('#locator').hidden = !v
      updateMap(true)
    },
  )
  toggle(
    '实时帧率与分辨率',
    () => hudState.showStats,
    (v) => {
      hudState.showStats = v
      $('#fps').hidden = !v
    },
  )
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    toast('这个窗口暂不支持全屏。')
  }
}

function photo() {
  if (hudState.wantPhoto > 0) return
  hudState.wantPhoto = 2
}
async function grabPhoto() {
  const b = await new Promise((resolve) => viewport.toBlob(resolve, 'image/png'))
  if (!b) {
    toast('没有取得这一帧，请再试一次。')
    return
  }
  let a = document.createElement('a'),
    u = URL.createObjectURL(b),
    d = new Date()
  a.href = u
  a.download =
    '汕头小公园·' + area + '-' + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds()) + '.png'
  a.click()
  setTimeout(() => URL.revokeObjectURL(u), 60000)
  iris('flash')
  toast('已保存无界面照片　' + drawState.screenWidth + ' × ' + drawState.screenHeight)
}
function uiAction(cmd) {
  if (cmd !== 'enter' && !playClock.live) enter(false)
  if (panelAllowed.includes(cmd)) {
    showPanel(activePanel === cmd ? '' : cmd)
    return
  }
  let k = inspection.index
  switch (cmd) {
    case 'enter':
      enter(true)
      if (!coarse()) lockSight()
      break
    case 'close':
      showPanel('')
      break
    case 'localStudy':
      localStudy()
      break
    case 'altDoor':
      setDestination(nextPlace, !otherView)
      break
    case 'location':
      planTrip(nextPlace, false)
      break
    case 'walkTo':
      planTrip(nextPlace, true)
      break
    case 'home':
      leaveSteps(false)
      haltJourney(true)
      showPanel('')
      warp(0)
      toast('回到小公园')
      break
    case 'full':
      fullscreen()
      break
    case 'hide':
      hideUI()
      break
    case 'photo':
      photo()
      break
    case 'mute':
      listening.enabled = !listening.enabled
      if (listening.enabled) withSound()
      setSound(0, true)
      syncAll()
      break
    case 'resetLight':
      applyWeather(config.weather)
      break
    case 'tour':
      if (trail.story) {
        haltJourney(true)
        return
      }
      if (k >= 0) leaveSteps(true)
      unlockSight()
      showPanel('')
      beginTour()
      iris()
      break
    case 'prev':
      if (k > 0) writeStageMode(k - 1)
      break
    case 'next':
      if (k >= 0) writeStageMode(k + 1)
      break
    case 'endStage':
      leaveSteps(true)
      showPanel('')
      break
    case 'lock':
      inspection.lock = !inspection.lock
      inspectionUI()
      break
    case 'autoBuild':
      if (k === steps.length - 1 && !inspection.auto) writeStageMode(0)
      inspection.auto = !inspection.auto
      inspection.pending = playClock.simTime + 2.62
      inspectionUI()
      break
    case 'interact':
      touchObject()
      break
  }
}
function prepareControls() {
  if (testing) return
  let ui = $('#hud')
  ui.classList.add('welcome')
  ui.hidden = false
  $('#entry').inert = false
  $('#tools').inert = true
  $('#extra').inert = true
  $('#reveal').innerHTML = svg('show')
  for (let i of $$('i[data-icon]')) i.innerHTML = symbol(i.dataset.icon)
  $('#engineCount').textContent =
    '此版本包含 ' +
    (sceneAssets.world.elements / 3).toLocaleString('zh-CN') +
    ' 个三角面、' +
    sceneAssets.world.materials.length +
    ' 组材质参数和 ' +
    sceneAssets.world.bulbs.length +
    ' 处灯光。'
  makeControls()
  prepareInspection()
  initMap()
  syncAll()
  updateMap(true)
  ui.addEventListener('click', (e) => {
    let b = e.target.closest('button')
    if (!b) return
    let q = b.dataset
    if (q.do) uiAction(q.do)
    else if (q.place !== undefined) setDestination(+q.place)
    else if (q.stage !== undefined) writeStageMode(+q.stage)
    else if (q.sky !== undefined) chooseWeather(+q.sky)
    else if (q.q !== undefined) {
      drawState.vidQuality = +q.q
      fit()
      syncAll()
    }
  })
  $('#reveal').addEventListener('click', () => hideUI(false))
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    walkPrefs.headBob = false
    syncAll()
  }
  initializeHands()
}

// A short sun-and-cloud dissolve for manual weather changes. Sun azimuth
// follows the shorter arc; precipitation is driven independently of street wetness.
let skyEase = null
function visualWeather() {
  let v = getWeather().slice(0)
  v[0] = config.manualSun ?? v[0]
  v[1] = config.azimuth ?? v[1]
  v[9] = config.rainOverride ?? v[9] * config.rain
  v[8] *= config.wet
  v[7] *= config.lights
  v[11] *= config.exposure
  return v
}
function chooseWeather(id) {
  if (id === config.weather) {
    applyWeather(id)
    return
  }
  let from = visualWeather(),
    moon = config.moon || 0
  applyWeather(id)
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || inspection.index >= 0) return
  let dest = visualWeather(),
    until = config.moon || 0
  config.rainOverride = null
  skyEase = { from, dest, moon, until, t: playClock.simTime, pitch: playClock.simTime, frame: from }
  config.moon = moon
  drawState.dirty = true
}
function animateWeather() {
  let t = skyEase
  if (!t) return
  let a = clip((playClock.simTime - t.t) / 1.72)
  if (a >= 1) {
    config.moon = t.until
    skyEase = null
    config.rainOverride = config.weather === 4 ? 0 : null
    drawState.shadowDirty = true
    syncAll()
    return
  }
  let r = a * a * (3 - 2 * a)
  config.moon = lerp(t.moon, t.until, r)
  t.frame = t.from.map((p, i) => {
    if (i === 1) return p + (((t.dest[i] - p + 540) % 360) - 180) * r
    if (Array.isArray(p)) return p.map((v, k) => lerp(v, t.dest[i][k], r))
    if (i === 9) {
      let x = clip(a / 0.87)
      return lerp(p, t.dest[i], x * x * (3 - 2 * x))
    }
    if (i === 8) {
      let x = clip((a - 0.137) / 0.863)
      return lerp(p, t.dest[i], x * x * (3 - 2 * x))
    }
    return lerp(p, t.dest[i], r)
  })
  if (playClock.simTime - t.pitch > 0.071) {
    drawState.shadowDirty = true
    t.pitch = playClock.simTime
    if (activePanel === 'light') knobs.slice(0, 5).forEach((f) => f())
  }
}

export {
  activePanel,
  animateWeather,
  applyWeather,
  chooseWeather,
  coarse,
  enter,
  grabPhoto,
  hideUI,
  iris,
  onTour,
  prepareControls,
  shortcutHint,
  showPanel,
  skyEase,
  storyNote,
  storyTimer,
  svg,
  syncAll,
  toast,
  uiAction,
  warp,
}
