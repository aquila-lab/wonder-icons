import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { compile } from 'svelte/compiler'
import { render as renderServer } from 'svelte/server'
import { warnings } from './svelte-hooks.mjs'

const icons = await import('@wonder-design/icons-svelte')
const { default: ChevronDownDefault } = await import('@wonder-design/icons-svelte/icons/chevron-down')
const dist = new URL('../packages/icons-svelte/dist/', import.meta.url)

const render = (Icon, props = {}) => renderServer(Icon, { props }).body

test('uses the drawing made for the requested size', () => {
  assert.match(render(icons.Plus, { size: 16 }), /width="16" height="16" viewBox="0 0 16 16"/)
  assert.match(render(icons.Plus, { size: 20 }), /viewBox="0 0 20 20"/)
  assert.match(render(icons.Plus), /width="24" height="24" viewBox="0 0 24 24"/)
})

test('an undrawn size uses the closest drawing, the larger one on a tie', () => {
  assert.match(render(icons.Plus, { size: 18 }), /width="18" height="18" viewBox="0 0 20 20"/)
  assert.match(render(icons.Plus, { size: '16px' }), /viewBox="0 0 16 16"/)
  assert.match(render(icons.Plus, { size: '1.5rem' }), /width="1.5rem" height="1.5rem" viewBox="0 0 24 24"/)
})

test('is decorative unless it has a name', () => {
  assert.match(render(icons.Plus), /aria-hidden="true"/)
  const titled = render(icons.Plus, { title: 'Add' })
  assert.match(titled, /role="img"/)
  assert.match(titled, /<title>Add<\/title>/)
  assert.doesNotMatch(titled, /aria-hidden/)
  assert.doesNotMatch(render(icons.Plus, { 'aria-label': 'Add' }), /aria-hidden/)
})

test('passes colour, class and SVG attributes through', () => {
  const markup = render(icons.Plus, { color: 'red', class: 'icon', 'data-id': 'x' })
  assert.match(markup, /color="red"/)
  assert.match(markup, /class="icon"/)
  assert.match(markup, /data-id="x"/)
  assert.match(render(icons.Pin), /stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/)
})

test('every icon renders, with an alias and a deep import', () => {
  const components = Object.entries(icons).filter(([name]) => name !== 'WonderIcon' && !name.endsWith('Icon'))
  assert.equal(components.length, 328)
  for (const [name, Icon] of components) {
    assert.equal(icons[`${name}Icon`], Icon, `${name}Icon alias`)
    for (const size of [16, 20, 24]) assert.match(render(Icon, { size }), /<svg/)
  }
  assert.equal(ChevronDownDefault, icons.ChevronDown)
})

test('WonderIcon draws custom drawings', () => {
  const drawings = { 16: [['circle', { cx: '8', cy: '8', r: '2', fill: 'currentColor' }]] }
  assert.match(render(icons.WonderIcon, { drawings, size: 24 }), /width="24" height="24" viewBox="0 0 16 16".*<circle[^>]* cx="8" cy="8" r="2" fill="currentColor"/)
})

test('every component compiles for the browser and the server without warnings', () => {
  const files = [new URL('Icon.svelte', dist), ...readdirSync(new URL('icons/', dist)).filter(file => file.endsWith('.svelte')).map(file => new URL(`icons/${file}`, dist))]
  const found = [...warnings]
  for (const file of files) {
    const { warnings: client } = compile(readFileSync(file, 'utf8'), { filename: file.pathname, generate: 'client' })
    found.push(...client.map(warning => `${file.pathname}: ${warning.code} ${warning.message}`))
  }
  assert.deepEqual(found, [])
})
