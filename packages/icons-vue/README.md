# @wonder-design/icons-vue

[![@wonder-design/icons-vue on npm](https://img.shields.io/npm/v/@wonder-design/icons-vue?label=npm)](https://www.npmjs.com/package/@wonder-design/icons-vue)

Wonder's 328 interface icons as Vue 3 components. Each icon is drawn separately at 16, 20 and 24px instead of scaled, and `size` picks the closest drawing.

```sh
npm install @wonder-design/icons-vue
```

```vue
<script setup>
import { Plus } from '@wonder-design/icons-vue'
</script>

<template>
  <Plus :size="16" />
</template>
```

Browse every icon at [wonder.design/icons](https://wonder.design/icons).

Docs, the full icon preview and the packages for other frameworks: [github.com/aquila-lab/wonder-icons](https://github.com/aquila-lab/wonder-icons).

MIT © Aquila Labs, Inc. (Wonder)
