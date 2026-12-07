import { sqlCacheable as sql } from "@/lib/db"
import { getTopsProducts } from "@/lib/products/get-tops-products"
import {
  NAVIGATION_CATEGORY_SLUGS,
  SHIRT_COLLECTION_SLUGS,
} from "@/lib/navigation/navigation-types"
import { TOPS_FILTERS, TOPS_SORTS, allTopsHref } from "@/lib/products/tops-filters"
import { HOODIES_HREF } from "@/lib/hoodies/hoodie-filters"

/**
 * Builds the two tiles in the home page's "Shop tops" section — Shirts and
 * Hoodies (deck slides 5–6).
 *
 * Server-only: it reads the database. The section that renders the result is a
 * server component too, so none of this is ever bundled for the browser.
 *
 * Each tile is a photo with three things written on it, and each has a
 * fallback, because photos and final copy are still outstanding on the
 * client's side (deck slide 19):
 *
 *   name     — the category's own name, e.g. "Shirts".
 *   subtitle — the one line under the name. For shirts that is the two
 *              collection names, read from the database, so adding a third
 *              collection updates the home page by itself. For hoodies it is
 *              editorial copy about the drop, which has no equivalent in the
 *              catalogue.
 *   photo    — the category's own image, or else the newest product photo in
 *              that group. A tile with no photo at all does not render a grey
 *              box; it renders the beige placeholder the design uses, naming
 *              the photo it is waiting for.
 */

/** The copy a tile falls back to before the client has written its own. */
const SHOP_TOPS_TILE_FALLBACK_COPY = {
  shirts: {
    name: "Shirts",
    subtitle: "Embroidered, across two collections",
    /** Printed on the placeholder so it is obvious which photo is missing. */
    awaitedPhotoDescription: "Shirt lifestyle photo",
  },
  hoodies: {
    name: "Hoodies",
    subtitle: "New drop · Embroidered and plain",
    awaitedPhotoDescription: "Hoodie drop photo",
  },
} as const

/** Separates the collection names on the shirts tile: "A · B". */
const SUBTITLE_SEPARATOR = " · "

/**
 * How a tile paints its words.
 *
 * A tile with a photo lays white text over it. A tile still waiting for its
 * photo is the design's beige placeholder, which needs dark text instead.
 */
export type ShopTopsTileTone = "onPhoto" | "onPlaceholder"

/** One of the two tiles under the Shop tops heading. */
export type ShopTopsTile = {
  /** Matches the `?type=` filter it opens, and doubles as the React key. */
  id: typeof TOPS_FILTERS.SHIRTS | typeof TOPS_FILTERS.HOODIES
  name: string
  /** The small line under the name. */
  subtitle: string
  /** What the pill button says, e.g. "Shop shirts". */
  actionLabel: string
  /** Where the tile leads — the all-tops page, filtered to this group. */
  href: string
  /** Null until there is a photo to show; the tile then draws a placeholder. */
  photo: { desktopSrc: string; mobileSrc: string; alt: string } | null
  /** Printed on the placeholder in place of the missing photo. */
  awaitedPhotoDescription: string
  tone: ShopTopsTileTone
}

type CategoryRow = {
  slug: string
  name: string
  image: string | null
  image_desktop: string | null
  image_mobile: string | null
}

