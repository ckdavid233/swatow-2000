import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { once } from 'node:events'
import { staticServer } from '../tools/site/server.mjs'
import { localFile } from '../tools/site/web.mjs'

test('only safe, project-relative scene keys may be written', () => {
  const root = path.resolve('build')
  assert.equal(localFile(root, 'art/rock-wall_1.png'), path.join(root, 'art/rock-wall_1.png'))
  for (const name of ['../a', './a', 'a/../../b', 'c:/art', 'D:\\film', '/public', 'x\0', 'a//b', '']) {
    assert.throws(() => localFile(root, name))
  }
})

test('preview serves only files in the build manifest and sends packed bytes intact', async (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'swatow-preview-'))
  fs.writeFileSync(path.join(folder, 'index.html'), '<main>Swatow</main>')
  fs.writeFileSync(path.join(folder, 'test.gz'), Buffer.from([31, 139, 8]))
  fs.writeFileSync(path.join(folder, 'private.txt'), 'retained outside the distribution')
  fs.writeFileSync(
    path.join(folder, 'manifest.json'),
    JSON.stringify({ files: { 'index.html': {}, 'test.gz': {} } }),
  )
  const server = staticServer(folder, true)
  t.after(() => {
    server.closeAllConnections()
    server.close()
    for (const file of ['index.html', 'test.gz', 'private.txt', 'manifest.json'])
      fs.unlinkSync(path.join(folder, file))
    fs.rmdirSync(folder)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const get = (name, options) => fetch('http://127.0.0.1:' + server.address().port + '/' + name, options)
  const landing = await get('?cinema=1')
  assert.equal(await landing.text(), '<main>Swatow</main>')
  const test = await get('test.gz')
  assert.equal(test.headers.get('Content-Encoding'), null)
  assert.deepEqual(new Uint8Array(await test.arrayBuffer()), new Uint8Array([31, 139, 8]))
  assert.equal((await get('test.gz', { method: 'HEAD' })).headers.get('content-length'), '3')
  assert.equal((await get('test.gz', { headers: { 'If-None-Match': test.headers.get('etag') } })).status, 304)
  assert.equal((await get('private.txt')).status, 404)
  assert.equal((await get('index.html', { method: 'POST' })).status, 405)
})
