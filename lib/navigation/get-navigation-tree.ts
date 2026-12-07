import { sqlCacheable as sql } from "@/lib/db"
import { isProductComingSoon } from "@/lib/products/product-tags"
import {
  EMPTY_NAVIGATION_TREE,
  NAVIGATION_CATEGORY_SLUGS,
  SHIRT_COLLECTION_SLUGS,
  type NavigationCollection,
  type NavigationProduct,
  type NavigationTree,
} from "@/lib/navigation/navigation-types"

/**
 * Loads the Tops menu's contents from the database.
 *
 * Server-only. It is kept apart from `lib/navigation-types.ts` because the
 * header and the menu are client components — importing this file from them
 * would bundle `lib/db` into the browser, where it throws on load.
 */

/** One row as the query below returns it, before it becomes a NavigationProduct. */
type ProductQueryRow = {
  name: string
  slug: string
  tags: string[] | null
  category_slug: string
}

function toNavigationProduct(row: ProductQueryRow): NavigationProduct {
  return {
    name: row.name,
    slug: row.slug,
    isComingSoon: isProductComingSoon(row),
  }
}

/**
 * Build the navigation tree. Call this from a server component and pass the
 * result to the header as a prop — fetching it from the client on mount makes
 * the menu pop in after the page has painted.
 *
 * Never throws: a database hiccup renders a menu with no product lists rather
 * than taking down every page on the site.
 */
export async function getNavigationTree(): Promise<NavigationTree> {
  try {
    const collectionSlugs = [...SHIRT_COLLECTION_SLUGS]
    const productCategorySlugs = [...collectionSlugs, NAVIGATION_CATEGORY_SLUGS.HOODIES]
    const categoriesToCheckFor = [
      NAVIGATION_CATEGORY_SLUGS.SHIRTS,
      NAVIGATION_CATEGORY_SLUGS.HOODIES,
    ]

    const [collectionRows, productRows, existingCategoryRows] = await Promise.all([
      sql`
        SELECT name, slug
        FROM categories
        WHERE slug = ANY(${collectionSlugs})
      `,
      sql`
        SELECT p.name, p.slug, p.tags, c.slug AS category_slug
        FROM products p
        JOIN product_categories pc ON pc.product_id = p.id
        JOIN categories c ON c.id = pc.category_id
        WHERE p.status = 'PUBLISHED'
          AND c.slug = ANY(${productCategorySlugs})
        ORDER BY p.created_at DESC
      `,
      sql`
        SELECT slug
        FROM categories
        WHERE slug = ANY(${categoriesToCheckFor})
      `,
    ])

    const collections = collectionRows as { name: string; slug: string }[]
    const products = productRows as ProductQueryRow[]
    const existingCategories = existingCategoryRows as { slug: string }[]

    const collectionsBySlug = new Map(collections.map((collection) => [collection.slug, collection]))
    const existingCategorySlugs = new Set(existingCategories.map((category) => category.slug))

    // Follow the deck's order rather than whatever order the database returns.
    const shirtCollections: NavigationCollection[] = collectionSlugs
      .map((slug) => {
        const collection = collectionsBySlug.get(slug)
        if (!collection) return null
        return {
          name: collection.name,
          slug: collection.slug,
          products: products
            .filter((product) => product.category_slug === slug)
            .map(toNavigationProduct),
        }
      })
      .filter((collection): collection is NavigationCollection => collection !== null)

    const hoodies = products
      .filter((product) => product.category_slug === NAVIGATION_CATEGORY_SLUGS.HOODIES)
      .map(toNavigationProduct)

    return {
      shirtCollections,
      hoodies,
      hasShirtsCategory: existingCategorySlugs.has(NAVIGATION_CATEGORY_SLUGS.SHIRTS),
      hasHoodiesCategory: existingCategorySlugs.has(NAVIGATION_CATEGORY_SLUGS.HOODIES),
    }
  } catch (error) {
    console.error("Failed to build the navigation tree:", error)
    return EMPTY_NAVIGATION_TREE
  }
}
