import { SEASON_CAMPAIGN_BANNER } from "@/lib/home/campaign-banner"
import { allTopsHref } from "@/lib/products/tops-filters"
import { getTopsProducts } from "@/lib/products/get-tops-products"
import { TOPS_FILTERS, TOPS_SORTS, type TopsProduct } from "@/lib/products/tops-filters"
import { FEATURED_TOPS_COUNT } from "@/lib/home/get-featured-tops"

/**
 * The season collection row that sits directly under the campaign band — the
 * heading it is read under, and the products it shows.
 *
 * Server-only, because the loader at the bottom reads the database through
 * `getTopsProducts`.
 */

/** How many cards the row shows: one full row of four on a desktop. */
export const SEASON_COLLECTION_COUNT = 4

/** The heading over the row, and where "View all" leads. */
export type SeasonCollectionHeading = {
  /** Who the row is for — the first half of "Women — Fall Winter 2026". */
  audience: string
  /**
   * The season, taken from the campaign band above rather than written out
   * again here. The band and this row are read one after the other, so they
   * must never disagree about which season it is, and next season stays a
   * single edit in `lib/home/campaign-banner.ts`.
   */
  seasonLabel: string
  /** Where the quiet link under the heading goes. */
  viewAllHref: string
}

export const SEASON_COLLECTION_HEADING: SeasonCollectionHeading = {
  audience: "Women",
  seasonLabel: SEASON_CAMPAIGN_BANNER.seasonLabel,
  // TODO: placeholder, same as the campaign band's two doors. Zargé has no
  // gendered browsing yet, so this leads to the full tops listing until there
  // is a women's listing to point it at.
  viewAllHref: allTopsHref(),
}

/**
 * The products in the row.
 *
 * The featured tops grid higher up the page already shows the newest few tops,
 * so this takes the ones *after* those — otherwise the same four garments
 * would appear twice on one page and read as a bug. When the catalogue is too
 * small for a second row, it falls back to the newest tops rather than leaving
 * the section empty.
 *
 * Never throws: `getTopsProducts` swallows its own database errors and returns
 * an empty catalogue, so this returns an empty list and the section renders
 * nothing at all rather than taking the home page down.
 */
export async function getSeasonCollectionProducts(): Promise<TopsProduct[]> {
  const { products } = await getTopsProducts({
    filter: TOPS_FILTERS.ALL,
    sort: TOPS_SORTS.NEWEST,
  })

  // A card with no photo is a grey hole in a grid that is mostly photograph,
  // so a product without one waits for its picture instead of appearing here.
  const photographedTops = products.filter((product) => product.imageUrl)

  const afterTheFeaturedOnes = photographedTops.slice(
    FEATURED_TOPS_COUNT,
    FEATURED_TOPS_COUNT + SEASON_COLLECTION_COUNT
  )

  if (afterTheFeaturedOnes.length > 0) return afterTheFeaturedOnes

  return photographedTops.slice(0, SEASON_COLLECTION_COUNT)
}
