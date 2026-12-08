#!/usr/bin/env node
// Builds every package from the hand-edited sources:
//   icons/<size>/<name>.svg   the drawings, one file per size
//   metadata/<name>.json      categories, tags, sizes and aliases (icon.schema.json)
//   categories.json           the categories metadata may use
// Everything under packages/*/dist, packages/icons/icons and assets/ is generated.
//
//   node scripts/build.mjs                  build the repository
//   node scripts/build.mjs <source> <out>   build other sources into <out> (tests)
//
// One package per framework (React, Vue, Solid, Svelte), all from the same drawings.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import { optimize } from 'svgo'
import svgoConfig from '../svgo.config.mjs'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = resolve(process.argv[2] ?? REPO)
const OUT = resolve(process.argv[3] ?? REPO)

const CORE_PKG = join(OUT, 'packages', 'icons')
const CORE_SRC = join(REPO, 'packages', 'icons', 'src')
const pkg = folder => ({ dir: join(OUT, 'packages', folder), src: join(REPO, 'packages', folder, 'src') })
const REACT = pkg('icons-react')
const VUE = pkg('icons-vue')
const SOLID = pkg('icons-solid')
const SVELTE = pkg('icons-svelte')
// Names the framework packages export besides the icons.
const RESERVED = new Set(['WonderIcon'])

const SIZES = [16, 20, 24]
const REQUIRED_SIZES = [16, 20, 24]
const SHAPES = new Set(['path', 'circle', 'rect', 'ellipse', 'line', 'polyline', 'polygon'])
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
// Paint stays themeable: the text colour, nothing, the documented accent
// variable, or black for the faint outline some badges carry.
const PAINT = /^(currentColor|none|black|var\(--wonder-icon-accent\b[^)]*\)\)?)$/

const problems = []

function report(file, message) {
  problems.push(`${relative(SOURCE, file)}: ${message}`)
}

function parseAttributes(text, file) {
  const attributes = {}
  const rest = text.replace(/([a-zA-Z][a-zA-Z:-]*)="([^"]*)"/g, (_, key, value) => {
    attributes[key] = value
    return ''
  })
  if (rest.trim()) report(file, `cannot read attributes "${rest.trim()}"`)
  return attributes
}

// Reads a flat SVG: one <svg> holding only self-closing shapes.
function parseSvg(text, file, size, { checkPaint }) {
  const root = text.trim().match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>$/)
  if (!root) {
    report(file, 'must contain exactly one <svg> element')
    return []
  }

  const svg = parseAttributes(root[1], file)
  if (svg.viewBox !== `0 0 ${size} ${size}`) report(file, `viewBox must be "0 0 ${size} ${size}"`)

  const nodes = []
  const leftover = root[2].replace(/<([a-zA-Z]+)\b([^>]*?)\/>/g, (_, tag, attributeText) => {
    if (!SHAPES.has(tag)) report(file, `<${tag}> is not allowed; use ${[...SHAPES].join(', ')}`)
    const attributes = parseAttributes(attributeText, file)
    for (const key of checkPaint ? ['fill', 'stroke'] : []) {
      if (key in attributes && !PAINT.test(attributes[key])) {
        report(file, `${key}="${attributes[key]}" must be currentColor, none or var(--wonder-icon-accent, …)`)
      }
    }
    nodes.push([tag, attributes])
    return ''
  })

  if (leftover.trim()) report(file, `only self-closing shapes may sit inside <svg>, found "${leftover.trim().slice(0, 60)}"`)
  if (!nodes.length) report(file, 'draws nothing')
  return nodes
}

