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
  photo: { src: string; alt: string }
  /** The two doors, left to right. */
  doors: [HeroDoor, HeroDoor]
}

export const DISCOVER_HERO: DiscoverHero = {
  photo: {
    // TODO: swap in the real campaign shot once it is shot. A tight garment
    // close-up suits this layout best — the reference crops right into the
    // collar and the stitching, so the frame reads as texture rather than as
    // a product photo. Until then this is the Blooming tee, which at least
    // puts an actual Zargé garment in the frame; `object-cover` crops it to
    // the embroidery, which is roughly the crop the design wants.
    src: "/img/bloom.png",
    alt: "",
  },
  // The client's two named doors, in the order they were asked for.
  doors: [
    { label: "Sale", href: "/sale" },
    { label: "Preorder Hoodie", href: "/tops?type=hoodies" },
  ],
}
