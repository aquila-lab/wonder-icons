import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as icons from '@wonder-design/wonder-icons-react'
import ChevronDownDefault from '@wonder-design/wonder-icons-react/icons/chevron-down'

const render = (Icon, props) => renderToStaticMarkup(createElement(Icon, props))

test('uses the drawing made for the requested size', () => {
  assert.match(render(icons.Plus, { size: 16 }), /width="16" height="16" viewBox="0 0 16 16"/)
  assert.match(render(icons.Plus, { size: 20 }), /viewBox="0 0 20 20"/)
  assert.match(render(icons.Plus), /width="24" height="24" viewBox="0 0 24 24"/)
})

test('an undrawn size uses the closest drawing, the larger one on a tie', () => {
  assert.match(render(icons.Plus, { size: 18 }), /width="18" height="18" viewBox="0 0 20 20"/)
  assert.match(render(icons.Plus, { size: 12 }), /width="12" height="12" viewBox="0 0 16 16"/)
  assert.match(render(icons.Plus, { size: 32 }), /viewBox="0 0 24 24"/)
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
  const markup = render(icons.Plus, { color: 'red', className: 'icon', 'data-id': 'x' })
  assert.match(markup, /color="red"/)
  assert.match(markup, /class="icon"/)
  assert.match(markup, /data-id="x"/)
})

test('stroke icons keep their stroke attributes', () => {
  assert.match(render(icons.Pin), /stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/)
})

test('every icon renders without React warnings, with an alias and a deep import', () => {
  const errors = []
  const original = console.error
  console.error = (...args) => errors.push(args.join(' '))
  try {
    const components = Object.entries(icons).filter(([name]) => name !== 'createWonderIcon' && !name.endsWith('Icon'))
    assert.equal(components.length, 328)
    for (const [name, Icon] of components) {
      assert.equal(icons[`${name}Icon`], Icon, `${name}Icon alias`)
      for (const size of [12, 16, 20, 24]) assert.match(render(Icon, { size }), /<svg/)
    }
  } finally {
    console.error = original
  }
  assert.deepEqual(errors, [])
  assert.equal(ChevronDownDefault, icons.ChevronDown)
})

test('createWonderIcon makes components from custom drawings', () => {
  const Dot = icons.createWonderIcon('Dot', { 16: [['circle', { cx: '8', cy: '8', r: '2', fill: 'currentColor' }]] })
  assert.equal(Dot.displayName, 'Dot')
  assert.match(render(Dot, { size: 24 }), /width="24" height="24" viewBox="0 0 16 16".*<circle cx="8" cy="8" r="2" fill="currentColor"><\/circle>/)
})
