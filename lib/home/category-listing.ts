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

/** One of the photographed doors in the listing. */
export type CategoryTile = {
  /** The collection name laid over the photograph, e.g. "Still Becoming".
   *  Set in caps and letterspaced by the component, so it is written here in
   *  normal sentence case and stays readable for a screen reader and for
   *  whoever edits it next. Kept short — it is laid over a picture, and a
   *  long name wraps to a second line on a narrow tile. */
  label: string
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
  /** The small letterspaced line above the tiles, e.g. "Explore Fitted". */
  eyebrow: string
  /** The tiles, left to right. Two in the approved design; the layout holds
   *  three or four just as well, so this is a plain list rather than a pair. */
  tiles: CategoryTile[]
}

export const CATEGORY_LISTING: CategoryListing = {
  eyebrow: "Explore Fitted",
  tiles: [
    {
      label: "Still Becoming",
      // The collection's own page. Slugs live in
      // lib/navigation/navigation-types.ts (SHIRT_COLLECTION_SLUGS) and are
      // written out here rather than imported, so this file stays a plain
      // description of what the section shows.
      href: "/category/still-becoming",
      photo: {
        // The Blooming tee — a flower opening a step at a time, which is the
        // collection's whole idea said in one picture.
        src: "/img/bloom.png",
        alt: "The Blooming tee worn back-to-camera, its embroidered flowers across the shoulders",
      },
    },
    {
      label: "The Beloved Resilience",
      href: "/category/unspoken-resilience",
      photo: {
        // The Beloved Silence tee — the sheathed sword wound with blossom,
        // the quiet-strength half of the catalogue.
        src: "/img/sword.png",
        alt: "The Beloved Silence tee worn back-to-camera, its embroidered sword and blossom down the spine",
      },
    },
  ],
}
