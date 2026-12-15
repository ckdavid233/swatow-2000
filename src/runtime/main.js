import { playClock } from './state.js'
import { draw, fit, prepare } from '../render/pipeline.js'
import { abortReason, device, graphics, inspectError } from '../render/device.js'
import { assets } from '../render/resources.js'
import { makeWalk } from '../gameplay/navigation.js'
import { prepareControls } from '../ui/panel.js'
import { loop, initializeHands } from '../ui/events.js'
import { loadScreen, progress } from '../ui/dom.js'
import { testing, inspect, screening } from './modes.js'
import { touchObject, actionObjects } from '../ui/nearby.js'
import { tourPresenter } from '../ui/tour.js'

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
    playClock.running = true
    if (screening) {
      const { screen } = await import('../cinema/screening.js')
      await screen()
    } else {
      makeWalk(tourPresenter)
      prepareControls(touchObject)
      actionObjects()
      if (!testing) initializeHands()
    }
    loadScreen.style.opacity = '0'
    loadScreen.style.pointerEvents = 'none'
    if (inspect) {
      loadScreen.style.display = 'none'
      const { installInspection } = await import('./inspection.js')
      installInspection()
    }
    if (!testing && !screening) {
      requestAnimationFrame(loop)
    }
    document.body.dataset.loaded = 'yes'
  } catch (e) {
    inspectError(e)
  }
}
export { main }
