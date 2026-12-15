import { edits, compose, locate, count, fps, duration } from './edit.js'

const captions = {
  sunlight: '汕头小公园',
  post: '外马路 · 邮政总局大楼',
  stamp: '寄回家的明信片',
  shops: '骑楼下的铺面',
  rain: '过云雨',
  doorway: '飘香小食店',
  peach: '蒸粿和煎粿',
  griddle: '商平无米粿',
  closingTime: '百货大楼',
  lift: '营业厅的老电梯',
  lantern: '半层楼的鱼灯',
  mirror: '哈哈镜',
  fishAtHome: '十五夜 · 团圆饭',
  relief: '小公园 · 街区合拢',
  lamplight: '雨后街心',
  plaque: '中山纪念亭',
}
export const scenes = edits.map((e, i) => ({
  title: captions[e.name],
  start: e.inPoint / fps,
  number: i + 1,
}))
export const length = duration
export const clampTime = (t) => (Number.isFinite(t) ? Math.max(0, Math.min(duration, t)) : 0)
export function project(t, portrait = false) {
  const frame = Math.min(count - 1, Math.floor(clampTime(t) * fps + 1e-8))
  const edit = locate(frame)
  const clip = edits.indexOf(edit)
  return { frame, clip, ...compose(edit, frame, portrait) }
}
export function adjacent(t, step) {
  const { clip } = project(t)
  const dest = step < 0 && t - scenes[clip].start > 1.5 ? clip : clip + step
  return scenes[Math.max(0, Math.min(scenes.length - 1, dest))].start
}
export function timecode(t) {
  const n = Math.floor(clampTime(t))
  return [Math.floor(n / 60), n % 60].map((k) => String(k).padStart(2, '0')).join(':')
}
