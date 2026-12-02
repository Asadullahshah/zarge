/**
 * The filter and sort options on the all-tops page, and the shapes that page
 * passes around.
 *
 * Client-safe: no database code here, so the filter bar and the product card
 * can import it. The query that fills these shapes lives in
 * `lib/get-tops-products.ts`, which only the server may import.
 */

import { ALL_TOPS_HREF } from "@/lib/navigation/navigation-types"

/** Which products the grid is showing. Appears in the URL as `?type=`. */
export const TOPS_FILTERS = {
  ALL: "all",
  SHIRTS: "shirts",
  HOODIES: "hoodies",
} as const

export type TopsFilter = (typeof TOPS_FILTERS)[keyof typeof TOPS_FILTERS]

/** How the grid is ordered. Appears in the URL as `?sort=`. */
export const TOPS_SORTS = {
  NEWEST: "newest",
  PRICE_LOW_TO_HIGH: "price-low",
  PRICE_HIGH_TO_LOW: "price-high",
} as const

export type TopsSort = (typeof TOPS_SORTS)[keyof typeof TOPS_SORTS]

export const DEFAULT_TOPS_FILTER: TopsFilter = TOPS_FILTERS.ALL
export const DEFAULT_TOPS_SORT: TopsSort = TOPS_SORTS.NEWEST

/** Labels for the sort control, in the order they are offered. */
export const TOPS_SORT_LABELS: { value: TopsSort; label: string }[] = [
  { value: TOPS_SORTS.NEWEST, label: "Newest" },
  { value: TOPS_SORTS.PRICE_LOW_TO_HIGH, label: "Price: low to high" },
  { value: TOPS_SORTS.PRICE_HIGH_TO_LOW, label: "Price: high to low" },
]

/**
 * Turn a raw `?type=` value into a filter we trust.
 *
 * Anything unrecognised — a typo, a stale bookmark, someone editing the URL —
 * falls back to showing everything rather than an empty page.
 */
export function parseTopsFilter(rawValue: string | undefined): TopsFilter {
  const isKnownFilter = Object.values(TOPS_FILTERS).some((filter) => filter === rawValue)
  return isKnownFilter ? (rawValue as TopsFilter) : DEFAULT_TOPS_FILTER
}

/** Same for `?sort=`: an unrecognised value falls back to newest first. */
export function parseTopsSort(rawValue: string | undefined): TopsSort {
  const isKnownSort = Object.values(TOPS_SORTS).some((sort) => sort === rawValue)
  return isKnownSort ? (rawValue as TopsSort) : DEFAULT_TOPS_SORT
}

/**
 * One size button on a product card.
 *
 * `variantId` is the specific variant that gets added to the cart. A product
 * sold in several colours has one variant per size-and-colour pair, so this is
 * the first variant of that size with stock left — picking a colour is what the
 * full product page is for.
 */
export type TopsProductSize = {
  /** What the button shows: "S", "M", "L", "XL". */
  shortLabel: string
  /** The size as the database spells it: "Small", "Medium", "Large", "XL". */
  fullLabel: string
  variantId: string | null
  /** Total stock across every colour in this size. */
  stock: number
}

/** A product as the all-tops page needs it. */
export type TopsProduct = {
  id: string
  name: string
  slug: string
  price: number
  salePrice?: number
  imageUrl: string
  sizes: TopsProductSize[]
  /** Shown but not buyable — renders as a locked card. */
  isComingSoon: boolean
  /** Which heading it sits under when nothing is filtered. */
  group: typeof TOPS_FILTERS.SHIRTS | typeof TOPS_FILTERS.HOODIES
}

/** How many products each filter button would show. */
export type TopsProductCounts = {
  all: number
  shirts: number
  hoodies: number
}

/**
 * The all-tops page URL for one filter, e.g. `/tops?type=hoodies`.
 *
 * Anything that links into the all-tops page — the home page's Shop Tops
 * tiles, the header, the drop section's buttons — builds its href here instead
 * of writing the query string out by hand. Rename the route or the `?type=`
 * key and this one function is the only place that has to change.
 */
export function allTopsHref(filter: TopsFilter = DEFAULT_TOPS_FILTER): string {
  if (filter === DEFAULT_TOPS_FILTER) return ALL_TOPS_HREF
  return `${ALL_TOPS_HREF}?type=${filter}`
}
