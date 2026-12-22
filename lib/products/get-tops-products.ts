import { sqlCacheable as sql } from "@/lib/db"
import { isProductComingSoon } from "@/lib/products/product-tags"
import {
  HOODIE_COLLECTION_SLUGS,
  NAVIGATION_CATEGORY_SLUGS,
  SHIRT_COLLECTION_SLUGS,
} from "@/lib/navigation/navigation-types"
import {
  TOPS_FILTERS,
  TOPS_SORTS,
  type TopsFilter,
  type TopsProduct,
  type TopsProductCounts,
  type TopsProductSize,
  type TopsSort,
} from "@/lib/products/tops-filters"

/**
 * Loads every top — shirts and hoodies — for the all-tops page.
 *
 * Server-only. Kept apart from `lib/tops-filters.ts` because the filter bar and
 * the product card are client components, and importing this file from them
 * would bundle `lib/db` into the browser, where it throws on load.
 */

/**
 * A product counts as a shirt if it sits in either collection *or* in a
 * `shirts` category. The collections are top-level today and move under Shirts
 * when `scripts/setup-category-tree.ts` runs, so accepting both means this page
 * works before and after that change.
 */
const SHIRT_CATEGORY_SLUGS: string[] = [
  ...SHIRT_COLLECTION_SLUGS,
  NAVIGATION_CATEGORY_SLUGS.SHIRTS,
]

const HOODIE_CATEGORY_SLUGS: string[] = [
  ...HOODIE_COLLECTION_SLUGS,
  NAVIGATION_CATEGORY_SLUGS.HOODIES,
]

/** Size buttons always read S, M, L, XL in this order, whatever order the variants come back in. */
const SIZE_ORDER: { fullLabel: string; shortLabel: string }[] = [
  { fullLabel: "Small", shortLabel: "S" },
  { fullLabel: "Medium", shortLabel: "M" },
  { fullLabel: "Large", shortLabel: "L" },
  { fullLabel: "XL", shortLabel: "XL" },
]

type VariantRow = {
  id: string
  size: string | null
  stock: number | string | null
}

type ProductRow = {
  id: string
  name: string
  slug: string
  price: string
  sale_price: string | null
  tags: string[] | null
  created_at: string
  category_slugs: string[]
  image_url: string | null
  variants: VariantRow[] | null
}

export type TopsPageData = {
  products: TopsProduct[]
  counts: TopsProductCounts
}

/** Turn a product's variants into one button per size, with stock summed across colours. */
export function toSizeButtons(variants: VariantRow[]): TopsProductSize[] {
  const variantsBySize = new Map<string, VariantRow[]>()

  for (const variant of variants) {
    const size = variant.size?.trim()
    if (!size) continue
    const existing = variantsBySize.get(size) ?? []
    existing.push(variant)
    variantsBySize.set(size, existing)
  }

  const knownSizeLabels = SIZE_ORDER.map((size) => size.fullLabel)
  const unknownSizeLabels = [...variantsBySize.keys()].filter(
    (size) => !knownSizeLabels.includes(size)
  )

  // Known sizes in S–XL order, then anything unexpected rather than dropping it.
  const orderedSizes = [
    ...SIZE_ORDER,
    ...unknownSizeLabels.map((label) => ({ fullLabel: label, shortLabel: label })),
  ]

  return orderedSizes
    .filter((size) => variantsBySize.has(size.fullLabel))
    .map((size) => {
      const variantsOfThisSize = variantsBySize.get(size.fullLabel) ?? []
      const totalStock = variantsOfThisSize.reduce(
        (runningTotal, variant) => runningTotal + Number(variant.stock ?? 0),
        0
      )
      const firstVariantInStock = variantsOfThisSize.find(
        (variant) => Number(variant.stock ?? 0) > 0
      )

      return {
        shortLabel: size.shortLabel,
        fullLabel: size.fullLabel,
        variantId: firstVariantInStock?.id ?? null,
        stock: totalStock,
      }
    })
}

