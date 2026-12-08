// A browser for the DOM tests: jsdom globals, and .svelte files compiled for
// the client when imported. Run with --conditions=browser so Solid and Svelte
// resolve to their browser builds.
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'
import { compile } from 'svelte/compiler'

const { window } = new JSDOM('<!doctype html><body></body>')
for (const key of ['window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'HTMLTemplateElement', 'SVGElement', 'Text', 'Comment', 'DocumentFragment', 'Range', 'MutationObserver', 'Event', 'CustomEvent', 'customElements', 'getComputedStyle']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? window : window[key], configurable: true, writable: true })
}
globalThis.requestAnimationFrame = callback => setTimeout(callback, 0)

registerHooks({
  load(url, context, nextLoad) {
    if (!url.endsWith('.svelte')) return nextLoad(url, context)
    const filename = fileURLToPath(url)
    return { format: 'module', source: compile(readFileSync(filename, 'utf8'), { filename, generate: 'client' }).js.code, shortCircuit: true }
  }
})
