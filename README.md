# Wonder Icons

The 342 interface icons from [Wonder](https://wonder.so). Most icons are scaled from one drawing; these aren't. Each was drawn separately at **16, 20 and 24px**, with 12px drawings for the smallest controls, so lines land on the pixel grid at the sizes you actually use.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/preview-dark.svg">
  <img alt="Every Wonder icon" src="assets/preview-light.svg">
</picture>

## Packages

| Package | For |
|---|---|
| [`@wonder/icons`](packages/icons) | SVG files and framework-free path data, for any stack |
| [`@wonder/icons-react`](packages/icons-react) | React components |

## React

```sh
npm install @wonder/icons-react
```

```jsx
import { Plus, ChevronDown } from '@wonder/icons-react'

<Plus />                        // 24px drawing
<Plus size={16} />              // 16px drawing, not a shrunk 24
<ChevronDown size={18} />       // closest drawing: 20px, shown at 18
<Plus color="tomato" />         // defaults to the surrounding text colour
<Plus title="Add" />            // named for screen readers; hidden without one
```

Every component also has an `…Icon` alias (`PlusIcon`) for names that clash with your own, and passes other props (`className`, `onClick`, `style`, `ref` …) to the `<svg>`. Import one file directly with `@wonder/icons-react/icons/chevron-down`.

Sizes in other units (`"1em"`, `"1.5rem"`) use the 24px drawing.

## Any other stack

```sh
npm install @wonder/icons
```

- SVG files: `@wonder/icons/icons/<size>/<name>.svg`, e.g. `icons/16/plus.svg`.
- Path data: `getIconNode('plus', 16)` returns the drawing for that size as `[element, attributes]` pairs, ready for any renderer.

```js
import { getIconNode, iconNames } from '@wonder/icons'

const { size, nodes } = getIconNode('chevron-down', 18) // size: 20
```

- Search data: `@wonder/icons/icons.json` lists every icon's categories, tags, drawn sizes and other names, for building an icon picker.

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
packages/icons            @wonder/icons, generated
packages/icons-react      @wonder/icons-react, generated
scripts/build.mjs         checks the sources, runs SVGO, generates both packages
```

## License

[MIT](LICENSE) © Aquila Labs, Inc. (Wonder). Logos of other companies and of Wonder itself are not part of this set.
