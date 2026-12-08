// Every name the packages export is recorded in exports.json. Removing one
// breaks imports, so it fails here; adding one needs recording on purpose:
//   npm run test:update-exports
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { test } from 'node:test'
import * as core from '@wonder-design/icons'
import * as react from '@wonder-design/icons-react'
import * as solid from '@wonder-design/icons-solid'
import * as vue from '@wonder-design/icons-vue'
import './svelte-hooks.mjs'

const svelte = await import('@wonder-design/icons-svelte')

const file = new URL('./exports.json', import.meta.url)
const current = {
  '@wonder-design/icons': Object.keys(core).sort(),
  '@wonder-design/icons-react': Object.keys(react).sort(),
  '@wonder-design/icons-solid': Object.keys(solid).sort(),
  '@wonder-design/icons-svelte': Object.keys(svelte).sort(),
  '@wonder-design/icons-vue': Object.keys(vue).sort()
}
if (process.env.UPDATE_EXPORTS) writeFileSync(file, `${JSON.stringify(current, null, 2)}\n`)
const recorded = JSON.parse(readFileSync(file, 'utf8'))

for (const [name, exports] of Object.entries(current)) {
  test(`${name} keeps every recorded export`, () => {
    const removed = recorded[name].filter(key => !exports.includes(key))
    assert.deepEqual(removed, [], 'Removing an export breaks imports. To rename an icon, list its old name under "aliases" in metadata/<name>.json.')
  })

  test(`${name} has no unrecorded exports`, () => {
    const added = exports.filter(key => !recorded[name].includes(key))
    assert.deepEqual(added, [], 'New exports: run `npm run test:update-exports` and commit test/exports.json.')
  })
}
