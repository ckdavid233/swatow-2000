import { canvasTex, getMaterial } from '../scene/core/geometry.js'

// Four hand-set cement tiles meet to form one rosette. Hairlines and chips use a
// separate random stream so a new fleck does not move any object in the world.
function flowerTiles() {
  return canvasTex(1024, 1024, (g, w, h) => {
    let s = 88531
    const random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 0x100000000
    function disk(x, y, r, fill) {
      g.fillStyle = fill
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      g.fill()
    }
    function petal(d, a, b, c, tone) {
      g.fillStyle = tone
      g.beginPath()
      g.moveTo(0, d)
      g.bezierCurveTo(-a, d + b * 0.23, -a * 0.93, d + b * 0.61, 0, d + b)
      g.bezierCurveTo(a * 0.93, d + b * 0.61, a, d + b * 0.23, 0, d)
      g.fill()
      g.fillStyle = c
      g.beginPath()
      g.moveTo(0, d + 7)
      g.lineTo(3, d + b * 0.36)
      g.lineTo(0, d + b * 0.815)
      g.lineTo(-3, d + b * 0.47)
      g.fill()
    }
    g.fillStyle = '#c6b998'
    g.fillRect(0, 0, w, h)
    for (let y = 0; y <= 2; y++)
      for (let x = 0; x <= 2; x++) {
        const cx = 512 * x,
          cy = 512 * y
        disk(cx, cy, 177, '#817558')
        disk(cx, cy, 171, '#e2d0a4')
        disk(cx, cy, 157, '#32554c')
        disk(cx, cy, 149, '#ad946a')
        disk(cx, cy, 142, '#d6c5a2')
        g.save()
        g.translate(cx, cy)
        for (let i = 0; i < 8; i++) {
          g.rotate(Math.PI / 4)
          petal(22, 36, 106, '#d3b783', i % 2 === 0 ? '#3b6057' : '#974e38')
          g.save()
          g.rotate(Math.PI / 8)
          disk(0, 119, 8, '#815035')
          g.restore()
          if (i % 2 === 0) {
            disk(0, 232, 39, '#385249')
            disk(0, 232, 31, '#bea981')
            disk(0, 232, 20, '#824839')
            g.save()
            g.rotate(Math.PI / 4)
            petal(183, 44, 121, '#ddcca1', '#3e6058')
            g.rotate(0.189)
            petal(188, 17, 66, '#d1c69a', '#ae6243')
            g.rotate(-0.378)
            petal(188, 17, 66, '#d1c69a', '#ae6243')
            g.restore()
          }
        }
        disk(0, 0, 32, '#b59353')
        disk(0, 0, 24, '#792f1e')
        disk(0, 0, 17, '#d8b979')
        g.restore()
      }
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        let x = i * 256,
          y = j * 256
        g.fillStyle = random() > 0.7 ? '#eee0ac13' : '#502b1710'
        g.fillRect(x, y, 256, 256)
        g.strokeStyle = '#544b3e'
        g.lineWidth = 1.55
        g.strokeRect(x + 1, y + 1, 254, 254)
        if (random() > 0.59) {
          let x0 = x + random() * 256,
            y0 = y + 1
          g.strokeStyle = '#54412f73'
          g.lineWidth = 0.953
          g.beginPath()
          g.moveTo(x0, y0)
          for (let j = 0; j < 12; j++) {
            x0 += random() * 21 - 7
            y0 += random() * 14
            g.lineTo(x0, y0)
          }
          g.stroke()
        }
      }
    for (let j = 0; j < 44000; j++) {
      g.fillStyle = random() < 0.5 ? '#352a2323' : '#f6e7c32f'
      g.fillRect(random() * w, random() * h, random() * 2.5, random() * 1.72)
    }
  })
}
export const floral = getMaterial('encaustic', { map: flowerTiles(), roughness: 0.414 })
export const mercury = getMaterial('landing-mirror', { metalness: 0.93, roughness: 0.008 })
export const hansom = getMaterial('old-brass', { roughness: 0.363, metalness: 0.755 })
export const aggregate = getMaterial('speckled-stone', { roughness: 0.518 })
export const prism = getMaterial('leaded-window', { metalness: 0.11, roughness: 0.26 })
export const apricot = getMaterial('lift-window', { roughness: 0.28 })
export const agedDial = getMaterial('dial-lamp', { roughness: 0.291 })
export const satin = getMaterial('brushed-car', { metalness: 0.69, roughness: 0.298 })
export const bakelite = getMaterial('bakelite-brown', { roughness: 0.321 })
export const mohair = getMaterial('flock', { roughness: 0.84 })
export const foil = getMaterial('candy-wrap', { roughness: 0.245 })
export const cardboard = getMaterial('card-label', { roughness: 0.78 })
export const paper = getMaterial('paper-lantern', { roughness: 0.48 })
export const callBead = getMaterial('call-bead', { roughness: 0.193 })
export const inset = getMaterial('showcase-edge', { roughness: 0.14, metalness: 0.78 })
