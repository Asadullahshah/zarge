/**
 * The photograph and the two doors that open the home page.
 *
 * The hero is deliberately almost empty: one full-bleed image, the pre-order
 * countdown and two buttons. Changing the campaign shot or re-pointing a door
 * is an edit here rather than a hunt through JSX. The countdown is the one
 * thing that does *not* live here — see the note on `DiscoverHero` below.
 *
 * Client-safe: plain data, no database code.
 */

import { HOODIES_HREF } from "@/lib/hoodies/hoodie-filters"

/** One of the two doors at the foot of the hero. */
export type HeroDoor = {
  /** The words on the button, set in caps by the component. */
  label: string
  /** Where it leads. */
  href: string
}

/**
 * Everything the hero needs to render itself.
 *
 * There is no field for the small line above the buttons: that is the
 * pre-order countdown, which is worked out from `PREORDER_OPENS_ON` in
 * `preorder-window.ts` rather than typed in here. Writing "10 Days To
 * Preorder" into this file would be wrong by tomorrow.
 */
export type DiscoverHero = {
  /** Fills the screen behind everything else. */
  photo: {
    src: string
    alt: string
    /**
     * Which part of the photograph to keep when it is cropped to the screen,
     * as a CSS `object-position` value.
     *
     * The hero is always full-bleed, so a photograph taller than the screen
     * loses its top and bottom and a wider one loses its sides. Left to
     * itself the browser keeps the middle, which on a portrait shot on a
     * wide desktop means a band across the body with the head cut off. This
     * names the point to hold on to instead.
     *
     * It is a style rather than a Tailwind class on purpose: Tailwind only
     * generates classes it can read in the source, so a value coming from
     * this file at runtime would be compiled away.
     */
    focalPoint?: string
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
    // The shot is portrait and the screen is usually wider than it is tall,
    // so the crop is vertical. Held high enough to keep the head and the
    // hood in frame rather than the default middle band across the back.
    focalPoint: "center 22%",
  },
  // The client's two named doors, in the order they were asked for.
  doors: [
    { label: "Sale", href: "/sale" },
    // The hoodies' own page. This used to be the all-tops grid filtered to
    // hoodies, which reads the catalogue — and the drop is not in it, so the
    // button marked "Preorder Hoodie" led to an empty grid.
    { label: "Preorder Hoodie", href: HOODIES_HREF },
  ],
}
