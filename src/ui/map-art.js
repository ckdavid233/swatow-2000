import { EATERIES } from '../shared/food-streets.js'
import { bearings, passage } from '../shared/geography.js'
import { STORE } from '../shared/department.js'
import { sceneAssets } from '../runtime/state.js'
import { TAU } from '../render/device.js'

// Paper plan in the same coordinates as navigation. The mini and large
// maps share paths and scale, but have different label and ink weights.
export function drawPlan(c, zone, x0, z0, s, mini) {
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
