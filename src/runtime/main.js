import { doorways, eye, place } from '../camera/views.js'
import { drawState, playClock, pointerState, sceneAssets } from './state.js'
import { allocate, draw, fit, prepare, timed } from '../render/pipeline.js'
import {
  abortReason,
  adapterName,
  config,
  device,
  graphics,
  inspectError,
  loadScreen,
  progress,
  viewport,
} from '../render/device.js'
import { assets } from '../render/resources.js'
import {
  beginTour,
  closestSpot,
  directions,
  freeSpot,
  groundLevel,
  groundedStep,
  haltJourney,
  itinerary,
  keyBank,
  lineWalk,
  makeWalk,
  navigate,
  player,
  resetWalker,
  sendWalker,
  trail,
  visibleAt,
} from '../gameplay/navigation.js'
import { activePanel, animateWeather, applyWeather, prepareControls, uiAction, warp } from '../ui/panel.js'
import { bodyClearance, districtSpawn } from '../gameplay/collision.js'
import { districtName, places, planTrip, setDestination, zoneHere } from '../ui/destinations.js'
import { clearInteraction, respond, startInteraction } from '../gameplay/interaction.js'
import { loop, objects, proximal, touchObject, updateHUD } from '../ui/events.js'
import { inspection, stepTime, steps, writeStageMode } from '../ui/layers.js'
import { listening } from '../sound/mixer.js'

let depsOK = false
const testing = new URLSearchParams(location.search).has('qa')
function configure(t = {}) {
  if (t.pose != null) place(Array.isArray(t.pose) ? t.pose : doorways[t.pose])
  if (t.quality != null) {
    drawState.vidQuality = t.quality
    fit()
  }
  if (t.time != null) playClock.simTime = t.time
  Object.assign(config, t.set || {})
  drawState.dirty = true
  drawState.shadowDirty = true
}
async function shot(t = {}) {
  configure(t)
  let n = t.frames || 5,
    ms = performance.now()
  for (let j = 0; j < n; j++) {
    playClock.simTime += t.dt || 0.0333
    draw()
    await device.queue.onSubmittedWorkDone()
  }
  if (abortReason) throw Error(abortReason)
  return {
    ...timed,
    width: drawState.screenWidth,
    height: drawState.screenHeight,
    ms: (performance.now() - ms) / n,
  }
}
async function captureRoll(t) {
  const [w, h] = t.res
  if (w && h && (drawState.screenWidth !== w || drawState.screenHeight !== h)) {
    drawState.vidQuality = 1.4
    allocate(w, h)
  }
  let i = 0
  for (let shot of t.frames) {
    const { pose, clock, cut, values, num, file } = shot
    const reset = cut || drawState.dirty || config.weather !== values.weather
    place(pose)
    playClock.simTime = clock
    Object.assign(config, values)
    drawState.dirty = reset
    if (reset) drawState.shadowDirty = true
    const takes = shot.samples || null
    const count = takes ? takes.length : reset ? Math.max(num, 5) : num
    for (let j = 0; j < count; j++) {
      if (takes) {
        // A real sub-frame camera path. Each pixel receives integrated linear
        // radiance over this exposure only, never a ghost of the previous cut.
        const sub = takes[j]
        place(sub.pose)
        playClock.simTime = sub.clock
        Object.assign(config, sub.changes || {})
        drawState.dirty = reset && j === 0
        if (sub.refresh) drawState.shadowDirty = true
        draw(j + 1, count, sub.jitter)
      } else draw()
      if (j < count - 1 && j % 3 === 2) await device.queue.onSubmittedWorkDone()
    }
    const blob = await new Promise((resolve) => viewport.toBlob(resolve, 'image/jpeg', 0.994))
    let status = await fetch('/print/' + file, { method: 'POST', body: blob })
    if (!status.ok || abortReason) throw Error(abortReason || '片段写入失败')
    i++
  }
  return i
}
async function main() {
  try {
    progress(4, '连接 WebGPU')
    await graphics()
    await assets()
    progress(81, '校准光照与材质')
    await prepare()
    fit()
    progress(93, '核对第一帧')
    for (let i = 0; i < 4; i++) {
      draw()
      await device.queue.onSubmittedWorkDone()
      if (abortReason) return
    }
    makeWalk()
    depsOK = true
    if (typeof prepareControls === 'function') prepareControls()
    playClock.running = true
    loadScreen.style.opacity = '0'
    loadScreen.style.pointerEvents = 'none'
    if (testing || new URLSearchParams(location.search).has('audit')) {
      loadScreen.style.display = 'none'
      window.test = {
        captureRoll,
        bodyClearance,
        standingAt: (x, z) => bodyClearance(x, z, false),
        groundedStep,
        districtSpawn,
        planTrip,
        setDestination,
        zoneHere,
        startInteraction,
        respond,
        clearInteraction,
        objects,
        proximal,
        get prompt() {
          return pointerState.hovering?.code
        },
        touchObject,
        applyWeather,
        districtName,
        updateHUD,
        keyBank,
        simulation: (dt) => {
          playClock.simTime += dt
          stepTime()
          animateWeather()
          navigate(dt)
          respond(dt)
          updateHUD(dt)
        },
        get lighting() {
          return listening
        },
        get stage() {
          return inspection
        },
        get screen() {
          return activePanel
        },
        steps,
        places,
        groupMode: writeStageMode,
        warp,
        uiAction,
        navigate,
        player,
        freeSpot,
        groundLevel,
        trail,
        beginTour,
        resetWalker,
        lineWalk,
        closestSpot,
        directions,
        sendWalker,
        haltJourney,
        itinerary,
        doorways,
        visibleAt,
        shot,
        draw,
        configure,
        eye,
        world: sceneAssets.world,
        config,
        get time() {
          return playClock.simTime
        },
        get stamp() {
          return drawState.stepCount
        },
        pause: () => {
          playClock.running = false
        },
        get adapter() {
          return adapterName
        },
      }
    }
    if (!testing && typeof loop === 'function') {
      requestAnimationFrame(loop)
    }
    document.body.dataset.loaded = 'yes'
  } catch (e) {
    inspectError(e)
  }
}
export { main }

export { testing }
