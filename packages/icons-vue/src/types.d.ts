import type { FunctionalComponent, SVGAttributes } from 'vue'

/** The shapes of one drawing, as SVG element names and their attributes. */
export type IconNode = ReadonlyArray<readonly [tag: string, attributes: Readonly<Record<string, string>>]>

export interface WonderIconProps extends Partial<Omit<SVGAttributes, 'color'>> {
  /**
   * Width and height. Each icon is drawn separately at 16, 20 and 24px, and
   * the drawing closest to this size is used. Sizes in other units (1em,
   * 1.5rem) use the 24px drawing. Defaults to 24.
   */
  size?: number | string
  /** The icon's colour. Defaults to the surrounding text colour. */
  color?: string
  /** Accessible name. Without a title or aria-label the icon is hidden from screen readers. */
  title?: string
}

export type WonderIcon = FunctionalComponent<WonderIconProps>

/** Makes a component from your own drawings, keyed by the size each was drawn for. */
export declare function createWonderIcon(displayName: string, drawings: Readonly<Partial<Record<16 | 20 | 24, IconNode>>>): WonderIcon
