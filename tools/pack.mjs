import fs from 'node:fs'
import path from 'node:path'

const streams = ['score', 'street', 'drip', 'kitchen', 'once', 'return']
export function entries(atlas) {
  const assets = new Set([...atlas.tiles, ...atlas.normal, ...atlas.words, ...atlas.sky])
  return [
    'world.json',
    'plaster.gz',
    'detail.gz',
    'atlas.json',
    'field.gz',
    'roofs.gz',
    'walk.json',
    'walk.gz',
    'scaffold.gz',
    ...Array.from(assets, (k) => 'art/' + k),
    ...streams.map((k) => k + '.mp3'),
  ]
}
export function packOffline(base, html, js) {
  const source = path.join(base, 'compiled')
  const files = entries(JSON.parse(fs.readFileSync(path.join(source, 'atlas.json'), 'utf8')))
  const dir = path.join(base, '../dist')
  const name = path.join(dir, 'swatow-2000.html')
  const pending = name + '.partial'
  const [head, tail] = html.split('<!--ASSETS-->')
  if (!tail || !tail.includes('<script src="client.js"></script>'))
    throw Error('Missing HTML insertion points')
  const fd = fs.openSync(pending, 'w')
  try {
    fs.writeFileSync(fd, head)
    for (const key of files) {
      const raw = fs.readFileSync(path.join(source, key))
      if (!raw.length) throw Error('Empty file: ' + key)
      fs.writeFileSync(
        fd,
        '<script type="application/octet-stream" id="bin-' +
          key +
          '">' +
          raw.toString('base64') +
          '</script>\n',
      )
    }
    fs.writeFileSync(
      fd,
      tail.replace(
        '<script src="client.js"></script>',
        () => '<script>' + js.replaceAll('</script>', '<\\/script>') + '</script>',
      ),
    )
  } finally {
    fs.closeSync(fd)
  }
  fs.renameSync(pending, name)
  console.log(
    'Offline entry: dist/swatow-2000.html (' +
      files.length +
      ' resources, ' +
      fs.statSync(name).size +
      ' bytes)',
  )
}
