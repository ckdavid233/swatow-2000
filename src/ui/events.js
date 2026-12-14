import { housePoint } from '../shared/geography.js'
import { drawState, hudState, playClock, pointerState, sceneAssets } from '../runtime/state.js'
import {
  chapterNames,
  groundLevel,
  haltJourney,
  hand,
  itinerary,
  keyBank,
  navigate,
  player,
  pointOnScreen,
  resetWalker,
  tapGround,
  trail,
} from '../gameplay/navigation.js'
import {
  activePanel,
  animateWeather,
  applyWeather,
  chooseWeather,
  coarse,
  enter,
  grabPhoto,
  hideUI,
  showPanel,
  storyNote,
  toast,
  uiAction,
  warp,
} from './panel.js'
import { inspection, inspectionUI, leaveSteps, stepTime } from './layers.js'
import { $, abortReason, clip, config, viewport } from '../render/device.js'
import { chooseOrientation, doorways, eye, place } from '../camera/views.js'
import { objectLabel, respond, startInteraction } from '../gameplay/interaction.js'
import { skyPicks, updateMap } from './destinations.js'
import { setSound } from '../sound/mixer.js'
import { draw, fit } from '../render/pipeline.js'
import {
  aimBy,
  centreWalk,
  desktopPress,
  installSight,
  lockSight,
  mouseHeld,
  unlockSight,
} from '../gameplay/mouse.js'
import { fromHall, STAIR, LIFT, TOY } from '../shared/department.js'
import { inCar } from '../gameplay/department.js'
import { sitting as seat, leaveTable } from '../gameplay/dining.js'
import { foodPoint, AIXI, SHANG } from '../shared/food-streets.js'

let lastT = 0,
  hudAt = 0,
  fpsAt = 0,
  tally = 0,
  modeName = ''
let resizeTick = 0,
  lastShow = -6,
  animationLock = 0,
  stepsTurn = 0
