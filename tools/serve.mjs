import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../build/', import.meta.url))
const port = Number(process.env.PORT || 4173)
const mime = {
  '.js': 'text/javascript; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
}
const server = http.createServer((req, res) => {
  let file
  try {
    const rel = decodeURIComponent(new URL(req.url, 'http://localhost/').pathname)
    if (!['GET', 'HEAD'].includes(req.method)) throw Error()
    if (rel !== '/' && rel !== '/index.html' && rel !== '/client.js' && !rel.startsWith('/compiled/'))
      throw Error()
    file = path.resolve(root, rel === '/' ? 'index.html' : rel.slice(1))
    if (!file.startsWith(root) || !fs.statSync(file).isFile()) throw Error()
  } catch {
    res.writeHead(404).end('Not found')
    return
  }
  res.writeHead(200, {
    'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  })
  if (req.method === 'HEAD') res.end()
  else
    fs.createReadStream(file)
      .on('error', () => res.destroy())
      .pipe(res)
})
server.listen(port, '127.0.0.1', () => console.log('Street open at http://127.0.0.1:' + port))
