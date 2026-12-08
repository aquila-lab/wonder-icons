import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const repo = fileURLToPath(new URL('..', import.meta.url))

// The output sits inside the repository so the generated React modules resolve react from its node_modules.
function build(fixture) {
  const out = `test/.output/${fixture}`
  rmSync(new URL(`.output/${fixture}`, import.meta.url), { recursive: true, force: true })
  const result = spawnSync(process.execPath, ['scripts/build.mjs', `test/fixtures/${fixture}`, out], { cwd: repo, encoding: 'utf8' })
  return { ...result, out: new URL(`.output/${fixture}/`, import.meta.url) }
}

test('aliases are exported next to the icon, deprecated ones with a warning', async () => {
  const { status, stderr, out } = build('valid')
  assert.equal(status, 0, stderr)

  const react = await import(new URL('packages/icons-react/dist/index.js', out))
  assert.equal(react.OldDot, react.Dot)
  assert.equal(react.OldDotIcon, react.Dot)
  assert.equal(react.Spot, react.Dot)
  assert.equal((await import(new URL('packages/icons-react/dist/icons/old-dot.js', out))).default, react.Dot)

  const types = readFileSync(new URL('packages/icons-react/dist/index.d.ts', out), 'utf8')
  assert.match(types, /\/\*\* @deprecated Renamed to dot\. Use Dot\. \*\/\nexport declare const OldDot: WonderIcon/)
  assert.match(types, /\nexport declare const Spot: WonderIcon/)

  for (const framework of ['vue', 'solid']) {
    const icons = await import(new URL(`packages/icons-${framework}/dist/index.js`, out))
    assert.equal(icons.OldDot, icons.Dot, framework)
    assert.equal(icons.SpotIcon, icons.Dot, framework)
    assert.match(readFileSync(new URL(`packages/icons-${framework}/dist/index.d.ts`, out), 'utf8'), /\/\*\* @deprecated Renamed to dot\. Use Dot\. \*\/\nexport declare const OldDot: WonderIcon/)
  }
  const svelteIndex = readFileSync(new URL('packages/icons-svelte/dist/index.js', out), 'utf8')
  assert.match(svelteIndex, /export \{ default as OldDot, default as OldDotIcon \} from '\.\/icons\/dot\.svelte'/)
  assert.match(readFileSync(new URL('packages/icons-svelte/dist/icons/old-dot.svelte', out), 'utf8'), /import Target from '\.\/dot\.svelte'/)
  assert.match(readFileSync(new URL('packages/icons-svelte/dist/index.d.ts', out), 'utf8'), /\/\*\* @deprecated Renamed to dot\. Use Dot\. \*\/\nexport declare const OldDot: IconComponent/)

  const core = await import(new URL('packages/icons/dist/index.js', out))
  assert.deepEqual(core.iconAliases, { 'old-dot': 'dot', spot: 'dot' })
  assert.equal(core.getIconNode('old-dot', 16).size, 16)

  const catalog = JSON.parse(readFileSync(new URL('packages/icons/dist/icons.json', out), 'utf8'))
  assert.deepEqual(catalog.icons.dot.tags, ['point'])
  assert.deepEqual(catalog.icons.tiny.sizes, [16])
  assert.equal(catalog.categories.shapes.title, 'Shapes')
})

test('an icon drawn only at some sizes uses its closest drawing', async () => {
  const { out } = build('valid')
  const { Tiny } = await import(new URL('packages/icons-react/dist/index.js', out))
  assert.match(renderToStaticMarkup(createElement(Tiny, { size: 24 })), /width="24" height="24" viewBox="0 0 16 16"/)
})

test('rejects sources that break the rules, naming the file and the fix', () => {
  const { status, stderr } = build('invalid')
  assert.equal(status, 1)
  for (const problem of [
    'icons/16/red.svg: fill="#ff0000" must be currentColor',
    'metadata/ghost.json: has no drawing',
    'metadata/red.json: / must NOT have additional properties',
    "metadata/red.json: /aliases/0 must have required property 'reason'",
    'metadata/clash.json: category "nope" is not in categories.json',
    'metadata/clash.json: alias "partial" is already used by icons/<size>/partial.svg',
    'metadata/no-metadata.json: is missing',
    'metadata/partial.json: drawn at 16 only; draw 20, 24 or list "sizes": [16]'
  ]) {
    assert.ok(stderr.includes(problem), `expected "${problem}" in:\n${stderr}`)
  }
})
