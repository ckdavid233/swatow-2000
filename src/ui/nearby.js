import { housePoint } from '../shared/geography.js'
import { hudState, playClock, pointerState, sceneAssets } from '../runtime/state.js'
import { applyWeather, warp } from './panel.js'
import { inspection, leaveSteps } from './layers.js'
import { eye } from '../camera/views.js'
import { objectLabel, startInteraction } from '../gameplay/interaction.js'
import { fromHall, STAIR, LIFT, TOY } from '../shared/department.js'
import { inCar } from '../gameplay/department.js'
import { sitting as seat } from '../gameplay/dining.js'
import { foodPoint, AIXI, SHANG } from '../shared/food-streets.js'
import { $ } from './dom.js'
import { player, trail } from '../gameplay/walker.js'
import { storyNote, toast } from './feedback.js'
import { activePanel } from './drawer.js'

let objects = []
const cabPrompt = { name: '选楼层', code: 'lift' }
function actionObjects() {
  objects.length = 0
  let p = (name, code, x, y, z, w, caption = '', room = false, face = 0.852) =>
    objects.push({ name, code, x, y, z, w, caption, room, face })
  let home = (name, code, x, y, z, w, caption = '', face = 0.852) =>
    p(name, code, ...housePoint(x, y, z), w, caption, true, face)
  p(
    '提起面捞',
    'skimmer',
    ...foodPoint('aixi', -1.561, 1.243, -1.221),
    3.07,
    '“干面一碗，汤另上。”',
    false,
    0.728,
  )
  p(
    '坐下，挑一箸干面',
    'tasteNoodles',
    ...foodPoint('aixi', ...AIXI.table),
    2.023,
    '阿妈把碗里的肉片，一片一片夹给我。',
    false,
    0.807,
  )
  p(
    '给无米粿翻面',
    'griddle',
    ...foodPoint('shangping', 0.572, 1.138, -0.521),
    3.147,
    '“再煎一下，边仔脆脆的。”',
    false,
    0.746,
  )
  p(
    '坐下，夹一只粿蘸辣酱',
    'tasteCake',
    ...foodPoint('shangping', ...SHANG.table),
    1.997,
    '刚起锅，趁热食。',
    false,
    0.813,
  )
  for (let n of [0, 1]) {
    p(
      '按下电梯钮',
      'lift',
      ...fromHall(LIFT.x + 1.103, 1.411 + n * 4.36, LIFT.front + 0.262),
      4.42,
      '',
      false,
      0.708,
    )
    p('按下电梯钮', 'lift', ...fromHall(LIFT.x, 1.654 + n * 4.36, LIFT.front + 0.12), 4.762, '', false, 0.734)
  }
  p(
    '给小巴上发条',
    'clockwork',
    ...fromHall(TOY.x, 5.671, TOY.z),
    3.43,
    '一圈又一圈。车走得真慢，那时候也不着急。',
    false,
    0.721,
  )
  p('转动调频旋钮', 'dial', ...fromHall(-2.746, 1.333, -7.499), 2.966, '', false, 0.741)
  p('拨一拨算盘', 'abacus', ...fromHall(0.781, 1.189, -13.717), 2.024, '', false, 0.831)
  p(
    '凑近哈哈镜',
    'funny',
    ...fromHall(STAIR.x, STAIR.mirrorY, STAIR.mirrorZ),
    3.776,
    '“阿妈，快来照。腿变到这么长！”',
    false,
    0.717,
  )
  p('拿起听筒', 'telephone', -21.326, 1.646, -23.716, 2.851, '“阿妈，落雨了。我就转去。”')
  p('听听理发剪', 'cut', -39.484, 1.448, -28.045, 3.982, '“剪短一点，开学就不用再剪了。”', false, 0.808)
  p('踩一踩缝纫机', 'sew', -35.73, 1.048, -26.929, 3.181, '阿妈说，袖子长一点没事。')
  p('看看鞋盒', 'shoes', -30.033, 1.061, -27.957, 3.379, '三十四码。后跟，还能塞进一根手指。')
  p('读灯谜会的告示', 'flyer', -31.179, 1.683, -21.152, 2.723, '农历八月十五日晚，亭脚猜灯谜。')
  p('掀开蒸笼', 'steam', 132.481, 1.568, 34.616, 3.549, '', false, 0.803)
  p('轻叩碗边', 'tea', 9.263, 1.026, -80.627, 2.438, '碗仔在内，入来坐。')
  p('夹一双箸', 'tea', 6.546, 1.462, -80.524, 1.97, '慢慢食，唔使急。')
  p('给家书盖邮戳', 'post', 15.981, 1.604, 254.331, 3.944, '', false, 0.819)
  p('翻起三轮车座垫', 'buggy', -29.698, 0.704, -19.267, 2.712)
  p(
    '看一眼明信片',
    'letter',
    16.203,
    1.589,
    254.291,
    1.459,
    '阿妈，十五我转厝。碗箸，多摆一副。',
    false,
    0.988,
  )
  home('打开电视', 'television', 2.028, 5.606, -4.338, 3.319, '', 0.82)
  home('读一读家书', 'letter', 0.112, 5.475, -1.539, 2.872, '阿妈，十五我转厝。碗箸，多摆一副。', 0.826)
  home('翻看日历', 'day', 2.53, 6.276, -2.464, 2.6, '九月十二日。八月十五，中秋。')
  home('回到街上', 'street', 1.262, 5.927, -8.49, 2.916, '', 0.796)
  home('听一声杯响', 'tea', -0.934, 5.291, -4.549, 1.723, '茶还温着。')
  p('上楼吃团圆饭', 'supper', 24.331, 1.882, -2.048, 3.64, '', false, 0.942)
  for (let [x, z, w, h, a, k] of sceneAssets.world.boxes)
    if (k === 501 || (k === 502 && h < 0.3))
      p(
        '拨一下车铃',
        'bicycle',
        x + 0.259 * Math.cos(a),
        1.076,
        z - 0.259 * Math.sin(a),
        2.064,
        '',
        false,
        0.933,
      )
}

