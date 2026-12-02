import { getTopsProducts } from "@/lib/products/get-tops-products"
import { TOPS_FILTERS, TOPS_SORTS, type TopsProduct } from "@/lib/products/tops-filters"

/**
 * The handful of products shown in the home page's featured tops grid, under
 * the brand line.
 *
 * There is no separate query here on purpose. The all-tops page already knows
 * how to read a top out of the database — the photo, the price, the sale price
 * and the size buttons with stock summed across colours — so this asks that
 * same function for the newest tops and keeps the first few. One query to fix
 * when the catalogue changes shape, not two.
 *
 * Server-only, because `getTopsProducts` reads the database.
 *
 * Never throws: `getTopsProducts` swallows its own database errors and returns
 * an empty catalogue, and this returns an empty list in turn. The section then
 * renders its brand line with no grid under it, rather than taking the whole
 * home page down.
 */

/** How many cards the grid shows: one full row of four on a desktop. */
export const FEATURED_TOPS_COUNT = 4

export async function getFeaturedTops(): Promise<TopsProduct[]> {
  const { products } = await getTopsProducts({
    filter: TOPS_FILTERS.ALL,
    sort: TOPS_SORTS.NEWEST,
  })

  // A card with no photo is a grey hole in a grid that is mostly photograph,
  // so a product without one waits for its picture instead of appearing here.
  return products.filter((product) => product.imageUrl).slice(0, FEATURED_TOPS_COUNT)
}
