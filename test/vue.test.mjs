import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import * as icons from '@wonder-design/icons-vue'
import ChevronDownDefault from '@wonder-design/icons-vue/icons/chevron-down'

const render = (Icon, props) => renderToString(createSSRApp({ render: () => h(Icon, props) }))

test('uses the drawing made for the requested size', async () => {
  assert.match(await render(icons.Plus, { size: 16 }), /width="16" height="16" viewBox="0 0 16 16"/)
  assert.match(await render(icons.Plus, { size: 20 }), /viewBox="0 0 20 20"/)
  assert.match(await render(icons.Plus), /width="24" height="24" viewBox="0 0 24 24"/)
})

test('an undrawn size uses the closest drawing, the larger one on a tie', async () => {
  assert.match(await render(icons.Plus, { size: 18 }), /width="18" height="18" viewBox="0 0 20 20"/)
  assert.match(await render(icons.Plus, { size: '16px' }), /viewBox="0 0 16 16"/)
  assert.match(await render(icons.Plus, { size: '1.5rem' }), /width="1.5rem" height="1.5rem" viewBox="0 0 24 24"/)
})

test('is decorative unless it has a name', async () => {
  assert.match(await render(icons.Plus), /aria-hidden="true"/)
  const titled = await render(icons.Plus, { title: 'Add' })
  assert.match(titled, /role="img"/)
  assert.match(titled, /<title>Add<\/title>/)
  assert.doesNotMatch(titled, /aria-hidden/)
  assert.doesNotMatch(await render(icons.Plus, { 'aria-label': 'Add' }), /aria-hidden/)
})

test('passes colour, class and SVG attributes through', async () => {
  const markup = await render(icons.Plus, { color: 'red', class: 'icon', 'data-id': 'x' })
  assert.match(markup, /color="red"/)
  assert.match(markup, /class="icon"/)
  assert.match(markup, /data-id="x"/)
  assert.match(await render(icons.Pin), /stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/)
})

test('every icon renders without Vue warnings, with an alias and a deep import', async () => {
  const warnings = []
  const original = console.warn
  console.warn = (...args) => warnings.push(args.join(' '))
  try {
    const components = Object.entries(icons).filter(([name]) => name !== 'createWonderIcon' && !name.endsWith('Icon'))
    assert.equal(components.length, 333)
    for (const [name, Icon] of components) {
      assert.equal(icons[`${name}Icon`], Icon, `${name}Icon alias`)
      for (const size of [16, 20, 24]) assert.match(await render(Icon, { size }), /<svg/)
    }
  } finally {
    console.warn = original
  }
  assert.deepEqual(warnings, [])
  assert.equal(ChevronDownDefault, icons.ChevronDown)
})

test('createWonderIcon makes components from custom drawings', async () => {
  const Dot = icons.createWonderIcon('Dot', { 16: [['circle', { cx: '8', cy: '8', r: '2', fill: 'currentColor' }]] })
  assert.equal(Dot.displayName, 'Dot')
  assert.match(await render(Dot, { size: 24 }), /width="24" height="24" viewBox="0 0 16 16".*<circle cx="8" cy="8" r="2" fill="currentColor"><\/circle>/)
})
