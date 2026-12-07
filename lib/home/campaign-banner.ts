/**
 * The seasonal campaign band that sits under the featured tops.
 *
 * It is one wide photograph with almost nothing on it: the season it belongs
 * to, and nothing else. Everything that changes from one campaign to the next
 * — the picture, the season line — lives here, so next season is an edit to
 * one object rather than a hunt through JSX.
 *
 * Client-safe: plain data, no database code.
 */

/** Everything the campaign band needs to render itself. */
export type SeasonCampaignBanner = {
  /** The photograph that fills the band. */
  photo: {
    src: string
    alt: string
    /**
     * Which part of the photograph to keep when it is cropped to the band,
     * as a CSS `object-position` value.
     *
     * The band is much wider than it is tall, so a normal shot loses most of
     * its top and bottom. Left alone the browser keeps the middle, which on a
     * portrait shot is a band across the waist. This names the point to hold
     * on to instead.
     *
     * A style rather than a Tailwind class on purpose: Tailwind only
     * generates classes it can read in the source, so a value arriving from
     * this file at runtime would be compiled away.
     */
    focalPoint?: string
  }
  /** The small letterspaced line on the photograph, e.g. "Fall Winter 2027". */
  seasonLabel: string
}

export const SEASON_CAMPAIGN_BANNER: SeasonCampaignBanner = {
  photo: {
    // The campaign shot itself, no longer the hero's full-length portrait:
    // the same hoodie framed close on the hood and shoulders, which is the
    // part of the garment this band has the height to show.
    src: "/img/campaign-black-hoodie-hood.webp",
    alt: "The Zargé campaign shot — the oversized black hoodie framed close on the hood and shoulders",
    // Still a portrait shot in a landscape band, so only a horizontal slice
    // survives the crop. Held high: lower down the frame is all hood, a black
    // slab with nothing to read, while up here the slice keeps the head, the
    // raised hand and the shoulder, with the studio backdrop open to the left
    // for the season line to breathe against.
    focalPoint: "center 22%",
  },
  seasonLabel: "Fall Winter 2027",
}
