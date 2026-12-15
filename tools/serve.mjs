import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { staticServer } from './site/server.mjs'
const web = process.argv.includes('--web')
const root = fileURLToPath(new URL(web ? '../dist/web/' : '../build/', import.meta.url))
if (!fs.existsSync(root + 'index.html'))
  throw new Error('Run npm run ' + (web ? 'build:web' : 'build:preview') + ' first.')
const port = Number(process.env.PORT || 4173)
const server = staticServer(root, web)
server.listen(port, '127.0.0.1', () =>
  console.log('Street open at http://127.0.0.1:' + server.address().port + '/'),
)
