/**
 * The photograph and the two doors that open the home page.
 *
 * The hero is deliberately almost empty: one full-screen image and two
 * buttons. Changing the campaign shot or re-pointing a door is an edit here
 * rather than a hunt through JSX.
 *
 * Client-safe: plain data, no database code.
 */

import { HOODIES_HREF } from "@/lib/hoodies/hoodie-filters"
import { TOPS_FILTERS, allTopsHref } from "@/lib/products/tops-filters"

/** One of the two doors at the foot of the hero. */
export type HeroDoor = {
  /** The words on the button, set in caps by the component. */
  label: string
  /** Where it leads. */
  href: string
}

/** Everything the hero needs to render itself. */
export type DiscoverHero = {
  /** Fills the screen behind everything else. */
  photo: {
    src: string
    alt: string
  }
  /** The two doors, left to right. */
  doors: [HeroDoor, HeroDoor]
}

export const DISCOVER_HERO: DiscoverHero = {
  photo: {
    // The campaign shot: the black hoodie from behind, on a near-white
    // studio background. It replaces the Blooming tee that was standing in
    // here until a real campaign image existed.
    src: "/img/hero-black-hoodie-back-centered.jpg",
    // Not decorative — it is the one picture the page opens on, and the
    // garment in it is the thing the two buttons below lead to.
    alt: "The Zargé oversized black hoodie, worn with the hood down and seen from behind",
  },
  doors: [
    // This was "Sale", leading to /sale. The shirts have one set price now and
    // nothing is marked down, so that page has nothing on it.
    { label: "Shop Shirts", href: allTopsHref(TOPS_FILTERS.SHIRTS) },
    // The hoodies' own page. The all-tops grid reads the catalogue, and the
    // drop is not in it.
    { label: "Order Now", href: HOODIES_HREF },
  ],
}
