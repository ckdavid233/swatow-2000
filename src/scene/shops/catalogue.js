import { kitchenSite } from '../../shared/geography.js'
const { abs, hypot } = Math
const shopNames = ['益民百货', '海记茶庄', '永安布行', '顺兴鞋店', '小燕子童装', '潮汕小食']
const shopColors = [
  ['#87321d', '#ffe3a7'],
  ['#273d30', '#f8dfad'],
  ['#224656', '#fff5ce'],
  ['#80271b', '#ffdfa0'],
  ['#e7d6b6', '#af2825'],
  ['#8e291a', '#fff2cd'],
]
function selectShop({ x, z }, i) {
  if (kitchenSite(x, z)) return 5
  if (i === 24) return 6
  if (i > 105) return -1
  if (abs(z + 21) < 0.04 && abs(x + 22.79) < 1) return 0
  if (abs(z + 21) < 0.01 && x < -25 && x > -42) return x < -37 ? 5 : x < -31 ? 4 : 3
  if (abs(x + 10.6) < 0.1 && z > -40) return z > -33 ? -1 : i === 31 ? 1 : i === 36 ? 2 : -1
  if (abs(x - 3.12) < 0.1 && z > -40) return z > -33 ? 1 : 3
  if (hypot(x, z) < 32 && i % 2 === 0) return [1, 2, 0, 4, 5, 3][i % 6]
  return -1
}
export { shopNames, shopColors, selectShop }
