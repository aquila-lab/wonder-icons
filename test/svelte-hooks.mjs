// Lets Node import .svelte files, the way an app's bundler would: each one is
// compiled for server rendering when it is imported. Import this module
// before importing @wonder-design/icons-svelte.
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'
import { compile } from 'svelte/compiler'

export const warnings = []

registerHooks({
  load(url, context, nextLoad) {
    if (!url.endsWith('.svelte')) return nextLoad(url, context)
    const filename = fileURLToPath(url)
    const { js, warnings: found } = compile(readFileSync(filename, 'utf8'), { filename, generate: 'server' })
    warnings.push(...found.map(warning => `${filename}: ${warning.code}`))
    return { format: 'module', source: js.code, shortCircuit: true }
  }
})
