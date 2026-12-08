#!/usr/bin/env node
// Installs the packed packages into a fresh project, the way people get them
// from npm, and uses every entry point. Run after `npm run build`.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// REACT_VERSION picks the React major to test against (the packages support 18 and later).
const REACT = process.env.REACT_VERSION ?? '19'
const dir = mkdtempSync(join(tmpdir(), 'wonder-icons-smoke-'))

// Vue, Svelte and Solid are tested at their current major versions.
const FRAMEWORKS = ['vue@3', 'svelte@5', 'solid-js@1']

const SMOKE = `import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire, registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createSSRApp, h } from 'vue'
import { renderToString as renderVue } from 'vue/server-renderer'
import { createComponent } from 'solid-js'
import { renderToString as renderSolid } from 'solid-js/web'
import { compile } from 'svelte/compiler'
import { render as renderSvelte } from 'svelte/server'
import { Plus } from '@wonder-design/icons-react'
import ChevronDown from '@wonder-design/icons-react/icons/chevron-down'
import { Plus as VuePlus } from '@wonder-design/icons-vue'
import VueChevronDown from '@wonder-design/icons-vue/icons/chevron-down'
import { Plus as SolidPlus } from '@wonder-design/icons-solid'
import SolidChevronDown from '@wonder-design/icons-solid/icons/chevron-down'
import { getIconNode, iconNames } from '@wonder-design/icons'
import catalog from '@wonder-design/icons/icons.json' with { type: 'json' }

// Svelte packages ship .svelte files for the app's bundler; compile them on import here.
registerHooks({
  load(url, context, nextLoad) {
    if (!url.endsWith('.svelte')) return nextLoad(url, context)
    const filename = fileURLToPath(url)
    return { format: 'module', source: compile(readFileSync(filename, 'utf8'), { filename, generate: 'server' }).js.code, shortCircuit: true }
  }
})
const { Plus: SveltePlus } = await import('@wonder-design/icons-svelte')
const { default: SvelteChevronDown } = await import('@wonder-design/icons-svelte/icons/chevron-down')

const require = createRequire(import.meta.url)
const vue = Icon => renderVue(createSSRApp({ render: () => h(Icon, { size: 16 }) }))
const solid = Icon => renderSolid(() => createComponent(Icon, { size: 16 }))
const svelte = Icon => renderSvelte(Icon, { props: { size: 16 } }).body

assert.match(renderToStaticMarkup(createElement(Plus, { size: 16 })), /viewBox="0 0 16 16"/)
assert.match(renderToStaticMarkup(createElement(ChevronDown)), /viewBox="0 0 24 24"/)
for (const Icon of [VuePlus, VueChevronDown]) assert.match(await vue(Icon), /viewBox="0 0 16 16"/)
for (const Icon of [SolidPlus, SolidChevronDown]) assert.match(solid(Icon), /viewBox="0 0 16 16"/)
for (const Icon of [SveltePlus, SvelteChevronDown]) assert.match(svelte(Icon), /viewBox="0 0 16 16"/)
assert.equal(getIconNode('plus', 20).size, 20)
assert.equal(Object.keys(catalog.icons).length, iconNames.length)
assert.match(readFileSync(require.resolve('@wonder-design/icons/icons/16/plus.svg'), 'utf8'), /viewBox="0 0 16 16"/)
const version = name => require(name + '/package.json').version
console.log('Packed packages work with React ' + version('react') + ', Vue ' + version('vue') + ', Svelte ' + version('svelte') + ' and Solid ' + version('solid-js') + ': ' + iconNames.length + ' icons.')
`

try {
  const pack = folder =>
    JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', dir], { cwd: join(REPO, 'packages', folder), encoding: 'utf8' }))[0].filename
  const tarballs = ['icons', 'icons-react', 'icons-vue', 'icons-svelte', 'icons-solid'].map(pack)

  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'wonder-icons-smoke', private: true, type: 'module' }))
  writeFileSync(join(dir, 'smoke.mjs'), SMOKE)
  execFileSync('npm', ['install', '--no-audit', '--no-fund', ...tarballs.map(file => `./${file}`), `react@${REACT}`, `react-dom@${REACT}`, ...FRAMEWORKS], { cwd: dir, stdio: 'inherit' })
  execFileSync(process.execPath, ['smoke.mjs'], { cwd: dir, stdio: 'inherit' })
} finally {
  rmSync(dir, { recursive: true, force: true })
}
