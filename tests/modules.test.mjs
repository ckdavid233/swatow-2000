import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { moduleGraph, browserModules } from '../tools/site/modules.mjs'
import { page } from '../tools/site/client.mjs'
import { entries } from '../tools/pack.mjs'
import { project, adjacent, length, scenes, timecode } from '../src/cinema/sequence.js'
import { edits, compose } from '../src/cinema/edit.js'

function acyclic(graph) {
  const visited = new Set()
  const chain = []
  function visit(id) {
    if (visited.has(id)) return
    assert(!chain.includes(id), 'Circular import: ' + [...chain, id].join(' → '))
    chain.push(id)
    for (const child of graph[id].imports) if (!child.external) visit(child.path)
    chain.pop()
    visited.add(id)
  }
  for (const file of Object.keys(graph)) visit(file)
}

test('authoring and real-time graphs have no circular imports', async () => {
  const { graph } = await moduleGraph()
  const model = await build({
    entryPoints: ['src/scene/index.js'],
    write: false,
    bundle: true,
    packages: 'external',
    platform: 'node',
    metafile: true,
  })
  acyclic(graph)
  acyclic(model.metafile.inputs)
  for (const file of Object.keys(model.metafile.inputs))
    assert(!/^src\/(ui|render|runtime|sound)\//.test(file), file)
  for (const file of Object.keys(graph)) assert(!file.includes('node_modules'))
})

test('each ES module has a linkable path, including lazy entries and shader strings', async () => {
  const published = Object.fromEntries(await browserModules())
  for (const needed of [
    'index.js',
    'runtime/inspection.js',
    'cinema/screening.js',
    'render/shaders.js',
    'render/math-adapter.js',
  ]) {
    assert(published[needed], needed)
  }
  assert(Object.keys(published).some((k) => k.endsWith('.wgsl.js')))
  const p = page(true)
  assert(!/<style|application\/octet-stream|<!--[A-Z]/.test(p.html))
  assert.match(p.html, /type="module" src="\.\/modules\/index.js"/)
  assert(p.css.includes('#projection'))
  assert(Object.keys(published).length > 30)
  assert(JSON.stringify(p.html).length < 50000)
  // Re-link the emitted ES modules, this time with zero packages available.
  await build({
    entryPoints: ['index.js'],
    bundle: true,
    platform: 'browser',
    write: false,
    format: 'esm',
    plugins: [
      {
        name: 'from-distribution',
        setup(b) {
          b.onResolve({ filter: /.*/ }, async ({ path, importer, kind }) => {
            const { posix } = await import('node:path')
            if (kind !== 'entry-point') assert(path.startsWith('.'), path)
            const key = posix.normalize(posix.join(posix.dirname(importer), path))
            assert(published[key], key)
            return { path: key, namespace: 'site' }
          })
          b.onLoad({ filter: /.*/, namespace: 'site' }, ({ path }) => ({
            contents: published[path],
            loader: 'js',
          }))
        },
      },
    ],
  })
})

test('delivery manifest includes the construction data, score and each texture only once', () => {
  const files = entries({ tiles: ['a.jpg'], normal: ['a.jpg', 'b.jpg'], words: [], sky: [] })
  assert.equal(new Set(files).size, files.length)
  for (const key of ['scaffold.gz', 'art/a.jpg', 'art/b.jpg', 'walk.gz', 'return.mp3'])
    assert(files.includes(key), key)
})

test('seeking visits the film cuts and respects both film gates', () => {
  assert.equal(scenes.length, 16)
  assert.equal(length, 120)
  assert.equal(timecode(length), '02:00')
  assert.equal(project(-10).frame, 0)
  assert.equal(project(800).frame, 7199)
  assert.equal(project(NaN).frame, 0)
  assert.equal(adjacent(0, -1), 0)
  assert.equal(adjacent(85.78, -1), 80.5)
  assert.equal(adjacent(88, -1), 85)
  assert.equal(adjacent(93, 1), 107.5)
  for (const [i, cut] of edits.entries()) {
    assert(scenes[i].title.length > 0)
    for (const portrait of [true, false])
      for (const frame of [cut.inPoint, cut.inPoint + 30, cut.end - 1]) {
        const actual = project(frame / 60, portrait)
        assert.equal(actual.clip, i)
        assert.equal(actual.frame, frame)
        assert.deepEqual(actual.pose, compose(cut, frame, portrait).pose)
        assert.deepEqual(actual.values, compose(cut, frame, portrait).values)
      }
  }
})

// Function.name is minified in the portable edition. Stage identifiers must survive that build.
test('the minified offline cut can enter every construction phase', async () => {
  const bundle = await build({
    entryPoints: ['src/cinema/sequence.js'],
    write: false,
    bundle: true,
    minify: true,
    format: 'esm',
  })
  const movie = await import(
    'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
  )
  for (const { start } of scenes) {
    const original = project(start + 0.63)
    const compact = movie.project(start + 0.63)
    assert.deepEqual(compact.values, original.values)
    assert.deepEqual(compact.pose, original.pose)
  }
})
