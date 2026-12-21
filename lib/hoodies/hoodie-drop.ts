/**
 * What the site says about the hoodies that the admin panel has no field for.
 *
 * The hoodies are ordinary products: their names, prices, sizes, stock,
 * photographs and stories are edited in the admin panel, in the Meena and
 * Khayst collections, exactly as the shirts are in theirs. The database half is
 * read by `lib/hoodies/get-hoodies.ts`.
 *
 * What is left here is what has nowhere to live in that form: the names in
 * their own script, and what each part of an embroidery stands for. A hoodie
 * added in the admin panel needs no entry here. Its page simply leaves those
 * two things out.
 *
 * Client-safe: plain data, no database code.
 */

import { HOODIE_STYLES, type HoodieStyle } from "@/lib/hoodies/hoodie-filters"
import type { HOODIE_COLLECTION_SLUGS } from "@/lib/navigation/navigation-types"

/** One motif on an embroidery, and the meaning it carries. */
export type EmbroideryMotif = {
  /** What the motif is, e.g. "The kite". */
  label: string
  /** What it stands for, e.g. "Hope and freedom". */
  meaning: string
}

/** The words that sit beside a hoodie's catalogue entry. */
export type HoodieEditorial = {
  /**
   * The name in its own script, e.g. "خوشال" for Khushaal.
   *
   * Kept apart from the product's name because captions are letterspaced, and
   * letterspacing a joined script like Pashto prises its letters apart into
   * something a reader of it would not recognise. Whatever renders this sets
   * it at normal spacing.
   */
  nativeName?: string
  /** The embroidery read motif by motif. Left out for the plain hoodies. */
  motifs?: EmbroideryMotif[]
}

/** Keyed by the product's slug in the admin panel. */
const HOODIE_EDITORIAL_BY_SLUG: Record<string, HoodieEditorial> = {
  kor: {
    nativeName: "کور",
    motifs: [
      {
        label: "The kilim panel",
        meaning: "The floor of a home, carried out of it",
      },
      {
        label: "The script in gold",
        meaning: "The name, in the thread the drop is named for",
      },
    ],
  },
  khushaal: {
    nativeName: "خوشال",
    motifs: [
      { label: "The kite", meaning: "Hope and freedom" },
      { label: "Birds", meaning: "Dreams, and what lies beyond" },
      { label: "The boy", meaning: "Innocence and courage" },
      { label: "Mountains", meaning: "Home and roots" },
      { label: "The land", meaning: "Where it all began" },
    ],
  },
}

/** Empty, rather than undefined, for a hoodie nothing extra is written about. */
export function hoodieEditorialFor(slug: string): HoodieEditorial {
  return HOODIE_EDITORIAL_BY_SLUG[slug] ?? {}
}

/**
 * The part of a hoodie collection that is not in the admin panel. Its name and
 * its story are: they are the category's name and description.
 */
export type HoodieCollectionSettings = {
  /** The category's slug in the admin panel. */
  slug: (typeof HOODIE_COLLECTION_SLUGS)[number]
  /** The collection's name in its own script, set at normal spacing. */
  nativeName: string
  /** The `?style=` that narrows the hoodies page to this collection. */
  style: HoodieStyle
}

/** In the order a customer meets them: the embroidered pieces, then the plain. */
export const HOODIE_COLLECTION_SETTINGS: HoodieCollectionSettings[] = [
  { slug: "meena", nativeName: "مینه", style: HOODIE_STYLES.EMBROIDERED },
  { slug: "khayst", nativeName: "ښایست", style: HOODIE_STYLES.PLAIN },
]

/** The settings for one collection, or undefined when the slug is not a hoodie collection. */
export function findHoodieCollectionSettings(
  slug: string
): HoodieCollectionSettings | undefined {
  return HOODIE_COLLECTION_SETTINGS.find((collection) => collection.slug === slug)
}

/**
 * The size chart shown when a collection has none of its own set in the admin
 * panel: the artwork as the brand drew it.
 */
export const HOODIE_SIZE_CHART_IMAGE = "/img/hoodies/size-chart.webp"

/**
 * What the chart says, for anyone who cannot see it.
 *
 * Every number in the artwork is repeated here on purpose. An `alt` reading
 * "size chart" tells a customer using a screen reader that a chart exists and
 * then withholds it, and the measurements are the one thing on this page that
 * cannot be guessed from the rest of it.
 */
export const HOODIE_SIZE_CHART_IMAGE_ALT =
  "Zargé size chart. All measurements in inches. Small: length 25.5 to 26, chest 24.5 to 25. " +
  "Medium: length 27.5 to 28, chest 26.5 to 27. Large: length 28.5 to 29, chest 27.5 to 28. " +
  "Due to fabric variance and composition, a plus or minus 0.5 inch tolerance is expected, " +
  "as per industry standards."

/** How every hoodie is cut. The admin form has no field for fit, so it is said here. */
export const HOODIE_FIT = "Oversized, dropped shoulder"

/** The heading the drop is introduced by, wherever it is introduced. */
export const HOODIE_DROP_HEADING = "New in — Embroidered hoodies"

/** The sentence under that heading on the listing page. */
export const HOODIE_DROP_INTRO =
  "Four oversized hoodies in 460 GSM fleece. Two carry an embroidered scene, two carry the Zargé script in their own thread. Every piece is made to order."

/** How to buy a hoodie, at the foot of the hoodies page. */
export const HOODIE_ORDER_NOTE =
  "Choose a hoodie, pick your size and add it to your cart. You can also message us on WhatsApp with your size and we will help you order."

/** What the WhatsApp button on the hoodies page opens the chat with. */
export const ORDER_MESSAGE_FOR_DROP =
  "Hi Zargé — I'd like to order one of the winter hoodies. Could you let me know the sizes you have?"
