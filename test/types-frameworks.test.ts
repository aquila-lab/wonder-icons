// Compiled with tsc, never run: checks the Vue, Solid and Svelte declarations.
import { h } from 'vue'
import { createWonderIcon as createVueIcon, Pin as VuePin, Plus as VuePlus, PlusIcon as VuePlusIcon, type WonderIconProps as VueProps } from '@wonder-design/icons-vue'
import VueChevronDown from '@wonder-design/icons-vue/icons/chevron-down'
import { createComponent } from 'solid-js'
import { createWonderIcon as createSolidIcon, Plus as SolidPlus, type WonderIconProps as SolidProps } from '@wonder-design/icons-solid'
import SolidChevronDown from '@wonder-design/icons-solid/icons/chevron-down'
import { type IconComponent, Plus as SveltePlus, PlusIcon as SveltePlusIcon, WonderIcon, type WonderIconProps as SvelteProps } from '@wonder-design/icons-svelte'
import SvelteChevronDown from '@wonder-design/icons-svelte/icons/chevron-down'

const vueProps: VueProps = { size: 20, color: 'red', title: 'Add', class: 'icon' }
export const vueNodes = [h(VuePlus, vueProps), h(VuePlusIcon, { size: '1.5rem' }), h(VueChevronDown, { 'aria-label': 'Open' }), h(VuePin, { 'stroke-width': 2 })]
export const VueCustom = createVueIcon('Custom', { 16: [['path', { d: 'M0 0h16v16H0z' }]] })

const solidProps: SolidProps = { size: 20, color: 'red', title: 'Add', class: 'icon' }
export const solidNodes = [createComponent(SolidPlus, solidProps), createComponent(SolidChevronDown, { size: '1.5rem' })]
export const SolidCustom = createSolidIcon('Custom', { 16: [['path', { d: 'M0 0h16v16H0z' }]] })
// @ts-expect-error size takes a number or a CSS length
export const badSolid = createComponent(SolidPlus, { size: {} })

const svelteProps: SvelteProps = { size: 20, color: 'red', title: 'Add', class: 'icon' }
export const svelteIcons: IconComponent[] = [SveltePlus, SveltePlusIcon, SvelteChevronDown]
export { svelteProps, WonderIcon }