function buildTile({
  id,
  category,
  fallbackCopy,
  subtitle,
  borrowedPhotoUrl,
}: {
  id: ShopTopsTile["id"]
  category: CategoryRow | undefined
  fallbackCopy: {
    name: string
    subtitle: string
    awaitedPhotoDescription: string
  }
  /** The line under the name, when the catalogue can supply one. */
  subtitle: string | undefined
  borrowedPhotoUrl: string | undefined
}): ShopTopsTile {
  const name = category?.name?.trim() || fallbackCopy.name

  const categoryDesktopPhoto = category?.image_desktop || category?.image
  const categoryMobilePhoto =
    category?.image_mobile || category?.image_desktop || category?.image

  const desktopSrc = categoryDesktopPhoto || borrowedPhotoUrl
  const mobileSrc = categoryMobilePhoto || borrowedPhotoUrl

  return {
    id,
    name,
    subtitle: subtitle || fallbackCopy.subtitle,
    // Lower case on purpose: the design sets these as "Shop shirts", not
    // "Shop Shirts". The name is capitalised, so it is lowered here.
    actionLabel: `Shop ${name.toLowerCase()}`,
    // The hoodies have a page of their own, because the drop is sold on
    // pre-order and is not in the catalogue the all-tops grid reads. The
    // shirts are in the catalogue, so their tile still filters that grid.
    href: id === TOPS_FILTERS.HOODIES ? HOODIES_HREF : allTopsHref(id),
    photo: desktopSrc
      ? {
          desktopSrc,
          mobileSrc: mobileSrc || desktopSrc,
          alt: `${name} by Zargé`,
        }
      : null,
    awaitedPhotoDescription: fallbackCopy.awaitedPhotoDescription,
    tone: desktopSrc ? "onPhoto" : "onPlaceholder",
  }
}

/**
 * Fetch the Shop tops section's two tiles.
 *
 * Never throws: if the database is unreachable the section still renders, with
 * the fallback copy and the placeholder tiles, rather than taking the whole
 * home page down with it.
 */
export async function getShopTopsTiles(): Promise<ShopTopsTile[]> {
  const tileCategorySlugs = [
    NAVIGATION_CATEGORY_SLUGS.SHIRTS,
    NAVIGATION_CATEGORY_SLUGS.HOODIES,
    ...SHIRT_COLLECTION_SLUGS,
  ]

  let categoriesBySlug = new Map<string, CategoryRow>()

  try {
    const rows = (await sql`
      SELECT slug, name, image, image_desktop, image_mobile
      FROM categories
      WHERE slug = ANY(${tileCategorySlugs})
    `) as CategoryRow[]
    categoriesBySlug = new Map(rows.map((row) => [row.slug, row]))
  } catch (error) {
    console.error("Failed to load the Shop tops categories:", error)
  }

  // The shirts tile names its collections, in the order the deck shows them.
  const shirtCollectionNames = SHIRT_COLLECTION_SLUGS.map(
    (slug) => categoriesBySlug.get(slug)?.name?.trim()
  ).filter((name): name is string => Boolean(name))

  // Unfiltered, because either tile may need a photo to borrow. This call
  // swallows its own database errors and returns an empty catalogue.
  const { products } = await getTopsProducts({
    filter: TOPS_FILTERS.ALL,
    sort: TOPS_SORTS.NEWEST,
  })

  /** The newest product in a group — whose photo a tile borrows. */
  const newestPhotoIn = (group: (typeof TOPS_FILTERS)["SHIRTS" | "HOODIES"]) =>
    // `getTopsProducts` sorted newest first, so the first match is the newest.
    products.find((product) => product.group === group && product.imageUrl)?.imageUrl

  return [
    buildTile({
      id: TOPS_FILTERS.SHIRTS,
      category: categoriesBySlug.get(NAVIGATION_CATEGORY_SLUGS.SHIRTS),
      fallbackCopy: SHOP_TOPS_TILE_FALLBACK_COPY.shirts,
      subtitle: shirtCollectionNames.join(SUBTITLE_SEPARATOR) || undefined,
      borrowedPhotoUrl: newestPhotoIn(TOPS_FILTERS.SHIRTS),
    }),
    buildTile({
      id: TOPS_FILTERS.HOODIES,
      category: categoriesBySlug.get(NAVIGATION_CATEGORY_SLUGS.HOODIES),
      fallbackCopy: SHOP_TOPS_TILE_FALLBACK_COPY.hoodies,
      // Editorial, not catalogue data — see the note at the top of the file.
      subtitle: undefined,
      borrowedPhotoUrl: newestPhotoIn(TOPS_FILTERS.HOODIES),
    }),
  ]
}
