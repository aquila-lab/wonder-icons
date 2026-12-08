import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { getIconNode, iconNames, iconNodes, iconSizes } from '@wonder-design/wonder-icons'

const packageRoot = dirname(createRequire(import.meta.url).resolve('@wonder-design/wonder-icons/package.json'))

test('lists every icon with its drawings', () => {
  assert.equal(iconNames.length, 328)
  assert.deepEqual(iconSizes, [16, 20, 24])
  assert.deepEqual(Object.keys(iconNodes.plus), ['16', '20', '24'])
})

test('getIconNode picks the closest drawing', () => {
  assert.equal(getIconNode('plus', 16).size, 16)
  assert.equal(getIconNode('plus', 18).size, 20)
  assert.equal(getIconNode('plus').size, 24)
  assert.equal(getIconNode('not-an-icon'), undefined)
  assert.deepEqual(getIconNode('pin', 16).nodes[0][0], 'path')
  assert.equal(getIconNode('pin', 16).nodes[0][1]['stroke-linecap'], 'round')
})

test('ships every drawing as an SVG file', () => {
  for (const name of iconNames) {
    for (const size of Object.keys(iconNodes[name])) {
      const file = join(packageRoot, 'icons', size, `${name}.svg`)
      assert.ok(existsSync(file), file)
    }
  }
  assert.match(readFileSync(join(packageRoot, 'icons', '16', 'plus.svg'), 'utf8'), /viewBox="0 0 16 16"/)
})
