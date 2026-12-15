/** Offline WebGPU builder. Keep source, derived data and publication files separate. */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { build } from 'esbuild'
import { packOffline } from './pack.mjs'

const workspace = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(workspace, 'build')
const mode = process.argv[2] || 'release'
const localPython = path.join(
  workspace,
  '.venv',
  process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python',
)
const python =
  process.env.PYTHON ||
  (fs.existsSync(localPython) ? localPython : process.platform === 'win32' ? 'python' : 'python3')
const actions = new Set([
  'scene',
  'bake',
  'client',
  'pack',
  'preview',
  'release',
  'light',
  'textures',
  'collision',
  'surface',
  'staging',
])
if (!actions.has(mode)) throw Error('Unknown action: ' + mode)
for (const d of ['', 'authored', 'compiled', 'tests']) fs.mkdirSync(path.join(output, d), { recursive: true })
fs.mkdirSync(path.join(workspace, 'dist'), { recursive: true })
const section = (name) => console.log('\n• ' + name)
const invoke = (app, args) => {
  const result = spawnSync(app, args, {
    cwd: output,
    stdio: 'inherit',
    windowsHide: true,
    env: { ...process.env, PYTHONUTF8: '1', DISABLE_SYSTEM_FONTS_LOAD: '1' },
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(path.basename(app) + ' failed at ' + args.join(' '))
}
const script = (entry, ...flags) =>
  invoke(process.execPath, ['--max-old-space-size=6144', '../' + entry, ...flags])
const tracer = (entry, ...opts) => invoke(python, ['-u', '../tools/bake/' + entry + '.py', ...opts])

function generateScene() {
  section('Author model in metres')
  script('src/scene/index.js')
}
function createTextures() {
  section('Assemble surface and signage atlas')
  script('tools/materials.cjs', 'sky')
}
function bake(tier) {
  const options = [tier]
  if (process.argv.includes('--renew')) options.push('renew')
  section('Bake geometry and indirect lighting')
  tracer('baker', ...options)
  if (tier !== 'white') {
    section('Trace lamps and rain shelters')
    tracer('occlusion', ...options)
  }
  section('Compute clearance and floor heights')
  tracer('footprint')
  createTextures()
}
async function client(local) {
  const html = (p) => fs.readFileSync(path.join(workspace, 'src/ui', p), 'utf8')
  const shell = html('viewport.html')
    .replace('/*UI-CSS*/', () => html('ui.css'))
    .replace('<!--UI-MARKUP-->', () => html('controls.html'))
  const result = await build({
    absWorkingDir: workspace,
    entryPoints: ['src/index.js'],
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    bundle: true,
    loader: { '.wgsl': 'text' },
    charset: 'utf8',
    minify: !local,
    define: { DEV: String(local) },
    legalComments: 'inline',
  })
  const js = result.outputFiles[0].text
  if (local) {
    fs.writeFileSync(path.join(output, 'index.html'), shell)
    fs.writeFileSync(path.join(output, 'client.js'), js)
    console.log('Development entry: build/index.html')
  } else {
    await packOffline(output, shell, js)
  }
}
for (const name of fs.readdirSync(path.join(workspace, 'assets/audio'))) {
  if (name.endsWith('.mp3'))
    fs.copyFileSync(path.join(workspace, 'assets/audio', name), path.join(output, 'compiled', name))
}
const start = performance.now()
switch (mode) {
  case 'staging':
    tracer('staging')
    break
  case 'scene':
    generateScene()
    break
  case 'textures':
    createTextures()
    break
  case 'client':
    await client(true)
    break
  case 'collision':
    tracer('footprint')
    break
  case 'pack':
    await client(false)
    break
  case 'bake':
    bake('deep')
    break
  case 'light':
    tracer('occlusion', 'deep')
    break
  case 'surface':
    // Geometry-only iteration reuses the previous light atlas. Rebuild lights after any change in lamp count.
    tracer('baker', 'white')
    createTextures()
    await client(true)
    break
  case 'preview':
  case 'release':
    generateScene()
    bake(mode === 'preview' ? 'draft' : 'deep')
    await client(true)
    if (mode === 'release') await client(false)
    break
}
console.log('Done in ' + ((performance.now() - start) / 1000).toFixed(1) + ' seconds')
