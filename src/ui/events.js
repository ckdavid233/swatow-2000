import { drawState, hudState, playClock, pointerState } from '../runtime/state.js'
import { chapterNames, haltJourney, itinerary, navigate } from '../gameplay/navigation.js'
import { animateWeather, chooseWeather, enter, grabPhoto, hideUI, showPanel, uiAction } from './panel.js'
import { inspection, inspectionUI, leaveSteps, stepTime } from './layers.js'
import { abortReason } from '../render/device.js'
import { chooseOrientation, doorways, place } from '../camera/views.js'
import { respond } from '../gameplay/interaction.js'
import { skyPicks, updateMap } from './destinations.js'
import { setSound } from '../sound/mixer.js'
import { draw, fit } from '../render/pipeline.js'
import { aimBy, centreWalk, installSight, lockSight, mouseHeld, unlockSight } from '../gameplay/mouse.js'
import { sitting as seat, leaveTable } from '../gameplay/dining.js'
import { clip } from '../shared/math.js'
import { $, viewport } from './dom.js'
import { config } from '../runtime/options.js'
import { hand, keyBank, player, trail } from '../gameplay/walker.js'
import { coarse, toast } from './feedback.js'
import { pointOnScreen } from '../render/picking.js'
import { tapGround } from './walk-target.js'
import { groundLevel, resetWalker } from '../gameplay/motion.js'
import { activePanel } from './drawer.js'
import { proximal, touchObject } from './nearby.js'

let lastT = 0,
  hudAt = 0,
  fpsAt = 0,
  tally = 0,
  modeName = ''
let resizeTick = 0,
  lastShow = -6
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
function desktopPress(e) {
  if (e.pointerType !== 'mouse') return false
  e.preventDefault()
  if (mouseHeld()) {
    if (e.button === 0 && pointerState.hovering) touchObject()
    else if (e.button === 1) centreWalk()
    else if (e.button === 2) {
      player.fov = player.fov < 46 ? 60 : 34
    }
  } else if (e.button === 0) {
    if (!playClock.live) enter(true)
    if (activePanel) showPanel('')
    lockSight()
  }
  return true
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
  installSight(hideUI)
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

export { initializeHands, loop, updateHUD }
