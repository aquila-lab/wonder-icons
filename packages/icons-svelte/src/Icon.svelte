<script>
  import { nearestIconSize } from './nearest-icon-size.js'

  const PIXELS = /^\d+(\.\d+)?(px)?$/
  const DEFAULT_SIZE = 24

  let { drawings, size = DEFAULT_SIZE, color, title, children, ...rest } = $props()

  // A size given in other units (1em, 1.5rem, 100%) cannot be matched to a
  // drawing, so it uses the 24px one.
  const drawn = $derived(
    nearestIconSize(
      Object.keys(drawings).map(Number),
      typeof size === 'number' ? size : PIXELS.test(String(size)) ? Number.parseFloat(size) : DEFAULT_SIZE
    )
  )
  const labelled = $derived(Boolean(title || rest['aria-label'] || rest['aria-labelledby']))
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={size}
  height={size}
  viewBox="0 0 {drawn} {drawn}"
  fill="none"
  {color}
  role={labelled ? 'img' : undefined}
  aria-hidden={labelled ? undefined : 'true'}
  {...rest}
>
  {#if title}<title>{title}</title>{/if}
  {#each drawings[drawn] as [tag, attributes]}
    <svelte:element this={tag} xmlns="http://www.w3.org/2000/svg" {...attributes} />
  {/each}
  {@render children?.()}
</svg>
