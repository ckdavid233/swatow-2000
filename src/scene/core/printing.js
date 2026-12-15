import { canvasTex, geometrySeed, getMaterial, tau } from './geometry.js'

export function printPlate(W, H, render, mode = 'stationery') {
  let key = geometrySeed.seed
  const map = canvasTex(W, H, (c, w, h) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    c.lineCap = 'round'
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const line = (points, C, t) => {
      c.beginPath()
      c.strokeStyle = C
      c.lineWidth = t
      for (let [i, p] of points.entries()) i ? c.lineTo(...p) : c.moveTo(...p)
      c.stroke()
    }
    const circle = (x, y, r, color, t = 0) => {
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      if (t) {
        c.lineWidth = t
        c.strokeStyle = color
        c.stroke()
      } else {
        c.fillStyle = color
        c.fill()
      }
    }
    const text = (b, x, y, size, color, font = 'Swatow Kai', weight = '', space = 0) => {
      c.font = weight + ' ' + size + 'px "' + font + '","Swatow Kai","Swatow Song",serif'
      c.fillStyle = color
      if (space > 0)
        for (let [k, ch] of [...b].entries()) c.fillText(ch, x + space * (k - (b.length - 1) / 2), y)
      else c.fillText(b, x, y)
    }
    render(c, w, h, rect, line, circle, text)
  })
  geometrySeed.seed = key
  return getMaterial(mode, { map, roughness: 0.739 })
}
