/**
 * The two-door navigation tree (deck slides 4 and 7).
 *
 * Shape note: the two doors — Tops and Bottoms — are fixed by the design, not
 * by the database, so the skeleton lives here as config. Only the leaves (the
 * shirt collections, their shirts, and the hoodies) are queried.
 *
 * That split matters because it lets the new menu ship *before* the category
 * tree is reorganised: the collections are looked up by their own slugs rather
 * than by their parent, so re-parenting them under Shirts later changes nothing
 * here. Sections with nothing in them simply don't render.
 */

/** Category slugs the navigation looks for. Created by `scripts/setup-taxonomy.ts`. */
export const NAV_CATEGORY_SLUGS = {
  TOPS: "tops",
  SHIRTS: "shirts",
  HOODIES: "hoodies",
  BOTTOMS: "bottoms",
} as const

/** The two shirt collections, in the order the deck shows them (slide 7). */
export const SHIRT_COLLECTION_SLUGS = ["still-becoming", "unspoken-resilience"] as const

/**
 * Where "see every top on one page" points (slide 7, marker 5).
 *
 * `/products` today because the dedicated `/tops` page is a later ticket.
 * Change this one constant when that page lands.
 */
export const ALL_TOPS_HREF = "/products"

export type NavProduct = {
  name: string
  slug: string
  /** Render greyed out and unclickable (slide 7, marker 4). */
  comingSoon: boolean
}

export type NavCollection = {
  name: string
  slug: string
  products: NavProduct[]
}

export type NavTree = {
  /** Shirt collections with their shirts underneath (slide 7, markers 1–2). */
  shirtCollections: NavCollection[]
  /** All hoodies, newest first (slide 7, marker 3). Empty until hoodies exist. */
  hoodies: NavProduct[]
  /** True once a `shirts` category exists, so we only link to a real page. */
  hasShirtsCategory: boolean
  /** True once a `hoodies` category exists. */
  hasHoodiesCategory: boolean
}

export const EMPTY_NAV_TREE: NavTree = {
  shirtCollections: [],
  hoodies: [],
  hasShirtsCategory: false,
  hasHoodiesCategory: false,
}
