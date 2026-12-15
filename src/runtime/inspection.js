import { doorways, eye } from '../camera/views.js'
import { drawState, playClock, pointerState, sceneAssets } from './state.js'
import { draw } from '../render/pipeline.js'
import { adapterName } from '../render/device.js'
import {
  beginTour,
  directions,
  haltJourney,
  itinerary,
  lineWalk,
  navigate,
  sendWalker,
} from '../gameplay/navigation.js'
import { animateWeather, applyWeather, uiAction, warp } from '../ui/panel.js'
import { bodyClearance } from '../gameplay/collision.js'
import { districtName, places, planTrip, setDestination, zoneHere } from '../ui/destinations.js'
import { clearInteraction, respond, startInteraction } from '../gameplay/interaction.js'
import { updateHUD } from '../ui/events.js'
import { inspection, stepTime, steps, writeStageMode } from '../ui/layers.js'
import { listening } from '../sound/mixer.js'
import { config } from './options.js'
import { shot, captureRoll, configure } from './capture.js'
import { keyBank, player, trail } from '../gameplay/walker.js'
import { visibleAt } from '../render/picking.js'
import {
  closestSpot,
  freeSpot,
  groundLevel,
  groundedStep,
  resetWalker,
  districtSpawn,
} from '../gameplay/motion.js'
import { activePanel } from '../ui/drawer.js'
import { objects, proximal, touchObject } from '../ui/nearby.js'

export function installInspection() {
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
