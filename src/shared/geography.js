// Local east-positive / south-positive metres. The origin is the middle of the
// Zhongshan pavilion (OSM 532956287). Building entrances take precedence over pin centroids.
import { STORE } from './department.js'
import { EATERIES, eateryZone } from './food-streets.js'
const bearings = {
  ...EATERIES,
  hall: { name: '百货大楼营业厅', street: '安平路', x: STORE.x, z: STORE.z, angle: STORE.yaw },
  anping: { name: '百货大楼', street: '安平路 10 号', x: -19.2, z: 22.8, angle: 2.27 },
  guoping: { name: '飘香小食店', street: '国平路 39 号', x: 3.12, z: -79.25, angle: -Math.PI * 0.5 },
  xinguan: { name: '老妈宫粽球', street: '新关街 1–7 号', x: 136.22, z: 36.23, angle: 0.683 },
  post: { name: '安平邮局', street: '外马路 · 邮政总局大楼', x: 16.376, z: 261.522, angle: 0.0634 },
  temple: { name: '老妈宫', street: '升平路 · 天后宫', x: 168.83, z: 31.77, angle: -0.81 },
  home: { name: '中秋家宴', street: '骑楼二楼 · 故事场景', x: 23.5, z: -2.25, angle: -1.750649826587375 },
  centre: { name: '中山纪念亭', street: '小公园街心', x: 0, z: 0, angle: Math.PI },
}
function passage(key, u = 0, v = 0) {
  let { x, z, angle: a } = bearings[key]
  return [x + u * Math.cos(a) + v * Math.sin(a), z + v * Math.cos(a) - u * Math.sin(a)]
}
function localPlace(key, x, z) {
  let o = bearings[key],
    a = o.angle,
    dx = x - o.x,
    dz = z - o.z
  return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)]
}
function poseHere(key, u, y, v, U, Y, V, fov = 54) {
  let [x, z] = passage(key, u, v),
    [X, Z] = passage(key, U, V)
  return [x, y, z, X, Y, Z, fov]
}
function housePoint(u, y, v) {
  let [x, z] = passage('home', u, v)
  return [x, y, z]
}
function visitPlace(x, z) {
  const food = eateryZone(x, z)
  if (food) return food
  return z > 163
    ? 'post'
    : x > 98
      ? 'xinguan'
      : z < -53
        ? 'guoping'
        : x < -4 && z > 10.5
          ? 'anping'
          : 'centre'
}
function campusAt(x, z) {
  const food = eateryZone(x, z)
  if (food) return food
  return z > 163 ? 'post' : x > 98 ? 'xinguan' : 'centre'
}
function kitchenSite(x, z) {
  if (Math.hypot(x - bearings.guoping.x, z - bearings.guoping.z) < 0.46) return 'guoping'
  if (Math.hypot(x - bearings.xinguan.x, z - bearings.xinguan.z) < 0.46) return 'xinguan'
  return null
}
function districtDistance(x, z) {
  return Math.min(
    Math.hypot(x, z),
    Math.hypot(2.4 * (x + 3.6), z + 75) + 21,
    Math.hypot(x - 140, z - 36) + 21,
    Math.hypot(x - EATERIES.aixi.x, z - EATERIES.aixi.z) + 14,
    Math.hypot(x - EATERIES.shangping.x, z - EATERIES.shangping.z) + 14,
    Math.hypot(x - 16, z - 261) + 22,
  )
}
function innerKitchen(x, z) {
  for (let key of ['guoping', 'xinguan']) {
    let [a, b] = localPlace(key, x, z)
    if (Math.abs(a) < 2.753 && b <= 0.055 && b > -11.28) return key
  }
  return null
}

export {
  bearings,
  campusAt,
  districtDistance,
  housePoint,
  innerKitchen,
  kitchenSite,
  localPlace,
  passage,
  poseHere,
  visitPlace,
}
