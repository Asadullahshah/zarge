/**
 * The winter hoodie drop: the four pieces, and everything the pages say about
 * them.
 *
 * ── Why this is a file and not a database table ────────────────────────────
 * The hoodies are sold on pre-order, by conversation. There is no price yet,
 * nothing to add to a cart and no order to place, so the three things a
 * product row exists to carry — a price, a stock count and a buyable variant —
 * would all be invented. A product card with its price greyed out promises a
 * purchase the site cannot complete, which is the same reason the home page's
 * hoodie row was built this way in the first place.
 *
 * When the drop opens properly and the hoodies are entered in the admin panel,
 * this file is what the catalogue replaces, and the pages that read it move
 * over to the real product queries.
 *
 * ── One source for all of it ───────────────────────────────────────────────
 * The home page row, the listing page and each hoodie's own page all read this
 * module. Writing the real names, swapping a photograph or adding the fifth
 * hoodie is editing this one object rather than three.
 *
 * Client-safe: plain data, no database code.
 */

import {
  HOODIE_STYLES,
  HOODIE_STYLES_IN_ORDER,
  HOODIE_STYLE_LABELS,
  hoodiesHref,
  type HoodieStyle,
} from "@/lib/hoodies/hoodie-filters"

/** One motif on an embroidery, and the meaning it carries. */
export type EmbroideryMotif = {
  /** What the motif is, e.g. "The kite". */
  label: string
  /** What it stands for, e.g. "Hope and freedom". */
  meaning: string
}

/** One photograph of a hoodie. */
export type HoodiePhoto = {
  src: string
  /** What the photograph shows, for anyone who cannot see it. */
  alt: string
  /**
   * Which part of the photograph the wide band on the hoodies page keeps, as a
   * CSS `object-position` value. Only the first photograph of an embroidered
   * piece is ever shown there. Left out, the band keeps the top of the shot.
   */
  bannerFocalPoint?: string
  /**
   * Where this photograph comes in the gallery on the hoodie's own page, 1
   * being first. Only needed on the ones that should lead it; the rest follow
   * in list order. The cards, the banner and the home row go by list order
   * alone and are not affected.
   */
  galleryPosition?: number
}

/** One hoodie in the drop. */
export type Hoodie = {
  /**
   * The last part of its web address, e.g. `/tops/hoodies/khushaal`. Also the
   * stable key React lists it by.
   */
  slug: string
  /**
   * The name, written in sentence case. Captions and headings letterspace it
   * themselves, so it is stored here the way a person would write it and stays
   * readable for a screen reader and for whoever edits it next.
   */
  name: string
  /**
   * The same name in its own script, e.g. "خوشال" for Khushaal.
   *
   * Kept apart from `name` because the caption is letterspaced, and
   * letterspacing a joined script like Pashto prises its letters apart into
   * something a reader of it would not recognise. Whatever renders this sets
   * it at normal spacing. Left out for a name that has no second script — the
   * two plain hoodies are named for their colour, so they have none.
   */
  nativeName?: string
  /** Embroidered or plain. The listing page's filter is built on this. */
  style: HoodieStyle
  /**
   * The photographs, in the order they are shown.
   *
   * At least two per piece, and the order of the first two matters. First the
   * whole hoodie worn, because a garment on a body is what tells someone how
   * it falls and how oversized "oversized" is; second the shot where the
   * embroidery can actually be read. A card or the banner that has room for
   * one photograph uses the first. The home row uses the second, so the
   * embroidery reads at card size. Any after that are only shown in the
   * gallery on the hoodie's own page.
   */
  photos: HoodiePhoto[]
  /** One line under the name on a card and at the top of its own page. */
  tagline: string
  /** Where the name came from, in a sentence or two. */
  nameStory: string
  /**
   * The embroidery read motif by motif. Empty for the plain hoodies, which
   * carry no scene — their page shows the name story alone.
   */
  motifs: EmbroideryMotif[]
}

/**
 * The size chart artwork, as the brand drew it.
 *
 * The measurements are in the picture rather than in this file because the
 * chart is a designed piece — the brushstrokes, the "Find your fit" lockup,
 * the brand's own setting of the numbers — and redrawing it in HTML would
 * keep the figures and throw the design away. Replacing it is dropping a new
 * file at this path.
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

/**
 * Every size the drop is cut in, smallest first.
 *
 * Three, and no extra large. The chart above is a picture, so this is the one
 * place code can read the sizes from — the letters shown anywhere on the site
 * come off this list, which is what stops an XL reappearing on a page after
 * the chart stopped offering one.
 */