function readDrawings() {
  const icons = new Map()
  let folders = []
  try {
    folders = readdirSync(join(SOURCE, 'icons'))
  } catch {}
  for (const folder of folders) {
    if (!folder.startsWith('.') && !SIZES.includes(Number(folder))) report(join(SOURCE, 'icons', folder), `is not a drawing size; icons are drawn at ${SIZES.join(', ')}px`)
  }
  for (const size of SIZES) {
    let files
    try {
      files = readdirSync(join(SOURCE, 'icons', String(size)))
    } catch {
      continue
    }
    for (const file of files) {
      const path = join(SOURCE, 'icons', String(size), file)
      if (!file.endsWith('.svg')) {
        report(path, 'only .svg files belong in icons/')
        continue
      }
      const name = file.slice(0, -4)
      if (!NAME.test(name)) report(path, 'names are lowercase words joined by hyphens')

      const source = readFileSync(path, 'utf8')
      parseSvg(source, path, size, { checkPaint: true })
      const optimized = optimize(source, { ...svgoConfig, path }).data
      const nodes = parseSvg(optimized, path, size, { checkPaint: false })

      if (!icons.has(name)) icons.set(name, { svg: {}, nodes: {} })
      icons.get(name).svg[size] = `${optimized.trim()}\n`
      icons.get(name).nodes[size] = nodes
    }
  }
  return new Map([...icons].sort(([a], [b]) => a.localeCompare(b)))
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    report(path, `is not valid JSON (${error.message})`)
    return undefined
  }
}

function readMetadata(icons) {
  const categories = readJson(join(SOURCE, 'categories.json')) ?? {}
  const validate = new Ajv2020({ allErrors: true }).compile(JSON.parse(readFileSync(join(REPO, 'icon.schema.json'), 'utf8')))
  const metadata = new Map()

  let files = []
  try {
    files = readdirSync(join(SOURCE, 'metadata'))
  } catch {}
  for (const file of files) {
    const path = join(SOURCE, 'metadata', file)
    const name = file.replace(/\.json$/, '')
    if (!file.endsWith('.json')) report(path, 'only .json files belong in metadata/')
    else if (!icons.has(name)) report(path, `has no drawing in icons/<size>/${name}.svg`)
    else {
      const data = readJson(path)
      if (data && !validate(data)) {
        for (const error of validate.errors.filter(error => error.keyword !== 'if')) report(path, `${error.instancePath || '/'} ${error.message}`)
      } else if (data) metadata.set(name, data)
    }
  }

  for (const [name, icon] of icons) {
    const path = join(SOURCE, 'metadata', `${name}.json`)
    const data = metadata.get(name)
    if (!data) {
      if (!files.includes(`${name}.json`)) report(path, 'is missing; every icon needs one')
      continue
    }
    for (const category of data.categories) {
      if (!(category in categories)) report(path, `category "${category}" is not in categories.json`)
    }

    const drawn = Object.keys(icon.nodes).map(Number)
    const complete = REQUIRED_SIZES.every(size => drawn.includes(size))
    if (data.sizes && complete) report(path, '"sizes" is only for icons missing a 16, 20 or 24 drawing; remove it')
    if (!data.sizes && !complete) {
      report(path, `drawn at ${drawn.join(', ')} only; draw ${REQUIRED_SIZES.filter(size => !drawn.includes(size)).join(', ')} or list "sizes": [${drawn.join(', ')}]`)
    }
    if (data.sizes && [...data.sizes].sort((a, b) => a - b).join() !== drawn.join()) {
      report(path, `"sizes" says ${data.sizes.join(', ')} but icons/ has ${drawn.join(', ')}`)
    }
  }

  const exported = new Map([...icons.keys()].map(name => [name, `icons/<size>/${name}.svg`]))
  for (const [name, data] of metadata) {
    for (const alias of data.aliases ?? []) {
      const path = join(SOURCE, 'metadata', `${name}.json`)
      if (exported.has(alias.name)) report(path, `alias "${alias.name}" is already used by ${exported.get(alias.name)}`)
      exported.set(alias.name, `metadata/${name}.json`)
    }
  }

  return { categories, metadata }
}

const pascalCase = name => name.replace(/(^|-)([a-z0-9])/g, (_, __, letter) => letter.toUpperCase())
const camelCase = key => key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
const json = value => JSON.stringify(value)

function aliasesOf(metadata) {
  return [...metadata].flatMap(([target, data]) => (data.aliases ?? []).map(alias => ({ ...alias, target })))
}

