import path from 'node:path'
import { build } from 'esbuild'
import { browserConfig, workspace } from './client.mjs'

// Trace from the browser's entry point. Scene authors, Node-only tools, raw image
// sources and test fixtures must never be copied to the public site.
export async function moduleGraph() {
  const config = { ...browserConfig, format: 'esm', define: { DEV: 'true' }, metafile: true }
  const result = await build({ ...config, external: ['three'] })
  const modules = Object.keys(result.metafile.inputs).sort()
  const alien = modules.find(
    (k) =>
      !/^src\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\.(?:js|wgsl)$/.test(k) || /^src\/(?:scene|materials)\//.test(k),
  )
  if (alien) throw new Error('Unexpected browser input: ' + alien)
  return { modules, graph: result.metafile.inputs }
}

// Keep the authored module boundaries. External references are relative URLs;
// WGSL is served as a small JS string module, so no server plugins are needed.
// Only the four imported Three.js maths classes are bundled into math-adapter.
export async function browserModules() {
  const { modules } = await moduleGraph()
  const outdir = path.join(workspace, 'dist', 'web', 'modules')
  const entryPoints = Object.fromEntries(modules.map((name) => [name.slice(4).replace(/\.js$/, ''), name]))
  const res = await build({
    ...browserConfig,
    format: 'esm',
    entryPoints,
    outdir,
    define: { DEV: 'true' },
    plugins: [
      {
        name: 'native-modules',
        setup(b) {
          b.onResolve({ filter: /^\./ }, ({ kind, path: spec, importer }) => {
            if (kind === 'entry-point' || importer.includes('node_modules')) return
            return { external: true, path: spec.endsWith('.wgsl') ? spec + '.js' : spec }
          })
        },
      },
    ],
  })
  return res.outputFiles.map((f) => [path.relative(outdir, f.path).split(path.sep).join('/'), f.contents])
}
