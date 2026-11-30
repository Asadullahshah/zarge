/**
 * The shapes and constants the navigation menu is built from.
 *
 * This file is deliberately free of database code so that client components
 * (the header, the Tops menu) can import it. The query that fills these shapes
 * lives in `lib/get-navigation-tree.ts`, which only the server may import.
 *
 * Shape note: the two doors — Tops and Bottoms — are fixed by the design, not
 * by the database, so the skeleton is config here. Only the leaves (the shirt
 * collections, their shirts, and the hoodies) are queried.
 */

/** Category slugs the navigation looks for. Created by `scripts/setup-category-tree.ts`. */
export const NAVIGATION_CATEGORY_SLUGS = {
  TOPS: "tops",
  SHIRTS: "shirts",
  HOODIES: "hoodies",
  BOTTOMS: "bottoms",
} as const

/**
 * The two shirt collections, in the order the deck shows them (slide 7).
 *
 * Looked up by their own slugs rather than by their parent category, so the
 * menu works both before and after the category tree is reorganised.
 */
export const SHIRT_COLLECTION_SLUGS = ["still-becoming", "unspoken-resilience"] as const

/**
 * Where "see every top on one page" points (slide 7, marker 5).
 *
 * `/products` today because the dedicated `/tops` page is a later ticket.
 * Change this one constant when that page lands.
 */
export const ALL_TOPS_HREF = "/products"

/** A single product as the menu needs it — just enough to render one line. */
export type NavigationProduct = {
  name: string
  slug: string
  /** Render greyed out and unclickable (slide 7, marker 4). */
  isComingSoon: boolean
}

/** A shirt collection and the shirts inside it (slide 7, markers 1–2). */
export type NavigationCollection = {
  name: string
  slug: string
  products: NavigationProduct[]
}

/** Everything the Tops menu needs in order to render. */
export type NavigationTree = {
  /** Shirt collections with their shirts underneath. */
  shirtCollections: NavigationCollection[]
  /** All hoodies, newest first (slide 7, marker 3). Empty until hoodies exist. */
  hoodies: NavigationProduct[]
  /** True once a `shirts` category exists, so the menu only links to real pages. */
  hasShirtsCategory: boolean
  /** True once a `hoodies` category exists. */
  hasHoodiesCategory: boolean
}

/** Rendered when the tree could not be loaded — a menu with no product lists. */
export const EMPTY_NAVIGATION_TREE: NavigationTree = {
  shirtCollections: [],
  hoodies: [],
  hasShirtsCategory: false,
  hasHoodiesCategory: false,
}
