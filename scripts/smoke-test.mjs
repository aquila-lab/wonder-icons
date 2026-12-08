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

const SMOKE = `import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Plus } from '@wonder-design/wonder-icons-react'
import ChevronDown from '@wonder-design/wonder-icons-react/icons/chevron-down'
import { getIconNode, iconNames } from '@wonder-design/wonder-icons'
import catalog from '@wonder-design/wonder-icons/icons.json' with { type: 'json' }

const require = createRequire(import.meta.url)
assert.match(renderToStaticMarkup(createElement(Plus, { size: 16 })), /viewBox="0 0 16 16"/)
assert.match(renderToStaticMarkup(createElement(ChevronDown)), /viewBox="0 0 24 24"/)
assert.equal(getIconNode('plus', 20).size, 20)
assert.equal(Object.keys(catalog.icons).length, iconNames.length)
assert.match(readFileSync(require.resolve('@wonder-design/wonder-icons/icons/16/plus.svg'), 'utf8'), /viewBox="0 0 16 16"/)
console.log('Packed packages work with React ' + (await import('react')).version + ': ' + iconNames.length + ' icons.')
`

try {
  const pack = folder =>
    JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', dir], { cwd: join(REPO, 'packages', folder), encoding: 'utf8' }))[0].filename
  const tarballs = [pack('icons'), pack('icons-react')]

  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'wonder-icons-smoke', private: true, type: 'module' }))
  writeFileSync(join(dir, 'smoke.mjs'), SMOKE)
  execFileSync('npm', ['install', '--no-audit', '--no-fund', ...tarballs.map(file => `./${file}`), `react@${REACT}`, `react-dom@${REACT}`], { cwd: dir, stdio: 'inherit' })
  execFileSync(process.execPath, ['smoke.mjs'], { cwd: dir, stdio: 'inherit' })
} finally {
  rmSync(dir, { recursive: true, force: true })
}