const strollKeys = [
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
  'KeyZ',
  'KeyX',
  'KeyC',
]
const commands = {
  KeyM: 'map',
  KeyB: 'making',
  KeyT: 'localStudy',
  KeyL: 'light',
  KeyV: 'sound',
  KeyI: 'settings',
  KeyJ: 'tour',
  KeyP: 'photo',
  KeyF: 'full',
  KeyH: 'hide',
  KeyR: 'home',
  KeyE: 'interact',
  BracketLeft: 'prev',
  BracketRight: 'next',
}
let objects = []
const cabPrompt = { name: '选楼层', code: 'lift' }
function actionObjects() {
  objects.length = 0
  let p = (name, code, x, y, z, w, caption = '', room = false, face = 0.852) =>
    objects.push({ name, code, x, y, z, w, caption, room, face })
  let home = (name, code, x, y, z, w, caption = '', face = 0.852) =>
    p(name, code, ...housePoint(x, y, z), w, caption, true, face)
  p(
    '提起面捞',
    'skimmer',
    ...foodPoint('aixi', -1.561, 1.243, -1.221),
    3.07,
    '“干面一碗，汤另上。”',
    false,
    0.728,
  )
  p(
    '坐下，挑一箸干面',
    'tasteNoodles',
    ...foodPoint('aixi', ...AIXI.table),
    2.023,
    '阿妈把碗里的肉片，一片一片夹给我。',
    false,
    0.807,
  )
  p(
    '给无米粿翻面',
    'griddle',
    ...foodPoint('shangping', 0.572, 1.138, -0.521),
    3.147,
    '“再煎一下，边仔脆脆的。”',
    false,
    0.746,
  )
  p(
    '坐下，夹一只粿蘸辣酱',
    'tasteCake',
    ...foodPoint('shangping', ...SHANG.table),
    1.997,
    '刚起锅，趁热食。',
    false,
    0.813,
  )
  for (let n of [0, 1]) {
    p(
      '按下电梯钮',
      'lift',
      ...fromHall(LIFT.x + 1.103, 1.411 + n * 4.36, LIFT.front + 0.262),
      4.42,
      '',
      false,
      0.708,
    )
    p('按下电梯钮', 'lift', ...fromHall(LIFT.x, 1.654 + n * 4.36, LIFT.front + 0.12), 4.762, '', false, 0.734)
  }
  p(
    '给小巴上发条',
    'clockwork',
    ...fromHall(TOY.x, 5.671, TOY.z),
    3.43,
    '一圈又一圈。车走得真慢，那时候也不着急。',
    false,
    0.721,
  )
  p('转动调频旋钮', 'dial', ...fromHall(-2.746, 1.333, -7.499), 2.966, '', false, 0.741)
  p('拨一拨算盘', 'abacus', ...fromHall(0.781, 1.189, -13.717), 2.024, '', false, 0.831)
  p(
    '凑近哈哈镜',
    'funny',
    ...fromHall(STAIR.x, STAIR.mirrorY, STAIR.mirrorZ),
    3.776,
    '“阿妈，快来照。腿变到这么长！”',
    false,
    0.717,
  )
  p('拿起听筒', 'telephone', -21.326, 1.646, -23.716, 2.851, '“阿妈，落雨了。我就转去。”')
  p('听听理发剪', 'cut', -39.484, 1.448, -28.045, 3.982, '“剪短一点，开学就不用再剪了。”', false, 0.808)
  p('踩一踩缝纫机', 'sew', -35.73, 1.048, -26.929, 3.181, '阿妈说，袖子长一点没事。')
  p('看看鞋盒', 'shoes', -30.033, 1.061, -27.957, 3.379, '三十四码。后跟，还能塞进一根手指。')
  p('读灯谜会的告示', 'flyer', -31.179, 1.683, -21.152, 2.723, '农历八月十五日晚，亭脚猜灯谜。')
  p('掀开蒸笼', 'steam', 132.481, 1.568, 34.616, 3.549, '', false, 0.803)
  p('轻叩碗边', 'tea', 9.263, 1.026, -80.627, 2.438, '碗仔在内，入来坐。')
  p('夹一双箸', 'tea', 6.546, 1.462, -80.524, 1.97, '慢慢食，唔使急。')
  p('给家书盖邮戳', 'post', 15.981, 1.604, 254.331, 3.944, '', false, 0.819)
  p('翻起三轮车座垫', 'buggy', -29.698, 0.704, -19.267, 2.712)
  p(
    '看一眼明信片',
    'letter',
    16.203,
    1.589,
    254.291,
    1.459,
    '阿妈，十五我转厝。碗箸，多摆一副。',
    false,
    0.988,
  )
  home('打开电视', 'television', 2.028, 5.606, -4.338, 3.319, '', 0.82)
  home('读一读家书', 'letter', 0.112, 5.475, -1.539, 2.872, '阿妈，十五我转厝。碗箸，多摆一副。', 0.826)
  home('翻看日历', 'day', 2.53, 6.276, -2.464, 2.6, '九月十二日。八月十五，中秋。')
  home('回到街上', 'street', 1.262, 5.927, -8.49, 2.916, '', 0.796)
  home('听一声杯响', 'tea', -0.934, 5.291, -4.549, 1.723, '茶还温着。')
  p('上楼吃团圆饭', 'supper', 24.331, 1.882, -2.048, 3.64, '', false, 0.942)
  for (let [x, z, w, h, a, k] of sceneAssets.world.boxes)
    if (k === 501 || (k === 502 && h < 0.3))
      p(
        '拨一下车铃',
        'bicycle',
        x + 0.259 * Math.cos(a),
        1.076,
        z - 0.259 * Math.sin(a),
        2.064,
        '',
        false,
        0.933,
      )
}

