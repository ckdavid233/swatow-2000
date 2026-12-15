import test from 'node:test'
import assert from 'node:assert/strict'
import { notices, page } from '../tools/site/client.mjs'

test('portable files retain the original licenses and all five font notices', () => {
  const files = new Map(notices())
  assert.equal(files.size, 8)
  assert.match(files.get('LICENSE'), /MIT License/)
  assert.match(files.get('three.txt'), /three\.js authors/)
  assert.match(files.get('THIRD_PARTY.md'), /OpenStreetMap/)
  const sign = [...files.keys()].filter((n) => n.startsWith('OFL-'))
  assert.equal(sign.length, 5)
  const { html } = page()
  assert.match(html, /<pre hidden id="licenses">/)
  for (const key of files.keys()) assert.ok(html.includes(key))
  assert.equal(html.split('<!--ASSETS-->').length, 2)
  assert(!page(true).html.includes('id="licenses"'))
})
