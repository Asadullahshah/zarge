import { sql } from "@/lib/db"
import { isComingSoon } from "@/lib/product-tags"
import {
  EMPTY_NAV_TREE,
  NAV_CATEGORY_SLUGS,
  SHIRT_COLLECTION_SLUGS,
  type NavCollection,
  type NavProduct,
  type NavTree,
} from "@/lib/navigation"

/**
 * Server-only half of the navigation: the database query.
 *
 * Kept apart from `lib/navigation.ts` because the header and the menu are
 * client components — importing this from them would bundle `lib/db` into the
 * browser, where it throws on load.
 */

type ProductRow = {
  name: string
  slug: string
  tags: string[] | null
  category_slug: string
}

function toNavProduct(row: ProductRow): NavProduct {
  return {
    name: row.name,
    slug: row.slug,
    comingSoon: isComingSoon(row),
  }
}

/**
 * Build the navigation tree. Call from a server component and pass the result
 * to the header as a prop — the alternative, fetching from the client on mount,
 * makes the menu pop in after paint.
 *
 * Never throws: a database hiccup renders a menu with no product lists rather
 * than taking down every page on the site.
 */
export async function getNavTree(): Promise<NavTree> {
  try {
    const collectionSlugs = [...SHIRT_COLLECTION_SLUGS]

    const [collectionRows, productRows, presentRows] = await Promise.all([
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
          AND c.slug = ANY(${[...collectionSlugs, NAV_CATEGORY_SLUGS.HOODIES]})
        ORDER BY p.created_at DESC
      `,
      sql`
        SELECT slug
        FROM categories
        WHERE slug = ANY(${[NAV_CATEGORY_SLUGS.SHIRTS, NAV_CATEGORY_SLUGS.HOODIES]})
      `,
    ])

    const collections = collectionRows as { name: string; slug: string }[]
    const products = productRows as ProductRow[]
    const presentCategories = presentRows as { slug: string }[]

    const bySlug = new Map(collections.map((c) => [c.slug, c]))
    const present = new Set(presentCategories.map((c) => c.slug))

    // Keep the deck's order rather than whatever the database returns.
    const shirtCollections: NavCollection[] = collectionSlugs
      .map((slug) => {
        const category = bySlug.get(slug)
        if (!category) return null
        return {
          name: category.name,
          slug: category.slug,
          products: products.filter((p) => p.category_slug === slug).map(toNavProduct),
        }
      })
      .filter((c): c is NavCollection => c !== null)

    return {
      shirtCollections,
      hoodies: products
        .filter((p) => p.category_slug === NAV_CATEGORY_SLUGS.HOODIES)
        .map(toNavProduct),
      hasShirtsCategory: present.has(NAV_CATEGORY_SLUGS.SHIRTS),
      hasHoodiesCategory: present.has(NAV_CATEGORY_SLUGS.HOODIES),
    }
  } catch (error) {
    console.error("Failed to build navigation tree:", error)
    return EMPTY_NAV_TREE
  }
}