export const HOODIE_SIZES = ["S", "M", "L"] as const

/**
 * The fabric and fit, which are the same across the drop.
 *
 * One object rather than four copies: every hoodie in this drop is cut from
 * the same cloth, so a correction here cannot reach three pages and miss one.
 */
export const HOODIE_SPECIFICATION = {
  fabric: "460 GSM fleece",
  fit: "Oversized, dropped shoulder",
  care: "Machine wash cold, tumble dry low, iron on low heat, do not bleach",
  countryOfOrigin: "Pakistan",
  /** Every size the drop is made in, smallest first. */
  sizes: HOODIE_SIZES,
} as const

/** The heading the drop is introduced by, wherever it is introduced. */
export const HOODIE_DROP_HEADING = "New in — Embroidered hoodies"

/** The sentence under that heading on the listing page. */
export const HOODIE_DROP_INTRO =
  "Four oversized hoodies in 460 GSM fleece. Two carry an embroidered scene, two carry the Zargé script in their own thread. Every piece is made to order."

/**
 * What the pre-order amounts to, said once and shown wherever a customer is
 * asked to start a conversation.
 *
 * Written plainly on purpose. A customer is being asked to message a shop
 * rather than press a button, which is unusual enough that it should be said
 * in words rather than implied by a missing price.
 */
export const HOODIE_PREORDER_NOTE =
  "This piece is made to order. Message us on WhatsApp with your size and we will confirm the price, the timeline and how to pay."

/**
 * The message a pre-order button opens WhatsApp with, already typed into the
 * customer's box.
 *
 * Written in the customer's voice, because that is whose box it lands in — a
 * message reading like shop copy is the first thing a person deletes. It names
 * the hoodie so the shop knows which of the four is meant before anyone has
 * typed a word, and it stops short of the size: that is the one thing only the
 * customer can supply, so the message hands the conversation over by asking
 * for it rather than guessing.
 *
 * It is a courtesy and not a form. WhatsApp puts the text in an editable box,
 * so a customer may rewrite or clear it before sending and nothing downstream
 * may rely on it arriving as written.
 */
export function preorderMessageForHoodie(hoodie: Hoodie): string {
  return `Hi Zargé — I'd like to pre-order the ${hoodie.name} hoodie. Could you let me know the price and the sizes you have?`
}

/**
 * The same message for someone who pressed pre-order on the listing page,
 * where no one hoodie has been chosen yet.
 */
export const PREORDER_MESSAGE_FOR_DROP =
  "Hi Zargé — I'm interested in pre-ordering one of the winter hoodies. Could you let me know the price and the sizes you have?"