function proximal() {
  if (!playClock.live || hudState.suppressed || trail.story || activePanel || inspection.index >= 0) {
    pointerState.hovering = null
    $('#action').hidden = true
    return
  }
  let x = eye.x,
    z = eye.z,
    y = eye.y
  let ux = Math.sin(eye.yaw) * Math.cos(eye.pitch),
    uy = Math.sin(eye.pitch),
    uz = -Math.cos(eye.yaw) * Math.cos(eye.pitch)
  let item = null,
    score = 0.694
  for (let a of objects) {
    let dx = a.x - x,
      dz = a.z - z,
      dy = a.y - y,
      d = Math.hypot(dx, dz, dy)
    if (d > a.w || !!a.room !== player.room) continue
    let k = (dx * ux + dy * uy + dz * uz) / (d + 0.001)
    if (k > score && k > (a.face || 0.768)) {
      score = k
      item = a
    }
  }
  if (seat.code) item = objects.find((a) => a.code === seat.code)
  if (inCar(player)) item = cabPrompt
  if (item?.code === 'lift' && item !== cabPrompt && Math.abs(item.y - eye.y) > 2.5) item = null
  if (pointerState.hovering !== item) {
    pointerState.hovering = item
    $('#action').hidden = !item
    if (item) {
      $('#hint').classList.remove('on')
      $('#action span').textContent = objectLabel(item)
    }
  }
}
function touchObject() {
  if (pointerState.hovering) {
    let a = pointerState.hovering
    if (a.code === 'supper' || a.code === 'street') {
      leaveSteps(false)
      if (a.code === 'supper') {
        warp(397)
        applyWeather(4)
        storyNote('十五了，碗箸多摆了一副。')
      } else {
        warp(8)
        storyNote('回到骑楼下。')
      }
      pointerState.hovering = null
      $('#action').hidden = true
      return
    }
    if (startInteraction(a.code, true, a) && a.caption) storyNote(a.caption, 3070)
  } else if (playClock.live) toast('走近物件再按 E。试试邮戳、蒸笼或公用电话。')
}
function updateHUD(dt) {
  if (playClock.simTime - hudAt < 0.045) return
  hudAt = playClock.simTime
  updateMap()
  setSound()
  proximal()
  if (hudState.suppressed) {
    if (playClock.simTime - lastShow > 1.86) $('#reveal').classList.remove('on')
    return
  }
  let dest = trail.target
  let q = dest && !trail.story ? pointOnScreen([dest[0], groundLevel(...dest) + 0.045, dest[1]]) : null
  $('#target').classList.toggle('on', !!q)
  if (q) {
    $('#target').style.left = q[0] + 'px'
    $('#target').style.top = q[1] + 'px'
  }
  if (trail.story) {
    let i = trail.chapter
    let ch = itinerary[i]?.ch ?? 0,
      label = '一二三四五六'[ch] + '　' + chapterNames[ch]
    if (label !== modeName) {
      $('#tourWords').textContent = label
      modeName = label
    }
    $('#tourLine').style.width = (100 * (i + 1)) / itinerary.length + '%'
  }
}
function loop(t) {
  if (abortReason || !playClock.running) return
  requestAnimationFrame(loop)
  if (document.hidden) {
    lastT = 0
    return
  }
  let raw = lastT ? (t - lastT) / 1000 : 0
  lastT = t
  let dt = clip(raw, 0.0001, 0.0736)
  playClock.appTime += dt
  playClock.simTime += dt
  if (playClock.live) {
    if (hudState.tourFrame) hudState.tourFrame = false
    stepTime()
    animateWeather()
    navigate(dt)
    respond(dt)
  }
  if (resizeTick > 0 && --resizeTick === 0) {
    chooseOrientation()
    if (!playClock.live) {
      place(doorways[0])
      resetWalker()
    }
    fit()
    updateMap(true)
    $('#joypad').hidden = !coarse()
  }
  draw()
  if (hudState.wantPhoto > 0 && --hudState.wantPhoto === 0) grabPhoto()
  updateHUD(dt)
  tally++
  if (t - fpsAt >= 850) {
    playClock.fpsNow = Math.round((tally * 1000) / (t - fpsAt))
    tally = 0
    fpsAt = t
    if (hudState.showStats)
      $('#fps').textContent =
        playClock.fpsNow + ' FPS · ' + drawState.screenWidth + ' × ' + drawState.screenHeight
  }
}
function initializeHands() {
  const pad = $('#joypad'),
    el = viewport
  pad.hidden = !coarse()
  actionObjects()
  installSight()
  function joystick(e) {
    let q = pad.getBoundingClientRect(),
      dx = e.clientX - (q.x + q.width / 2),
      dy = e.clientY - (q.y + q.height / 2),
      r = q.width * 0.312
    let norm = Math.max(r, Math.hypot(dx, dy))
    hand.x = dx / norm
    hand.z = -dy / norm
    pad.firstElementChild.style.transform = 'translate(' + hand.x * r + 'px,' + -hand.z * r + 'px)'
    if (Math.hypot(hand.x, hand.z) < 0.043) hand.x = hand.z = 0
  }
  pad.addEventListener('pointerdown', (e) => {
    if (!playClock.live) enter(false)
    hand.walk = e.pointerId
    haltJourney(true)
    pad.setPointerCapture(e.pointerId)
    joystick(e)
    e.preventDefault()
  })
  pad.addEventListener('pointermove', (e) => {
    if (hand.walk === e.pointerId) joystick(e)
  })
  let rest = () => {
    hand.walk = -1
    hand.x = hand.z = 0
    pad.firstElementChild.style.transform = ''
  }
  for (let id of ['pointerup', 'pointercancel', 'lostpointercapture'])
    pad.addEventListener(id, (e) => {
      if (hand.walk === e.pointerId) rest()
    })
  let status = () => {
    if (hudState.suppressed) {
      lastShow = playClock.simTime
      $('#reveal').classList.add('on')
    }
  }
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 2) return
    if (desktopPress(e) || pointerState.pointer) return
    status()
    const waiting = !playClock.live
    if (waiting) enter(false)
    if (inspection.auto) {
      inspection.auto = false
      inspectionUI()
    }
    let skip = !!activePanel && activePanel !== 'making'
    if (skip) showPanel('')
    pointerState.pointer = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      a: e.clientX,
      b: e.clientY,
      moved: false,
      t: performance.now(),
      waiting: waiting || skip,
      button: e.button,
    }
    el.setPointerCapture(e.pointerId)
    el.classList.add('dragging')
    e.preventDefault()
    el.focus({ preventScroll: true })
  })
  el.addEventListener('pointermove', (e) => {
    if (!pointerState.pointer || pointerState.pointer.id !== e.pointerId) return
    let dx = e.clientX - pointerState.pointer.x,
      dy = e.clientY - pointerState.pointer.y
    let mobile = e.pointerType === 'touch',
      dist = Math.hypot(e.clientX - pointerState.pointer.a, e.clientY - pointerState.pointer.b)
    if (!pointerState.pointer.moved && dist < (mobile ? 5.9 : 3.06)) return
    if (!pointerState.pointer.moved) haltJourney(true)
    aimBy(dx, dy, true)
    pointerState.pointer.x = e.clientX
    pointerState.pointer.y = e.clientY
    pointerState.pointer.moved = true
    e.preventDefault()
  })
  el.addEventListener('pointerup', (e) => {
    if (!pointerState.pointer || e.pointerId !== pointerState.pointer.id) return
    let was = pointerState.pointer
    pointerState.pointer = null
    el.classList.remove('dragging')
    if (!was.moved && !was.waiting && performance.now() - was.t < 566 && e.button === 0) {
      if (trail.story) {
        haltJourney(true)
        return
      }
      if (pointerState.hovering) {
        let h = pointOnScreen([pointerState.hovering.x, pointerState.hovering.y, pointerState.hovering.z])
        if (h && Math.hypot(h[0] - e.clientX, h[1] - e.clientY) < Math.min(innerHeight * 0.26, 153)) {
          touchObject()
          return
        }
      }
      tapGround(e.clientX, e.clientY).catch((e) => console.warn(e))
    }
  })
  function reset(e) {
    if (pointerState.pointer?.id === e.pointerId) {
      pointerState.pointer = null
      el.classList.remove('dragging')
    }
  }
  el.addEventListener('pointercancel', reset)
  el.addEventListener('lostpointercapture', reset)
  el.addEventListener('contextmenu', (e) => e.preventDefault())
  window.addEventListener('mousemove', (e) => {
    if (!mouseHeld() && e.clientX > innerWidth - 150 && e.clientY > innerHeight - 130) status()
  })
  el.addEventListener(
    'wheel',
    (e) => {
      if (!playClock.live) enter(false)
      player.fov = clip(player.fov + Math.sign(e.deltaY) * Math.min(4, Math.abs(e.deltaY) * 0.056), 29, 83)
      e.preventDefault()
    },
    { passive: false },
  )
  window.addEventListener('keydown', (e) => {
    let code = e.code
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.target.matches('select,input') && code !== 'Escape') {
      return
    }
    if (code === 'Escape') {
      if (seat.code) leaveTable(playClock.simTime)
      if (mouseHeld()) {
        unlockSight(false)
        return
      }
      if (activePanel) showPanel('')
      else if (hudState.suppressed) hideUI(false)
      else if (inspection.index >= 0) leaveSteps(true)
      else haltJourney(true)
      return
    }
    if (code === 'Tab' && mouseHeld()) {
      e.preventDefault()
      unlockSight(false)
      return
    }
    if (code === 'KeyG' && playClock.live && !activePanel) {
      e.preventDefault()
      if (!e.repeat) centreWalk()
      return
    }
    if (strollKeys.includes(code)) {
      e.preventDefault()
      if (!playClock.live) enter(false)
      if (inspection.auto) {
        inspection.auto = false
        inspectionUI()
      }
      if (!e.repeat) {
        keyBank.add(code)
        pointerState.requestStamp++
        haltJourney(true)
      }
      return
    }
    if (e.repeat) return
    if ((code === 'Space' || code === 'Enter') && !playClock.live) {
      e.preventDefault()
      enter(true)
      if (!coarse()) lockSight()
      return
    }
    if (code === 'Space' && e.target === viewport) {
      e.preventDefault()
      if (inspection.index >= 0) uiAction('autoBuild')
      else if (trail.story) haltJourney(true)
      else if (pointerState.hovering) touchObject()
      return
    }
    if (commands[code]) {
      e.preventDefault()
      uiAction(commands[code])
      return
    }
    if (/^Digit[1-5]$/.test(code)) {
      enter(false)
      chooseWeather(Number(code.at(-1)) - 1)
      toast(skyPicks[config.weather][0])
    }
  })
  window.addEventListener('keyup', (e) => {
    keyBank.delete(e.code)
  })
  window.addEventListener('blur', rest)
  window.addEventListener('resize', () => {
    resizeTick = 2
  })
  document.addEventListener('fullscreenchange', () => {
    resizeTick = 2
  })
}

export { initializeHands, loop, objects, proximal, touchObject, updateHUD }
