import { haltJourney } from '../gameplay/navigation.js'
import { eye } from '../camera/views.js'
import { drawState, playClock } from '../runtime/state.js'
import { $, $$ } from './dom.js'
import { config } from '../runtime/options.js'
import { player } from '../gameplay/walker.js'
import { svg } from './icons.js'
import { toast } from './feedback.js'
import { freeSpot, resetWalker } from '../gameplay/motion.js'
import { activePanel } from './drawer.js'

let applyWeather, showPanel, syncAll, warp
export function connectInspection(actions) {
  ;({ applyWeather, showPanel, syncAll, warp } = actions)
}
// A review mode in the same metric world. No videos or screenshots behind any stage.
const groups = [
  [
    '街区搭建',
    [
      ['路基与铺装', '先定街心的八角台基。看台阶一层层抬高，骑楼的地砖沿路口转弯。', 51, 1],
      ['首层砌筑', '沿五个路口立起柱廊。走进柱间，能从这条骑楼看穿下一条。', 51, 1],
      ['窗套与柱身', '把楼层、窗扇、楣线和遮阳百叶叠上去，留意街角的转折。', 51, 1],
      ['屋面与檐口', '补上女儿墙、屋脊和层层出挑的檐口。抬头看檐底也有结构。', 51, 1],
      ['铺面与招幌', '铁闸落在骑楼里面，店招安在梁外。字面、底板和外框分别定位。', 51, 1],
      ['摊档与灯柱', '摆上街心的长凳、灯柱与手推车。街角开始有遮挡和前后层次。', 51, 1],
      ['街角全貌', '把远处的建筑接上，让视线沿街道往远处走。', 51, 1],
    ],
  ],
  [
    '杆线架设',
    [
      ['电杆与横担', '先立水泥杆，按街道走向转动每一根横担。', 39, 0],
      ['瓷瓶与灯臂', '电线上端有绝缘瓷瓶，灯臂、抱箍和检修盒沿杆身安装。', 39, 0],
      ['架空线路', '顺着瓷瓶把线牵到街道对面。跨距不同，下垂的弧度也变。', 39, 0],
    ],
  ],
  [
    '树梢与风',
    [
      ['树干与分枝', '榕树从板根长到分叉，气根从枝条垂下来。', 40, 0],
      ['枝梢与叶片', '多层叶簇围住枝梢，在树冠之间留出透光的空隙。', 40, 0],
      ['风动传递', '看高处细枝先动，末端的叶子比树干多摇晃一点。', 40, 0],
      ['街边阵风', '低头看看树池边的落叶，抬头看风把零星叶片送过路面。', 41, 0],
    ],
  ],
  [
    '市井摊铺',
    [
      ['时令果蔬档', '潮州柑、叶菜、竹筐和盘秤各占一块地方。绕过雨棚，看看秤的背面。', 26, 2],
      ['街边灶台', '来到新关街，看看做旧的灶台、蒸笼、酱碟和柜台后面的拱门。', 276, 2],
      ['食杂店与公用电话', '低头看玻璃柜的分格，抬头看袋装零食，再去试试红色公用电话。', 29, 2],
    ],
  ],
  [
    '街头车辆',
    [
      ['通勤自行车', '轮圈里的辐条交错穿过。车筐、脚踏和撑脚都能从背面看。', 47, 0],
      ['运菜三轮车', '在后轴上架一个旧木车斗。秤旁的柑橘也有一筐在车上。', 27, 2],
      ['老式面包车', '从侧面看进去，车窗里有座椅和仪表台，车顶有装货架。', 21, 2],
      ['夏利式出租车', '看车顶标志和引擎盖上的倒影，绕到侧窗，反光里会出现另一段街。', 19, 2],
    ],
  ],
  [
    '几何与材质',
    [
      ['白模', '先去掉表面颜色，只看檐口、柱廊和街道的体积。', 46, 0],
      ['世界空间法线', '颜色表明表面朝向。换个位置看，固定墙面的法线颜色保持不变。', 46, 0],
      ['基础色', '关掉光照和后期，留下墙、木、瓦、地面和招牌原有的颜色。', 46, 0],
      ['粗糙度', '浅处粗糙，深处光滑。观察积水与旁边的沥青有什么差别。', 46, 0],
    ],
  ],
  [
    '招牌做旧',
    [
      ['铁皮底漆', '先铺一层有颜色的底漆，保留金属框与螺钉。', 37, 2],
      ['上字与套色', '在底板上写店名，字色与边框分开处理。', 37, 2],
      ['日晒与粉化', '把受光处的颜色慢慢晒淡，保留凹处的深色。', 37, 2],
      ['烟尘与雨痕', '沿上沿压一层积灰，雨水往下流，留下深浅不一的痕迹。', 37, 2],
      ['漆面剥落与锈蚀', '从边角开始掉漆，露出氧化的褐色底材。', 37, 2],
    ],
  ],
  [
    '路面分层',
    [
      ['沉降与路拱', '低头看路面的起伏，街沿和路中高低有别。', 38, 2],
      ['沥青与石材', '把沥青、街沿石、街心石砖分开铺在各自的网格上。', 38, 2],
      ['冲刷与磨损', '叠加磨损的颗粒、裂纹和细小凹凸。', 38, 2],
      ['修补与回填', '换过的沥青带着另一种颜色，补丁边缘的接缝更深。', 38, 2],
      ['积泥与车辙', '轮迹随街心转弯，靠近沟边的路面多留一点泥。', 38, 2],
      ['吸水与润湿', '雨先让沥青变深，再慢慢把粗糙表面润湿。', 38, 2],
      ['低洼积水', '水往凹处汇。先看积水的分布，下一步再接入倒影。', 38, 2],
      ['倒影', '重新从镜像机位画一遍街景，按粗糙度和积水深浅混合。试试左右移动。', 38, 2],
    ],
  ],
  [
    '雨与积水',
    [
      ['雨棚滴水', '水从棚布下沿落下，越接近地面，速度越快。', 42, 2],
      ['积水波纹', '雨点在水面晕开，光的倒影会被细小水纹打散。', 38, 2],
      ['雨击与溅水', '雨丝在街灯下更亮，碰到屋檐便停下，落地处有小小的飞溅。', 38, 2],
    ],
  ],
  [
    '光照合成',
    [
      ['太阳直射', '只看太阳和它投下的影子。檐下没有直射光，暂时是暗的。', 46, 0],
      ['天光与间接光', '引入天空和环境反射的光。墙角、桌底和柱脚收到的光更少。', 46, 0],
      ['店灯与窗光', '单独点亮街灯和小店的灯，看暖光落在墙面和雨棚上。', 46, 0],
      ['镜面反射', '只保留表面的高光。车漆、玻璃与积水会接住不同方向的光。', 46, 0],
      ['表面合成', '把漫反射、镜面反射和发光物相加，恢复物体的亮暗。', 46, 0],
      ['体积散射', '单独显示空气里的光。顺着街道望去，远处的薄雾更厚。', 46, 0],
      ['光照合成', '把受光的表面放回天空与薄雾之中。', 46, 0],
    ],
  ],
  [
    '镜头与调色',
    [
      ['镜头散射前', '先看高亮处的边界。灯泡和金属的反光此时还很硬。', 0, 3],
      ['杂散光分量', '只留下最亮的部分，把它们沿两个方向柔化。', 0, 3],
      ['镜头散射合成', '把柔光叠回画面。球灯外有了小小的光晕。', 0, 3],
      ['感光阵列', '放大红、绿、蓝滤色单元，演示相机怎样分别记录颜色。', 0, 3],
      ['影调与色彩', '收住高光，保留暗部层次。天空往冷处走，店灯留一点金色。', 0, 3],
    ],
  ],
]
const steps = groups.flatMap(([group, row], i) =>
  row.map(([title, explain, pose, weather], j) => ({
    title,
    explain,
    pose,
    weather,
    group,
    no: i + 1,
    part: j + 1,
    id: (i + 1) * 100 + j + 1,
  })),
)
const inspection = { index: -1, lock: false, auto: false, pending: 0, original: null }
const two = (n) => String(n).padStart(2, '0')
function inspectionUI() {
  let a = inspection,
    k = a.index
  if (k < 0) {
    $('#workBrief').hidden = true
    return
  }
  let s = steps[k]
  $('[data-do=localStudy] span').textContent = s.id === 601 ? '恢复材质与光线' : '原地切换白模'
  $('#workBrief').hidden = activePanel === 'making'
  $('#briefStep').textContent = two(s.no) + '.' + s.part + '　' + s.title
  $('#workCount').textContent = '第 ' + two(k + 1) + ' 步　/　共 ' + steps.length + ' 步'
  $('#pickGroup').value = s.no
  $('#stitch').innerHTML = groups.map((_, j) => '<i class="' + (j < s.no ? 'done' : '') + '"></i>').join('')
  let first = k - s.part + 1
  $('#lines').innerHTML = groups[s.no - 1][1]
    .map(
      ([label], j) =>
        '<button data-stage="' +
        (first + j) +
        '" class="' +
        (j === s.part - 1 ? 'selected' : '') +
        '"><span>' +
        two(s.no) +
        '.' +
        (j + 1) +
        '</span>' +
        label +
        '</button>',
    )
    .join('')
  $('#process').textContent = s.explain
  $$('[data-do=prev]').forEach((e) => (e.disabled = k === 0))
  for (let b of $$('[data-do=next]')) {
    if (b.closest('#panel')) b.innerHTML = (k === steps.length - 1 ? '完成' : '下一步') + svg('next')
  }
  let b = $('[data-do=lock]')
  b.classList.toggle('active', a.lock)
  b.innerHTML = svg(a.lock ? 'lock' : 'unlock') + '<span>' + (a.lock ? '已固定机位' : '固定机位') + '</span>'
  b = $('[data-do=autoBuild]')
  b.classList.toggle('active', a.auto)
  b.innerHTML = svg(a.auto ? 'pause' : 'play') + '<span>' + (a.auto ? '暂停演示' : '自动演示') + '</span>'
}
function writeStageMode(k, advance = false) {
  let a = inspection
  if (k < 0) return
  if (k >= steps.length) {
    leaveSteps(true)
    showPanel('')
    toast('已回到完整街景')
    return
  }
  if (!a.original) {
    haltJourney(true)
    a.original = { eye: { ...eye }, room: player.room, original: { ...config } }
  }
  let s = steps[k],
    prev = steps[a.index]
  a.index = k
  if (!advance) a.auto = false
  a.pending = playClock.simTime + 4.48
  config.stage = s.id
  if (!a.lock) {
    if (prev?.pose !== s.pose) warp(s.pose, false)
    if (!prev || prev.weather !== s.weather || s.no !== prev.no) applyWeather(s.weather, true)
  }
  if (!freeSpot(eye.x, eye.z)) resetWalker(true)
  if (s.no === 10 && !a.lock) {
    config.lights = 1
    config.azimuth = 36
    config.manualSun = 34
  }
  drawState.shadowDirty = true
  drawState.dirty = true
  inspectionUI()
}
function leaveSteps(reset = true) {
  let a = inspection
  if (a.index < 0) return
  let v = a.original
  let wasView = a.lock
  a.index = -1
  a.auto = false
  a.original = null
  a.lock = false
  if (reset && v) {
    if (!wasView || (eye.y > 4.16 && !player.room)) {
      Object.assign(eye, v.eye)
      player.room = v.room
    }
    Object.assign(config, v.original)
  }
  config.stage = 0
  resetWalker(true)
  syncAll()
  drawState.shadowDirty = true
  drawState.dirty = true
  inspectionUI()
}
function stepTime() {
  if (inspection.auto && playClock.simTime >= inspection.pending) writeStageMode(inspection.index + 1, true)
}
function prepareInspection() {
  $('#pickGroup').innerHTML = groups
    .map(([group, _], j) => '<option value="' + (j + 1) + '">' + two(j + 1) + '　' + group + '</option>')
    .join('')
  $('#pickGroup').addEventListener('change', (e) => {
    let k = steps.findIndex((v) => v.no === Number(e.target.value))
    writeStageMode(k)
    e.target.blur()
  })
}

// Compare on the user's exact camera and storey. This is deliberately
// separate from the itinerary's wide aerial assembly shot.
function localStudy() {
  let a = inspection
  if (a.index >= 0 && config.stage === 601) {
    leaveSteps(true)
    showPanel('')
    toast('完整街景　·　T 切换白模', 1740)
    return
  }
  if (a.index >= 0 && a.original) {
    Object.assign(eye, a.original.eye)
    player.room = a.original.room
    Object.assign(config, a.original.original)
    resetWalker(true)
  }
  haltJourney(true)
  a.auto = false
  a.lock = true
  let k = steps.findIndex((s) => s.id === 601)
  writeStageMode(k)
  showPanel('')
  toast('原地白模　·　T 恢复材质与光线', 2070)
}

export {
  inspection,
  inspectionUI,
  leaveSteps,
  localStudy,
  prepareInspection,
  stepTime,
  steps,
  two,
  writeStageMode,
}
