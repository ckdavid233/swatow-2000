// Organize existing material maps and new type masks into GPU banks.
const fs = require('fs'),
  path = require('path'),
  { createCanvas, loadImage } = require('@napi-rs/canvas')
const world = JSON.parse(fs.readFileSync('compiled/world.json', 'utf8')),
  dir = 'compiled/art/'
fs.mkdirSync(dir, { recursive: true })
const tiles = [
  '/blank',
  'road',
  'flag',
  'plaster',
  'peel',
  'crack',
  'oak',
  'vermilion',
  'slab',
  'floor',
  'bark',
  'a0',
  'a1',
  'a2',
  'stock0',
  'stock1',
  'stock2',
  'stock3',
  'stock4',
  'stock5',
  'pave',
]
const categories = { ...require('../src/materials/surfaces.json') }
for (const [alias, source] of Object.entries(require('../src/materials/aliases.json'))) {
  if (!categories[source] || Object.hasOwn(categories, alias)) throw Error('Invalid material alias ' + alias)
  categories[alias] = categories[source]
}
const atlas = { tiles: [], normal: [], words: [], sky: [], material: [], references: {}, signs: [] }
function norm(c) {
  return Array.isArray(c) ? c : [0, 0, 0]
}
let words = new Map(),
  leafs = [],
  verticals = new Set()
function bind(index) {
  let [name, tex, alpha, rough, metal, extra] = world.materials[index]
  let kind = categories[name] || 0,
    layer = Math.max(0, tiles.indexOf(tex)),
    slot = 0
  let style = 0
  if (!name && tex?.startsWith('stock')) kind = 44
  if (tex?.startsWith('paint_')) {
    if (name === 'leaves' || kind >= 117 || kind === 71 || (kind >= 93 && kind <= 95)) {
      layer = leafs.length + tiles.length
      leafs.push(tex)
    } else {
      if (!words.has(tex)) words.set(tex, words.size)
      slot = words.get(tex)
      if (kind !== 15) kind = alpha > 0 ? 45 : 46
      if (extra.vertical) verticals.add(tex)
      if (kind === 15) atlas.signs.push({ slot, text: extra.content })
      style =
        [
          'shop',
          'small',
          'card',
          'road',
          'plain',
          'calendar',
          'board',
          'ink',
          'menu',
          'advert',
          'glow',
          'gold',
          'decal',
        ].indexOf(extra.style) + 1
    }
  }
  atlas.material.push([
    kind,
    layer,
    slot,
    style,
    ...norm(extra.bg),
    rough,
    ...norm(extra.ink),
    metal,
    alpha,
    extra.vertical ? 1 : 0,
    0,
    0,
  ])
}
for (let i = 0; i < world.materials.length; i++) bind(i)
async function run() {
  for (let [i, base] of [...tiles, ...leafs].entries()) {
    let png = base.startsWith('paint_'),
      n = i === 0 ? 'blank.png' : 'd' + i + (png ? '.png' : '.jpg')
    atlas.tiles.push(n)
    if (!i) {
      let c = createCanvas(2, 2)
      c.getContext('2d').fillStyle = 'white'
      c.getContext('2d').fillRect(0, 0, 2, 2)
      fs.writeFileSync(dir + n, c.toBuffer('image/png'))
      continue
    }
    fs.copyFileSync(png ? 'authored/' + base + '.png' : '../assets/textures/' + base + '.jpg', dir + n)
  }
  for (let i = 0; i <= 10; i++) {
    let k = tiles[i],
      p = '../assets/textures/' + k + (['bark', 'slab'].includes(k) ? 'n.jpg' : '_n.jpg'),
      r = '../assets/textures/' + k + '_r.jpg'
    let n = 'n' + i + '.png'
    if (!fs.existsSync(p)) {
      atlas.normal.push('blank.png')
      continue
    }
    n = 'n' + i + '.jpg'
    fs.copyFileSync(p, dir + n)
    atlas.normal.push(n)
  }
  for (let [t, i] of words) {
    let n = 's' + i + '.png'
    if (verticals.has(t)) {
      let im = await loadImage('authored/' + t + '.png'),
        g = createCanvas(im.height, im.width),
        c = g.getContext('2d')
      c.translate(im.height, 0)
      c.rotate(Math.PI / 2)
      c.drawImage(im, 0, 0)
      fs.writeFileSync(dir + n, g.toBuffer('image/png'))
    } else fs.copyFileSync('authored/' + t + '.png', dir + n)
    atlas.words.push(n)
  }
  if (!fs.existsSync(dir + 'h1.jpg') || process.argv.includes('sky')) {
    const { RGBELoader } = await import('three/addons/loaders/RGBELoader.js')
    const THREE = await import('three')
    let n = 0
    for (let file of ['../assets/sky/coast.hdr', '../assets/sky/kloofendal_38d_partly_cloudy_puresky.hdr']) {
      const buf = fs.readFileSync(file),
        d = new RGBELoader()
          .setDataType(THREE.FloatType)
          .parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)),
        can = createCanvas(d.width, d.height),
        ct = can.getContext('2d'),
        img = ct.createImageData(d.width, d.height)
      // Dense RGBE highlights. Cubic display encoding preserves low-light clouds.
      for (let j = 0; j < d.data.length; j += 4) {
        for (let v = 0; v < 3; v++)
          img.data[j + v] = Math.min(
            255,
            Math.round(Math.pow(Math.max(0, d.data[j + v]) * 0.205, 0.376) * 255),
          )
        img.data[j + 3] = 255
      }
      ct.putImageData(img, 0, 0)
      let sky = createCanvas(2048, 1024)
      sky.getContext('2d').drawImage(can, 0, 0, 2048, 1024)
      fs.writeFileSync(dir + 'h' + n + '.jpg', sky.toBuffer('image/jpeg', 94))
      n++
    }
  }
  atlas.sky.push('h0.jpg', 'h1.jpg')
  fs.writeFileSync('compiled/atlas.json', JSON.stringify(atlas))
  console.log(
    'fabric',
    atlas.tiles.length,
    atlas.normal.length,
    'inscriptions',
    atlas.words.length,
    'mats',
    atlas.material.length,
  )
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
