import { hudState } from '../runtime/state.js'
import { $ } from './dom.js'

let timerText = 0,
  storyTimer = 0,
  hintTimer = 0
const coarse = () => matchMedia('(pointer: coarse)').matches || innerWidth < 695
function toast(s, ms = 2210) {
  if (hudState.suppressed) return
  let n = $('#toast')
  n.textContent = s
  n.classList.add('on')
  clearTimeout(timerText)
  timerText = setTimeout(() => n.classList.remove('on'), ms)
}
function storyNote(text, duration = 3490) {
  if (!text) return
  let n = $('#letterbox')
  n.textContent = text
  n.classList.add('on')
  clearTimeout(storyTimer)
  storyTimer = setTimeout(() => n.classList.remove('on'), duration)
}
function shortcutHint(text, delay = 5200) {
  let h = $('#hint')
  h.textContent = text
  h.classList.add('on')
  clearTimeout(hintTimer)
  hintTimer = setTimeout(() => h.classList.remove('on'), delay)
}
function iris(name = 'dip') {
  let el = $('#iris')
  el.className = ''
  void el.offsetHeight
  el.classList.add(name)
}

export { coarse, toast, storyNote, shortcutHint, iris, storyTimer }
