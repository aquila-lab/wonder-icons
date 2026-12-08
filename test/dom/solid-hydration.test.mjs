import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import './setup.mjs'

test('Solid hydration reuses the server title and keeps its accessible name current', async t => {
  // A separate process resolves Solid's server build, without --conditions=browser.
  const markup = execFileSync(process.execPath, ['--input-type=module', '--eval', `
    import { createComponent } from 'solid-js'
    import { renderToString } from 'solid-js/web'
    import { Plus } from '@wonder-design/icons-solid'
    console.log(renderToString(() => createComponent(Plus, { size: 16, title: 'Add & <item>' })))
  `], { cwd: new URL('../..', import.meta.url), encoding: 'utf8' })

  const { createComponent, createSignal } = await import('solid-js')
  const { hydrate } = await import('solid-js/web')
  const { Plus } = await import('@wonder-design/icons-solid')
  const root = document.createElement('div')
  root.innerHTML = markup.trim()
  const svg = root.querySelector('svg')
  const serverTitle = svg.querySelector('title')
  const serverPath = svg.querySelector('path')

  // The state normally initialized by Solid's HydrationScript.
  globalThis._$HY = { completed: new WeakSet(), events: [], r: {} }
  t.after(() => { delete globalThis._$HY })

  const [title, setTitle] = createSignal('Add & <item>')
  const [size, setSize] = createSignal(16)
  const dispose = hydrate(() => createComponent(Plus, {
    get title() { return title() },
    get size() { return size() }
  }), root)
  t.after(dispose)

  assert.equal(root.querySelector('svg'), svg)
  assert.equal(svg.querySelectorAll('title').length, 1)
  assert.equal(svg.querySelector('title'), serverTitle)
  assert.equal(svg.querySelector('path'), serverPath)
  assert.equal(serverTitle.namespaceURI, 'http://www.w3.org/2000/svg')
  assert.equal(serverTitle.textContent, 'Add & <item>')

  setTitle('Changed')
  assert.equal(svg.querySelectorAll('title').length, 1)
  assert.equal(svg.querySelector('title').textContent, 'Changed')
  assert.equal(svg.getAttribute('role'), 'img')
  assert.equal(svg.getAttribute('aria-hidden'), null)

  setSize(20)
  assert.equal(svg.getAttribute('viewBox'), '0 0 20 20')
  assert.equal(svg.querySelectorAll('title').length, 1)
  assert.equal(svg.querySelector('title').textContent, 'Changed')

  setTitle(undefined)
  assert.equal(svg.querySelector('title'), null)
  assert.equal(svg.getAttribute('role'), null)
  assert.equal(svg.getAttribute('aria-hidden'), 'true')

  setTitle('Restored')
  assert.equal(svg.querySelectorAll('title').length, 1)
  assert.equal(svg.querySelector('title').textContent, 'Restored')
  assert.equal(svg.querySelector('title').namespaceURI, 'http://www.w3.org/2000/svg')
  assert.equal(svg.getAttribute('role'), 'img')
  assert.equal(svg.getAttribute('aria-hidden'), null)
})
