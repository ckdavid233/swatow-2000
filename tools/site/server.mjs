import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'

const mime = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
}
// Packed .gz files are decoded once by the runtime. They must not acquire
// HTTP Content-Encoding: gzip, even when using a CDN or an nginx front end.
export function staticServer(folder, web = false) {
  const root = fs.realpathSync(folder)
  const list = web
    ? new Set([
        'manifest.json',
        ...Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8')).files),
      ])
    : null
  return http.createServer((req, res) => {
    let file, stat
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    try {
      const raw = decodeURIComponent(req.url.split('?')[0])
      if (!raw.startsWith('/') || raw.includes('\\') || raw.includes('\0')) throw Error()
      const key = raw === '/' ? 'index.html' : raw.slice(1)
      if (key.split('/').some((p) => !p || p === '..' || p === '.' || p.startsWith('.'))) throw Error()
      if (web ? !list.has(key) : !['client.js', 'index.html'].includes(key) && !key.startsWith('compiled/'))
        throw Error()
      file = fs.realpathSync(path.resolve(root, key))
      const rel = path.relative(root, file)
      if (path.isAbsolute(rel) || rel.startsWith('..' + path.sep) || rel === '..') throw Error()
      stat = fs.statSync(file)
      if (!stat.isFile()) throw Error()
    } catch {
      res.writeHead(404).end('Not found')
      return
    }
    const etag = 'W/"' + stat.size.toString(16) + '-' + Math.trunc(stat.mtimeMs).toString(16) + '"'
    const headers = {
      'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
      ETag: etag,
    }
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, headers).end()
      return
    }
    res.writeHead(200, { ...headers, 'Content-Length': stat.size })
    if (req.method === 'HEAD') res.end()
    else
      fs.createReadStream(file)
        .on('error', () => res.destroy())
        .pipe(res)
  })
}
