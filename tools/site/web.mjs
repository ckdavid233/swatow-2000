import path from 'node:path'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { entries } from '../pack.mjs'
import { workspace, page } from './client.mjs'
import { browserModules } from './modules.mjs'

const sha256 = (b) => createHash('sha256').update(b).digest('hex')

export function localFile(root, key) {
  if (
    !key ||
    !/^[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*$/.test(key) ||
    key.split('/').some((p) => p === '.' || p === '..')
  )
    throw new Error('Invalid local asset name: ' + key)
  return path.join(root, key)
}

export async function buildWeb() {
  const target = path.join(workspace, 'dist', 'web')
  const source = path.join(workspace, 'build', 'compiled')
  const atlas = JSON.parse(fs.readFileSync(path.join(source, 'atlas.json'), 'utf8'))
  const files = entries(atlas)
  const { html, css } = page(true)
  const manifest = {}
  const write = (name, bytes) => {
    if (manifest[name] || !bytes.length) throw new Error('Duplicate or empty site file: ' + name)
    const dest = localFile(target, name)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    const data = typeof bytes === 'string' ? Buffer.from(bytes) : bytes
    manifest[name] = { bytes: data.length, sha256: sha256(data) }
    if (fs.existsSync(dest) && sha256(fs.readFileSync(dest)) === manifest[name].sha256) return
    fs.writeFileSync(dest + '.partial', data)
    fs.renameSync(dest + '.partial', dest)
  }
  const modules = await browserModules()
  for (const [k, data] of modules) write('modules/' + k, data)
  for (const name of files) write('compiled/' + name, fs.readFileSync(localFile(source, name)))
  write('styles/street.css', css)
  write('licenses/three.txt', fs.readFileSync(path.join(workspace, 'node_modules/three/LICENSE')))
  for (const n of ['LICENSE', 'THIRD_PARTY.md'])
    if (fs.existsSync(path.join(workspace, n)))
      write('licenses/' + n, fs.readFileSync(path.join(workspace, n)))
  for (const file of fs
    .readdirSync(path.join(workspace, 'assets/lettering'))
    .filter((k) => k.endsWith('.txt'))
    .sort()) {
    write('licenses/' + file, fs.readFileSync(path.join(workspace, 'assets/lettering', file)))
  }
  write('index.html', html)
  const list = Object.fromEntries(
    Object.keys(manifest)
      .sort()
      .map((k) => [k, manifest[k]]),
  )
  const id = sha256(JSON.stringify(list))
  fs.writeFileSync(
    path.join(target, 'manifest.json'),
    JSON.stringify({ version: 1, id, files: list }, null, 2) + '\n',
  )
  console.log(
    'Static entry: dist/web/index.html · ' +
      modules.length +
      ' ESM modules · ' +
      files.length +
      ' scene resources · ' +
      id.slice(0, 12),
  )
}
