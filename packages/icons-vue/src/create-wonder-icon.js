import { h } from 'vue'
import { nearestIconSize } from './nearest-icon-size.js'

const PIXELS = /^\d+(\.\d+)?(px)?$/
const DEFAULT_SIZE = 24

// A size given in other units (1em, 1.5rem, 100%) cannot be matched to a
// drawing, so it uses the 24px one.
function drawingSizeFor(size, available) {
  const pixels = typeof size === 'number' ? size : PIXELS.test(String(size)) ? Number.parseFloat(size) : DEFAULT_SIZE
  return nearestIconSize(available, pixels)
}

export function createWonderIcon(displayName, drawings) {
  const available = Object.keys(drawings).map(Number)

  const Icon = (props, { attrs, slots }) => {
    const size = props.size ?? DEFAULT_SIZE
    const drawn = drawingSizeFor(size, available)
    const labelled = Boolean(props.title || attrs['aria-label'] || attrs['aria-labelledby'])

    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: size,
        height: size,
        viewBox: `0 0 ${drawn} ${drawn}`,
        fill: 'none',
        color: props.color,
        role: labelled ? 'img' : undefined,
        'aria-hidden': labelled ? undefined : 'true',
        ...attrs
      },
      [
        props.title ? h('title', props.title) : null,
        ...drawings[drawn].map(([tag, attributes]) => h(tag, attributes)),
        slots.default?.()
      ]
    )
  }

  Icon.displayName = displayName
  Icon.props = { size: [Number, String], color: String, title: String }
  Icon.inheritAttrs = false
  return Icon
}
