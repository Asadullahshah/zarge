import { sqlCacheable as sql } from "@/lib/db"
import { isProductComingSoon } from "@/lib/products/product-tags"
import type { ListingProduct, ListingProductSize } from "@/lib/products/product-listing-filters"

/**
 * Loads one category's products for the product listing page.
 *
 * Server-only. Kept apart from `lib/products/product-listing-filters.ts`
 * because the rail and the cards are client components, and importing this
 * file from them would bundle `lib/db` into the browser, where it throws on
 * load.
 *
 * One query brings back everything a card and the filter rail need: the
 * product, its first photo, and its variants folded into one entry per size.
 * The old category query could not say which sizes a product sells, which is
 * what the Size facet and the crossed-out size row on each card are built on.
 */

/** Size buttons always read S, M, L, XL in that order, whatever order the variants arrive in. */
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
  image_url: string | null
  variants: VariantRow[] | null
}

/** Turn a product's variants into one size per button, with stock summed across colours. */
function toSizes(variants: VariantRow[]): ListingProductSize[] {
  const variantsBySize = new Map<string, VariantRow[]>()

  for (const variant of variants) {
    const size = variant.size?.trim()
    if (!size) continue
    const existing = variantsBySize.get(size) ?? []
    existing.push(variant)
    variantsBySize.set(size, existing)
  }

  const knownSizeLabels = SIZE_ORDER.map((size) => size.fullLabel)
  const unexpectedSizeLabels = [...variantsBySize.keys()].filter(
    (size) => !knownSizeLabels.includes(size)
  )

  // Known sizes in S–XL order, then anything unexpected rather than dropping it.
  const orderedSizes = [
    ...SIZE_ORDER,
    ...unexpectedSizeLabels.map((label) => ({ fullLabel: label, shortLabel: label })),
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

function toListingProduct(row: ProductRow): ListingProduct {
  const price = parseFloat(row.price)
  const salePrice = row.sale_price ? parseFloat(row.sale_price) : undefined

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    price,
    // A sale price of zero, or one above the normal price, is bad data rather
    // than a discount, so the card should not advertise it.
    salePrice: salePrice && salePrice > 0 && salePrice < price ? salePrice : undefined,
    imageUrl: row.image_url ?? "",
    sizes: toSizes(row.variants ?? []),
    isComingSoon: isProductComingSoon(row),
    createdAt: row.created_at,
  }
}

/**
 * Every published product in a category, newest featured pieces first.
 *
 * `includeSubcategories` is what a parent category needs: standing on "Men"
 * should show everything in Shirts and Hoodies too, while standing on one
 * subcategory shows only that subcategory.
 *
 * Never throws: a database failure renders an empty collection rather than a
 * crashed page.
 */
export async function getCategoryListingProducts({
  categoryId,
  includeSubcategories,
}: {
  categoryId: string
  includeSubcategories: boolean
}): Promise<ListingProduct[]> {
  try {
    const rows = (await sql`
      SELECT
        p.id,
        p.name,
        p.slug,
        p.price,
        p.sale_price,
        p.tags,
        p.created_at,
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
      WHERE p.status = 'PUBLISHED'
        AND pc.category_id IN (
          SELECT c.id
          FROM categories c
          WHERE c.id = ${categoryId}
             OR (${includeSubcategories} AND c.parent_id = ${categoryId})
        )
      GROUP BY p.id
      ORDER BY p.featured DESC, p.created_at DESC
    `) as ProductRow[]

    return rows.map(toListingProduct)
  } catch (error) {
    console.error("Failed to load the products for a category listing:", error)
    return []
  }
}
