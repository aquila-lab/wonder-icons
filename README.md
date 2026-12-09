# Wonder Icons

[![@wonder-design/icons on npm](https://img.shields.io/npm/v/@wonder-design/icons?label=icons)](https://www.npmjs.com/package/@wonder-design/icons)
[![@wonder-design/icons-react on npm](https://img.shields.io/npm/v/@wonder-design/icons-react?label=react)](https://www.npmjs.com/package/@wonder-design/icons-react)
[![@wonder-design/icons-vue on npm](https://img.shields.io/npm/v/@wonder-design/icons-vue?label=vue)](https://www.npmjs.com/package/@wonder-design/icons-vue)
[![@wonder-design/icons-svelte on npm](https://img.shields.io/npm/v/@wonder-design/icons-svelte?label=svelte)](https://www.npmjs.com/package/@wonder-design/icons-svelte)
[![@wonder-design/icons-solid on npm](https://img.shields.io/npm/v/@wonder-design/icons-solid?label=solid)](https://www.npmjs.com/package/@wonder-design/icons-solid)

The 328 interface icons from [Wonder](https://wonder.so). Most icons are scaled from one drawing; these aren't. Each was drawn separately at **16, 20 and 24px**, so lines land on the pixel grid at the sizes you actually use. Browse them all at [wonder.design/icons](https://wonder.design/icons).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/preview-dark.svg">
  <img alt="Every Wonder icon" src="assets/preview-light.svg">
</picture>

## Packages

| Package | For |
|---|---|
| [`@wonder-design/icons`](https://www.npmjs.com/package/@wonder-design/icons) | SVG files and framework-free path data, for any stack |
| [`@wonder-design/icons-react`](https://www.npmjs.com/package/@wonder-design/icons-react) | React components |
| [`@wonder-design/icons-vue`](https://www.npmjs.com/package/@wonder-design/icons-vue) | Vue 3 components |
| [`@wonder-design/icons-svelte`](https://www.npmjs.com/package/@wonder-design/icons-svelte) | Svelte 5 components |
| [`@wonder-design/icons-solid`](https://www.npmjs.com/package/@wonder-design/icons-solid) | Solid components |

## React

```sh
npm install @wonder-design/icons-react
```

```jsx
import { Plus, ChevronDown } from '@wonder-design/icons-react'

<Plus />                        // 24px drawing
<Plus size={16} />              // 16px drawing, not a shrunk 24
<ChevronDown size={18} />       // closest drawing: 20px, shown at 18
<Plus color="tomato" />         // defaults to the surrounding text colour
<Plus title="Add" />            // named for screen readers; hidden without one
```

Every component also has an `…Icon` alias (`PlusIcon`) for names that clash with your own, and passes other props (`className`, `onClick`, `style`, `ref` …) to the `<svg>`. Import one file directly with `@wonder-design/icons-react/icons/chevron-down`.

Sizes in other units (`"1em"`, `"1.5rem"`) use the 24px drawing.

## Vue, Svelte and Solid

The same components, with the same `size`, `color` and `title` props, `…Icon` aliases and one-file imports (`@wonder-design/icons-vue/icons/chevron-down`). Other attributes (`class`, `style`, event handlers …) go to the `<svg>`.

```sh
npm install @wonder-design/icons-vue      # Vue 3.3 or later
npm install @wonder-design/icons-svelte   # Svelte 5
npm install @wonder-design/icons-solid    # Solid 1.8 or later
```

```vue
<script setup>
import { Plus, ChevronDown } from '@wonder-design/icons-vue'
</script>

<template>
  <Plus :size="16" />
  <ChevronDown :size="18" title="Open" />
</template>
```

```svelte
<script>
  import { Plus, ChevronDown } from '@wonder-design/icons-svelte'
</script>

<Plus size={16} />
<ChevronDown size={18} title="Open" />
```

```jsx
import { Plus, ChevronDown } from '@wonder-design/icons-solid'

<Plus size={16} />
<ChevronDown size={18} title="Open" />
```

The Svelte package ships `.svelte` components for your bundler to compile, as SvelteKit and `@sveltejs/vite-plugin-svelte` do. Its one-file imports have a default export only.

## Any other stack

```sh
npm install @wonder-design/icons
```

- SVG files: `@wonder-design/icons/icons/<size>/<name>.svg`, e.g. `icons/16/plus.svg`.
- Path data: `getIconNode('plus', 16)` returns the drawing for that size as `[element, attributes]` pairs, ready for any renderer.

```js
import { getIconNode, iconNames } from '@wonder-design/icons'

const { size, nodes } = getIconNode('chevron-down', 18) // size: 20
```

- Search data: `@wonder-design/icons/icons.json` lists every icon's categories, tags, drawn sizes and other names, for building an icon picker.

## Renamed icons

A renamed icon keeps working under its old name, marked deprecated so your editor tells you the new one. Old names are removed only in a major version.

## Colour

Icons draw in `currentColor`. The few with a status dot (`clock-badge`, `comment-badge`) paint it with `var(--wonder-icon-accent)`, Wonder purple unless you set it:

```css
:root { --wonder-icon-accent: #0a84ff; }
```

## Contributing

Icon requests, bug reports and fixes are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has the SVG template for each size, the naming rules and how releases work. Report security problems as described in [SECURITY.md](SECURITY.md).

```
icons/<size>/<name>.svg   the drawings, the only hand-edited icon files
metadata/<name>.json      categories, tags and old names (icon.schema.json)
packages/icons            @wonder-design/icons, generated
packages/icons-react      @wonder-design/icons-react, generated
packages/icons-vue        @wonder-design/icons-vue, generated
packages/icons-svelte     @wonder-design/icons-svelte, generated
packages/icons-solid      @wonder-design/icons-solid, generated
scripts/build.mjs         checks the sources, runs SVGO, generates every package
```

## License

[MIT](LICENSE) © Aquila Labs, Inc. (Wonder). Logos of other companies and of Wonder itself are not part of this set.
