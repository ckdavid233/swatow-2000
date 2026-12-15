// The only media source is the embedded, locally rendered H.264 panorama.
// There is no telemetry, file-system access, remote player, or external script.
const id = (name) => document.getElementById(name)
const player = id('room'),
  screen360 = id('screen'),
  film = id('film')
const pad = (n) => String(n).padStart(2, '0')
const fmt = (sec) => pad(Math.floor(sec / 60)) + ':' + pad(Math.floor(sec % 60))
const hold = new Set()
const touches = new Map()
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
let render,
  src,
  refresh = true,
  needsPaint = true,
  lastN = -1,
  lastFrame = 0
let yaw = 0,
  pitch = 0,
  power = 1,
  step = 0,
  started = false
let messageTimer,
  idleTimer,
  pendingTap,
  captured = false,
  lastTap = -1,
  distance = 0
let playedBeforeSeek = false,
  loading = false,
  ready = false,
  seeking = false

function fail(reason) {
  id('fail').hidden = false
  id('fail').textContent = reason
}
function notice(s) {
  id('notice').textContent = s
  id('notice').classList.add('show')
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => id('notice').classList.remove('show'), 1950)
}
function wake() {
  player.classList.remove('hide')
  clearTimeout(idleTimer)
  if (started && !film.paused && !seeking) {
    idleTimer = setTimeout(() => player.classList.add('hide'), 2050)
  }
}
function home(resetZoom = true) {
  yaw = STOPS[step].yaw
  pitch = STOPS[step].pitch
  if (resetZoom) power = 1
  needsPaint = true
}
function setStop(n, force = false) {
  if (n === lastN && !force) return
  step = n
  lastN = n
  id('shot').textContent = STOPS[step].title
  for (const [i, node] of Array.from(id('chapters').children).entries()) {
    node.setAttribute('aria-current', String(i === step))
  }
  if (!captured && !touches.size) home()
}
function timer(at) {
  if (!seeking) id('seek').value = at
  id('seek').style.setProperty('--p', ((at / 30) * 100).toFixed(3) + '%')
  id('elapsed').textContent = fmt(at + 1e-5)
}
function flip(play) {
  id('playShape').setAttribute('d', play ? 'M6 4H10V20H6ZM14 4H18V20H14Z' : 'M6 3L21 12L6 21Z')
  id('play').setAttribute('aria-label', play ? '暂停' : '播放')
  wake()
}
function start() {
  if (!ready) return
  if (!started) {
    started = true
    player.classList.add('started')
    screen360.focus({ preventScroll: true })
    home()
  }
  if (film.ended || film.currentTime > 29.995) film.currentTime = 0
  film
    .play()
    .then(wake)
    .catch((error) => {
      if (error.name !== 'AbortError') notice('请再按一次播放')
    })
}
function toggle() {
  if (film.paused) start()
  else film.pause()
}
function recenter() {
  home()
  wake()
}
function aim(dx, dy) {
  yaw += dx / power
  pitch = clamp(pitch + dy / power, -1.553, 1.553)
  if (Math.abs(yaw) > Math.PI * 2) yaw %= Math.PI * 2
  needsPaint = true
}
function zoom(v) {
  power = clamp(power * v, 0.77, 2.35)
  needsPaint = true
}
function picture(t) {
  const dt = Math.max(0, Math.min((t - lastFrame) / 1000, 0.052))
  lastFrame = t
  if (hold.size) {
    const axis = (...keys) => Number(keys.some((k) => hold.has(k)))
    aim(
      (axis('ArrowRight', 'd') - axis('ArrowLeft', 'a')) * dt * 1.62,
      (axis('ArrowUp', 'w') - axis('ArrowDown', 's')) * dt * 1.24,
    )
  }
  if (!film.requestVideoFrameCallback && !film.paused) refresh = true
  if ((refresh || needsPaint) && render && film.readyState >= 2) {
    const at = film.currentTime
    // Select on the decoded frame at a cut, not a CSS clock.
    if (!film.requestVideoFrameCallback || film.paused || lastN < 0) {
      setStop(
        Math.max(
          0,
          STOPS.findLastIndex((s) => s.start <= at + 0.0001),
        ),
      )
    }
    if (render(film, yaw, pitch, power, refresh)) {
      needsPaint = false
      refresh = false
      if (!ready) {
        ready = true
        id('open').disabled = id('play').disabled = false
        id('openLabel').textContent = '播放全景'
        for (const b of id('chapters').children) b.disabled = false
      }
    }
    timer(at)
  }
  requestAnimationFrame(picture)
}
function decoded(_, event) {
  setStop(
    Math.max(
      0,
      STOPS.findLastIndex((s) => s.start <= event.mediaTime + 0.0001),
    ),
  )
  refresh = true
  film.requestVideoFrameCallback(decoded)
}
function mark() {
  refresh = true
  needsPaint = true
}
film.addEventListener('loadeddata', mark)
film.addEventListener('play', () => flip(true))
film.addEventListener('pause', () => flip(false))
film.addEventListener('seeked', mark)
film.addEventListener('volumechange', () => {
  id('sound').setAttribute('aria-label', film.muted ? '恢复声音' : '静音')
  id('wave').setAttribute(
    'd',
    film.muted ? 'M16 9L22 15M16 15L22 9' : 'M15 9Q18 12 15 15M17.5 5.7Q24 12 17.5 18.3',
  )
})
film.addEventListener('error', () => fail('浏览器无法解码这段 4K 全景视频，请用最新版 Edge 或 Chrome 打开。'))
film.addEventListener('ended', () => {
  if (document.pointerLockElement === screen360) document.exitPointerLock()
  wake()
  timer(30)
})
window.addEventListener('resize', () => (needsPaint = true))
window.addEventListener('pagehide', (ev) => {
  if (!ev.persisted && src) URL.revokeObjectURL(src)
})
window.addEventListener('blur', () => {
  hold.clear()
  touches.clear()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) film.pause()
  else mark()
})
screen360.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  film.pause()
  notice('显卡正在恢复，请稍候')
})
screen360.addEventListener('webglcontextrestored', () => {
  render = makeLens(screen360)
  mark()
})
const jumpTo = (s) => {
  if (!ready) return
  const fromIntro = !started
  film.currentTime = s.start + 0.001
  if (fromIntro) start()
  setStop(STOPS.indexOf(s), true)
  wake()
}
for (const [i, s] of STOPS.entries()) {
  const btn = document.createElement('button'),
    num = document.createElement('small')
  btn.disabled = true
  num.textContent = pad(i + 1)
  btn.append(num, document.createTextNode(s.title))
  btn.title = fmt(s.start) + ' ' + s.title
  btn.setAttribute('aria-label', '跳到' + s.title)
  btn.onclick = () => jumpTo(s)
  id('chapters').appendChild(btn)
  if (i > 0) {
    const span = document.createElement('i')
    span.style.left = (s.start / 30) * 100 + '%'
    id('ticks').appendChild(span)
  }
}
const seek = id('seek')
function head() {
  if (!ready || seeking) return
  seeking = true
  playedBeforeSeek = !film.paused
  if (playedBeforeSeek) film.pause()
  wake()
}
function endScrub() {
  if (!seeking) return
  seeking = false
  if (playedBeforeSeek) start()
  wake()
}
seek.onpointerdown = head
seek.oninput = () => {
  if (!ready) return
  head()
  if (!started) {
    started = true
    player.classList.add('started')
  }
  film.currentTime = Number(seek.value)
  timer(film.currentTime)
}
seek.onchange = endScrub
seek.onpointercancel = endScrub
seek.onpointerup = endScrub
seek.onblur = endScrub
function sound() {
  film.muted = !film.muted
  wake()
}
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (player.requestFullscreen) await player.requestFullscreen()
    else notice('请使用浏览器的全屏功能')
  } catch {
    notice('请使用浏览器的全屏功能')
  }
}
document.onfullscreenchange = () => {
  const big = !!document.fullscreenElement
  id('full').setAttribute('aria-label', big ? '退出全屏' : '全屏')
  id('expand').setAttribute(
    'd',
    big ? 'M9 4V9H4M15 4V9H20M4 15H9V20M15 20V15H20' : 'M9 4H4V9M15 4H20V9M4 15V20H9M15 20H20V15',
  )
  needsPaint = true
  wake()
}
async function follow() {
  if (!ready) return
  if (document.pointerLockElement === screen360) {
    document.exitPointerLock()
    return
  }
  if (!started) start()
  try {
    await screen360.requestPointerLock()
  } catch {
    notice('可以用方向键环顾')
  }
}
document.addEventListener('pointerlockchange', () => {
  const lock = document.pointerLockElement === screen360
  id('follow').setAttribute('aria-pressed', String(lock))
  if (lock) {
    id('notice').classList.remove('show')
    notice('移动鼠标环顾，按 Esc 退出')
  } else wake()
})
document.addEventListener('pointerlockerror', () => notice('可以用方向键环顾'))
id('open').onclick = start
id('play').onclick = toggle
id('full').onclick = full
id('home').onclick = recenter
id('sound').onclick = sound
id('follow').onclick = follow
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
  if (e.target === seek && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key))
    return
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'w', 's', 'd'].includes(key)) {
    e.preventDefault()
    hold.add(key)
    return
  }
  if (e.repeat) return
  if (key === ' ') {
    e.preventDefault()
    toggle()
  }
  if (key === 'r') recenter()
  if (key === 'm') follow()
  if (key === 'v') sound()
  if (key === 'f') full()
  if (key === '+' || key === '=') zoom(1.13)
  if (key === '-') zoom(0.88)
  if (/^[1-9]$/.test(key) && Number(key) <= STOPS.length) jumpTo(STOPS[Number(key) - 1])
})
window.addEventListener('keyup', (e) => hold.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key))
window.addEventListener('pointermove', (e) => {
  if (document.pointerLockElement === screen360) {
    aim(e.movementX * 0.00281, -e.movementY * 0.00281)
    if (!film.paused) player.classList.add('hide')
  } else if (e.pointerType === 'mouse' && !captured) wake()
})
screen360.onwheel = (e) => {
  e.preventDefault()
  zoom(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0014))
}
function spacing() {
  const [a, b] = touches.values()
  return Math.hypot(a.x - b.x, a.y - b.y)
}
screen360.onpointerdown = (e) => {
  if (e.button !== 0 || document.pointerLockElement === screen360) return
  screen360.setPointerCapture(e.pointerId)
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY, moved: 0 })
  if (touches.size === 2) {
    distance = spacing()
    for (const p of touches.values()) p.moved = 99
  }
  captured = true
}
screen360.onpointermove = (e) => {
  const point = touches.get(e.pointerId)
  if (!point) return
  const dx = e.clientX - point.x,
    dy = e.clientY - point.y
  point.x = e.clientX
  point.y = e.clientY
  point.moved += Math.hypot(dx, dy)
  if (touches.size === 2) {
    const d = spacing()
    if (distance > 2 && d > 2) zoom(d / distance)
    distance = d
  } else if (point.moved > 3) {
    const sensitivity = 2.21 / Math.max(240, Math.max(screen360.clientWidth, screen360.clientHeight))
    aim(-dx * sensitivity, dy * sensitivity)
    if (!film.paused) player.classList.add('hide')
  }
}
function endPoint(e) {
  const p = touches.get(e.pointerId)
  touches.delete(e.pointerId)
  captured = touches.size !== 0
  if (!p || p.moved >= 6 || captured || e.type !== 'pointerup') return
  if (performance.now() - lastTap < 291 && lastTap >= 0) {
    clearTimeout(pendingTap)
    recenter()
    lastTap = -1
  } else {
    lastTap = performance.now()
    const reveal = e.pointerType === 'touch' && player.classList.contains('hide')
    if (reveal) wake()
    else pendingTap = setTimeout(toggle, 298)
  }
}
screen360.onpointerup = screen360.onpointercancel = screen360.onlostpointercapture = endPoint

async function readFilm() {
  if (loading) return
  loading = true
  try {
    render = makeLens(screen360)
    const buffers = []
    const payload = id('pack').content
    const blocks = Array.from(payload.querySelectorAll('script'))
    for (const [n, part] of blocks.entries()) {
      const code = part.textContent.trim()
      const block = Uint8Array.fromBase64
        ? Uint8Array.fromBase64(code)
        : Uint8Array.from(atob(code), (x) => x.charCodeAt(0))
      buffers.push(block)
      part.textContent = ''
      part.remove()
      if (n % 12 === 11) {
        id('openLabel').textContent = '正在载入 ' + Math.round((100 * (n + 1)) / blocks.length) + '%'
        await new Promise((resolve) => setTimeout(resolve, 0))
      }
    }
    if (!buffers.length) throw Error('请打开已包含影片的离线全景文件。')
    src = URL.createObjectURL(new Blob(buffers, { type: 'video/mp4' }))
    buffers.length = 0
    id('pack').remove()
    if (film.requestVideoFrameCallback) film.requestVideoFrameCallback(decoded)
    setStop(0)
    film.src = src
    requestAnimationFrame(picture)
  } catch (error) {
    fail(error.message || '当前环境无法播放全景。')
  }
}
