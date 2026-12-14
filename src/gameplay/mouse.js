import { $, clip, viewport } from '../render/device.js'
import { haltJourney, hand, keyBank, player, tapGround, trail } from './navigation.js'
import { hudState, playClock, pointerState, walkPrefs } from '../runtime/state.js'
import { activePanel, enter, hideUI, shortcutHint, showPanel } from '../ui/panel.js'
import { inspection, inspectionUI } from '../ui/layers.js'
import { eye } from '../camera/views.js'
import { touchObject } from '../ui/events.js'

// Relative mouse input is deliberately opt-in. Only an explicit user gesture
// enters this state. Dismissing an overlay, returning to the tab and a scripted
// camera cut never take possession of the cursor.
const sight = {
  pending: false,
  enabled: false,
  leaveForPanel: false,
  lostAt: -5000,
  at: 0,
  failed: false,
  engaged: false,
  offscreen: false,
}
const mouseHeld = () => document.pointerLockElement === viewport
function stopMotion() {
  keyBank.clear()
  hand.x = hand.z = 0
  hand.walk = -1
  player.vx = player.vz = 0
  player.lean = 0
  if (typeof pointerState.pointer !== 'undefined') pointerState.pointer = null
  let pad = $('#joypad')
  if (pad) pad.firstElementChild.style.transform = ''
  viewport.classList.remove('dragging')
  pointerState.requestStamp++
}
function unlockSight(quiet = true) {
  sight.pending = false
  sight.leaveForPanel = quiet
  if (mouseHeld()) document.exitPointerLock()
  stopMotion()
}
function failedSight() {
  if (sight.failed || mouseHeld()) return
  sight.failed = true
  sight.pending = false
  if (activePanel || !playClock.live || document.hidden || !document.hasFocus()) return
  if (performance.now() - sight.lostAt < 1760) shortcutHint('稍等一下，再单击街景继续。', 1940)
  else shortcutHint('这个窗口未启用鼠标锁定。单击画面重试，或用方向键和 Z、X 看四周。', 6150)
}
function lockSight() {
  if (!playClock.live || activePanel || document.hidden || sight.pending || mouseHeld()) return
  if (trail.story) haltJourney(true)
  if (inspection.auto) {
    inspection.auto = false
    inspectionUI()
  }
  sight.failed = false
  sight.leaveForPanel = false
  viewport.focus({ preventScroll: true })
  if (!viewport.requestPointerLock) {
    failedSight()
    return
  }
  sight.pending = true
  // Standard movementX/Y respects operating-system accessibility settings.
  try {
    viewport.requestPointerLock()?.catch(failedSight)
  } catch {
    failedSight()
  }
}
function aimBy(dx, dy, touch = false) {
  if (!Number.isFinite(dx + dy) || Math.abs(dx) + Math.abs(dy) < 0.001) return
  if (trail.story || trail.path.length || trail.ending) haltJourney(true)
  const scale = clip(Math.tan((eye.fov * Math.PI) / 360) / Math.tan((59 * Math.PI) / 360), 0.35, 1.5)
  let factor =
    walkPrefs.mouseSensitivity * scale * (touch ? Math.max(1.3, 820 / Math.min(innerWidth, innerHeight)) : 1)
  player.yaw += dx * factor
  player.pitch = clip(player.pitch - dy * factor, -1.491, 1.498)
}
function installSight() {
  document.addEventListener('pointerlockchange', () => {
    let was = sight.enabled
    sight.enabled = mouseHeld()
    sight.pending = false
    $('#hud').classList.toggle('tracking', sight.enabled)
    if (sight.enabled) {
      if (activePanel || document.hidden || !playClock.live) {
        unlockSight()
        return
      }
      sight.at = performance.now()
      sight.leaveForPanel = false
      if (sight.engaged) $('#hint').classList.remove('on')
      sight.engaged = true
      viewport.focus({ preventScroll: true })
    } else if (was) {
      sight.lostAt = performance.now()
      stopMotion()
      if (!activePanel && !sight.leaveForPanel && !document.hidden) {
        if (hudState.suppressed) hideUI(false)
        shortcutHint('单击街景继续环顾　·　M 地图　·　I 设置', 4100)
      }
    }
  })
  document.addEventListener('pointerlockerror', failedSight)
  document.addEventListener('mousemove', (e) => {
    if (!mouseHeld() || activePanel || !playClock.live || document.hidden) return
    let dx = e.movementX,
      dy = e.movementY
    // Chromium can deliver a single warp on recenter or a display change.
    if (performance.now() - sight.at < 46 && Math.abs(dx) + Math.abs(dy) > 143) return
    if (Math.abs(dx) > Math.max(innerWidth * 0.8, 900) || Math.abs(dy) > Math.max(innerHeight * 0.8, 610))
      return
    aimBy(dx, dy)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) unlockSight()
  })
  window.addEventListener('blur', () => unlockSight())
}
function centreWalk() {
  if (activePanel || !playClock.live) return
  tapGround(innerWidth * 0.5, innerHeight * 0.5).catch((e) => console.warn(e))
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

export { aimBy, centreWalk, desktopPress, installSight, lockSight, mouseHeld, stopMotion, unlockSight }
