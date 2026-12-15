const glyphs = {
  right: 'M3 12h17M14 6l6 6-6 6',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  chev: 'M5 9l7 7 7-7',
  close: 'M5 5l14 14M19 5L5 19',
  play: 'M7 4l13 8-13 8Z',
  pause: 'M7 5v14M17 5v14',
  stop: 'M5 5h14v14H5z',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
  weather:
    'M7 15H5a3.7 3.7 0 0 1-.1-7.35 6 6 0 0 1 11.44-1.36A4.41 4.41 0 0 1 18 15h-1M10 12l-2 5m6-5-3 8m6-3-1 3',
  sun: 'M16.8 12a4.8 4.8 0 1 1-9.6 0 4.8 4.8 0 1 1 9.6 0M12 1.7v2.5m0 15.6v2.5M1.7 12h2.5m15.6 0h2.5M4.5 4.5l1.8 1.8m11.4 11.4 1.8 1.8m0-15-1.8 1.8M6.3 17.7l-1.8 1.8',
  moon: 'M20.9 14a9.1 9.1 0 0 1-11-11A9.08 9.08 0 1 0 20.9 14ZM17 3v6m-3-3h6',
  layers: 'M2 7.2 12 2l10 5.2-10 5.2zm0 5 10 5.1 10-5.1M2 17.1l10 5.1 10-5.1',
  vol: 'M3 9v6h4l5 4V5L7 9H3zm13-1q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9v6h4l5 4V5L7 9H3zm13 0 6 6m0-6-6 6',
  camera:
    'M3 7h4L9 4h6l2 3h4q1 0 1 2v10q0 1-1 1H3q-1 0-1-1V8q0-1 1-1zm13 6a4 4 0 1 0-8 0 4 4 0 1 0 8 0M18 9h.3',
  adjust: 'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h3m4 0h11M7 4h4v4H7zm7 6h4v4h-4zm-8 6h4v4H6z',
  full: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  focus: 'M2 12s4-7.5 10-7.5S22 12 22 12s-4 7.5-10 7.5S2 12 2 12M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0M4 3l16 18',
  show: 'M2 12s4-7.5 10-7.5S22 12 22 12s-4 7.5-10 7.5S2 12 2 12M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  walk: 'M8 21l2-5 3-2m4 7-2-6-4-2 1-6m-7 5 2-4 5-1 4 5h4m-5.5-8a1.6 1.6 0 1 0-3.2 0 1.6 1.6 0 0 0 3.2 0',
  home: 'M3 10.5 12 3l9 7.5m-16-1V21h5v-7h4v7h5V9.5',
  lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zm1 0V7a5 5 0 0 1 10 0v3m-5 4v3',
  unlock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zm1 0V7a5 5 0 0 1 10 0m-5 7v3',
}
const symbol = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
  (['stop', 'play'].includes(k) ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
  (k === 'pause' ? 3 : 1.65) +
  '"><path d="' +
  (glyphs[k] || glyphs.next) +
  '"/></svg>'
const svg = (k) => '<i data-icon="' + k + '">' + symbol(k) + '</i>'
export { svg, symbol }