function deprecationDoc(alias) {
  return alias.deprecated ? `/** @deprecated ${alias.reason} Use ${pascalCase(alias.target)}. */\n` : ''
}

function writeFile(path, contents) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, contents)
}

function buildCore(icons, { categories, metadata }) {
  rmSync(join(CORE_PKG, 'dist'), { recursive: true, force: true })
  rmSync(join(CORE_PKG, 'icons'), { recursive: true, force: true })
  for (const [name, icon] of icons) {
    for (const [size, svg] of Object.entries(icon.svg)) writeFile(join(CORE_PKG, 'icons', size, `${name}.svg`), svg)
  }

  const nodes = Object.fromEntries([...icons].map(([name, icon]) => [name, icon.nodes]))
  const aliases = aliasesOf(metadata)
  const catalog = {
    categories,
    icons: Object.fromEntries(
      [...icons].map(([name, icon]) => {
        const data = metadata.get(name)
        return [name, { categories: data.categories, tags: data.tags ?? [], sizes: Object.keys(icon.nodes).map(Number), aliases: data.aliases ?? [] }]
      })
    )
  }
  writeFile(join(CORE_PKG, 'dist', 'icons.json'), `${JSON.stringify(catalog, null, 2)}\n`)

  writeFile(
    join(CORE_PKG, 'dist', 'index.js'),
    `${readFileSync(join(CORE_SRC, 'nearest-icon-size.js'), 'utf8')}
export const iconSizes = ${json(SIZES)}

export const iconNodes = ${json(nodes)}

export const iconNames = Object.keys(iconNodes)

export const iconAliases = ${json(Object.fromEntries(aliases.map(alias => [alias.name, alias.target])))}

export function getIconNode(name, size = 24) {
  const drawings = iconNodes[iconAliases[name] ?? name]
  if (!drawings) return undefined
  const drawn = nearestIconSize(Object.keys(drawings).map(Number), size)
  return { size: drawn, nodes: drawings[drawn] }
}
`
  )

  const union = names => (names.length ? names.map(name => `\n  | ${json(name)}`).join('') : ' never')
  writeFile(
    join(CORE_PKG, 'dist', 'index.d.ts'),
    `export type IconName =${union([...icons.keys()])}

/** Other names icons are also known by, usually their names before a rename. */
export type IconAlias =${union(aliases.map(alias => alias.name))}

export type IconSize = ${SIZES.join(' | ')}

/** The shapes of one drawing, as SVG element names and their SVG attributes. */
export type IconNode = ReadonlyArray<readonly [tag: string, attributes: Readonly<Record<string, string>>]>

export declare const iconSizes: readonly IconSize[]
export declare const iconNames: readonly IconName[]
export declare const iconNodes: Readonly<Record<IconName, Readonly<Partial<Record<IconSize, IconNode>>>>>
export declare const iconAliases: Readonly<Record<IconAlias, IconName>>

/** The drawn size closest to \`wanted\`, preferring the larger of two equally close sizes. */
export declare function nearestIconSize<Size extends number>(available: readonly Size[], wanted: number): Size | undefined

/** The drawing to use for \`name\` at \`size\` pixels, or undefined for an unknown name. */
export declare function getIconNode(name: IconName | IconAlias, size?: number): { size: IconSize; nodes: IconNode } | undefined
`
  )
}

function reactNodes(drawings) {
  return Object.fromEntries(
    Object.entries(drawings).map(([size, nodes]) => [
      size,
      nodes.map(([tag, attributes]) => [tag, Object.fromEntries(Object.entries(attributes).map(([key, value]) => [camelCase(key), value]))])
    ])
  )
}

// Every component name the framework packages export, checked once for clashes.
function componentsOf(icons, { metadata }) {
  const owners = new Map()
  const claim = (component, owner) => {
    const path = join(SOURCE, 'metadata', `${owner}.json`)
    if (owners.has(component)) report(path, `component name ${component} clashes with ${owners.get(component)}`)
    if (RESERVED.has(`${component}Icon`)) report(path, `component name ${component}Icon is reserved by the packages`)
    owners.set(component, owner)
  }

  const list = [...icons].map(([name, icon]) => {
    const component = pascalCase(name)
    claim(component, name)
    return { name, component, nodes: icon.nodes }
  })
  const aliases = aliasesOf(metadata).map(alias => {
    const component = pascalCase(alias.name)
    claim(component, alias.target)
    return { name: alias.name, component, target: alias.target, targetComponent: pascalCase(alias.target), doc: deprecationDoc(alias) }
  })
  return { list, aliases }
}

