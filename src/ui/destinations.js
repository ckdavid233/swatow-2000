import { EATERIES, eateryZone } from '../shared/food-streets.js'
import { innerKitchen, localPlace } from '../shared/geography.js'
import { haltJourney, sendWalker } from '../gameplay/navigation.js'
import { doorways, eye } from '../camera/views.js'
import { hudState, playClock } from '../runtime/state.js'
import { inspection, leaveSteps } from './layers.js'
import { inHall, inStairs, toHall, cabSpace } from '../shared/department.js'
import { drawPlan } from './map-art.js'
import { places, placeZones, miniWidth } from './places.js'
import { TAU, clip } from '../shared/math.js'
import { $, $$ } from './dom.js'
import { player, trail } from '../gameplay/walker.js'
import { coarse, shortcutHint, toast } from './feedback.js'
import { activePanel } from './drawer.js'

let applyWeather, showPanel, warp
export function connectMap(actions) {
  ;({ applyWeather, showPanel, warp } = actions)
}
let nextPlace = 0,
  otherView = false,
  area = '',
  lastMap = '',
  planBackground = null,
  planKey = '',
  preparedPins = ''
const skyPicks = [
  ['斜阳', '#698997,#efc585 67%,#8c5c37'],
  ['午后', '#5b91ac,#bcd6d9 67%,#f7edcd'],
  ['阵雨', '#3b555f,#8e9c9d 70%,#d2bea5'],
  ['蓝调', '#152942,#556c8a 63%,#ba9a78'],
  ['月夜', '#111d2b,#263451 64%,#ac834a'],
]
function zoneHere() {
  const food = eateryZone(eye.x, eye.z)
  if (food) return food
  if (inHall(eye.x, eye.z, player.deck ? 4.16 : 0.224)) return 'hall'
  return player.room
    ? 'home'
    : eye.z > 163
      ? 'post'
      : eye.x > 98
        ? 'xinguan'
        : eye.z < -53
          ? 'guoping'
          : 'centre'
}
function districtName(x, z) {
  const food = eateryZone(x, z)
  if (food) {
    const b = EATERIES[food],
      [u, v] = localPlace(food, x, z)
    if (Math.abs(u) < b.width * 0.5 && v < b.arcade + 1.13) return b.name
    return b.street
  }
  const radial = Math.hypot(x, z)
  if (player.room) return '中秋家宴'
  if (inHall(x, z, player.deck ? 4.16 : 0.224)) {
    const [u, v] = toHall(x, z)
    if (cabSpace(u, v)) return '百货大楼 · 电梯'
    if (inStairs(u, v)) return v < -14.18 ? '半楼 · 哈哈镜' : '百货大楼 · 楼梯'
    return player.deck ? '百货大楼 · 二楼' : '百货大楼 · 一楼'
  }
  if (radial < 6.48) return '中山纪念亭'
  if (radial < 12.33) return '小公园街心'
  if (z > 163) return localPlace('post', x, z)[1] < -2.9 ? '邮政营业厅' : '外马路 · 邮局前'
  if (x > 98) return innerKitchen(x, z) ? '老妈宫粽球' : '新关街'
  if (z < -53) return Math.hypot(x - 5.6, z + 79.25) < 7.2 ? '飘香小食店' : '国平路'
  let focus = places
    .slice(2, 9)
    .map(([label, n, u, v]) => [Math.hypot(x - u, z - v), label])
    .sort((a, b) => a[0] - b[0])[0]
  if (focus[0] < 5.98) return focus[1]
  if (x < -4.35 && z > 10.3) return '百货大楼前'
  if (x < -19 && z < -7.76) return '骑楼下'
  if (z < -24.31 && x < 6.69) return '国平路口'
  if (x > 19 && z < -11) return '东街转角'
  if (z > 17.6) return '街南榕荫'
  if (x > 18.2 && z > -7) return '沿街铺面'
  return '汕头小公园'
}
const bayOf = (z) => (z === 'guoping' || z === 'hall' ? 'centre' : z)
function canWalk(j) {
  const k = otherView && places[j][6] ? places[j][6] : places[j][1]
  if (player.deck !== Number([415, 416, 417, 419, 420].includes(k)) || k === 414) return false
  return bayOf(zoneHere()) === bayOf(places[j][4])
}
function setDestination(i, alternate = false) {
  if (!places[i]) return
  nextPlace = i
  otherView = alternate
  let [name, pose, x, z, zone, info, opt, title] = places[i]
  let near = canWalk(i)
  $('#plotCaption').textContent = placeZones[zone][3]
  $('#streetDetail').textContent = info
  $('#streetName').textContent = name
  const change = $('[data-do=altDoor]')
  change.hidden = !opt
  change.textContent = otherView ? '返回主视角' : '看' + title
  change.setAttribute('aria-pressed', String(otherView))
  $('[data-do=walkTo]').hidden = !near
  $('[data-do=location] span').textContent = near ? '直接到达' : '切换到这个街区'
  if (zone === 'home' && !near) $('[data-do=location] span').textContent = '回家吃饭'
  mapLayer(true)
  for (let b of $$('[data-place]')) {
    let on = Number(b.dataset.place) === i
    b.classList.toggle('selected', on)
    b.setAttribute('aria-pressed', String(on))
  }
}
function nearestDestination() {
  let zone = zoneHere(),
    best = Infinity,
    index = 0
  for (let [k, [, pose, x, z, q]] of places.entries()) {
    if (q !== zone) continue
    let p = doorways[pose],
      d = Math.min(Math.hypot(x - eye.x, z - eye.z), Math.hypot(p[0] - eye.x, p[2] - eye.z) + 0.16)
    if (d < best) {
      index = k
      best = d
    }
  }
  return index
}
function paperPins(zone, w, h, x0, z0, s) {
  let pins = '',
    result = []
  for (let [j, [name, k, x, z, local]] of places.entries()) {
    if (local !== zone) continue
    let a = 50 + ((x - x0) * 100 * s) / w,
      b = 50 + ((z - z0) * 100 * s) / h
    // Numbers in the tightly spaced clothing arcade fan out along fine leaders.
    let dx = 0,
      dy = 0
    if (zone === 'centre')
      [dx, dy] = {
        0: [4, -6],
        1: [-3, 4],
        2: [-3, 1.5],
        3: [2.6, 6],
        4: [-5.2, 6.3],
        5: [-1.4, -5.3],
        8: [6.1, -4.7],
      }[j] || [0, 0]
    if (zone === 'hall')
      [dx, dy] = { 12: [7, 6], 13: [-5, 7], 14: [-6, -7], 15: [5, 1], 16: [-7, -3], 17: [-3, 10] }[j] || [
        0, 0,
      ]
    if (EATERIES[zone]) [dx, dy] = { 18: [6, -3], 19: [6, 4], 20: [-7, -6], 21: [7, 7] }[j]
    if (zone === 'post') [dx, dy] = j === 10 ? [6, -1] : [-7, 2]
    if (zone === 'home') {
      dx = -6
      dy = 9
    }
    let u = clip(a + dx, 6, 94),
      v = clip(b + dy, 10, 90)
    result.push([(a / 100) * w, (b / 100) * h, (u / 100) * w, (v / 100) * h])
    pins +=
      '<button data-place="' +
      j +
      '" aria-label="' +
      name +
      '" title="' +
      name +
      '" style="left:' +
      u +
      '%;top:' +
      v +
      '%">' +
      (j + 1) +
      '</button>'
  }
  if (preparedPins !== zone) {
    $('#pins').innerHTML = pins
    preparedPins = zone
  }
  return result
}
function mapLayer(big = false) {
  const el = $(big ? '#plan' : '#compass')
  if (!el || el.hidden) return
  const w = el.width,
    h = el.height,
    c = el.getContext('2d')
  c.clearRect(0, 0, w, h)
  let zone = big ? places[nextPlace][4] : zoneHere()
  let [x0, z0, span] = big ? placeZones[zone] : [eye.x, eye.z, miniWidth[zone]],
    s = w / span
  let x = w * 0.5 + s * (eye.x - x0),
    y = h * 0.5 + s * (eye.z - z0)
  if (big) {
    if (!planBackground || planKey !== zone) {
      c.fillStyle = '#e9dcbc'
      c.fillRect(0, 0, w, h)
      c.lineWidth = 0.73
      c.strokeStyle = '#76634445'
      for (let j = 0; j < w; j += w / 16) {
        c.beginPath()
        c.moveTo(j, 0)
        c.lineTo(j, h)
        c.stroke()
      }
      for (let j = 0; j < h; j += w / 16) {
        c.beginPath()
        c.moveTo(0, j)
        c.lineTo(w, j)
        c.stroke()
      }
      drawPlan(c, zone, x0, z0, s, false)
      let pins = paperPins(zone, w, h, x0, z0, s)
      for (let [i, j, u, v] of pins) {
        c.lineWidth = 2.3
        c.strokeStyle = '#5e3c23b0'
        c.fillStyle = '#724125'
        c.beginPath()
        c.moveTo(u, v)
        c.lineTo(i, j)
        c.stroke()
        c.beginPath()
        c.arc(i, j, 4.4, 0, TAU)
        c.fill()
      }
      c.font = '25px STZhongsong,SimSun,serif'
      c.fillStyle = '#665637'
      c.textAlign = 'center'
      c.fillText('北', w - 40, 46)
      c.fillStyle = '#7c4e39'
      c.beginPath()
      c.moveTo(w - 40, 56)
      c.lineTo(w - 29, 95)
      c.lineTo(w - 40, 89)
      c.lineTo(w - 51, 95)
      c.closePath()
      c.fill()
      let mem = document.createElement('canvas')
      mem.width = w
      mem.height = h
      mem.getContext('2d').drawImage(el, 0, 0)
      planBackground = mem
      planKey = zone
    } else c.drawImage(planBackground, 0, 0)
    if (zone !== zoneHere() || x < 0 || y < 0 || x > w || y > h) return
  } else {
    c.save()
    c.translate(x, y)
    let r = x * 0.904
    for (let j = 0; j < 60; j++) {
      c.strokeStyle = j % 15 ? '#efd9ab75' : '#ffeece'
      c.lineWidth = j % 5 ? 1 : 1.951
      c.beginPath()
      c.moveTo(0, -r)
      c.lineTo(0, -r + (j % 15 === 0 ? 11 : j % 5 === 0 ? 7 : 4))
      c.stroke()
      c.rotate(TAU / 60)
    }
    c.beginPath()
    c.arc(0, 0, r * 0.968, 0, TAU)
    c.lineWidth = 1.5
    c.strokeStyle = '#e9d5a849'
    c.stroke()
    c.restore()
    c.save()
    c.beginPath()
    c.arc(x, y, x * 0.834, 0, TAU)
    c.clip()
    drawPlan(c, zone, x0, z0, s, true)
    if (trail.path.length) {
      c.beginPath()
      c.moveTo(x, y)
      for (let [u, v] of trail.path) c.lineTo(x + (u - eye.x) * s, y + (v - eye.z) * s)
      c.lineWidth = 3.3
      c.setLineDash([7, 6])
      c.strokeStyle = '#f9cc91'
      c.stroke()
      c.setLineDash([])
    }
    c.restore()
  }
  c.save()
  c.translate(x, y)
  c.rotate(eye.yaw)
  let len = big ? 67 : 111,
    wide = big ? 0.543 : 0.688
  const f = c.createRadialGradient(0, 0, 6, 0, 0, len)
  f.addColorStop(0, big ? '#234241cf' : '#ffe5afad')
  f.addColorStop(1, big ? '#36493509' : '#ffe5af00')
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, len, -Math.PI / 2 - wide, -Math.PI / 2 + wide)
  c.closePath()
  c.fillStyle = f
  c.fill()
  c.fillStyle = big ? '#132f2a' : '#ed9263'
  c.lineWidth = 3
  c.strokeStyle = '#fff3d2'
  c.beginPath()
  c.moveTo(0, -18)
  c.lineTo(11, 11)
  c.lineTo(0, 7)
  c.lineTo(-11, 11)
  c.closePath()
  c.fill()
  c.stroke()
  c.restore()
}
function initMap() {
  $('#destinations').innerHTML = places
    .map(([name], j) => '<button data-place="' + j + '"><span>' + (j + 1) + '</span>' + name + '</button>')
    .join('')
  setDestination(0)
  mapLayer()
}
function updateMap(force = false) {
  let name = playClock.live ? districtName(eye.x, eye.z) : '汕头小公园'
  if (name !== area || force) {
    $('#district').textContent = name
    area = name
    $('#chapterTop').textContent = playClock.live ? '汕头小公园　／　约 2000 年' : 'SWATOW　/　2000'
  }
  let key = [zoneHere(), eye.x.toFixed(1), eye.z.toFixed(1), eye.yaw.toFixed(2), trail.path.length].join('/')
  if (key === lastMap && !force) return
  if (hudState.showMap && !hudState.suppressed) mapLayer()
  if (activePanel === 'map') mapLayer(true)
  lastMap = key
}
function planTrip(j, foot) {
  if (trail.story) haltJourney(true)
  if (inspection.index >= 0) leaveSteps(false)
  let [name, mainPose, x, z, zone, desc, alt] = places[j],
    k = otherView && alt ? alt : mainPose,
    p = doorways[k]
  if (foot && canWalk(j)) {
    if (!sendWalker([p[0], p[2]], [p[3], p[4], p[5]])) {
      toast('路口有遮挡，可以选「直接到达」。')
      return
    }
    toast('走向' + name)
  } else {
    haltJourney(true)
    warp(k)
    if (zone === 'home') applyWeather(4)
    toast(name)
  }
  showPanel('')
  if (!foot && !coarse()) shortcutHint('单击街景环顾　·　C 蹲下　·　E 互动', 2830)
}

export {
  area,
  districtName,
  initMap,
  nearestDestination,
  nextPlace,
  otherView,
  places,
  planTrip,
  setDestination,
  skyPicks,
  updateMap,
  zoneHere,
}
