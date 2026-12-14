import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { entries } from '../tools/pack.mjs'
import { bearings, passage, localPlace, poseHere, campusAt } from '../src/shared/geography.js'
import { build } from 'esbuild'

const json = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'))
test('survey frames preserve ground coordinates and height', () => {
  for (const name of Object.keys(bearings)) {
    for (const [u, v] of [
      [0, 0],
      [-5.357, 4.4],
      [6.4, -10.217],
    ]) {
      const [x, z] = passage(name, u, v),
        [a, b] = localPlace(name, x, z)
      assert.ok(Math.abs(a - u) < 1e-9 && Math.abs(b - v) < 1e-9, name)
      const pose = poseHere(name, u, 1.63, v, 0, 2, 0, 60)
      assert.deepEqual(pose, [x, 1.63, z, bearings[name].x, 2, bearings[name].z, 60])
    }
  }
})
test('the square, postal hall and Xinguan are distinct travel zones', () => {
  assert.equal(campusAt(...passage('centre')), 'centre')
  assert.equal(campusAt(...passage('post')), 'post')
  assert.equal(campusAt(...passage('xinguan')), 'xinguan')
})
test('one surface code per material', () => {
  const ids = Object.values(json('../src/materials/surfaces.json'))
  assert.equal(new Set(ids).size, ids.length)
  for (const n of ids) assert.ok(Number.isInteger(n) && n > 0)
})
test('all imported scripts and shader units resolve in the browser target', async () => {
  const out = await build({
    bundle: true,
    entryPoints: ['src/index.js'],
    platform: 'browser',
    target: 'es2022',
    format: 'iife',
    write: false,
    define: { DEV: 'false' },
    loader: { '.wgsl': 'text' },
    metafile: true,
  })
  const names = Object.keys(out.metafile.inputs)
  assert.equal(out.warnings.length, 0)
  assert.ok(names.some((n) => n.endsWith('world.wgsl')))
  assert.ok(!names.some((n) => n.startsWith('src/scene/') || n.includes('@napi-rs')))
})
test('packing deduplicates artwork and includes the collision map and all audio', () => {
  const keys = entries({
    tiles: ['base.png', 'x.jpg'],
    normal: ['base.png'],
    words: ['s0.png'],
    sky: ['s1.jpg'],
  })
  assert.equal(new Set(keys).size, keys.length)
  for (const key of [
    'art/base.png',
    'art/s0.png',
    'walk.gz',
    'field.gz',
    'roofs.gz',
    'once.mp3',
    'score.mp3',
  ])
    assert.ok(keys.includes(key))
})
test('baked scene covers every resource', { skip: !existsSync('build/compiled/atlas.json') }, () => {
  const atlas = json('../build/compiled/atlas.json'),
    world = json('../build/compiled/world.json')
  assert.equal(atlas.material.length, world.materials.length)
  assert.ok(world.vertices > 1000 && world.elements % 3 === 0)
  for (const file of entries(atlas)) assert.ok(existsSync('build/compiled/' + file), file)
})
