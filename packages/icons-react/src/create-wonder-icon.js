import { createElement, forwardRef } from 'react'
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

  const Icon = forwardRef(function WonderIcon({ size = DEFAULT_SIZE, color, title, children, ...rest }, ref) {
    const drawn = drawingSizeFor(size, available)
    const labelled = Boolean(title || rest['aria-label'] || rest['aria-labelledby'])

    return createElement(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: size,
        height: size,
        viewBox: `0 0 ${drawn} ${drawn}`,
        fill: 'none',
        color,
        role: labelled ? 'img' : undefined,
        'aria-hidden': labelled ? undefined : true,
        ...rest,
        ref
      },
      title ? createElement('title', null, title) : null,
      ...drawings[drawn].map(([tag, attributes]) => createElement(tag, attributes)),
      children
    )
  })

  Icon.displayName = displayName
  return Icon
}
