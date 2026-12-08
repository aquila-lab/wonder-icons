import { createComponent, createRenderEffect, mergeProps, splitProps } from 'solid-js'
import { Dynamic, getNextElement, isServer, ssrElement } from 'solid-js/web'
import { nearestIconSize } from './nearest-icon-size.js'

const PIXELS = /^\d+(\.\d+)?(px)?$/
const DEFAULT_SIZE = 24

// A size given in other units (1em, 1.5rem, 100%) cannot be matched to a
// drawing, so it uses the 24px one.
function drawingSizeFor(size, available) {
  const pixels = typeof size === 'number' ? size : PIXELS.test(String(size)) ? Number.parseFloat(size) : DEFAULT_SIZE
  return nearestIconSize(available, pixels)
}

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'

// Solid's Dynamic makes <title> an HTML element, which gives the SVG no
// accessible name, so in the browser it is created in the SVG namespace here
// (or picked up from the server-rendered markup while hydrating).
function SvgTitle(props) {
  if (isServer) {
    // Match getNextElement's hydration key without an extra component context.
    return ssrElement('title', props, undefined, true)
  }
  const title = getNextElement(() => document.createElementNS(SVG_NAMESPACE, 'title'))
  createRenderEffect(() => {
    title.textContent = props.children
  })
  return title
}

// Written without JSX, so the package needs no Solid compiler and runs both in
// the browser and on the server (solid-js/web resolves to the right build).
export function createWonderIcon(displayName, drawings) {
  const available = Object.keys(drawings).map(Number)

  function Icon(props) {
    const [local, rest] = splitProps(props, ['size', 'color', 'title', 'children'])
    const size = () => local.size ?? DEFAULT_SIZE
    const drawn = () => drawingSizeFor(size(), available)
    const labelled = () => Boolean(local.title || rest['aria-label'] || rest['aria-labelledby'])

    return createComponent(
      Dynamic,
      mergeProps(
        {
          component: 'svg',
          xmlns: SVG_NAMESPACE,
          get width() {
            return size()
          },
          get height() {
            return size()
          },
          get viewBox() {
            return `0 0 ${drawn()} ${drawn()}`
          },
          fill: 'none',
          get color() {
            return local.color
          },
          get role() {
            return labelled() ? 'img' : undefined
          },
          get 'aria-hidden'() {
            return labelled() ? undefined : 'true'
          }
        },
        rest,
        {
          get children() {
            return [
              local.title
                ? createComponent(SvgTitle, {
                    get children() {
                      return local.title
                    }
                  })
                : null,
              ...drawings[drawn()].map(([tag, attributes]) => createComponent(Dynamic, mergeProps({ component: tag }, attributes))),
              local.children
            ]
          }
        }
      )
    )
  }

  Object.defineProperty(Icon, 'name', { value: displayName })
  return Icon
}
