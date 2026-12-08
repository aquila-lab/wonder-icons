// Mounts an icon from each framework package in a DOM, as a browser would.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import '../dom/setup.mjs'

const SVG = 'http://www.w3.org/2000/svg'

function assertDrawn(root, { size, viewBox }) {
  const svg = root.querySelector('svg')
  assert.equal(svg.namespaceURI, SVG)
  assert.equal(svg.getAttribute('width'), String(size))
  assert.equal(svg.getAttribute('viewBox'), viewBox)
  assert.equal(svg.getAttribute('role'), 'img')
  assert.equal(svg.getAttribute('class'), 'icon')
  for (const child of svg.children) assert.equal(child.namespaceURI, SVG, `<${child.localName}> is an SVG element`)
  assert.equal(svg.querySelector('title').textContent, 'Add')
}

test('Vue renders SVG elements and follows size changes', async () => {
  const { createApp, h, nextTick, ref } = await import('vue')
  const { Plus } = await import('@wonder-design/icons-vue')
  const size = ref(16)
  const root = document.createElement('div')
  createApp({ render: () => h(Plus, { size: size.value, title: 'Add', class: 'icon' }) }).mount(root)
  assertDrawn(root, { size: 16, viewBox: '0 0 16 16' })
  size.value = 20
  await nextTick()
  assertDrawn(root, { size: 20, viewBox: '0 0 20 20' })
})

test('Solid renders SVG elements and follows size changes', async () => {
  const { createComponent, createSignal } = await import('solid-js')
  const { render } = await import('solid-js/web')
  const { Plus } = await import('@wonder-design/icons-solid')
  const [size, setSize] = createSignal(16)
  const root = document.createElement('div')
  render(() => createComponent(Plus, { get size() { return size() }, title: 'Add', class: 'icon' }), root)
  assertDrawn(root, { size: 16, viewBox: '0 0 16 16' })
  setSize(20)
  assertDrawn(root, { size: 20, viewBox: '0 0 20 20' })
})

test('Svelte renders SVG elements', async () => {
  const { flushSync, mount } = await import('svelte')
  const { Plus } = await import('@wonder-design/icons-svelte')
  const root = document.createElement('div')
  mount(Plus, { target: root, props: { size: 16, title: 'Add', class: 'icon' } })
  flushSync()
  assertDrawn(root, { size: 16, viewBox: '0 0 16 16' })
})
