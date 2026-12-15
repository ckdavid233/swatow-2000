import { canvasTex, getMaterial } from '../scene/core/geometry.js'

// An original underglaze design for the stair dado. The historic description
// establishes the floral tiles, but gives neither a rubbing nor a colour chart.
function enamel() {
  return canvasTex(1024, 1024, (g) => {
    let seed = 352628
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const full = Math.PI * 2
    function disk(x, y, r, fill) {
      g.fillStyle = fill
      g.beginPath()
      g.arc(x, y, r, 0, full)
      g.fill()
    }
    const ink = '#32554c',
      petal = '#b66848'
    function stroke(color, wide = 3) {
      g.lineWidth = wide
      g.strokeStyle = color
      g.stroke()
    }
    function leaf(x, y, a, r, shade) {
      g.save()
      g.translate(x, y)
      g.rotate(a)
      g.scale(r, r)
      g.fillStyle = shade
      g.beginPath()
      g.moveTo(0, 0)
      g.bezierCurveTo(9, -26, 49, -20, 76, -3)
      g.bezierCurveTo(37, 10, 25, 27, 0, 0)
      g.fill()
      stroke(ink, 2.1)
      g.beginPath()
      g.moveTo(1, 0)
      g.quadraticCurveTo(28, -6, 65, -3)
      stroke('#dec693', 2.8)
      g.restore()
    }
    function peony(x, y, a, r) {
      g.save()
      g.translate(x, y)
      g.scale(r, r)
      g.rotate(a)
      for (let j = 0; j < 7; j++) {
        g.rotate(full / 7)
        g.fillStyle = j % 2 ? '#d59675' : '#c37857'
        g.beginPath()
        g.moveTo(-6, -2)
        g.bezierCurveTo(-55, -55, -42, -96, -17, -91)
        g.quadraticCurveTo(4, -114, 17, -92)
        g.bezierCurveTo(48, -93, 53, -49, 6, -5)
        g.closePath()
        g.fill()
        stroke('#873f32', 3.3)
        g.beginPath()
        g.moveTo(-7, -24)
        g.quadraticCurveTo(-18, -42, -14, -75)
        g.moveTo(3, -31)
        g.quadraticCurveTo(12, -52, 7, -85)
        stroke('#f2bd87', 3.5)
      }
      disk(0, 0, 37, '#ad563d')
      disk(0, 0, 27, '#e0a950')
      disk(0, 0, 14, ink)
      for (let i = 0; i < 12; i++) {
        g.rotate(full / 12)
        disk(21, 0, 3.8, '#f1db94')
      }
      g.restore()
    }
    g.lineCap = 'round'
    for (let j = 0; j < 4; j++) {
      g.save()
      g.translate(256 + 512 * (j % 2), 256 + 512 * Math.floor(j / 2))
      g.fillStyle = ['#dfd6ad', '#d6ceab', '#dfd3af', '#d8d4b6'][j]
      g.fillRect(-256, -256, 512, 512)
      for (const [x, size, color] of [
        [248, 10, '#819282'],
        [226, 6, ink],
        [211, 4, '#b78c4e'],
      ]) {
        g.lineWidth = size
        g.strokeStyle = color
        g.strokeRect(-x, -x, 2 * x, 2 * x)
      }
      for (let side = 0; side < 4; side++) {
        g.beginPath()
        g.moveTo(-180, 204)
        g.quadraticCurveTo(-150, 150, -206, 140)
        g.lineTo(-206, 206)
        g.lineTo(-180, 206)
        g.fillStyle = ink
        g.fill()
        g.beginPath()
        g.moveTo(-192, -157)
        g.bezierCurveTo(-187, -84, -87, -140, -90, -39)
        g.bezierCurveTo(-72, 66, -182, 2, -155, 73)
        stroke(ink, 7)
        leaf(-113, -105, -0.03, 0.96, '#66846c')
        leaf(-120, -107, -1.95, 1.2, '#477663')
        leaf(-167, -118, -1.64, 0.82, '#639882')
        leaf(-98, -36, -2.76, 0.95, '#47786b')
        leaf(-132, 21, -2.7, 0.82, '#669481')
        disk(-155, 73, 12, petal)
        disk(-159, 69, 4, '#e7b483')
        disk(-190, 87, 9, '#c69848')
        disk(-119, 70, 6, '#b17642')
        g.rotate(Math.PI / 2)
      }
      peony((random() - 0.5) * 12, (random() - 0.5) * 9, 0.18 + j * 0.67, 0.885 + random() * 0.084)
      g.restore()
    }
    // Uneven transfer, tiny dark inclusions and fine crazing in the glaze.
    for (let i = 0; i < 8300; i++) {
      g.globalAlpha = 0.029 + random() ** 4 * 0.43
      disk(random() * 1024, random() * 1024, 0.34 + random() * 1.87, random() < 0.64 ? '#4f3321' : '#fcf1d3')
    }
    for (let i = 0; i < 65; i++) {
      let x = random() * 1024,
        y = random() * 1024,
        a = random() * full
      g.beginPath()
      g.moveTo(x, y)
      for (let j = 0; j < 17; j++) {
        a += 0.79 * (random() - 0.5)
        x += (3 + 11 * random()) * Math.cos(a)
        y += (2 + 11 * random()) * Math.sin(a)
        g.lineTo(x, y)
      }
      g.globalAlpha = 0.097 + 0.21 * random()
      stroke('#665141', 0.6 + random() * 0.64)
    }
    g.globalAlpha = 1
  })
}
export const blossom = getMaterial('bloom-tile', { map: enamel(), roughness: 0.32 })
