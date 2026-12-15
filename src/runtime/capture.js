import { doorways, place } from '../camera/views.js'
import { drawState, playClock } from './state.js'
import { allocate, draw, fit } from '../render/pipeline.js'
import { abortReason, device } from '../render/device.js'
import { viewport } from '../ui/dom.js'
import { config } from './options.js'
import { timed } from '../render/visibility.js'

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

export { shot, captureRoll, configure }