// React, Vue and Solid: each icon is a module calling the package's
// createWonderIcon with its drawings, and an alias re-exports its target.
function buildComponentPackage({ dir, src }, { list, aliases }, toNodes = nodes => nodes) {
  const dist = join(dir, 'dist')
  rmSync(dist, { recursive: true, force: true })

  const nearest = readFileSync(join(CORE_SRC, 'nearest-icon-size.js'), 'utf8')
  const factory = readFileSync(join(src, 'create-wonder-icon.js'), 'utf8')
  const importLine = "import { nearestIconSize } from './nearest-icon-size.js'\n"
  if (!factory.includes(importLine)) throw new Error(`${relative(REPO, src)}/create-wonder-icon.js must import nearestIconSize from './nearest-icon-size.js'`)
  writeFile(join(dist, 'create-wonder-icon.js'), factory.replace(importLine, nearest))
  cpSync(join(src, 'types.d.ts'), join(dist, 'types.d.ts'))

  const indexJs = ["export { createWonderIcon } from './create-wonder-icon.js'"]
  const indexDts = [
    "export type { IconNode, WonderIcon, WonderIconProps } from './types.js'",
    "export { createWonderIcon } from './types.js'",
    "import type { WonderIcon } from './types.js'",
    ''
  ]

  for (const { name, component, nodes } of list) {
    writeFile(
      join(dist, 'icons', `${name}.js`),
      `import { createWonderIcon } from '../create-wonder-icon.js'

export const ${component} = /* @__PURE__ */ createWonderIcon(${json(component)}, ${json(toNodes(nodes))})
export { ${component} as ${component}Icon }
export default ${component}
`
    )
    writeFile(
      join(dist, 'icons', `${name}.d.ts`),
      `import type { WonderIcon } from '../types.js'

export declare const ${component}: WonderIcon
export { ${component} as ${component}Icon }
export default ${component}
`
    )
    indexJs.push(`export { ${component}, ${component}Icon } from './icons/${name}.js'`)
    indexDts.push(`export declare const ${component}: WonderIcon`, `export declare const ${component}Icon: WonderIcon`)
  }

  for (const { name, component, target, targetComponent, doc } of aliases) {
    writeFile(
      join(dist, 'icons', `${name}.js`),
      `export { ${targetComponent} as ${component}, ${targetComponent} as ${component}Icon, ${targetComponent} as default } from './${target}.js'\n`
    )
    writeFile(
      join(dist, 'icons', `${name}.d.ts`),
      `import type { WonderIcon } from '../types.js'

${doc}export declare const ${component}: WonderIcon
${doc}export declare const ${component}Icon: WonderIcon
${doc}declare const _default: WonderIcon
export default _default
`
    )
    indexJs.push(`export { ${targetComponent} as ${component}, ${targetComponent} as ${component}Icon } from './icons/${target}.js'`)
    indexDts.push(`${doc}export declare const ${component}: WonderIcon`, `${doc}export declare const ${component}Icon: WonderIcon`)
  }

  writeFile(join(dist, 'index.js'), `${indexJs.join('\n')}\n`)
  writeFile(join(dist, 'index.d.ts'), `${indexDts.join('\n')}\n`)
}

