// Mutable state shared across the browser modules. No GPU resources exist until initialization.
export const sceneAssets = { world: null, bank: null, noise3D: null, metalBank: null }

export const drawState = {
  screenWidth: 0,
  screenHeight: 0,
  vidQuality: 1,
  stepCount: 0,
  dirty: true,
  shadowDirty: true,
}

export const playClock = { running: false, live: false, fpsNow: 0, appTime: 0, simTime: 1.3 }

export const walkPrefs = { headBob: false, mouseSensitivity: 0.00217 }

export const hudState = { suppressed: false, showMap: true, showStats: false, tourFrame: false, wantPhoto: 0 }

export const pointerState = { pointer: null, hovering: null, requestStamp: 0 }
