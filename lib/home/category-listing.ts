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
      // TODO: both tiles point at the full tops listing because neither
      // collection has a page of its own yet. Point them at the real
      // collection pages once those exist — same placeholder as the campaign
      // band's two doors, in lib/home/campaign-banner.ts.
      href: "/tops",
      photo: {
        // TODO: swap in the real Still Becoming campaign shot once it is
        // taken. The hero's hoodie photograph is standing in so the section
        // can be reviewed, and the focal point below will need nudging for
        // whatever replaces it.
        src: "/img/hero-black-hoodie-back.jpg",
        alt: "A Zargé piece worn by a model, photographed for the campaign",
        // Held high so the crop keeps the shoulders and hood rather than a
        // slice of the back.
        focalPoint: "center 25%",
      },
    },
    {
      label: "The Beloved Resilience",
      href: "/tops",
      photo: {
        // TODO: swap in the real Beloved Resilience campaign shot — see the
        // note above.
        src: "/img/hero-black-hoodie-back.jpg",
        alt: "A Zargé piece worn by a model, photographed for the campaign",
        focalPoint: "center 25%",
      },
    },
  ],
}
