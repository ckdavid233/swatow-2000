import { applyWeather, onTour, syncAll } from './panel.js'
import { updateMap } from './destinations.js'
import { clearInteraction, startInteraction } from '../gameplay/interaction.js'
import { footfall } from '../sound/mixer.js'
import { $ } from './dom.js'
import { config } from '../runtime/options.js'
import { iris, storyNote, storyTimer, toast } from './feedback.js'

// The guided walk emits chapter changes. This presenter chooses the sky, cues and HUD.
export const tourPresenter = {
  cut(stop) {
    $('#letterbox').classList.remove('on')
    clearTimeout(storyTimer)
    applyWeather([0, 1, 2, 0, 3, 4][stop.ch])
    if (stop.ch === 5) {
      config.rainOverride = 0
      config.moon = 1
      syncAll()
    }
    if (stop.ch === 3) {
      config.rainOverride = 0.08
      config.lights = 1.163
    }
    if (stop.ch === 1) config.inked = 0
    if (stop.ch === 3) config.lid = 0
    iris()
    updateMap(true)
  },
  begin() {
    clearInteraction()
    applyWeather(0)
  },
  arrive(stop) {
    if (stop.say) storyNote(stop.say)
    if (stop.action) startInteraction(stop.action, false)
  },
  tour: onTour,
  landed: iris,
  footfall,
  complete() {
    toast('到厝了。单击街景环顾，M 回到街上。', 4500)
  },
}
