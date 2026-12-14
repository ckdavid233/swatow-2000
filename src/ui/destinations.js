import { EATERIES, eateryZone } from '../shared/food-streets.js'
import { bearings, innerKitchen, localPlace, passage } from '../shared/geography.js'
import { haltJourney, player, sendWalker, trail } from '../gameplay/navigation.js'
import { doorways, eye } from '../camera/views.js'
import { $, $$, TAU, clip } from '../render/device.js'
import { hudState, playClock, sceneAssets } from '../runtime/state.js'
import { activePanel, applyWeather, coarse, shortcutHint, showPanel, toast, warp } from './panel.js'
import { inspection, leaveSteps } from './layers.js'
import { inHall, inStairs, toHall, cabSpace, STORE } from '../shared/department.js'

// Real local metres; cut between the unmodelled streets, never draw a fictitious route.
const places = [
  ['中山纪念亭', 0, 0.1, -6.2, 'centre', '街心 · 北面石阶上亭', 116, '看台阶'],
  ['亭里看街', 110, 0, 0.3, 'centre', '亭内 · 朝西南看百货大楼', 115, '看亭柱'],
  ['百货大楼', 117, -19.2, 22.8, 'centre', '安平路 · 从亭脚望向南生公司', 123, '侧面'],
  ['顺兴鞋店', 246, -28.375, -24.13, 'centre', '骑楼 · 找找鞋盒上写的尺码', 242, '街面'],
  ['金凤理发店', 145, -39.542, -24.55, 'centre', '骑楼 · 对着理发椅按 E 听剪刀声', 143, '街面'],
  ['小燕子童装', 254, -33.96, -24.52, 'centre', '骑楼 · 靠近窗边的缝纫机按 E', 159, '街面'],
  ['老妈宫粽球', 303, 136.22, 36.23, 'xinguan', '新关街 · 到柜台前按 E 掀蒸笼', 276, '灶台'],
  ['飘香小食店', 285, 3.12, -79.25, 'guoping', '国平路 · 穿过店门看瀑布屏风', 288, '店里'],
  ['公用电话', 28, -21.31, -23.74, 'centre', '食杂铺 · 红电话机旁按 E 拿起听筒', 24, '街面'],
  ['邮政总局大楼', 307, 16.376, 261.522, 'post', '外马路 · 穿过柱廊进营业大厅', 310, '门前'],
  ['信函柜台', 319, 15.95, 254.33, 'post', '邮政总局 · 对着柜台上的邮戳按 E', 317, '大厅'],
  [
    '中秋家宴',
    397,
    ...passage('home', 0.414, -1.067),
    'home',
    '骑楼二楼 · 在桌上读信，转身看电视',
    390,
    '客厅',
  ],
  [
    '百货营业厅',
    410,
    ...passage('hall', 0.05, -4.96),
    'hall',
    '安平路 · 穿过木门，在楼下看看老柜台',
    411,
    '内厅',
  ],
  [
    '老电梯',
    412,
    ...passage('hall', -2.77, -15.19),
    'hall',
    '对着电梯按 E，进轿厢再按一次选楼层',
    416,
    '二楼',
  ],
  [
    '哈哈镜',
    414,
    ...passage('hall', 4.63, -16.364),
    'hall',
    '走楼梯到半层，按 E 看看镜子里的骑楼',
    413,
    '楼梯口',
  ],
  [
    '百货二楼',
    415,
    ...passage('hall', 5.32, -8.02),
    'hall',
    '针织与玩具 · 从天井看吊灯，转身望街心',
    417,
    '窗外',
  ],
  [
    '发条小巴',
    419,
    ...passage('hall', 9.741, -11.617),
    'hall',
    '二楼玩具柜 · 对着微缩小公园按 E 上发条',
    420,
    '近处',
  ],
  [
    '收音机柜台',
    422,
    ...passage('hall', -2.746, -7.499),
    'hall',
    '一楼家电柜 · 按 E 转动调频旋钮，听一段小曲',
    426,
    '过道',
  ],
  [
    '爱西饺面店',
    440,
    ...passage('aixi', -1.69, -1.258),
    'aixi',
    '国平路 · 左边灶台前按 E 提面捞',
    441,
    '灶台',
  ],
  [
    '爱西干面',
    442,
    ...passage('aixi', 2.293, -1.329),
    'aixi',
    '右边第一桌 · 对着碗按 E 坐下吃干面',
    447,
    '店堂',
  ],
  [
    '商平无米粿',
    450,
    ...passage('shangping', 0.514, -0.591),
    'shangping',
    '商平路 · 到黑铁锅前按 E 翻一只粿',
    451,
    '铁锅',
  ],
  [
    '檐下的圆桌',
    452,
    ...passage('shangping', -1.364, 1.163),
    'shangping',
    '商平路 · 按 E 坐下，蘸一点辣酱',
    457,
    '店里',
  ],
]
const placeZones = {
  aixi: [...passage('aixi', 0, 0), 22.9, '国平路 · 爱西'],
  shangping: [...passage('shangping', 0, 0), 19.8, '商平路 · 无米粿'],
  hall: [...passage('hall', 0, -9.45), 39.1, '百货大楼 · 营业厅'],
  centre: [-3.813, -1.573, 116, '街心与骑楼'],
  guoping: [1.815, -79.421, 47, '国平路'],
  xinguan: [134.049, 36.766, 52, '新关街'],
  post: [16.557, 265.25, 63, '外马路'],
  home: [27.394, -1.623, 15.53, '骑楼二楼'],
}
const miniWidth = {
  aixi: 16.2,
  shangping: 15.2,
  hall: 29.8,
  centre: 61,
  guoping: 42,
  xinguan: 37,
  post: 47,
  home: 13.6,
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
function drawPlan(c, zone, x0, z0, s, mini) {
  const { width: w, height: h } = c.canvas,
    r = mini ? 1.01 : 0.99
  c.save()
  c.translate(w * 0.5, h * 0.5)
  c.scale(s, s)
  c.translate(-x0, -z0)
  const dark = mini ? '#f1dfbf95' : '#89724d',
    lit = mini ? '#f1dbb934' : '#c7b795'
  function path(a, line, t = 0.14, fill = null, loop = false) {
    c.beginPath()
    for (let [k, p] of a.entries())
      if (k === 0) c.moveTo(...p)
      else c.lineTo(...p)
    if (loop) c.closePath()
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (line) {
      c.strokeStyle = line
      c.lineWidth = t
      c.stroke()
    }
  }
  function circle(x, z, r, fill, stroke = null, line = 0.09) {
    c.beginPath()
    c.arc(x, z, r, 0, TAU)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = line
      c.stroke()
    }
  }
  function area(x, z, W, D, a, col, line, t = 0.1) {
    c.save()
    c.translate(x, z)
    c.rotate(-a)
    c.fillStyle = col
    c.fillRect(-W, -D, W * 2, D * 2)
    if (line) {
      c.strokeStyle = line
      c.lineWidth = t
      c.strokeRect(-W, -D, W * 2, D * 2)
    }
    c.restore()
  }
  if (EATERIES[zone]) {
    const shop = EATERIES[zone],
      pt = (u, v) => passage(zone, u, v)
    const W = shop.width * 0.5,
      angle = shop.angle
    const fill = mini ? '#d9c49f28' : '#dacaa8',
      solid = mini ? '#ebd9985d' : '#ae9472'
    for (let s of [-1, 1]) area(...pt(s * (W + 4), -3.9), 4, 3.9, angle, lit, dark, 0.076)
    path([pt(-W, 0), pt(-W, -shop.depth), pt(W, -shop.depth), pt(W, 0)], dark, 0.123, fill)
    path([pt(-14, shop.arcade), pt(14, shop.arcade)], dark, 0.077)
    path([pt(-14, shop.streetWidth - 1.46), pt(14, shop.streetWidth - 1.46)], dark, 0.091)
    if (zone === 'aixi') {
      area(...pt(-1.881, -1.316), 1.542, 0.536, angle, solid, dark, 0.062)
      area(...pt(0, 0), 0.294, 0.329, angle, solid, dark, 0.071)
      for (let [x, z] of [
        [2.29, -1.33],
        [2.45, -3.73],
        [0.742, -5.652],
        [2.588, -6.476],
        [0.192, -3.427],
      ])
        area(...pt(x, z), 0.487, 0.361, angle, solid, dark, 0.059)
    } else {
      area(...pt(1.057, -0.611), 1.092, 0.539, angle, solid, dark, 0.064)
      area(...pt(-1.118, -0.952), 0.989, 0.49, angle, solid, dark, 0.061)
      for (let [x, z] of [
        [-1.36, 1.16],
        [1.57, 1.596],
        [1.213, -3.432],
        [-1.289, -3.85],
        [0.827, -5.81],
      ])
        circle(...pt(x, z), 0.39, solid, dark, 0.052)
    }
  } else if (zone === 'hall') {
    const pt = (u, v) => passage('hall', u, v)
    const angle = STORE.yaw
    const inside = mini ? '#f1dfbf21' : '#d5c4a3'
    const exterior = Array.from({ length: 8 }, (_, i) => {
      let a = (i - 3.5) * STORE.bayAngle
      return pt(24.8 * Math.sin(a), 24.8 * (Math.cos(a) - 1))
    })
    path([...exterior, pt(13.37, -18.84), pt(-13.37, -18.84)], dark, 0.134, inside, true)
    for (let [u, v, W, D] of [
      [4.63, -13.37, 2.09, 3.12],
      [-2.77, -16.59, 1.973, 1.35],
      [-1.76, -8.189, 3.5, 1.453],
    ])
      area(...pt(u, v), W, D, angle, mini ? '#18464e88' : '#ac9d80', dark, 0.103)
    for (let i = 0; i < 13; i++)
      path([pt(2.57, -10.25 - 0.296 * i), pt(6.692, -10.25 - 0.296 * i)], dark, 0.048)
    for (let u of [-11.44, -5.735, 2.146, 7.653, 11.749])
      for (let v of [-10.04, -15.142]) area(...pt(u, v), 0.267, 0.267, angle, dark, dark, 0.032)
  } else if (zone === 'home') {
    let [x, z] = passage('home', 0, -4.33)
    area(x, z, 2.534, 4.31, bearings.home.angle, mini ? '#c6b89d1a' : '#ddcfab', dark, 0.057)
    for (let [u, v, a, b, k] of [
      [0.414, -1.067, 0.827, 0.63, -0.242],
      [2.21, -4.19, 0.301, 0.97, 0],
      [-0.871, -4.73, 0.311, 0.656, -0.042],
      [-2.033, -4.03, 0.339, 0.93, -0.018],
      [-1.493, -6.563, 0.413, 0.346, 0.368],
      [-1.64, -2.861, 0.417, 0.381, -0.617],
      [-0.83, -8.37, 1.022, 0.191, 0.0],
    ]) {
      area(
        ...passage('home', u, v),
        a,
        b,
        bearings.home.angle + k,
        mini ? '#d3c58561' : '#a99068',
        dark,
        0.021,
      )
    }
  } else {
    // Real frontage baselines and arcades, including the separate postal square.
    for (let [[x, _, z], a, W, id, big] of sceneAssets.world.facings) {
      if (Math.abs(x - x0) > (w / s) * 0.59 + 12 || Math.abs(z - z0) > (h / s) * 0.69 + 13) continue
      let pt = (u, v) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v]
      let k = W / 2,
        d = big ? 10.7 : 9.92
      path([pt(-k, 0), pt(k, 0), pt(k, -d), pt(-k, -d)], dark, 0.09, mini ? lit : big ? '#b49d75' : lit, true)
      path([pt(-k, 0), pt(k, 0)], dark, 0.274)
      path([pt(-k, -2.07), pt(k, -2.07)], mini ? '#eccfa73d' : '#7d684781', 0.117)
    }
    if (zone === 'post') {
      const pt = (u, v) => passage('post', u, v),
        a = bearings.post.angle
      path([pt(-13.25, 0), pt(13.25, 0), pt(13.25, -16.4), pt(-13.25, -16.4)], dark, 0.125, lit, true)
      area(...pt(0, -4.99), 5.773, 4.93, a, mini ? '#202f2b' : '#dbca9d', dark, 0.133)
      area(...pt(0, -7.33), 5.26, 0.418, a, mini ? '#e7ce95' : '#926143', dark, 0.069)
      path([pt(-15.63, 14.77), pt(15.63, 14.77)], dark, 0.12)
      for (let k of [-11.223, -7.586, -5.199, -2.017, 2.017, 5.199, 7.586, 11.223])
        circle(...pt(k, 0.039), 0.59, dark)
      for (let j = 0; j < 3; j++) path([pt(-6, 0.63 + j * 0.32), pt(6, 0.63 + j * 0.32)], dark, 0.096)
    }
    if (zone === 'centre' || zone === 'guoping') {
      circle(0, 0, 13.42, mini ? '#e9cd9e1c' : '#d5c7a7', dark, 0.206)
      for (let j = 0; j < 8; j++)
        path(
          [
            [0, 0],
            [Math.sin(((j + 0.5) * Math.PI) / 4) * 13.25, Math.cos(((j + 0.5) * Math.PI) / 4) * 13.25],
          ],
          dark,
          0.113,
        )
      const oct = (r) =>
        Array.from({ length: 8 }, (_, j) => [
          r * Math.cos((Math.PI / 4) * (j + 0.5)),
          r * Math.sin((Math.PI / 4) * (j + 0.5)),
        ])
      path(oct(6.17), dark, 0.135, mini ? '#895837' : '#ba7850', true)
      path(oct(4.4), dark, 0.142, mini ? '#ac704b' : '#914531', true)
      let o = bearings.anping
      path(
        [
          [-10.9, 30.52],
          [-11.3, 25.75],
          [-15.11, 19.56],
          [-23.34, 13.35],
          [-29.07, 16.36],
          [-17.155, 34.5],
        ],
        dark,
        0.138,
        mini ? '#d3b37152' : '#bb8a63',
        true,
      )
    }
    for (let [x, z, R] of sceneAssets.world.trees || []) {
      if (Math.hypot(x - x0, z - z0) < w / s)
        circle(x, z, R * 0.665, mini ? '#93a86e70' : '#728864b0', mini ? '#b6c98aa7' : '#778060', 0.112)
    }
    for (let [x, z, W, D, y, stage] of sceneAssets.world.boxes) {
      if (stage < 502 || stage > 504 || Math.hypot(x - x0, z - z0) > w / s) continue
      area(x, z, W, D, y, mini ? '#daba81a4' : '#745e4180')
    }
  }
  c.restore()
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
