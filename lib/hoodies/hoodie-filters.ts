/**
 * The hoodies page's addresses and its one filter.
 *
 * Client-safe and dependency-light on purpose: the filter bar is a client
 * component, and anything that links to a hoodie — the header menu, the home
 * page — needs the addresses without pulling the drop's content along with it.
 *
 * Kept apart from `lib/hoodies/hoodie-drop.ts`, which imports *this* file, so
 * the two never point at each other.
 */

import { PRODUCT_TAGS } from "@/lib/products/product-tags"

/**
 * Embroidered or plain: the real choice between these four pieces.
 *
 * Borrowed from the product tag vocabulary rather than spelled out again. Two
 * of these hoodies will one day be rows in the catalogue carrying the
 * `embroidered` and `plain` tags, and when that day comes the filter should
 * already be speaking the same words the database does.
 */
export const HOODIE_STYLES = {
  EMBROIDERED: PRODUCT_TAGS.EMBROIDERED,
  PLAIN: PRODUCT_TAGS.PLAIN,
} as const

export type HoodieStyle = (typeof HOODIE_STYLES)[keyof typeof HOODIE_STYLES]

/**
 * The styles in the order a customer meets them, wherever both are shown.
 *
 * Embroidered first: those are the two pieces the drop is really about, and
 * the plain ones read as its quieter half. One list rather than an order
 * written out in the filter bar and again in the header menu, so the two can
 * never drift apart.
 */
export const HOODIE_STYLES_IN_ORDER: HoodieStyle[] = [
  HOODIE_STYLES.EMBROIDERED,
  HOODIE_STYLES.PLAIN,
]

/**
 * How each style is written where a customer reads it.
 *
 * The values in `HOODIE_STYLES` are database tags — lowercase, and chosen to
 * match what the catalogue will one day store. These are the words shown on
 * screen. Keeping the two apart means renaming a tag cannot silently rewrite
 * the header menu, and capitalising a label cannot break a `?style=` address
 * someone has bookmarked.
 */
export const HOODIE_STYLE_LABELS: Record<HoodieStyle, string> = {
  [HOODIE_STYLES.EMBROIDERED]: "Meena (مینه)",
  [HOODIE_STYLES.PLAIN]: " Khayst (ښایست)",
}

/** What the grid is showing. Appears in the address as `?style=`. */
export const HOODIE_FILTERS = {
  ALL: "all",
  EMBROIDERED: HOODIE_STYLES.EMBROIDERED,
  PLAIN: HOODIE_STYLES.PLAIN,
} as const

export type HoodieFilter = (typeof HOODIE_FILTERS)[keyof typeof HOODIE_FILTERS]

export const DEFAULT_HOODIE_FILTER: HoodieFilter = HOODIE_FILTERS.ALL

/**
 * Turn a raw `?style=` value into a filter we trust.
 *
 * Anything unrecognised — a typo, an old bookmark, someone editing the address
 * bar — falls back to showing everything rather than an empty page.
 */
export function parseHoodieFilter(rawValue: string | undefined): HoodieFilter {
  const isKnown = Object.values(HOODIE_FILTERS).some((filter) => filter === rawValue)
  return isKnown ? (rawValue as HoodieFilter) : DEFAULT_HOODIE_FILTER
}

/** Where the hoodie drop lives. */
export const HOODIES_HREF = "/tops/hoodies"

/**
 * The listing page for one filter, e.g. `/tops/hoodies?style=plain`.
 *
 * Everything that links into the listing builds its address here instead of
 * writing the query string out by hand, so renaming the route or the `?style=`
 * key is a change to this one function.
 */
export function hoodiesHref(filter: HoodieFilter = DEFAULT_HOODIE_FILTER): string {
  if (filter === DEFAULT_HOODIE_FILTER) return HOODIES_HREF
  return `${HOODIES_HREF}?style=${filter}`
}

/** One hoodie's own page, e.g. `/tops/hoodies/khushaal`. */
export function hoodieHref(slug: string): string {
  return `${HOODIES_HREF}/${slug}`
}