function proximal() {
  if (!playClock.live || hudState.suppressed || trail.story || activePanel || inspection.index >= 0) {
    pointerState.hovering = null
    $('#action').hidden = true
    return
  }
  let x = eye.x,
    z = eye.z,
    y = eye.y
  let ux = Math.sin(eye.yaw) * Math.cos(eye.pitch),
    uy = Math.sin(eye.pitch),
    uz = -Math.cos(eye.yaw) * Math.cos(eye.pitch)
  let item = null,
    score = 0.694
  for (let a of objects) {
    let dx = a.x - x,
      dz = a.z - z,
      dy = a.y - y,
      d = Math.hypot(dx, dz, dy)
    if (d > a.w || !!a.room !== player.room) continue
    let k = (dx * ux + dy * uy + dz * uz) / (d + 0.001)
    if (k > score && k > (a.face || 0.768)) {
      score = k
      item = a
    }
  }
  if (seat.code) item = objects.find((a) => a.code === seat.code)
  if (inCar(player)) item = cabPrompt
  if (item?.code === 'lift' && item !== cabPrompt && Math.abs(item.y - eye.y) > 2.5) item = null
  if (pointerState.hovering !== item) {
    pointerState.hovering = item
    $('#action').hidden = !item
    if (item) {
      $('#hint').classList.remove('on')
      $('#action span').textContent = objectLabel(item)
    }
  }
}
function touchObject() {
  if (pointerState.hovering) {
    let a = pointerState.hovering
    if (a.code === 'supper' || a.code === 'street') {
      leaveSteps(false)
      if (a.code === 'supper') {
        warp(397)
        applyWeather(4)
        storyNote('十五了，碗箸多摆了一副。')
      } else {
        warp(8)
        storyNote('回到骑楼下。')
      }
      pointerState.hovering = null
      $('#action').hidden = true
      return
    }
    if (startInteraction(a.code, true, a) && a.caption) storyNote(a.caption, 3070)
  } else if (playClock.live) toast('走近物件再按 E。试试邮戳、蒸笼或公用电话。')
}

export { actionObjects, objects, proximal, touchObject }
