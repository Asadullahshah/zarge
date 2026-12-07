/**
 * The story behind the hoodie we are currently featuring on the home page.
 *
 * The "new drop" section is a picture of one embroidery with a dot sitting on
 * each motif. Hovering or tapping a dot lights up the line that explains what
 * that motif stands for. All of that copy — the title, the intro, every motif
 * and where its dot sits on the photo — lives here, so swapping in the next
 * drop is editing one object rather than hunting through JSX.
 *
 * Client-safe: plain data, no database code.
 */

import { HOODIES_HREF, hoodieHref } from "@/lib/hoodies/hoodie-filters"

/** One motif on the embroidery, and the meaning it carries. */
export type EmbroideryStitch = {
  /** Stable key, also used to match a dot with its row in the list. */
  id: string
  /** What the motif is, e.g. "The kite". */
  label: string
  /** What it stands for, e.g. "Hope and freedom". */
  meaning: string
  /** The thread colour, so the dot on the photo matches the stitching. */
  dotColor: string
  /**
   * Where the dot sits on the photo, as a percentage of the photo's own width
   * and height. Percentages rather than pixels, so the dots stay on their
   * motifs as the photo scales from phone to desktop.
   */
  position: { leftPercent: number; topPercent: number }
}

/** Everything the featured-drop section needs to render itself. */
export type EmbroideredDrop = {
  /** The small gold line above the title. */
  eyebrow: string
  /** The hoodie's name, set large in the serif face. */
  title: string
  /** Two sentences under the title, including the nudge to tap a stitch. */
  intro: string
  /** The embroidery close-up the dots are placed on. */
  photo: { src: string; alt: string }
  /** The motifs, top to bottom as they are listed beside the photo. */
  stitches: EmbroideryStitch[]
  /** The filled gold button — the thing we most want a visitor to do. */
  primaryAction: { label: string; href: string }
  /** The outlined button beside it — the other door. */
  secondaryAction: { label: string; href: string }
  /** Where the photo itself links, i.e. this particular hoodie. */
  productHref: string
}

export const FEATURED_EMBROIDERED_DROP: EmbroideredDrop = {
  eyebrow: "New drop · Embroidered hoodie",
  title: "The Kite Runner",
  intro:
    "Freedom. Childhood. The bond that never fades. Tap a stitch on the embroidery to read what it stands for.",
  photo: {
    // TODO: swap in the real Kite Runner embroidery close-up once it is shot.
    // Until then this stands in so the layout can be reviewed, and the dot
    // positions below will need nudging to land on the real motifs.
    src: "/img/r6.png",
    alt: "Close-up of the Kite Runner embroidery on a black hoodie",
  },
  stitches: [
    {
      id: "kite",
      label: "The kite",
      meaning: "Hope and freedom",
      dotColor: "#C8463C",
      position: { leftPercent: 58, topPercent: 17 },
    },
    {
      id: "birds",
      label: "Birds",
      meaning: "Dreams, and what lies beyond",
      dotColor: "#E8E4DC",
      position: { leftPercent: 33, topPercent: 25 },
    },
    {
      id: "boy",
      label: "The boy",
      meaning: "Innocence and courage",
      dotColor: "#E8E4DC",
      position: { leftPercent: 38, topPercent: 52 },
    },
    {
      id: "mountains",
      label: "Mountains",
      meaning: "Home and roots",
      dotColor: "#9B9B96",
      position: { leftPercent: 76, topPercent: 42 },
    },
    {
      id: "land",
      label: "The land",
      meaning: "Where it all began",
      dotColor: "#8A6A4A",
      position: { leftPercent: 25, topPercent: 72 },
    },
  ],
  // The two doors the client asked for by name. They used to sit over the
  // opening film; the film is gone, so they live here, at the foot of the
  // first thing on the page.
  primaryAction: {
    label: "Pre-order Hoodies",
    href: HOODIES_HREF,
  },
  secondaryAction: {
    label: "Sale Items",
    href: "/sale",
  },
  // The Kite Runner hoodie is Khushaal, and it has a page of its own now, so
  // the photograph leads to the piece rather than to the listing that holds it.
  productHref: hoodieHref("khushaal"),
}
