const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s))
const viewport = $('#scene'),
  loadScreen = $('#load'),
  note = $('#detail')
function progress(v, msg) {
  $('#line i').style.width = v + '%'
  note.textContent = msg
}

export { $, $$, loadScreen, viewport, progress, note }