export const HOODIES: Hoodie[] = [
  {
    slug: "kor",
    name: "Kor",
    nativeName: "کور",
    style: HOODIE_STYLES.EMBROIDERED,
    photos: [
      {
        src: "/img/hoodies/kor-profile.jpg",
        alt: "The maroon Kor hoodie worn and seen at an angle, the Zargé script on the chest",
        bannerFocalPoint: "center 8%",
      },
      {
        src: "/img/hoodies/kor-hood-up.jpg",
        alt: "The maroon Kor hoodie worn with the hood up, showing the kilim panel down the hood and the Zargé script on the chest",
        galleryPosition: 1,
      },
      {
        src: "/img/hoodies/kor-front-worn.jpg",
        alt: "A man leaning against a carved wooden door in the maroon Kor hoodie, the Zargé script embroidered across the chest",
        galleryPosition: 2,
      },
      {
        src: "/img/hoodies/kor-front-leaning.jpg",
        alt: "The maroon Kor hoodie worn with both hands in the front pockets",
      },
      {
        src: "/img/hoodies/kor-side.jpg",
        alt: "The maroon Kor hoodie from the side, with the side pocket and a kilim diamond near the hem",
      },
      {
        src: "/img/hoodies/kor-back.jpg",
        alt: "The maroon Kor hoodie from behind, the kilim panel down the hood and a kilim diamond at each side of the hem",
      },
      {
        src: "/img/hoodies/kor-hood-kilim-close-up.jpg",
        alt: "Close-up of the kilim panel embroidered in cream and black down the back of the Kor hood",
      },
      {
        src: "/img/hoodies/kor-back-arms-out.jpg",
        alt: "The maroon Kor hoodie from behind with the arms held out, showing the oversized cut",
      },
      {
        src: "/img/hoodies/kor-back-hem.jpg",
        alt: "The lower back of the maroon Kor hoodie, with a kilim diamond at each side above the ribbed hem",
      },
      {
        src: "/img/hoodies/kor-hem-motif-right.jpg",
        alt: "Close-up of the kilim diamond embroidered above the right side of the Kor hem",
      },
      {
        src: "/img/hoodies/kor-hem-motif-left.jpg",
        alt: "Close-up of the kilim diamond embroidered above the left side of the Kor hem",
      },
    ],
    tagline: "A kilim panel down the hood, and the script in gold",
    nameStory:
      "A Kor (home) is more than four walls. It's cold winter nights spent around familiar carpets, the comfort of a mother's call, the laughter that filled every corner, and the little moments we never knew we'd miss. Inspired by traditional Afghan carpet patterns, this piece is a tribute to the homes we grew up in, the memories woven into us, and a warmth no distance can take away.",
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
  {
    slug: "khushaal",
    name: "Khushaal",
    nativeName: "خوشال",
    style: HOODIE_STYLES.EMBROIDERED,
    photos: [
      {
        src: "/img/hoodies/khushaal-front-worn.jpg",
        alt: "A man wearing the black Khushaal hoodie, the Kite Runner scene embroidered across the chest and the Zargé script on the sleeve",
        bannerFocalPoint: "center 22%",
      },
      {
        src: "/img/hoodies/khushaal-embroidery-worn.jpg",
        alt: "The black Khushaal hoodie worn, framed on the boy, the kite and the mountains embroidered across the chest",
        galleryPosition: 2,
      },
      {
        src: "/img/hoodies/khushaal-embroidery-close-up.jpg",
        alt: "Close-up of the Khushaal embroidery: a boy flying a red kite in front of snow-capped mountains, with the Zargé script on the sleeve",
        galleryPosition: 1,
      },
      {
        src: "/img/hoodies/khushaal-side.jpg",
        alt: "The black Khushaal hoodie from the side, showing the dropped shoulder, the side pocket and the embroidered chest",
      },
      {
        src: "/img/hoodies/khushaal-back.jpg",
        alt: "The black Khushaal hoodie from behind, plain across the back",
      },
      {
        src: "/img/hoodies/khushaal-hood-back.jpg",
        alt: "Close-up of the hood of the black Khushaal hoodie from behind",
      },
      {
        src: "/img/hoodies/khushaal-back-arms-out.jpg",
        alt: "The black Khushaal hoodie from behind with the arms held out, showing the oversized cut",
      },
      {
        src: "/img/hoodies/khushaal-back-looking-aside.jpg",
        alt: "The black Khushaal hoodie from behind with the arms held out, the wearer looking to one side",
      },
    ],
    tagline: "The Kite Runner, stitched across the chest",
    nameStory:
      "Once, happiness was a kite dancing in the sky, a rooftop full of laughter, and a day that never seemed long enough. Somewhere along the way, we grew up, traded kites for ambitions, and forgot the little things that made us feel alive. Khushaal (joyful) is a reminder that no matter how far we go, a part of us will always belong to those carefree days.",
    motifs: [
      { label: "The kite", meaning: "Hope and freedom" },
      { label: "Birds", meaning: "Dreams, and what lies beyond" },
      { label: "The boy", meaning: "Innocence and courage" },
      { label: "Mountains", meaning: "Home and roots" },
      { label: "The land", meaning: "Where it all began" },
    ],
  },
  {
    slug: "burgundy",
    name: "Burgundy",
    style: HOODIE_STYLES.PLAIN,
    photos: [
      {
        src: "/img/hoodies/maroon-tonal-worn.jpg",
        alt: "A man wearing the maroon oversized hoodie, the Zargé script embroidered in the same maroon thread",
      },
      {
        src: "/img/hoodies/maroon-tonal.jpg",
        alt: "The maroon hoodie laid flat, the Zargé script raised in the same maroon thread",
      },
    ],
    tagline: "The script in its own colour, read close up",
    nameStory:
      "No scene on this one. The Zargé script is embroidered in the same maroon as the cloth, so it is raised rather than printed — you see it in the light before you read it.",
    motifs: [],
  },
  {
    slug: "black",
    name: "Black",
    style: HOODIE_STYLES.PLAIN,
    photos: [
      {
        src: "/img/hoodies/black-tonal-worn.jpg",
        alt: "A man wearing the black oversized hoodie, the Zargé script embroidered in the same black thread",
      },
      {
        src: "/img/hoodies/black-tonal.jpg",
        alt: "The black hoodie laid flat, the Zargé script raised in the same black thread",
      },
    ],
    tagline: "The script in its own colour, read close up",
    nameStory:
      "The plainest piece in the drop. Black thread on black cloth, so the script shows only where the light catches it.",
    motifs: [],
  },
]

/** One hoodie by the name in its address, or undefined when there is no such piece. */
export function findHoodieBySlug(slug: string): Hoodie | undefined {
  return HOODIES.find((hoodie) => hoodie.slug === slug)
}

/** A hoodie's photographs in the order its own page shows them. */
export function galleryPhotosOf(hoodie: Hoodie): HoodiePhoto[] {
  const positionOf = (photo: HoodiePhoto) => photo.galleryPosition ?? Number.MAX_SAFE_INTEGER
  // Copied first because `sort` reorders in place. Equal positions keep their
  // list order.
  return [...hoodie.photos].sort((a, b) => positionOf(a) - positionOf(b))
}

/**
 * One hoodie collection — a style (embroidered or plain) given a name, a native
 * spelling and a story of its own.
 *
 * The drop divides into two collections: Meena, the embroidered pieces, and
 * Khayst, the plain ones. Each is shown as its own titled section on the
 * hoodies listing page — its story above its pieces — and the All / Embroidered
 * / Plain filter narrows the page to one collection at a time. The pieces are
 * read from `HOODIES` by `style`, so a hoodie only ever lists its style once
 * and never appears in both collections.
 */
export type HoodieCollection = {
  /** A stable key, and the `?style=` the home tile links to. */
  slug: string
  /** The name in sentence case; headings letterspace it themselves. */
  name: string
  /** The same name in its own script, set at normal spacing. */
  nativeName: string
  /** Which pieces belong to it. */
  style: HoodieStyle
  /** The collection's story, shown in its section. Blank line = new paragraph. */
  story: string
}

export const HOODIE_COLLECTIONS: HoodieCollection[] = [
  {
    slug: "meena",
    name: "Meena",
    nativeName: "مینه",
    style: HOODIE_STYLES.EMBROIDERED,
    story:
      "Some things never really leave us. The warmth of home, the innocence of childhood, the people who shaped us, and the memories we carry long after those moments have passed. Meena (love) is a celebration of everything our hearts hold on to, even as life takes us further away. Because in the end, we are all made of the things we have loved.",
  },
  {
    slug: "khayst",
    name: "Khayst",
    nativeName: "ښایست",
    style: HOODIE_STYLES.PLAIN,
    story:
      "In a world that never stops asking us to be more, perhaps there's beauty in simply being. In quiet moments, effortless comfort, and the things that don't ask for attention to be remembered. Khayst (beauty) is a reminder that not all beauty needs to be seen to be felt, and not everything meaningful needs to be loud.",
  },
]

/** The drop, narrowed to one style. `ALL` returns every piece. */
export function hoodiesOfStyle(style: HoodieStyle | "all"): Hoodie[] {
  if (style === "all") return HOODIES
  return HOODIES.filter((hoodie) => hoodie.style === style)
}

/**
 * One style, named and with its pieces under it — the shape the header menu
 * lists hoodies in.
 */
export type HoodieStyleGroup = {
  style: HoodieStyle
  /** The heading shown above the pieces, e.g. "Embroidered". */
  label: string
  /** The listing page already filtered to this style. */
  href: string
  hoodies: Hoodie[]
}

/**
 * The drop split into its styles, the way the shirts are split into their
 * collections.
 *
 * The header menu lists shirts under "Still Becoming" and "Unspoken
 * Resilience", and listing four hoodies in one flat run beside them made the
 * hoodies look like the lesser half of the menu. Embroidered and plain is the
 * real division between these four pieces — it is already the choice the
 * listing page offers — so it is the one the menu heads them with.
 *
 * A style with nothing in it is left out rather than shown empty, so dropping
 * the plain pieces from the drop needs no change here.
 */
export function groupHoodiesByStyle(): HoodieStyleGroup[] {
  return HOODIE_STYLES_IN_ORDER.map((style) => ({
    style,
    label: HOODIE_STYLE_LABELS[style],
    href: hoodiesHref(style),
    hoodies: hoodiesOfStyle(style),
  })).filter((group) => group.hoodies.length > 0)
}

/** How many pieces each filter button would show. */
export function countHoodiesByStyle() {
  return {
    all: HOODIES.length,
    embroidered: hoodiesOfStyle(HOODIE_STYLES.EMBROIDERED).length,
    plain: hoodiesOfStyle(HOODIE_STYLES.PLAIN).length,
  }
}
