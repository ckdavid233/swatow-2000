import { stops, facesFor, edge } from './sphere.mjs'
const [mode, h, n, order] = process.argv.slice(2)
if (mode === 'cuts')
  console.log(JSON.stringify(stops.map((s) => ({ ...s, inPoint: s.first * 6, end: s.last * 6, edge }))))
else console.log(JSON.stringify(order.split(',').map((i) => facesFor(+i, +h, +n))))
