/**
 * The product tag vocabulary.
 *
 * The redesign needs a few product flags that have no column of their own
 * (a locked "coming soon" product, embroidered vs plain hoodies). They live on
 * `products.tags`, which the admin form already edits as a comma-separated list.
 *
 * Tags are free text, so a typo silently breaks a filter — or worse, makes an
 * unreleased product look purchasable. Every tag string in the app must come
 * from here. Never type one inline.
 */

export const PRODUCT_TAGS = {
  /** Visible but not yet buyable — renders as a locked card. Slides 5, 7, 10. */
  COMING_SOON: "coming-soon",
  /** Hoodie with embroidery, for the Hoodies page filter. Slide 10. */
  EMBROIDERED: "embroidered",
  /** Hoodie without embroidery, for the Hoodies page filter. Slide 10. */
  PLAIN: "plain",
} as const

export type ProductTag = (typeof PRODUCT_TAGS)[keyof typeof PRODUCT_TAGS]

/** Every tag the app understands — handy for admin hints and validation. */
export const KNOWN_PRODUCT_TAGS: readonly ProductTag[] = Object.values(PRODUCT_TAGS)

/**
 * Does this product carry the tag?
 *
 * Tolerant on purpose: `tags` is null on older rows, and admin-entered values
 * arrive with stray capitals and spaces.
 */
export function hasTag(tags: string[] | null | undefined, tag: ProductTag): boolean {
  if (!tags?.length) return false
  return tags.some((t) => t?.trim().toLowerCase() === tag)
}

/** A product that should be shown but cannot be bought yet. */
export function isComingSoon(product: { tags?: string[] | null } | null | undefined): boolean {
  return hasTag(product?.tags, PRODUCT_TAGS.COMING_SOON)
}

/** `"embroidered"` | `"plain"` | `null` when the product is not tagged either way. */
export function hoodieStyle(
  product: { tags?: string[] | null } | null | undefined
): typeof PRODUCT_TAGS.EMBROIDERED | typeof PRODUCT_TAGS.PLAIN | null {
  if (hasTag(product?.tags, PRODUCT_TAGS.EMBROIDERED)) return PRODUCT_TAGS.EMBROIDERED
  if (hasTag(product?.tags, PRODUCT_TAGS.PLAIN)) return PRODUCT_TAGS.PLAIN
  return null
}
