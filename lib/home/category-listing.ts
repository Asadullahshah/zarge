/**
 * The category listing that sits under the embroidery film.
 *
 * It is the page's one plain question — who are you shopping for — asked with
 * two photographs and one word on each. Everything that changes between one
 * season and the next, or the day Zargé adds a third category, lives here:
 * the line above the tiles, the pictures, the words on them, and where each
 * one leads. The component that draws it holds no copy of its own.
 *
 * Client-safe: plain data, no database code.
 */

import { HOODIE_FILTERS, hoodiesHref } from "@/lib/hoodies/hoodie-filters"

/** One of the photographed doors in the listing. */
export type CategoryTile = {
  /** The collection name laid over the photograph, e.g. "Still Becoming".
   *  Set in caps and letterspaced by the component, so it is written here in
   *  normal sentence case and stays readable for a screen reader and for
   *  whoever edits it next. Kept short — it is laid over a picture, and a
   *  long name wraps to a second line on a narrow tile. */
  label: string
  /**
   * The same name written in its own script, e.g. "ښایست" for Khayst, shown
   * in brackets after the Latin one.
   *
   * Kept apart from `label` because the component sets the label in wide
   * letterspaced caps, and letterspacing a joined script like Pashto prises
   * its letters apart into something a reader of it would not recognise. The
   * component renders this one at normal spacing for that reason. Leave it
   * out for a name that has no second script.
   */
  nativeLabel?: string
  /** Where the tile leads. */
  href: string
  /** The photograph that fills the tile. */
  photo: {
    src: string
    /** Describes the picture, not the link — the label above is already the
     *  link's own text, so repeating it here would have a screen reader say
     *  the same word twice. */
    alt: string
    /**
     * Which part of the photograph to keep when it is cropped to the tile's
     * portrait shape, as a CSS `object-position` value.
     *
     * Left alone the browser keeps the middle of the shot. These tiles are
     * tall and narrow, so a wide photograph loses its sides and a figure
     * standing off-centre can be cut in half. This names the point to hold on
     * to instead.
     *
     * A style rather than a Tailwind class on purpose: Tailwind only generates
     * classes it can read in the source, so a value arriving from this file at
     * runtime would be compiled away.
     */
    focalPoint?: string
  }
}

/** Everything the category listing needs to render itself. */
export type CategoryListing = {
  /** The small letterspaced line above the tiles, e.g. "Explore Zargé". */
  eyebrow: string
  /** The tiles, in reading order: two to a row, shirt then hoodie, so each
   *  row offers one of each. A plain list rather than a fixed pair, so a
   *  fifth and sixth tile need no change here. */
  tiles: CategoryTile[]
}

export const CATEGORY_LISTING: CategoryListing = {
  eyebrow: "Explore Zargé",
  tiles: [
    {
      label: "Still Becoming",
      // The collection's own page. Slugs live in
      // lib/navigation/navigation-types.ts (SHIRT_COLLECTION_SLUGS) and are
      // written out here rather than imported, so this file stays a plain
      // description of what the section shows.
      href: "/category/still-becoming",
      photo: {
        // The Blooming tee's back print, cropped to the stitching the way
        // the hoodie tiles are: a flower opening a step at a time, which is
        // the collection's whole idea said in one picture.
        src: "/img/still-becoming-bloom-embroidery.jpg",
        alt: "Embroidered flowers and the word blooming stitched on brown cloth",
      },
    },
    {
      label: "Khayst",
      nativeLabel: "ښایست",
      // Each hoodie tile leads to the hoodies page filtered to that
      // collection, where the collection's story is told above its pieces.
      // They used to point at the `hoodies` category, which reads the
      // catalogue — and the drop is sold on pre-order and is not in it, so the
      // tile landed on an empty collection saying no products were found.
      href: hoodiesHref(HOODIE_FILTERS.PLAIN),
      photo: {
        // The plain hoodies, which carry no scene on the back — only the
        // Zargé name stitched small on the chest. Khayst is Pashto for
        // beauty, and this is beauty with nothing added: one word on cloth.
        // The same photograph the Burgundy hoodie's own page opens on, read
        // from `public/img/hoodies/` rather than copied here, so the tile and
        // the page cannot drift apart.
        src: "/img/hoodies/maroon-script-close-up.jpg",
        alt: "The Zargé name embroidered in cream thread on the chest of a maroon hoodie",
        // No focal point: the file is already cut to the tile's own 3:4, so
        // the browser crops nothing and the stitching stays where it was put.
      },
    },
    {
      label: "Unspoken Resilience",
      href: "/category/unspoken-resilience",
      photo: {
        // The Beloved Silence tee's back print, cropped to the stitching —
        // the sheathed sword wound with blossom, the quiet-strength half of
        // the shirt catalogue.
        src: "/img/unspoken-resilience-sword-embroidery.jpg",
        alt: "Embroidered sword wound with cherry blossom stitched on black cloth",
      },
    },
    {
      label: "Meena",
      nativeLabel: "مینه",
      href: hoodiesHref(HOODIE_FILTERS.EMBROIDERED),
      photo: {
        // Khushaal, the kite-runner hoodie, worn and shot close on the
        // embroidery: a boy flying a kite under the mountains. Meena is
        // Pashto for love, and this is the piece that carries it.
        src: "/img/hoodies/khushaal-embroidery-close-up.jpg",
        alt: "Embroidered scene on a black hoodie: a boy flying a red kite in front of snow-capped mountains",
        // No focal point: the file is already the tile's own 3:4, so the
        // browser crops nothing.
      },
    },
  ],
}