function toTopsProduct(row: ProductRow): TopsProduct | null {
  const categorySlugs = row.category_slugs ?? []
  const isShirt = categorySlugs.some((slug) => SHIRT_CATEGORY_SLUGS.includes(slug))
  const isHoodie = categorySlugs.some((slug) => HOODIE_CATEGORY_SLUGS.includes(slug))

  // Anything that is neither is not a top, so it does not belong on this page.
  if (!isShirt && !isHoodie) return null

  const price = parseFloat(row.price)
  const salePrice = row.sale_price ? parseFloat(row.sale_price) : undefined

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    price,
    salePrice: salePrice && salePrice > 0 && salePrice < price ? salePrice : undefined,
    imageUrl: row.image_url ?? "",
    sizes: toSizeButtons(row.variants ?? []),
    isComingSoon: isProductComingSoon(row),
    // Hoodies win a tie, so a product in both lands under the newer heading.
    group: isHoodie ? TOPS_FILTERS.HOODIES : TOPS_FILTERS.SHIRTS,
  }
}

/** The price a customer actually pays, which is what "sort by price" should use. */
function payablePrice(product: TopsProduct): number {
  return product.salePrice ?? product.price
}

function sortProducts(products: TopsProduct[], sort: TopsSort): TopsProduct[] {
  const sorted = [...products]

  switch (sort) {
    case TOPS_SORTS.PRICE_LOW_TO_HIGH:
      return sorted.sort((left, right) => payablePrice(left) - payablePrice(right))
    case TOPS_SORTS.PRICE_HIGH_TO_LOW:
      return sorted.sort((left, right) => payablePrice(right) - payablePrice(left))
    case TOPS_SORTS.NEWEST:
    default:
      // The query already returns newest first.
      return sorted
  }
}

/**
 * Fetch the tops, apply the filter and sort, and count what each filter button
 * would show.
 *
 * The counts always describe the whole catalogue, not the filtered view — a
 * button reading "Shirts 4" has to say 4 even while you are looking at hoodies.
 *
 * Filtering and sorting happen in TypeScript rather than SQL. With eight
 * products that costs nothing, and it keeps one readable query instead of one
 * per sort order.
 *
 * Never throws: a database failure renders an empty page rather than a crash.
 */
export async function getTopsProducts({
  filter,
  sort,
}: {
  filter: TopsFilter
  sort: TopsSort
}): Promise<TopsPageData> {
  try {
    const topCategorySlugs = [...SHIRT_CATEGORY_SLUGS, ...HOODIE_CATEGORY_SLUGS]

    const rows = (await sql`
      SELECT
        p.id,
        p.name,
        p.slug,
        p.price,
        p.sale_price,
        p.tags,
        p.created_at,
        array_agg(DISTINCT c.slug) AS category_slugs,
        (
          SELECT pi.url
          FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.is_primary DESC, pi."order" ASC
          LIMIT 1
        ) AS image_url,
        (
          SELECT json_agg(
            json_build_object(
              'id', v.id,
              'size', v.options->>'size',
              'stock', v.stock
            )
          )
          FROM variants v
          WHERE v.product_id = p.id
        ) AS variants
      FROM products p
      JOIN product_categories pc ON pc.product_id = p.id
      JOIN categories c ON c.id = pc.category_id
      WHERE p.status = 'PUBLISHED'
        AND c.slug = ANY(${topCategorySlugs})
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `) as ProductRow[]

    const allTops = rows
      .map(toTopsProduct)
      .filter((product): product is TopsProduct => product !== null)

    const counts: TopsProductCounts = {
      all: allTops.length,
      shirts: allTops.filter((product) => product.group === TOPS_FILTERS.SHIRTS).length,
      hoodies: allTops.filter((product) => product.group === TOPS_FILTERS.HOODIES).length,
    }

    const filteredProducts =
      filter === TOPS_FILTERS.ALL
        ? allTops
        : allTops.filter((product) => product.group === filter)

    return { products: sortProducts(filteredProducts, sort), counts }
  } catch (error) {
    console.error("Failed to load the tops products:", error)
    return { products: [], counts: { all: 0, shirts: 0, hoodies: 0 } }
  }
}
