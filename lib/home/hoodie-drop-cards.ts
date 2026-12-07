/**
 * The hoodies shown under the brand line on the home page.
 *
 * The hoodies are not in the catalogue yet, so these cards cannot be read out
 * of the database the way a product listing is. Until the products exist, the
 * row is editorial: the four photographs and the name under each one live
 * here, in one object, so swapping a shot or writing the real names is editing
 * this file rather than hunting through JSX.
 *
 * Client-safe: plain data, no database code.
 */

/** One card in the hoodie row: a photograph and a name. */
export type HoodieDropCard = {
  /** Stable key for React, and the stem the photograph is named after. */
  id: string
  /** The name under the card, written in sentence case. The card sets it in
   *  letterspaced caps, so it is stored here the way a person would write it
   *  and stays readable for a screen reader and for whoever edits it next. */
  name: string
  /**
   * The same name written in its own script, e.g. "خوشال" for Khushaal, shown
   * in brackets after the Latin one.
   *
   * Kept apart from `name` for the reason the category tiles keep theirs
   * apart (see `nativeLabel` in lib/home/category-listing.ts): the caption is
   * letterspaced, and letterspacing a joined script like Pashto prises its
   * letters apart into something a reader of it would not recognise. The card
   * renders this one at normal spacing. Leave it out for a name that has no
   * second script — the two plain hoodies are named for their colour, so they
   * have none.
   */
  nativeName?: string
  /** The product shot. Portrait at 3:4, which is the shape the card renders. */
  image: string
  /** What the photograph shows, for anyone who cannot see it. */
  alt: string
}

export const HOODIE_DROP_CARDS: HoodieDropCard[] = [
  {
    id: "maroon-kilim-hood",
    // Kor is Pashto for home, which is what the kilim panel down the hood is:
    // a floor pattern from the house, carried out of it.
    name: "Kor",
    nativeName: "کور",
    image: "/img/hoodies/maroon-kilim-hood.jpg",
    alt: "Maroon oversized hoodie with a kilim panel embroidered down the hood and the Zargé script in gold on the chest",
  },
  {
    id: "black-kite-runner",
    // Khushaal is Pashto for happy — the boy and the kite on the chest.
    name: "Khushaal",
    nativeName: "خوشال",
    image: "/img/hoodies/black-kite-runner.jpg",
    alt: "Black oversized hoodie with the Kite Runner scene embroidered across the chest",
  },
  {
    id: "maroon-tonal",
    // The plain hoodies carry no scene, so they are named for their colour.
    name: "Burgundy",
    image: "/img/hoodies/maroon-tonal.jpg",
    alt: "Maroon oversized hoodie with the Zargé script embroidered in the same maroon thread",
  },
  {
    id: "black-tonal",
    name: "Black Hoodie",
    image: "/img/hoodies/black-tonal.jpg",
    alt: "Black oversized hoodie with the Zargé script embroidered in the same black thread",
  },
]

/** The heading over the row. Editorial copy, so it lives beside it. */
export const HOODIE_DROP_HEADING = "New in — Embroidered hoodies"