// Svelte packages ship .svelte source that the app's bundler compiles: each
// icon is a small component passing its drawings to the shared Icon.svelte.
function buildSvelte({ dir, src }, { list, aliases }) {
  const dist = join(dir, 'dist')
  rmSync(dist, { recursive: true, force: true })
  cpSync(join(CORE_SRC, 'nearest-icon-size.js'), join(dist, 'nearest-icon-size.js'))
  cpSync(join(src, 'Icon.svelte'), join(dist, 'Icon.svelte'))
  cpSync(join(src, 'types.d.ts'), join(dist, 'types.d.ts'))

  const indexJs = ["export { default as WonderIcon } from './Icon.svelte'"]
  const indexDts = [
    "export type { IconComponent, IconNode, WonderIconProps } from './types.js'",
    "export { WonderIcon } from './types.js'",
    "import type { IconComponent } from './types.js'",
    ''
  ]
  const declaration = (doc = '') => `import type { IconComponent } from '../types.js'

${doc}declare const component: IconComponent
export default component
`

  for (const { name, component, nodes } of list) {
    writeFile(
      join(dist, 'icons', `${name}.svelte`),
      `<script>
  import WonderIcon from '../Icon.svelte'

  const drawings = ${json(nodes)}
  let props = $props()
</script>

<WonderIcon {drawings} {...props} />
`
    )
    writeFile(join(dist, 'icons', `${name}.svelte.d.ts`), declaration())
    indexJs.push(`export { default as ${component}, default as ${component}Icon } from './icons/${name}.svelte'`)
    indexDts.push(`export declare const ${component}: IconComponent`, `export declare const ${component}Icon: IconComponent`)
  }

  for (const { name, component, target, doc } of aliases) {
    writeFile(
      join(dist, 'icons', `${name}.svelte`),
      `<script>
  import Target from './${target}.svelte'

  let props = $props()
</script>

<Target {...props} />
`
    )
    writeFile(join(dist, 'icons', `${name}.svelte.d.ts`), declaration(doc))
    indexJs.push(`export { default as ${component}, default as ${component}Icon } from './icons/${target}.svelte'`)
    indexDts.push(`${doc}export declare const ${component}: IconComponent`, `${doc}export declare const ${component}Icon: IconComponent`)
  }

  writeFile(join(dist, 'index.js'), `${indexJs.join('\n')}\n`)
  writeFile(join(dist, 'index.d.ts'), `${indexDts.join('\n')}\n`)
}

function renderShapes(nodes) {
  return nodes
    .map(([tag, attributes]) => `<${tag} ${Object.entries(attributes).map(([key, value]) => `${key}="${value}"`).join(' ')}/>`)
    .join('')
}

function buildPreview(icons, color, file) {
  const columns = 20
  const cell = 48
  const icon = 24
  const rows = Math.ceil(icons.size / columns)
  const cells = [...icons].map(([name, { nodes }], index) => {
    const drawn = SIZES.filter(size => nodes[size]).sort((a, b) => Math.abs(a - icon) - Math.abs(b - icon) || b - a)[0]
    const x = (index % columns) * cell + (cell - icon) / 2
    const y = Math.floor(index / columns) * cell + (cell - icon) / 2
    return `<svg x="${x}" y="${y}" width="${icon}" height="${icon}" viewBox="0 0 ${drawn} ${drawn}" fill="none"><title>${name}</title>${renderShapes(nodes[drawn])}</svg>`
  })
  writeFile(
    file,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${columns * cell}" height="${rows * cell}" viewBox="0 0 ${columns * cell} ${rows * cell}" fill="none" color="${color}">\n${cells.join('\n')}\n</svg>\n`
  )
}

const icons = readDrawings()
const metadata = readMetadata(icons)
if (!problems.length) {
  buildCore(icons, metadata)
  const components = componentsOf(icons, metadata)
  if (!problems.length) {
    buildComponentPackage(REACT, components, reactNodes)
    buildComponentPackage(VUE, components)
    buildComponentPackage(SOLID, components)
    buildSvelte(SVELTE, components)
  }
}
if (!problems.length) {
  buildPreview(icons, '#1f1f1f', join(OUT, 'assets', 'preview-light.svg'))
  buildPreview(icons, '#e8e8e8', join(OUT, 'assets', 'preview-dark.svg'))
}

if (problems.length) {
  console.error(`Icon sources have ${problems.length} problem(s):\n${problems.map(line => `  ${line}`).join('\n')}`)
  process.exit(1)
}

console.log(`Built ${icons.size} icons.`)
