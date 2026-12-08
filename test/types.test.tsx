// Compiled with tsc, never run: checks the published type declarations.
import { createRef } from 'react'
import { createWonderIcon, Pin, Plus, PlusIcon, type WonderIconProps } from '@wonder-design/wonder-icons-react'
import ChevronDown, { ChevronDownIcon } from '@wonder-design/wonder-icons-react/icons/chevron-down'
import { getIconNode, type IconName, iconNodes } from '@wonder-design/wonder-icons'

const ref = createRef<SVGSVGElement>()
const props: WonderIconProps = { size: 20, color: 'red', title: 'Add', className: 'icon', onClick: () => {} }

export const elements = [
  <Plus key="plus" {...props} ref={ref} />,
  <PlusIcon key="alias" size="1.5rem" />,
  <ChevronDown key="deep" aria-label="Open" />,
  <ChevronDownIcon key="deep-alias" />,
  <Pin key="pin" strokeWidth={2} />
]

export const Custom = createWonderIcon('Custom', { 16: [['path', { d: 'M0 0h16v16H0z', fill: 'currentColor' }]] })

const name: IconName = 'chevron-down'
export const drawing = getIconNode(name, 16)?.nodes ?? iconNodes.plus[24]

// @ts-expect-error not an icon name
export const unknown: IconName = 'not-an-icon'

// @ts-expect-error size takes a number or a CSS length
export const badSize = <Plus size={{}} />
