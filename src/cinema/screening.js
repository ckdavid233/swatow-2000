import { project, scenes, timecode, adjacent, length, clampTime } from './sequence.js'
import { drawState, playClock } from '../runtime/state.js'
import { readBytes } from '../runtime/content.js'
import { config } from '../runtime/options.js'
import { draw, fit } from '../render/pipeline.js'
import { device, abortReason } from '../render/device.js'
import { place } from '../camera/views.js'
import { $, viewport } from '../ui/dom.js'
import { symbol } from '../ui/icons.js'

// Same camera curves and construction events as the offline negative. For
// real-time preview the clock may skip samples, never the end pose of a seek.
export async function screen() {
  const bar = $('#projection'),
    scrim = $('#showing'),
    progress = $('#shuttle')
  const toggle = $('#playCut'),
    sound = $('#reelSound'),
    choose = $('#cutList')
  let t = 0,
    origin = 0,
    running = false,
    revealTimer,
    last = -1,
    lastClip = -1,
    samples = 0
  let resize = true,
    interrupted = false,
    waitingForGPU = false,
    pending = false
  let music = null,
    soundOn = false
  const file = new URL(location.href)
  file.searchParams.delete('cinema')
  file.searchParams.delete('assembly')
  file.searchParams.delete('t')
  file.searchParams.delete('audit')
  $('#backToStreet').href = file.href
  $('#prevCut').innerHTML = $('#nextCut').innerHTML = symbol('next')
  scrim.hidden = false
  progress.max = length
  scenes.forEach(({ number, title, start }) => {
    const label = String(number).padStart(2, '0') + '　' + title
    choose.add(new Option(label, String(start)))
    if (!start) return
    const tick = document.createElement('i')
    tick.style.left = (start * 100) / length + '%'
    $('#cuts').append(tick)
  })
  function reveal() {
    clearTimeout(revealTimer)
    scrim.classList.remove('quiet')
    if (running) revealTimer = setTimeout(() => scrim.classList.add('quiet'), 2650)
  }
  const anchor = () => {
    origin = performance.now() / 1000 - t
  }
  function setAudio() {
    if (!music) return
    if (!running || !soundOn) {
      music.pause()
      return
    }
    music.currentTime = Math.min(t, Number.isFinite(music.duration) ? music.duration : length)
    music.play().catch(() => {
      soundOn = false
      audioIcon()
    })
  }
  function audioIcon() {
    sound.innerHTML = symbol(soundOn ? 'vol' : 'mute')
    sound.setAttribute('aria-pressed', String(soundOn))
    sound.title = sound.ariaLabel = soundOn ? '静音' : '播放配乐'
  }
  function play(on) {
    if (on && t >= length) {
      t = 0
      last = -1
    }
    running = on
    toggle.innerHTML = symbol(on ? 'pause' : 'play')
    toggle.title = toggle.ariaLabel = on ? '暂停' : '放映'
    anchor()
    setAudio()
    reveal()
    schedule()
  }
  function seek(seconds) {
    t = clampTime(seconds)
    last = -1
    anchor()
    if (soundOn && music) music.currentTime = t
    reveal()
    schedule()
  }
  function score() {
    readBytes('return.mp3')
      .then((data) => {
        const url = URL.createObjectURL(new Blob([data], { type: 'audio/mpeg' }))
        music = new Audio(url)
        music.preload = 'auto'
        sound.disabled = false
        music.addEventListener('error', () => {
          sound.disabled = true
          soundOn = false
          audioIcon()
        })
        window.addEventListener('pagehide', (e) => {
          if (!e.persisted) URL.revokeObjectURL(url)
        })
      })
      .catch(() => {
        sound.hidden = true
      })
  }
  function schedule() {
    if (!pending && !waitingForGPU && !abortReason && !document.hidden) {
      pending = true
      requestAnimationFrame(frame)
    }
  }
  async function frame(now) {
    pending = false
    if (abortReason) return
    if (resize) {
      fit()
      last = -1
      resize = false
    }
    if (running) {
      const next = soundOn && music && !music.paused ? music.currentTime : now / 1000 - origin
      t = clampTime(Math.max(next, t))
      if (t >= length) play(false)
    }
    const take = project(t, innerHeight > innerWidth)
    const newTake = lastClip !== take.clip
    const jump = newTake || last < 0 || Math.abs(take.frame - last) > 7
    if (take.frame !== last || jump) {
      bar.dataset.still = 'no'
      samples = 0
      const growing = take.values.grow > 0 || config.grow > 0
      Object.assign(config, take.values)
      place(take.pose)
      playClock.simTime = take.clock
      drawState.dirty = jump || growing
      if (jump || growing || take.clip === 13) drawState.shadowDirty = true
      if (newTake) choose.selectedIndex = take.clip
      lastClip = take.clip
      last = take.frame
      progress.value = String(t)
      progress.style.setProperty('--pos', (100 * t) / length + '%')
      $('#elapsed').textContent = timecode(t)
      bar.dataset.frame = String(last)
    }
    if (samples < 12) {
      draw()
      samples++
      waitingForGPU = true
      await device.queue.onSubmittedWorkDone()
      waitingForGPU = false
    }
    if (!running && samples >= 12) bar.dataset.still = 'yes'
    if (running || samples < 12 || last < 0 || resize) schedule()
  }
  toggle.onclick = () => play(!running)
  sound.onclick = () => {
    if (!music) return
    soundOn = !soundOn
    anchor()
    audioIcon()
    if (soundOn && !running) play(true)
    else setAudio()
  }
  choose.onchange = () => seek(Number(choose.value))
  $('#prevCut').onclick = () => seek(adjacent(t, -1))
  $('#nextCut').onclick = () => seek(adjacent(t, 1))
  progress.oninput = () => seek(Number(progress.value))
  progress.onchange = () => {
    if (t >= length) play(false)
  }
  viewport.onclick = () => play(!running)
  for (const name of ['pointermove', 'pointerdown', 'focusin', 'keydown'])
    window.addEventListener(name, reveal)
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.code === 'Escape') {
      location.href = file.href
      return
    }
    if (e.target.closest('button,a,select,input')) return
    const actions = {
      Space: () => play(!running),
      ArrowLeft: () => seek(t - 3),
      ArrowRight: () => seek(t + 3),
      Home: () => seek(0),
      End: () => seek(length),
      KeyM: () => sound.click(),
    }
    if (actions[e.code]) {
      e.preventDefault()
      actions[e.code]()
    }
  })
  window.addEventListener('resize', () => {
    resize = true
    schedule()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      interrupted = running
      play(false)
    } else {
      if (interrupted) play(true)
      schedule()
    }
  })
  progress.setAttribute('aria-valuemax', String(length))
  viewport.ariaLabel = '鱼灯亮时，单击暂停或继续'
  sound.disabled = true
  audioIcon()
  score()
  seek(Number(new URLSearchParams(location.search).get('t')))
  play(!matchMedia('(prefers-reduced-motion: reduce)').matches && t < length)
}
